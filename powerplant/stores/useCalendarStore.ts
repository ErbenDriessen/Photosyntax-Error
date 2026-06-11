import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type CalendarEntry = {
  id: string;
  title: string;
  time: string;
  endTime: string;
  days: number[];
  category: "school" | "work" | "sport" | "other";
  emoji: string;
};

type CalendarState = {
  entries: CalendarEntry[];

  addEntry: (entry: CalendarEntry) => void;

  removeEntry: (id: string) => void;

  updateEntry: (entry: CalendarEntry) => void;

  getEntriesForDay: (day: number) => CalendarEntry[];

  devReset: () => void;
};

export const useCalendarStore = create<CalendarState>()(
  persist(
    (set, get) => ({
      entries: [],

      addEntry: (entry) =>
        set((state) => ({
          entries: [...state.entries, entry],
        })),

      removeEntry: (id) =>
        set((state) => ({
          entries: state.entries.filter((e) => e.id !== id),
        })),

      updateEntry: (entry) =>
        set((state) => ({
          entries: state.entries.map((e) =>
            e.id === entry.id ? entry : e
          ),
        })),

      getEntriesForDay: (day) =>
        get().entries.filter((entry) =>
          entry.days.includes(day)
        ),

      devReset: () =>
        set({
          entries: [],
        }),
    }),
    {
      name: "powerplant-calendar",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);