import json
import sys
from pathlib import Path
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

import gemini_service  # noqa: E402
from catalogue import load_scholarship_catalogue  # noqa: E402
from main import app  # noqa: E402

client = TestClient(app)

VALID_PAYLOAD = {
    "state": "Maharashtra",
    "course": "Engineering / B.E. / B.Tech",
    "study_year": "2nd Year",
    "category": "OBC",
    "annual_income": 140000,
    "marks": 78.5,
    "college_type": "Government",
    "language": "en",
}


def _make_fake_client(output_text: str):
    class FakeInteractions:
        def create(self, **kwargs):
            return SimpleNamespace(output_text=output_text, kwargs=kwargs)

    return SimpleNamespace(interactions=FakeInteractions())


def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["service"] == "yojana-saathi-backend"
    assert isinstance(body["gemini_configured"], bool)
    assert isinstance(body["frontend_bundled"], bool)
    assert body["catalogue_count"] >= 10
    assert "api_key" not in json.dumps(body).lower()


def test_catalogue_uses_only_verified_official_portals():
    allowed_urls = {
        "https://mahadbt2.maharashtra.gov.in/",
        "https://scholarships.gov.in/",
    }
    catalogue = load_scholarship_catalogue()
    assert len(catalogue) >= 10
    for scheme in catalogue:
        assert scheme.official_application_url in allowed_urls
        assert scheme.source_url in allowed_urls
        assert scheme.last_verified_date == "2026-12-19"
        assert len(scheme.required_documents) > 0


def test_post_match_endpoint_success_and_filters_unknown_schemes(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "test-placeholder-key")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-helium")

    structured_reply = {
        "student_explanation": (
            "Based on your Maharashtra OBC profile and ₹1,40,000 family income, "
            "you match OBC post-matric and tuition fee schemes on MahaDBT."
        ),
        "follow_up_questions": [
            "Do you hold a valid Non-Creamy Layer (NCL) certificate?",
            "Was your engineering admission completed through the centralized CAP round?",
        ],
        "evaluations": [
            {
                "scheme_id": "fake-hallucinated-scheme-id",
                "localized_name": "Fake Invented Scheme",
                "localized_department": "Fake Dept",
                "eligibility_status": "Likely eligible",
                "localized_eligibility_conditions": "Fake",
                "reason_for_matching": "Should be discarded",
                "missing_information": [],
                "localized_benefits": "Fake",
                "localized_documents": ["Fake Doc"],
                "localized_deadline_note": "Fake",
            },
            {
                "scheme_id": "mahadbt-obc-vjnt-sbc-freeship",
                "localized_name": "Tuition Fees and Examination Fees to OBC, VJNT and SBC Students (Freeship)",
                "localized_department": "OBC, SEBC, VJNT and SBC Welfare Department, Maharashtra",
                "eligibility_status": "Possibly eligible – more information required",
                "localized_eligibility_conditions": "OBC Maharashtra domicile with NCL and income up to ₹8,00,000.",
                "reason_for_matching": "Your income (₹1,40,000) is well within ₹8,00,000, pending CAP and NCL confirmation.",
                "missing_information": ["CAP round allotment confirmation", "Valid Non-Creamy Layer certificate"],
                "localized_benefits": "50% to 100% Tuition and Exam Fee reimbursement per norms.",
                "localized_documents": ["Caste Certificate", "Non-Creamy Layer Certificate", "Income Certificate"],
                "localized_deadline_note": "Not confirmed",
            },
            {
                "scheme_id": "mahadbt-obc-vjnt-sbc-post-matric",
                "localized_name": "Post-Matric Scholarship to OBC, VJNT and SBC Students",
                "localized_department": "OBC, SEBC, VJNT and SBC Welfare Department, Maharashtra",
                "eligibility_status": "Likely eligible",
                "localized_eligibility_conditions": "OBC student in Maharashtra government college within income limit.",
                "reason_for_matching": "Government engineering college and ₹1,40,000 income align with OBC post-matric rules.",
                "missing_information": ["Maharashtra Domicile Certificate", "Non-Creamy Layer Certificate"],
                "localized_benefits": "Tuition & exam fee reimbursement plus maintenance allowance.",
                "localized_documents": ["OBC Caste Certificate", "NCL Certificate", "Tehsildar Income Certificate"],
                "localized_deadline_note": "Not confirmed",
            },
        ],
    }

    monkeypatch.setattr(
        gemini_service,
        "create_genai_client",
        lambda api_key: _make_fake_client(json.dumps(structured_reply)),
    )

    response = client.post("/api/scholarships/match", json=VALID_PAYLOAD)
    assert response.status_code == 200
    data = response.json()

    assert data["model_used"] == "gemini-helium"
    assert data["language"] == "en"
    assert len(data["follow_up_questions"]) == 2
    assert "does not guarantee" in data["disclaimer"].lower()

    returned_ids = [item["id"] for item in data["matching_scholarships"]]
    assert "fake-hallucinated-scheme-id" not in returned_ids
    assert returned_ids == [
        "mahadbt-obc-vjnt-sbc-post-matric",
        "mahadbt-obc-vjnt-sbc-freeship",
    ]

    first_card = data["matching_scholarships"][0]
    assert first_card["official_application_link"] == "https://mahadbt2.maharashtra.gov.in/"
    assert first_card["source_url"] == "https://mahadbt2.maharashtra.gov.in/"
    assert first_card["last_verified_date"] == "2026-12-19"
    assert "Not confirmed" in first_card["deadline"]


