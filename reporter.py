"""
reporter.py — Sends events from candidate machine to FastAPI backend
Place alongside main.py and blocker.py
"""

import os
import threading, datetime, hashlib
import time
try:
    import requests
except ImportError:
    import os, sys
    os.system(f"{sys.executable} -m pip install requests -q")
    import requests

# ── CHANGE THIS to the interviewer's machine IP ──────────────────
# Public Render API. auth_client.py reuses this value for login and registration.
SERVER = os.getenv("EXAMGUARD_API_URL", "https://examguard-backend-aamz.onrender.com")
try:
    # Build-only module: ignored by Git but bundled into the distributed EXE.
    from client_secrets import REPORTER_API_KEY
except ImportError:
    REPORTER_API_KEY = os.getenv("EXAMGUARD_REPORTER_API_KEY", "")
# Example: SERVER = "http://192.168.1.42:8000"

TIMEOUT = 20
MAX_DELIVERY_ATTEMPTS = 4
HEARTBEAT_INTERVAL_SECONDS = 30

class Reporter:
    def __init__(self):
        self.session_id     = None
        self.candidate_name = ""
        self.candidate_email= ""
        self.role           = ""
        self._heartbeat_stop = threading.Event()
        self._heartbeat_thread = None

    def _post(self, path, data):
        """Fire-and-forget — never blocks the main thread."""
        def _send():
            for attempt in range(MAX_DELIVERY_ATTEMPTS):
                try:
                    response = requests.post(
                        f"{SERVER}{path}",
                        json=data,
                        headers={"X-Reporter-Key": REPORTER_API_KEY},
                        timeout=TIMEOUT,
                    )
                    response.raise_for_status()
                    return
                except Exception as error:
                    if attempt == MAX_DELIVERY_ATTEMPTS - 1:
                        print(f"[Reporter] {path} failed after retries: {error}")
                        return
                    time.sleep((attempt + 1) * 10)
        threading.Thread(target=_send, daemon=True).start()

    def _ts(self):
        return datetime.datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")

    def _start_heartbeat(self):
        self._heartbeat_stop.set()
        self._heartbeat_stop = threading.Event()

        def send_heartbeats():
            while not self._heartbeat_stop.wait(HEARTBEAT_INTERVAL_SECONDS):
                if self.session_id:
                    self._post("/session/heartbeat", {
                        "session_id": self.session_id,
                        "timestamp": self._ts(),
                    })

        self._heartbeat_thread = threading.Thread(
            target=send_heartbeats, daemon=True, name="examguard-heartbeat"
        )
        self._heartbeat_thread.start()

    def start_session(self, name: str, email: str = "", role: str = ""):
        """Called by main.py do_start() — matches signature: reporter.start_session(name, email)"""
        self.candidate_name  = name
        self.candidate_email = email
        self.role            = role
        self.session_id      = hashlib.md5(
            f"{name}{datetime.datetime.now()}".encode()).hexdigest()[:8]
        self._post("/session/start", {
            "session_id":      self.session_id,
            "candidate_name":  name,
            "candidate_email": email,
            "role":            role,
            "timestamp":       self._ts(),
        })
        self._start_heartbeat()
        print(f"[Reporter] Session started: {self.session_id}")

    def end_session(self):
        if self.session_id:
            self._heartbeat_stop.set()
            self._post("/session/end", {
                "session_id": self.session_id,
                "timestamp":  self._ts(),
            })
            print(f"[Reporter] Session ended: {self.session_id}")
            self.session_id = None

    def domain_blocked(self, domain: str):
        self._post("/event", {
            "session_id":     self.session_id,
            "candidate_name": self.candidate_name,
            "role":           self.role,
            "event_type":     "domain_blocked",
            "detail":         domain,
            "timestamp":      self._ts(),
        })

    def process_killed(self, process_name: str):
        self._post("/event", {
            "session_id":     self.session_id,
            "candidate_name": self.candidate_name,
            "role":           self.role,
            "event_type":     "process_killed",
            "detail":         process_name,
            "timestamp":      self._ts(),
        })

    def vpn_detected(self, detail: str = ""):
        self._post("/event", {
            "session_id":     self.session_id,
            "candidate_name": self.candidate_name,
            "role":           self.role,
            "event_type":     "vpn_detected",
            "detail":         detail,
            "timestamp":      self._ts(),
        })

    def screenshot_blocked(self, detail: str = ""):
        self._post("/event", {
            "session_id":     self.session_id,
            "candidate_name": self.candidate_name,
            "role":           self.role,
            "event_type":     "screenshot_blocked",
            "detail":         detail,
            "timestamp":      self._ts(),
        })

# Singleton
reporter = Reporter()
