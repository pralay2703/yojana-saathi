from typing import Literal, Optional
from pydantic import BaseModel, Field, field_validator


EligibilityStatus = Literal[
    "Likely eligible",
    "Possibly eligible – more information required",
    "Not eligible",
]

SupportedLanguage = Literal["en", "mr", "hi"]

PROFILE_FIELD_ORDER: tuple[str, ...] = (
    "state",
    "course",
    "study_year",
    "category",
    "annual_income",
    "marks",
    "college_type",
)


class StudentMatchRequest(BaseModel):
    state: str = Field(..., min_length=1, max_length=120)
    course: str = Field(..., min_length=1, max_length=160)
    study_year: str = Field(..., min_length=1, max_length=80)
    category: str = Field(..., min_length=1, max_length=100)
    annual_income: float = Field(..., ge=0, le=100_000_000)
    marks: float = Field(..., ge=0, le=100)
    college_type: str = Field(..., min_length=1, max_length=80)
    language: SupportedLanguage = Field(default="en")

    @field_validator("state", "course", "study_year", "category", "college_type")
    @classmethod
    def strip_and_require_non_blank(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank.")
        return cleaned


class ConversationProfile(BaseModel):
    """Partial structured student profile maintained across conversational turns."""

    state: Optional[str] = None
    course: Optional[str] = None
    study_year: Optional[str] = None
    category: Optional[str] = None
    annual_income: Optional[float] = None
    marks: Optional[float] = None
    college_type: Optional[str] = None


class CatalogueScheme(BaseModel):
    id: str
    name: str
    department: str
    eligibility_conditions: str
    income_limit: Optional[int] = None
    income_limit_note: str
    course_restrictions: str
    category_restrictions: list[str]
    benefits: str
    required_documents: list[str]
    application_deadline: Optional[str] = "Not confirmed"
    official_application_url: str
    source_url: str
    last_verified_date: str


class GeminiSchemeEvaluation(BaseModel):
    scheme_id: str = Field(
        description="Exact 'id' from the provided verified scholarship catalogue."
    )
    localized_name: str = Field(
        description="Scheme name in the student's selected language (keep official scheme title clear)."
    )
    localized_department: str = Field(
        description="Department name in the student's selected language."
    )
    eligibility_status: EligibilityStatus = Field(
        description="Must be one of: 'Likely eligible', 'Possibly eligible – more information required', or 'Not eligible'."
    )
    localized_eligibility_conditions: str = Field(
        description="Simple-language summary of official eligibility rules from the catalogue in the selected language."
    )
    reason_for_matching: str = Field(
        description="Plain-language explanation in the selected language of how the student's profile compares to this scheme's rules."
    )
    missing_information: list[str] = Field(
        description="Specific unconfirmed details needed to verify eligibility (e.g., CAP round admission, Maharashtra domicile certificate, Non-Creamy Layer, hostel stay, UDID disability status), in the selected language."
    )
    localized_benefits: str = Field(
        description="Benefits translated accurately from the catalogue without inventing unverified amounts."
    )
    localized_documents: list[str] = Field(
        description="Required documents from the catalogue translated into the selected language."
    )
    localized_deadline_note: str = Field(
        description="Application deadline note in the selected language. If the catalogue says 'Not confirmed', state clearly that the current session deadline is not confirmed and must be checked on the official portal."
    )


class GeminiMatchStructuredOutput(BaseModel):
    student_explanation: str = Field(
        description="Warm, clear, rural-student-friendly summary in the selected language explaining the overall findings without guaranteeing approval."
    )
    follow_up_questions: list[str] = Field(
        description="2 to 4 concise follow-up questions in the selected language asking about missing details that affect final eligibility."
    )
    evaluations: list[GeminiSchemeEvaluation] = Field(
        description="Relevant scholarship evaluations grounded strictly in the provided catalogue."
    )


class MatchedScholarshipResponseItem(BaseModel):
    id: str
    name: str
    department: str
    eligibility_status: EligibilityStatus
    eligibility_conditions: str
    income_limit: Optional[int] = None
    reason_for_matching: str
    missing_information: list[str]
    benefits: str
    documents: list[str]
    deadline: str
    official_application_link: str
    source_url: str
    last_verified_date: str


class ScholarshipMatchResponse(BaseModel):
    student_explanation: str
    follow_up_questions: list[str]
    disclaimer: str
    language: SupportedLanguage
    model_used: str
    matching_scholarships: list[MatchedScholarshipResponseItem]


class DocumentChecklistItem(BaseModel):
    document: str
    required_for_schemes: list[str]


class ChatSessionStartRequest(BaseModel):
    language: SupportedLanguage = Field(default="en")
    profile_seed: Optional[ConversationProfile] = None


class ChatMessageItem(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class ChatTurnRequest(BaseModel):
    session_id: Optional[str] = Field(default=None, max_length=64)
    message: str = Field(..., min_length=1, max_length=1500)
    language: SupportedLanguage = Field(default="en")
    profile_seed: Optional[ConversationProfile] = None

    @field_validator("message")
    @classmethod
    def strip_non_blank_message(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Message cannot be blank.")
        return cleaned


class ChatTurnResponse(BaseModel):
    session_id: str
    reply: str
    language: SupportedLanguage
    model_used: str
    profile: ConversationProfile
    missing_fields: list[str]
    ambiguous_fields: dict[str, str]
    is_profile_complete: bool
    matched_scholarships: list[MatchedScholarshipResponseItem] = Field(default_factory=list)
    document_checklist: list[DocumentChecklistItem] = Field(default_factory=list)
    tools_used: list[str] = Field(default_factory=list)
    messages: list[ChatMessageItem] = Field(default_factory=list)
    disclaimer: str