def test_missing_api_key_returns_503(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "")
    monkeypatch.setenv("DISABLE_WINDOWS_USER_ENV_FALLBACK", "1")

    response = client.post("/api/scholarships/match", json=VALID_PAYLOAD)
    assert response.status_code == 503
    assert "GEMINI_API_KEY" in response.json()["detail"]


@pytest.mark.parametrize(
    "bad_patch",
    [
        {"annual_income": -100},
        {"marks": 105},
        {"marks": -5},
        {"course": "   "},
        {"state": ""},
        {"language": "es"},
    ],
)
def test_invalid_student_information_returns_422(bad_patch):
    invalid_payload = {**VALID_PAYLOAD, **bad_patch}
    response = client.post("/api/scholarships/match", json=invalid_payload)
    assert response.status_code == 422


def test_gemini_timeout_returns_504(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "test-placeholder-key")

    class TimeoutInteractions:
        def create(self, **kwargs):
            raise TimeoutError("Request timed out waiting for upstream")

    monkeypatch.setattr(
        gemini_service,
        "create_genai_client",
        lambda api_key: SimpleNamespace(interactions=TimeoutInteractions()),
    )

    response = client.post("/api/scholarships/match", json=VALID_PAYLOAD)
    assert response.status_code == 504
    assert "timed out" in response.json()["detail"].lower()


def test_gemini_upstream_failure_returns_502(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "test-placeholder-key")

    class FailingInteractions:
        def create(self, **kwargs):
            raise RuntimeError("Upstream 500 Internal Error")

    monkeypatch.setattr(
        gemini_service,
        "create_genai_client",
        lambda api_key: SimpleNamespace(interactions=FailingInteractions()),
    )

    response = client.post("/api/scholarships/match", json=VALID_PAYLOAD)
    assert response.status_code == 502


def test_gemini_malformed_json_returns_502(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "test-placeholder-key")
    monkeypatch.setattr(
        gemini_service,
        "create_genai_client",
        lambda api_key: _make_fake_client("not-valid-json{"),
    )

    response = client.post("/api/scholarships/match", json=VALID_PAYLOAD)
    assert response.status_code == 502


def test_unverified_model_rejected_returns_500(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "test-placeholder-key")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-2.0-flash")

    response = client.post("/api/scholarships/match", json=VALID_PAYLOAD)
    assert response.status_code == 500
    assert "allowlist" in response.json()["detail"].lower()


def test_static_serving_spa_fallback_and_api_priority(monkeypatch, tmp_path):
    assets_dir = tmp_path / "assets"
    assets_dir.mkdir()
    index_file = tmp_path / "index.html"
    index_file.write_text("<!doctype html><html><body>Yojana Saathi SPA</body></html>", encoding="utf-8")
    js_file = assets_dir / "app.js"
    js_file.write_text("console.log('yojana-saathi');", encoding="utf-8")

    monkeypatch.setenv("FRONTEND_DIST_DIR", str(tmp_path))

    # 1. Root serves index.html
    root_res = client.get("/")
    assert root_res.status_code == 200
    assert "Yojana Saathi SPA" in root_res.text

    # 2. Client-side SPA route falls back to index.html
    spa_res = client.get("/find-scholarships/step-2")
    assert spa_res.status_code == 200
    assert "Yojana Saathi SPA" in spa_res.text

    # 3. Built static assets are served directly
    asset_res = client.get("/assets/app.js")
    assert asset_res.status_code == 200
    assert "console.log('yojana-saathi');" in asset_res.text

    # 4. Missing asset under /assets/* returns 404 (not HTML)
    missing_asset_res = client.get("/assets/does-not-exist.js")
    assert missing_asset_res.status_code == 404

    # 5. API routes and /health take strict priority over SPA fallback
    health_res = client.get("/health")
    assert health_res.status_code == 200
    assert health_res.json()["frontend_bundled"] is True

    unknown_api_res = client.get("/api/does-not-exist")
    assert unknown_api_res.status_code == 404
    assert "API route" in unknown_api_res.json()["detail"]
