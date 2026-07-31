import { useState } from "react";
import { useToast } from "../../components/ui/Toast";

export default function Settings() {
  const { addToast } = useToast();
  const [config, setConfig] = useState({
    heartbeat_interval: 30,
    strict_hosts_protection: true,
    block_blacklisted_apps: true,
    vpn_detection: true,
    ai_sensitivity: "High",
    webhook_url: "https://api.examguard.io/webhooks/alerts",
  });

  const handleSave = (e) => {
    e.preventDefault();
    addToast("System security policies and configuration updated.", "success");
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h1>System Configuration & Policies</h1>
          <p>Proctoring rules, heartbeat intervals, AI detection thresholds, and integrations.</p>
        </div>
      </div>

      <form onSubmit={handleSave}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {/* Policy Settings */}
          <div className="card-panel">
            <div className="card-panel-header">
              <h3 style={{ fontSize: 15, margin: 0 }}>Proctoring Engine Policies</h3>
            </div>
            <div className="card-panel-body" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                  Heartbeat Frequency (Seconds)
                </label>
                <input
                  type="number"
                  value={config.heartbeat_interval}
                  onChange={(e) => setConfig({ ...config, heartbeat_interval: Number(e.target.value) })}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                  AI Detection Sensitivity Level
                </label>
                <select
                  value={config.ai_sensitivity}
                  onChange={(e) => setConfig({ ...config, ai_sensitivity: e.target.value })}
                >
                  <option value="Standard">Standard Protection</option>
                  <option value="High">High (Strict AI & Process Kills)</option>
                  <option value="Aggressive">Aggressive Lockdown</option>
                </select>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8 }}>
                <input
                  type="checkbox"
                  id="hosts_check"
                  checked={config.strict_hosts_protection}
                  onChange={(e) => setConfig({ ...config, strict_hosts_protection: e.target.checked })}
                  style={{ width: 18, height: 18 }}
                />
                <label htmlFor="hosts_check" style={{ fontSize: 13, fontWeight: 500 }}>
                  Enforce strict hosts file domain blocking (112+ websites)
                </label>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <input
                  type="checkbox"
                  id="proc_check"
                  checked={config.block_blacklisted_apps}
                  onChange={(e) => setConfig({ ...config, block_blacklisted_apps: e.target.checked })}
                  style={{ width: 18, height: 18 }}
                />
                <label htmlFor="proc_check" style={{ fontSize: 13, fontWeight: 500 }}>
                  Terminate blacklisted desktop apps automatically (47+ cheat apps)
                </label>
              </div>
            </div>
          </div>

          {/* Integrations Settings */}
          <div className="card-panel">
            <div className="card-panel-header">
              <h3 style={{ fontSize: 15, margin: 0 }}>Webhooks & Notifications</h3>
            </div>
            <div className="card-panel-body" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                  Incident Alert Webhook URL
                </label>
                <input
                  type="text"
                  value={config.webhook_url}
                  onChange={(e) => setConfig({ ...config, webhook_url: e.target.value })}
                />
                <span style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4, display: "block" }}>
                  Receives real-time JSON payloads on critical cheat attempts.
                </span>
              </div>

              <div style={{ marginTop: 12 }}>
                <button type="submit" className="btn btn-primary">
                  💾 Save Configuration
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
