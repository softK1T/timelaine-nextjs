import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  AppState,
  Timeline,
  TimelineSummary,
  TimelineSettings,
  RealityLevel,
  BrutalityLevel,
} from "@/types";

interface TimelineStore extends AppState {
  // Actions
  setCurrentTimeline: (timeline: Timeline | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setTheme: (theme: "light" | "dark" | "system" | "terminal") => void;
  setSavedTimelines: (timelines: TimelineSummary[]) => void;
  addSavedTimeline: (timeline: TimelineSummary) => void;
  removeSavedTimeline: (timelineId: string) => void;
  updateTimeline: (timelineId: string, updates: Partial<Timeline>) => void;
  clearError: () => void;
  reset: () => void;
}

const defaultSettings: TimelineSettings = {
  realityLevel: RealityLevel.REALISTIC,
  brutalityLevel: BrutalityLevel.LIGHT,
  includeDetails: false,
  includePopulation: false,
  includeLocations: false,
  includeCharacters: false,
  language: "en",
  maxEventsPerRequest: 5,
};

const initialState: AppState = {
  currentTimeline: null,
  isLoading: false,
  error: null,
  theme: "system",
  savedTimelines: [],
};

export const useTimelineStore = create<TimelineStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      setCurrentTimeline: (timeline) => set({ currentTimeline: timeline }),

      setLoading: (loading) => set({ isLoading: loading }),

      setError: (error) => set({ error }),

      setTheme: (theme) => {
        set({ theme });
        // Apply theme to document
        if (typeof window !== "undefined") {
          const root = document.documentElement;
          if (theme === "system") {
            const systemTheme = window.matchMedia(
              "(prefers-color-scheme: dark)"
            ).matches
              ? "dark"
              : "light";
            root.setAttribute("data-theme", systemTheme);
          } else {
            root.setAttribute("data-theme", theme);
          }
        }
      },

      setSavedTimelines: (timelines) => set({ savedTimelines: timelines }),

      addSavedTimeline: (timeline) =>
        set((state) => ({
          savedTimelines: [...state.savedTimelines, timeline],
        })),

      removeSavedTimeline: (timelineId) =>
        set((state) => ({
          savedTimelines: state.savedTimelines.filter(
            (t) => t.id !== timelineId
          ),
        })),

      updateTimeline: (timelineId, updates) =>
        set((state) => {
          if (state.currentTimeline?.id === timelineId) {
            return {
              currentTimeline: { ...state.currentTimeline, ...updates },
            };
          }
          return state;
        }),

      clearError: () => set({ error: null }),

      reset: () => set(initialState),
    }),
    {
      name: "timeline-store",
      partialize: (state) => ({
        theme: state.theme,
        savedTimelines: state.savedTimelines,
      }),
    }
  )
);

// Selectors for better performance
export const useCurrentTimeline = () =>
  useTimelineStore((state) => state.currentTimeline);
export const useIsLoading = () => useTimelineStore((state) => state.isLoading);
export const useError = () => useTimelineStore((state) => state.error);
export const useTheme = () => useTimelineStore((state) => state.theme);
export const useSavedTimelines = () =>
  useTimelineStore((state) => state.savedTimelines);
