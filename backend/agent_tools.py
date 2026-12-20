import re
from typing import Any, Optional

from catalogue import get_catalogue_by_id, load_scholarship_catalogue
from gemini_service import NOT_CONFIRMED_DEADLINE_LABELS
from schemas import (
    CatalogueScheme,
    ConversationProfile,
    DocumentChecklistItem,
    EligibilityStatus,
    MatchedScholarshipResponseItem,
    PROFILE_FIELD_ORDER,
)
from session_store import ConversationSession

PROFESSIONAL_COURSES = {
    "Engineering / B.E. / B.Tech",
    "Medical / Nursing / Pharmacy",
    "Polytechnic Diploma",
    "Agriculture / Dairy / Allied Sciences",
    "Law / B.Ed / D.Ed",
    "Postgraduate (MA / MSc / MCom / MBA / MCA)",
}

DEGREE_OR_PG_COURSES = {
    "Undergraduate (BA / BCom / BSc / BCA)",
    "Engineering / B.E. / B.Tech",
    "Medical / Nursing / Pharmacy",
    "Agriculture / Dairy / Allied Sciences",
    "Law / B.Ed / D.Ed",
    "Postgraduate (MA / MSc / MCom / MBA / MCA)",
}

POST_HSC_COURSES = DEGREE_OR_PG_COURSES | {"Polytechnic Diploma"}


def _normalize_state(raw: str) -> tuple[Optional[str], Optional[str]]:
    text = raw.strip()
    lower = text.lower()
    if not text:
        return None, None

    if (
        "studying in maharashtra" in lower
        or "महाराष्ट्रात शिक्षण" in text
        or "महाराष्ट्र में अध्ययन" in text
    ):
        return "Other State (Studying in Maharashtra)", None

    if lower in {"maharashtra", "mh", "maharastra"} or "maharashtra" in lower or "महाराष्ट्र" in text:
        if "outside" in lower or "not " in lower or "बाहेर" in text or "बाहर" in text:
            return "Other State", None
        return "Maharashtra", None

    known_other_states = (
        "karnataka",
        "gujarat",
        "madhya pradesh",
        "uttar pradesh",
        "telangana",
        "andhra",
        "goa",
        "rajasthan",
        "bihar",
        "delhi",
        "tamil nadu",
        "kerala",
        "west bengal",
        "punjab",
        "haryana",
        "odisha",
        "chhattisgarh",
        "jharkhand",
        "other state",
    )
    if (
        any(st in lower for st in known_other_states)
        or any(
            st in text
            for st in ("इतर राज्य", "अन्य राज्य", "कर्नाटक", "गुजरात", "मध्य प्रदेश", "उत्तर प्रदेश", "गोवा", "बिहार", "राजस्थान", "दिल्ली")
        )
    ):
        return "Other State", None

    return None, (
        f"Could not confirm state '{text}'. Please clarify whether your domicile state is Maharashtra or another state."
    )


