import json
import os
import sys
from typing import Optional

from google import genai

from catalogue import get_catalogue_by_id, load_scholarship_catalogue
from schemas import (
    GeminiMatchStructuredOutput,
    MatchedScholarshipResponseItem,
    ScholarshipMatchResponse,
    StudentMatchRequest,
)

# Models live-verified against this project's Gemini API key (/v1beta/models)
VERIFIED_GEMINI_MODELS = {
    "gemini-helium",
    "gemini-4-hydrogen",
    "gemini-4-neon",
    "gemini-4-carbon",
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
}
DEFAULT_GEMINI_MODEL = "gemini-helium"
DEFAULT_TIMEOUT_SECONDS = 45.0

LANGUAGE_LABELS = {
    "en": "English",
    "mr": "Marathi (मराठी)",
    "hi": "Hindi (हिंदी)",
}

DISCLAIMERS = {
    "en": (
        "Important: Eligibility shown here is advisory guidance only and does not guarantee "
        "scholarship approval. Not all schemes may be open at all times—always verify active "
        "application dates and official rules on MahaDBT or NSP before applying."
    ),
    "mr": (
        "महत्त्वाची सूचना: येथे दर्शवलेली पात्रता केवळ मार्गदर्शनासाठी असून शिष्यवृत्ती मंजूर "
        "होण्याची हमी देत नाही. सर्व योजना सद्यस्थितीत सुरू असतीलच असे नाही—अर्ज करण्यापूर्वी "
        "महाडीबीटी (MahaDBT) किंवा राष्ट्रीय शिष्यवृत्ती पोर्टलवर (NSP) चालू मुदत व अटी नक्की तपासा."
    ),
    "hi": (
        "महत्वपूर्ण सूचना: यहाँ दिखाई गई पात्रता केवल मार्गदर्शन के लिए है और छात्रवृत्ति स्वीकृति "
        "की गारंटी नहीं देती। सभी योजनाएं हर समय खुली हों यह आवश्यक नहीं है—आवेदन से पहले "
        "महाडीबीटी (MahaDBT) या राष्ट्रीय छात्रवृत्ति पोर्टल (NSP) पर चालू तिथियां और नियम अवश्य जांचें।"
    ),
}

NOT_CONFIRMED_DEADLINE_LABELS = {
    "en": "Not confirmed — check current academic session dates on official portal",
    "mr": "निश्चित नाही (Not confirmed) — अधिकृत पोर्टलवर चालू शैक्षणिक वर्षाची मुदत तपासा",
    "hi": "पुष्टि नहीं (Not confirmed) — आधिकारिक पोर्टल पर चालू शैक्षणिक सत्र की तिथि जांचें",
}


class GeminiServiceError(Exception):
    """Base error for Gemini scholarship matching."""


class MissingApiKeyError(GeminiServiceError):
    """Raised when GEMINI_API_KEY is missing on the server."""


class UnverifiedModelError(GeminiServiceError):
    """Raised if an unverified or deprecated model is configured."""


class GeminiTimeoutError(GeminiServiceError):
    """Raised when the Gemini API request times out."""


class GeminiUpstreamError(GeminiServiceError):
    """Raised when the Gemini API fails or returns invalid structured data."""


def resolve_gemini_api_key() -> Optional[str]:
    """Read GEMINI_API_KEY from server environment (with Windows HKCU fallback for local dev)."""
    if "GEMINI_API_KEY" in os.environ:
        val = os.environ["GEMINI_API_KEY"].strip()
        return val or None

    if os.environ.get("DISABLE_WINDOWS_USER_ENV_FALLBACK") == "1":
        return None

    if sys.platform == "win32":
        try:
            import winreg

            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as reg_key:
                raw_val, _ = winreg.QueryValueEx(reg_key, "GEMINI_API_KEY")
                if isinstance(raw_val, str) and raw_val.strip():
                    return raw_val.strip()
        except OSError:
            return None

    return None


