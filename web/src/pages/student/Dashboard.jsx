import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../../components/ui/Toast";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [osTab, setOsTab] = useState("windows");
  const [activeStep, setActiveStep] = useState(1);
  const [statusLogs, setStatusLogs] = useState([
    { id: 1, text: "System Boot & App Started", status: "completed", time: "Just now" },
    { id: 2, text: "Security Components Installed", status: "completed", time: "Just now" },
    { id: 3, text: "Anti-Cheat Monitoring Active", status: "completed", time: "Active" },
    { id: 4, text: "Security Scanning in Progress", status: "running", time: "In Progress" },
    { id: 5, text: "MS Teams Meeting Security Check", status: "pending", time: "Scheduled" },
    { id: 6, text: "Report Generated & Certified", status: "pending", time: "Pending" },
  ]);

  const getUserInfo = () => {
    try {
      const item = localStorage.getItem("user_info");
      return item && item !== "undefined" ? JSON.parse(item) : {};
    } catch {
      return {};
    }
  };

  const user = getUserInfo();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user_info");
    navigate("/student/login");
  };

  // Simulate scanning progress
  const runSecurityScan = () => {
    addToast("Initiating comprehensive System Security Scan...", "info");
    setStatusLogs((prev) =>
      prev.map((log) => (log.id === 4 ? { ...log, status: "completed", time: "Passed" } : log))
    );

    setTimeout(() => {
      setStatusLogs((prev) =>
        prev.map((log) => (log.id === 5 ? { ...log, status: "completed", time: "Passed" } : log))
      );
    }, 1500);

    setTimeout(() => {
      setStatusLogs((prev) =>
        prev.map((log) => (log.id === 6 ? { ...log, status: "completed", time: "Generated" } : log))
      );
      addToast("System Scan Complete! Exam Integrity Report generated.", "success");
    }, 3000);
  };

  const handlePrintReport = () => {
    window.print();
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
              width: 36,
              height: 36,
              borderRadius: 10,
              background: "linear-gradient(135deg, #06b6d4 0%, #10b981 100%)",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: 18,
              boxShadow: "0 0 15px rgba(6, 182, 212, 0.4)",
            }}
          >
            🛡️
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, color: "var(--text-primary)" }}>ExamGuard</div>
            <div style={{ fontSize: 10, color: "var(--accent-cyan)", textTransform: "uppercase", fontWeight: 700 }}>
              Candidate Examination Hub
            </div>
          </div>
        </div>

        <div className="topbar-right">
          <div className="badge badge-success" style={{ padding: "5px 14px" }}>
            <span className="pulse-dot"></span> System Guard Active
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, marginLeft: 12 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: 14,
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

      {/* Main Container */}
      <main className="page-container animate-fade-in" style={{ maxWidth: 1200, padding: 28 }}>
        {/* Welcome Hero Banner */}
        <div
          className="card-panel"
          style={{
            padding: 32,
            marginBottom: 28,
            background: "linear-gradient(135deg, rgba(99, 102, 241, 0.16) 0%, rgba(6, 182, 212, 0.12) 100%)",
            borderColor: "rgba(99, 102, 241, 0.35)",
            boxShadow: "var(--shadow-main)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 24 }}>
            <div>
              <span className="badge badge-primary" style={{ marginBottom: 12 }}>
                Candidate Workstation v2.0
              </span>
              <h1 style={{ fontSize: 26, marginBottom: 8, marginTop: 4, fontWeight: 800 }}>
                Welcome back, {user?.full_name || "Candidate"}!
              </h1>
              <p style={{ color: "var(--text-secondary)", fontSize: 14, maxWidth: 660, margin: 0, lineHeight: 1.6 }}>
                Your exam proctoring workstation is fully initialized. Launch your proctored online exam, run security diagnostics, or download multi-platform desktop client packages below.
              </p>
            </div>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <button
                className="btn btn-primary"
                style={{ padding: "12px 24px", fontSize: 14, fontWeight: 700, boxShadow: "0 0 20px rgba(99,102,241,0.4)" }}
                onClick={() => navigate("/student/exam")}
              >
                🚀 Launch Online Exam
              </button>

              <button className="btn btn-outline" style={{ padding: "12px 20px" }} onClick={runSecurityScan}>
                ⚡ Run Security Scan
              </button>
            </div>
          </div>
        </div>

        {/* Live System Activity Ticker & Status Pipeline */}
        <div className="card-panel" style={{ marginBottom: 28 }}>
          <div className="card-panel-header">
            <h3 style={{ fontSize: 15, margin: 0 }}>📊 Live System Activity & Proctoring Status Ticker</h3>
            <span className="badge badge-info">Real-Time Security Pipeline</span>
          </div>
          <div className="card-panel-body">
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
              {statusLogs.map((log) => (
                <div
                  key={log.id}
                  style={{
                    background: "var(--bg-app)",
                    border: `1px solid ${
                      log.status === "completed"
                        ? "rgba(16, 185, 129, 0.3)"
                        : log.status === "running"
                        ? "rgba(6, 182, 212, 0.3)"
                        : "var(--border-color)"
                    }`,
                    borderRadius: 10,
                    padding: 14,
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <div style={{ fontSize: 18 }}>
                    {log.status === "completed" ? "✅" : log.status === "running" ? "🔄" : "⏳"}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 13, color: "var(--text-primary)" }}>{log.text}</div>
                    <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>Status: {log.time}</div>
                  </div>
                  <span
                    className={`badge ${
                      log.status === "completed" ? "badge-success" : log.status === "running" ? "badge-info" : "badge-outline"
                    }`}
                    style={{ fontSize: 10 }}
                  >
                    {log.status.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Multi-Platform Downloads Section */}
        <div className="card-panel" style={{ marginBottom: 28 }}>
          <div className="card-panel-header">
            <h3 style={{ fontSize: 15, margin: 0 }}>💻 Download Proctoring Client Applications</h3>
            <span className="badge badge-primary">Windows • macOS • Linux</span>
          </div>
          <div className="card-panel-body">
            <p style={{ color: "var(--text-secondary)", fontSize: 13.5, marginBottom: 18 }}>
              Select your desktop operating system to download official ExamGuard client installers and standalone packages.
            </p>

            {/* OS Selection Tabs */}
            <div style={{ display: "flex", gap: 10, marginBottom: 18 }}>
              <button
                className={`btn ${osTab === "windows" ? "btn-primary" : "btn-outline"} btn-sm`}
                onClick={() => setOsTab("windows")}
              >
                🪟 Windows (.exe)
              </button>
              <button
                className={`btn ${osTab === "macos" ? "btn-primary" : "btn-outline"} btn-sm`}
                onClick={() => setOsTab("macos")}
              >
                🍎 macOS Client
              </button>
              <button
                className={`btn ${osTab === "linux" ? "btn-primary" : "btn-outline"} btn-sm`}
                onClick={() => setOsTab("linux")}
              >
                🐧 Linux Package
              </button>
            </div>

            {/* Command Snippet & Download Trigger Box */}
            <div
              style={{
                background: "#090d16",
                border: "1px solid var(--border-color)",
                borderRadius: 12,
                padding: 20,
                fontFamily: "monospace",
                fontSize: 13,
                marginBottom: 20,
              }}
            >
              {osTab === "windows" && (
                <>
                  <div style={{ color: "var(--accent-cyan)", marginBottom: 8, fontWeight: 600 }}>
                    # Run in Windows Command Prompt (CMD) or PowerShell as Administrator:
                  </div>
                  <div style={{ color: "#34d399", fontSize: 14 }}>ExamGuard-Candidate.exe</div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 8 }}>
                    Compatible with Windows 10 & Windows 11 (64-bit). Single executable binary package.
                  </div>
                </>
              )}

              {osTab === "macos" && (
                <>
                  <div style={{ color: "var(--accent-cyan)", marginBottom: 8, fontWeight: 600 }}>
                    # Run in macOS Terminal with Administrator Privileges:
                  </div>
                  <div style={{ color: "#34d399", fontSize: 14 }}>sudo python3 main.py</div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 8 }}>
                    Supports Apple Silicon (M1/M2/M3) and Intel Macs. Requires Python 3.9+.
                  </div>
                </>
              )}

              {osTab === "linux" && (
                <>
                  <div style={{ color: "var(--accent-cyan)", marginBottom: 8, fontWeight: 600 }}>
                    # Run in Linux Terminal with Root Privileges:
                  </div>
                  <div style={{ color: "#34d399", fontSize: 14 }}>sudo python3 main.py</div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 8 }}>
                    Compatible with Ubuntu, Debian, Fedora, Arch Linux. Requires python3-psutil & python3-requests.
                  </div>
                </>
              )}
            </div>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <a
                href="/ExamGuard-Candidate.exe"
                download="ExamGuard-Candidate.exe"
                className="btn btn-primary btn-sm"
              >
                📥 Download Windows Client (.exe)
              </a>

              <a
                href="/ExamGuard-Candidate.py"
                download="ExamGuard-Candidate.py"
                className="btn btn-outline btn-sm"
              >
                📥 Download Python Source Package (.py)
              </a>

              <button className="btn btn-outline btn-sm" onClick={handlePrintReport}>
                🖨️ Print Exam Integrity Report
              </button>
            </div>
          </div>
        </div>

        {/* Getting Started & Candidate Onboarding Guide */}
        <div className="card-panel" style={{ marginBottom: 28 }}>
          <div className="card-panel-header">
            <h3 style={{ fontSize: 15, margin: 0 }}>🚀 Getting Started Guide & Candidate Instructions</h3>
          </div>
          <div className="card-panel-body">
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
              <div
                style={{
                  background: "var(--bg-app)",
                  border: "1px solid var(--border-color)",
                  borderRadius: 10,
                  padding: 18,
                }}
              >
                <div style={{ fontSize: 20, marginBottom: 8 }}>1️⃣ Step 1: Install App</div>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>Download & Extract</div>
                <div style={{ fontSize: 12.5, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                  Download the official ExamGuard candidate app package above for your operating system.
                </div>
              </div>

              <div
                style={{
                  background: "var(--bg-app)",
                  border: "1px solid var(--border-color)",
                  borderRadius: 10,
                  padding: 18,
                }}
              >
                <div style={{ fontSize: 20, marginBottom: 8 }}>2️⃣ Step 2: Join Meeting</div>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>Connect to MS Teams</div>
                <div style={{ fontSize: 12.5, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                  Join your official examination video call on Microsoft Teams or Zoom with your webcam ON.
                </div>
              </div>

              <div
                style={{
                  background: "var(--bg-app)",
                  border: "1px solid var(--border-color)",
                  borderRadius: 10,
                  padding: 18,
                }}
              >
                <div style={{ fontSize: 20, marginBottom: 8 }}>3️⃣ Step 3: Start Guard</div>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>Launch Monitoring</div>
                <div style={{ fontSize: 12.5, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                  Run `ExamGuard-Candidate.exe` as Administrator or click 'Launch Online Exam' to start proctoring.
                </div>
              </div>

              <div
                style={{
                  background: "var(--bg-app)",
                  border: "1px solid var(--border-color)",
                  borderRadius: 10,
                  padding: 18,
                }}
              >
                <div style={{ fontSize: 20, marginBottom: 8 }}>4️⃣ Step 4: Get Report</div>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>Integrity Certification</div>
                <div style={{ fontSize: 12.5, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                  Upon exam submission, click 'Print Exam Integrity Report' to save your official proctor audit certificate.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* System Requirements & Basic Troubleshooting FAQ */}
        <div className="card-panel" style={{ marginBottom: 0 }}>
          <div className="card-panel-header">
            <h3 style={{ fontSize: 15, margin: 0 }}>❓ System Requirements & Troubleshooting FAQ</h3>
          </div>
          <div className="card-panel-body" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ background: "var(--bg-app)", padding: 14, borderRadius: 8, border: "1px solid var(--border-color)" }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: "var(--accent-cyan)", marginBottom: 4 }}>
                Q: Windows Defender or Antivirus blocks ExamGuard-Candidate.exe?
              </div>
              <div style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                A: Right-click `ExamGuard-Candidate.exe`, select **Run as Administrator**, and click *More Info → Run Anyway*. The app performs process scanning which requires administrative privileges.
              </div>
            </div>

            <div style={{ background: "var(--bg-app)", padding: 14, borderRadius: 8, border: "1px solid var(--border-color)" }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: "var(--accent-cyan)", marginBottom: 4 }}>
                Q: Does ExamGuard interfere with Microsoft Teams or Zoom webcam/mic?
              </div>
              <div style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                A: No! ExamGuard does not lock or hook into camera/microphone hardware, allowing MS Teams to stream your video call seamlessly while ExamGuard monitors background cheat processes and web domains.
              </div>
            </div>

            <div style={{ background: "var(--bg-app)", padding: 14, borderRadius: 8, border: "1px solid var(--border-color)" }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: "var(--accent-cyan)", marginBottom: 4 }}>
                Q: What are the minimum system requirements?
              </div>
              <div style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                A: Windows 10/11, macOS 11+, or Linux Ubuntu 20.04+. 2GB RAM, Active Internet connection, and Administrator / Root access.
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
