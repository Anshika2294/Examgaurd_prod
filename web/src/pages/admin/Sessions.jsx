import { useEffect, useState } from "react";
import DataTable from "../../components/ui/DataTable";
import { getAdminSessions, exportSessionsCSV } from "../../api/auth";
import { useToast } from "../../components/ui/Toast";

export default function Sessions() {
  const { addToast } = useToast();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    const token = localStorage.getItem("token");
    getAdminSessions(token)
      .then((data) => setSessions(data.sessions || []))
      .catch(() => addToast("Failed to load exam sessions.", "error"))
      .finally(() => setLoading(false));
  }, []);

  const isOnline = (s) => {
    if (!s.is_active || !s.last_seen_at) return false;
    return Date.now() - new Date(s.last_seen_at).getTime() < 90000;
  };

  const filteredSessions = sessions.filter((s) => {
    if (statusFilter === "active") return s.is_active && isOnline(s);
    if (statusFilter === "completed") return !s.is_active;
    return true;
  });

  const columns = [
    {
      header: "Session ID",
      key: "session_id",
      render: (row) => (
        <span style={{ fontFamily: "monospace", fontSize: 12, fontWeight: 600 }}>
          {row.session_id.substring(0, 16)}...
        </span>
      ),
    },
    {
      header: "Candidate Name",
      key: "candidate_name",
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600 }}>{row.candidate_name || "Anonymous Candidate"}</div>
          <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{row.candidate_email}</div>
        </div>
      ),
    },
    {
      header: "Live Status",
      key: "is_active",
      render: (row) => {
        const online = isOnline(row);
        return row.is_active ? (
          online ? (
            <span className="badge badge-success">🟢 Active & Online</span>
          ) : (
            <span className="badge badge-warning">⚠️ Heartbeat Warning</span>
          )
        ) : (
          <span className="badge badge-info">🏁 Session Completed</span>
        );
      },
    },
    {
      header: "Start Timestamp",
      key: "start_time",
      render: (row) => (
        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
          {row.start_time ? new Date(row.start_time).toLocaleString() : "N/A"}
        </span>
      ),
    },
    {
      header: "Security Events",
      key: "event_count",
      render: (row) => (
        <span className={`badge ${row.event_count > 0 ? "badge-danger" : "badge-info"}`}>
          {row.event_count || 0} events
        </span>
      ),
    },
    {
      header: "Actions",
      key: "actions",
      sortable: false,
      render: (row) => (
        <button
          className="btn btn-outline btn-sm"
          onClick={() => addToast(`Opening Session Details: ${row.session_id}`, "info")}
        >
          Session Telemetry
        </button>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h1>Exam Sessions Management</h1>
          <p>Monitor active live proctoring sessions, completed exams, and session logs.</p>
        </div>

        <div className="page-header-actions">
          <button
            className="btn btn-outline btn-sm"
            onClick={() => {
              exportSessionsCSV(localStorage.getItem("token"));
              addToast("Exporting Sessions CSV report...", "info");
            }}
          >
            📥 Export Sessions CSV
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button
          className={`btn ${statusFilter === "all" ? "btn-primary" : "btn-outline"} btn-sm`}
          onClick={() => setStatusFilter("all")}
        >
          All Sessions ({sessions.length})
        </button>
        <button
          className={`btn ${statusFilter === "active" ? "btn-primary" : "btn-outline"} btn-sm`}
          onClick={() => setStatusFilter("active")}
        >
          Active Online ({sessions.filter((s) => s.is_active && isOnline(s)).length})
        </button>
        <button
          className={`btn ${statusFilter === "completed" ? "btn-primary" : "btn-outline"} btn-sm`}
          onClick={() => setStatusFilter("completed")}
        >
          Completed ({sessions.filter((s) => !s.is_active).length})
        </button>
      </div>

      <DataTable
        columns={columns}
        data={filteredSessions}
        searchKey="candidate_name"
        isLoading={loading}
        emptyMessage="No exam sessions found for the selected filter."
      />
    </div>
  );
}
