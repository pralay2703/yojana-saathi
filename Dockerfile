# ============================================================================
# Stage 1: Build React + Vite frontend
# ============================================================================
FROM node:24-bookworm-slim AS frontend-builder

WORKDIR /build/frontend

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

# ============================================================================
# Stage 2: Production Python + FastAPI runtime (Cloud Run unified container)
# ============================================================================
FROM python:3.13-slim-bookworm AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    DISABLE_WINDOWS_USER_ENV_FALLBACK=1 \
    FRONTEND_DIST_DIR=/app/static \
    PORT=8080

WORKDIR /app

# Install backend dependencies first for optimal Docker layer caching
COPY backend/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend source and verified scholarship catalogue (no .env, .venv, or tests)
COPY backend/main.py backend/catalogue.py backend/gemini_service.py backend/schemas.py backend/rate_limiter.py backend/session_store.py backend/agent_tools.py backend/chat_agent.py ./
COPY backend/data ./data

# Copy built frontend static bundle from Stage 1
COPY --from=frontend-builder /build/frontend/dist /app/static

# Run as an unprivileged user in production
RUN useradd --create-home --uid 10001 appuser && chown -R appuser:appuser /app
USER appuser

EXPOSE 8080

# Read Cloud Run PORT dynamically and bind 0.0.0.0 (client IP extracted safely from rightmost GFE X-Forwarded-For hop)
CMD ["sh", "-c", "exec uvicorn main:app --host 0.0.0.0 --port ${PORT:-8080}"]
