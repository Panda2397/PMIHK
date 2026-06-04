import { create } from "zustand";

type NavigationStore = {
  history: string[];

  pushPath: (path: string) => void;

  popPath: () => string | null;
};

export const useNavigationStore = create<NavigationStore>((set, get) => ({
  history: [],

  pushPath: (path) => {
    const history = get().history;

    if (history[history.length - 1] === path) {
      return;
    }

    set({
      history: [...history, path],
    });
  },

  popPath: () => {
    const history = get().history;

    if (history.length <= 1) {
      return null;
    }

    const previous = history[history.length - 2];

    set({
      history: history.slice(0, history.length - 1),
    });

    return previous;
  },
}));
