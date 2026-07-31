import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAdminSessions, getAdminEvents, exportSessionsCSV, exportEventsCSV, getCurrentUser } from "../../api/auth";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [events, setEvents] = useState([]);
  const [adminUser, setAdminUser] = useState(null);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // 'all', 'online', 'active', 'ended'
  const [eventFilter, setEventFilter] = useState("all");

  // Selected candidate modal
  const [selectedCandidateSession, setSelectedCandidateSession] = useState(null);

  const fetchDashboardData = async () => {
    const token = localStorage.getItem("token");
    if (!token || localStorage.getItem("role") !== "admin") {
      navigate("/admin/login");
      return;
    }

    setIsRefreshing(true);
    try {
      const [sessionData, eventData] = await Promise.all([
        getAdminSessions(token),
        getAdminEvents(token),
      ]);

      setSessions(sessionData.sessions || []);
      setEvents(eventData.events || []);
      setUpdatedAt(new Date());
      setError("");

      if (!adminUser) {
        getCurrentUser(token).then(setAdminUser).catch(() => {});
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        navigate("/admin/login");
      } else {
        setError("Unable to connect to monitoring backend. Retrying...");
      }
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    const timer = setInterval(fetchDashboardData, 8000);
    return () => clearInterval(timer);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/admin/login");
  };

  const isOnline = (session) => {
    if (!session.is_active || !session.last_seen_at) return false;
    return Date.now() - new Date(session.last_seen_at).getTime() < 90000;
  };

  // Filtered Sessions
  const filteredSessions = sessions.filter((s) => {
    const matchesSearch =
      (s.candidate_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.candidate_email || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.session_id || "").toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;

    if (statusFilter === "online") return s.is_active && isOnline(s);
    if (statusFilter === "active") return s.is_active;
    if (statusFilter === "ended") return !s.is_active;

    return true;
  });

  // Filtered Events
  const filteredEvents = events.filter((e) => {
    if (eventFilter === "all") return true;
    if (eventFilter === "critical") {
      return (
        e.event_type.includes("hosts") ||
        e.event_type.includes("kill") ||
        e.event_type.includes("tamper") ||
        e.event_type.includes("vpn")
      );
    }
    return e.event_type.toLowerCase().includes(eventFilter.toLowerCase());
  });

  // Computed Stats
  const onlineCount = sessions.filter((s) => s.is_active && isOnline(s)).length;
  const activeCount = sessions.filter((s) => s.is_active).length;
  const criticalEventCount = events.filter(
    (e) =>
      e.event_type.includes("kill") ||
      e.event_type.includes("tamper") ||
      e.event_type.includes("hosts") ||
      e.event_type.includes("vpn")
  ).length;

  const getEventBadge = (type) => {
    const t = type.toLowerCase();
    if (t.includes("kill") || t.includes("tamper") || t.includes("hosts")) {
      return <span className="badge badge-danger">Critical Cheat Block</span>;
    }
    if (t.includes("vpn") || t.includes("screenshot") || t.includes("warn")) {
      return <span className="badge badge-warning">Security Alert</span>;
    }
    if (t.includes("start") || t.includes("init")) {
      return <span className="badge badge-success">Session Start</span>;
    }
    return <span className="badge badge-info">{type.replaceAll("_", " ")}</span>;
  };

  return (
    <div className="app-container">
      {/* Navbar */}
      <header className="navbar">
        <div className="brand">
          <div className="brand-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-5.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>
            </svg>
          </div>
          <div className="brand-text">
            <span className="brand-name">ExamGuard</span>
            <span className="brand-tag">Proctor Console</span>
          </div>
        </div>

        <div className="nav-actions">
          <div className="user-chip">
            <div className="pulse-dot"></div>
            <span style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 500 }}>
              Live Monitoring
            </span>
          </div>

          <button
            onClick={() => exportSessionsCSV(localStorage.getItem("token"))}
            className="btn btn-outline btn-sm"
            title="Download Sessions CSV"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            Export Sessions
          </button>

          <button
            onClick={() => exportEventsCSV(localStorage.getItem("token"))}
            className="btn btn-outline btn-sm"
            title="Download Events CSV"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            Export Logs
          </button>

          <div className="user-chip">
            <div className="user-avatar">
              {(adminUser?.full_name || "Admin").charAt(0).toUpperCase()}
            </div>
            <div className="user-info">
              <span className="user-name">{adminUser?.full_name || "Administrator"}</span>
              <span className="user-role">System Admin</span>
            </div>
          </div>

          <button onClick={handleLogout} className="btn btn-danger btn-sm">
            Sign Out
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="page-wrapper animate-fade-in">
        {/* Page Header */}
        <div className="dashboard-header">
          <div className="dashboard-title">
            <h1>Active Exam Proctoring</h1>
            <div className="dashboard-subtitle">
              <span>Real-time candidate telemetry & anti-cheat engine</span>
              <span>•</span>
              {updatedAt && (
                <span>
                  Updated {updatedAt.toLocaleTimeString()} {isRefreshing ? "(Refreshing...)" : ""}
                </span>
              )}
            </div>
          </div>

          <button
            onClick={fetchDashboardData}
            className="btn btn-secondary btn-sm"
            disabled={isRefreshing}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              style={{ animation: isRefreshing ? "spin 1s linear infinite" : "none" }}
            >
              <path d="M23 4v6h-6"></path>
              <path d="M1 20v-6h6"></path>
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
            </svg>
            {isRefreshing ? "Syncing..." : "Refresh Data"}
          </button>
        </div>

        {error && (
          <div className="error-alert">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* Metrics Grid */}
        <div className="stats-grid">
          <div className="glass-card stat-card">
            <div className="stat-header">
              <span className="stat-title">Active Online Candidates</span>
              <div className="stat-icon" style={{ background: "rgba(16, 185, 129, 0.15)", color: "#34d399" }}>
                ⚡
              </div>
            </div>
            <div className="stat-value" style={{ color: "#34d399" }}>
              {onlineCount}
            </div>
            <div className="stat-footer">
              <span className="pulse-dot"></span>
              <span>Sending real-time heartbeats</span>
            </div>
          </div>

          <div className="glass-card stat-card">
            <div className="stat-header">
              <span className="stat-title">Total Monitored Sessions</span>
              <div className="stat-icon" style={{ background: "rgba(99, 102, 241, 0.15)", color: "#818cf8" }}>
                💻
              </div>
            </div>
            <div className="stat-value">{sessions.length}</div>
            <div className="stat-footer">
              <span>{activeCount} active session records</span>
            </div>
          </div>

          <div className="glass-card stat-card">
            <div className="stat-header">
              <span className="stat-title">Security Violations Blocked</span>
              <div className="stat-icon" style={{ background: "rgba(244, 63, 94, 0.15)", color: "#f87171" }}>
                🛡️
              </div>
            </div>
            <div className="stat-value" style={{ color: criticalEventCount > 0 ? "#f87171" : "var(--text-main)" }}>
              {criticalEventCount}
            </div>
            <div className="stat-footer">
              <span>Process kills, hosts & VPN flags</span>
            </div>
          </div>

          <div className="glass-card stat-card">
            <div className="stat-header">
              <span className="stat-title">Proctor Engine Status</span>
              <div className="stat-icon" style={{ background: "rgba(6, 182, 212, 0.15)", color: "#38bdf8" }}>
                🟢
              </div>
            </div>
            <div className="stat-value" style={{ fontSize: 22, color: "#38bdf8" }}>
              ACTIVE
            </div>
            <div className="stat-footer">
              <span>Render Backend API v2.0.0</span>
            </div>
          </div>
        </div>

        {/* Sessions Section */}
        <div className="glass-card" style={{ marginBottom: 28 }}>
          <div className="filter-bar">
            <div className="search-box">
              <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input
                type="text"
                className="search-input"
                placeholder="Search candidate by name, email, or session ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="filter-tabs">
              <button
                className={`tab-btn ${statusFilter === "all" ? "active" : ""}`}
                onClick={() => setStatusFilter("all")}
              >
                All ({sessions.length})
              </button>
              <button
                className={`tab-btn ${statusFilter === "online" ? "active" : ""}`}
                onClick={() => setStatusFilter("online")}
              >
                Online ({onlineCount})
              </button>
              <button
                className={`tab-btn ${statusFilter === "ended" ? "active" : ""}`}
                onClick={() => setStatusFilter("ended")}
              >
                Ended ({sessions.length - activeCount})
              </button>
            </div>
          </div>

          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Candidate Name</th>
                  <th>Email</th>
                  <th>Proctor Status</th>
                  <th>Last Heartbeat</th>
                  <th>Events</th>
                  <th align="right">Audit Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSessions.map((s) => {
                  const online = isOnline(s);
                  return (
                    <tr key={s.session_id}>
                      <td>
                        <div style={{ fontWeight: 600, color: "var(--text-main)" }}>
                          {s.candidate_name || "Anonymous Candidate"}
                        </div>
                        <div style={{ fontSize: 11, color: "var(--text-dim)", fontFamily: "var(--font-mono)" }}>
                          ID: {s.session_id.substring(0, 16)}...
                        </div>
                      </td>
                      <td style={{ color: "var(--text-muted)" }}>{s.candidate_email}</td>
                      <td>
                        {s.is_active ? (
                          online ? (
                            <span className="badge badge-success">
                              <span className="pulse-dot"></span> Online & Active
                            </span>
                          ) : (
                            <span className="badge badge-warning">
                              <span className="pulse-dot warning"></span> No Recent Heartbeat
                            </span>
                          )
                        ) : (
                          <span className="badge badge-info">Session Ended</span>
                        )}
                      </td>
                      <td style={{ color: "var(--text-muted)", fontSize: 13 }}>
                        {s.last_seen_at ? new Date(s.last_seen_at).toLocaleString() : "—"}
                      </td>
                      <td>
                        <span
                          className={`badge ${s.event_count > 0 ? "badge-primary" : "badge-info"}`}
                        >
                          {s.event_count || 0} events
                        </span>
                      </td>
                      <td align="right">
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => setSelectedCandidateSession(s)}
                        >
                          Inspect Audit Log
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {!filteredSessions.length && (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center", padding: "40px 16px", color: "var(--text-dim)" }}>
                      No matching candidate sessions found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Security Audit Event Log Stream */}
        <div className="glass-card">
          <div className="filter-bar">
            <div>
              <h3 style={{ fontSize: 16, margin: 0 }}>Live Anti-Cheat Security Audit Stream</h3>
              <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
                Real-time stream of blocked application processes, network checks & host alterations
              </p>
            </div>

            <div className="filter-tabs">
              <button
                className={`tab-btn ${eventFilter === "all" ? "active" : ""}`}
                onClick={() => setEventFilter("all")}
              >
                All Events
              </button>
              <button
                className={`tab-btn ${eventFilter === "critical" ? "active" : ""}`}
                onClick={() => setEventFilter("critical")}
              >
                Security Flags
              </button>
              <button
                className={`tab-btn ${eventFilter === "process" ? "active" : ""}`}
                onClick={() => setEventFilter("process")}
              >
                Process Kills
              </button>
            </div>
          </div>

          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Candidate</th>
                  <th>Event Type</th>
                  <th>Detection Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map((ev) => (
                  <tr key={ev.id || `${ev.timestamp}-${ev.session_id}`}>
                    <td style={{ fontSize: 12, fontFamily: "var(--font-mono)", color: "var(--text-dim)", whiteSpace: "nowrap" }}>
                      {new Date(ev.timestamp).toLocaleString()}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{ev.candidate_name || "Unknown Candidate"}</div>
                    </td>
                    <td>{getEventBadge(ev.event_type)}</td>
                    <td style={{ fontSize: 13, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
                      {ev.detail || "—"}
                    </td>
                  </tr>
                ))}
                {!filteredEvents.length && (
                  <tr>
                    <td colSpan="4" style={{ textAlign: "center", padding: "40px 16px", color: "var(--text-dim)" }}>
                      No audit events recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Candidate Detail Modal */}
      {selectedCandidateSession && (
        <div className="modal-overlay" onClick={() => setSelectedCandidateSession(null)}>
          <div className="glass-card modal-content animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3 style={{ margin: 0, fontSize: 18 }}>Candidate Audit Trail</h3>
                <p style={{ fontSize: 12, color: "var(--text-muted)", margin: 0 }}>
                  Session ID: {selectedCandidateSession.session_id}
                </p>
              </div>
              <button className="modal-close" onClick={() => setSelectedCandidateSession(null)}>
                ✕
              </button>
            </div>

            <div className="modal-body">
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                  marginBottom: 20,
                  background: "rgba(15, 23, 42, 0.6)",
                  padding: 16,
                  borderRadius: "var(--radius-md)"
                }}
              >
                <div>
                  <div style={{ fontSize: 11, color: "var(--text-dim)", textTransform: "uppercase" }}>Candidate Name</div>
                  <div style={{ fontWeight: 600, fontSize: 15, color: "var(--text-main)" }}>
                    {selectedCandidateSession.candidate_name}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: "var(--text-dim)", textTransform: "uppercase" }}>Email Address</div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: "var(--text-main)" }}>
                    {selectedCandidateSession.candidate_email}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: "var(--text-dim)", textTransform: "uppercase" }}>Start Time</div>
                  <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                    {selectedCandidateSession.start_time
                      ? new Date(selectedCandidateSession.start_time).toLocaleString()
                      : "N/A"}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: "var(--text-dim)", textTransform: "uppercase" }}>Last Active Heartbeat</div>
                  <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                    {selectedCandidateSession.last_seen_at
                      ? new Date(selectedCandidateSession.last_seen_at).toLocaleString()
                      : "N/A"}
                  </div>
                </div>
              </div>

              <h4 style={{ fontSize: 14, marginBottom: 12 }}>Candidate Activity Timeline</h4>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {events
                  .filter((ev) => ev.session_id === selectedCandidateSession.session_id)
                  .map((ev) => (
                    <div
                      key={ev.id}
                      style={{
                        background: "rgba(255, 255, 255, 0.03)",
                        border: "1px solid var(--surface-border)",
                        borderRadius: "var(--radius-md)",
                        padding: "10px 14px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center"
                      }}
                    >
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                          {getEventBadge(ev.event_type)}
                          <span style={{ fontSize: 12, color: "var(--text-dim)", fontFamily: "var(--font-mono)" }}>
                            {new Date(ev.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        <div style={{ fontSize: 13, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
                          {ev.detail}
                        </div>
                      </div>
                    </div>
                  ))}

                {!events.some((ev) => ev.session_id === selectedCandidateSession.session_id) && (
                  <div style={{ color: "var(--text-dim)", fontSize: 13, textAlign: "center", padding: 20 }}>
                    No specific cheat attempt events logged for this session. Candidate behavior clear.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
