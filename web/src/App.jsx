import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import StudentLogin from "./pages/student/Login";
import StudentRegister from "./pages/student/Register";
import AdminLogin from "./pages/admin/Login";
import { getAdminEvents, getAdminSessions } from "./api/auth";

function StudentDashboard() {
  return <h2 style={{ textAlign: "center", marginTop: 60 }}>Student dashboard (coming soon)</h2>;
}

function AdminDashboard() {
  const [sessions, setSessions] = useState([]);
  const [events, setEvents] = useState([]);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token || localStorage.getItem("role") !== "admin") {
      setError("Please sign in with an admin account.");
      return;
    }
    const loadDashboard = async () => {
      try {
        const [sessionData, eventData] = await Promise.all([
          getAdminSessions(token),
          getAdminEvents(token),
        ]);
        setSessions(sessionData.sessions || []);
        setEvents(eventData.events || []);
        setUpdatedAt(new Date());
        setError("");
      } catch {
        setError("Unable to load monitoring data. Please sign in again.");
      }
    };

    loadDashboard();
    const refreshId = window.setInterval(loadDashboard, 10000);
    return () => window.clearInterval(refreshId);
  }, []);

  const isOnline = (session) => {
    if (!session.is_active || !session.last_seen_at) return false;
    return Date.now() - new Date(session.last_seen_at).getTime() < 90000;
  };

  return (
    <main style={{ maxWidth: 1100, margin: "60px auto", padding: "0 16px" }}>
      <h2>Admin dashboard</h2>
      <p style={{ color: "#666" }}>
        Auto-refreshes every 10 seconds
        {updatedAt ? ` · Last updated ${updatedAt.toLocaleTimeString()}` : ""}
      </p>
      {error ? <p style={{ color: "red" }}>{error}</p> : null}
      {!error && (
        <>
          <h3>Sessions</h3>
          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 36 }}>
            <thead>
              <tr>
                <th align="left">Candidate</th>
                <th align="left">Email</th>
                <th align="left">Status</th>
                <th align="left">Last seen</th>
                <th align="left">Events</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((session) => (
                <tr key={session.session_id}>
                  <td>{session.candidate_name}</td>
                  <td>{session.candidate_email}</td>
                  <td>
                    {session.is_active
                      ? isOnline(session) ? "Online" : "No recent heartbeat"
                      : "Ended"}
                  </td>
                  <td>{session.last_seen_at ? new Date(session.last_seen_at).toLocaleString() : "—"}</td>
                  <td>{session.event_count}</td>
                </tr>
              ))}
              {!sessions.length && <tr><td colSpan="5">No sessions found.</td></tr>}
            </tbody>
          </table>

          <h3>Latest monitoring events</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th align="left">Time</th>
                <th align="left">Candidate</th>
                <th align="left">Event</th>
                <th align="left">Detail</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id}>
                  <td>{new Date(event.timestamp).toLocaleString()}</td>
                  <td>{event.candidate_name || "—"}</td>
                  <td>{event.event_type.replaceAll("_", " ")}</td>
                  <td>{event.detail || "—"}</td>
                </tr>
              ))}
              {!events.length && <tr><td colSpan="4">No events recorded.</td></tr>}
            </tbody>
          </table>
        </>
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