def _normalize_category(raw: str) -> tuple[Optional[str], Optional[str]]:
    text = raw.strip()
    lower = text.lower()
    if not text:
        return None, None

    if (
        re.search(r"\bvjnt\b|\bnt\b|\bnt-[abcd]\b|\bvj\b", lower)
        or "vimukta" in lower
        or "nomadic" in lower
        or any(tok in text for tok in ("विमुक्त", "भटक्या", "घुमंतू", "व्हीजेएनटी", "एनटी"))
    ):
        return "VJNT / NT", None

    if (
        re.search(r"\bsebc\b", lower)
        or "socially and educationally" in lower
        or any(tok in text for tok in ("एसईबीसी", "सामाजिक व शैक्षणिक", "सामाजिक और शैक्षणिक"))
    ):
        return "SEBC", None

    if (
        re.search(r"\bsbc\b", lower)
        or "special backward" in lower
        or any(tok in text for tok in ("एसबीसी", "विशेष मागास", "विशेष पिछड़ा"))
    ):
        return "SBC", None

    if (
        re.search(r"\bobc\b", lower)
        or "other backward" in lower
        or any(tok in text for tok in ("ओबीसी", "इतर मागास", "अन्य पिछड़ा"))
    ):
        return "OBC", None

    if (
        re.search(r"\bsc\b", lower)
        or "scheduled caste" in lower
        or "navbouddha" in lower
        or any(tok in text for tok in ("अनुसूचित जाती", "अनुसूचित जाति", "एससी", "नवबौद्ध"))
    ):
        return "SC", None

    if (
        re.search(r"\bst\b", lower)
        or "scheduled tribe" in lower
        or "adivasi" in lower
        or any(tok in text for tok in ("अनुसूचित जमाती", "अनुसूचित जनजाति", "एसटी", "आदिवासी"))
    ):
        return "ST", None

    if (
        re.search(r"\bews\b", lower)
        or "economically weaker" in lower
        or any(tok in text for tok in ("ईडब्ल्यूएस", "आर्थिकदृष्ट्या दुर्बल", "आर्थिक रूप से कमजोर"))
    ):
        return "EWS", None

    if (
        "minority" in lower
        or re.search(r"\b(muslim|christian|sikh|jain|buddhist|parsi)\b", lower)
        or any(
            tok in text
            for tok in ("अल्पसंख्याक", "अल्पसंख्यक", "मुस्लिम", "ख्रिश्चन", "ईसाई", "शीख", "सिख", "जैन", "बौद्ध", "पारसी")
        )
    ):
        return "Minority", None

    if (
        re.search(r"\b(general|open|unreserved)\b", lower)
        or any(tok in text for tok in ("खुला", "ओपन", "सामान्य", "जनरल"))
    ):
        return "General / Open", None

    return None, (
        f"Category '{text}' is ambiguous. Please specify General/Open, OBC, SC, ST, VJNT/NT, SBC, SEBC, EWS, or Minority."
    )


def _normalize_course(raw: str) -> tuple[Optional[str], Optional[str]]:
    text = raw.strip()
    lower = text.lower()
    if not text:
        return None, None

    exact_options = {
        "Class 11 / Class 12 (Junior College)",
        "ITI / Vocational Course",
        "Polytechnic Diploma",
        "Undergraduate (BA / BCom / BSc / BCA)",
        "Engineering / B.E. / B.Tech",
        "Medical / Nursing / Pharmacy",
        "Agriculture / Dairy / Allied Sciences",
        "Law / B.Ed / D.Ed",
        "Postgraduate (MA / MSc / MCom / MBA / MCA)",
    }
    if text in exact_options:
        return text, None

    if (
        re.search(r"\b(m\.?tech|m\.?e\.?|mba|mca|m\.?sc|m\.?com|m\.?a\.?|postgraduate|post[- ]graduate|masters?)\b", lower)
        or any(tok in text for tok in ("पदव्युत्तर", "स्नातकोत्तर", "एमए", "एमएससी", "एमकॉम", "एमबीए", "एमसीए", "एमटेक"))
    ):
        return "Postgraduate (MA / MSc / MCom / MBA / MCA)", None

    if (
        re.search(r"\b(engineering|b\.?tech|b\.?e\.?|computer engineering|mechanical|civil|electrical|entc)\b", lower)
        or any(tok in text for tok in ("इंजिनिअरिंग", "इंजीनियरिंग", "अभियांत्रिकी", "बीटेक", "बी.टेक"))
    ):
        return "Engineering / B.E. / B.Tech", None

    if (
        re.search(r"\b(medical|mbbs|bds|bams|bhms|nursing|b\.?sc nursing|pharmacy|b\.?pharm|d\.?pharm|physiotherapy)\b", lower)
        or any(tok in text for tok in ("वैद्यकीय", "मेडिकल", "एमबीबीएस", "नर्सिंग", "फार्मसी", "फार्मेसी"))
    ):
        return "Medical / Nursing / Pharmacy", None

    if (
        re.search(r"\b(polytechnic|diploma)\b", lower)
        or any(tok in text for tok in ("पॉलिटेक्निक", "डिप्लोमा", "पदविका"))
    ):
        return "Polytechnic Diploma", None

    if (
        re.search(r"\b(iti|vocational)\b", lower)
        or any(tok in text for tok in ("आयटीआय", "आईटीआई", "व्यावसायिक"))
    ):
        return "ITI / Vocational Course", None

    if (
        re.search(r"\b(agriculture|agri|dairy|horticulture|veterinary|fisheries)\b", lower)
        or any(tok in text for tok in ("कृषी", "कृषि", "दुग्ध", "शेतकी", "पशुसंवर्धन"))
    ):
        return "Agriculture / Dairy / Allied Sciences", None

    if (
        re.search(r"\b(law|llb|b\.?a\.? llb|b\.?ed|d\.?ed|d\.?el\.?ed)\b", lower)
        or any(tok in text for tok in ("विधी", "लॉ", "एलएलबी", "बीएड", "डीएड"))
    ):
        return "Law / B.Ed / D.Ed", None

    if (
        re.search(r"\b(11th|12th|class 11|class 12|hsc|fyjc|syjc|junior college|higher secondary)\b", lower)
        or any(tok in text for tok in ("११", "१२", "11वीं", "12वीं", "अकरावी", "बारावी", "ज्युनिअर", "जूनियर"))
    ):
        return "Class 11 / Class 12 (Junior College)", None

    if (
        re.search(r"\b(undergraduate|graduation|b\.?a\.?|b\.?com|b\.?sc|bca|bba|bms)\b", lower)
        or any(tok in text for tok in ("पदवी", "स्नातक", "बीए", "बीकॉम", "बीएससी", "बीसीए", "ग्रॅज्युएशन", "ग्रेजुएशन"))
    ):
        return "Undergraduate (BA / BCom / BSc / BCA)", None

    return None, (
        f"Course '{text}' is too general or unclear. Please clarify whether it is Class 11–12, ITI, Polytechnic Diploma, BA/BCom/BSc, Engineering, Medical/Pharmacy/Nursing, Agriculture, Law/B.Ed, or Postgraduate."
    )


