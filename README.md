# ExamGuard

A secure exam-proctoring system with two parts:

1. **Backend** — FastAPI server that receives session/event data.
2. **Candidate App** — A desktop app (Tkinter) that candidates run on their own machine. It blocks AI/cheating websites and desktop tools during an exam session, and reports activity to the backend in real time.

---

## Project Structure

```
Examguard/
├── main.py              # Candidate desktop app (Tkinter GUI)
├── blocker.py            # Cross-platform website/app blocker (Linux/macOS/Windows)
├── reporter.py            # Sends session/event data to the backend
│
└── Backend/
    ├── run.py              # Starts the FastAPI backend
    ├── requirements.txt
    └── app/
        ├── main.py             # FastAPI app factory, routes registration
        ├── models.py            # SQLAlchemy models (sessions, events)
        ├── database.py           # DB engine/session setup (SQLite)
        ├── schemas.py             # Pydantic request/response schemas
        ├── utils/
        │   └── logger.py
        ├── routes/
        │   ├── health.py
        │   ├── session.py
        │   └── events.py
        └── service/
            ├── session_event.py
            └── event_service.py
```

---

## How It Works

- The **candidate app** blocks 112+ AI/cheating domains (ChatGPT, Claude, Chegg, etc.) via the hosts file + firewall rules, and kills 47+ known cheating/AI desktop apps (Cluely, LockedIn AI, Ollama, etc.) in real time.
- It also detects VPNs, wipes the clipboard, blocks screenshot tools, and watches for tampering with the hosts file — reporting every event to the backend.
- The **backend** stores users, sessions, and events. In production it uses Render Postgres; SQLite is a local-development fallback.

---

## Setup

### 1. Backend

```bash
cd Backend
pip install -r requirements.txt
python run.py
```

Runs on `http://localhost:8000` by default.

- API docs: `http://localhost:8000/docs`
- Health check: `http://localhost:8000/health`

### 2. Candidate App

```bash
cd Examguard
```

**Linux / macOS:**
```bash
sudo python3 main.py
```

**Windows** (run CMD/PowerShell as Administrator):
```bash
python main.py
```

> Admin/root privileges are required — the app modifies the hosts file and firewall rules.

Before running elsewhere than your own machine, update the backend URL in `reporter.py`:

```python
SERVER = "http://127.0.0.1:8000"   # change to your deployed backend URL
```

---

## Usage

1. Start the backend (keep it running throughout the exam).
2. Launch the candidate app on the candidate's machine.
3. Enter **Candidate Full Name** and **Email Address**.
4. Click **START EXAM SESSION** — blocking begins immediately, and the session appears in the authenticated admin dashboard.
5. Click **END SESSION** to stop — you'll be asked for the admin password (default: `admin123`, defined in `main.py` as `ADMIN_PASSWORD_HASH` — change this before real use).
6. Admin API export endpoints are available for authenticated administrators.

---

## Deployment (Backend)

The backend can be deployed to any Python-friendly host (Render, Railway, etc.). Example for **Render**:

1. Push this repo to GitHub.
2. On Render: **New → Web Service** → connect the repo.
3. Settings:
   - **Root Directory:** `Backend`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `python run.py --port $PORT --no-reload`
4. Deploy — you'll get a public URL (e.g. `https://yourapp.onrender.com`).
5. Update `SERVER` in `reporter.py` on every candidate machine to point to this URL.

> Free tiers on most hosts reset the filesystem on restart/sleep — the SQLite database will lose data unless you attach a persistent disk or switch to a hosted database (e.g. Postgres).

**Note:** The candidate app itself cannot be deployed to the cloud — it must run locally on each candidate's machine, since it modifies that machine's hosts file and firewall.

---

## Security Notes

- Change the default admin password (`admin123`) before any real use — it's hashed with SHA-256 in `main.py`.
- CORS is currently open (`allow_origins = ["*"]`) in `Backend/app/main.py` — tighten this before production/public deployment.
- The candidate app requires elevated privileges (sudo/Administrator) to modify system network settings — this is expected and required for blocking to work.

---

## Requirements

**Backend:** `fastapi`, `uvicorn`, `sqlalchemy`, `pydantic`, `python-dotenv` (see `Backend/requirements.txt`)

## Render deployment

This repository includes `render.yaml`, which defines the FastAPI backend,
React static site, and a Render Postgres database.

1. Push this repository to GitHub and create a new Blueprint in Render from
   the repository.
2. Set `VITE_API_BASE_URL` to the public backend URL and `CORS_ORIGINS` to
   the public frontend URL when Render prompts for them.
3. Copy the generated backend `REPORTER_API_KEY` value to every desktop
   monitoring client as `EXAMGUARD_REPORTER_API_KEY`. Set
   `EXAMGUARD_API_URL` to the public backend URL.
4. Provide `INITIAL_ADMIN_NAME`, `INITIAL_ADMIN_EMAIL`, and
   `INITIAL_ADMIN_PASSWORD` during the first deploy to create the first
   administrator. Remove `INITIAL_ADMIN_PASSWORD` from Render after the
   account has been created.

The free Render Postgres plan is intended for short-term evaluation. Choose a
paid database plan before relying on it for exam records in production.

## Windows EXE build

Run build_exe.ps1 from PowerShell to create dist\ExamGuard.exe. The EXE has
the Render API URL and prototype reporter key embedded, so users receive only
this file. Run it as Administrator for local process and hosts-file monitoring.

**Candidate App:** `psutil`, `requests` (auto-installed on first run if missing)
