import { useEffect, useState } from "react";
import { getAdminSessions, getAdminEvents, exportSessionsCSV, exportEventsCSV } from "../../api/auth";
import { useToast } from "../../components/ui/Toast";

export default function Overview() {
  const { addToast } = useToast();
  const [sessions, setSessions] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    const token = localStorage.getItem("token");
    try {
      const [sData, eData] = await Promise.all([
        getAdminSessions(token),
        getAdminEvents(token),
      ]);
      setSessions(sData.sessions || []);
      setEvents(eData.events || []);
    } catch {
      addToast("Failed to fetch live monitoring telemetry.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const timer = setInterval(fetchData, 10000);
    return () => clearInterval(timer);
  }, []);

  const isOnline = (session) => {
    if (!session.is_active || !session.last_seen_at) return false;
    return Date.now() - new Date(session.last_seen_at).getTime() < 90000;
  };

  const onlineCount = sessions.filter((s) => s.is_active && isOnline(s)).length;
  const criticalCount = events.filter((e) =>
    e.event_type.includes("kill") || e.event_type.includes("tamper") || e.event_type.includes("hosts")
  ).length;

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h1>System Overview & KPIs</h1>
          <p>Real-time candidate telemetry, live session monitoring, and proctoring stats.</p>
        </div>

        <div className="page-header-actions">
          <button
            className="btn btn-outline btn-sm"
            onClick={() => {
              exportSessionsCSV(localStorage.getItem("token"));
              addToast("Downloading sessions CSV report...", "info");
            }}
          >
            📥 Export Sessions CSV
          </button>
          <button className="btn btn-primary btn-sm" onClick={fetchData}>
            🔄 Sync Data
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16, marginBottom: 24 }}>
        <div className="card-panel" style={{ padding: 20, marginBottom: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
              Active Online Candidates
            </span>
            <span style={{ fontSize: 18 }}>⚡</span>
          </div>
          <div style={{ fontSize: 32, fontWeight: 800, color: "var(--accent-emerald)" }}>
            {onlineCount}
          </div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
            Active heartbeats in last 90 seconds
          </div>
        </div>

        <div className="card-panel" style={{ padding: 20, marginBottom: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
              Total Monitored Sessions
            </span>
            <span style={{ fontSize: 18 }}>🖥️</span>
          </div>
          <div style={{ fontSize: 32, fontWeight: 800, color: "var(--accent-primary)" }}>
            {sessions.length}
          </div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
            Recorded candidate exam sessions
          </div>
        </div>

        <div className="card-panel" style={{ padding: 20, marginBottom: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
              Security Violations Flagged
            </span>
            <span style={{ fontSize: 18 }}>🛡️</span>
          </div>
          <div style={{ fontSize: 32, fontWeight: 800, color: criticalCount > 0 ? "var(--accent-rose)" : "var(--text-primary)" }}>
            {criticalCount}
          </div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
            Process kills, hosts file & VPN alerts
          </div>
        </div>

        <div className="card-panel" style={{ padding: 20, marginBottom: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
              Proctor Engine Health
            </span>
            <span style={{ fontSize: 18 }}>🟢</span>
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "var(--accent-cyan)", marginTop: 6 }}>
            OPERATIONAL
          </div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
            FastAPI Backend v2.0.0
          </div>
        </div>
      </div>

      {/* Grid Layout for Sessions & Events Preview */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Active Candidates Preview */}
        <div className="card-panel" style={{ marginBottom: 0 }}>
          <div className="card-panel-header">
            <h3 style={{ fontSize: 15, margin: 0 }}>Recent Active Sessions</h3>
            <span className="badge badge-success">{onlineCount} Online</span>
          </div>
          <div className="card-panel-body" style={{ padding: 0 }}>
            {sessions.slice(0, 5).map((s) => (
              <div
                key={s.session_id}
                style={{
                  padding: "12px 16px",
                  borderBottom: "1px solid var(--border-color)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>{s.candidate_name || "Candidate"}</div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{s.candidate_email}</div>
                </div>
                <div>
                  {s.is_active ? (
                    isOnline(s) ? (
                      <span className="badge badge-success">Online</span>
                    ) : (
                      <span className="badge badge-warning">No Recent Heartbeat</span>
                    )
                  ) : (
                    <span className="badge badge-info">Ended</span>
                  )}
                </div>
              </div>
            ))}
            {!sessions.length && (
              <div style={{ padding: 24, textAlign: "center", color: "var(--text-muted)" }}>
                No active exam sessions found.
              </div>
            )}
          </div>
        </div>

        {/* Security Audit Log Stream Preview */}
        <div className="card-panel" style={{ marginBottom: 0 }}>
          <div className="card-panel-header">
            <h3 style={{ fontSize: 15, margin: 0 }}>Live Anti-Cheat Violations Stream</h3>
            <span className="badge badge-danger">{criticalCount} Critical</span>
          </div>
          <div className="card-panel-body" style={{ padding: 0 }}>
            {events.slice(0, 5).map((e, idx) => (
              <div
                key={e.id || idx}
                style={{
                  padding: "12px 16px",
                  borderBottom: "1px solid var(--border-color)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{e.event_type.replaceAll("_", " ")}</div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "monospace" }}>
                    {e.detail || "No details specified"}
                  </div>
                </div>
                <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
                  {new Date(e.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))}
            {!events.length && (
              <div style={{ padding: 24, textAlign: "center", color: "var(--text-muted)" }}>
                No security violation events recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
