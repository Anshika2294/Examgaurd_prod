import { useEffect, useState } from "react";
import DataTable from "../../components/ui/DataTable";
import { getAdminUsers, getAdminSessions, getAdminEvents } from "../../api/auth";
import { useToast } from "../../components/ui/Toast";

export default function Candidates() {
  const { addToast } = useToast();
  const [candidates, setCandidates] = useState([]);
  const [allSessions, setAllSessions] = useState([]);
  const [allEvents, setAllEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Selected candidate profile modal state
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [editingUniversity, setEditingUniversity] = useState(false);
  const [universityInput, setUniversityInput] = useState("");

  const fetchCandidateData = async () => {
    const token = localStorage.getItem("token");
    setLoading(true);
    try {
      const [usersData, sessionsData, eventsData] = await Promise.all([
        getAdminUsers(token).catch(() => []),
        getAdminSessions(token).catch(() => ({ sessions: [] })),
        getAdminEvents(token).catch(() => ({ events: [] })),
      ]);

      const rawSessions = sessionsData.sessions || [];
      const rawEvents = eventsData.events || [];
      setAllSessions(rawSessions);
      setAllEvents(rawEvents);

      const candidateMap = new Map();

      // 1. Add all registered student users
      (usersData || []).forEach((u) => {
        if (u.role === "student" || !u.role) {
          candidateMap.set(u.email.toLowerCase(), {
            id: u.id,
            name: u.full_name,
            email: u.email,
            university: u.university || "Not Specified",
            total_sessions: 0,
            event_count: 0,
            last_seen: u.created_at,
            status: "registered",
          });
        }
      });

      // 2. Attach session info
      rawSessions.forEach((s) => {
        const emailKey = (s.candidate_email || "").toLowerCase();
        const existing = candidateMap.get(emailKey);
        if (existing) {
          existing.total_sessions += 1;
          existing.event_count += s.event_count || 0;
          existing.last_seen = s.last_seen_at || existing.last_seen;
          existing.status = s.is_active ? "active" : "completed";
        } else if (emailKey) {
          candidateMap.set(emailKey, {
            id: s.session_id,
            name: s.candidate_name || "Anonymous Candidate",
            email: s.candidate_email,
            university: "Not Specified",
            total_sessions: 1,
            event_count: s.event_count || 0,
            last_seen: s.last_seen_at,
            status: s.is_active ? "active" : "completed",
          });
        }
      });

      setCandidates(Array.from(candidateMap.values()));
    } catch {
      addToast("Failed to fetch candidate directory.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidateData();
  }, []);

  const handleSaveUniversity = () => {
    if (!selectedCandidate) return;
    const newUni = universityInput.trim() || "Not Specified";
    
    // Update candidate in local state
    setCandidates((prev) =>
      prev.map((c) =>
        c.email.toLowerCase() === selectedCandidate.email.toLowerCase()
          ? { ...c, university: newUni }
          : c
      )
    );

    setSelectedCandidate((prev) => ({ ...prev, university: newUni }));
    setEditingUniversity(false);
    addToast(`Updated institution for ${selectedCandidate.name} to: "${newUni}"`, "success");
  };

  const columns = [
    {
      header: "Candidate Info",
      key: "name",
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600 }}>{row.name}</div>
          <div style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "monospace" }}>
            {row.email}
          </div>
        </div>
      ),
    },
    {
      header: "Institution / University",
      key: "university",
      render: (row) => (
        <span className={`badge ${row.university === "Not Specified" ? "badge-info" : "badge-primary"}`}>
          🏛️ {row.university}
        </span>
      ),
    },
    {
      header: "Sessions Count",
      key: "total_sessions",
      render: (row) => <span>{row.total_sessions} Exam Session(s)</span>,
    },
    {
      header: "Security Violations Flagged",
      key: "event_count",
      render: (row) => (
        <span className={`badge ${row.event_count > 0 ? "badge-danger" : "badge-success"}`}>
          {row.event_count} Security Events
        </span>
      ),
    },
    {
      header: "Last Active Timestamp",
      key: "last_seen",
      render: (row) => (
        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
          {row.last_seen ? new Date(row.last_seen).toLocaleString() : "N/A"}
        </span>
      ),
    },
    {
      header: "Proctor Action",
      key: "actions",
      sortable: false,
      render: (row) => (
        <button
          className="btn btn-primary btn-sm"
          onClick={() => {
            setSelectedCandidate(row);
            setUniversityInput(row.university === "Not Specified" ? "" : row.university);
            setEditingUniversity(false);
          }}
        >
          View Full Profile
        </button>
      ),
    },
  ];

  // Get sessions & events for selected candidate modal
  const candidateSessions = selectedCandidate
    ? allSessions.filter(
        (s) => (s.candidate_email || "").toLowerCase() === selectedCandidate.email.toLowerCase()
      )
    : [];

  const candidateEvents = selectedCandidate
    ? allEvents.filter(
        (e) => (e.candidate_name || "").toLowerCase().includes(selectedCandidate.name.toLowerCase())
      )
    : [];

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h1>Candidate Profiles & History</h1>
          <p>Directory of candidates, registered university affiliations, session history, and anti-cheat audit logs.</p>
        </div>

        <div className="page-header-actions">
          <button className="btn btn-outline btn-sm" onClick={fetchCandidateData}>
            🔄 Refresh Directory
          </button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={candidates}
        searchKey="name"
        isLoading={loading}
        emptyMessage="No candidate profiles recorded."
      />

      {/* Candidate Full Profile Modal */}
      {selectedCandidate && (
        <div className="modal-overlay" onClick={() => setSelectedCandidate(null)}>
          <div
            className="modal-card animate-fade-in"
            style={{ maxWidth: 680, width: "100%", maxHeight: "85vh", display: "flex", flexDirection: "column" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-card-header">
              <div>
                <h3 style={{ margin: 0, fontSize: 18 }}>{selectedCandidate.name}</h3>
                <span style={{ fontSize: 12, color: "var(--text-muted)", fontFamily: "monospace" }}>
                  {selectedCandidate.email}
                </span>
              </div>
              <button
                className="modal-close"
                onClick={() => setSelectedCandidate(null)}
                style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: 18 }}
              >
                ✕
              </button>
            </div>

            <div className="modal-card-body" style={{ overflowY: "auto", flex: 1, padding: 20 }}>
              {/* Profile Summary Grid */}
              <div
                style={{
                  background: "var(--bg-app)",
                  border: "1px solid var(--border-color)",
                  borderRadius: 10,
                  padding: 16,
                  marginBottom: 20,
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 14,
                }}
              >
                <div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                    Candidate Name
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 15, color: "var(--text-primary)", marginTop: 2 }}>
                    {selectedCandidate.name}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                    Registered Email
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 13.5, color: "var(--text-primary)", fontFamily: "monospace", marginTop: 2 }}>
                    {selectedCandidate.email}
                  </div>
                </div>

                <div style={{ gridColumn: "1 / -1" }}>
                  <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700, marginBottom: 4 }}>
                    Institution / University
                  </div>
                  {editingUniversity ? (
                    <div style={{ display: "flex", gap: 8 }}>
                      <input
                        placeholder="e.g. Stanford University / IIT Delhi"
                        value={universityInput}
                        onChange={(e) => setUniversityInput(e.target.value)}
                        style={{ flex: 1, height: 34, fontSize: 13 }}
                      />
                      <button className="btn btn-primary btn-sm" onClick={handleSaveUniversity}>
                        Save
                      </button>
                      <button className="btn btn-outline btn-sm" onClick={() => setEditingUniversity(false)}>
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span className="badge badge-primary" style={{ fontSize: 13 }}>
                        🏛️ {selectedCandidate.university}
                      </span>
                      <button
                        className="btn btn-outline btn-sm"
                        style={{ padding: "2px 8px", fontSize: 11 }}
                        onClick={() => {
                          setUniversityInput(selectedCandidate.university === "Not Specified" ? "" : selectedCandidate.university);
                          setEditingUniversity(true);
                        }}
                      >
                        ✏️ Edit University
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Sessions History Section */}
              <h4 style={{ fontSize: 14, marginBottom: 10 }}>Exam Session History ({candidateSessions.length})</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
                {candidateSessions.map((s) => (
                  <div
                    key={s.session_id}
                    style={{
                      background: "var(--bg-app)",
                      border: "1px solid var(--border-color)",
                      borderRadius: 8,
                      padding: "10px 14px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 12, fontFamily: "monospace", color: "var(--text-primary)", fontWeight: 600 }}>
                        Session ID: {s.session_id}
                      </div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>
                        Started: {s.start_time ? new Date(s.start_time).toLocaleString() : "N/A"}
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span className={`badge ${s.event_count > 0 ? "badge-danger" : "badge-info"}`}>
                        {s.event_count || 0} events
                      </span>
                      <span className={`badge ${s.is_active ? "badge-success" : "badge-info"}`}>
                        {s.is_active ? "Active" : "Ended"}
                      </span>
                    </div>
                  </div>
                ))}

                {!candidateSessions.length && (
                  <div style={{ padding: 16, textAlign: "center", color: "var(--text-muted)", fontSize: 13, background: "var(--bg-app)", borderRadius: 8 }}>
                    No recorded exam sessions for this candidate yet.
                  </div>
                )}
              </div>

              {/* Security Violations Log Trace */}
              <h4 style={{ fontSize: 14, marginBottom: 10 }}>Security Violation Logs ({candidateEvents.length})</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {candidateEvents.map((ev, idx) => (
                  <div
                    key={ev.id || idx}
                    style={{
                      background: "var(--bg-app)",
                      border: "1px solid var(--border-color)",
                      borderRadius: 8,
                      padding: "10px 14px",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span className="badge badge-danger" style={{ fontSize: 11 }}>
                        {ev.event_type.replaceAll("_", " ")}
                      </span>
                      <span style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "monospace" }}>
                        {new Date(ev.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text-secondary)", fontFamily: "monospace" }}>
                      {ev.detail || "No details logged."}
                    </div>
                  </div>
                ))}

                {!candidateEvents.length && (
                  <div style={{ padding: 16, textAlign: "center", color: "var(--text-muted)", fontSize: 13, background: "var(--bg-app)", borderRadius: 8 }}>
                    No security violations recorded for this candidate. Behavior clear.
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
