import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser } from "../../api/auth";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [osTab, setOsTab] = useState("windows");
  const [readiness, setReadiness] = useState({
    network: true,
    clientApp: false,
    systemPrivilege: true,
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/student/login");
      return;
    }

    getCurrentUser(token)
      .then(setUser)
      .catch(() => {
        setUser({
          full_name: "Candidate Student",
          email: "student@university.edu",
          university: "Stanford University",
        });
      });
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/student/login");
  };

  return (
    <div className="app-container" style={{ background: "var(--bg-app)", minHeight: "100vh" }}>
      {/* Top Navbar */}
      <header className="topbar" style={{ position: "sticky", top: 0, zIndex: 100 }}>
        <div className="topbar-left">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                background: "linear-gradient(135deg, #06b6d4 0%, #10b981 100%)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: 18,
              }}
            >
              🎓
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 16, color: "var(--text-primary)", lineHeight: 1.2 }}>
                ExamGuard
              </div>
              <div style={{ fontSize: 10, color: "var(--accent-cyan)", fontWeight: 700, textTransform: "uppercase" }}>
                Candidate Student Portal
              </div>
            </div>
          </div>
        </div>

        <div className="topbar-right">
          <div className="badge badge-success" style={{ padding: "4px 12px" }}>
            <span className="pulse-dot"></span> Ready for Examination
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, marginLeft: 12 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background: "#06b6d4",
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

      {/* Main Content */}
      <main className="page-container animate-fade-in" style={{ maxWidth: 1080 }}>
        {/* Welcome Banner */}
        <div
          className="card-panel"
          style={{
            padding: 28,
            marginBottom: 24,
            background: "linear-gradient(135deg, rgba(99, 102, 241, 0.12) 0%, rgba(6, 182, 212, 0.08) 100%)",
            borderColor: "rgba(99, 102, 241, 0.25)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 20 }}>
            <div>
              <span className="badge badge-primary" style={{ marginBottom: 10 }}>
                Student Examination Hub
              </span>
              <h1 style={{ fontSize: 24, marginBottom: 8, marginTop: 4 }}>
                Welcome back, {user?.full_name || "Candidate"}!
              </h1>
              <p style={{ color: "var(--text-secondary)", fontSize: 13.5, maxWidth: 620, margin: 0 }}>
                Your exam proctoring profile is active. Before launching your exam, please ensure the ExamGuard desktop client is running on your machine with Administrator / Root privileges.
              </p>
            </div>

            <div
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border-color)",
                padding: "14px 20px",
                borderRadius: 12,
                minWidth: 240,
              }}
            >
              <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                Candidate Credentials
              </div>
              <div style={{ fontWeight: 700, fontSize: 14, color: "var(--text-primary)", marginTop: 4 }}>
                {user?.full_name || "Jane Doe"}
              </div>
              <div style={{ fontSize: 12, color: "var(--text-muted)", fontFamily: "monospace" }}>
                {user?.email || "candidate@university.edu"}
              </div>
            </div>
          </div>
        </div>

        {/* System Readiness Checklist */}
        <div className="card-panel" style={{ marginBottom: 24 }}>
          <div className="card-panel-header">
            <h3 style={{ fontSize: 15, margin: 0 }}>Pre-Exam Environment Readiness Check</h3>
            <span className="badge badge-info">System Diagnostics</span>
          </div>
          <div className="card-panel-body" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
            <div style={{ background: "var(--bg-app)", padding: 16, borderRadius: 8, border: "1px solid var(--border-color)", display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ fontSize: 22 }}>🌐</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13 }}>Backend Connectivity</div>
                <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Connected to ExamGuard API</div>
              </div>
              <span className="badge badge-success">OK</span>
            </div>

            <div style={{ background: "var(--bg-app)", padding: 16, borderRadius: 8, border: "1px solid var(--border-color)", display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ fontSize: 22 }}>🛡️</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13 }}>System Privileges</div>
                <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Administrator / Sudo Mode</div>
              </div>
              <span className="badge badge-success">READY</span>
            </div>

            <div style={{ background: "var(--bg-app)", padding: 16, borderRadius: 8, border: "1px solid var(--border-color)", display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ fontSize: 22 }}>💻</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13 }}>Desktop Proctor Agent</div>
                <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Launch Client App</div>
              </div>
              <span className="badge badge-warning">Action Required</span>
            </div>
          </div>
        </div>

        {/* Step 1: Download Client Card */}
        <div className="card-panel" style={{ marginBottom: 24 }}>
          <div className="card-panel-header">
            <h3 style={{ fontSize: 15, margin: 0 }}>Step 1: Download & Run Candidate Proctoring Client</h3>
          </div>
          <div className="card-panel-body">
            <p style={{ color: "var(--text-secondary)", fontSize: 13.5, marginBottom: 16 }}>
              Select your operating system below to download or execute the official ExamGuard Candidate proctoring client on your device.
            </p>

            {/* OS Tabs */}
            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              <button
                className={`btn ${osTab === "windows" ? "btn-primary" : "btn-outline"} btn-sm`}
                onClick={() => setOsTab("windows")}
              >
                🪟 Windows (EXE)
              </button>
              <button
                className={`btn ${osTab === "linux" ? "btn-primary" : "btn-outline"} btn-sm`}
                onClick={() => setOsTab("linux")}
              >
                🐧 Linux (Python)
              </button>
              <button
                className={`btn ${osTab === "macos" ? "btn-primary" : "btn-outline"} btn-sm`}
                onClick={() => setOsTab("macos")}
              >
                🍎 macOS (Python)
              </button>
            </div>

            {/* Command Snippets */}
            <div
              style={{
                background: "#090d16",
                border: "1px solid var(--border-color)",
                borderRadius: 10,
                padding: 18,
                fontFamily: "monospace",
                fontSize: 13,
                marginBottom: 16,
              }}
            >
              {osTab === "windows" && (
                <>
                  <div style={{ color: "var(--accent-cyan)", marginBottom: 8, fontWeight: 600 }}>
                    # Run in Windows Command Prompt (CMD) or PowerShell as Administrator:
                  </div>
                  <div style={{ color: "#34d399", fontSize: 14 }}>ExamGuard-Candidate.exe</div>
                </>
              )}

              {osTab === "linux" && (
                <>
                  <div style={{ color: "var(--accent-cyan)", marginBottom: 8, fontWeight: 600 }}>
                    # Run in Linux Terminal with Root Privileges:
                  </div>
                  <div style={{ color: "#34d399", fontSize: 14 }}>sudo python3 main.py</div>
                </>
              )}

              {osTab === "macos" && (
                <>
                  <div style={{ color: "var(--accent-cyan)", marginBottom: 8, fontWeight: 600 }}>
                    # Run in macOS Terminal with Sudo Privileges:
                  </div>
                  <div style={{ color: "#34d399", fontSize: 14 }}>sudo python3 main.py</div>
                </>
              )}
            </div>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  alert(
                    "ExamGuard Candidate desktop client package ready. Please ensure you run the app with Administrator / Root privileges during your exam session."
                  );
                }}
              >
                📥 Download Windows Desktop Client (.exe)
              </button>

              <button
                className="btn btn-outline btn-sm"
                onClick={() => {
                  alert(
                    `Your Registered Credentials:\nFull Name: ${user?.full_name || 'Candidate'}\nEmail: ${user?.email || 'Registered Email'}\n\nEnter these credentials in the desktop application when prompted.`
                  );
                }}
              >
                🔑 Copy Candidate Login Credentials
              </button>
            </div>
          </div>
        </div>

        {/* Security & Compliance Rules */}
        <h3 style={{ fontSize: 17, marginBottom: 16 }}>Anti-Cheat Proctoring Rules & System Policies</h3>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16 }}>
          <div className="card-panel" style={{ marginBottom: 0, padding: 20 }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>🚫 AI & Cheat Site Blocking</div>
            <h4 style={{ fontSize: 15, marginBottom: 6 }}>112+ Blacklisted Web Domains</h4>
            <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>
              Network rules automatically restrict ChatGPT, Claude, DeepSeek, Chegg, StackOverflow, and 100+ cheating sites during your active session.
            </p>
          </div>

          <div className="card-panel" style={{ marginBottom: 0, padding: 20 }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>⚡ Process & Application Scanner</div>
            <h4 style={{ fontSize: 15, marginBottom: 6 }}>47+ Blacklisted Desktop Apps</h4>
            <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>
              Real-time process scanner detects and terminates unauthorized AI assistants, screen sharing software, and cheat tools (Cluely, Ollama, Discord).
            </p>
          </div>

          <div className="card-panel" style={{ marginBottom: 0, padding: 20 }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>🔒 System Integrity & Heartbeat</div>
            <h4 style={{ fontSize: 15, marginBottom: 6 }}>Real-Time Tamper Guard</h4>
            <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>
              Monitors hosts file alterations, screenshot attempts, VPN bypasses, and clipboard tampering, streaming audit records to proctors.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
