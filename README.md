# Yojana Saathi (योजना साथी)

## 1. Project Overview

**Yojana Saathi** is an AI-powered multilingual scholarship advisor built to help students across Maharashtra—especially first-generation and rural learners—discover verified government scholarships in **English**, **Marathi (`मराठी`)**, and **Hindi (`हिंदी`)**.

Students can interact naturally through a **Conversational AI Assistant** (via text or voice) that asks one simple question at a time, tracks their 7-field academic/income profile in real time, clarifies ambiguous inputs, and evaluates eligibility strictly against verified **Maharashtra MahaDBT** (`https://mahadbt2.maharashtra.gov.in/`) and **National Scholarship Portal (NSP)** (`https://scholarships.gov.in/`) rules—while retaining a synchronized **7-field Manual Form** (with Voice-to-Form dictation) as an instant fallback.

---

## 2. Features

* **Multilingual Interface & Advice (`English` | `मराठी` | `हिंदी`):** Full UI translation and natural conversational guidance in all three languages.
* **Conversational Onboarding (1 Question at a Time):** Greets the student, extracts natural or partial answers across multiple fields, flags ambiguous inputs (e.g., 10-point CGPA vs. percentage, incomplete rupee amounts, vague course/category names), and never re-asks already collected details.
* **Deterministic Grounded Scholarship Matching:** Evaluates a curated JSON catalogue of **11 verified MahaDBT & NSP schemes** with zero hallucinated schemes, amounts, documents, or URLs. Clearly distinguishes:
  * `Likely eligible`
  * `Possibly eligible – more information required`
  * `Not eligible`
* **5 Validated Gemini Function-Calling Tools:**
  1. `update_student_profile`
  2. `get_missing_student_information`
  3. `search_scholarships`
  4. `get_scholarship_details`
  5. `generate_document_checklist`
* **Voice Input (`STT`) & Honest Speech Output (`TTS`):**
  * Browser Web Speech recognition (`en-IN`, `hi-IN`, `mr-IN`) in both Chat and Manual Form with editable transcripts before sending/applying.
  * Browser `speechSynthesis` (`TTS`) that checks installed OS/browser voices per language, strips Markdown/URLs, avoids auto-reading long scholarship lists, supports instant **Stop Speaking** interruption, and degrades honestly to text-only mode when a Marathi or Hindi voice pack is not installed.
* **Seamless Bi-Directional Manual Form Fallback:** Switch between the AI Chat Assistant and the classic 7-field Manual Form at any time with all collected fields pre-filled in memory.
* **Security & Abuse Protection:** Server-side-only `GEMINI_API_KEY`, stateless `store=False` Gemini API calls, no `localStorage` PII persistence, sliding-window per-IP rate limiting (`HTTP 429`), bounded 5-hop tool loop cap, and non-root production Docker user.

---

## 3. Architecture

```mermaid
flowchart LR
  subgraph Client["Browser (Desktop & Mobile)"]
    ChatUI["ScholarshipChat + ProfileTracker"]
    FormUI["StudentForm Fallback"]
    Speech["Web Speech STT & TTS Hooks"]
    ChatUI <-->|"Shared In-Memory Profile"| FormUI
    Speech --> ChatUI
    Speech --> FormUI
  end

  subgraph Server["Unified FastAPI Container (0.0.0.0:$PORT)"]
    Static["Static & SPA Router (/ & /assets/*)"]
    RateLimit["Sliding-Window Rate Limiter"]
    Sessions["Bounded TTL Session Store"]
    Agent["Chat Agent (Max 5 Tool Hops)"]
    Tools["5 Deterministic Tools"]
    Cat[("scholarships.json\n(MahaDBT & NSP)")]
  end

  Gemini["Google Gemini Interactions API\n(gemini-helium, store=False)"]

  Client -->|"GET /"| Static
  ChatUI -->|"POST /api/chat/*"| RateLimit
  FormUI -->|"POST /api/scholarships/match"| RateLimit
  RateLimit --> Agent
  Agent <--> Sessions
  Agent <-->|"function_call / function_result"| Tools
  Tools --> Cat
  Agent -->|"x-goog-api-key (Server-Side)"| Gemini
```

