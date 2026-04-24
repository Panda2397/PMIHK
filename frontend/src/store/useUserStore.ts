import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User, UserRole } from "../types/user";

type UserState = {
  user: User | null;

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
      user: null,

      setUser: (userId, role, fullName, email) =>
        set({
          user: {
            id: userId,
            role,
            fullName,
            email,
          },
        }),

      clearUser: () =>
        set({
          user: null,
        }),
    }),
    {
      name: "user-storage",
    },
  ),
);
