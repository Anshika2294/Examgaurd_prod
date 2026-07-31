import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loginUser } from "../../api/auth";

export default function StudentLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await loginUser(form, "/auth/login");
      localStorage.setItem("token", data.access_token);
      localStorage.setItem("role", data.role || "student");
      localStorage.setItem("student_email", data.email);
      localStorage.setItem("user_info", JSON.stringify(data));
      navigate("/student/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Incorrect email or password. If you don't have an account, click 'Register Now' below."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="glass-card auth-card animate-fade-in">
        <div className="auth-header">
          <div className="auth-logo" style={{ background: "linear-gradient(135deg, #06b6d4 0%, #10b981 100%)" }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3zM5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z"/>
            </svg>
          </div>
          <h1 className="auth-title">Candidate Portal</h1>
          <p className="auth-subtitle">ExamGuard Automated Proctoring Access</p>
        </div>

        {error && (
          <div className="error-alert">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Student Email</label>
            <input
              name="email"
              type="email"
              placeholder="candidate@university.edu"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: "relative" }}>
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••••••"
                value={form.password}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  color: "var(--text-dim)",
                  cursor: "pointer",
                  fontSize: 12
                }}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%", marginTop: 8 }}
            disabled={loading}
          >
            {loading ? "Authenticating..." : "Sign In to Exam Portal"}
          </button>
        </form>

        <div className="auth-footer">
          Don't have a candidate account? <Link to="/student/register">Register Now</Link>
          <div style={{ marginTop: 12 }}>
            <Link to="/admin/login" style={{ fontSize: 12, color: "var(--text-dim)" }}>
              Admin Console Login &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}