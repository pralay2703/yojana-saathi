import sys
from pathlib import Path
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

import chat_agent  # noqa: E402
from main import app  # noqa: E402
from rate_limiter import api_rate_limiter  # noqa: E402
from session_store import chat_session_store  # noqa: E402

client = TestClient(app)


@pytest.fixture(autouse=True)
def _reset_state_between_tests():
    api_rate_limiter.reset()
    chat_session_store.clear()
    yield
    api_rate_limiter.reset()
    chat_session_store.clear()


def _make_scripted_client(responses: list[SimpleNamespace], recorded_calls: list[dict]):
    idx = {"pos": 0}

    class ScriptedInteractions:
        def create(self, **kwargs):
            recorded_calls.append(kwargs)
            current = responses[min(idx["pos"], len(responses) - 1)]
            idx["pos"] += 1
            return current

    return SimpleNamespace(interactions=ScriptedInteractions())


def test_create_and_fetch_chat_session_trilingual():
    for lang, expected_word in [("en", "Yojana Saathi"), ("mr", "योजना साथी"), ("hi", "योजना साथी")]:
        res = client.post("/api/chat/session", json={"language": lang})
        assert res.status_code == 200
        body = res.json()
        assert body["language"] == lang
        assert expected_word in body["reply"]
        assert body["is_profile_complete"] is False
        assert len(body["missing_fields"]) == 7

        fetched = client.get(f"/api/chat/session/{body['session_id']}")
        assert fetched.status_code == 200
        assert fetched.json()["session_id"] == body["session_id"]

    # Unknown or invalid session ID returns 404
    assert client.get("/api/chat/session/invalid-id").status_code == 404
    assert client.get("/api/chat/session/00000000-0000-4000-8000-000000000000").status_code == 404


def test_multi_turn_tool_calling_store_false_and_deterministic_cards(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "mock-key-no-credits")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-helium")

    start_res = client.post("/api/chat/session", json={"language": "en"})
    session_id = start_res.json()["session_id"]

    # Turn 1: Partial info -> update_student_profile -> asks next single question
    turn1_calls: list[dict] = []
    turn1_script = [
        SimpleNamespace(
            output_text=None,
            steps=[
                {
                    "type": "thought",
                    "signature": "sig-turn-1",
                    "summary": "Student gave state, course, year, and category.",
                },
                {
                    "type": "function_call",
                    "id": "call_1",
                    "name": "update_student_profile",
                    "arguments": {
                        "state": "Maharashtra",
                        "course": "Engineering",
                        "study_year": "2nd Year",
                        "category": "OBC",
                    },
                },
            ],
        ),
        SimpleNamespace(
            output_text="Got it! What is your family's total annual income in rupees?",
            steps=[
                {
                    "type": "model_output",
                    "content": [
                        {
                            "type": "text",
                            "text": "Got it! What is your family's total annual income in rupees?",
                        }
                    ],
                }
            ],
        ),
    ]
    monkeypatch.setattr(
        chat_agent,
        "create_genai_client",
        lambda api_key: _make_scripted_client(turn1_script, turn1_calls),
    )

    r1 = client.post(
        "/api/chat/message",
        json={
            "session_id": session_id,
            "message": "I live in Maharashtra and study 2nd year Engineering, OBC category.",
            "language": "en",
        },
    )
    assert r1.status_code == 200
    d1 = r1.json()
    assert d1["model_used"] == "gemini-helium"
    assert d1["tools_used"] == ["update_student_profile"]
    assert d1["profile"]["state"] == "Maharashtra"
    assert d1["profile"]["course"] == "Engineering / B.E. / B.Tech"
    assert d1["profile"]["study_year"] == "2nd Year"
    assert d1["profile"]["category"] == "OBC"
    assert d1["missing_fields"] == ["annual_income", "marks", "college_type"]
    assert all(call["store"] is False for call in turn1_calls)
    assert all(call["model"] == "gemini-helium" for call in turn1_calls)

    # Turn 2: Remaining fields -> update_student_profile -> search_scholarships -> generate_document_checklist
    turn2_calls: list[dict] = []
    turn2_script = [
        SimpleNamespace(
            output_text=None,
            steps=[
                {
                    "type": "function_call",
                    "id": "call_2",
                    "name": "update_student_profile",
                    "arguments": {
                        "annual_income": 120000,
                        "marks": 81.5,
                        "college_type": "Government",
                    },
                }
            ],
        ),
        SimpleNamespace(
            output_text=None,
            steps=[
                {
                    "type": "function_call",
                    "id": "call_3",
                    "name": "search_scholarships",
                    "arguments": {"include_not_eligible": False},
                },
                {
                    "type": "function_call",
                    "id": "call_4",
                    "name": "generate_document_checklist",
                    "arguments": {},
                },
            ],
        ),
        SimpleNamespace(
            output_text="Your profile is complete! I found verified OBC scholarships on MahaDBT and prepared your document checklist.",
            steps=[
                {
                    "type": "model_output",
                    "content": [
                        {
                            "type": "text",
                            "text": "Your profile is complete! I found verified OBC scholarships on MahaDBT and prepared your document checklist.",
                        }
                    ],
                }
            ],
        ),
    ]
    monkeypatch.setattr(
        chat_agent,
        "create_genai_client",
        lambda api_key: _make_scripted_client(turn2_script, turn2_calls),
    )

    r2 = client.post(
        "/api/chat/message",
        json={
            "session_id": session_id,
            "message": "Annual income is 120000, previous marks 81.5%, Government college. Please show scholarships and documents.",
            "language": "en",
        },
    )
    assert r2.status_code == 200
    d2 = r2.json()
    assert d2["is_profile_complete"] is True
    assert d2["tools_used"] == [
        "update_student_profile",
        "search_scholarships",
        "generate_document_checklist",
    ]
    assert len(d2["matched_scholarships"]) >= 2
    assert len(d2["document_checklist"]) >= 4
    # Cards come strictly from verified deterministic catalogue tools
    for card in d2["matched_scholarships"]:
        assert card["official_application_link"] in {
            "https://mahadbt2.maharashtra.gov.in/",
            "https://scholarships.gov.in/",
        }
        assert card["last_verified_date"] == "2026-12-19"


