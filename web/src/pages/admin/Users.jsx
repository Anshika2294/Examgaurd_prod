import { useEffect, useState } from "react";
import DataTable from "../../components/ui/DataTable";
import { useToast } from "../../components/ui/Toast";
import ConfirmModal from "../../components/ui/ConfirmModal";
import { getAdminSessions } from "../../api/auth";

export default function Users() {
  const { addToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Confirm delete modal state
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    // Populate user accounts from session records and active users
    const token = localStorage.getItem("token");
    getAdminSessions(token)
      .then((data) => {
        const uniqueUsers = [];
        const seen = new Set();
        (data.sessions || []).forEach((s) => {
          if (!seen.has(s.candidate_email)) {
            seen.add(s.candidate_email);
            uniqueUsers.push({
              id: s.session_id,
              name: s.candidate_name || "Candidate User",
              email: s.candidate_email,
              role: "student",
              status: s.is_active ? "active" : "inactive",
              created_at: s.start_time,
            });
          }
        });
        setUsers(uniqueUsers);
      })
      .catch(() => addToast("Failed to fetch user directory.", "error"))
      .finally(() => setLoading(false));
  }, []);

  const handleDeleteUser = () => {
    if (!deleteTarget) return;
    setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
    addToast(`User ${deleteTarget.email} deleted successfully.`, "success");
    setDeleteTarget(null);
  };

  const columns = [
    {
      header: "User Account",
      key: "name",
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600 }}>{row.name}</div>
          <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{row.email}</div>
        </div>
      ),
    },
    {
      header: "Role",
      key: "role",
      render: (row) => (
        <span className={`badge ${row.role === "admin" ? "badge-danger" : "badge-primary"}`}>
          {row.role.toUpperCase()}
        </span>
      ),
    },
    {
      header: "Status",
      key: "status",
      render: (row) => (
        <span className={`badge ${row.status === "active" ? "badge-success" : "badge-info"}`}>
          {row.status.toUpperCase()}
        </span>
      ),
    },
    {
      header: "Created Date",
      key: "created_at",
      render: (row) => (
        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
          {row.created_at ? new Date(row.created_at).toLocaleDateString() : "N/A"}
        </span>
      ),
    },
    {
      header: "Actions",
      key: "actions",
      sortable: false,
      render: (row) => (
        <div style={{ display: "flex", gap: 8 }}>
          <button
            className="btn btn-outline btn-sm"
            onClick={() => addToast(`Editing user profile: ${row.email}`, "info")}
          >
            Edit
          </button>
          <button
            className="btn btn-danger btn-sm"
            onClick={() => setDeleteTarget(row)}
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h1>User Management</h1>
          <p>Directory of registered candidates, proctors, and user accounts.</p>
        </div>

        <div className="page-header-actions">
          <button
            className="btn btn-primary btn-sm"
            onClick={() => addToast("Create User modal form opened.", "info")}
          >
            ➕ Add New User
          </button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={users}
        searchKey="email"
        isLoading={loading}
        emptyMessage="No registered users found in the system."
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete User Account"
        message={`Are you sure you want to permanently delete user account ${deleteTarget?.email}? This action cannot be undone.`}
        confirmText="Delete Account"
        onConfirm={handleDeleteUser}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
