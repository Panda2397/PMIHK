import { create } from "zustand";
import { api } from "../lib/api";

type AppMode = "normal" | "emergency";

type AppStateStore = {
  appMode: AppMode;
  emergencyMessage: string | null;

  emergencyVersion: number;

  clearEmergencyMode: () => Promise<void>;

  setAppMode: (mode: AppMode) => void;
  setEmergencyMessage: (message: string | null) => void;

  fetchAppStatus: () => Promise<void>;
};

export const useAppStateStore = create<AppStateStore>((set) => ({
  appMode: "normal",
  emergencyMessage: null,
  emergencyVersion: 0,

  clearEmergencyMode: async () => {
    try {
      await api.put("/app-status", {
        mode: "normal",
        message: null,
      });
      set({
        appMode: "normal",
        emergencyMessage: null,
      });
    } catch (error) {
      console.error(error);
    }
  },

  setAppMode: (mode) =>
    set({
      appMode: mode,
    }),

  setEmergencyMessage: (message) =>
    set({
      emergencyMessage: message,
    }),

  fetchAppStatus: async () => {
    try {
      const response = await api.get("/app-status");

      set({
        appMode: response.data.mode,
        emergencyMessage: response.data.message,
        emergencyVersion: response.data.emergency_version,
      });
    } catch (error) {
      console.error(error);
    }
  },
}));
