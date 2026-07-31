import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
    ? "http://127.0.0.1:8000"
    : "https://examguard-backend-aamz.onrender.com");

const api = axios.create({
  baseURL: API_BASE_URL,
});

// ---- Register ----
export async function registerUser(payload) {
  const response = await api.post("/auth/register", payload);
  return response.data;
}

// ---- Login ----
export async function loginUser({ email, password }, endpoint = "/auth/login") {
  const response = await api.post(endpoint, { email, password });
  return response.data; // { access_token, token_type, role }
}

// ---- Get current user ----
export async function getCurrentUser(token) {
  const response = await api.get("/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

// ---- Admin Sessions ----
export async function getAdminSessions(token) {
  const response = await api.get("/sessions", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

// ---- Admin Events ----
export async function getAdminEvents(token) {
  const response = await api.get("/events?limit=100", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

// ---- Export CSV Sessions ----
export async function exportSessionsCSV(token) {
  const response = await api.get("/export/sessions", {
    headers: { Authorization: `Bearer ${token}` },
    responseType: "blob",
  });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `examguard_sessions_${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
}

// ---- Export CSV Events ----
export async function exportEventsCSV(token) {
  const response = await api.get("/export/events", {
    headers: { Authorization: `Bearer ${token}` },
    responseType: "blob",
  });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `examguard_events_${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
}

// ---- Admin User Management API Helpers ----
export async function getAdminUsers(token) {
  const response = await api.get("/auth/users", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

export async function createAdminUser(token, payload) {
  const response = await api.post("/auth/users", payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

export async function deleteAdminUser(token, userId) {
  const response = await api.delete(`/auth/users/${userId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

export default api;
