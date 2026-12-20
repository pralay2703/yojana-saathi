import os
from pathlib import Path
from typing import Optional

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from catalogue import load_scholarship_catalogue
from chat_agent import (
    build_session_response,
    run_chat_turn,
    start_or_reset_chat_session,
)
from gemini_service import (
    GeminiTimeoutError,
    GeminiUpstreamError,
    MissingApiKeyError,
    UnverifiedModelError,
    match_scholarships_with_gemini,
    resolve_gemini_api_key,
    resolve_gemini_model,
)
from rate_limiter import enforce_rate_limit
from schemas import (
    ChatSessionStartRequest,
    ChatTurnRequest,
    ChatTurnResponse,
    ScholarshipMatchResponse,
    StudentMatchRequest,
)
from session_store import chat_session_store

PROJECT_ROOT = Path(__file__).resolve().parent.parent
BACKEND_DIR = Path(__file__).resolve().parent


def resolve_frontend_dist_dir() -> Optional[Path]:
    """Locate compiled Vite frontend assets for unified container or local builds."""
    configured = os.environ.get("FRONTEND_DIST_DIR", "").strip()
    candidates = (
        [Path(configured)]
        if configured
        else [
            BACKEND_DIR / "static",
            PROJECT_ROOT / "frontend" / "dist",
        ]
    )
    for candidate in candidates:
        resolved = candidate.resolve()
        if (resolved / "index.html").is_file():
            return resolved
    return None


def resolve_allowed_origins() -> list[str]:
    raw_origins = os.environ.get("ALLOWED_ORIGINS", "").strip()
    if raw_origins:
        return [origin.strip() for origin in raw_origins.split(",") if origin.strip()]
    # In Cloud Run (K_SERVICE is set), frontend and API share the same HTTPS origin by default.
    if os.environ.get("K_SERVICE"):
        return []
    return [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ]


app = FastAPI(
    title="Yojana Saathi API",
    description="Multilingual scholarship finder API and conversational advisor for Maharashtra students powered by Gemini.",
    version="0.4.0",
)

allowed_origins = resolve_allowed_origins()
if allowed_origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=allowed_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type", "Accept"],
    )


@app.get("/health")
def health_check():
    catalogue = load_scholarship_catalogue()
    return {
        "status": "ok",
        "service": "yojana-saathi-backend",
        "gemini_configured": bool(resolve_gemini_api_key()),
        "catalogue_count": len(catalogue),
        "frontend_bundled": resolve_frontend_dist_dir() is not None,
    }


@app.post(
    "/api/scholarships/match",
    response_model=ScholarshipMatchResponse,
    dependencies=[Depends(enforce_rate_limit)],
)
def match_scholarships(payload: StudentMatchRequest):
    try:
        resolve_gemini_model()
        return match_scholarships_with_gemini(payload)
    except MissingApiKeyError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except UnverifiedModelError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except GeminiTimeoutError as exc:
        raise HTTPException(status_code=504, detail=str(exc)) from exc
    except GeminiUpstreamError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@app.post(
    "/api/chat/session",
    response_model=ChatTurnResponse,
    dependencies=[Depends(enforce_rate_limit)],
)
def create_chat_session(payload: Optional[ChatSessionStartRequest] = None):
    req = payload or ChatSessionStartRequest()
    session = chat_session_store.create_session(
        language=req.language,
        profile_seed=req.profile_seed,
    )
    return start_or_reset_chat_session(session)


@app.get(
    "/api/chat/session/{session_id}",
    response_model=ChatTurnResponse,
    dependencies=[Depends(enforce_rate_limit)],
)
def get_chat_session(session_id: str):
    session = chat_session_store.get_session(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Chat session not found or expired.")

    last_reply = next(
        (m.content for m in reversed(session.messages) if m.role == "assistant"),
        "",
    )
    return build_session_response(
        session,
        reply=last_reply,
        model_used="session-state",
    )


@app.post(
    "/api/chat/message",
    response_model=ChatTurnResponse,
    dependencies=[Depends(enforce_rate_limit)],
)
def post_chat_message(payload: ChatTurnRequest):
    try:
        resolve_gemini_model()
        session, _was_created = chat_session_store.get_or_create_session(
            session_id=payload.session_id,
            language=payload.language,
            profile_seed=payload.profile_seed,
        )
        return run_chat_turn(
            session,
            payload.message,
            language=payload.language,
        )
    except MissingApiKeyError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except UnverifiedModelError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except GeminiTimeoutError as exc:
        raise HTTPException(status_code=504, detail=str(exc)) from exc
    except GeminiUpstreamError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@app.api_route("/api", methods=["GET", "POST", "PUT", "DELETE", "PATCH"])
@app.api_route("/api/{api_subpath:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH"])
def unmatched_api_route(api_subpath: str = ""):
    """Ensure unknown /api/* routes always return JSON 404 rather than SPA index.html."""
    raise HTTPException(status_code=404, detail=f"API route '/api/{api_subpath}' not found.")


@app.get("/{full_path:path}", include_in_schema=False)
def serve_spa_or_static(full_path: str):
    """Serve static Vite assets when present and fall back to index.html for SPA routes."""
    dist_dir = resolve_frontend_dist_dir()
    if dist_dir is None:
        raise HTTPException(
            status_code=404,
            detail="Frontend static build not found. Run 'npm run build' in frontend/ or use the Vite dev server.",
        )

    requested_rel = full_path.lstrip("/")
    if requested_rel:
        candidate = (dist_dir / requested_rel).resolve()
        if candidate.is_relative_to(dist_dir) and candidate.is_file():
            return FileResponse(candidate)
        # Missing asset files (e.g. /assets/missing.js) should 404 instead of returning HTML
        if requested_rel.startswith("assets/"):
            raise HTTPException(status_code=404, detail="Static asset not found.")

    return FileResponse(dist_dir / "index.html")
