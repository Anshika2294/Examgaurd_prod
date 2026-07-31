import { useState } from "react";
import { useToast } from "../../components/ui/Toast";

export default function HelpSupport() {
  const { addToast } = useToast();
  const [ticket, setTicket] = useState({ subject: "", description: "", priority: "normal" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmitTicket = (e) => {
    e.preventDefault();
    setSubmitted(true);
    addToast("Support ticket submitted to ExamGuard Proctors. Ticket ID: #TCK-9921", "success");
    setTicket({ subject: "", description: "", priority: "normal" });
  };

  return (
    <div className="page-container animate-fade-in" style={{ maxWidth: 1100 }}>
      <div className="page-header">
        <div className="page-header-text">
          <h1>Help Desk, Onboarding & Technical Support</h1>
          <p>Troubleshooting guides, MS Teams integration FAQ, and live candidate support ticket submission.</p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 400px", gap: 24 }}>
        {/* Left Troubleshooting Accordion Guide */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="card-panel" style={{ margin: 0, padding: 20 }}>
            <h3 style={{ fontSize: 16, marginBottom: 14 }}>👥 Microsoft Teams / Zoom Video Call Setup</h3>
            <div style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6 }}>
              Join your examination video call on Microsoft Teams or Zoom with your webcam turned ON. ExamGuard runs alongside your video meeting without hooking into your camera/microphone hardware.
            </div>
          </div>

          <div className="card-panel" style={{ margin: 0, padding: 20 }}>
            <h3 style={{ fontSize: 16, marginBottom: 14 }}>🛡️ Windows Defender & Antivirus Exclusion</h3>
            <div style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6 }}>
              If Windows SmartScreen blocks `ExamGuard-Candidate.exe`, click <strong>More Info → Run Anyway</strong>. Right-click the `.exe` file and select <strong>Run as Administrator</strong> to allow process scanner capabilities.
            </div>
          </div>

          <div className="card-panel" style={{ margin: 0, padding: 20 }}>
            <h3 style={{ fontSize: 16, marginBottom: 14 }}>🌐 Network Latency & VPN Guidelines</h3>
            <div style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6 }}>
              Please turn off third-party VPN software (NordVPN, ExpressVPN) during your exam session. ExamGuard requires direct backend heartbeat pings to maintain continuous session validity.
            </div>
          </div>
        </div>

        {/* Right Ticket Form */}
        <div className="card-panel" style={{ margin: 0, padding: 24, height: "fit-content" }}>
          <h3 style={{ fontSize: 16, marginBottom: 6 }}>📩 Submit Support Ticket</h3>
          <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 18 }}>
            Need help? Send a message directly to your active exam proctor.
          </p>

          <form onSubmit={handleSubmitTicket} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Subject</label>
              <input
                required
                placeholder="e.g. Need assistance with Windows app"
                value={ticket.subject}
                onChange={(e) => setTicket({ ...ticket, subject: e.target.value })}
              />
            </div>

            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Issue Description</label>
              <textarea
                required
                rows={4}
                placeholder="Describe the technical issue you are experiencing..."
                value={ticket.description}
                onChange={(e) => setTicket({ ...ticket, description: e.target.value })}
                style={{ width: "100%", background: "var(--bg-app)", border: "1px solid var(--border-color)", borderRadius: 8, padding: 10, color: "var(--text-primary)", fontSize: 13 }}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-sm" style={{ marginTop: 6 }}>
              Submit Ticket to Proctor
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