def resolve_gemini_model() -> str:
    configured = os.environ.get("GEMINI_MODEL", DEFAULT_GEMINI_MODEL).strip()
    if not configured:
        return DEFAULT_GEMINI_MODEL
    if configured not in VERIFIED_GEMINI_MODELS:
        raise UnverifiedModelError(
            f"Configured GEMINI_MODEL '{configured}' is not in the verified model allowlist: "
            f"{sorted(VERIFIED_GEMINI_MODELS)}."
        )
    return configured


def build_system_instruction(language_code: str) -> str:
    target_language = LANGUAGE_LABELS.get(language_code, "English")
    return f"""You are Yojana Saathi, a careful, trustworthy scholarship eligibility advisor for students in Maharashtra, India.

STRICT GROUNDING & SAFETY RULES:
1. Respond ENTIRELY in {target_language}. Use clear, respectful, everyday language easy to understand for first-generation and rural students.
2. Evaluate ONLY scholarships from the provided VERIFIED_SCHOLARSHIP_CATALOGUE JSON. Every `scheme_id` MUST match an exact `id` from that catalogue.
3. NEVER invent fake scholarship names, rupee benefit amounts, income ceilings, required documents, application deadlines, or URLs.
4. Do NOT assume any scholarship is currently open for applications. Where the catalogue lists `application_deadline` as "Not confirmed", state clearly that the deadline is not confirmed and must be checked on the official portal.
5. Never guarantee scholarship approval or disbursement.
6. Set `eligibility_status` strictly to one of these exact English enum strings (keep this field in exact English so the UI can badge it, while translating all text descriptions into {target_language}):
   - "Likely eligible": Student's state, category, course level, and annual family income match the scheme's core rules, with only standard document verification remaining.
   - "Possibly eligible – more information required": Student may qualify, OR eligibility depends on an unconfirmed condition not collected in the form (such as CAP round admission, Maharashtra domicile certificate, Non-Creamy Layer certificate, living away from home in a hostel/rented room, >80th Class 12 board percentile, registered marginal farmer status, or >=40% benchmark disability certificate).
   - "Not eligible": Student clearly does not meet a mandatory rule (for example, category restriction, course level restriction, non-Maharashtra state for Maharashtra-domicile-only schemes, or annual income exceeding the scheme ceiling).
7. Select the most relevant 4 to 7 schemes from the catalogue for this student (prioritizing "Likely eligible" and "Possibly eligible – more information required", and including helpful "Not eligible" comparisons only when clarifying why an alternative like a Freeship or NSP scheme applies instead).
8. Populate `missing_information` per scheme and `follow_up_questions` overall (2 to 4 short, practical questions in {target_language}) whenever key eligibility facts are not yet confirmed."""


def build_user_prompt(student: StudentMatchRequest, catalogue_payload: list[dict]) -> str:
    student_profile = {
        "state": student.state,
        "course": student.course,
        "study_year": student.study_year,
        "category": student.category,
        "annual_family_income_inr": student.annual_income,
        "previous_exam_marks_percent": student.marks,
        "college_type": student.college_type,
        "response_language": LANGUAGE_LABELS.get(student.language, "English"),
    }
    return (
        "Evaluate the following student profile against the verified scholarship catalogue.\n\n"
        f"STUDENT_PROFILE:\n{json.dumps(student_profile, ensure_ascii=False, indent=2)}\n\n"
        f"VERIFIED_SCHOLARSHIP_CATALOGUE:\n{json.dumps(catalogue_payload, ensure_ascii=False, indent=2)}"
    )


def _is_timeout_exception(exc: Exception) -> bool:
    cls_name = type(exc).__name__.lower()
    msg = str(exc).lower()
    return (
        isinstance(exc, TimeoutError)
        or "timeout" in cls_name
        or "timed out" in msg
        or "deadline exceeded" in msg
    )


def create_genai_client(api_key: str) -> genai.Client:
    return genai.Client(api_key=api_key)


