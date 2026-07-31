import { useEffect, useState } from "react";
import DataTable from "../../components/ui/DataTable";
import { useToast } from "../../components/ui/Toast";
import ConfirmModal from "../../components/ui/ConfirmModal";
import { getAdminUsers, createAdminUser, deleteAdminUser, getAdminSessions } from "../../api/auth";

export default function Users() {
  const { addToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [newUser, setNewUser] = useState({
    full_name: "",
    email: "",
    password: "",
    university: "",
    role: "student",
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = async () => {
    const token = localStorage.getItem("token");
    setLoading(true);
    try {
      // Try DB users endpoint first
      const data = await getAdminUsers(token);
      setUsers(
        data.map((u) => ({
          id: u.id,
          name: u.full_name,
          email: u.email,
          university: u.university || "Not Specified",
          role: u.role,
          status: u.is_active !== false ? "active" : "inactive",
          created_at: u.created_at,
        }))
      );
    } catch {
      // Fallback to active sessions
      try {
        const sessionData = await getAdminSessions(token);
        const uniqueUsers = [];
        const seen = new Set();
        (sessionData.sessions || []).forEach((s) => {
          if (!seen.has(s.candidate_email)) {
            seen.add(s.candidate_email);
            uniqueUsers.push({
              id: s.session_id,
              name: s.candidate_name || "Candidate User",
              email: s.candidate_email,
              university: "Not Specified",
              role: "student",
              status: s.is_active ? "active" : "inactive",
              created_at: s.start_time,
            });
          }
        });
        setUsers(uniqueUsers);
      } catch {
        addToast("Failed to load user directory.", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    setSubmitting(true);
    try {
      await createAdminUser(token, newUser);
      addToast(`User ${newUser.email} created successfully!`, "success");
      setShowAddModal(false);
      setNewUser({ full_name: "", email: "", password: "", university: "", role: "student" });
      fetchUsers();
    } catch (err) {
      addToast(err.response?.data?.detail || "Failed to create user account.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteTarget) return;
    const token = localStorage.getItem("token");
    try {
      if (typeof deleteTarget.id === "number") {
        await deleteAdminUser(token, deleteTarget.id);
      }
      setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
      addToast(`User ${deleteTarget.email} deleted successfully.`, "success");
    } catch {
      addToast(`Failed to delete ${deleteTarget.email}.`, "error");
    } finally {
      setDeleteTarget(null);
    }
  };

  const columns = [
    {
      header: "User Account",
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
      header: "University / Institution",
      key: "university",
      render: (row) => (
        <span className="badge badge-info">{row.university}</span>
      ),
    },
    {
      header: "Role Level",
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
      header: "Registration Date",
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
          <p>Directory of registered candidates, proctors, and administrator accounts.</p>
        </div>

        <div className="page-header-actions">
          <button className="btn btn-primary btn-sm" onClick={() => setShowAddModal(true)}>
            ➕ Add New User
          </button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={users}
        searchKey="email"
        isLoading={loading}
        emptyMessage="No registered user accounts found."
      />

      {/* Add New User Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-card-header">
              <h3 style={{ margin: 0, fontSize: 16 }}>Register New User Account</h3>
              <button
                onClick={() => setShowAddModal(false)}
                style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: 16 }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateUser}>
              <div className="modal-card-body" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Full Name</label>
                  <input
                    required
                    placeholder="Candidate Name"
                    value={newUser.full_name}
                    onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="user@university.edu"
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Password</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••••••"
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>University / Institution</label>
                  <input
                    placeholder="e.g. Oxford University"
                    value={newUser.university}
                    onChange={(e) => setNewUser({ ...newUser, university: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Account Role</label>
                  <select
                    value={newUser.role}
                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                  >
                    <option value="student">Student / Candidate</option>
                    <option value="admin">Administrator / Proctor</option>
                  </select>
                </div>
              </div>

              <div className="modal-card-footer">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
                  {submitting ? "Creating..." : "Create User Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete User Confirmation */}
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
