import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const api = axios.create({ baseURL });

export async function loadConfig() {
  const { data } = await api.get("/config");
  return data;
}

export async function login(email, password) {
  const { data } = await api.post("/auth/login", { email, password });
  return data;
}

export async function register(payload) {
  const { data } = await api.post("/auth/register", payload);
  return data;
}

export async function loadMe(token) {
  const { data } = await api.get("/auth/me", { headers: { Authorization: `Bearer ${token}` } });
  return data;
}

export async function loadDashboard(institutionId) {
  const { data } = await api.get("/dashboard", { params: { institutionId } });
  return data;
}

export async function searchAll(query, institutionId) {
  const { data } = await api.get("/search", { params: { q: query, institutionId } });
  return data;
}

export async function loadProfile(id) {
  const { data } = await api.get(`/profiles/${id}`);
  return data;
}

export async function loadLearning(institutionId) {
  const { data } = await api.get("/learning", { params: { institutionId } });
  return data;
}

export async function loadPublicSite(institutionId) {
  const { data } = await api.get(`/public-site/${institutionId}`);
  return data;
}
