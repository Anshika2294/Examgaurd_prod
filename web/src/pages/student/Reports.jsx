import { useState } from "react";
import { useToast } from "../../components/ui/Toast";

export default function Reports() {
  const { addToast } = useToast();
  const getUserInfo = () => {
    try {
      const item = localStorage.getItem("user_info");
      return item && item !== "undefined" ? JSON.parse(item) : {};
    } catch {
      return {};
    }
  };
  const user = getUserInfo();

  const reports = [
    {
      id: "CERT-2026-8841",
      title: "Computer Science & Data Structures Final Exam",
      date: "31/07/2026",
      score: "94%",
      integrityScore: "100% Clean Audit",
      proctorStatus: "Verified & Certified",
      violations: 0,
    },
    {
      id: "CERT-2026-7732",
      title: "Software Engineering Architecture & Design Patterns",
      date: "30/07/2026",
      score: "88%",
      integrityScore: "100% Clean Audit",
      proctorStatus: "Verified & Certified",
      violations: 0,
    },
  ];

  const handlePrint = (reportTitle) => {
    addToast(`Preparing Printable Integrity Certificate for ${reportTitle}...`, "info");
    window.print();
  };

  return (
    <div className="page-container animate-fade-in">
      <div className="page-header">
        <div className="page-header-text">
          <h1>Exam Integrity Reports & Official Certificates</h1>
          <p>Official proctoring audit trails, clean behavior certificates, and exam scorecards.</p>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {reports.map((r) => (
          <div key={r.id} className="card-panel" style={{ margin: 0, padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16, marginBottom: 16 }}>
              <div>
                <span className="badge badge-success" style={{ marginBottom: 6 }}>
                  📜 OFFICIAL AUDIT CERTIFICATE
                </span>
                <h3 style={{ fontSize: 18, margin: "4px 0" }}>{r.title}</h3>
                <div style={{ fontSize: 12, color: "var(--text-muted)", fontFamily: "monospace" }}>
                  CERTIFICATE ID: {r.id} • DATE: {r.date}
                </div>
              </div>

              <button className="btn btn-primary btn-sm" onClick={() => handlePrint(r.title)}>
                🖨️ Print / Save PDF Certificate
              </button>
            </div>

            <div
              style={{
                background: "var(--bg-app)",
                border: "1px solid var(--border-color)",
                borderRadius: 10,
                padding: 16,
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: 16,
              }}
            >
              <div>
                <span style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                  Candidate Name
                </span>
                <div style={{ fontWeight: 700, fontSize: 14, marginTop: 2 }}>{user?.full_name || "Anshika Shukla"}</div>
              </div>

              <div>
                <span style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                  Calculated Score
                </span>
                <div style={{ fontWeight: 800, fontSize: 16, color: "#34d399", marginTop: 2 }}>{r.score}</div>
              </div>

              <div>
                <span style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                  Integrity Score
                </span>
                <div style={{ fontWeight: 700, fontSize: 14, color: "var(--accent-cyan)", marginTop: 2 }}>{r.integrityScore}</div>
              </div>

              <div>
                <span style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                  Proctor Status
                </span>
                <div style={{ marginTop: 2 }}>
                  <span className="badge badge-success">{r.proctorStatus}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
