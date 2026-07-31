import { useState } from "react";
import { useToast } from "../../components/ui/Toast";

export default function SystemLogs() {
  const { addToast } = useToast();
  const [logType, setLogType] = useState("all");

  const mockLogs = [
    { timestamp: new Date().toISOString(), level: "INFO", source: "uvicorn.access", message: "GET /health 200 OK - 0.42ms" },
    { timestamp: new Date(Date.now() - 60000).toISOString(), level: "INFO", source: "app.main", message: "Database connection pool established successfully." },
    { timestamp: new Date(Date.now() - 120000).toISOString(), level: "WARN", source: "app.routes.session", message: "Candidate heartbeat delayed > 60s for session 8a2f-129a." },
    { timestamp: new Date(Date.now() - 300000).toISOString(), level: "INFO", source: "app.routes.auth", message: "Admin authenticated: anshika.shukla2294@gmail.com" },
    { timestamp: new Date(Date.now() - 600000).toISOString(), level: "ERROR", source: "app.service.event_service", message: "Process kill signal emitted for pid=4812 (ollama.exe)." },
  ];

  const filteredLogs = mockLogs.filter((log) => {
    if (logType === "error") return log.level === "ERROR" || log.level === "WARN";
    if (logType === "info") return log.level === "INFO";
    return true;
  });

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h1>System & Audit Logs</h1>
          <p>Application server output, HTTP telemetry, and backend system logs.</p>
        </div>

        <div className="page-header-actions">
          <button
            className="btn btn-outline btn-sm"
            onClick={() => addToast("System logs refreshed.", "success")}
          >
            🔄 Refresh Logs
          </button>
        </div>
      </div>

      {/* Log Level Filter */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button
          className={`btn ${logType === "all" ? "btn-primary" : "btn-outline"} btn-sm`}
          onClick={() => setLogType("all")}
        >
          All System Logs
        </button>
        <button
          className={`btn ${logType === "info" ? "btn-primary" : "btn-outline"} btn-sm`}
          onClick={() => setLogType("info")}
        >
          INFO Logs
        </button>
        <button
          className={`btn ${logType === "error" ? "btn-primary" : "btn-outline"} btn-sm`}
          onClick={() => setLogType("error")}
        >
          ERROR & WARN Logs
        </button>
      </div>

      <div className="card-panel">
        <div className="card-panel-header">
          <h3 style={{ fontSize: 14, margin: 0, fontFamily: "monospace" }}>backend.log - Real-time Tail</h3>
        </div>
        <div
          className="card-panel-body"
          style={{
            background: "#090d16",
            color: "#f8fafc",
            fontFamily: "monospace",
            fontSize: 12.5,
            lineHeight: 1.8,
            padding: 16,
            maxHeight: 500,
            overflowY: "auto",
          }}
        >
          {filteredLogs.map((log, idx) => (
            <div key={idx} style={{ display: "flex", gap: 12 }}>
              <span style={{ color: "var(--text-muted)", whiteSpace: "nowrap" }}>
                [{new Date(log.timestamp).toLocaleTimeString()}]
              </span>
              <span
                style={{
                  color:
                    log.level === "ERROR"
                      ? "#f87171"
                      : log.level === "WARN"
                      ? "#fbbf24"
                      : "#34d399",
                  fontWeight: 700,
                  width: 50,
                }}
              >
                [{log.level}]
              </span>
              <span style={{ color: "#38bdf8", width: 140 }}>[{log.source}]</span>
              <span style={{ flex: 1 }}>{log.message}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
