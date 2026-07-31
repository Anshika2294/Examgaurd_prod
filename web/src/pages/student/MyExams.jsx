import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../../components/ui/Toast";

export default function MyExams() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [filterTab, setFilterTab] = useState("all");

  const exams = [
    {
      id: "EXAM-CS-101",
      title: "Computer Science & Data Structures Final",
      category: "Computer Science",
      duration: "30 Mins",
      questions: 5,
      status: "live",
      passingScore: "70%",
      proctoring: "MS Teams & ExamGuard Anti-Cheat",
    },
    {
      id: "EXAM-AI-202",
      title: "Artificial Intelligence & Machine Learning Midterm",
      category: "Artificial Intelligence",
      duration: "45 Mins",
      questions: 20,
      status: "upcoming",
      scheduledTime: "Tomorrow at 10:00 AM",
      passingScore: "75%",
      proctoring: "ExamGuard Desktop Client",
    },
    {
      id: "EXAM-SEC-303",
      title: "Cybersecurity Fundamentals & Network Security",
      category: "Cybersecurity",
      duration: "60 Mins",
      questions: 30,
      status: "completed",
      score: "92%",
      integrityScore: "100% Clean Audit",
    },
    {
      id: "EXAM-SE-404",
      title: "Software Engineering Architecture & Design Patterns",
      category: "Software Engineering",
      duration: "40 Mins",
      questions: 15,
      status: "completed",
      score: "88%",
      integrityScore: "100% Clean Audit",
    },
  ];

  const filteredExams = filterTab === "all" ? exams : exams.filter((e) => e.status === filterTab);

  return (
    <div className="page-container animate-fade-in">
      <div className="page-header">
        <div className="page-header-text">
          <h1>My Examinations & Practice Catalog</h1>
          <p>View active, upcoming, and completed proctored examinations.</p>
        </div>

        <div className="page-header-actions">
          <button className="btn btn-primary btn-sm" onClick={() => navigate("/student/exam")}>
            🚀 Launch Practice Exam
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        <button
          className={`btn ${filterTab === "all" ? "btn-primary" : "btn-outline"} btn-sm`}
          onClick={() => setFilterTab("all")}
        >
          All Exams ({exams.length})
        </button>
        <button
          className={`btn ${filterTab === "live" ? "btn-primary" : "btn-outline"} btn-sm`}
          onClick={() => setFilterTab("live")}
        >
          🟢 Live Now (1)
        </button>
        <button
          className={`btn ${filterTab === "upcoming" ? "btn-primary" : "btn-outline"} btn-sm`}
          onClick={() => setFilterTab("upcoming")}
        >
          📅 Upcoming (1)
        </button>
        <button
          className={`btn ${filterTab === "completed" ? "btn-primary" : "btn-outline"} btn-sm`}
          onClick={() => setFilterTab("completed")}
        >
          ✅ Completed ({exams.filter((e) => e.status === "completed").length})
        </button>
      </div>

      {/* Exam Cards Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 20 }}>
        {filteredExams.map((exam) => (
          <div key={exam.id} className="card-panel" style={{ margin: 0, padding: 22, display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
              <span className="badge badge-info" style={{ fontSize: 11 }}>
                {exam.category}
              </span>
              <span
                className={`badge ${
                  exam.status === "live"
                    ? "badge-success"
                    : exam.status === "upcoming"
                    ? "badge-warning"
                    : "badge-outline"
                }`}
              >
                {exam.status === "live" ? "🟢 LIVE NOW" : exam.status === "upcoming" ? "📅 UPCOMING" : "✅ PASSED"}
              </span>
            </div>

            <h3 style={{ fontSize: 16, margin: "0 0 10px", lineHeight: 1.4 }}>{exam.title}</h3>
            <div style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "monospace", marginBottom: 16 }}>
              CODE: {exam.id}
            </div>

            <div
              style={{
                background: "var(--bg-app)",
                border: "1px solid var(--border-color)",
                borderRadius: 8,
                padding: 12,
                marginBottom: 20,
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 10,
                fontSize: 12,
              }}
            >
              <div>
                <span style={{ color: "var(--text-muted)" }}>Duration:</span>
                <div style={{ fontWeight: 600, marginTop: 2 }}>{exam.duration}</div>
              </div>
              <div>
                <span style={{ color: "var(--text-muted)" }}>Questions:</span>
                <div style={{ fontWeight: 600, marginTop: 2 }}>{exam.questions} MCQs</div>
              </div>
              {exam.status === "completed" ? (
                <>
                  <div>
                    <span style={{ color: "var(--text-muted)" }}>Score:</span>
                    <div style={{ fontWeight: 700, color: "#34d399", marginTop: 2 }}>{exam.score}</div>
                  </div>
                  <div>
                    <span style={{ color: "var(--text-muted)" }}>Integrity:</span>
                    <div style={{ fontWeight: 600, color: "var(--accent-cyan)", marginTop: 2 }}>{exam.integrityScore}</div>
                  </div>
                </>
              ) : (
                <div style={{ gridColumn: "1 / -1" }}>
                  <span style={{ color: "var(--text-muted)" }}>Proctoring System:</span>
                  <div style={{ fontWeight: 600, color: "var(--accent-cyan)", marginTop: 2 }}>{exam.proctoring}</div>
                </div>
              )}
            </div>

            <div style={{ marginTop: "auto" }}>
              {exam.status === "live" && (
                <button className="btn btn-success" style={{ width: "100%" }} onClick={() => navigate("/student/exam")}>
                  Start Proctored Exam Now →
                </button>
              )}
              {exam.status === "upcoming" && (
                <button
                  className="btn btn-outline"
                  style={{ width: "100%" }}
                  onClick={() => addToast(`Exam scheduled for ${exam.scheduledTime}`, "info")}
                >
                  ⏰ Remind Me ({exam.scheduledTime})
                </button>
              )}
              {exam.status === "completed" && (
                <button
                  className="btn btn-outline btn-sm"
                  style={{ width: "100%" }}
                  onClick={() => addToast(`Downloading official Certificate for ${exam.title}`, "success")}
                >
                  📜 View Exam Certificate
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
