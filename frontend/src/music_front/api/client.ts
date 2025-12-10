import axios from "axios";

// CRA용 env 우선, 없으면 Vite env, 마지막으로 상대경로(/api)로 폴백
const baseURL =
  process.env.REACT_APP_API_BASE_URL ||
  process.env.VITE_MUSIC_API_BASE_URL ||
  "/api";

const userId = process.env.REACT_APP_DEV_USER_ID;

export const api = axios.create({
  baseURL,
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
  },
);
