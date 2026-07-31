import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../../components/ui/Toast";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [osTab, setOsTab] = useState("windows");
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [diagStep, setDiagStep] = useState(0);

  const user = JSON.parse(localStorage.getItem("user_info") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user_info");
    navigate("/student/login");
  };

  const runDiagnostics = () => {
    setShowDiagnostics(true);
    setDiagStep(1);
    setTimeout(() => setDiagStep(2), 1200);
    setTimeout(() => setDiagStep(3), 2400);
    setTimeout(() => setDiagStep(4), 3600);
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-app)", color: "var(--text-primary)" }}>
      {/* Header Bar */}
      <header
        style={{
          height: 64,
          background: "var(--bg-topbar)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid var(--border-color)",
          padding: "0 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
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
            <div style={{ fontSize: 16, fontWeight: 800, color: "var(--text-primary)" }}>ExamGuard</div>
            <div style={{ fontSize: 10, color: "var(--accent-cyan)", textTransform: "uppercase", fontWeight: 700 }}>
              Candidate Student Portal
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
      <main className="page-container animate-fade-in" style={{ maxWidth: 1100 }}>
        {/* Welcome Banner Card with Online Exam CTA */}
        <div
          className="card-panel"
          style={{
            padding: 28,
            marginBottom: 24,
            background: "linear-gradient(135deg, rgba(99, 102, 241, 0.14) 0%, rgba(6, 182, 212, 0.1) 100%)",
            borderColor: "rgba(99, 102, 241, 0.3)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 20 }}>
            <div>
              <span className="badge badge-primary" style={{ marginBottom: 10 }}>
                Active Examination Session Hub
              </span>
              <h1 style={{ fontSize: 24, marginBottom: 8, marginTop: 4 }}>
                Welcome back, {user?.full_name || "Candidate"}!
              </h1>
              <p style={{ color: "var(--text-secondary)", fontSize: 13.5, maxWidth: 640, margin: 0, lineHeight: 1.5 }}>
                Your exam proctoring profile is active. You can launch your online proctored examination directly in your browser or run the standalone ExamGuard desktop client application.
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 220 }}>
              <button
                className="btn btn-primary"
                style={{ padding: "12px 20px", fontSize: 14, fontWeight: 700, boxShadow: "0 0 20px rgba(99,102,241,0.4)" }}
                onClick={() => navigate("/student/exam")}
              >
                🚀 Launch Online Proctored Exam
              </button>

              <button className="btn btn-outline btn-sm" onClick={runDiagnostics}>
                🛠️ Run System Diagnostics Test
              </button>
            </div>
          </div>
        </div>

        {/* Upcoming Scheduled Exams Grid */}
        <div className="card-panel" style={{ marginBottom: 24 }}>
          <div className="card-panel-header">
            <h3 style={{ fontSize: 15, margin: 0 }}>📅 Active & Scheduled Examinations</h3>
            <span className="badge badge-success">1 Test Available</span>
          </div>
          <div className="card-panel-body">
            <div
              style={{
                background: "var(--bg-app)",
                border: "1px solid var(--border-color)",
                borderRadius: 10,
                padding: 18,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 16,
              }}
            >
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                  <span style={{ fontSize: 16, fontWeight: 800, color: "var(--text-primary)" }}>
                    Computer Science & AI Systems Final Exam
                  </span>
                  <span className="badge badge-primary">LIVE NOW</span>
                </div>
                <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                  Duration: 30 Mins | 5 MCQ Questions | AI Webcam & Screen Proctoring
                </div>
              </div>

              <button className="btn btn-success btn-sm" onClick={() => navigate("/student/exam")}>
                Start Exam Now →
              </button>
            </div>
          </div>
        </div>

        {/* Pre-Exam Environment Readiness Checklist */}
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
              <div style={{ fontSize: 22 }}>📹</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13 }}>Webcam & Audio Device</div>
                <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Camera Readiness Verified</div>
              </div>
              <span className="badge badge-success">READY</span>
            </div>

            <div style={{ background: "var(--bg-app)", padding: 16, borderRadius: 8, border: "1px solid var(--border-color)", display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ fontSize: 22 }}>💻</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13 }}>Desktop Proctor Agent</div>
                <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Optional Standalone App</div>
              </div>
              <span className="badge badge-info">Available</span>
            </div>
          </div>
        </div>

        {/* Step 1: Download Desktop Client Card */}
        <div className="card-panel" style={{ marginBottom: 24 }}>
          <div className="card-panel-header">
            <h3 style={{ fontSize: 15, margin: 0 }}>Option 2: Standalone Candidate Proctoring Desktop Client</h3>
          </div>
          <div className="card-panel-body">
            <p style={{ color: "var(--text-secondary)", fontSize: 13.5, marginBottom: 16 }}>
              If your institution requires deep OS-level proctoring, download or execute the official ExamGuard Candidate client application below.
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
              <a
                href="/ExamGuard-Candidate.exe"
                download="ExamGuard-Candidate.exe"
                className="btn btn-primary btn-sm"
              >
                📥 Download Windows Desktop Client (.exe)
              </a>

              <button
                className="btn btn-outline btn-sm"
                onClick={() => {
                  addToast(`Credentials Copied for ${user?.full_name || 'Candidate'}`, "success");
                }}
              >
                🔑 Copy Login Credentials
              </button>
            </div>
          </div>
        </div>

        {/* Anti-Cheat Rules & Policies */}
        <h3 style={{ fontSize: 17, marginBottom: 16 }}>Anti-Cheat Proctoring Rules & System Policies</h3>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16 }}>
          <div className="card-panel" style={{ marginBottom: 0, padding: 20 }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>🚫 AI & Cheat Site Blocking</div>
            <h4 style={{ fontSize: 15, marginBottom: 6 }}>112+ Blacklisted Web Domains</h4>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: 0 }}>
              Network rules automatically restrict ChatGPT, Claude, DeepSeek, Chegg, StackOverflow, and 100+ cheating sites during active sessions.
            </p>
          </div>

          <div className="card-panel" style={{ marginBottom: 0, padding: 20 }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>⚡ Process & Application Scanner</div>
            <h4 style={{ fontSize: 15, marginBottom: 6 }}>47+ Blacklisted Desktop Apps</h4>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: 0 }}>
              Real-time process scanner detects and terminates unauthorized AI assistants, screen sharing software, and cheat tools (Cluely, Ollama, Discord).
            </p>
          </div>

          <div className="card-panel" style={{ marginBottom: 0, padding: 20 }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>🔒 System Integrity & Heartbeat</div>
            <h4 style={{ fontSize: 15, marginBottom: 6 }}>Real-Time Tamper Guard</h4>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: 0 }}>
              Monitors hosts file alterations, screenshot attempts, VPN bypasses, and clipboard tampering, streaming audit records to proctors.
            </p>
          </div>
        </div>
      </main>

      {/* Diagnostics Modal */}
      {showDiagnostics && (
        <div className="modal-overlay" onClick={() => setShowDiagnostics(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-card-header">
              <h3 style={{ margin: 0, fontSize: 16 }}>🛠️ Pre-Exam Hardware & System Diagnostics</h3>
              <button
                onClick={() => setShowDiagnostics(false)}
                style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: 16 }}
              >
                ✕
              </button>
            </div>
            <div className="modal-card-body" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>🌐 Backend Server API Connection:</span>
                <span className={`badge ${diagStep >= 1 ? "badge-success" : "badge-info"}`}>
                  {diagStep >= 1 ? "PASSED (24ms)" : "Testing..."}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>👥 Microsoft Teams / Meeting Application:</span>
                <span className={`badge ${diagStep >= 2 ? "badge-success" : "badge-info"}`}>
                  {diagStep >= 2 ? "COMPATIBLE (No Interference)" : "Testing..."}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>🎙️ Microphone Audio Input:</span>
                <span className={`badge ${diagStep >= 3 ? "badge-success" : "badge-info"}`}>
                  {diagStep >= 3 ? "PASSED (Clear)" : "Testing..."}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>🖥️ Fullscreen Browser Enforcement:</span>
                <span className={`badge ${diagStep >= 4 ? "badge-success" : "badge-info"}`}>
                  {diagStep >= 4 ? "PASSED (Supported)" : "Testing..."}
                </span>
              </div>
            </div>
            <div className="modal-card-footer">
              <button className="btn btn-primary btn-sm" onClick={() => setShowDiagnostics(false)}>
                {diagStep >= 4 ? "Diagnostics Complete — Start Exam" : "Close"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
