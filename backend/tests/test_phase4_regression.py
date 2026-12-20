import json
import sys
import time
from pathlib import Path
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parents[1]
PROJECT_ROOT = BACKEND_DIR.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

import chat_agent  # noqa: E402
from catalogue import get_catalogue_by_id  # noqa: E402
from main import app  # noqa: E402
from rate_limiter import api_rate_limiter  # noqa: E402
from session_store import SessionStore, chat_session_store  # noqa: E402

client = TestClient(app)


@pytest.fixture(autouse=True)
def _clean_state():
    api_rate_limiter.reset()
    chat_session_store.clear()
    yield
    api_rate_limiter.reset()
    chat_session_store.clear()


def _scripted_genai(steps_per_call: list[SimpleNamespace], captured_calls: list[dict]):
    idx = {"i": 0}

    class FakeInteractions:
        def create(self, **kwargs):
            captured_calls.append(kwargs)
            res = steps_per_call[min(idx["i"], len(steps_per_call) - 1)]
            idx["i"] += 1
            return res

    return SimpleNamespace(interactions=FakeInteractions())


@pytest.mark.parametrize(
    ("lang", "user_text", "state_arg", "course_arg", "cat_arg", "reply_text"),
    [
        (
            "en",
            "I am from Maharashtra studying BSc 1st year, General category.",
            "Maharashtra",
            "BSc",
            "General",
            "What is your annual family income in rupees?",
        ),
        (
            "mr",
            "मी महाराष्ट्रातील आहे, पॉलिटेक्निक डिप्लोमा पहिले वर्ष, अनुसूचित जाती.",
            "महाराष्ट्र",
            "पॉलिटेक्निक डिप्लोमा",
            "अनुसूचित जाती",
            "तुमच्या कुटुंबाचे वार्षिक उत्पन्न किती आहे?",
        ),
        (
            "hi",
            "मैं महाराष्ट्र से हूँ, इंजीनियरिंग तृतीय वर्ष, ओबीसी श्रेणी।",
            "महाराष्ट्र",
            "इंजीनियरिंग",
            "ओबीसी",
            "आपके परिवार की कुल वार्षिक आय कितनी है?",
        ),
    ],
)
def test_english_marathi_and_hindi_conversations(
    monkeypatch, lang, user_text, state_arg, course_arg, cat_arg, reply_text
):
    monkeypatch.setenv("GEMINI_API_KEY", "mock-test-key")
    session_res = client.post("/api/chat/session", json={"language": lang})
    assert session_res.status_code == 200
    sid = session_res.json()["session_id"]

    calls: list[dict] = []
    script = [
        SimpleNamespace(
            output_text=None,
            steps=[
                {
                    "type": "function_call",
                    "id": f"fc_{lang}",
                    "name": "update_student_profile",
                    "arguments": {
                        "state": state_arg,
                        "course": course_arg,
                        "study_year": "1st Year",
                        "category": cat_arg,
                    },
                }
            ],
        ),
        SimpleNamespace(
            output_text=reply_text,
            steps=[
                {
                    "type": "model_output",
                    "content": [{"type": "text", "text": reply_text}],
                }
            ],
        ),
    ]
    monkeypatch.setattr(
        chat_agent,
        "create_genai_client",
        lambda api_key: _scripted_genai(script, calls),
    )

    msg_res = client.post(
        "/api/chat/message",
        json={"session_id": sid, "message": user_text, "language": lang},
    )
    assert msg_res.status_code == 200
    body = msg_res.json()
    assert body["language"] == lang
    assert body["reply"] == reply_text
    assert body["profile"]["state"] == "Maharashtra"
    assert body["profile"]["course"] is not None
    assert body["profile"]["category"] is not None
    assert body["missing_fields"] == ["annual_income", "marks", "college_type"]