def _normalize_study_year(raw: str) -> tuple[Optional[str], Optional[str]]:
    text = raw.strip()
    lower = text.lower()
    if not text:
        return None, None

    exact_years = {
        "1st Year",
        "2nd Year",
        "3rd Year",
        "4th Year",
        "5th Year / Final Year",
    }
    if text in exact_years:
        return text, None

    if (
        re.search(r"\b(5|5th|fifth|final)\b", lower)
        or any(tok in text for tok in ("पाचवे", "पाचव्या", "शेवटचे", "पंचम", "पांचवे", "अंतिम"))
    ):
        return "5th Year / Final Year", None
    if (
        re.search(r"\b(4|4th|fourth|be)\b", lower)
        or any(tok in text for tok in ("चौथे", "चौथ्या", "चतुर्थ"))
    ):
        return "4th Year", None
    if (
        re.search(r"\b(3|3rd|third|ty)\b", lower)
        or any(tok in text for tok in ("तिसरे", "तिसऱ्या", "तृतीय", "तीसरे"))
    ):
        return "3rd Year", None
    if (
        re.search(r"\b(2|2nd|second|sy|12th|class 12)\b", lower)
        or any(tok in text for tok in ("दुसरे", "दुसऱ्या", "द्वितीय", "दूसरे", "बारावी", "12वीं"))
    ):
        return "2nd Year", None
    if (
        re.search(r"\b(1|1st|first|fy|11th|class 11)\b", lower)
        or any(tok in text for tok in ("पहिले", "पहिल्या", "प्रथम", "पहले", "अकरावी", "11वीं"))
    ):
        return "1st Year", None

    return None, (
        f"Study year '{text}' could not be confirmed. Please specify 1st Year, 2nd Year, 3rd Year, 4th Year, or 5th/Final Year."
    )


def _normalize_college_type(raw: str) -> tuple[Optional[str], Optional[str]]:
    text = raw.strip()
    lower = text.lower()
    if not text:
        return None, None

    if (
        re.search(r"\b(private|unaided|self[- ]?financed)\b", lower)
        or any(tok in text for tok in ("खाजगी", "खासगी", "विनाअनुदानित", "निजी", "प्राइवेट"))
    ):
        return "Private", None

    if (
        re.search(r"\b(government|govt|gov|aided)\b", lower)
        or any(tok in text for tok in ("सरकारी", "शासकीय", "अनुदानित", "सहायता प्राप्त"))
    ):
        return "Government", None

    return None, (
        f"College type '{text}' is unclear. Please clarify whether your college is Government / Government-Aided or Private."
    )


