// axiosInstance.ts
import axios from "axios";
import secureLocalStorage from "react-secure-storage";
import { getGlobalLogout } from "@/auth/AuthContext";
export const createAxiosInstance = (baseURL: string) => {
  const instance = axios.create({ baseURL });

  // 🔹 Request Interceptor
  instance.interceptors.request.use(
    (config) => {
      // Always read the latest token from secureLocalStorage
      const token = secureLocalStorage.getItem("accessToken") as string;
      if (token) {
        config.headers["Authorization"] = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // 🔹 Response Interceptor
  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        console.error("Unauthorized — Token expired or invalid");

        // Remove token
        secureLocalStorage.removeItem("accessToken");
        secureLocalStorage.clear();

        // Trigger global logout
        const logout = getGlobalLogout();
        if (logout) logout();

        // Redirect fallback
        window.location.href = "/";
      }

      return Promise.reject(error);
    }
  );

  return instance;
};
