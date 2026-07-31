import { NavLink } from "react-router-dom";

export default function Sidebar({ collapsed, onToggle }) {
  const menuItems = [
    { section: "Main", items: [
      { path: "/admin/overview", label: "Dashboard", icon: "📊" },
      { path: "/admin/users", label: "Users", icon: "👥" },
      { path: "/admin/candidates", label: "Candidates", icon: "🎓" },
      { path: "/admin/sessions", label: "Exam Sessions", icon: "🖥️", badge: "Live" },
    ]},
    { section: "Security & Monitoring", items: [
      { path: "/admin/security-events", label: "Security Events", icon: "🛡️" },
      { path: "/admin/analytics", label: "Reports & Analytics", icon: "📈" },
      { path: "/admin/system-logs", label: "System Logs", icon: "📜" },
    ]},
    { section: "Administration", items: [
      { path: "/admin/settings", label: "Settings", icon: "⚙️" },
      { path: "/admin/admin-management", label: "Admin Management", icon: "🔑" },
    ]}
  ];

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="sidebar-header">
        <NavLink to="/admin/overview" className="sidebar-logo">
          <div className="sidebar-logo-icon">🛡️</div>
          {!collapsed && (
            <div className="sidebar-logo-text">
              <span className="sidebar-brand-name">ExamGuard</span>
              <span className="sidebar-brand-tag">Enterprise SaaS</span>
            </div>
          )}
        </NavLink>

        <button className="sidebar-toggle-btn" onClick={onToggle} title="Toggle Sidebar">
          {collapsed ? "❯" : "❮"}
        </button>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((group, gIdx) => (
          <div key={gIdx} style={{ marginBottom: 12 }}>
            <div className="nav-section-title">{group.section}</div>
            {group.items.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
                title={collapsed ? item.label : ""}
              >
                <span className="nav-item-icon">{item.icon}</span>
                {!collapsed && <span>{item.label}</span>}
                {!collapsed && item.badge && <span className="nav-badge">{item.badge}</span>}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div style={{ fontSize: 11, color: "var(--text-muted)", textAlign: collapsed ? "center" : "left" }}>
          {collapsed ? "v2.0" : "ExamGuard Platform v2.0.0"}
        </div>
      </div>
    </aside>
  );
}
