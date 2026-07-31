import { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { getCurrentUser } from "../../api/auth";

export default function Topbar({ theme, onToggleTheme }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [adminUser, setAdminUser] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      getCurrentUser(token).then(setAdminUser).catch(() => {});
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/admin/login");
  };

  // Format breadcrumb path
  const pathSegments = location.pathname.split("/").filter(Boolean);
  const currentPageName = pathSegments[pathSegments.length - 1] || "Overview";

  const getBreadcrumbTitle = (segment) => {
    switch (segment) {
      case "overview": return "Dashboard Overview";
      case "users": return "User Management";
      case "candidates": return "Candidate Profiles";
      case "sessions": return "Exam Sessions";
      case "security-events": return "Security Events & Audit";
      case "analytics": return "Reports & Analytics";
      case "system-logs": return "System Audit Logs";
      case "settings": return "System Settings";
      case "admin-management": return "Admin Management";
      default: return segment.charAt(0).toUpperCase() + segment.slice(1);
    }
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="breadcrumbs">
          <Link to="/admin/overview">Admin Console</Link>
          <span>/</span>
          <span className="current">{getBreadcrumbTitle(currentPageName)}</span>
        </div>
      </div>

      <div className="topbar-right">
        {/* Global Quick Search */}
        <div className="global-search">
          <input type="text" placeholder="Search resources..." />
          <span className="search-cmd-kbd">Ctrl+K</span>
        </div>

        {/* Environment Tag */}
        {(() => {
          const isLocal =
            typeof window !== "undefined" &&
            (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");
          return (
            <span
              className={`badge ${isLocal ? "badge-warning" : "badge-success"}`}
              style={{ fontSize: 11 }}
              title={isLocal ? "Connected to Local Development Environment" : "Connected to Live Deployed Production Server"}
            >
              {isLocal ? "Local Dev" : "Production"}
            </span>
          );
        })()}

        {/* Theme Toggle Button */}
        <button
          className="icon-btn"
          onClick={onToggleTheme}
          title={`Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`}
        >
          {theme === "dark" ? "☀️" : "🌙"}
        </button>

        {/* Notifications Dropdown Toggle */}
        <div style={{ position: "relative" }}>
          <button
            className="icon-btn"
            onClick={() => setShowNotifications(!showNotifications)}
            title="Notifications"
          >
            🔔
            <span className="dot-indicator"></span>
          </button>

          {showNotifications && (
            <div
              style={{
                position: "absolute",
                right: 0,
                top: 45,
                width: 300,
                background: "var(--bg-card)",
                border: "1px solid var(--border-color)",
                borderRadius: 12,
                boxShadow: "var(--shadow-dropdown)",
                padding: 16,
                zIndex: 200,
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>
                Recent Alerts
              </div>
              <div style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 8 }}>
                🟢 Real-time monitoring active.
              </div>
              <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                🛡️ AI cheat engine updated to v2.0.
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile & Logout */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: "var(--accent-primary)",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              fontSize: 13,
            }}
          >
            {(adminUser?.full_name || "Admin").charAt(0).toUpperCase()}
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", lineHeight: 1.2 }}>
              {adminUser?.full_name || "Administrator"}
            </span>
            <span style={{ fontSize: 10, color: "var(--text-muted)" }}>Super Admin</span>
          </div>

          <button onClick={handleLogout} className="btn btn-danger btn-sm" style={{ marginLeft: 6 }}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
