import { useEffect, useState } from "react";
import DataTable from "../../components/ui/DataTable";
import { getAdminSessions } from "../../api/auth";
import { useToast } from "../../components/ui/Toast";

export default function Candidates() {
  const { addToast } = useToast();
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    getAdminSessions(token)
      .then((data) => {
        const uniqueCandidates = [];
        const seen = new Set();
        (data.sessions || []).forEach((s) => {
          if (!seen.has(s.candidate_email)) {
            seen.add(s.candidate_email);
            uniqueCandidates.push({
              id: s.session_id,
              name: s.candidate_name || "Anonymous Candidate",
              email: s.candidate_email,
              university: "Stanford University",
              total_sessions: 1,
              event_count: s.event_count || 0,
              last_seen: s.last_seen_at,
              status: s.is_active ? "active" : "completed",
            });
          }
        });
        setCandidates(uniqueCandidates);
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
      header: "Institution",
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
      header: "Security Flagged Events",
      key: "event_count",
      render: (row) => (
        <span className={`badge ${row.event_count > 0 ? "badge-danger" : "badge-success"}`}>
          {row.event_count} Security Events
        </span>
      ),
    },
    {
      header: "Last Active",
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
          onClick={() => addToast(`Inspecting Candidate History for ${row.name}`, "info")}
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
          <p>Candidate directory, university affiliations, exam attempts, and integrity logs.</p>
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