def test_incomplete_invalid_and_ambiguous_student_information(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "mock-test-key")
    sid = client.post("/api/chat/session", json={"language": "en"}).json()["session_id"]

    # 1. Invalid HTTP payload (oversized message > 1500 chars) -> 422
    too_long = client.post(
        "/api/chat/message",
        json={"session_id": sid, "message": "x" * 1600, "language": "en"},
    )
    assert too_long.status_code == 422

    # 2. Ambiguous / out-of-range values passed via tool -> flagged in ambiguous_fields, never saved
    calls: list[dict] = []
    script = [
        SimpleNamespace(
            output_text=None,
            steps=[
                {
                    "type": "function_call",
                    "id": "fc_ambig",
                    "name": "update_student_profile",
                    "arguments": {
                        "state": "Maharashtra",
                        "course": "science",  # ambiguous (11-12 vs BSc vs MSc)
                        "annual_income": 2.5,  # incomplete unit (< 1000)
                        "marks": 9.1,  # CGPA rather than %
                    },
                },
                {
                    "type": "function_call",
                    "id": "fc_missing",
                    "name": "get_missing_student_information",
                    "arguments": {},
                },
            ],
        ),
        SimpleNamespace(
            output_text="Could you clarify whether 'science' means Class 11–12 Junior College or Undergraduate B.Sc.?",
            steps=[
                {
                    "type": "model_output",
                    "content": [
                        {
                            "type": "text",
                            "text": "Could you clarify whether 'science' means Class 11–12 Junior College or Undergraduate B.Sc.?",
                        }
                    ],
                }
            ],
        ),
    ]
    monkeypatch.setattr(
        chat_agent,
        "create_genai_client",
        lambda api_key: _scripted_genai(script, calls),
    )

    res = client.post(
        "/api/chat/message",
        json={
            "session_id": sid,
            "message": "Maharashtra, science stream, income 2.5, score 9.1",
            "language": "en",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["profile"]["state"] == "Maharashtra"
    assert data["profile"]["course"] is None
    assert data["profile"]["annual_income"] is None
    assert data["profile"]["marks"] is None
    assert set(data["ambiguous_fields"].keys()) == {"course", "annual_income", "marks"}
    assert data["is_profile_complete"] is False


def test_all_five_tools_invoked_and_grounded_in_catalogue(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "mock-test-key")
    catalogue_by_id = get_catalogue_by_id()

    sid = client.post("/api/chat/session", json={"language": "en"}).json()["session_id"]

    calls: list[dict] = []
    script = [
        SimpleNamespace(
            output_text=None,
            steps=[
                {
                    "type": "function_call",
                    "id": "t1",
                    "name": "update_student_profile",
                    "arguments": {
                        "state": "Maharashtra",
                        "course": "Engineering / B.E. / B.Tech",
                        "study_year": "3rd Year",
                        "category": "EWS",
                        "annual_income": 350000,
                        "marks": 84.0,
                        "college_type": "Private",
                    },
                },
                {
                    "type": "function_call",
                    "id": "t2",
                    "name": "get_missing_student_information",
                    "arguments": {},
                },
            ],
        ),
        SimpleNamespace(
            output_text=None,
            steps=[
                {
                    "type": "function_call",
                    "id": "t3",
                    "name": "search_scholarships",
                    "arguments": {"include_not_eligible": False},
                },
                {
                    "type": "function_call",
                    "id": "t4",
                    "name": "get_scholarship_details",
                    "arguments": {"scheme_id": "mahadbt-ebc-shahu-maharaj"},
                },
                {
                    "type": "function_call",
                    "id": "t5",
                    "name": "generate_document_checklist",
                    "arguments": {"scheme_ids": ["mahadbt-ebc-shahu-maharaj", "invented-id-xyz"]},
                },
            ],
        ),
        SimpleNamespace(
            output_text="Even if text mentions Fake Yojana 999, cards come strictly from verified tools.",
            steps=[
                {
                    "type": "model_output",
                    "content": [
                        {
                            "type": "text",
                            "text": "Even if text mentions Fake Yojana 999, cards come strictly from verified tools.",
                        }
                    ],
                }
            ],
        ),
    ]
    monkeypatch.setattr(
        chat_agent,
        "create_genai_client",
        lambda api_key: _scripted_genai(script, calls),
    )

    res = client.post(
        "/api/chat/message",
        json={
            "session_id": sid,
            "message": "Maharashtra, 3rd year B.Tech, EWS, 3.5 lakh income, 84%, private college. Check EBC details & checklist.",
            "language": "en",
        },
    )
    assert res.status_code == 200
    body = res.json()

    # Verify all 5 tools executed
    assert body["tools_used"] == [
        "update_student_profile",
        "get_missing_student_information",
        "search_scholarships",
        "get_scholarship_details",
        "generate_document_checklist",
    ]

    # Verify 100% grounding in scholarships.json
    assert len(body["matched_scholarships"]) >= 2
    for card in body["matched_scholarships"]:
        assert card["id"] in catalogue_by_id
        cat_scheme = catalogue_by_id[card["id"]]
        assert card["official_application_link"] == cat_scheme.official_application_url
        assert card["source_url"] == cat_scheme.source_url
        assert card["last_verified_date"] == cat_scheme.last_verified_date

    # Verify checklist matches exact required_documents of mahadbt-ebc-shahu-maharaj & ignored fake ID
    ebc_docs = set(catalogue_by_id["mahadbt-ebc-shahu-maharaj"].required_documents)
    returned_docs = {d["document"] for d in body["document_checklist"]}
    assert returned_docs == ebc_docs


def test_expired_session_ttl_recovery_preserves_seeded_profile(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "mock-test-key")
    short_ttl_store = SessionStore(ttl_seconds=0.05, max_sessions=10)
    monkeypatch.setattr("main.chat_session_store", short_ttl_store)

    created = client.post("/api/chat/session", json={"language": "en"}).json()
    old_sid = created["session_id"]

    # Wait for TTL expiration
    time.sleep(0.08)
    assert client.get(f"/api/chat/session/{old_sid}").status_code == 404

    calls: list[dict] = []
    monkeypatch.setattr(
        chat_agent,
        "create_genai_client",
        lambda api_key: _scripted_genai(
            [
                SimpleNamespace(
                    output_text="Recovered your Maharashtra OBC profile! Which course are you studying?",
                    steps=[
                        {
                            "type": "model_output",
                            "content": [
                                {
                                    "type": "text",
                                    "text": "Recovered your Maharashtra OBC profile! Which course are you studying?",
                                }
                            ],
                        }
                    ],
                )
            ],
            calls,
        ),
    )

    recovered = client.post(
        "/api/chat/message",
        json={
            "session_id": old_sid,
            "message": "Continuing my chat",
            "language": "en",
            "profile_seed": {
                "state": "Maharashtra",
                "category": "OBC",
            },
        },
    )
    assert recovered.status_code == 200
    rec_body = recovered.json()
    assert rec_body["session_id"] != old_sid
    assert rec_body["profile"]["state"] == "Maharashtra"
    assert rec_body["profile"]["category"] == "OBC"


def test_production_built_frontend_dist_serving_and_api_routing():
    dist_dir = PROJECT_ROOT / "frontend" / "dist"
    assert (dist_dir / "index.html").is_file(), "frontend/dist/index.html must exist"

    # Root serves compiled React app
    r_root = client.get("/")
    assert r_root.status_code == 200
    assert "Yojana Saathi" in r_root.text

    # Deep SPA route serves index.html
    r_spa = client.get("/chat/maharashtra")
    assert r_spa.status_code == 200
    assert "Yojana Saathi" in r_spa.text

    # Built JS/CSS bundle in frontend/dist/assets is served with 200
    built_assets = list((dist_dir / "assets").glob("*.js"))
    assert len(built_assets) >= 1
    r_js = client.get(f"/assets/{built_assets[0].name}")
    assert r_js.status_code == 200

    # /health and /api/* take strict priority over SPA fallback
    r_health = client.get("/health")
    assert r_health.status_code == 200
    assert r_health.json()["frontend_bundled"] is True

    r_api_404 = client.post("/api/nonexistent-endpoint", json={})
    assert r_api_404.status_code == 404
    assert "API route" in r_api_404.json()["detail"]
