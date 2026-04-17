import { create } from "zustand";
import { persist } from "zustand/middleware";
type Language = "en" | "zh-TW" | "zh-CN";
type FontSize = "medium" | "large";

type AppState = {
  language: Language;
  setLanguage: (lang: Language) => void;
  fontSize: FontSize;
  setFontSize: (size: FontSize) => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      language: "en",
      fontSize: "medium",
      setLanguage: (lang) => set({ language: lang }),
      setFontSize: (size) => set({ fontSize: size }),
    }),
    {
      name: "app-settings",
    }
  )
);