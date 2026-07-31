import { useState, useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useToast } from "../ui/Toast";

export default function StudentLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [theme, setTheme] = useState(localStorage.getItem("theme") || "dark");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/student/login", { replace: true });
    }
    try {
      const item = localStorage.getItem("user_info");
      const userInfo = item && item !== "undefined" ? JSON.parse(item) : {};
      setUser(userInfo);
    } catch {
      setUser({});
    }
  }, [location.pathname, navigate]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user_info");
    addToast("Signed out successfully.", "info");
    navigate("/student/login");
  };

  const navItems = [
    { label: "Dashboard", path: "/student/dashboard", icon: "📊" },
    { label: "My Exams", path: "/student/my-exams", icon: "📝", badge: "Live" },
    { label: "Client Downloads", path: "/student/downloads", icon: "💻" },
    { label: "Integrity Reports", path: "/student/reports", icon: "📜" },
    { label: "Help & Support", path: "/student/help", icon: "❓" },
  ];

  const currentPage = navItems.find((item) => item.path === location.pathname);

  return (
    <div className="admin-wrapper" data-theme={theme}>
      {/* Student Sidebar */}
      <aside className={`sidebar ${sidebarCollapsed ? "collapsed" : ""}`}>
        <div className="sidebar-header">
          <Link to="/student/dashboard" className="sidebar-logo">
            <div className="sidebar-logo-icon">🛡️</div>
            {!sidebarCollapsed && (
              <div className="sidebar-logo-text">
                <span className="sidebar-brand-name">ExamGuard</span>
                <span className="sidebar-brand-tag">Student Portal</span>
              </div>
            )}
          </Link>
          <button
            className="sidebar-toggle-btn"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            title="Toggle Sidebar"
          >
            {sidebarCollapsed ? "➔" : "⬅"}
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-title">Candidate Menu</div>
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-item ${isActive ? "active" : ""}`}
                title={sidebarCollapsed ? item.label : ""}
              >
                <span className="nav-item-icon">{item.icon}</span>
                {!sidebarCollapsed && <span>{item.label}</span>}
                {!sidebarCollapsed && item.badge && (
                  <span className="nav-badge" style={{ background: "var(--accent-cyan)" }}>
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          {!sidebarCollapsed ? (
            <div style={{ fontSize: 11, color: "var(--text-muted)", textAlign: "center" }}>
              ExamGuard Student v2.4
            </div>
          ) : (
            <div style={{ fontSize: 12, textAlign: "center" }}>🎓</div>
          )}
        </div>
      </aside>

      {/* Main Workstation */}
      <div className={`main-content ${sidebarCollapsed ? "expanded" : ""}`}>
        {/* Topbar Header */}
        <header className="topbar">
          <div className="topbar-left">
            <div className="breadcrumbs">
              <Link to="/student/dashboard">Student Portal</Link>
              <span>/</span>
              <span className="current">{currentPage?.label || "Dashboard"}</span>
            </div>
          </div>

          <div className="topbar-right">
            {/* Dynamic Environment Tag */}
            <span className="badge badge-success" style={{ fontSize: 11 }}>
              <span className="pulse-dot"></span> Active Candidate Session
            </span>

            {/* Theme Toggle */}
            <button className="icon-btn" onClick={toggleTheme} title="Switch Light/Dark Theme">
              {theme === "dark" ? "☀️" : "🌙"}
            </button>

            {/* Candidate Profile Info */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginLeft: 8 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #06b6d4 0%, #10b981 100%)",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                {(user?.full_name || "S").charAt(0).toUpperCase()}
              </div>

              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", lineHeight: 1.2 }}>
                  {user?.full_name || "Candidate Student"}
                </span>
                <span style={{ fontSize: 10, color: "var(--text-muted)" }}>{user?.email || "student@examguard.io"}</span>
              </div>

              <button onClick={handleLogout} className="btn btn-outline btn-sm" style={{ marginLeft: 6 }}>
                Sign Out
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <Outlet />
      </div>
    </div>
  );
}
