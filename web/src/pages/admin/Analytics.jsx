import { useToast } from "../../components/ui/Toast";

export default function Analytics() {
  const { addToast } = useToast();

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h1>Reports & Analytics</h1>
          <p>Exam integrity metrics, cheat violation trends, and automated PDF/CSV reports.</p>
        </div>

        <div className="page-header-actions">
          <button
            className="btn btn-primary btn-sm"
            onClick={() => addToast("Generating PDF Executive Analytics Report...", "success")}
          >
            📊 Download Full Report PDF
          </button>
        </div>
      </div>

      {/* Analytics Metric Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 24 }}>
        <div className="card-panel" style={{ padding: 20, marginBottom: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
            Overall Integrity Score
          </div>
          <div style={{ fontSize: 32, fontWeight: 800, color: "var(--accent-emerald)", marginTop: 6 }}>
            98.4%
          </div>
          <div style={{ fontSize: 12, color: "var(--accent-emerald)", marginTop: 4 }}>
            ↑ 2.1% improvement from last week
          </div>
        </div>

        <div className="card-panel" style={{ padding: 20, marginBottom: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
            Average Exam Duration
          </div>
          <div style={{ fontSize: 32, fontWeight: 800, color: "var(--accent-cyan)", marginTop: 6 }}>
            54m 12s
          </div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
            Across 120 completed sessions
          </div>
        </div>

        <div className="card-panel" style={{ padding: 20, marginBottom: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
            Cheat Attempt Resolution Rate
          </div>
          <div style={{ fontSize: 32, fontWeight: 800, color: "var(--accent-primary)", marginTop: 6 }}>
            100%
          </div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
            Automated process termination
          </div>
        </div>

        <div className="card-panel" style={{ padding: 20, marginBottom: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
            Total Blacklisted App Kills
          </div>
          <div style={{ fontSize: 32, fontWeight: 800, color: "var(--accent-rose)", marginTop: 6 }}>
            142
          </div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
            Cluely, Ollama, LockedIn AI, etc.
          </div>
        </div>
      </div>

      {/* Visual Charts & Trend Breakdown */}
      <div className="card-panel">
        <div className="card-panel-header">
          <h3 style={{ fontSize: 15, margin: 0 }}>Proctor Violation Breakdown by Category</h3>
          <span className="badge badge-info">Last 30 Days</span>
        </div>
        <div className="card-panel-body">
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                <span>Restricted AI & Cheating Website Access (ChatGPT, Claude, Chegg)</span>
                <span style={{ fontWeight: 600 }}>64%</span>
              </div>
              <div style={{ height: 10, background: "var(--bg-app)", borderRadius: 5, overflow: "hidden" }}>
                <div style={{ width: "64%", height: "100%", background: "var(--accent-rose)" }}></div>
              </div>
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                <span>Forbidden Desktop Process Executions (Ollama, Cluely)</span>
                <span style={{ fontWeight: 600 }}>22%</span>
              </div>
              <div style={{ height: 10, background: "var(--bg-app)", borderRadius: 5, overflow: "hidden" }}>
                <div style={{ width: "22%", height: "100%", background: "var(--accent-amber)" }}></div>
              </div>
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                <span>VPN & Proxy Bypass Attempts</span>
                <span style={{ fontWeight: 600 }}>10%</span>
              </div>
              <div style={{ height: 10, background: "var(--bg-app)", borderRadius: 5, overflow: "hidden" }}>
                <div style={{ width: "10%", height: "100%", background: "var(--accent-cyan)" }}></div>
              </div>
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                <span>Hosts File Alterations & Clipboard Tampering</span>
                <span style={{ fontWeight: 600 }}>4%</span>
              </div>
              <div style={{ height: 10, background: "var(--bg-app)", borderRadius: 5, overflow: "hidden" }}>
                <div style={{ width: "4%", height: "100%", background: "var(--accent-purple)" }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
