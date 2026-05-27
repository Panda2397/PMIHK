import axios from "axios";
import { useAuthStore } from "../store/useAuthStore";
import { useUserStore } from "../store/useUserStore";
import toast from "react-hot-toast";
import { useRouter } from "next/router";

function getBaseURL() {
  if (typeof window === "undefined") {
    // return process.env.NEXT_PUBLIC_LAN_API;
    return process.env.NEXT_PUBLIC_PHONE_LAN_API;
  }

  return process.env.NEXT_PUBLIC_PHONE_LAN_API;
}

export const api = axios.create({
  baseURL: getBaseURL(),
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  console.log("API baseURL:", api.defaults.baseURL);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      useUserStore.getState().clearUser();

      toast.error("Your session has expired. Please log in again.");

      if (
        typeof window !== "undefined" &&
        !window.location.pathname.startsWith("/login")
      ) {
        setTimeout(() => {
          window.location.replace("/login");
        }, 900);
      }
    }

    return Promise.reject(error);
  },
);

export default api;
