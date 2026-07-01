# DMS FastAPI Backend

## Prerequisites

1. Python 3.11+
2. [Ollama](https://ollama.com/download) installed and running
3. Pull the AI model:
   ```bash
   ollama pull llama3.2:latest
   ```

## Setup

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate

# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
```

## Run

```bash
uvicorn main:app --reload --port 8000
```

Interactive API docs → http://localhost:8000/docs

## Environment

Copy `.env` and adjust `JWT_SECRET` for production:

```
JWT_SECRET=your-long-random-secret
```

## Architecture

```
backend/
├── main.py               # FastAPI app + CORS + router registration
├── database.py           # In-memory store seeded with same data as frontend
├── models.py             # Pydantic domain + request/response models
├── auth.py               # JWT creation, password hashing, current-user dep
├── utils.py              # uid(), not_found()
└── routers/
    ├── auth_router.py          # POST /auth/login|register  GET|PATCH /auth/me
    ├── doctors_router.py       # CRUD /doctors
    ├── patients_router.py      # CRUD /patients
    ├── appointments_router.py  # CRUD /appointments
    ├── prescriptions_router.py # CRUD /prescriptions
    ├── records_router.py       # CRUD /records
    ├── vitals_router.py        # CRUD /vitals
    ├── notifications_router.py # /notifications (list, read, delete)
    └── chat_router.py          # POST /chat  POST /chat/stream  GET /chat/threads
```

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /auth/login | — | Login, returns JWT |
| POST | /auth/register | — | Register new user |
| GET | /auth/me | ✓ | Current user info |
| PATCH | /auth/me | ✓ | Update name/email/avatar/password |
| GET | /doctors | ✓ | List doctors |
| POST | /doctors | admin | Create doctor |
| PATCH | /doctors/{id} | admin/doctor | Update doctor |
| DELETE | /doctors/{id} | admin | Delete doctor |
| GET | /patients | ✓ | List patients (scoped by role) |
| POST | /patients | admin/doctor | Create patient |
| PATCH | /patients/{id} | admin/doctor/patient | Update patient |
| DELETE | /patients/{id} | admin | Delete patient |
| GET | /appointments | ✓ | List appointments (scoped) |
| POST | /appointments | ✓ | Create appointment |
| PATCH | /appointments/{id} | ✓ | Update appointment |
| DELETE | /appointments/{id} | ✓ | Delete appointment |
| GET | /prescriptions | ✓ | List prescriptions (scoped) |
| POST | /prescriptions | admin/doctor | Create prescription |
| PATCH | /prescriptions/{id} | admin/doctor | Update prescription |
| DELETE | /prescriptions/{id} | admin/doctor | Delete prescription |
| GET | /records | ✓ | List records (scoped) |
| POST | /records | admin/doctor | Create record |
| PATCH | /records/{id} | admin/doctor | Update record |
| DELETE | /records/{id} | admin/doctor | Delete record |
| GET | /vitals | ✓ | List vitals (scoped) |
| POST | /vitals | ✓ | Add vital reading |
| PATCH | /vitals/{id} | ✓ | Update vital |
| DELETE | /vitals/{id} | admin/doctor | Delete vital |
| GET | /notifications | ✓ | My notifications |
| PATCH | /notifications/{id}/read | ✓ | Mark one read |
| POST | /notifications/read-all | ✓ | Mark all read |
| DELETE | /notifications/{id} | ✓ | Delete notification |
| GET | /chat/threads | ✓ | My chat threads |
| DELETE | /chat/threads/{id} | ✓ | Delete thread |
| PATCH | /chat/threads/{id}/rename | ✓ | Rename thread |
| POST | /chat | ✓ | Chat (full response) |
| POST | /chat/stream | ✓ | Chat (SSE streaming) |
| GET | /health | — | Health check |
