import { api } from "@/src/lib/api";

import { useAuthStore } from "@/src/store/useAuthStore";
import { useUserStore } from "@/src/store/useUserStore";
import toast from "react-hot-toast";

export async function initializeAuth() {
  const token = useAuthStore.getState().token;

  if (!token) return;

  try {
    const response = await api.get("/me");

    const user = response.data;

    useUserStore.getState().setUser({
      id: user.id,
      role: user.role,
      fullName: user.fullName,
      email: user.email,
    });
  } catch (error) {
    console.error("Auth restore failed:", error);
    toast.error("Session expired. Please log in again.");
    useAuthStore.getState().logout();
    useUserStore.getState().clearUser();
  }
}
