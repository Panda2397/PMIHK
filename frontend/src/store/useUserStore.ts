import { create } from "zustand";
import { persist } from "zustand/middleware";

type UserRole = "user" | "admin" | "verified_user";

type UserState = {
  userId: number | null;
  role: UserRole | null;
  fullName: string | null;
  email: string | null;

  setUser: (
    userId: number,
    role: UserRole,
    fullName: string,
    email: string,
  ) => void;
  clearUser: () => void;
};

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      userId: null,
      role: null,
      fullName: null,
      email: null,

      setUser: (userId, role, fullName, email) =>
        set({
          userId,
          role,
          fullName,
          email,
        }),

      clearUser: () =>
        set({
          userId: null,
          role: null,
          fullName: null,
          email: null,
        }),
    }),
    {
      name: "user-storage",
    },
  ),
);
