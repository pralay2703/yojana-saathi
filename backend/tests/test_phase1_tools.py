import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from agent_tools import (  # noqa: E402
    execute_agent_tool,
    tool_generate_document_checklist,
    tool_get_missing_student_information,
    tool_get_scholarship_details,
    tool_search_scholarships,
    tool_update_student_profile,
)
from main import app  # noqa: E402
from rate_limiter import api_rate_limiter  # noqa: E402
from schemas import ConversationProfile  # noqa: E402
from session_store import SessionStore  # noqa: E402

client = TestClient(app)


def test_session_store_isolation_ttl_and_seed_recovery():
    store = SessionStore(ttl_seconds=0.01, max_sessions=2)
    s1 = store.create_session(language="mr")
    s2 = store.create_session(language="hi")
    assert s1.session_id != s2.session_id

    # Invalid non-UUID session IDs are rejected safely
    assert store.get_session("not-a-valid-uuid") is None

    # Max session bound evicts oldest
    s3 = store.create_session(language="en")
    assert store.get_session(s3.session_id) is not None

    # Seed recovery preserves previously collected fields if session expired
    seed = ConversationProfile(state="Maharashtra", category="OBC")
    recovered, was_created = store.get_or_create_session(
        session_id="00000000-0000-4000-8000-000000000000",
        language="mr",
        profile_seed=seed,
    )
    assert was_created is True
    assert recovered.profile.state == "Maharashtra"
    assert recovered.profile.category == "OBC"


def test_partial_updates_trilingual_normalization_and_never_inventing_fields():
    store = SessionStore()
    session = store.create_session(language="mr")

    # Turn 1: Student only states Maharashtra + Engineering in Marathi
    res1 = tool_update_student_profile(
        session,
        state="महाराष्ट्र",
        course="इंजिनिअरिंग बीटेक",
    )
    assert res1["updated_fields"] == {
        "state": "Maharashtra",
        "course": "Engineering / B.E. / B.Tech",
    }
    assert res1["is_profile_complete"] is False
    # Unmentioned fields remain None (never invented)
    assert session.profile.category is None
    assert session.profile.annual_income is None
    assert res1["next_field_to_ask"] == "study_year"

    # Turn 2: Student gives Hindi/Marathi category + study year without overwriting state/course
    res2 = tool_update_student_profile(
        session,
        study_year="दुसरे वर्ष",
        category="ओबीसी",
    )
    assert session.profile.state == "Maharashtra"
    assert session.profile.course == "Engineering / B.E. / B.Tech"
    assert session.profile.study_year == "2nd Year"
    assert session.profile.category == "OBC"
    assert res2["next_field_to_ask"] == "annual_income"


def test_ambiguous_inputs_flagged_and_cleared_when_clarified():
    store = SessionStore()
    session = store.create_session(language="en")

    # Student enters CGPA 8.4 instead of %, vague income "1.5", and vague category "backward"
    res = tool_update_student_profile(
        session,
        category="backward",
        annual_income=1.5,
        marks=8.4,
    )
    assert session.profile.category is None
    assert session.profile.annual_income is None
    assert session.profile.marks is None
    assert "category" in res["flagged_for_clarification"]
    assert "annual_income" in res["flagged_for_clarification"]
    assert "marks" in res["flagged_for_clarification"]

    # Ambiguous field takes priority in next_field_to_ask
    missing_check = tool_get_missing_student_information(session)
    assert missing_check["next_field_to_ask"] in {"category", "annual_income", "marks"}

    # Once clarified with valid values, ambiguity entries are cleared
    clarified = tool_update_student_profile(
        session,
        category="OBC",
        annual_income=150000,
        marks=79.5,
    )
    assert clarified["ambiguous_fields"] == {}
    assert session.profile.category == "OBC"
    assert session.profile.annual_income == 150000.0
    assert session.profile.marks == 79.5


