// frontend/src/lib/api.ts
import axios from "axios";

export const api = axios.create({
  baseURL: "http://localhost:3000", // URL do nosso backend NestJS
});

// Interceptor: antes de cada requisição, anexa o token se ele existir
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
