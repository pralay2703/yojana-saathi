import json
from typing import Any, Optional

from agent_tools import (
    GEMINI_AGENT_TOOLS,
    compute_missing_profile_summary,
    execute_agent_tool,
)
from gemini_service import (
    DEFAULT_TIMEOUT_SECONDS,
    DISCLAIMERS,
    LANGUAGE_LABELS,
    GeminiServiceError,
    GeminiTimeoutError,
    GeminiUpstreamError,
    MissingApiKeyError,
    _is_timeout_exception,
    create_genai_client,
    resolve_gemini_api_key,
    resolve_gemini_model,
)
from schemas import ChatTurnResponse, SupportedLanguage
from session_store import ConversationSession

MAX_TOOL_HOPS = 5

INITIAL_FIELD_QUESTIONS: dict[str, dict[str, str]] = {
    "en": {
        "greeting": (
            "Namaskar! I am Yojana Saathi, your scholarship assistant for Maharashtra and National scholarships."
        ),
        "state": "To get started, which state is your permanent domicile/residence in? (For example, Maharashtra)",
        "course": "Which course or stream are you currently studying in? (For example, Class 11–12, ITI, Diploma, BA/BCom/BSc, Engineering, Medical/Pharmacy, or Postgraduate)",
        "study_year": "Which year of your course are you currently studying in? (1st, 2nd, 3rd, 4th, or Final year)",
        "category": "Which social/reservation category do you belong to? (General/Open, OBC, SC, ST, VJNT/NT, SBC, SEBC, EWS, or Minority)",
        "annual_income": "What is your family's total annual income in rupees (as per your Tehsildar Income Certificate)?",
        "marks": "What percentage of marks did you score in your last passed exam?",
        "college_type": "Is your school or college a Government / Govt-Aided institute or a Private institute?",
        "complete": "Your student profile is complete! Would you like me to search matching scholarships or generate a document checklist?",
    },
    "mr": {
        "greeting": (
            "नमस्कार! मी 'योजना साथी' आहे — महाराष्ट्र (महाडीबीटी) आणि राष्ट्रीय शिष्यवृत्ती शोधण्यासाठी तुमचा मार्गदर्शक."
        ),
        "state": "सुरुवात करण्यासाठी सांगा, तुमचे कायमचे अधिवास (Domicile) राज्य कोणते आहे? (उदा. महाराष्ट्र)",
        "course": "तुम्ही सध्या कोणता अभ्यासक्रम शिकत आहात? (उदा. ११ वी–१२ वी, आयटीआय, पॉलिटेक्निक डिप्लोमा, पदवी BA/BCom/BSc, इंजिनिअरिंग, वैद्यकीय/फार्मसी किंवा पदव्युत्तर)",
        "study_year": "तुम्ही सध्या अभ्यासक्रमाच्या कोणत्या वर्षात शिकत आहात? (पहिले, दुसरे, तिसरे, चौथे की शेवटचे वर्ष)",
        "category": "तुमचा प्रवर्ग (Category) कोणता आहे? (खुला/Open, OBC, SC, ST, VJNT/NT, SBC, SEBC, EWS किंवा अल्पसंख्याक/Minority)",
        "annual_income": "तहसीलदार उत्पन्नाच्या दाखल्यानुसार तुमच्या कुटुंबाचे एकूण वार्षिक उत्पन्न (रुपयांमध्ये) किती आहे?",
        "marks": "तुम्हाला मागील उत्तीर्ण परीक्षेत किती टक्के (%) गुण मिळाले होते?",
        "college_type": "तुमचे महाविद्यालय सरकारी / अनुदानित आहे की खाजगी (Private)?",
        "complete": "तुमची सर्व प्राथमिक माहिती पूर्ण झाली आहे! मी तुमच्यासाठी लागू होणाऱ्या शिष्यवृत्ती शोधू का?",
    },
    "hi": {
        "greeting": (
            "नमस्कार! मैं 'योजना साथी' हूँ — महाराष्ट्र (महाडीबीटी) और राष्ट्रीय छात्रवृत्ति खोजने में आपकी सहायक।"
        ),
        "state": "शुरुआत करने के लिए बताएं, आपका स्थायी निवास (Domicile) किस राज्य में है? (उदाहरण: महाराष्ट्र)",
        "course": "आप अभी कौन-सा कोर्स या पढ़ाई कर रहे हैं? (जैसे कक्षा 11–12, आईटीआई, पॉलिटेक्निक डिप्लोमा, स्नातक BA/BCom/BSc, इंजीनियरिंग, मेडिकल/फार्मेसी या स्नातकोत्तर)",
        "study_year": "आप अभी अपने कोर्स के किस वर्ष में पढ़ रहे हैं? (प्रथम, द्वितीय, तृतीय, चतुर्थ या अंतिम वर्ष)",
        "category": "आपकी श्रेणी (Category) कौन-सी है? (सामान्य/Open, OBC, SC, ST, VJNT/NT, SBC, SEBC, EWS या अल्पसंख्यक/Minority)",
        "annual_income": "तहसीलदार आय प्रमाण पत्र के अनुसार आपके परिवार की कुल वार्षिक आय (रुपयों में) कितनी है?",
        "marks": "आपने अपनी पिछली उत्तीर्ण परीक्षा में कितने प्रतिशत (%) अंक प्राप्त किए थे?",
        "college_type": "आपका कॉलेज सरकारी / सहायता प्राप्त है या निजी (प्राइवेट)?",
        "complete": "आपकी प्रोफ़ाइल की जानकारी पूरी हो गई है! क्या मैं आपके लिए उपयुक्त छात्रवृत्तियां खोजूं?",
    },
}

