"""
app/schemas.py — Pydantic v2 request / response models.
Mirrors exactly what reporter.py sends over the wire.
"""

from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field, field_serializer


def _as_utc_iso(dt: Optional[datetime]) -> Optional[str]:
    """Serialize a naive (assumed-UTC) datetime with an explicit 'Z' suffix.
    Without this, browsers interpret the ISO string as *local* time instead
    of UTC, causing dashboard timestamps to appear ~5:30 hrs off in IST."""
    if dt is None:
        return None
    return dt.isoformat() + "Z"


# ── Shared ────────────────────────────────────────────────────────────────────

class OKResponse(BaseModel):
    status:  str = "ok"
    message: str = ""


# ── Session ───────────────────────────────────────────────────────────────────

class SessionStartRequest(BaseModel):
    """POST /session/start — sent by reporter.py → Reporter.start_session()"""
    session_id:      str           = Field(..., min_length=1, max_length=16)
    candidate_name:  str           = Field(..., min_length=1, max_length=128)
    candidate_email: str           = Field("",  max_length=256)
    role:            str           = Field("",  max_length=128)
    event_type:      str           = Field("session_start")
    detail:          str           = Field("")
    timestamp:       Optional[str] = None


class SessionEndRequest(BaseModel):
    """POST /session/end — sent by reporter.py → Reporter.end_session()"""
    session_id:       str          = Field(..., min_length=1, max_length=16)
    candidate_name:   str          = Field("",  max_length=128)
    candidate_email:  str          = Field("",  max_length=256)
    event_type:       str          = Field("session_end")
    detail:           str          = Field("")
    duration_seconds: int          = Field(0, ge=0)
    timestamp:        Optional[str] = None


class SessionHeartbeatRequest(BaseModel):
    session_id: str = Field(..., min_length=1, max_length=16)
    timestamp: Optional[str] = None


class SessionResponse(BaseModel):
    """Full session record returned to the dashboard."""
    id:               int
    session_id:       str
    candidate_name:   str
    candidate_email:  str
    role:             str
    started_at:       datetime
    last_seen_at:     Optional[datetime]
    ended_at:         Optional[datetime]
    duration_seconds: Optional[int]
    is_active:        bool
    event_count:      int = 0

    model_config = {"from_attributes": True}

    @field_serializer("started_at", "last_seen_at", "ended_at")
    def _serialize_utc(self, dt: Optional[datetime]) -> Optional[str]:
        return _as_utc_iso(dt)


class SessionListResponse(BaseModel):
    total:    int
    sessions: List[SessionResponse]


# ── Events ────────────────────────────────────────────────────────────────────

class EventRequest(BaseModel):
    """
    POST /event — sent by reporter.py for every security event.
    Matches _base_event() output exactly.
    """
    session_id:      str           = Field(..., min_length=1, max_length=16)
    candidate_name:  str           = Field("",  max_length=128)
    candidate_email: str           = Field("",  max_length=256)
    event_type:      str           = Field(..., min_length=1, max_length=64)
    detail:          str           = Field("")
    timestamp:       Optional[str] = None


class EventResponse(BaseModel):
    id:             int
    session_id:     str
    event_type:     str
    detail:         str
    timestamp:      datetime
    candidate_name: str

    model_config = {"from_attributes": True}

    @field_serializer("timestamp")
    def _serialize_utc(self, dt: datetime) -> str:
        return _as_utc_iso(dt)


class EventListResponse(BaseModel):
    total:  int
    events: List[EventResponse]


# ── Health ────────────────────────────────────────────────────────────────────

class HealthResponse(BaseModel):
    status:  str = "ok"
    version: str = "2.0.0"
    db:      str = "connected"
