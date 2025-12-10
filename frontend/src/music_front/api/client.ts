import axios from 'axios';

// CRA 환경: REACT_APP_* 키 사용
const userId = process.env.REACT_APP_DEV_USER_ID;

export const api = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL,
});

api.interceptors.request.use((config) => {
  if (userId) {
    config.headers['X-User-Id'] = userId;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    console.error('API Error:', error?.response ?? error);
    return Promise.reject(error);
  },
);
