import axios from "axios";

// const API_BASE_URL = "http://127.0.0.1:8000";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://examguard-backend.onrender.com";
//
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
  return response.data; // { access_token, token_type }
}

// ---- Get current user ----
export async function getCurrentUser(token) {
  const response = await api.get("/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

export async function getAdminSessions(token) {
  const response = await api.get("/sessions", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

export async function getAdminEvents(token) {
  const response = await api.get("/events?limit=50", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

export default api;
