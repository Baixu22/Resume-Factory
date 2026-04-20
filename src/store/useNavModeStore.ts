import { create } from "zustand";
import { persist } from "zustand/middleware";

export type NavMode = "sidebar" | "dock";
export type NavTransition = "idle" | "to-dock" | "to-sidebar";

interface NavModeState {
  navMode: NavMode;
  transition: NavTransition;
  setNavMode: (mode: NavMode) => void;
  setTransition: (t: NavTransition) => void;
}

export const useNavModeStore = create<NavModeState>()(
  persist(
    (set) => ({
      navMode: "sidebar",
      transition: "idle",
      setNavMode: (mode: NavMode) => set({ navMode: mode }),
      setTransition: (t: NavTransition) => set({ transition: t }),
    }),
    {
      name: "nav-mode-storage",
      partialize: (state) => ({ navMode: state.navMode }),
    }
  )
);
