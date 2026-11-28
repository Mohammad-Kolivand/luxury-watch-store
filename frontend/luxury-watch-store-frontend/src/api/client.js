import axios from "axios";

const api = axios.create({ baseURL: "/api", timeout: 15000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshPromise = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original?._retry &&
        !original?.url?.includes("/token/") && localStorage.getItem("refresh")) {
      original._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = axios.post("/api/token/refresh/", {
            refresh: localStorage.getItem("refresh")
          }).finally(() => { refreshPromise = null; });
        }
        const response = await refreshPromise;
        localStorage.setItem("access", response.data.access);
        original.headers.Authorization = `Bearer ${response.data.access}`;
        return api(original);
      } catch {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        window.dispatchEvent(new Event("auth-expired"));
      }
    }
    return Promise.reject(error);
  }
);

export function mediaUrl(path) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  return path.startsWith("/") ? path : `/${path}`;
}

export function getErrorMessage(error) {
  const data = error?.response?.data;
  if (!data) return "ارتباط با سرور برقرار نشد. مطمئن شو بک‌اند در حال اجراست.";
  if (typeof data.detail === "string") return data.detail;
  if (typeof data === "object") {
    const first = Object.values(data)[0];
    if (Array.isArray(first)) return String(first[0]);
    if (typeof first === "string") return first;
  }
  return "درخواست ناموفق بود. دوباره تلاش کن.";
}

export default api;
