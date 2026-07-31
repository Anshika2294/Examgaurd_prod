import { useEffect, useState } from "react";
import DataTable from "../../components/ui/DataTable";
import { getAdminUsers, getAdminSessions } from "../../api/auth";
import { useToast } from "../../components/ui/Toast";

export default function Candidates() {
  const { addToast } = useToast();
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    Promise.all([getAdminUsers(token).catch(() => []), getAdminSessions(token).catch(() => ({ sessions: [] }))])
      .then(([usersData, sessionsData]) => {
        // Map user accounts to candidates
        const candidateMap = new Map();

        // 1. Add all registered student users
        (usersData || []).forEach((u) => {
          if (u.role === "student" || !u.role) {
            candidateMap.set(u.email, {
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
        (sessionsData.sessions || []).forEach((s) => {
          const existing = candidateMap.get(s.candidate_email);
          if (existing) {
            existing.total_sessions += 1;
            existing.event_count += s.event_count || 0;
            existing.last_seen = s.last_seen_at || existing.last_seen;
            existing.status = s.is_active ? "active" : "completed";
          } else {
            candidateMap.set(s.candidate_email, {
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
      })
      .catch(() => addToast("Failed to fetch candidates directory.", "error"))
      .finally(() => setLoading(false));
  }, []);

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
        <span className="badge badge-info">{row.university}</span>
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
          className="btn btn-outline btn-sm"
          onClick={() => addToast(`Inspecting Candidate Profile: ${row.name}`, "info")}
        >
          View Full Profile
        </button>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h1>Candidate Profiles & History</h1>
          <p>Candidate directory, actual registered university affiliations, exam attempts, and integrity logs.</p>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={candidates}
        searchKey="name"
        isLoading={loading}
        emptyMessage="No candidate profiles recorded."
      />
    </div>
  );
}
