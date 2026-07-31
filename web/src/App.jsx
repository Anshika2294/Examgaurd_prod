import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./App.css";
import StudentLogin from "./pages/student/Login";
import StudentRegister from "./pages/student/Register";
import StudentDashboard from "./pages/student/Dashboard";
import ExamPortal from "./pages/student/ExamPortal";
import AdminLogin from "./pages/admin/Login";
import AdminLayout from "./components/layout/AdminLayout";
import Overview from "./pages/admin/Overview";
import Users from "./pages/admin/Users";
import Candidates from "./pages/admin/Candidates";
import Sessions from "./pages/admin/Sessions";
import SecurityEvents from "./pages/admin/SecurityEvents";
import Analytics from "./pages/admin/Analytics";
import SystemLogs from "./pages/admin/SystemLogs";
import Settings from "./pages/admin/Settings";
import AdminManagement from "./pages/admin/AdminManagement";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/student/login" replace />} />
        <Route path="/student/login" element={<StudentLogin />} />
        <Route path="/student/register" element={<StudentRegister />} />
        <Route path="/student/dashboard" element={<StudentDashboard />} />
        <Route path="/student/exam" element={<ExamPortal />} />
        
        {/* Admin Login */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Enterprise Admin Layout & SaaS Modules */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/overview" replace />} />
          <Route path="dashboard" element={<Navigate to="/admin/overview" replace />} />
          <Route path="overview" element={<Overview />} />
          <Route path="users" element={<Users />} />
          <Route path="candidates" element={<Candidates />} />
          <Route path="sessions" element={<Sessions />} />
          <Route path="security-events" element={<SecurityEvents />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="system-logs" element={<SystemLogs />} />
          <Route path="settings" element={<Settings />} />
          <Route path="admin-management" element={<AdminManagement />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/student/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
