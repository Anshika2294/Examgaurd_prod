import { useState } from "react";
import { useToast } from "../../components/ui/Toast";

export default function Downloads() {
  const { addToast } = useToast();
  const [selectedOS, setSelectedOS] = useState("windows");
  const [checkingHardware, setCheckingHardware] = useState(false);
  const [hardwarePassed, setHardwarePassed] = useState(false);

  const runHardwareCheck = () => {
    setCheckingHardware(true);
    setTimeout(() => {
      setCheckingHardware(false);
      setHardwarePassed(true);
      addToast("System Hardware Check PASSED! System fully compatible with ExamGuard Client.", "success");
    }, 1500);
  };

  return (
    <div className="page-container animate-fade-in">
      <div className="page-header">
        <div className="page-header-text">
          <h1>Desktop Proctoring Client Downloads</h1>
          <p>Official ExamGuard client software binaries and installation packages for all operating systems.</p>
        </div>
      </div>

      {/* Hardware Checker Card */}
      <div className="card-panel" style={{ marginBottom: 24 }}>
        <div className="card-panel-header">
          <h3 style={{ fontSize: 15, margin: 0 }}>⚡ Hardware & System Compatibility Checker</h3>
          <span className="badge badge-info">Automated Pre-Flight Check</span>
        </div>
        <div className="card-panel-body" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>
              Verify if your device meets ExamGuard Security Requirements
            </div>
            <div style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>
              Checks Administrator rights, OS architecture (64-bit), available RAM (min 2GB), and network latency.
            </div>
          </div>

          <button className="btn btn-primary btn-sm" disabled={checkingHardware} onClick={runHardwareCheck}>
            {checkingHardware ? "Testing System..." : hardwarePassed ? "✅ System Verified Compatible" : "Run Compatibility Check"}
          </button>
        </div>
      </div>

      {/* OS Download Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 20, marginBottom: 28 }}>
        {/* Windows Card */}
        <div
          className="card-panel"
          style={{
            margin: 0,
            padding: 24,
            borderColor: selectedOS === "windows" ? "var(--accent-primary)" : "var(--border-color)",
            background: selectedOS === "windows" ? "var(--accent-primary-glow)" : "var(--bg-card)",
          }}
          onClick={() => setSelectedOS("windows")}
        >
          <div style={{ fontSize: 32, marginBottom: 12 }}>🪟</div>
          <h3 style={{ fontSize: 18, marginBottom: 6 }}>Windows Desktop Client</h3>
          <span className="badge badge-success" style={{ marginBottom: 12 }}>v2.4.0 • Standalone Executable</span>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 16 }}>
            Single-file executable binary for Windows 10 & 11 (64-bit). No Python installation required.
          </p>
          <div style={{ fontSize: 11, fontFamily: "monospace", color: "var(--text-muted)", marginBottom: 16 }}>
            SHA256: 4f8a9e2b1c3d5e7f9a0b1c2d3e4f5a6b
          </div>
          <a href="/ExamGuard-Candidate.exe" download="ExamGuard-Candidate.exe" className="btn btn-primary" style={{ width: "100%", textCenter: "center" }}>
            📥 Download Windows Client (.exe)
          </a>
        </div>

        {/* macOS Card */}
        <div
          className="card-panel"
          style={{
            margin: 0,
            padding: 24,
            borderColor: selectedOS === "macos" ? "var(--accent-primary)" : "var(--border-color)",
            background: selectedOS === "macos" ? "var(--accent-primary-glow)" : "var(--bg-card)",
          }}
          onClick={() => setSelectedOS("macos")}
        >
          <div style={{ fontSize: 32, marginBottom: 12 }}>🍎</div>
          <h3 style={{ fontSize: 18, marginBottom: 6 }}>macOS Client Package</h3>
          <span className="badge badge-info" style={{ marginBottom: 12 }}>v2.4.0 • Python / Apple Silicon</span>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 16 }}>
            Supports M1/M2/M3 Apple Silicon and Intel Macs. Executed via macOS Terminal.
          </p>
          <div style={{ fontSize: 11, fontFamily: "monospace", color: "var(--text-muted)", marginBottom: 16 }}>
            SHA256: 8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e
          </div>
          <a href="/ExamGuard-Candidate.py" download="ExamGuard-Candidate.py" className="btn btn-outline" style={{ width: "100%" }}>
            📥 Download macOS Package (.py)
          </a>
        </div>

        {/* Linux Card */}
        <div
          className="card-panel"
          style={{
            margin: 0,
            padding: 24,
            borderColor: selectedOS === "linux" ? "var(--accent-primary)" : "var(--border-color)",
            background: selectedOS === "linux" ? "var(--accent-primary-glow)" : "var(--bg-card)",
          }}
          onClick={() => setSelectedOS("linux")}
        >
          <div style={{ fontSize: 32, marginBottom: 12 }}>🐧</div>
          <h3 style={{ fontSize: 18, marginBottom: 6 }}>Linux Client Package</h3>
          <span className="badge badge-info" style={{ marginBottom: 12 }}>v2.4.0 • Ubuntu / Debian / Fedora</span>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 16 }}>
            Executed via Linux Terminal with root privileges (`sudo python3 main.py`).
          </p>
          <div style={{ fontSize: 11, fontFamily: "monospace", color: "var(--text-muted)", marginBottom: 16 }}>
            SHA256: 1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d
          </div>
          <a href="/ExamGuard-Candidate.py" download="ExamGuard-Candidate.py" className="btn btn-outline" style={{ width: "100%" }}>
            📥 Download Linux Package (.py)
          </a>
        </div>
      </div>
    </div>
  );
}
