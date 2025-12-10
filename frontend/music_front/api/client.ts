import axios from "axios";

// CRA 호환: REACT_APP_* 대응
const userId = import.meta.env.VITE_MUSIC_DEV_USER_ID;

export const api = axios.create({
  baseURL: import.meta.env.VITE_MUSIC_API_BASE_URL || import.meta.env.VITE_MUSIC_API_URL || import.meta.env.VITE_APP_API_URL,
});

api.interceptors.request.use((config) => {
  if (userId) {
    config.headers["X-User-Id"] = userId;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    console.error("API Error:", error?.response ?? error);
    return Promise.reject(error);
  }
);