def _normalize_income(raw: Any) -> tuple[Optional[float], Optional[str]]:
    if raw is None:
        return None, None
    try:
        val = float(raw)
    except (TypeError, ValueError):
        return None, f"Annual family income '{raw}' must be a valid rupee number."

    if val < 0 or val > 100_000_000:
        return None, "Annual family income must be between ₹0 and ₹10,00,00,000."
    if 0 < val < 1000:
        return None, (
            f"Income value '{val}' looks incomplete (for example, did you mean ₹{int(val * 100000):,} in lakhs or ₹{int(val * 1000):,} in thousands?). Please confirm total annual family income in rupees."
        )
    return round(val, 2), None


def _normalize_marks(raw: Any) -> tuple[Optional[float], Optional[str]]:
    if raw is None:
        return None, None
    try:
        val = float(raw)
    except (TypeError, ValueError):
        return None, f"Marks '{raw}' must be a valid percentage between 0 and 100."

    if val < 0 or val > 100:
        return None, f"Marks '{val}%' is outside 0 to 100. Please provide your percentage between 0 and 100."
    if 0 < val <= 10.0:
        return None, (
            f"Score '{val}' looks like a 10-point CGPA rather than a percentage. Please share your approximate exam percentage (0–100%)."
        )
    return round(val, 2), None


def compute_missing_profile_summary(session: ConversationSession) -> dict[str, Any]:
    profile_dict = session.profile.model_dump()
    collected = {
        key: profile_dict[key]
        for key in PROFILE_FIELD_ORDER
        if profile_dict.get(key) is not None
    }
    missing = [
        key for key in PROFILE_FIELD_ORDER if profile_dict.get(key) is None
    ]
    ambiguous = dict(session.ambiguous_fields)

    if ambiguous:
        next_field = next(iter(ambiguous.keys()))
    elif missing:
        next_field = missing[0]
    else:
        next_field = None

    return {
        "collected_fields": collected,
        "missing_fields": missing,
        "ambiguous_fields": ambiguous,
        "is_profile_complete": len(missing) == 0 and len(ambiguous) == 0,
        "next_field_to_ask": next_field,
    }


def tool_update_student_profile(
    session: ConversationSession,
    *,
    state: Optional[str] = None,
    course: Optional[str] = None,
    study_year: Optional[str] = None,
    category: Optional[str] = None,
    annual_income: Optional[float] = None,
    marks: Optional[float] = None,
    college_type: Optional[str] = None,
    ambiguous_field: Optional[str] = None,
    ambiguity_reason: Optional[str] = None,
) -> dict[str, Any]:
    """Validate and merge explicitly provided student fields into the session profile."""
    updated: dict[str, Any] = {}
    flagged: dict[str, str] = {}

    field_processors = [
        ("state", state, _normalize_state),
        ("course", course, _normalize_course),
        ("study_year", study_year, _normalize_study_year),
        ("category", category, _normalize_category),
        ("annual_income", annual_income, _normalize_income),
        ("marks", marks, _normalize_marks),
        ("college_type", college_type, _normalize_college_type),
    ]

    for field_name, raw_value, normalizer in field_processors:
        if raw_value is None:
            continue
        if isinstance(raw_value, str) and not raw_value.strip():
            continue

        clean_val, err_msg = normalizer(raw_value)
        if clean_val is not None:
            setattr(session.profile, field_name, clean_val)
            session.ambiguous_fields.pop(field_name, None)
            updated[field_name] = clean_val
        elif err_msg:
            session.ambiguous_fields[field_name] = err_msg
            flagged[field_name] = err_msg

    if (
        ambiguous_field
        and ambiguous_field in PROFILE_FIELD_ORDER
        and ambiguity_reason
        and ambiguity_reason.strip()
    ):
        session.ambiguous_fields[ambiguous_field] = ambiguity_reason.strip()
        flagged[ambiguous_field] = ambiguity_reason.strip()

    session.touch()
    # Keep previously computed scholarship cards synchronized if profile changed
    if updated and session.matched_scholarships:
        tool_search_scholarships(session, include_not_eligible=False)

    summary = compute_missing_profile_summary(session)
    return {
        "updated_fields": updated,
        "flagged_for_clarification": flagged,
        **summary,
    }


