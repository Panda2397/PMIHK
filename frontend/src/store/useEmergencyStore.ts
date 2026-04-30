import { create } from "zustand";
import { persist } from "zustand/middleware";

export type IncidentSeverity = "low" | "medium" | "high";
export type IncidentType = "fire" | "flood" | "other";

export type ActiveIncident = {
  id: number;
  title: string;
  description: string;
  type: IncidentType;
  severity: IncidentSeverity;
  buildingId?: number;
  buildingName?: string;
  district?: string;
  updatedAt: string;
};

type EmergencyState = {
  isEmergencyMode: boolean;
  activeIncident: ActiveIncident | null;

  setEmergencyMode: (incident: ActiveIncident) => void;
  clearEmergencyMode: () => void;
};

export const useEmergencyStore = create<EmergencyState>()(
  persist(
    (set) => ({
      isEmergencyMode: false,
      activeIncident: null,

      setEmergencyMode: (incident) =>
        set({
          isEmergencyMode: true,
          activeIncident: incident,
        }),

      clearEmergencyMode: () =>
        set({
          isEmergencyMode: false,
          activeIncident: null,
        }),
    }),
    {
      name: "emergency-storage",
    },
  ),
);
