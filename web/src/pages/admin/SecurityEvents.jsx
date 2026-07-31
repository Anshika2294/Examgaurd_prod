import { useEffect, useState } from "react";
import DataTable from "../../components/ui/DataTable";
import { getAdminEvents, exportEventsCSV } from "../../api/auth";
import { useToast } from "../../components/ui/Toast";

export default function SecurityEvents() {
  const { addToast } = useToast();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("all");

  useEffect(() => {
    const token = localStorage.getItem("token");
    getAdminEvents(token)
      .then((data) => setEvents(data.events || []))
      .catch(() => addToast("Failed to fetch security events.", "error"))
      .finally(() => setLoading(false));
  }, []);

  const filteredEvents = events.filter((e) => {
    const type = e.event_type.toLowerCase();
    if (category === "process") return type.includes("kill") || type.includes("proc");
    if (category === "hosts") return type.includes("hosts") || type.includes("tamper");
    if (category === "network") return type.includes("vpn") || type.includes("proxy");
    if (category === "media") return type.includes("screen") || type.includes("clip");
    return true;
  });

  const getSeverityBadge = (type) => {
    const t = type.toLowerCase();
    if (t.includes("kill") || t.includes("tamper") || t.includes("hosts")) {
      return <span className="badge badge-danger">CRITICAL CHEAT BLOCK</span>;
    }
    if (t.includes("vpn") || t.includes("screen") || t.includes("clip")) {
      return <span className="badge badge-warning">SECURITY ALERT</span>;
    }
    return <span className="badge badge-info">{type.replaceAll("_", " ")}</span>;
  };

  const columns = [
    {
      header: "Timestamp",
      key: "timestamp",
      render: (row) => (
        <span style={{ fontFamily: "monospace", fontSize: 12, color: "var(--text-muted)" }}>
          {new Date(row.timestamp).toLocaleString()}
        </span>
      ),
    },
    {
      header: "Candidate Name",
      key: "candidate_name",
      render: (row) => (
        <div style={{ fontWeight: 600 }}>{row.candidate_name || "Unknown Candidate"}</div>
      ),
    },
    {
      header: "Event Severity",
      key: "event_type",
      render: (row) => getSeverityBadge(row.event_type),
    },
    {
      header: "Detection Details",
      key: "detail",
      render: (row) => (
        <span style={{ fontFamily: "monospace", fontSize: 12.5, color: "var(--text-primary)" }}>
          {row.detail || "No additional parameters logged."}
        </span>
      ),
    },
    {
      header: "Actions",
      key: "actions",
      sortable: false,
      render: (row) => (
        <button
          className="btn btn-outline btn-sm"
          onClick={() => addToast(`Opening trace log for event: ${row.id}`, "info")}
        >
          View Log Trace
        </button>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h1>Security Events & Anti-Cheat Audit</h1>
          <p>Real-time audit log of AI detections, process terminations, VPNs, and tampering attempts.</p>
        </div>

        <div className="page-header-actions">
          <button
            className="btn btn-outline btn-sm"
            onClick={() => {
              exportEventsCSV(localStorage.getItem("token"));
              addToast("Exporting Security Logs CSV...", "info");
            }}
          >
            📥 Export Security CSV
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        <button
          className={`btn ${category === "all" ? "btn-primary" : "btn-outline"} btn-sm`}
          onClick={() => setCategory("all")}
        >
          All Security Events ({events.length})
        </button>
        <button
          className={`btn ${category === "process" ? "btn-primary" : "btn-outline"} btn-sm`}
          onClick={() => setCategory("process")}
        >
          ⚡ Process Kills
        </button>
        <button
          className={`btn ${category === "hosts" ? "btn-primary" : "btn-outline"} btn-sm`}
          onClick={() => setCategory("hosts")}
        >
          🛡️ Hosts Tampering
        </button>
        <button
          className={`btn ${category === "network" ? "btn-primary" : "btn-outline"} btn-sm`}
          onClick={() => setCategory("network")}
        >
          🌐 VPN / Proxy Checks
        </button>
        <button
          className={`btn ${category === "media" ? "btn-primary" : "btn-outline"} btn-sm`}
          onClick={() => setCategory("media")}
        >
          📸 Screenshots & Clipboard
        </button>
      </div>

      <DataTable
        columns={columns}
        data={filteredEvents}
        searchKey="candidate_name"
        isLoading={loading}
        emptyMessage="No security events recorded in this category."
      />
    </div>
  );
}
