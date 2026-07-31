import { useState } from "react";
import DataTable from "../../components/ui/DataTable";
import { useToast } from "../../components/ui/Toast";

export default function AdminManagement() {
  const { addToast } = useToast();
  const [admins, setAdmins] = useState([
    {
      id: "1",
      name: "Anshika Shukla",
      email: "anshika.shukla2294@gmail.com",
      role: "Super Admin",
      status: "Active",
      last_login: new Date().toISOString(),
    },
    {
      id: "2",
      name: "Exam Administrator",
      email: "admin@examguard.io",
      role: "Proctor Admin",
      status: "Active",
      last_login: new Date(Date.now() - 86400000).toISOString(),
    },
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ name: "", email: "", password: "", role: "Proctor Admin" });

  const handleCreateAdmin = (e) => {
    e.preventDefault();
    setAdmins([
      ...admins,
      {
        id: String(Date.now()),
        name: newAdmin.name,
        email: newAdmin.email,
        role: newAdmin.role,
        status: "Active",
        last_login: "Never",
      },
    ]);
    addToast(`New Administrator ${newAdmin.email} created.`, "success");
    setShowAddModal(false);
    setNewAdmin({ name: "", email: "", password: "", role: "Proctor Admin" });
  };

  const columns = [
    {
      header: "Administrator",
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
      header: "Role Permission",
      key: "role",
      render: (row) => (
        <span className={`badge ${row.role === "Super Admin" ? "badge-danger" : "badge-primary"}`}>
          🔑 {row.role}
        </span>
      ),
    },
    {
      header: "Status",
      key: "status",
      render: () => <span className="badge badge-success">Active</span>,
    },
    {
      header: "Last Session Access",
      key: "last_login",
      render: (row) => (
        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
          {row.last_login === "Never" ? "Never" : new Date(row.last_login).toLocaleString()}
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
          onClick={() => addToast(`Editing permissions for ${row.email}`, "info")}
        >
          Edit Permissions
        </button>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h1>Admin Management & Roles</h1>
          <p>Administrator accounts, access permissions, and proctor security roles.</p>
        </div>

        <div className="page-header-actions">
          <button className="btn btn-primary btn-sm" onClick={() => setShowAddModal(true)}>
            🔑 Create Admin Account
          </button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={admins}
        searchKey="email"
        emptyMessage="No administrators found."
      />

      {/* Add Admin Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-card-header">
              <h3 style={{ margin: 0, fontSize: 16 }}>Create New Admin User</h3>
              <button
                onClick={() => setShowAddModal(false)}
                style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAdmin}>
              <div className="modal-card-body" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)" }}>Full Name</label>
                  <input
                    required
                    placeholder="Admin Name"
                    value={newAdmin.name}
                    onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)" }}>Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="admin@examguard.io"
                    value={newAdmin.email}
                    onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)" }}>Password</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••••••"
                    value={newAdmin.password}
                    onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)" }}>Role Level</label>
                  <select
                    value={newAdmin.role}
                    onChange={(e) => setNewAdmin({ ...newAdmin, role: e.target.value })}
                  >
                    <option value="Proctor Admin">Proctor Admin (Session Inspector)</option>
                    <option value="Super Admin">Super Admin (Full Control)</option>
                  </select>
                </div>
              </div>

              <div className="modal-card-footer">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Create Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