FALLBACK_STEP_LIMIT_REPLIES: dict[str, str] = {
    "en": "I have updated your details. Please let me know how you would like to proceed or share the next missing detail.",
    "mr": "मी तुमची माहिती नोंदवली आहे. कृपया पुढील माहिती सांगा किंवा शिष्यवृत्ती शोधायला सांगा.",
    "hi": "मैंने आपकी जानकारी दर्ज कर ली है। कृपया अगली जानकारी बताएं या छात्रवृत्ति खोजने के लिए कहें।",
}


def build_initial_greeting(session: ConversationSession) -> str:
    lang_pack = INITIAL_FIELD_QUESTIONS.get(session.language, INITIAL_FIELD_QUESTIONS["en"])
    summary = compute_missing_profile_summary(session)
    next_field = summary.get("next_field_to_ask")
    question = lang_pack.get(next_field, lang_pack["complete"]) if next_field else lang_pack["complete"]
    return f"{lang_pack['greeting']} {question}"


def build_session_response(
    session: ConversationSession,
    *,
    reply: str,
    model_used: str,
    tools_used: Optional[list[str]] = None,
) -> ChatTurnResponse:
    summary = compute_missing_profile_summary(session)
    return ChatTurnResponse(
        session_id=session.session_id,
        reply=reply,
        language=session.language,
        model_used=model_used,
        profile=session.profile.model_copy(deep=True),
        missing_fields=summary["missing_fields"],
        ambiguous_fields=summary["ambiguous_fields"],
        is_profile_complete=summary["is_profile_complete"],
        matched_scholarships=list(session.matched_scholarships),
        document_checklist=list(session.document_checklist),
        tools_used=list(tools_used or []),
        messages=list(session.messages),
        disclaimer=DISCLAIMERS[session.language],
    )


def start_or_reset_chat_session(session: ConversationSession) -> ChatTurnResponse:
    greeting = build_initial_greeting(session)
    session.append_message("assistant", greeting)
    return build_session_response(
        session,
        reply=greeting,
        model_used="session-init",
        tools_used=[],
    )


