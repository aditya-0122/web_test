import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api",
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("ADMIN_TOKEN");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

function extractMessage(err) {
  const data = err?.response?.data;
  if (data?.message) return data.message;
  
  const errors = data?.errors;
  if (errors && typeof errors === "object") {
    const firstKey = Object.keys(errors)[0];
    const firstMsg = errors[firstKey]?.[0];
    if (firstMsg) return firstMsg;
  }

  return err?.message || "Terjadi kesalahan.";
}

api.interceptors.response.use(
  (res) => res,
  (err) => Promise.reject(new Error(extractMessage(err)))
);
