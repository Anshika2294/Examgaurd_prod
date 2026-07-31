"""
app/main.py — FastAPI application factory.

Creates the app, registers all routers, creates DB tables on startup.
"""

from contextlib import asynccontextmanager

import os

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
import csv, io
from sqlalchemy import inspect, text

from app.database import engine, SessionLocal
from app.models import Base, Event as EventModel, Session as SessionModel, User
from app.routes import health, session, events, auth
from app.utils.logger import get_logger
from app.utils.security import hash_password, require_role

logger = get_logger(__name__)


# ── Lifespan — runs on startup / shutdown ─────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("InterviewGuard backend starting up...")
    Base.metadata.create_all(bind=engine)
    session_columns = {
        column["name"] for column in inspect(engine).get_columns("sessions")
    }
    if "last_seen_at" not in session_columns:
        timestamp_type = "TIMESTAMP" if engine.dialect.name == "postgresql" else "DATETIME"
        with engine.begin() as connection:
            connection.execute(text(
                f"ALTER TABLE sessions ADD COLUMN last_seen_at {timestamp_type}"
            ))
    initial_admin_email = os.getenv("INITIAL_ADMIN_EMAIL")
    initial_admin_password = os.getenv("INITIAL_ADMIN_PASSWORD")
    initial_admin_name = os.getenv("INITIAL_ADMIN_NAME", "Administrator")
    if initial_admin_email and initial_admin_password:
        db = SessionLocal()
        try:
            user = db.query(User).filter(User.email == initial_admin_email).first()
            if not user:
                db.add(User(
                    full_name=initial_admin_name,
                    email=initial_admin_email,
                    hashed_password=hash_password(initial_admin_password),
                    role="admin",
                ))
                db.commit()
                logger.info("Initial administrator account created: %s", initial_admin_email)
        finally:
            db.close()
    logger.info("Database tables ready.")
    yield
    # Shutdown
    logger.info("InterviewGuard backend shutting down.")


# ── App factory ───────────────────────────────────────────────────────────────

app = FastAPI(
    title       = "InterviewGuard API",
    description = "Secure exam session monitoring backend.",
    version     = "2.0.0",
    lifespan    = lifespan,
)


# ── CORS ──────────────────────────────────────────────────────────────────────
# Allow the dashboard (any origin in dev) to call the API.
# Tighten origins in production.

allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins     = allowed_origins,
    allow_credentials = False,
    allow_methods     = ["*"],
    allow_headers     = ["*"],
)


from fastapi.responses import StreamingResponse, HTMLResponse

app.include_router(health.router)
app.include_router(session.router)
app.include_router(events.router)
app.include_router(auth.router)

@app.get("/", response_class=HTMLResponse)
def root_landing():
    return """
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>ExamGuard API Services</title>
      <style>
        body { background: #090d16; color: #f8fafc; font-family: system-ui, -apple-system, sans-serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
        .card { background: rgba(19, 28, 49, 0.8); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 16px; padding: 40px; max-width: 500px; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
        .icon { width: 56px; height: 56px; background: linear-gradient(135deg, #6366f1, #06b6d4); border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; font-size: 28px; margin-bottom: 20px; box-shadow: 0 0 20px rgba(99, 102, 241, 0.4); }
        h1 { font-size: 24px; margin: 0 0 10px; font-weight: 700; }
        p { color: #94a3b8; font-size: 14px; line-height: 1.6; margin-bottom: 24px; }
        .status { display: inline-flex; align-items: center; gap: 8px; background: rgba(16, 185, 129, 0.12); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.25); padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; margin-bottom: 24px; }
        .pulse { width: 8px; height: 8px; background: #34d399; border-radius: 50%; box-shadow: 0 0 8px #34d399; }
        .btn-group { display: flex; gap: 12px; justify-content: center; }
        .btn { padding: 10px 18px; border-radius: 8px; font-size: 13px; font-weight: 600; text-decoration: none; transition: all 0.2s; }
        .btn-primary { background: #6366f1; color: #fff; }
        .btn-primary:hover { background: #4f46e5; }
        .btn-outline { background: transparent; color: #cbd5e1; border: 1px solid #334155; }
        .btn-outline:hover { background: rgba(255,255,255,0.05); color: #fff; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="icon">🛡️</div>
        <h1>ExamGuard Proctoring API</h1>
        <div class="status"><span class="pulse"></span> System Operational • v2.0.0</div>
        <p>The ExamGuard backend services are running. Connect your candidate monitoring agents or access the interactive API specifications below.</p>
        <div class="btn-group">
          <a href="/docs" class="btn btn-primary">Interactive OpenAPI Docs</a>
          <a href="/health" class="btn btn-outline">System Health</a>
        </div>
      </div>
    </body>
    </html>
    """



# ── CSV Export endpoints ──────────────────────────────────────────
# (duplicate copy that used to exist here has been removed —
#  these were previously defined twice, which caused the
#  "Duplicate Operation ID" warnings you saw on startup)

@app.get("/export/sessions")
def export_sessions(_: dict = Depends(require_role("admin"))):
    db = SessionLocal()
    rows = db.query(SessionModel).order_by(SessionModel.start_time.desc()).all()
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["session_id", "candidate_name", "email", "started_at",
                "ended_at", "status", "event_count"])
    for s in rows:
        w.writerow([s.session_id, s.candidate_name, s.candidate_email,
                    s.start_time, s.end_time, s.status, len(s.events)])
    db.close()
    buf.seek(0)
    return StreamingResponse(
        buf, media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=sessions.csv"},
    )


@app.get("/export/events")
def export_events(_: dict = Depends(require_role("admin"))):
    db = SessionLocal()
    rows = db.query(EventModel).order_by(EventModel.timestamp.desc()).all()
    db.close()
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["timestamp", "session_id", "candidate_name", "event_type", "detail"])
    for e in rows:
        w.writerow([e.timestamp, e.session_id, e.candidate_name,
                    e.event_type, e.detail])
    buf.seek(0)
    return StreamingResponse(
        buf, media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=events.csv"},
    )