In production, a single multi-stage Docker container compiles `frontend/dist` with Node.js and serves both the React SPA and `/api/*` endpoints from FastAPI + Uvicorn on a single HTTPS origin.

---

## 4. Technology Stack

* **Frontend:** React 19, Vite 8, Oxlint, Vanilla CSS custom properties (Civic Blue, White & Saffron design system), Browser Web Speech API (`SpeechRecognition` & `speechSynthesis`).
* **Backend:** Python 3.13, FastAPI, Uvicorn, Pydantic v2.
* **AI SDK & Model:** Official Google GenAI Python SDK (`google-genai >= 3.8.0`), Gemini Interactions API (`client.interactions.create`) with verified `gemini-helium`.
* **Testing:** `pytest` + `httpx` (`TestClient`) for backend; Node + Vite SSR assertion suite + `oxlint` for frontend.
* **Deployment:** Multi-stage `Dockerfile` (`node:24-bookworm-slim` → `python:3.13-slim-bookworm`) targeting **Google Cloud Run**.

---

## 5. Setup Instructions

### Prerequisites
* **Node.js** `>= 22` (tested on `v24.20.0`)
* **Python** `>= 3.11` (tested on `3.13.1`)
* A **Google AI Studio API Key** (`GEMINI_API_KEY`)

### 1. Backend Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt

# Set GEMINI_API_KEY in your terminal or User environment (never in frontend code)
$env:GEMINI_API_KEY = "<YOUR_GEMINI_API_KEY>"

.\.venv\Scripts\python.exe -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

### 2. Frontend Setup (Local Dev Server)

Open a second terminal:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open `http://localhost:5173`. Vite proxies `/api/*` requests to `http://127.0.0.1:8000`.

---

## 6. Environment Variables

| Variable | Scope | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | Backend | **Yes** | — | Google AI Studio API key (read server-side only; never exposed to client). |
| `GEMINI_MODEL` | Backend | No | `gemini-helium` | Must belong to the verified model allowlist (`gemini-helium`, `gemini-4-hydrogen`, `gemini-4-neon`, `gemini-4-carbon`, `gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`). |
| `PORT` | Backend | Auto | `8080` | HTTP port bound by Uvicorn in container/Cloud Run. |
| `RATE_LIMIT_ENABLED` | Backend | No | `1` | Set `0` to disable per-IP rate limiting. |
| `RATE_LIMIT_MAX_REQUESTS` | Backend | No | `30` | Maximum API requests allowed per IP within the window. |
| `RATE_LIMIT_WINDOW_SECONDS` | Backend | No | `60` | Sliding rate-limit window duration in seconds. |
| `ALLOWED_ORIGINS` | Backend | No | Local dev / Same-origin | Comma-separated CORS origins when hosting frontend separately. |
| `FRONTEND_DIST_DIR` | Backend | No | Auto-detected | Path to compiled static frontend (`backend/static` or `frontend/dist`). |
| `VITE_API_BASE_URL` | Frontend build | No | `""` (same-origin) | Optional external API base URL if deploying frontend separately. |

---

## 7. API Endpoints

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Returns service health, `gemini_configured` boolean, `catalogue_count`, and `frontend_bundled` boolean. |
| `POST` | `/api/chat/session` | Starts a new conversational session (`{ language, profile_seed? }`) and returns `session_id` + localized greeting. |
| `GET` | `/api/chat/session/{session_id}` | Retrieves current session messages, collected `profile`, `missing_fields`, and `ambiguous_fields` (`404` if expired). |
| `POST` | `/api/chat/message` | Processes a conversational student message (`{ session_id?, message, language, profile_seed? }`) via Gemini function calling and returns reply, updated profile, deterministic `matched_scholarships`, and `document_checklist`. |
| `POST` | `/api/scholarships/match` | One-shot scholarship matching endpoint used by the 7-field Manual Form fallback. |
| `GET` | `/*` | Serves compiled static assets from `frontend/dist` and falls back to `index.html` for SPA routes (unknown `/api/*` paths strictly return JSON `404`). |

---

## 8. Testing Instructions