def _build_chat_system_instruction(session: ConversationSession) -> str:
    target_language = LANGUAGE_LABELS.get(session.language, "English")
    summary = compute_missing_profile_summary(session)
    last_assistant_msg = next(
        (m.content for m in reversed(session.messages) if m.role == "assistant"),
        "",
    )

    state_snapshot = {
        "collected_fields": summary["collected_fields"],
        "missing_fields": summary["missing_fields"],
        "ambiguous_fields": summary["ambiguous_fields"],
        "is_profile_complete": summary["is_profile_complete"],
        "next_recommended_field_to_ask": summary["next_field_to_ask"],
        "last_assistant_message": last_assistant_msg,
    }

    return f"""You are Yojana Saathi, a warm, trustworthy scholarship advisor helping students across Maharashtra, India find verified government scholarships on MahaDBT and the National Scholarship Portal (NSP).

STRICT BEHAVIOUR & SAFETY RULES:
1. LANGUAGE: Respond ENTIRELY in {target_language} using simple, encouraging, everyday language suitable for rural and first-generation students.
2. TOOL USAGE (MANDATORY):
   - Whenever the student shares ANY new or corrected personal/academic detail (even a short answer like "Maharashtra", "OBC", "78%", or multiple facts in one sentence), call `update_student_profile` first with ONLY the fields the student explicitly stated. NEVER invent or guess unstated student fields.
   - If the student gives an unclear or ambiguous value, pass `ambiguous_field` and `ambiguity_reason` or ask a polite clarification question.
   - Use `get_missing_student_information` whenever needed to check remaining fields.
   - Once all 7 fields are collected (`is_profile_complete` is true) OR if the student explicitly asks to check/search scholarships right away, call `search_scholarships`.
   - When the student asks about a specific scholarship's rules, call `get_scholarship_details`.
   - When the student asks what documents to prepare, call `generate_document_checklist`.
3. ONE QUESTION AT A TIME & NO REPETITION:
   - During onboarding, ask ONLY ONE clear question at a time (for `next_recommended_field_to_ask`).
   - NEVER re-ask for any field already present in `collected_fields` unless the student asks to change it.
   - If `ambiguous_fields` has an entry, clarify that field first before asking new fields.
4. ZERO HALLUCINATION & HONESTY:
   - Recommend ONLY scholarships returned by `search_scholarships` or `get_scholarship_details`.
   - NEVER invent scholarship names, benefit rupee figures, income limits, deadlines, required documents, or URLs.
   - Clearly distinguish "Likely eligible" (core profile matches, subject to document verification) from "Possibly eligible – more information required" (extra conditions like CAP round admission, Non-Creamy Layer, hostel stay, >80th Class 12 percentile, or >=40% disability certificate must be confirmed).
   - Never guarantee scholarship approval. Where a deadline is "Not confirmed", tell the student to check current session dates on the official portal (`https://mahadbt2.maharashtra.gov.in/` or `https://scholarships.gov.in/`).

CURRENT_SESSION_STATE_JSON:
{json.dumps(state_snapshot, ensure_ascii=False, indent=2)}"""


def _serialize_step(step: Any) -> dict[str, Any]:
    if hasattr(step, "model_dump"):
        return step.model_dump()
    if isinstance(step, dict):
        return dict(step)
    return {
        k: v
        for k, v in vars(step).items()
        if not k.startswith("_") and v is not None
    }


def _extract_reply_text(interaction: Any) -> str:
    direct = getattr(interaction, "output_text", None)
    if isinstance(direct, str) and direct.strip():
        return direct.strip()

    chunks: list[str] = []
    for step in getattr(interaction, "steps", None) or []:
        step_type = getattr(step, "type", None) or (
            step.get("type") if isinstance(step, dict) else None
        )
        if step_type == "model_output":
            content_list = getattr(step, "content", None) or (
                step.get("content") if isinstance(step, dict) else []
            )
            for block in content_list or []:
                b_type = getattr(block, "type", None) or (
                    block.get("type") if isinstance(block, dict) else None
                )
                b_text = getattr(block, "text", None) or (
                    block.get("text") if isinstance(block, dict) else None
                )
                if b_type == "text" and isinstance(b_text, str) and b_text.strip():
                    chunks.append(b_text.strip())
    return "\n".join(chunks).strip()