def tool_get_missing_student_information(session: ConversationSession) -> dict[str, Any]:
    """Return collected, missing, and ambiguous student profile fields."""
    return compute_missing_profile_summary(session)


def _evaluate_scheme_against_profile(
    scheme: CatalogueScheme,
    profile: ConversationProfile,
    language: str,
) -> MatchedScholarshipResponseItem:
    hard_disqualifiers: list[str] = []
    missing_info: list[str] = []
    positive_reasons: list[str] = []

    is_mahadbt = scheme.id.startswith("mahadbt-")

    # 1. State / Domicile check
    if is_mahadbt:
        if profile.state is None:
            missing_info.append("Maharashtra domicile status not yet provided")
        elif profile.state != "Maharashtra":
            hard_disqualifiers.append(
                f"Requires Maharashtra domicile (current state: {profile.state})."
            )
        else:
            positive_reasons.append("Maharashtra state matches MahaDBT domicile requirement")
    else:
        positive_reasons.append("National Scholarship Portal (NSP) scheme open across India")

    # 2. Category check
    if profile.category is None:
        missing_info.append("Student category not yet provided")
    elif profile.category not in scheme.category_restrictions:
        hard_disqualifiers.append(
            f"Restricted to {', '.join(scheme.category_restrictions)} categories (your category: {profile.category})."
        )
    else:
        positive_reasons.append(f"Category ({profile.category}) is eligible")

    # 3. Income check
    if profile.annual_income is None:
        missing_info.append("Annual family income not yet provided")
    else:
        if scheme.id in {"mahadbt-sc-freeship", "mahadbt-st-freeship"}:
            if profile.annual_income <= 250000:
                hard_disqualifiers.append(
                    "Freeship applies when annual family income exceeds ₹2,50,000 (at ₹2,50,000 or below, the Post-Matric Scholarship with maintenance allowance applies instead)."
                )
            else:
                positive_reasons.append(
                    f"Annual income (₹{int(profile.annual_income):,}) is above ₹2,50,000, matching Freeship rules"
                )
        elif scheme.income_limit is not None:
            if profile.annual_income > scheme.income_limit:
                hard_disqualifiers.append(
                    f"Annual family income (₹{int(profile.annual_income):,}) exceeds scheme limit of ₹{scheme.income_limit:,}."
                )
            else:
                positive_reasons.append(
                    f"Annual income (₹{int(profile.annual_income):,}) is within ₹{scheme.income_limit:,} limit"
                )

    # 4. Course restrictions check
    if profile.course is None:
        missing_info.append("Course / stream not yet provided")
    else:
        if scheme.id == "nsp-central-sector-college" and profile.course not in DEGREE_OR_PG_COURSES:
            hard_disqualifiers.append(
                "Central Sector Scholarship is only for regular Undergraduate or Postgraduate degree courses."
            )
        elif scheme.id == "mahadbt-panjabrao-deshmukh-hostel" and profile.course not in PROFESSIONAL_COURSES:
            hard_disqualifiers.append(
                "Applies to approved professional degree or diploma courses."
            )
        elif scheme.id == "mahadbt-state-minority" and profile.course not in POST_HSC_COURSES:
            hard_disqualifiers.append(
                "State Minority Part II applies to post-HSC degree, diploma, and postgraduate courses."
            )
        else:
            positive_reasons.append(f"Course ({profile.course}) aligns with scheme scope")

    # 5. Study year, marks & college type / scheme-specific verification conditions
    if profile.study_year is None:
        missing_info.append("Current year of study not yet provided")

    if profile.marks is None:
        missing_info.append("Previous exam percentage not yet provided")
    elif scheme.id == "nsp-central-sector-college" and profile.marks < 60:
        hard_disqualifiers.append(
            "Requires scoring above the 80th percentile in Class 12 board exams."
        )

    if profile.college_type is None:
        missing_info.append("College type (Government / Private) not yet provided")

    # Mandatory external verification conditions not collected in the 7 basic fields
    requires_extra_condition_confirmation = False

    if scheme.id == "mahadbt-panjabrao-deshmukh-hostel":
        requires_extra_condition_confirmation = True
        missing_info.append(
            "Confirm whether you live in a hostel or rented room away from your home village/town (and whether parent holds marginal farmer / registered labourer certificate)"
        )

    if scheme.id == "nsp-central-sector-college":
        requires_extra_condition_confirmation = True
        missing_info.append(
            "Confirm Class 12 board score is above the 80th percentile and you are not receiving another scholarship"
        )

    if scheme.id == "nsp-disability-post-matric":
        requires_extra_condition_confirmation = True
        missing_info.append(
            "Applicable only if student holds a certified UDID / benchmark disability certificate (40% or more)"
        )

    if (
        is_mahadbt
        and profile.college_type == "Private"
        and profile.course in PROFESSIONAL_COURSES
    ):
        missing_info.append(
            "Confirm admission was through centralized CAP round (management/institute-level seats are not eligible)"
        )

    if profile.category in {"OBC", "VJNT / NT", "SBC", "SEBC"} and is_mahadbt:
        missing_info.append("Valid Non-Creamy Layer (NCL) certificate required")

    if is_mahadbt and profile.state == "Maharashtra":
        missing_info.append("Official Maharashtra Domicile & Tehsildar Income Certificate required")

    # Determine final status
    any_core_field_missing = any(
        getattr(profile, f) is None for f in PROFILE_FIELD_ORDER
    )

    if hard_disqualifiers:
        status: EligibilityStatus = "Not eligible"
        reason = " ".join(hard_disqualifiers)
    elif any_core_field_missing or requires_extra_condition_confirmation:
        status = "Possibly eligible – more information required"
        reason = "; ".join(positive_reasons) + "." if positive_reasons else "Preliminary match pending profile details."
    else:
        status = "Likely eligible"
        reason = "; ".join(positive_reasons) + "."

    deadline_text = (
        NOT_CONFIRMED_DEADLINE_LABELS.get(language, NOT_CONFIRMED_DEADLINE_LABELS["en"])
        if not scheme.application_deadline or scheme.application_deadline == "Not confirmed"
        else scheme.application_deadline
    )

    return MatchedScholarshipResponseItem(
        id=scheme.id,
        name=scheme.name,
        department=scheme.department,
        eligibility_status=status,
        eligibility_conditions=scheme.eligibility_conditions,
        income_limit=scheme.income_limit,
        reason_for_matching=reason,
        missing_information=missing_info,
        benefits=scheme.benefits,
        documents=list(scheme.required_documents),
        deadline=deadline_text,
        official_application_link=scheme.official_application_url,
        source_url=scheme.source_url,
        last_verified_date=scheme.last_verified_date,
    )