def match_scholarships_with_gemini(
    student: StudentMatchRequest,
    timeout_seconds: float = DEFAULT_TIMEOUT_SECONDS,
) -> ScholarshipMatchResponse:
    api_key = resolve_gemini_api_key()
    if not api_key:
        raise MissingApiKeyError(
            "Server configuration error: GEMINI_API_KEY is not configured."
        )

    model_name = resolve_gemini_model()
    catalogue = load_scholarship_catalogue()
    catalogue_by_id = get_catalogue_by_id()
    catalogue_payload = [scheme.model_dump() for scheme in catalogue]

    try:
        client = create_genai_client(api_key=api_key)
        interaction = client.interactions.create(
            model=model_name,
            input=build_user_prompt(student, catalogue_payload),
            system_instruction=build_system_instruction(student.language),
            store=False,
            response_format={
                "type": "text",
                "mime_type": "application/json",
                "schema": GeminiMatchStructuredOutput.model_json_schema(),
            },
            timeout=timeout_seconds,
        )
    except GeminiServiceError:
        raise
    except Exception as exc:
        if _is_timeout_exception(exc):
            raise GeminiTimeoutError(
                "The AI scholarship matching service timed out. Please try again in a moment."
            ) from exc
        raise GeminiUpstreamError(
            "Unable to complete scholarship matching with the Gemini API right now."
        ) from exc

    raw_text = getattr(interaction, "output_text", None)
    if not raw_text or not raw_text.strip():
        raise GeminiUpstreamError("Gemini API returned an empty response.")

    try:
        parsed = GeminiMatchStructuredOutput.model_validate_json(raw_text)
    except Exception as exc:
        raise GeminiUpstreamError(
            "Gemini API returned an unexpected structured output format."
        ) from exc

    status_priority = {
        "Likely eligible": 0,
        "Possibly eligible – more information required": 1,
        "Not eligible": 2,
    }

    seen_ids: set[str] = set()
    matched_items: list[MatchedScholarshipResponseItem] = []

    for ev in parsed.evaluations:
        scheme = catalogue_by_id.get(ev.scheme_id)
        if scheme is None or ev.scheme_id in seen_ids:
            # Strictly discard any non-catalogue or duplicate scheme IDs
            continue
        seen_ids.add(ev.scheme_id)

        if (
            not scheme.application_deadline
            or scheme.application_deadline == "Not confirmed"
        ):
            verified_deadline = NOT_CONFIRMED_DEADLINE_LABELS[student.language]
        else:
            verified_deadline = ev.localized_deadline_note or scheme.application_deadline

        matched_items.append(
            MatchedScholarshipResponseItem(
                id=scheme.id,
                name=ev.localized_name.strip() or scheme.name,
                department=ev.localized_department.strip() or scheme.department,
                eligibility_status=ev.eligibility_status,
                eligibility_conditions=(
                    ev.localized_eligibility_conditions.strip()
                    or scheme.eligibility_conditions
                ),
                income_limit=scheme.income_limit,
                reason_for_matching=ev.reason_for_matching.strip(),
                missing_information=[
                    item.strip() for item in ev.missing_information if item.strip()
                ],
                benefits=ev.localized_benefits.strip() or scheme.benefits,
                documents=[
                    doc.strip() for doc in ev.localized_documents if doc.strip()
                ]
                or scheme.required_documents,
                deadline=verified_deadline,
                official_application_link=scheme.official_application_url,
                source_url=scheme.source_url,
                last_verified_date=scheme.last_verified_date,
            )
        )

    if not matched_items:
        raise GeminiUpstreamError(
            "No verified catalogue scholarships could be matched from the AI response."
        )

    matched_items.sort(key=lambda item: status_priority.get(item.eligibility_status, 99))

    return ScholarshipMatchResponse(
        student_explanation=parsed.student_explanation.strip(),
        follow_up_questions=[
            q.strip() for q in parsed.follow_up_questions if q.strip()
        ],
        disclaimer=DISCLAIMERS[student.language],
        language=student.language,
        model_used=model_name,
        matching_scholarships=matched_items,
    )
