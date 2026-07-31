import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./App.css";
import StudentLogin from "./pages/student/Login";
import StudentRegister from "./pages/student/Register";
import StudentLayout from "./components/layout/StudentLayout";
import StudentDashboard from "./pages/student/Dashboard";
import MyExams from "./pages/student/MyExams";
import Downloads from "./pages/student/Downloads";
import Reports from "./pages/student/Reports";
import HelpSupport from "./pages/student/HelpSupport";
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
        
        {/* Fullscreen Proctored Exam Portal */}
        <Route path="/student/exam" element={<ExamPortal />} />

        {/* Enterprise SaaS Student Portal Layout */}
        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<Navigate to="/student/dashboard" replace />} />
          <Route path="dashboard" element={<StudentDashboard />} />
          <Route path="my-exams" element={<MyExams />} />
          <Route path="downloads" element={<Downloads />} />
          <Route path="reports" element={<Reports />} />
          <Route path="help" element={<HelpSupport />} />
        </Route>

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
