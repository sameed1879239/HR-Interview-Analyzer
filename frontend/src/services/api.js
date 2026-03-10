import axios from "axios";

const BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const api = axios.create({ baseURL: BASE });

// Attach token to every request
api.interceptors.request.use((config) => {
  let token = localStorage.getItem("token");

  // Safely parse out any accidental stringified quotes
  if (token) {
    if (token.startsWith('"') && token.endsWith('"')) {
      token = token.slice(1, -1);
    }
  }

  if (token === "null" || token === "undefined" || !token) {
    token = null;
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const register = (name, email, password) =>
  api.post("/auth/register", { name, email, password }).then((r) => r.data);

export const login = (email, password) =>
  api.post("/auth/login", { email, password }).then((r) => r.data);

export const googleLogin = (credential) =>
  api.post("/auth/google", { credential }).then((r) => r.data);

export const getMe = () =>
  api.get("/auth/me").then((r) => r.data);

// Interview
export const analyzeInterview = (audioBlob, topic, topicDescription, postureTimeline, postureScore, durationSeconds) => {
  const form = new FormData();
  form.append("audio", audioBlob, "interview.webm");
  form.append("topic", topic);
  form.append("topic_description", topicDescription || "");
  form.append("posture_timeline", JSON.stringify(postureTimeline));
  form.append("posture_score", String(postureScore));
  form.append("duration_seconds", String(durationSeconds));
  return api.post("/interview/analyze", form).then((r) => r.data);
};

// Sessions / History
export const getSessions = () =>
  api.get("/sessions/").then((r) => r.data);

export const getSession = (id) =>
  api.get(`/sessions/${id}`).then((r) => r.data);

export const deleteSession = (id) =>
  api.delete(`/sessions/${id}`).then((r) => r.data);

export default api;