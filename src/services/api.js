import axios from "axios";
import Cookies from "js-cookie";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// interceptor → ANTES da request
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get("wy_store");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// interceptor → DEPOIS da response
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // 🔇 console só em desenvolvimento
    if (!import.meta.env.PROD) {
      console.error("Erro na API:", error);
    }

    return Promise.reject(error);
  }
);

export default api;