def test_max_5_tool_hops_cap_prevents_infinite_loop(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "mock-key-no-credits")

    recorded_calls: list[dict] = []
    # Model tries to call get_missing_student_information endlessly
    endless_tool_step = SimpleNamespace(
        output_text=None,
        steps=[
            {
                "type": "function_call",
                "id": "loop_call",
                "name": "get_missing_student_information",
                "arguments": {},
            }
        ],
    )
    final_synth_step = SimpleNamespace(
        output_text="Please share your state to continue.",
        steps=[
            {
                "type": "model_output",
                "content": [{"type": "text", "text": "Please share your state to continue."}],
            }
        ],
    )
    # 5 tool hops + 1 tool-less synthesis call = 6 SDK calls total, max 5 tool executions
    script = [endless_tool_step] * 5 + [final_synth_step]

    monkeypatch.setattr(
        chat_agent,
        "create_genai_client",
        lambda api_key: _make_scripted_client(script, recorded_calls),
    )

    res = client.post(
        "/api/chat/message",
        json={"message": "Hello", "language": "en"},
    )
    assert res.status_code == 200
    body = res.json()
    assert len(body["tools_used"]) == 5
    assert len(recorded_calls) == 6
    # The 6th synthesis call has `tools` omitted so no further tool loop is possible
    assert "tools" not in recorded_calls[-1]


def test_profile_seed_cannot_overwrite_active_session_fields(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "mock-key-no-credits")

    # Create session with validated seed
    start = client.post(
        "/api/chat/session",
        json={
            "language": "en",
            "profile_seed": {
                "state": "Maharashtra",
                "category": "OBC",
                "annual_income": 120000,
                "marks": 150,  # Invalid marks (>100) must be rejected even in initial seed!
            },
        },
    ).json()

    sid = start["session_id"]
    assert start["profile"]["state"] == "Maharashtra"
    assert start["profile"]["category"] == "OBC"
    assert start["profile"]["annual_income"] == 120000.0
    assert start["profile"]["marks"] is None
    assert "marks" in start["ambiguous_fields"]

    # Now send a chat turn with a conflicting profile_seed attempting to overwrite OBC -> SC & Maharashtra -> Other State
    recorded_calls: list[dict] = []
    monkeypatch.setattr(
        chat_agent,
        "create_genai_client",
        lambda api_key: _make_scripted_client(
            [
                SimpleNamespace(
                    output_text="Please confirm your percentage between 0 and 100.",
                    steps=[
                        {
                            "type": "model_output",
                            "content": [
                                {
                                    "type": "text",
                                    "text": "Please confirm your percentage between 0 and 100.",
                                }
                            ],
                        }
                    ],
                )
            ],
            recorded_calls,
        ),
    )

    turn = client.post(
        "/api/chat/message",
        json={
            "session_id": sid,
            "message": "What do you need next?",
            "language": "en",
            "profile_seed": {
                "state": "Other State",
                "category": "SC",
                "annual_income": 950000,
            },
        },
    )
    assert turn.status_code == 200
    updated_profile = turn.json()["profile"]
    assert updated_profile["state"] == "Maharashtra"
    assert updated_profile["category"] == "OBC"
    assert updated_profile["annual_income"] == 120000.0


def test_chat_errors_and_no_silent_model_switch(monkeypatch):
    # 1. Missing API key -> 503
    monkeypatch.setenv("GEMINI_API_KEY", "")
    monkeypatch.setenv("DISABLE_WINDOWS_USER_ENV_FALLBACK", "1")
    r_missing = client.post("/api/chat/message", json={"message": "Hi", "language": "en"})
    assert r_missing.status_code == 503

    # 2. Upstream failure on gemini-helium -> 502 with zero silent fallback to other models
    monkeypatch.setenv("GEMINI_API_KEY", "mock-key-no-credits")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-helium")
    attempted_models: list[str] = []

    class FailingHeliumInteractions:
        def create(self, **kwargs):
            attempted_models.append(kwargs.get("model"))
            raise RuntimeError("Upstream error on gemini-helium")

    monkeypatch.setattr(
        chat_agent,
        "create_genai_client",
        lambda api_key: SimpleNamespace(interactions=FailingHeliumInteractions()),
    )

    r_fail = client.post("/api/chat/message", json={"message": "Hi", "language": "en"})
    assert r_fail.status_code == 502
    assert attempted_models == ["gemini-helium"]

    # 3. Blank message -> 422
    r_blank = client.post("/api/chat/message", json={"message": "   ", "language": "en"})
    assert r_blank.status_code == 422