def tool_search_scholarships(
    session: ConversationSession,
    *,
    include_not_eligible: bool = False,
) -> dict[str, Any]:
    """ Deterministically evaluate verified catalogue scholarships against the student's profile."""
    catalogue = load_scholarship_catalogue()
    evaluated = [
        _evaluate_scheme_against_profile(scheme, session.profile, session.language)
        for scheme in catalogue
    ]

    status_rank = {
        "Likely eligible": 0,
        "Possibly eligible – more information required": 1,
        "Not eligible": 2,
    }
    evaluated.sort(key=lambda item: status_rank.get(item.eligibility_status, 99))

    eligible_or_possible = [
        item for item in evaluated if item.eligibility_status != "Not eligible"
    ]
    session.matched_scholarships = eligible_or_possible
    session.touch()

    returned_items = evaluated if include_not_eligible else eligible_or_possible

    return {
        "profile_snapshot": session.profile.model_dump(),
        "total_matching_or_possible": len(eligible_or_possible),
        "scholarships": [item.model_dump() for item in returned_items],
        "verification_notice": (
            "All schemes come strictly from verified MahaDBT and NSP catalogue records. "
            "Deadlines marked 'Not confirmed' must be checked on the official portal."
        ),
    }


def tool_get_scholarship_details(
    session: ConversationSession,
    *,
    scheme_id: Optional[str] = None,
    query: Optional[str] = None,
) -> dict[str, Any]:
    """Fetch complete verified record for a single catalogue scholarship."""
    catalogue_by_id = get_catalogue_by_id()
    catalogue = load_scholarship_catalogue()

    matched_scheme: Optional[CatalogueScheme] = None

    if scheme_id and scheme_id.strip() in catalogue_by_id:
        matched_scheme = catalogue_by_id[scheme_id.strip()]
    else:
        search_term = (query or scheme_id or "").strip().lower()
        if search_term:
            for scheme in catalogue:
                if search_term in scheme.id.lower() or search_term in scheme.name.lower():
                    matched_scheme = scheme
                    break

    if matched_scheme is None:
        return {
            "found": False,
            "message": (
                "No matching scholarship exists in the verified Yojana Saathi catalogue "
                "(MahaDBT / NSP). Do not invent scheme details."
            ),
            "available_scheme_ids": [s.id for s in catalogue],
        }

    evaluated = _evaluate_scheme_against_profile(
        matched_scheme, session.profile, session.language
    )
    return {
        "found": True,
        "scheme": matched_scheme.model_dump(),
        "student_evaluation": evaluated.model_dump(),
    }


