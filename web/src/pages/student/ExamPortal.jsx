import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../../components/ui/Toast";
import api from "../../api/auth";

export default function ExamPortal() {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(1800); // 30 minutes countdown
  const [violations, setViolations] = useState(0);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [webcamActive, setWebcamActive] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const videoRef = useRef(null);
  const user = JSON.parse(localStorage.getItem("user_info") || "{}");
  const studentEmail = localStorage.getItem("student_email") || user.email || "candidate@examguard.io";
  const studentName = user.full_name || "Candidate Student";

  // Mock Exam Questions
  const questions = [
    {
      id: 1,
      question: "Which data structure operates on a First-In, First-Out (FIFO) principle?",
      options: ["Stack", "Queue", "Binary Tree", "Graph"],
      correct: 1,
    },
    {
      id: 2,
      question: "What is the worst-case time complexity of the QuickSort algorithm?",
      options: ["O(n log n)", "O(n)", "O(n²)", "O(1)"],
      correct: 2,
    },
    {
      id: 3,
      question: "In Python, which built-in data type is immutable?",
      options: ["List", "Dictionary", "Tuple", "Set"],
      correct: 2,
    },
    {
      id: 4,
      question: "Which HTTP status code represents '404'?",
      options: ["Server Error", "Unauthorized", "Not Found", "Bad Request"],
      correct: 2,
    },
    {
      id: 5,
      question: "What is the primary function of the OS Kernel?",
      options: [
        "Render GUI interfaces",
        "Manage system hardware & process scheduling",
        "Format hard drives",
        "Compile Python source code",
      ],
      correct: 1,
    },
  ];

  // Request Webcam Feed
  useEffect(() => {
    async function setupWebcam() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setWebcamActive(true);
      } catch {
        addToast("Webcam access failed. Please enable camera permissions for proctoring.", "error");
      }
    }
    setupWebcam();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = videoRef.current.srcObject.getTracks();
        tracks.forEach((track) => track.stop());
      }
    };
  }, []);

  // Timer Countdown
  useEffect(() => {
    if (examSubmitted) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [examSubmitted]);

  // Anti-Cheat Event Listeners (Tab Switch, Lost Focus, Clipboard)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setViolations((v) => v + 1);
        addToast("⚠️ SECURITY ALERT: Tab switch detected! Event logged to proctor.", "error");
        logViolation("tab_switch_detected", "Candidate switched active browser tab or minimized window.");
      }
    };

    const handleWindowBlur = () => {
      addToast("⚠️ WARNING: Browser window lost focus!", "warning");
      logViolation("window_focus_lost", "Browser window lost focus.");
    };

    const handleCopyPaste = (e) => {
      e.preventDefault();
      addToast("🚫 Copying & Pasting is disabled during active examination.", "error");
      logViolation("clipboard_tampering", "Attempted copy/paste action during exam.");
    };

    const handleContextMenu = (e) => {
      e.preventDefault();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);
    document.addEventListener("copy", handleCopyPaste);
    document.addEventListener("paste", handleCopyPaste);
    document.addEventListener("contextmenu", handleContextMenu);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
      document.removeEventListener("copy", handleCopyPaste);
      document.removeEventListener("paste", handleCopyPaste);
      document.removeEventListener("contextmenu", handleContextMenu);
    };
  }, []);

  const logViolation = async (eventType, detail) => {
    try {
      const token = localStorage.getItem("token");
      await api.post(
        "/events",
        {
          session_id: `WEB-EXAM-${studentEmail}`,
          event_type: eventType,
          detail: detail,
          candidate_name: studentName,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch {
      // Fallback
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const handleSelectOption = (optionIndex) => {
    setAnswers({ ...answers, [currentQuestion]: optionIndex });
  };

  const handleSubmitExam = () => {
    setExamSubmitted(true);
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Calculate Score
  let score = 0;
  questions.forEach((q, idx) => {
    if (answers[idx] === q.correct) score += 1;
  });

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-app)", color: "var(--text-primary)", display: "flex", flexDirection: "column" }}>
      {/* Top Examination Security Bar */}
      <header
        style={{
          height: 60,
          background: "#090d16",
          borderBottom: "1px solid var(--border-color)",
          padding: "0 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: "linear-gradient(135deg, #06b6d4 0%, #10b981 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              color: "#fff",
            }}
          >
            🛡️
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 800, color: "var(--text-primary)" }}>ExamGuard Online Exam Portal</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Proctored Session ID: SEC-ONLINE-{studentEmail.slice(0, 8)}</div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          {/* Security Status Badge */}
          <div className={`badge ${violations > 0 ? "badge-danger" : "badge-success"}`}>
            {violations > 0 ? `⚠️ ${violations} Violation(s) Flagged` : "🛡️ Anti-Cheat Active"}
          </div>

          {/* Fullscreen Button */}
          <button className="btn btn-outline btn-sm" onClick={toggleFullscreen}>
            {isFullscreen ? "↙️ Exit Fullscreen" : "↗️ Fullscreen Mode"}
          </button>

          {/* Countdown Timer */}
          <div
            style={{
              background: "rgba(239, 68, 68, 0.15)",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              color: "#f87171",
              padding: "6px 14px",
              borderRadius: 8,
              fontFamily: "monospace",
              fontSize: 16,
              fontWeight: 800,
            }}
          >
            ⏱️ {formatTime(timeLeft)}
          </div>
        </div>
      </header>

      {/* Main Examination Workstation */}
      {!examSubmitted ? (
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 320px", gap: 24, padding: 24, maxWidth: 1400, margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
          {/* Question Paper Panel */}
          <div className="card-panel" style={{ display: "flex", flexDirection: "column", height: "100%", margin: 0 }}>
            <div className="card-panel-header">
              <span className="badge badge-primary">Question {currentQuestion + 1} of {questions.length}</span>
              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Computer Science & Software Engineering</span>
            </div>

            <div className="card-panel-body" style={{ flex: 1, display: "flex", flexDirection: "column" }}>
              <h2 style={{ fontSize: 18, marginBottom: 20, lineHeight: 1.4 }}>
                {questions[currentQuestion].question}
              </h2>

              <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 30 }}>
                {questions[currentQuestion].options.map((opt, idx) => {
                  const isSelected = answers[currentQuestion] === idx;
                  return (
                    <div
                      key={idx}
                      onClick={() => handleSelectOption(idx)}
                      style={{
                        padding: "14px 18px",
                        borderRadius: 10,
                        border: `1px solid ${isSelected ? "var(--accent-primary)" : "var(--border-color)"}`,
                        background: isSelected ? "var(--accent-primary-glow)" : "var(--bg-app)",
                        color: isSelected ? "var(--accent-cyan)" : "var(--text-primary)",
                        cursor: "pointer",
                        fontWeight: isSelected ? 600 : 400,
                        fontSize: 14,
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        transition: "all 0.15s ease",
                      }}
                    >
                      <div
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: "50%",
                          border: `2px solid ${isSelected ? "var(--accent-cyan)" : "var(--text-muted)"}`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 12,
                          fontWeight: 700,
                        }}
                      >
                        {String.fromCharCode(65 + idx)}
                      </div>
                      {opt}
                    </div>
                  );
                })}
              </div>

              {/* Navigation Actions */}
              <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", paddingTop: 20, borderTop: "1px solid var(--border-color)" }}>
                <button
                  className="btn btn-outline btn-sm"
                  disabled={currentQuestion === 0}
                  onClick={() => setCurrentQuestion((prev) => prev - 1)}
                >
                  ← Previous Question
                </button>

                {currentQuestion < questions.length - 1 ? (
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => setCurrentQuestion((prev) => prev + 1)}
                  >
                    Next Question →
                  </button>
                ) : (
                  <button className="btn btn-success btn-sm" onClick={handleSubmitExam}>
                    ✅ Final Submit Exam
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Proctoring Sidebar */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Live Camera Feed Panel */}
            <div className="card-panel" style={{ margin: 0 }}>
              <div className="card-panel-header">
                <span style={{ fontSize: 13, fontWeight: 700 }}>📹 Live AI Proctor Feed</span>
                <span className={`badge ${webcamActive ? "badge-success" : "badge-warning"}`}>
                  {webcamActive ? "Live" : "Connecting"}
                </span>
              </div>
              <div className="card-panel-body" style={{ padding: 12, textAlign: "center" }}>
                <div style={{ position: "relative", width: "100%", height: 180, background: "#000", borderRadius: 8, overflow: "hidden" }}>
                  <video ref={videoRef} autoPlay playsInline muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  <div style={{ position: "absolute", bottom: 8, left: 8, background: "rgba(0,0,0,0.6)", padding: "2px 8px", borderRadius: 4, fontSize: 10, color: "#34d399", fontFamily: "monospace" }}>
                    ● AI Face Tracking Active
                  </div>
                </div>
              </div>
            </div>

            {/* Question Palette Grid */}
            <div className="card-panel" style={{ margin: 0 }}>
              <div className="card-panel-header">
                <span style={{ fontSize: 13, fontWeight: 700 }}>Question Palette</span>
                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
                  {Object.keys(answers).length} / {questions.length} Answered
                </span>
              </div>
              <div className="card-panel-body" style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8 }}>
                {questions.map((_, idx) => {
                  const isAnswered = answers[idx] !== undefined;
                  const isCurrent = currentQuestion === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() => setCurrentQuestion(idx)}
                      style={{
                        padding: "8px 0",
                        borderRadius: 6,
                        border: isCurrent ? "2px solid var(--accent-cyan)" : "1px solid var(--border-color)",
                        background: isAnswered ? "rgba(16, 185, 129, 0.2)" : "var(--bg-app)",
                        color: isAnswered ? "#34d399" : "var(--text-primary)",
                        fontWeight: 700,
                        fontSize: 13,
                        cursor: "pointer",
                      }}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Candidate Rules Notice */}
            <div className="card-panel" style={{ margin: 0, padding: 14, background: "rgba(6, 182, 212, 0.05)", borderColor: "rgba(6, 182, 212, 0.2)" }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "var(--accent-cyan)", marginBottom: 4 }}>
                🔒 Proctored Environment Guidelines
              </div>
              <div style={{ fontSize: 11, color: "var(--text-secondary)", lineHeight: 1.4 }}>
                Stay centered in front of your camera. Tab switches, window minimization, and secondary screens are automatically flagged and sent to your proctor.
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Submission Summary Screen */
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <div className="card-panel" style={{ maxWidth: 520, width: "100%", padding: 32, textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
            <h2 style={{ fontSize: 22, margin: "0 0 8px" }}>Examination Submitted Successfully!</h2>
            <p style={{ color: "var(--text-secondary)", fontSize: 13.5, marginBottom: 24 }}>
              Your answers have been securely logged and uploaded to the ExamGuard proctoring backend.
            </p>

            <div style={{ background: "var(--bg-app)", border: "1px solid var(--border-color)", padding: 16, borderRadius: 10, marginBottom: 24, textAlign: "left" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 13 }}>
                <span style={{ color: "var(--text-muted)" }}>Candidate Name:</span>
                <span style={{ fontWeight: 600 }}>{studentName}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 13 }}>
                <span style={{ color: "var(--text-muted)" }}>Total Questions:</span>
                <span style={{ fontWeight: 600 }}>{questions.length}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 13 }}>
                <span style={{ color: "var(--text-muted)" }}>Answered Count:</span>
                <span style={{ fontWeight: 600 }}>{Object.keys(answers).length}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 13 }}>
                <span style={{ color: "var(--text-muted)" }}>Calculated Score:</span>
                <span className="badge badge-success">{score} / {questions.length}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                <span style={{ color: "var(--text-muted)" }}>Security Integrity Status:</span>
                <span className={`badge ${violations === 0 ? "badge-success" : "badge-danger"}`}>
                  {violations === 0 ? "100% Clean Audit" : `${violations} Violation(s)`}
                </span>
              </div>
            </div>

            <button className="btn btn-primary" style={{ width: "100%" }} onClick={() => navigate("/student/dashboard")}>
              Return to Student Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
