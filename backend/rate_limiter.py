import os
import threading
import time
from collections import deque

from fastapi import HTTPException, Request


class SlidingWindowRateLimiter:
    """Thread-safe per-client sliding-window rate limiter to prevent API abuse."""

    def __init__(
        self,
        max_requests: int = 30,
        window_seconds: float = 60.0,
        max_tracked_keys: int = 2000,
    ) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.max_tracked_keys = max_tracked_keys
        self._buckets: dict[str, deque[float]] = {}
        self._lock = threading.Lock()

    def _resolve_limits(self) -> tuple[bool, int, float]:
        enabled = os.environ.get("RATE_LIMIT_ENABLED", "1").strip() != "0"
        try:
            max_req = int(
                os.environ.get("RATE_LIMIT_MAX_REQUESTS", "").strip() or self.max_requests
            )
        except ValueError:
            max_req = self.max_requests
        try:
            window_sec = float(
                os.environ.get("RATE_LIMIT_WINDOW_SECONDS", "").strip()
                or self.window_seconds
            )
        except ValueError:
            window_sec = self.window_seconds
        return enabled, max(1, max_req), max(1.0, window_sec)

    @staticmethod
    def extract_client_key(request: Request) -> str:
        """
        Extract client IP safely behind Google Cloud Run's Google Front End (GFE).
        GFE appends the connecting client IP to the end of `X-Forwarded-For`, so reading
        from the right (`TRUSTED_PROXY_HOPS`, default 1) prevents rate-limit bypass via
        client-spoofed `X-Forwarded-For` prefixes. When not behind a trusted proxy, ignore
        untrusted `X-Forwarded-For` headers unless `K_SERVICE` or `TRUST_X_FORWARDED_FOR=1` is set.
        """
        trust_forwarded = bool(os.environ.get("K_SERVICE")) or (
            os.environ.get("TRUST_X_FORWARDED_FOR", "0").strip() == "1"
        )
        forwarded_for = request.headers.get("x-forwarded-for", "").strip()
        if trust_forwarded and forwarded_for:
            ips = [ip.strip() for ip in forwarded_for.split(",") if ip.strip()]
            if ips:
                try:
                    hops = max(
                        1, int(os.environ.get("TRUSTED_PROXY_HOPS", "1").strip() or 1)
                    )
                except ValueError:
                    hops = 1
                idx = -hops if len(ips) >= hops else 0
                return ips[idx]
        if request.client and request.client.host:
            return request.client.host
        return "local-client"

    def check_or_raise(self, client_key: str) -> None:
        enabled, max_req, window_sec = self._resolve_limits()
        if not enabled:
            return

        now = time.monotonic()
        cutoff = now - window_sec

        with self._lock:
            if (
                client_key not in self._buckets
                and len(self._buckets) >= self.max_tracked_keys
            ):
                # Evict stale or oldest bucket to bound memory
                stale_keys = [
                    k
                    for k, timestamps in self._buckets.items()
                    if not timestamps or timestamps[-1] <= cutoff
                ]
                if stale_keys:
                    for k in stale_keys:
                        self._buckets.pop(k, None)
                elif self._buckets:
                    oldest_key = next(iter(self._buckets))
                    self._buckets.pop(oldest_key, None)

            bucket = self._buckets.setdefault(client_key, deque())
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()

            if len(bucket) >= max_req:
                raise HTTPException(
                    status_code=429,
                    detail="Rate limit exceeded. Please wait a moment before sending another request.",
                )

            bucket.append(now)

    def reset(self) -> None:
        with self._lock:
            self._buckets.clear()


api_rate_limiter = SlidingWindowRateLimiter()


def enforce_rate_limit(request: Request) -> None:
    client_key = api_rate_limiter.extract_client_key(request)
    api_rate_limiter.check_or_raise(client_key)