def tool_generate_document_checklist(
    session: ConversationSession,
    *,
    scheme_ids: Optional[list[str]] = None,
) -> dict[str, Any]:
    """Generate a deduplicated official document checklist for verified catalogue schemes."""
    catalogue_by_id = get_catalogue_by_id()

    target_schemes: list[CatalogueScheme] = []
    invalid_ids: list[str] = []

    if scheme_ids:
        for raw_id in scheme_ids:
            clean_id = str(raw_id).strip()
            if clean_id in catalogue_by_id:
                target_schemes.append(catalogue_by_id[clean_id])
            else:
                invalid_ids.append(clean_id)
    else:
        if not session.matched_scholarships:
            tool_search_scholarships(session, include_not_eligible=False)
        for item in session.matched_scholarships:
            # Skip specialist disability checklist unless explicitly requested
            if item.id == "nsp-disability-post-matric" and len(session.matched_scholarships) > 1:
                continue
            scheme = catalogue_by_id.get(item.id)
            if scheme:
                target_schemes.append(scheme)

    doc_to_schemes: dict[str, list[str]] = {}
    for scheme in target_schemes:
        for doc in scheme.required_documents:
            doc_to_schemes.setdefault(doc, [])
            if scheme.name not in doc_to_schemes[doc]:
                doc_to_schemes[doc].append(scheme.name)

    checklist_items = [
        DocumentChecklistItem(document=doc, required_for_schemes=schemes)
        for doc, schemes in doc_to_schemes.items()
    ]
    session.document_checklist = checklist_items
    session.touch()

    return {
        "schemes_included": [s.name for s in target_schemes],
        "ignored_unknown_scheme_ids": invalid_ids,
        "checklist": [item.model_dump() for item in checklist_items],
    }


