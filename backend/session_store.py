import threading
import time
import uuid
from dataclasses import dataclass, field
from typing import Any, Optional

from schemas import (
    ChatMessageItem,
    ConversationProfile,
    DocumentChecklistItem,
    MatchedScholarshipResponseItem,
    PROFILE_FIELD_ORDER,
    SupportedLanguage,
)

MAX_STEPS_HISTORY = 80
MAX_UI_MESSAGES = 60


def is_valid_uuid4(candidate: Optional[str]) -> bool:
    if not candidate or not isinstance(candidate, str):
        return False
    try:
        parsed = uuid.UUID(candidate.strip(), version=4)
        return str(parsed) == candidate.strip().lower()
    except ValueError:
        return False


@dataclass
class ConversationSession:
    session_id: str
    language: SupportedLanguage = "en"
    profile: ConversationProfile = field(default_factory=ConversationProfile)
    ambiguous_fields: dict[str, str] = field(default_factory=dict)
    steps_history: list[dict[str, Any]] = field(default_factory=list)
    messages: list[ChatMessageItem] = field(default_factory=list)
    matched_scholarships: list[MatchedScholarshipResponseItem] = field(default_factory=list)
    document_checklist: list[DocumentChecklistItem] = field(default_factory=list)
    created_at: float = field(default_factory=time.monotonic)
    updated_at: float = field(default_factory=time.monotonic)

    def touch(self) -> None:
        self.updated_at = time.monotonic()

    def append_message(self, role: str, content: str) -> None:
        self.messages.append(ChatMessageItem(role=role, content=content))
        if len(self.messages) > MAX_UI_MESSAGES:
            self.messages = self.messages[-MAX_UI_MESSAGES:]
        self.touch()

    def trim_steps_if_needed(self) -> None:
        """Bound stored interaction steps while keeping valid user_input step boundaries."""
        if len(self.steps_history) <= MAX_STEPS_HISTORY:
            return
        tail = self.steps_history[-MAX_STEPS_HISTORY:]
        first_user_idx = next(
            (idx for idx, step in enumerate(tail) if step.get("type") == "user_input"),
            0,
        )
        self.steps_history = tail[first_user_idx:]


def apply_validated_seed_without_overwrite(
    session: ConversationSession,
    profile_seed: Optional[ConversationProfile],
) -> None:
    """
    Validate and apply `profile_seed` ONLY to currently empty (`None`) fields on a new/recovered
    session. Never overwrites any already collected or validated field.
    """
    if profile_seed is None:
        return

    from agent_tools import tool_update_student_profile

    seed_dict = profile_seed.model_dump()
    filtered_kwargs: dict[str, Any] = {}
    for field_name in PROFILE_FIELD_ORDER:
        if getattr(session.profile, field_name) is None and seed_dict.get(field_name) is not None:
            filtered_kwargs[field_name] = seed_dict[field_name]

    if filtered_kwargs:
        tool_update_student_profile(session, **filtered_kwargs)


class SessionStore:
    """Thread-safe bounded in-memory session store with TTL expiration."""

    def __init__(self, ttl_seconds: float = 1800.0, max_sessions: int = 500) -> None:
        self.ttl_seconds = ttl_seconds
        self.max_sessions = max_sessions
        self._sessions: dict[str, ConversationSession] = {}
        self._lock = threading.Lock()

    def _prune_expired_unlocked(self, now: float) -> None:
        expired_ids = [
            sid
            for sid, sess in self._sessions.items()
            if (now - sess.updated_at) > self.ttl_seconds
        ]
        for sid in expired_ids:
            self._sessions.pop(sid, None)

    def create_session(
        self,
        language: SupportedLanguage = "en",
        profile_seed: Optional[ConversationProfile] = None,
    ) -> ConversationSession:
        now = time.monotonic()
        with self._lock:
            self._prune_expired_unlocked(now)
            if len(self._sessions) >= self.max_sessions:
                oldest_id = min(
                    self._sessions, key=lambda sid: self._sessions[sid].updated_at
                )
                self._sessions.pop(oldest_id, None)

            new_id = str(uuid.uuid4())
            session = ConversationSession(
                session_id=new_id,
                language=language,
                profile=ConversationProfile(),
                created_at=now,
                updated_at=now,
            )
            self._sessions[new_id] = session

        apply_validated_seed_without_overwrite(session, profile_seed)
        return session

    def get_session(self, session_id: str) -> Optional[ConversationSession]:
        if not is_valid_uuid4(session_id):
            return None
        normalized_id = session_id.strip().lower()
        now = time.monotonic()
        with self._lock:
            self._prune_expired_unlocked(now)
            sess = self._sessions.get(normalized_id)
            if sess is not None:
                sess.touch()
            return sess

    def get_or_create_session(
        self,
        session_id: Optional[str] = None,
        language: SupportedLanguage = "en",
        profile_seed: Optional[ConversationProfile] = None,
    ) -> tuple[ConversationSession, bool]:
        """
        Return (session, was_created).
        If an active session exists, `profile_seed` is strictly ignored so client payloads
        cannot overwrite already collected/validated session fields without user confirmation.
        """
        if session_id:
            existing = self.get_session(session_id)
            if existing is not None:
                existing.language = language
                return existing, False

        created = self.create_session(language=language, profile_seed=profile_seed)
        return created, True

    def clear(self) -> None:
        with self._lock:
            self._sessions.clear()


chat_session_store = SessionStore()