### Backend Automated Tests (`pytest`)
All automated backend tests use mocked Gemini clients and consume **zero Gemini API credits**:

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

### Frontend Lint, Unit/SSR Tests & Production Build

```powershell
cd frontend
npm.cmd run lint
npm.cmd test
npm.cmd run build
```

---

## 9. Deployment Instructions (Google Cloud Run)

### Option A: Deploy Directly from Source with Cloud Build (No Local Docker Needed)

```bash
export PROJECT_ID="<YOUR_GCP_PROJECT_ID>"
export REGION="asia-south1"
export SERVICE_NAME="yojana-saathi"
export RUNTIME_SA="yojana-saathi-sa"

gcloud auth login
gcloud config set project "$PROJECT_ID"
gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  artifactregistry.googleapis.com \
  secretmanager.googleapis.com \
  iam.googleapis.com

# 1. Create a dedicated least-privilege runtime service account
gcloud iam service-accounts create "$RUNTIME_SA" \
  --display-name="Yojana Saathi Cloud Run Runtime" || true

# 2. Create Secret Manager secret (idempotent) and upload latest GEMINI_API_KEY version
gcloud secrets create gemini-api-key --replication-policy="automatic" || true
printf "%s" "$GEMINI_API_KEY" | gcloud secrets versions add gemini-api-key --data-file=-

# 3. Grant ONLY secretAccessor on gemini-api-key to the dedicated runtime service account
gcloud secrets add-iam-policy-binding gemini-api-key \
  --member="serviceAccount:${RUNTIME_SA}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"

# 4. Build multi-stage Dockerfile remotely and deploy unified container
gcloud run deploy "$SERVICE_NAME" \
  --source . \
  --region "$REGION" \
  --service-account "${RUNTIME_SA}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --allow-unauthenticated \
  --port 8080 \
  --cpu 1 \
  --memory 512Mi \
  --concurrency 40 \
  --timeout 120 \
  --min-instances 0 \
  --max-instances 1 \
  --set-env-vars="GEMINI_MODEL=gemini-helium,RATE_LIMIT_ENABLED=1,RATE_LIMIT_MAX_REQUESTS=30,RATE_LIMIT_WINDOW_SECONDS=60" \
  --set-secrets="GEMINI_API_KEY=gemini-api-key:latest"
```

*(Setting `--max-instances 1` bounds Gemini API concurrency and keeps in-memory conversational sessions and rate-limit buckets on a single instance for MVP traffic; if scaling horizontally later, `profile_seed` recovery automatically preserves collected student fields.)*

### Option B: Local Docker Build & Run

```bash
docker build -t yojana-saathi:local .
docker run --rm -p 8080:8080 -e GEMINI_API_KEY="$GEMINI_API_KEY" yojana-saathi:local
```

---

## 10. Known Limitations

1. **Unconfirmed Rolling Portal Deadlines:** Official MahaDBT and NSP scholarship windows open and extend dynamically each academic year. Schemes whose current closing date cannot be statically verified are explicitly marked `"Not confirmed"` so students verify live dates on the official portal.
2. **Browser OS Voice Availability (`mr-IN` / `hi-IN`):** Web Speech `speechSynthesis` depends on voices installed in the user's operating system and browser. Many desktop Windows/Linux browsers do not bundle a Marathi (`mr-IN`) or Hindi (`hi-IN`) TTS voice; when absent, the app displays an explicit fallback notice and keeps text chat active rather than mispronouncing Devanagari with an English voice.
3. **Web Speech Recognition Browser Support:** Browser microphone dictation (`SpeechRecognition` / `webkitSpeechRecognition`) requires Chromium-based browsers (Chrome, Edge) or Safari on `https://` or `localhost`. Firefox disables `SpeechRecognition` by default and automatically falls back to text input.
4. **In-Memory Session Storage:** To avoid storing student personal/financial details in `localStorage` or external databases, chat sessions are stored in bounded server memory (`30-minute` TTL, `500` max sessions) with automatic `profile_seed` recovery if a session expires.
5. **Advisory Guidance Only:** Eligibility statuses (`Likely eligible`, `Possibly eligible – more information required`) are advisory only and never guarantee government scholarship sanction or disbursement.
