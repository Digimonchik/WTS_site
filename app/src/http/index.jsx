import axios from "axios";
import { endSession, getAccessToken, startSession } from "./session";

export const API_URL = "/server";

const api = axios.create({
  withCredentials: true,
  baseURL: API_URL,
});

const NO_REFRESH = ["/login", "/registration", "/refresh", "/logout"];

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshing = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;

    if (
      status !== 401 ||
      !original ||
      original._retried ||
      NO_REFRESH.includes(original.url)
    ) {
      return Promise.reject(error);
    }

    original._retried = true;

    try {
      refreshing =
        refreshing ?? axios.get(`${API_URL}/refresh`, { withCredentials: true });
      const { data } = await refreshing;
      startSession(data.accessToken);
      original.headers.Authorization = `Bearer ${data.accessToken}`;
      return api(original);
    } catch {
      endSession();
      return Promise.reject(error);
    } finally {
      refreshing = null;
    }
  }
);

export { api };
