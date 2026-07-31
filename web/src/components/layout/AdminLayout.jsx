import { useState, useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { ToastProvider } from "../ui/Toast";

export default function AdminLayout() {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem("admin_theme") || "dark");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token || localStorage.getItem("role") !== "admin") {
      navigate("/admin/login");
    }
  }, [navigate]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("admin_theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <ToastProvider>
      <div className="admin-wrapper">
        <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />

        <div className={`main-content ${collapsed ? "expanded" : ""}`}>
          <Topbar theme={theme} onToggleTheme={toggleTheme} />
          
          <main className="page-container animate-fade-in">
            <Outlet />
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