GEMINI_AGENT_TOOLS: list[dict[str, Any]] = [
    {
        "type": "function",
        "name": "update_student_profile",
        "description": (
            "Save or update one or more student profile fields explicitly stated by the student. "
            "Pass ONLY fields the student actually mentioned; never guess or invent missing values."
        ),
        "parameters": {
            "type": "object",
            "properties": {
                "state": {
                    "type": "string",
                    "description": "Student's domicile/residence state (e.g., 'Maharashtra', 'Other State', 'Other State (Studying in Maharashtra)').",
                },
                "course": {
                    "type": "string",
                    "description": "Current course or stream (e.g., Engineering / B.E. / B.Tech, Undergraduate BA/BCom/BSc, Class 11/12, Polytechnic Diploma, ITI, Medical/Nursing/Pharmacy, Agriculture, Law/B.Ed, Postgraduate).",
                },
                "study_year": {
                    "type": "string",
                    "description": "Current year of study (e.g., '1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year / Final Year').",
                },
                "category": {
                    "type": "string",
                    "description": "Social/reservation category (e.g., 'General / Open', 'OBC', 'SC', 'ST', 'VJNT / NT', 'SBC', 'SEBC', 'EWS', 'Minority').",
                },
                "annual_income": {
                    "type": "number",
                    "description": "Total annual family income in Indian Rupees (INR), e.g. 120000 for 1.2 lakh.",
                },
                "marks": {
                    "type": "number",
                    "description": "Previous qualifying exam percentage between 0 and 100 (e.g. 78.5).",
                },
                "college_type": {
                    "type": "string",
                    "description": "College/institute type: 'Government' (includes Govt-Aided) or 'Private'.",
                },
                "ambiguous_field": {
                    "type": "string",
                    "description": "Optional field name if the student gave an unclear/ambiguous answer that needs clarification.",
                },
                "ambiguity_reason": {
                    "type": "string",
                    "description": "Optional reason why `ambiguous_field` needs clarification.",
                },
            },
        },
    },
    {
        "type": "function",
        "name": "get_missing_student_information",
        "description": (
            "Check which student profile fields are already collected, which are missing, "
            "which are ambiguous, and the single next recommended question to ask."
        ),
        "parameters": {
            "type": "object",
            "properties": {},
        },
    },
    {
        "type": "function",
        "name": "search_scholarships",
        "description": (
            "Search and evaluate verified Maharashtra MahaDBT and National Scholarship Portal (NSP) "
            "schemes against the student's current profile. Always call this before recommending scholarships."
        ),
        "parameters": {
            "type": "object",
            "properties": {
                "include_not_eligible": {
                    "type": "boolean",
                    "description": "Set true only if the student also asks why they do not qualify for other schemes.",
                }
            },
        },
    },
    {
        "type": "function",
        "name": "get_scholarship_details",
        "description": (
            "Retrieve complete verified eligibility rules, benefits, documents, deadline status, "
            "and official portal URLs for a specific scholarship in the catalogue."
        ),
        "parameters": {
            "type": "object",
            "properties": {
                "scheme_id": {
                    "type": "string",
                    "description": "Exact catalogue scheme ID (e.g., 'mahadbt-ebc-shahu-maharaj').",
                },
                "query": {
                    "type": "string",
                    "description": "Keyword or partial name search if exact scheme_id is unknown.",
                },
            },
        },
    },
    {
        "type": "function",
        "name": "generate_document_checklist",
        "description": (
            "Build a deduplicated list of required official documents for matched or specified catalogue scholarships."
        ),
        "parameters": {
            "type": "object",
            "properties": {
                "scheme_ids": {
                    "type": "array",
                    "items": {"type": "string"},
                    "description": "Optional list of verified catalogue scheme IDs. Omit to generate for all matched scholarships.",
                }
            },
        },
    },
]


def execute_agent_tool(
    session: ConversationSession,
    tool_name: str,
    raw_arguments: Optional[dict[str, Any]] = None,
) -> dict[str, Any]:
    """Validate tool name and arguments, execute deterministically, and return JSON-safe dict."""
    args = raw_arguments if isinstance(raw_arguments, dict) else {}

    if tool_name == "update_student_profile":
        return tool_update_student_profile(
            session,
            state=args.get("state"),
            course=args.get("course"),
            study_year=args.get("study_year"),
            category=args.get("category"),
            annual_income=args.get("annual_income"),
            marks=args.get("marks"),
            college_type=args.get("college_type"),
            ambiguous_field=args.get("ambiguous_field"),
            ambiguity_reason=args.get("ambiguity_reason"),
        )

    if tool_name == "get_missing_student_information":
        return tool_get_missing_student_information(session)

    if tool_name == "search_scholarships":
        return tool_search_scholarships(
            session,
            include_not_eligible=bool(args.get("include_not_eligible", False)),
        )

    if tool_name == "get_scholarship_details":
        return tool_get_scholarship_details(
            session,
            scheme_id=args.get("scheme_id"),
            query=args.get("query"),
        )

    if tool_name == "generate_document_checklist":
        raw_ids = args.get("scheme_ids")
        scheme_ids = (
            [str(x) for x in raw_ids if x is not None]
            if isinstance(raw_ids, list)
            else None
        )
        return tool_generate_document_checklist(session, scheme_ids=scheme_ids)

    return {
        "error": f"Unknown tool '{tool_name}'. Use only declared Yojana Saathi tools.",
    }
