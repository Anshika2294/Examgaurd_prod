import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import StudentLogin from "./pages/student/Login";
import StudentRegister from "./pages/student/Register";
import AdminLogin from "./pages/admin/Login";
import { getAdminSessions } from "./api/auth";

function StudentDashboard() {
  return <h2 style={{ textAlign: "center", marginTop: 60 }}>Student dashboard (coming soon)</h2>;
}

function AdminDashboard() {
  const [sessions, setSessions] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token || localStorage.getItem("role") !== "admin") {
      setError("Please sign in with an admin account.");
      return;
    }
    getAdminSessions(token)
      .then((data) => setSessions(data.sessions || []))
      .catch(() => setError("Unable to load sessions."));
  }, []);

  return (
    <main style={{ maxWidth: 900, margin: "60px auto", padding: "0 16px" }}>
      <h2>Admin dashboard</h2>
      {error ? <p style={{ color: "red" }}>{error}</p> : null}
      {!error && (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th align="left">Candidate</th>
              <th align="left">Email</th>
              <th align="left">Status</th>
              <th align="left">Events</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((session) => (
              <tr key={session.session_id}>
                <td>{session.candidate_name}</td>
                <td>{session.candidate_email}</td>
                <td>{session.is_active ? "Active" : "Ended"}</td>
                <td>{session.event_count}</td>
              </tr>
            ))}
            {!sessions.length && <tr><td colSpan="4">No sessions found.</td></tr>}
          </tbody>
        </table>
      )}
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/student/login" />} />
        <Route path="/student/login" element={<StudentLogin />} />
        <Route path="/student/register" element={<StudentRegister />} />
        <Route path="/student/dashboard" element={<StudentDashboard />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}