def test_search_scholarships_verified_rules_and_freeship_distinction():
    store = SessionStore()

    # Case A: Complete Maharashtra SC profile with income ₹3,20,000 (> ₹2.5L -> Freeship eligible, Post-Matric not eligible)
    sc_session = store.create_session(
        language="en",
        profile_seed=ConversationProfile(
            state="Maharashtra",
            course="Engineering / B.E. / B.Tech",
            study_year="1st Year",
            category="SC",
            annual_income=320000,
            marks=76.0,
            college_type="Government",
        ),
    )
    sc_results = tool_search_scholarships(sc_session, include_not_eligible=True)
    by_id = {item["id"]: item for item in sc_results["scholarships"]}

    assert by_id["mahadbt-sc-freeship"]["eligibility_status"] == "Likely eligible"
    assert by_id["mahadbt-sc-post-matric"]["eligibility_status"] == "Not eligible"
    assert by_id["mahadbt-sc-freeship"]["official_application_link"] == "https://mahadbt2.maharashtra.gov.in/"

    # Case B: Non-Maharashtra student -> MahaDBT schemes Not eligible, NSP schemes Possibly eligible
    other_state_session = store.create_session(
        language="hi",
        profile_seed=ConversationProfile(
            state="Other State",
            course="Undergraduate (BA / BCom / BSc / BCA)",
            study_year="1st Year",
            category="General / Open",
            annual_income=200000,
            marks=86.0,
            college_type="Government",
        ),
    )
    other_results = tool_search_scholarships(other_state_session, include_not_eligible=False)
    matched_ids = [item["id"] for item in other_results["scholarships"]]
    assert all(sid.startswith("nsp-") for sid in matched_ids)
    assert len(matched_ids) >= 1


def test_get_scholarship_details_and_checklist_never_invent_schemes():
    store = SessionStore()
    session = store.create_session(language="en")

    found = execute_agent_tool(
        session,
        "get_scholarship_details",
        {"scheme_id": "mahadbt-ebc-shahu-maharaj"},
    )
    assert found["found"] is True
    assert found["scheme"]["source_url"] == "https://mahadbt2.maharashtra.gov.in/"

    missing = execute_agent_tool(
        session,
        "get_scholarship_details",
        {"scheme_id": "non-existent-fake-scheme-999"},
    )
    assert missing["found"] is False
    assert "Do not invent" in missing["message"]

    checklist = tool_generate_document_checklist(
        session,
        scheme_ids=["mahadbt-ebc-shahu-maharaj", "fake-scheme-ignored"],
    )
    assert checklist["ignored_unknown_scheme_ids"] == ["fake-scheme-ignored"]
    assert len(checklist["checklist"]) >= 4

    unknown_tool = execute_agent_tool(session, "invented_tool_name", {})
    assert "error" in unknown_tool


def test_rate_limiter_blocks_burst_with_429(monkeypatch):
    api_rate_limiter.reset()
    monkeypatch.setenv("RATE_LIMIT_ENABLED", "1")
    monkeypatch.setenv("RATE_LIMIT_MAX_REQUESTS", "2")
    monkeypatch.setenv("RATE_LIMIT_WINDOW_SECONDS", "60")
    monkeypatch.setenv("GEMINI_API_KEY", "")
    monkeypatch.setenv("DISABLE_WINDOWS_USER_ENV_FALLBACK", "1")

    payload = {
        "state": "Maharashtra",
        "course": "Engineering / B.E. / B.Tech",
        "study_year": "1st Year",
        "category": "OBC",
        "annual_income": 100000,
        "marks": 75,
        "college_type": "Government",
        "language": "en",
    }

    try:
        r1 = client.post("/api/scholarships/match", json=payload)
        r2 = client.post("/api/scholarships/match", json=payload)
        r3 = client.post("/api/scholarships/match", json=payload)
        assert r1.status_code == 503
        assert r2.status_code == 503
        assert r3.status_code == 429
        assert "rate limit" in r3.json()["detail"].lower()
    finally:
        api_rate_limiter.reset()


def test_rate_limiter_resists_x_forwarded_for_spoofing_on_cloud_run(monkeypatch):
    api_rate_limiter.reset()
    monkeypatch.setenv("K_SERVICE", "yojana-saathi")
    monkeypatch.setenv("RATE_LIMIT_ENABLED", "1")
    monkeypatch.setenv("RATE_LIMIT_MAX_REQUESTS", "2")
    monkeypatch.setenv("RATE_LIMIT_WINDOW_SECONDS", "60")

    try:
        # Attacker rotates fake leftmost X-Forwarded-For IPs while Cloud Run GFE appends real IP 203.0.113.50
        r1 = client.post(
            "/api/chat/session",
            json={"language": "en"},
            headers={"X-Forwarded-For": "10.0.0.1, 203.0.113.50"},
        )
        r2 = client.post(
            "/api/chat/session",
            json={"language": "en"},
            headers={"X-Forwarded-For": "10.0.0.2, 203.0.113.50"},
        )
        r3 = client.post(
            "/api/chat/session",
            json={"language": "en"},
            headers={"X-Forwarded-For": "10.0.0.3, 203.0.113.50"},
        )
        assert r1.status_code == 200
        assert r2.status_code == 200
        assert r3.status_code == 429
    finally:
        api_rate_limiter.reset()