def run_chat_turn(
    session: ConversationSession,
    user_message: str,
    *,
    language: Optional[SupportedLanguage] = None,
    timeout_seconds: float = DEFAULT_TIMEOUT_SECONDS,
) -> ChatTurnResponse:
    """
    Execute one user conversational turn using `gemini-helium` (or configured verified model)
    with stateless (`store=False`) function calling, capped at MAX_TOOL_HOPS=5 tool hops.
    Never silently switches models on failure, and never logs API keys or student PII.
    """
    if language:
        session.language = language

    api_key = resolve_gemini_api_key()
    if not api_key:
        raise MissingApiKeyError(
            "Server configuration error: GEMINI_API_KEY is not configured."
        )

    # Strictly use the verified model (defaults to 'gemini-helium') — never silently switch models
    model_name = resolve_gemini_model()
    client = create_genai_client(api_key=api_key)

    working_steps: list[dict[str, Any]] = list(session.steps_history)
    working_steps.append(
        {
            "type": "user_input",
            "content": [{"type": "text", "text": user_message}],
        }
    )

    tools_used: list[str] = []
    final_reply: str = ""

    try:
        for _hop in range(MAX_TOOL_HOPS):
            interaction = client.interactions.create(
                model=model_name,
                store=False,
                input=working_steps,
                system_instruction=_build_chat_system_instruction(session),
                tools=GEMINI_AGENT_TOOLS,
                timeout=timeout_seconds,
            )

            raw_steps = getattr(interaction, "steps", None) or []
            function_calls: list[tuple[str, str, dict[str, Any]]] = []

            for step in raw_steps:
                serialized = _serialize_step(step)
                working_steps.append(serialized)

                step_type = getattr(step, "type", None) or serialized.get("type")
                if step_type == "function_call":
                    fc_id = getattr(step, "id", None) or serialized.get("id") or ""
                    fc_name = getattr(step, "name", None) or serialized.get("name") or ""
                    fc_args = getattr(step, "arguments", None)
                    if fc_args is None:
                        fc_args = serialized.get("arguments") or {}
                    if hasattr(fc_args, "model_dump"):
                        fc_args = fc_args.model_dump()
                    elif not isinstance(fc_args, dict):
                        fc_args = {}
                    function_calls.append((str(fc_id), str(fc_name), fc_args))

            if not function_calls:
                final_reply = _extract_reply_text(interaction)
                break

            # Execute requested backend tools deterministically
            for call_id, tool_name, tool_args in function_calls:
                tools_used.append(tool_name)
                tool_output = execute_agent_tool(session, tool_name, tool_args)
                working_steps.append(
                    {
                        "type": "function_result",
                        "name": tool_name,
                        "call_id": call_id,
                        "result": [
                            {
                                "type": "text",
                                "text": json.dumps(tool_output, ensure_ascii=False),
                            }
                        ],
                    }
                )
        else:
            # Reached MAX_TOOL_HOPS=5 without a plain text answer: synthesize final text with tools disabled
            synth_interaction = client.interactions.create(
                model=model_name,
                store=False,
                input=working_steps,
                system_instruction=_build_chat_system_instruction(session),
                timeout=timeout_seconds,
            )
            for step in getattr(synth_interaction, "steps", None) or []:
                working_steps.append(_serialize_step(step))
            final_reply = _extract_reply_text(synth_interaction)

    except GeminiServiceError:
        raise
    except Exception as exc:
        if _is_timeout_exception(exc):
            raise GeminiTimeoutError(
                "The AI scholarship assistant timed out. Please try again in a moment."
            ) from exc
        raise GeminiUpstreamError(
            "Unable to complete chat response with the Gemini API right now."
        ) from exc

    if not final_reply:
        final_reply = FALLBACK_STEP_LIMIT_REPLIES.get(
            session.language, FALLBACK_STEP_LIMIT_REPLIES["en"]
        )

    # Commit transactional steps & UI messages only after turn succeeds
    session.steps_history = working_steps
    session.trim_steps_if_needed()
    session.append_message("user", user_message)
    session.append_message("assistant", final_reply)

    return build_session_response(
        session,
        reply=final_reply,
        model_used=model_name,
        tools_used=tools_used,
    )
