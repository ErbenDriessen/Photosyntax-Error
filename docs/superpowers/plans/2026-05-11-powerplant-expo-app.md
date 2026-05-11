# Powerplan(t) Expo App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Translate `Prototype/Powerplan(t).html` 1:1 to a working Expo iOS+Android app at `powerplant/`, with all screens, animations, and on-device persistence.

**Architecture:** Expo Router file-based routing, NativeWind for styles ported from the Tailwind config, Zustand stores persisted via AsyncStorage, react-native-svg for mascot/tree/rings, react-native-reanimated for breathe/sway/ring/breath-bar/fade-in. Each prototype screen maps to one route file.

**Tech Stack:** Expo SDK 52, Expo Router 4, React Native 0.76, NativeWind 4, react-native-svg 15, react-native-reanimated 3, Zustand 4 + @react-native-async-storage/async-storage, expo-font (Nunito), expo-blur, expo-linear-gradient, expo-haptics, Jest + jest-expo + @testing-library/react-native.

**Reference paths:**
- HTML prototype: `C:\school\Vase 3\Project 3\Prototype\Powerplan(t).html`
- Spec: `C:\school\Vase 3\Project 3\docs\superpowers\specs\2026-05-11-powerplant-expo-design.md`
- Implementation root: `C:\school\Vase 3\Project 3\powerplant\`

All commands assume a PowerShell terminal opened at `C:\school\Vase 3\Project 3\powerplant\` unless otherwise noted.

---

## Task 1: Bootstrap Expo project + git init

**Files:**
- Create: `C:\school\Vase 3\Project 3\powerplant\` (whole directory)

- [ ] **Step 1: Init git in the project root and create powerplant dir**

Run from `C:\school\Vase 3\Project 3\`:
```powershell
git init
git add docs Prototype
git commit -m "chore: snapshot prototype and spec before Expo build"
```

- [ ] **Step 2: Create the Expo project**

Run from `C:\school\Vase 3\Project 3\`:
```powershell
npx create-expo-app@latest powerplant --template default --yes
```
Expected: a fresh Expo SDK 52+ project scaffolded under `powerplant/` with Expo Router already configured.

- [ ] **Step 3: Verify the project runs**

Run from `C:\school\Vase 3\Project 3\powerplant\`:
```powershell
npm start
```
Expected: Metro starts, QR code appears. Open Expo Go on phone (or press `a` for Android emulator / `i` for iOS sim) and confirm the default "Edit app/index.tsx to edit this screen" message appears. Then stop with Ctrl+C.

- [ ] **Step 4: Commit the fresh scaffold**

```powershell
git add powerplant
git commit -m "feat: bootstrap powerplant Expo project"
```

---

## Task 2: Install all dependencies

**Files:**
- Modify: `powerplant/package.json`

- [ ] **Step 1: Install Expo libraries**

Run from `powerplant/`:
```powershell
npx expo install react-native-svg react-native-reanimated expo-blur expo-linear-gradient expo-haptics expo-font @react-native-async-storage/async-storage
```
Expected: each package resolves to the version compatible with the installed Expo SDK.

- [ ] **Step 2: Install NativeWind, Zustand, and dev tooling**

```powershell
npm install nativewind@^4 zustand@^4
npm install -D tailwindcss@^3.4 @testing-library/react-native jest-expo @types/jest
```

- [ ] **Step 3: Verify package.json scripts include `test`**

Open `powerplant/package.json`. Under `scripts`, ensure (add if missing):
```json
"test": "jest --watchAll=false"
```

Also add jest config:
```json
"jest": {
  "preset": "jest-expo",
  "transformIgnorePatterns": [
    "node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg|nativewind|react-native-css-interop))"
  ]
}
```

- [ ] **Step 4: Smoke-check installs**

```powershell
npm start
```
Expected: still starts cleanly. Stop with Ctrl+C.

- [ ] **Step 5: Commit**

```powershell
git add powerplant/package.json powerplant/package-lock.json
git commit -m "chore: add navigation, styling, state, and test dependencies"
```

---

## Task 3: Configure NativeWind + Tailwind with the prototype's theme

**Files:**
- Create: `powerplant/tailwind.config.js`
- Create: `powerplant/global.css`
- Modify: `powerplant/babel.config.js`
- Modify: `powerplant/metro.config.js`
- Modify: `powerplant/app/_layout.tsx`
- Create: `powerplant/nativewind-env.d.ts`

- [ ] **Step 1: Write `tailwind.config.js`**

```js
// powerplant/tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Nunito_400Regular"],
        semibold: ["Nunito_600SemiBold"],
        bold: ["Nunito_700Bold"],
        extrabold: ["Nunito_800ExtraBold"],
      },
      colors: {
        primary: "#7CB342",
        "primary-soft": "#9BCE5C",
        "primary-deep": "#6BA235",
        deep: "#2E5D3A",
        cream: "#FAF6E8",
        yellow: "#FFF4C2",
        mist: "#E8EFE3",
        bark: "#8B6F47",
        night: "#1B3A2F",
        "dusk-1": "#4A5C6E",
        "dusk-2": "#2D4356",
        "dusk-3": "#1B2E3F",
        "dusk-4": "#122538",
      },
      borderRadius: { "4xl": "2rem", "5xl": "2.5rem" },
    },
  },
  plugins: [],
};
```

- [ ] **Step 2: Write `global.css`**

```css
/* powerplant/global.css */
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **Step 3: Update `babel.config.js`**

```js
// powerplant/babel.config.js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
    plugins: ["react-native-reanimated/plugin"], // MUST be last
  };
};
```

- [ ] **Step 4: Update `metro.config.js`**

```js
// powerplant/metro.config.js
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);
module.exports = withNativeWind(config, { input: "./global.css" });
```

- [ ] **Step 5: Create `nativewind-env.d.ts`**

```ts
// powerplant/nativewind-env.d.ts
/// <reference types="nativewind/types" />
```

- [ ] **Step 6: Import global.css at the root**

Edit `powerplant/app/_layout.tsx`. Replace its contents with:
```tsx
import "../global.css";
import { Stack } from "expo-router";

export default function RootLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
```

- [ ] **Step 7: Verify NativeWind compiles**

Edit `powerplant/app/index.tsx`:
```tsx
import { Text, View } from "react-native";

export default function Index() {
  return (
    <View className="flex-1 items-center justify-center bg-night">
      <Text className="text-primary-soft text-2xl font-bold">Powerplan(t)</Text>
    </View>
  );
}
```

Run `npm start` and open the app. Expected: dark green screen with light-green "Powerplan(t)" text in the middle.

- [ ] **Step 8: Commit**

```powershell
git add .
git commit -m "feat: configure NativeWind with the Powerplant theme"
```

---

## Task 4: Load Nunito font

**Files:**
- Create: `powerplant/hooks/useAppFonts.ts`
- Modify: `powerplant/app/_layout.tsx`

- [ ] **Step 1: Install the Google Fonts package**

```powershell
npx expo install @expo-google-fonts/nunito expo-splash-screen
```

- [ ] **Step 2: Create `hooks/useAppFonts.ts`**

```ts
// powerplant/hooks/useAppFonts.ts
import {
  useFonts,
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
} from "@expo-google-fonts/nunito";

export function useAppFonts() {
  return useFonts({
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });
}
```

- [ ] **Step 3: Block render until fonts load in `_layout.tsx`**

```tsx
// powerplant/app/_layout.tsx
import "../global.css";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { useAppFonts } from "../hooks/useAppFonts";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded] = useAppFonts();

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;
  return <Stack screenOptions={{ headerShown: false }} />;
}
```

- [ ] **Step 4: Verify fonts apply**

Update `powerplant/app/index.tsx`:
```tsx
import { Text, View } from "react-native";

export default function Index() {
  return (
    <View className="flex-1 items-center justify-center bg-night">
      <Text style={{ fontFamily: "Nunito_800ExtraBold" }} className="text-primary-soft text-3xl">
        Powerplan(t)
      </Text>
    </View>
  );
}
```
Run `npm start` and reload. Expected: text renders in Nunito ExtraBold (rounded, weighty). Compare visually to the prototype's heading style.

- [ ] **Step 5: Commit**

```powershell
git add .
git commit -m "feat: load Nunito font family at app start"
```

---

## Task 5: Build the Zustand user store (TDD)

**Files:**
- Create: `powerplant/stores/useUserStore.ts`
- Create: `powerplant/__tests__/stores/useUserStore.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
// powerplant/__tests__/stores/useUserStore.test.ts
import { act } from "@testing-library/react-native";
import { useUserStore } from "../../stores/useUserStore";

beforeEach(() => {
  useUserStore.setState({
    name: "",
    goals: [],
    bedH: 23,
    bedM: 15,
    hasOnboarded: false,
    points: 240,
    ringProgress: 0.6,
    treeStage: 3,
    streak: 5,
  });
});

describe("useUserStore", () => {
  it("starts with prototype defaults", () => {
    const s = useUserStore.getState();
    expect(s.name).toBe("");
    expect(s.points).toBe(240);
    expect(s.bedH).toBe(23);
    expect(s.bedM).toBe(15);
    expect(s.hasOnboarded).toBe(false);
  });

  it("setName updates the name", () => {
    act(() => useUserStore.getState().setName("Erben"));
    expect(useUserStore.getState().name).toBe("Erben");
  });

  it("toggleGoal adds and removes a goal", () => {
    act(() => useUserStore.getState().toggleGoal("Minder stress"));
    expect(useUserStore.getState().goals).toEqual(["Minder stress"]);
    act(() => useUserStore.getState().toggleGoal("Minder stress"));
    expect(useUserStore.getState().goals).toEqual([]);
  });

  it("bumpHour wraps 0-23", () => {
    act(() => useUserStore.getState().bumpHour(1));
    expect(useUserStore.getState().bedH).toBe(0);
    act(() => useUserStore.getState().bumpHour(-1));
    expect(useUserStore.getState().bedH).toBe(23);
  });

  it("bumpMin steps by 15 and wraps 0-59", () => {
    act(() => useUserStore.getState().bumpMin(15));
    expect(useUserStore.getState().bedM).toBe(30);
    act(() => useUserStore.getState().bumpMin(15));
    act(() => useUserStore.getState().bumpMin(15));
    expect(useUserStore.getState().bedM).toBe(0);
  });

  it("addPoints clamps ringProgress to [0,1]", () => {
    act(() => useUserStore.getState().addPoints(10, 0.06));
    expect(useUserStore.getState().points).toBe(250);
    expect(useUserStore.getState().ringProgress).toBeCloseTo(0.66);
    act(() => useUserStore.getState().addPoints(0, 1));
    expect(useUserStore.getState().ringProgress).toBe(1);
  });

  it("finishOnboarding sets hasOnboarded true and defaults goals when empty", () => {
    act(() => useUserStore.getState().finishOnboarding());
    const s = useUserStore.getState();
    expect(s.hasOnboarded).toBe(true);
    expect(s.goals.length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run the test, verify it fails**

```powershell
npm test
```
Expected: FAIL — "Cannot find module '../../stores/useUserStore'".

- [ ] **Step 3: Implement the store**

```ts
// powerplant/stores/useUserStore.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type UserState = {
  name: string;
  goals: string[];
  bedH: number;
  bedM: number;
  hasOnboarded: boolean;
  points: number;
  ringProgress: number;
  treeStage: number;
  streak: number;
  hasHydrated: boolean;

  setName: (n: string) => void;
  toggleGoal: (g: string) => void;
  bumpHour: (d: number) => void;
  bumpMin: (d: number) => void;
  addPoints: (delta: number, ringDelta: number) => void;
  finishOnboarding: () => void;
  setHasHydrated: (v: boolean) => void;
};

const DEFAULT_GOALS = ["Minder stress", "Beter focussen", "Betere slaap"];

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      name: "",
      goals: [],
      bedH: 23,
      bedM: 15,
      hasOnboarded: false,
      points: 240,
      ringProgress: 0.6,
      treeStage: 3,
      streak: 5,
      hasHydrated: false,

      setName: (n) => set({ name: n.trim() }),
      toggleGoal: (g) =>
        set((s) => ({
          goals: s.goals.includes(g) ? s.goals.filter((x) => x !== g) : [...s.goals, g],
        })),
      bumpHour: (d) => set((s) => ({ bedH: (s.bedH + d + 24) % 24 })),
      bumpMin: (d) => set((s) => ({ bedM: (s.bedM + d + 60) % 60 })),
      addPoints: (delta, ringDelta) =>
        set((s) => ({
          points: Math.max(0, s.points + delta),
          ringProgress: Math.max(0, Math.min(1, s.ringProgress + ringDelta)),
        })),
      finishOnboarding: () => {
        const s = get();
        set({
          hasOnboarded: true,
          name: s.name || "Vriend",
          goals: s.goals.length ? s.goals : DEFAULT_GOALS,
        });
      },
      setHasHydrated: (v) => set({ hasHydrated: v }),
    }),
    {
      name: "powerplant-user",
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => state?.setHasHydrated(true),
    },
  ),
);
```

- [ ] **Step 4: Run the test, verify it passes**

```powershell
npm test
```
Expected: PASS — 7 tests pass.

- [ ] **Step 5: Commit**

```powershell
git add .
git commit -m "feat(stores): add persisted user store with onboarding + points logic"
```

---

## Task 6: Build the tasks store (TDD)

**Files:**
- Create: `powerplant/stores/useTasksStore.ts`
- Create: `powerplant/__tests__/stores/useTasksStore.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
// powerplant/__tests__/stores/useTasksStore.test.ts
import { act } from "@testing-library/react-native";
import { useTasksStore, SEED_TASKS } from "../../stores/useTasksStore";

beforeEach(() => useTasksStore.setState({ today: SEED_TASKS.map((t) => ({ ...t })) }));

describe("useTasksStore", () => {
  it("seeds three tasks matching the prototype", () => {
    const t = useTasksStore.getState().today;
    expect(t).toHaveLength(3);
    expect(t[0].label).toBe("Wandeling");
    expect(t[1].label).toBe("Studeerblok");
    expect(t[2].label).toBe("Rustmoment");
    expect(t.every((x) => x.done === false)).toBe(true);
  });

  it("toggleTask flips done", () => {
    act(() => useTasksStore.getState().toggleTask("1"));
    expect(useTasksStore.getState().today[0].done).toBe(true);
    act(() => useTasksStore.getState().toggleTask("1"));
    expect(useTasksStore.getState().today[0].done).toBe(false);
  });
});
```

- [ ] **Step 2: Run, verify FAIL**

```powershell
npm test -- --testPathPattern=useTasksStore
```
Expected: module not found.

- [ ] **Step 3: Implement the store**

```ts
// powerplant/stores/useTasksStore.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type Task = {
  id: string;
  label: string;
  sub: string;
  time: string;
  done: boolean;
};

export const SEED_TASKS: Task[] = [
  { id: "1", label: "Wandeling", sub: "15 min · buiten", time: "08:30", done: false },
  { id: "2", label: "Studeerblok", sub: "45 min focus", time: "13:00", done: false },
  { id: "3", label: "Rustmoment", sub: "ademhalen of mediteren", time: "20:30", done: false },
];

type TasksState = {
  today: Task[];
  toggleTask: (id: string) => void;
};

export const useTasksStore = create<TasksState>()(
  persist(
    (set) => ({
      today: SEED_TASKS.map((t) => ({ ...t })),
      toggleTask: (id) =>
        set((s) => ({ today: s.today.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) })),
    }),
    { name: "powerplant-tasks", storage: createJSONStorage(() => AsyncStorage) },
  ),
);
```

- [ ] **Step 4: Run, verify PASS**

```powershell
npm test
```

- [ ] **Step 5: Commit**

```powershell
git add .
git commit -m "feat(stores): add persisted tasks store seeded with prototype tasks"
```

---

## Task 7: Build the journal store (TDD)

**Files:**
- Create: `powerplant/stores/useJournalStore.ts`
- Create: `powerplant/__tests__/stores/useJournalStore.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
// powerplant/__tests__/stores/useJournalStore.test.ts
import { act } from "@testing-library/react-native";
import { useJournalStore, SEED_ENTRIES, Mood } from "../../stores/useJournalStore";

beforeEach(() =>
  useJournalStore.setState({
    entries: SEED_ENTRIES.map((e) => ({ ...e })),
    todayEntryId: null,
  }),
);

describe("useJournalStore", () => {
  it("seeds three prototype entries", () => {
    expect(useJournalStore.getState().entries).toHaveLength(3);
  });

  it("upsertToday creates a new entry on first save", () => {
    act(() =>
      useJournalStore
        .getState()
        .upsertToday({ date: "do 11 mei", mood: "rustig" as Mood, text: "Hi" }),
    );
    const s = useJournalStore.getState();
    expect(s.entries[0].text).toBe("Hi");
    expect(s.entries[0].mood).toBe("rustig");
    expect(s.todayEntryId).toBe(s.entries[0].id);
  });

  it("upsertToday updates the same entry on subsequent saves", () => {
    act(() =>
      useJournalStore.getState().upsertToday({ date: "do 11 mei", mood: "rustig", text: "A" }),
    );
    const id = useJournalStore.getState().todayEntryId;
    act(() =>
      useJournalStore.getState().upsertToday({ date: "do 11 mei", mood: "blij", text: "B" }),
    );
    const s = useJournalStore.getState();
    expect(s.todayEntryId).toBe(id);
    expect(s.entries.find((e) => e.id === id)?.text).toBe("B");
  });
});
```

- [ ] **Step 2: Run, verify FAIL**

- [ ] **Step 3: Implement**

```ts
// powerplant/stores/useJournalStore.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type Mood = "moe" | "onrustig" | "rustig" | "blij" | "dankbaar";

export type Entry = { id: string; date: string; mood: Mood; text: string };

export const SEED_ENTRIES: Entry[] = [
  {
    id: "e1",
    date: "wo 10 mei",
    mood: "rustig",
    text: "Vandaag rustig gestudeerd. Eén hoofdstuk uit het werkboek. Niet boos op mezelf om wat ik niet deed.",
  },
  {
    id: "e2",
    date: "di 9 mei",
    mood: "moe",
    text: "Lange schooldag. Vroeg naar bed gegaan en dat voelde goed. Even mijn telefoon weggelegd.",
  },
  {
    id: "e3",
    date: "ma 8 mei",
    mood: "blij",
    text: "Wandeling met Mila gemaakt. Veel gelachen. Daarna ademhalingsoefening.",
  },
];

type JournalState = {
  entries: Entry[];
  todayEntryId: string | null;
  upsertToday: (input: { date: string; mood: Mood; text: string }) => void;
};

export const useJournalStore = create<JournalState>()(
  persist(
    (set, get) => ({
      entries: SEED_ENTRIES.map((e) => ({ ...e })),
      todayEntryId: null,
      upsertToday: ({ date, mood, text }) => {
        const id = get().todayEntryId;
        if (id) {
          set((s) => ({
            entries: s.entries.map((e) => (e.id === id ? { ...e, date, mood, text } : e)),
          }));
        } else {
          const newId = "e" + Date.now();
          set((s) => ({
            entries: [{ id: newId, date, mood, text }, ...s.entries],
            todayEntryId: newId,
          }));
        }
      },
    }),
    { name: "powerplant-journal", storage: createJSONStorage(() => AsyncStorage) },
  ),
);
```

- [ ] **Step 4: Run, verify PASS**

- [ ] **Step 5: Commit**

```powershell
git add .
git commit -m "feat(stores): add persisted journal store with mood-typed entries"
```

---

## Task 8: Build the focus store with phase logic (TDD)

**Files:**
- Create: `powerplant/stores/useFocusStore.ts`
- Create: `powerplant/__tests__/stores/useFocusStore.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
// powerplant/__tests__/stores/useFocusStore.test.ts
import { act } from "@testing-library/react-native";
import { useFocusStore } from "../../stores/useFocusStore";

beforeEach(() =>
  useFocusStore.setState({
    dur: 25,
    brk: 5,
    rnds: 4,
    running: false,
    isBreak: false,
    currentRnd: 1,
    remaining: 0,
    total: 0,
    finished: false,
  }),
);

describe("useFocusStore", () => {
  it("starts a focus session in work mode", () => {
    act(() => useFocusStore.getState().start());
    const s = useFocusStore.getState();
    expect(s.running).toBe(true);
    expect(s.isBreak).toBe(false);
    expect(s.currentRnd).toBe(1);
    expect(s.remaining).toBe(25 * 60);
    expect(s.total).toBe(25 * 60);
    expect(s.finished).toBe(false);
  });

  it("tick decrements remaining", () => {
    act(() => useFocusStore.getState().start());
    act(() => useFocusStore.getState().tick());
    expect(useFocusStore.getState().remaining).toBe(25 * 60 - 1);
  });

  it("nextPhase after work goes to break", () => {
    act(() => useFocusStore.getState().start());
    act(() => useFocusStore.getState().nextPhase());
    const s = useFocusStore.getState();
    expect(s.isBreak).toBe(true);
    expect(s.remaining).toBe(5 * 60);
    expect(s.currentRnd).toBe(1);
  });

  it("nextPhase after break advances round and goes back to work", () => {
    act(() => useFocusStore.getState().start());
    act(() => useFocusStore.getState().nextPhase()); // → break
    act(() => useFocusStore.getState().nextPhase()); // → next work
    const s = useFocusStore.getState();
    expect(s.isBreak).toBe(false);
    expect(s.currentRnd).toBe(2);
  });

  it("nextPhase after the last break marks finished", () => {
    useFocusStore.setState({ rnds: 2 });
    act(() => useFocusStore.getState().start());
    act(() => useFocusStore.getState().nextPhase()); // r1 break
    act(() => useFocusStore.getState().nextPhase()); // r2 work
    act(() => useFocusStore.getState().nextPhase()); // r2 break
    act(() => useFocusStore.getState().nextPhase()); // done
    expect(useFocusStore.getState().finished).toBe(true);
    expect(useFocusStore.getState().running).toBe(false);
  });

  it("stop resets the session", () => {
    act(() => useFocusStore.getState().start());
    act(() => useFocusStore.getState().stop());
    expect(useFocusStore.getState().running).toBe(false);
    expect(useFocusStore.getState().remaining).toBe(0);
  });
});
```

- [ ] **Step 2: Run, verify FAIL**

- [ ] **Step 3: Implement**

```ts
// powerplant/stores/useFocusStore.ts
import { create } from "zustand";

type FocusState = {
  dur: number;
  brk: number;
  rnds: number;
  running: boolean;
  isBreak: boolean;
  currentRnd: number;
  remaining: number;
  total: number;
  finished: boolean;

  configure: (dur: number, brk: number) => void;
  setRounds: (n: number) => void;
  start: () => void;
  tick: () => void;
  nextPhase: () => void;
  stop: () => void;
};

export const useFocusStore = create<FocusState>((set, get) => ({
  dur: 25,
  brk: 5,
  rnds: 4,
  running: false,
  isBreak: false,
  currentRnd: 1,
  remaining: 0,
  total: 0,
  finished: false,

  configure: (dur, brk) => set({ dur, brk }),
  setRounds: (n) => set({ rnds: n }),
  start: () => {
    const { dur } = get();
    set({
      running: true,
      isBreak: false,
      currentRnd: 1,
      remaining: dur * 60,
      total: dur * 60,
      finished: false,
    });
  },
  tick: () => set((s) => ({ remaining: Math.max(0, s.remaining - 1) })),
  nextPhase: () => {
    const s = get();
    if (!s.isBreak) {
      set({ isBreak: true, remaining: s.brk * 60, total: s.brk * 60 });
    } else if (s.currentRnd < s.rnds) {
      set({
        isBreak: false,
        currentRnd: s.currentRnd + 1,
        remaining: s.dur * 60,
        total: s.dur * 60,
      });
    } else {
      set({ running: false, finished: true });
    }
  },
  stop: () => set({ running: false, remaining: 0, total: 0, isBreak: false, currentRnd: 1 }),
}));
```

- [ ] **Step 4: Run, verify PASS**

- [ ] **Step 5: Commit**

```powershell
git add .
git commit -m "feat(stores): add focus session store with work/break phase logic"
```

---

## Task 9: Build `DuskBackground`, stars, moon, and hill silhouettes

**Files:**
- Create: `powerplant/components/DuskBackground.tsx`
- Create: `powerplant/components/Star.tsx`

- [ ] **Step 1: Implement `Star.tsx`**

```tsx
// powerplant/components/Star.tsx
import { useEffect } from "react";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

type Props = { top: string; left: string; delayMs?: number };

export function Star({ top, left, delayMs = 0 }: Props) {
  const o = useSharedValue(0.4);
  const s = useSharedValue(0.9);

  useEffect(() => {
    o.value = withDelay(
      delayMs,
      withRepeat(withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.sin) }), -1, true),
    );
    s.value = withDelay(
      delayMs,
      withRepeat(withTiming(1.3, { duration: 1500, easing: Easing.inOut(Easing.sin) }), -1, true),
    );
  }, [delayMs]);

  const style = useAnimatedStyle(() => ({
    opacity: o.value,
    transform: [{ scale: s.value }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          top,
          left,
          width: 2,
          height: 2,
          backgroundColor: "#FFF4C2",
          borderRadius: 1,
        },
        style,
      ]}
    />
  );
}
```

- [ ] **Step 2: Implement `DuskBackground.tsx`**

```tsx
// powerplant/components/DuskBackground.tsx
import { LinearGradient } from "expo-linear-gradient";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { Star } from "./Star";

type Variant = "default" | "warm" | "deep";

const PALETTES: Record<Variant, string[]> = {
  default: ["#A8C8A0", "#7AA37C", "#4E7B58", "#2C5238", "#1B3A2A"],
  warm: ["#C2C29A", "#94A77B", "#5F7E5A", "#38543C", "#1F3826"],
  deep: ["#5C8262", "#3F6B49", "#25422D", "#25422D", "#25422D"],
};

type Props = {
  variant?: Variant;
  showStars?: boolean;
  showMoon?: boolean;
  moonPosition?: { top: number; right?: number; left?: number; size?: number; opacity?: number };
};

export function DuskBackground({
  variant = "default",
  showStars = true,
  showMoon = true,
  moonPosition,
}: Props) {
  const colors = PALETTES[variant];

  return (
    <View pointerEvents="none" className="absolute inset-0">
      <LinearGradient colors={colors} locations={[0, 0.28, 0.6, 0.88, 1]} style={{ flex: 1 }} />

      {showStars && (
        <View className="absolute inset-0">
          <Star top="8%" left="18%" />
          <Star top="14%" left="74%" delayMs={1000} />
          <Star top="22%" left="42%" delayMs={2000} />
          <Star top="10%" left="88%" delayMs={500} />
          <Star top="28%" left="18%" delayMs={1500} />
        </View>
      )}

      {showMoon && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: moonPosition?.top ?? 110,
            right: moonPosition?.right ?? 24,
            left: moonPosition?.left,
            width: moonPosition?.size ?? 140,
            height: moonPosition?.size ?? 140,
            opacity: moonPosition?.opacity ?? 1,
          }}
        >
          <Svg width="100%" height="100%" viewBox="0 0 140 140">
            <Path
              d="M0,70 a70,70 0 1,0 140,0 a70,70 0 1,0 -140,0"
              fill="rgba(255,250,210,0.40)"
            />
          </Svg>
        </View>
      )}

      {/* Hill silhouettes */}
      <View
        pointerEvents="none"
        style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 170 }}
      >
        <Svg width="100%" height={170} viewBox="0 0 390 170" preserveAspectRatio="none">
          <Path d="M0 110 Q60 70 130 90 T260 85 T390 100 L390 170 L0 170 Z" fill="#1B3A2A" opacity={0.55} />
          <Path d="M0 135 Q80 105 160 120 T320 125 T390 135 L390 170 L0 170 Z" fill="#0F2218" opacity={0.78} />
        </Svg>
      </View>
    </View>
  );
}
```

- [ ] **Step 3: Visually verify**

Edit `app/index.tsx`:
```tsx
import { View } from "react-native";
import { DuskBackground } from "../components/DuskBackground";

export default function Index() {
  return (
    <View className="flex-1">
      <DuskBackground />
    </View>
  );
}
```
Run `npm start`, reload. Expected: dusk gradient sky → green hills → silhouette ridges at the bottom, twinkling stars, soft moon glow upper right.

- [ ] **Step 4: Commit**

```powershell
git add .
git commit -m "feat(components): add DuskBackground with stars, moon, and hill silhouettes"
```

---

## Task 10: Build `GlassCard`, `PrimaryButton`, `GhostButton`, `SoftButton`, `Chip`

**Files:**
- Create: `powerplant/components/GlassCard.tsx`
- Create: `powerplant/components/buttons.tsx`
- Create: `powerplant/components/Chip.tsx`

- [ ] **Step 1: Implement `GlassCard.tsx`**

```tsx
// powerplant/components/GlassCard.tsx
import { View, ViewProps } from "react-native";

type Variant = "default" | "warm" | "green" | "strong";

const STYLES: Record<Variant, string> = {
  default: "bg-white/[0.07] border border-white/10 rounded-3xl",
  warm: "bg-yellow/10 border border-yellow/20 rounded-3xl",
  green: "bg-primary-soft/10 border border-primary-soft/25 rounded-3xl",
  strong: "bg-white/10 border border-white/15 rounded-[28px]",
};

export function GlassCard({
  variant = "default",
  className = "",
  children,
  ...rest
}: ViewProps & { variant?: Variant }) {
  return (
    <View className={`${STYLES[variant]} ${className}`} {...rest}>
      {children}
    </View>
  );
}
```

- [ ] **Step 2: Implement `buttons.tsx`**

```tsx
// powerplant/components/buttons.tsx
import { Pressable, PressableProps, Text } from "react-native";

type BtnProps = PressableProps & { label: string; className?: string };

export function PrimaryButton({ label, className = "", ...rest }: BtnProps) {
  return (
    <Pressable
      {...rest}
      className={`bg-primary rounded-3xl py-4 px-5 active:opacity-80 ${className}`}
    >
      <Text className="text-white text-center font-extrabold text-base">{label}</Text>
    </Pressable>
  );
}

export function GhostButton({ label, className = "", ...rest }: BtnProps) {
  return (
    <Pressable
      {...rest}
      className={`bg-white/10 border border-white/15 rounded-3xl py-4 px-5 active:opacity-80 ${className}`}
    >
      <Text className="text-white text-center font-extrabold text-base">{label}</Text>
    </Pressable>
  );
}

export function SoftButton({ label, className = "", ...rest }: BtnProps) {
  return (
    <Pressable
      {...rest}
      className={`bg-white/10 border border-white/15 rounded-2xl py-2.5 px-3.5 active:opacity-80 ${className}`}
    >
      <Text className="text-white text-center font-bold text-xs">{label}</Text>
    </Pressable>
  );
}
```

- [ ] **Step 3: Implement `Chip.tsx`**

```tsx
// powerplant/components/Chip.tsx
import { Pressable, Text } from "react-native";

type Props = { label: string; selected: boolean; onPress: () => void };

export function Chip({ label, selected, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      className={`px-4 py-3 rounded-full border ${
        selected ? "bg-primary border-primary-soft" : "bg-white/10 border-white/15"
      }`}
    >
      <Text className={`font-bold text-sm ${selected ? "text-white" : "text-white/85"}`}>
        {label}
      </Text>
    </Pressable>
  );
}
```

- [ ] **Step 4: Smoke check**

Edit `app/index.tsx`:
```tsx
import { ScrollView, Text, View } from "react-native";
import { DuskBackground } from "../components/DuskBackground";
import { GlassCard } from "../components/GlassCard";
import { GhostButton, PrimaryButton, SoftButton } from "../components/buttons";
import { Chip } from "../components/Chip";

export default function Index() {
  return (
    <View className="flex-1">
      <DuskBackground />
      <ScrollView className="flex-1 px-6 pt-24" contentContainerClassName="gap-4">
        <GlassCard className="p-5">
          <Text className="text-white font-extrabold text-lg">Glass card</Text>
        </GlassCard>
        <GlassCard variant="warm" className="p-5">
          <Text className="text-white font-extrabold text-lg">Warm card</Text>
        </GlassCard>
        <PrimaryButton label="Primary" onPress={() => {}} />
        <GhostButton label="Ghost" onPress={() => {}} />
        <SoftButton label="Soft" onPress={() => {}} />
        <View className="flex-row gap-2 flex-wrap">
          <Chip label="Minder stress" selected onPress={() => {}} />
          <Chip label="Meer bewegen" selected={false} onPress={() => {}} />
        </View>
      </ScrollView>
    </View>
  );
}
```

Run `npm start`. Expected: glass cards visible with translucent fill, buttons render in primary green / ghost / soft, chips show selected vs unselected. Compare side-by-side with `Prototype/Powerplan(t).html`.

- [ ] **Step 5: Commit**

```powershell
git add .
git commit -m "feat(components): add GlassCard, Primary/Ghost/Soft buttons, and Chip"
```

---

## Task 11: Build `Mascot` (Sprout) SVG component

**Files:**
- Create: `powerplant/components/Mascot.tsx`

- [ ] **Step 1: Implement (port of `#mascot-svg` template, animated)**

```tsx
// powerplant/components/Mascot.tsx
import { useEffect } from "react";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Ellipse, G, Line, Path } from "react-native-svg";

type Props = { size?: number; breathing?: "off" | "fast" | "slow" };

export function Mascot({ size = 100, breathing = "off" }: Props) {
  const scale = useSharedValue(1);
  useEffect(() => {
    if (breathing === "off") return;
    const dur = breathing === "fast" ? 4800 : 7000;
    scale.value = withRepeat(
      withTiming(1.04, { duration: dur / 2, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [breathing]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[{ width: size, height: size * 1.1 }, style]}>
      <Svg viewBox="0 0 100 110" width="100%" height="100%">
        <Ellipse cx="50" cy="92" rx="26" ry="7" fill="#6BA235" />
        <Ellipse cx="50" cy="90" rx="26" ry="6" fill="#7CB342" />
        <Path
          d="M50 22 C30 22 22 42 22 60 C22 78 34 86 50 86 C66 86 78 78 78 60 C78 42 70 22 50 22 Z"
          fill="#7CB342"
        />
        <Path
          d="M34 42 C30 50 30 60 34 68 C38 60 38 50 34 42 Z"
          fill="#9BCE5C"
          opacity={0.55}
        />
        <Ellipse cx="26" cy="78" rx="9" ry="5" fill="#6BA235" transform="rotate(-15 26 78)" />
        <Ellipse cx="74" cy="78" rx="9" ry="5" fill="#6BA235" transform="rotate(15 74 78)" />
        <G>
          <Path d="M50 22 C49 16 45 12 47 6 C50 9 53 14 52 22 Z" fill="#2E5D3A" />
          <Path d="M50 22 C51 16 55 12 53 6 C50 9 47 14 48 22 Z" fill="#4F7F3F" />
          <Line x1="50" y1="22" x2="50" y2="14" stroke="#2E5D3A" strokeWidth="0.8" />
        </G>
        <Path
          d="M37 52 Q41 56 45 52"
          stroke="#2E5D3A"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
        />
        <Path
          d="M55 52 Q59 56 63 52"
          stroke="#2E5D3A"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
        />
        <Ellipse cx="34" cy="62" rx="3.5" ry="2.2" fill="#F4A6A0" opacity={0.55} />
        <Ellipse cx="66" cy="62" rx="3.5" ry="2.2" fill="#F4A6A0" opacity={0.55} />
        <Path
          d="M44 64 Q50 70 56 64"
          stroke="#2E5D3A"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
        />
      </Svg>
    </Animated.View>
  );
}
```

- [ ] **Step 2: Visually verify**

Replace `app/index.tsx`:
```tsx
import { View } from "react-native";
import { DuskBackground } from "../components/DuskBackground";
import { Mascot } from "../components/Mascot";

export default function Index() {
  return (
    <View className="flex-1 items-center justify-center">
      <DuskBackground />
      <Mascot size={160} breathing="slow" />
    </View>
  );
}
```
Run `npm start`. Expected: a green Sprout mascot, gently breathing (scale 1 ↔ 1.04 every ~7s) over the dusk background.

- [ ] **Step 3: Commit**

```powershell
git add .
git commit -m "feat(components): add Sprout mascot SVG with breathing animation"
```

---

## Task 12: Build `Tree` component with 7 stages

**Files:**
- Create: `powerplant/components/Tree.tsx`

- [ ] **Step 1: Implement (port of `#tree-svg` template + per-stage scale)**

```tsx
// powerplant/components/Tree.tsx
import { useEffect } from "react";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Ellipse, G, Path } from "react-native-svg";

type Props = { size?: number; stage?: 1 | 2 | 3 | 4 | 5 | 6 | 7; sway?: boolean };

// Linear scale of the foliage. Stage 7 = full size; stage 1 = sapling.
const STAGE_SCALE: Record<number, number> = {
  1: 0.35,
  2: 0.5,
  3: 0.7,
  4: 0.82,
  5: 0.92,
  6: 0.97,
  7: 1,
};

export function Tree({ size = 200, stage = 3, sway = true }: Props) {
  const rot = useSharedValue(0);
  useEffect(() => {
    if (!sway) return;
    rot.value = withRepeat(
      withSequence(
        withTiming(-1, { duration: 3000, easing: Easing.inOut(Easing.sin) }),
        withTiming(1, { duration: 3000, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      true,
    );
  }, [sway]);

  const style = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rot.value}deg` }],
  }));

  const s = STAGE_SCALE[stage];

  return (
    <Animated.View style={[{ width: size, height: size * 1.2 }, style]}>
      <Svg viewBox="0 0 200 240" width="100%" height="100%">
        <Ellipse cx="100" cy="228" rx="64" ry="6" fill="#000" opacity={0.25} />
        <Path
          d="M92 228 C90 200 88 170 94 140 C98 120 100 105 100 90 C100 105 102 120 106 140 C112 170 110 200 108 228 Z"
          fill="#8B6F47"
        />
        <Path
          d="M100 228 C100 200 100 170 100 140 C100 120 100 105 100 90 L100 228 Z"
          fill="#6F5638"
          opacity={0.5}
        />
        <G origin="100 100" scale={s}>
          <Path
            d="M100 130 Q86 122 76 116"
            stroke="#8B6F47"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M100 124 Q116 116 128 110"
            stroke="#8B6F47"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
          <Circle cx="100" cy="92" r="44" fill="#7CB342" />
          <Circle cx="72" cy="108" r="32" fill="#6BA235" />
          <Circle cx="130" cy="106" r="32" fill="#8FC85A" />
          <Circle cx="100" cy="70" r="28" fill="#9BCE5C" />
          <Circle cx="86" cy="100" r="22" fill="#7CB342" />
          <Circle cx="118" cy="96" r="24" fill="#6BA235" />
          <Circle cx="60" cy="92" r="18" fill="#7CB342" />
          <Circle cx="140" cy="86" r="20" fill="#8FC85A" />
          <Circle cx="116" cy="74" r="7" fill="#C2E58E" opacity={0.7} />
          <Circle cx="80" cy="86" r="5" fill="#C2E58E" opacity={0.6} />
          <Circle cx="98" cy="58" r="4" fill="#C2E58E" opacity={0.5} />
        </G>
      </Svg>
    </Animated.View>
  );
}
```

- [ ] **Step 2: Visually verify**

Replace `app/index.tsx`:
```tsx
import { View } from "react-native";
import { DuskBackground } from "../components/DuskBackground";
import { Tree } from "../components/Tree";

export default function Index() {
  return (
    <View className="flex-1 items-center justify-end pb-20">
      <DuskBackground />
      <Tree size={220} stage={3} />
    </View>
  );
}
```
Run `npm start`. Expected: a stylised tree with foliage swaying gently. Try `stage={1}` and `stage={7}` to confirm the foliage grows/shrinks.

- [ ] **Step 3: Commit**

```powershell
git add .
git commit -m "feat(components): add Tree SVG with 7 growth stages and sway"
```

---

## Task 13: Build `ProgressRing` component

**Files:**
- Create: `powerplant/components/ProgressRing.tsx`

- [ ] **Step 1: Implement**

```tsx
// powerplant/components/ProgressRing.tsx
import Animated, {
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";
import { useEffect } from "react";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Props = {
  size: number;
  strokeWidth?: number;
  progress: number; // 0..1
  color?: string;
  trackColor?: string;
};

export function ProgressRing({
  size,
  strokeWidth = 3,
  progress,
  color = "#9BCE5C",
  trackColor = "rgba(255,255,255,0.10)",
}: Props) {
  const r = size / 2 - strokeWidth * 2;
  const circumference = 2 * Math.PI * r;
  const offset = useSharedValue(circumference);

  useEffect(() => {
    offset.value = withTiming(circumference * (1 - Math.max(0, Math.min(1, progress))), {
      duration: 600,
    });
  }, [progress, circumference]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: offset.value,
  }));

  const cx = size / 2;

  return (
    <Svg width={size} height={size}>
      <Circle cx={cx} cy={cx} r={r} stroke={trackColor} strokeWidth={strokeWidth} fill="none" />
      <AnimatedCircle
        cx={cx}
        cy={cx}
        r={r}
        stroke={color}
        strokeWidth={strokeWidth + 1}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={circumference}
        animatedProps={animatedProps}
        transform={`rotate(-90 ${cx} ${cx})`}
      />
    </Svg>
  );
}
```

- [ ] **Step 2: Visually verify**

Replace `app/index.tsx`:
```tsx
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { DuskBackground } from "../components/DuskBackground";
import { ProgressRing } from "../components/ProgressRing";

export default function Index() {
  const [p, setP] = useState(0.4);
  return (
    <View className="flex-1 items-center justify-center">
      <DuskBackground />
      <ProgressRing size={240} progress={p} />
      <Pressable onPress={() => setP((x) => (x >= 1 ? 0 : x + 0.1))} className="mt-6 px-4 py-2 bg-primary rounded-full">
        <Text className="text-white font-bold">+ 10%</Text>
      </Pressable>
    </View>
  );
}
```
Run `npm start`. Tap "+ 10%" and confirm the ring animates smoothly.

- [ ] **Step 3: Commit**

```powershell
git add .
git commit -m "feat(components): add animated ProgressRing"
```

---

## Task 14: Build the fake `StatusBar`, `TaskRow`, and `MoodPicker`

**Files:**
- Create: `powerplant/components/FakeStatusBar.tsx`
- Create: `powerplant/components/TaskRow.tsx`
- Create: `powerplant/components/MoodPicker.tsx`

- [ ] **Step 1: `FakeStatusBar.tsx`**

```tsx
// powerplant/components/FakeStatusBar.tsx
import { Text, View } from "react-native";

export function FakeStatusBar() {
  return (
    <View className="px-7 pt-3 pb-1 flex-row justify-between items-center">
      <Text className="text-white/90 font-bold text-sm">9:41</Text>
      <Text className="text-white/90 font-bold text-sm">●●●</Text>
    </View>
  );
}
```

- [ ] **Step 2: `TaskRow.tsx`**

```tsx
// powerplant/components/TaskRow.tsx
import { useEffect } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";

type Props = {
  label: string;
  sub: string;
  time: string;
  done: boolean;
  onToggle: () => void;
};

export function TaskRow({ label, sub, time, done, onToggle }: Props) {
  const floatY = useSharedValue(0);
  const floatO = useSharedValue(0);

  useEffect(() => {
    // run +10 float only when toggling on; reset on done=false
    if (done) {
      floatO.value = 0;
      floatO.value = withSequence(
        withTiming(1, { duration: 200 }),
        withTiming(0, { duration: 900 }),
      );
      floatY.value = 0;
      floatY.value = withTiming(-40, { duration: 1100 });
    }
  }, [done]);

  const floatStyle = useAnimatedStyle(() => ({
    opacity: floatO.value,
    transform: [{ translateY: floatY.value }],
  }));

  return (
    <Pressable onPress={onToggle} className="flex-row items-center gap-3 py-1.5">
      <View
        className={`w-6 h-6 rounded-full border-2 items-center justify-center ${
          done ? "bg-primary border-primary" : "border-white/30 bg-transparent"
        }`}
      >
        {done && (
          <View
            className="w-1.5 h-3 border-r-2 border-b-2 border-white"
            style={{ transform: [{ rotate: "45deg" }, { translateY: -2 }] }}
          />
        )}
      </View>
      <View className="flex-1">
        <Text className="text-white font-semibold text-sm">{label}</Text>
        <Text className="text-white/55 text-xs">{sub}</Text>
      </View>
      <Text className="text-white/65 font-bold text-xs tabular-nums">{time}</Text>
      <Animated.Text
        style={[
          {
            position: "absolute",
            right: 10,
            color: "#9BCE5C",
            fontWeight: "800",
            fontSize: 14,
            textShadowColor: "rgba(155,206,92,0.6)",
            textShadowRadius: 12,
          },
          floatStyle,
        ]}
      >
        +10
      </Animated.Text>
    </Pressable>
  );
}
```

- [ ] **Step 3: `MoodPicker.tsx`**

```tsx
// powerplant/components/MoodPicker.tsx
import { Pressable, Text, View } from "react-native";
import type { Mood } from "../stores/useJournalStore";

const MOODS: { key: Mood; emoji: string; label: string }[] = [
  { key: "moe", emoji: "😴", label: "Moe" },
  { key: "onrustig", emoji: "😣", label: "Onrustig" },
  { key: "rustig", emoji: "😌", label: "Rustig" },
  { key: "blij", emoji: "🙂", label: "Blij" },
  { key: "dankbaar", emoji: "🌿", label: "Dankbaar" },
];

type Props = { value: Mood | null; onChange: (m: Mood) => void };

export function MoodPicker({ value, onChange }: Props) {
  return (
    <View className="flex-row gap-1 bg-white/[0.07] border border-white/10 rounded-2xl p-2">
      {MOODS.map((m) => {
        const selected = value === m.key;
        return (
          <Pressable
            key={m.key}
            onPress={() => onChange(m.key)}
            className="flex-1 items-center py-2.5 rounded-2xl"
          >
            <View
              className={`w-10 h-10 rounded-full items-center justify-center border ${
                selected ? "bg-yellow/20 border-yellow" : "bg-white/[0.07] border-white/10"
              }`}
            >
              <Text style={{ fontSize: 22 }}>{m.emoji}</Text>
            </View>
            <Text
              className={`text-[10px] font-bold mt-1 ${
                selected ? "text-yellow" : "text-white/55"
              }`}
            >
              {m.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
```

- [ ] **Step 4: Commit**

```powershell
git add .
git commit -m "feat(components): add FakeStatusBar, TaskRow with +10 float, and MoodPicker"
```

---

## Task 15: Set up the navigation gate and tab layout

**Files:**
- Modify: `powerplant/app/_layout.tsx`
- Modify: `powerplant/app/index.tsx`
- Create: `powerplant/app/(tabs)/_layout.tsx`
- Create: `powerplant/app/(tabs)/home.tsx`
- Create: `powerplant/app/(tabs)/planning.tsx`
- Create: `powerplant/app/(tabs)/tree.tsx`
- Create: `powerplant/app/(tabs)/rust.tsx`
- Create: `powerplant/app/(tabs)/settings.tsx`
- Create: `powerplant/app/onboarding.tsx`

- [ ] **Step 1: Root layout gates onboarding vs main app**

```tsx
// powerplant/app/_layout.tsx
import "../global.css";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { useAppFonts } from "../hooks/useAppFonts";
import { useUserStore } from "../stores/useUserStore";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useAppFonts();
  const hasHydrated = useUserStore((s) => s.hasHydrated);

  useEffect(() => {
    if (fontsLoaded && hasHydrated) SplashScreen.hideAsync();
  }, [fontsLoaded, hasHydrated]);

  if (!fontsLoaded || !hasHydrated) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="focus" />
      <Stack.Screen name="dagboek" />
      <Stack.Screen name="meditation" options={{ presentation: "modal" }} />
      <Stack.Screen name="breathing" options={{ presentation: "modal" }} />
    </Stack>
  );
}
```

- [ ] **Step 2: `app/index.tsx` redirects based on onboarding**

```tsx
// powerplant/app/index.tsx
import { Redirect } from "expo-router";
import { useUserStore } from "../stores/useUserStore";

export default function Index() {
  const hasOnboarded = useUserStore((s) => s.hasOnboarded);
  return <Redirect href={hasOnboarded ? "/(tabs)/home" : "/onboarding"} />;
}
```

- [ ] **Step 3: Tabs layout with the prototype's pill-shaped bar**

```tsx
// powerplant/app/(tabs)/_layout.tsx
import { Tabs } from "expo-router";
import { Text, View } from "react-native";

function tabIcon(label: string, focused: boolean) {
  return (
    <View className="items-center" style={{ paddingTop: 6 }}>
      <Text className={`text-[10px] font-bold ${focused ? "text-white" : "text-white/55"}`}>
        {label}
      </Text>
      <View
        className={`mt-1 w-1 h-1 rounded-full ${focused ? "bg-primary-soft" : "bg-transparent"}`}
      />
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          position: "absolute",
          bottom: 16,
          left: 16,
          right: 16,
          height: 60,
          borderRadius: 28,
          backgroundColor: "rgba(18,30,22,0.85)",
          borderTopWidth: 0,
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.12)",
        },
      }}
    >
      <Tabs.Screen name="home" options={{ tabBarIcon: ({ focused }) => tabIcon("Vandaag", focused) }} />
      <Tabs.Screen name="planning" options={{ tabBarIcon: ({ focused }) => tabIcon("Planning", focused) }} />
      <Tabs.Screen name="tree" options={{ tabBarIcon: ({ focused }) => tabIcon("Mijn boom", focused) }} />
      <Tabs.Screen name="rust" options={{ tabBarIcon: ({ focused }) => tabIcon("Rust", focused) }} />
      <Tabs.Screen name="settings" options={{ tabBarIcon: ({ focused }) => tabIcon("Meer", focused) }} />
    </Tabs>
  );
}
```

- [ ] **Step 4: Create stub screens to make navigation work**

For each of `home.tsx`, `planning.tsx`, `tree.tsx`, `rust.tsx`, `settings.tsx`, `onboarding.tsx`, write a stub like:

```tsx
// powerplant/app/(tabs)/home.tsx (and similar for others)
import { Text, View } from "react-native";
import { DuskBackground } from "../../components/DuskBackground";
import { FakeStatusBar } from "../../components/FakeStatusBar";

export default function Home() {
  return (
    <View className="flex-1">
      <DuskBackground />
      <FakeStatusBar />
      <View className="flex-1 items-center justify-center">
        <Text className="text-white text-2xl font-extrabold">Vandaag</Text>
      </View>
    </View>
  );
}
```

For onboarding.tsx use:
```tsx
import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { DuskBackground } from "../components/DuskBackground";
import { useUserStore } from "../stores/useUserStore";

export default function Onboarding() {
  const finish = useUserStore((s) => s.finishOnboarding);
  return (
    <View className="flex-1 items-center justify-center">
      <DuskBackground variant="warm" />
      <Text className="text-white text-2xl font-extrabold mb-4">Onboarding placeholder</Text>
      <Pressable
        onPress={() => {
          finish();
          router.replace("/(tabs)/home");
        }}
        className="bg-primary px-5 py-3 rounded-2xl"
      >
        <Text className="text-white font-extrabold">Klaar</Text>
      </Pressable>
    </View>
  );
}
```

- [ ] **Step 5: Verify nav flow**

Run `npm start`. Expected: first launch shows the onboarding placeholder. Tap "Klaar" → tabs appear with five entries, switching between them shows each stub screen. Force-quit and reopen — you should land directly on Home (state persisted).

- [ ] **Step 6: Commit**

```powershell
git add .
git commit -m "feat(nav): add onboarding gate and bottom-tab layout with five tabs"
```

---

## Task 16: Implement Onboarding (3 steps)

**Files:**
- Modify: `powerplant/app/onboarding.tsx`

- [ ] **Step 1: Replace the placeholder with the full 3-step flow**

```tsx
// powerplant/app/onboarding.tsx
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Chip } from "../components/Chip";
import { DuskBackground } from "../components/DuskBackground";
import { FakeStatusBar } from "../components/FakeStatusBar";
import { Mascot } from "../components/Mascot";
import { PrimaryButton } from "../components/buttons";
import { GlassCard } from "../components/GlassCard";
import { useUserStore } from "../stores/useUserStore";

const GOAL_OPTIONS = [
  "Meer bewegen",
  "Betere slaap",
  "Minder stress",
  "Schooldoelen",
  "Meer rust nemen",
  "Beter focussen",
];

export default function Onboarding() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const name = useUserStore((s) => s.name);
  const goals = useUserStore((s) => s.goals);
  const bedH = useUserStore((s) => s.bedH);
  const bedM = useUserStore((s) => s.bedM);
  const setName = useUserStore((s) => s.setName);
  const toggleGoal = useUserStore((s) => s.toggleGoal);
  const bumpHour = useUserStore((s) => s.bumpHour);
  const bumpMin = useUserStore((s) => s.bumpMin);
  const finish = useUserStore((s) => s.finishOnboarding);

  const done = () => {
    finish();
    router.replace("/(tabs)/home");
  };

  return (
    <View className="flex-1">
      <DuskBackground variant="warm" />
      <FakeStatusBar />

      {/* Progress dots */}
      <View className="px-6 pt-2 flex-row items-center justify-between">
        <View className="flex-row gap-1.5">
          {[1, 2, 3].map((i) => (
            <View
              key={i}
              className={`h-1.5 w-8 rounded-full ${
                i <= step ? "bg-primary-soft" : "bg-white/15"
              }`}
            />
          ))}
        </View>
        {step < 3 && (
          <Pressable onPress={done}>
            <Text className="text-white/55 text-sm font-bold">Overslaan</Text>
          </Pressable>
        )}
      </View>

      <ScrollView contentContainerClassName="px-6 pt-4 pb-10 flex-1 justify-between">
        {step === 1 && (
          <View className="items-center justify-center flex-1">
            <Mascot size={140} breathing="slow" />
            <Text className="text-white text-3xl font-extrabold mt-6 text-center">
              Hoi! Ik ben Sprout 🌱
            </Text>
            <Text className="text-white/70 text-lg mt-2 mb-6">Hoe heet jij?</Text>
            <TextInput
              defaultValue={name}
              onChangeText={setName}
              placeholder="Jouw naam"
              placeholderTextColor="rgba(255,255,255,0.35)"
              autoCapitalize="words"
              className="w-full bg-white/10 border-2 border-white/15 rounded-2xl px-5 py-4 text-lg text-white font-bold text-center"
            />
          </View>
        )}

        {step === 2 && (
          <View className="flex-1">
            <Mascot size={64} breathing="off" />
            <Text className="text-white text-2xl font-extrabold mt-4">
              Waar wil jij aan werken?
            </Text>
            <Text className="text-white/65 mt-1 mb-6">
              Kies wat bij je past. Je kunt het later aanpassen.
            </Text>
            <View className="flex-row flex-wrap gap-2.5">
              {GOAL_OPTIONS.map((g) => (
                <Chip
                  key={g}
                  label={g}
                  selected={goals.includes(g)}
                  onPress={() => toggleGoal(g)}
                />
              ))}
            </View>
          </View>
        )}

        {step === 3 && (
          <View className="flex-1">
            <Mascot size={64} breathing="off" />
            <Text className="text-white text-2xl font-extrabold mt-4">
              Hoe laat wil je meestal naar bed?
            </Text>
            <Text className="text-white/65 mt-1 mb-6">
              We gebruiken dit alleen om je rustig richting bedtijd te begeleiden.
            </Text>
            <GlassCard className="p-6 flex-row items-center justify-center gap-3">
              <View className="items-center">
                <Pressable onPress={() => bumpHour(1)}>
                  <Text className="text-white/50 text-xl">▴</Text>
                </Pressable>
                <Text className="text-white text-5xl font-extrabold tabular-nums">
                  {String(bedH).padStart(2, "0")}
                </Text>
                <Pressable onPress={() => bumpHour(-1)}>
                  <Text className="text-white/50 text-xl">▾</Text>
                </Pressable>
              </View>
              <Text className="text-white text-5xl font-extrabold -mt-2">:</Text>
              <View className="items-center">
                <Pressable onPress={() => bumpMin(15)}>
                  <Text className="text-white/50 text-xl">▴</Text>
                </Pressable>
                <Text className="text-white text-5xl font-extrabold tabular-nums">
                  {String(bedM).padStart(2, "0")}
                </Text>
                <Pressable onPress={() => bumpMin(-15)}>
                  <Text className="text-white/50 text-xl">▾</Text>
                </Pressable>
              </View>
            </GlassCard>
            <Text className="text-white/55 text-center mt-3">🌙 Bedtijd</Text>
          </View>
        )}

        <View className="mt-6">
          <PrimaryButton
            label={step < 3 ? "Verder" : "Klaar"}
            onPress={() => (step < 3 ? setStep(((step + 1) as 1 | 2 | 3)) : done())}
          />
        </View>
      </ScrollView>
    </View>
  );
}
```

- [ ] **Step 2: Verify**

Run `npm start`. Clear the app's data (uninstall + reinstall on emulator, or wipe AsyncStorage via `npx expo start --clear`). Expected: Onboarding step 1 with name input + Sprout mascot, "Verder" advances to goal chips, "Verder" again to bedtime picker, "Klaar" lands on home. Reopen — lands on home directly.

- [ ] **Step 3: Commit**

```powershell
git add .
git commit -m "feat(onboarding): implement 3-step name + goals + bedtime onboarding"
```

---

## Task 17: Implement Home (Vandaag)

**Files:**
- Modify: `powerplant/app/(tabs)/home.tsx`

- [ ] **Step 1: Implement**

```tsx
// powerplant/app/(tabs)/home.tsx
import { router } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { DuskBackground } from "../../components/DuskBackground";
import { FakeStatusBar } from "../../components/FakeStatusBar";
import { GhostButton, PrimaryButton } from "../../components/buttons";
import { GlassCard } from "../../components/GlassCard";
import { Mascot } from "../../components/Mascot";
import { ProgressRing } from "../../components/ProgressRing";
import { TaskRow } from "../../components/TaskRow";
import { Tree } from "../../components/Tree";
import { useTasksStore } from "../../stores/useTasksStore";
import { useUserStore } from "../../stores/useUserStore";

export default function Home() {
  const name = useUserStore((s) => s.name);
  const points = useUserStore((s) => s.points);
  const ringProgress = useUserStore((s) => s.ringProgress);
  const treeStage = useUserStore((s) => s.treeStage);
  const bedH = useUserStore((s) => s.bedH);
  const bedM = useUserStore((s) => s.bedM);
  const addPoints = useUserStore((s) => s.addPoints);

  const tasks = useTasksStore((s) => s.today);
  const toggleTask = useTasksStore((s) => s.toggleTask);

  const onToggle = (id: string) => {
    const wasDone = tasks.find((t) => t.id === id)?.done;
    toggleTask(id);
    addPoints(wasDone ? -10 : 10, wasDone ? -0.06 : 0.06);
  };

  const bed = `${String(bedH).padStart(2, "0")}:${String(bedM).padStart(2, "0")}`;

  return (
    <View className="flex-1">
      <DuskBackground />
      <FakeStatusBar />

      <View className="px-6 pt-2 flex-row justify-between items-center">
        <View>
          <Text className="text-white/55 text-xs font-bold uppercase tracking-widest">
            Goedemorgen
          </Text>
          <Text className="text-white text-2xl font-extrabold">Hoi, {name || "Vriend"}</Text>
        </View>
        <Mascot size={42} breathing="off" />
      </View>
      <Text className="text-white/65 px-6 mt-1">
        Vandaag werk je rustig aan jouw doelen.
      </Text>

      <ScrollView
        contentContainerClassName="px-5 pt-4 pb-32"
        showsVerticalScrollIndicator={false}
      >
        {/* Tree hero */}
        <GlassCard variant="strong" className="p-5 mb-5">
          <Text className="absolute top-4 left-5 text-xs font-bold text-white/70">
            🌿 Jonge boom
          </Text>
          <Text className="absolute top-4 right-5 text-xs font-bold text-yellow bg-yellow/10 border border-yellow/25 px-2.5 py-1 rounded-full">
            Stadium {treeStage} / 7
          </Text>
          <View className="h-[260px] items-center justify-end mt-6">
            <View style={{ position: "absolute", top: 10 }}>
              <ProgressRing size={240} progress={ringProgress} />
            </View>
            <View style={{ position: "absolute", bottom: 0 }}>
              <Tree size={200} stage={treeStage as 1 | 2 | 3 | 4 | 5 | 6 | 7} />
            </View>
            <View style={{ position: "absolute", bottom: 2, right: 4 }}>
              <Mascot size={78} breathing="slow" />
            </View>
          </View>
          <View className="absolute bottom-5 left-5 bg-white/15 border border-white/15 rounded-full px-3 py-1.5">
            <Text className="text-white text-sm font-bold tabular-nums">{points} punten</Text>
          </View>
        </GlassCard>

        {/* Today list */}
        <GlassCard className="p-5 mb-4">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-white font-extrabold">Vandaag</Text>
            <Text className="text-white/55 text-xs font-bold">do · 11 mei</Text>
          </View>
          {tasks.map((t) => (
            <TaskRow
              key={t.id}
              label={t.label}
              sub={t.sub}
              time={t.time}
              done={t.done}
              onToggle={() => onToggle(t.id)}
            />
          ))}
        </GlassCard>

        {/* Bedtime */}
        <GlassCard variant="warm" className="p-4 mb-4 flex-row items-center gap-3">
          <View className="w-10 h-10 rounded-full bg-yellow/25 items-center justify-center">
            <Text style={{ fontSize: 18 }}>🌙</Text>
          </View>
          <View className="flex-1">
            <Text className="text-white text-sm font-bold">Bedtijd vanavond</Text>
            <Text className="text-white/65 text-xs">We dimmen alles vanaf 22:30</Text>
          </View>
          <Text className="text-yellow text-lg font-extrabold tabular-nums">{bed}</Text>
        </GlassCard>

        {/* CTAs */}
        <View className="flex-row gap-3 mt-1">
          <View className="flex-1">
            <GhostButton label="+ Doel toevoegen" onPress={() => router.push("/(tabs)/planning")} />
          </View>
          <View className="flex-1">
            <PrimaryButton label="▶ Start focusblok" onPress={() => router.push("/focus/setup")} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
```

- [ ] **Step 2: Verify**

Run `npm start`. On Home: greeting with name from onboarding, tree hero with mascot + ring + points pill, three tasks (Wandeling/Studeerblok/Rustmoment), bedtime card showing your chosen time, two CTAs. Tap a task — checkmark toggles, +10 floats up, points and ring update. Reopen the app — done state persists.

- [ ] **Step 3: Commit**

```powershell
git add .
git commit -m "feat(home): implement Vandaag screen with tasks, tree, ring, and CTAs"
```

---

## Task 18: Implement Planning

**Files:**
- Modify: `powerplant/app/(tabs)/planning.tsx`

- [ ] **Step 1: Implement**

```tsx
// powerplant/app/(tabs)/planning.tsx
import { ScrollView, Text, View } from "react-native";
import { DuskBackground } from "../../components/DuskBackground";
import { FakeStatusBar } from "../../components/FakeStatusBar";
import { GlassCard } from "../../components/GlassCard";
import { Mascot } from "../../components/Mascot";
import { SoftButton } from "../../components/buttons";
import { useUserStore } from "../../stores/useUserStore";

type Block = { time: string; label: string; sub: string; emoji: string; tone: "primary" | "bark" | "warm" | "neutral" };

const TIMELINE: Block[] = [
  { time: "08:30", label: "Wandeling", sub: "15 min", emoji: "🚶", tone: "primary" },
  { time: "10:00", label: "School", sub: "tot 12:30", emoji: "📚", tone: "bark" },
  { time: "13:00", label: "Studeerblok", sub: "45 min focus", emoji: "🎯", tone: "primary" },
  { time: "17:30", label: "Eten", sub: "rustig moment", emoji: "🍽️", tone: "neutral" },
  { time: "20:30", label: "Rustmoment", sub: "ademen · 10 min", emoji: "🧘", tone: "warm" },
];

const TONE_BG: Record<Block["tone"], string> = {
  primary: "bg-primary-soft/15 border border-primary-soft/25",
  bark: "bg-bark/20 border border-bark/25",
  warm: "bg-yellow/15 border border-yellow/25",
  neutral: "bg-white/[0.06] border border-white/10",
};

export default function Planning() {
  const goals = useUserStore((s) => s.goals);

  return (
    <View className="flex-1">
      <DuskBackground />
      <FakeStatusBar />

      <View className="px-6 pt-2 flex-row justify-between items-center mb-2">
        <Text className="text-white text-2xl font-extrabold">Planning</Text>
        <Mascot size={36} />
      </View>

      <ScrollView contentContainerClassName="px-5 pt-2 pb-32">
        <Text className="text-white/55 text-xs font-bold uppercase tracking-widest mb-2 px-1">
          Mijn doelen
        </Text>
        <GlassCard className="p-4 mb-5">
          {goals.map((g, i) => (
            <View
              key={g}
              className={`flex-row items-center gap-3 py-2 ${
                i < goals.length - 1 ? "border-b border-white/10" : ""
              }`}
            >
              <View className="w-6 h-6 rounded-full bg-primary border-2 border-primary" />
              <Text className="text-white text-sm font-semibold flex-1">{g}</Text>
              <Text className="text-white/45 text-xs">deze week</Text>
            </View>
          ))}
          <View className="flex-row items-center gap-3 py-3 border-t border-white/10 mt-1">
            <View className="w-6 h-6 rounded-full bg-white/15 items-center justify-center">
              <Text className="text-white font-bold">+</Text>
            </View>
            <Text className="text-white/65 text-sm font-bold">Doel toevoegen</Text>
          </View>
        </GlassCard>

        <View className="flex-row items-center gap-2 px-1 mb-2">
          <Text className="text-white/55 text-xs font-bold uppercase tracking-widest">
            Dagindeling
          </Text>
          <View className="bg-primary-soft/20 border border-primary-soft/30 px-1.5 py-0.5 rounded">
            <Text className="text-primary-soft text-[10px] font-bold">AI</Text>
          </View>
          <Text className="text-white/40 text-xs">— gemaakt voor jou</Text>
        </View>

        <GlassCard className="p-5 mb-5">
          {TIMELINE.map((b, i) => (
            <View key={b.time} className="flex-row items-center gap-3 mb-4 last:mb-0">
              <Text className="w-10 text-white/55 text-xs font-bold tabular-nums">{b.time}</Text>
              <View className="w-3 h-3 rounded-full bg-primary-soft" />
              <View className={`flex-1 rounded-2xl px-3.5 py-2.5 flex-row items-center justify-between ${TONE_BG[b.tone]}`}>
                <View className="flex-row items-center gap-2.5">
                  <View className="w-7 h-7 rounded-lg bg-white/10 items-center justify-center">
                    <Text>{b.emoji}</Text>
                  </View>
                  <View>
                    <Text className="text-white text-sm font-bold">{b.label}</Text>
                    <Text className="text-white/55 text-[11px]">{b.sub}</Text>
                  </View>
                </View>
                <Text className="text-white/30 text-lg">⋮⋮</Text>
              </View>
            </View>
          ))}
        </GlassCard>

        <GlassCard variant="warm" className="p-4 mb-5 flex-row items-start gap-3">
          <Text style={{ fontSize: 22 }}>💡</Text>
          <View className="flex-1">
            <Text className="text-white text-sm font-semibold mb-2">
              Je planning is best vol. Zullen we het studeerblok inkorten?
            </Text>
            <View className="flex-row gap-2">
              <View className="bg-yellow rounded-xl px-3 py-2">
                <Text className="text-deep text-xs font-bold">Verplaatsen</Text>
              </View>
              <SoftButton label="Laat zo" onPress={() => {}} />
            </View>
          </View>
        </GlassCard>

        <Text className="text-center text-white/45 text-xs px-6">
          Je kunt alles aanpassen — niets is verplicht.
        </Text>
      </ScrollView>
    </View>
  );
}
```

- [ ] **Step 2: Verify**

Run `npm start`. Switch to Planning tab. Expected: goal list shows the goals you chose in onboarding, the day timeline matches the prototype, AI suggestion card visible.

- [ ] **Step 3: Commit**

```powershell
git add .
git commit -m "feat(planning): implement goals + AI day timeline + suggestion card"
```

---

## Task 19: Implement Focus setup and running

**Files:**
- Create: `powerplant/app/focus/_layout.tsx`
- Create: `powerplant/app/focus/setup.tsx`
- Create: `powerplant/app/focus/running.tsx`

- [ ] **Step 1: Focus stack layout**

```tsx
// powerplant/app/focus/_layout.tsx
import { Stack } from "expo-router";

export default function FocusLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="setup" />
      <Stack.Screen name="running" options={{ presentation: "fullScreenModal", gestureEnabled: false }} />
    </Stack>
  );
}
```

- [ ] **Step 2: `focus/setup.tsx`**

```tsx
// powerplant/app/focus/setup.tsx
import { router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { DuskBackground } from "../../components/DuskBackground";
import { FakeStatusBar } from "../../components/FakeStatusBar";
import { GlassCard } from "../../components/GlassCard";
import { Mascot } from "../../components/Mascot";
import { PrimaryButton } from "../../components/buttons";
import { useFocusStore } from "../../stores/useFocusStore";

const DURATIONS = [
  { dur: 25, brk: 5, label: "25 / 5", note: "klassiek" },
  { dur: 50, brk: 10, label: "50 / 10", note: "lang" },
  { dur: 15, brk: 3, label: "Eigen", note: "15 / 3" },
];

export default function FocusSetup() {
  const dur = useFocusStore((s) => s.dur);
  const brk = useFocusStore((s) => s.brk);
  const rnds = useFocusStore((s) => s.rnds);
  const configure = useFocusStore((s) => s.configure);
  const setRounds = useFocusStore((s) => s.setRounds);
  const start = useFocusStore((s) => s.start);

  return (
    <View className="flex-1 bg-night">
      <DuskBackground variant="deep" />
      <FakeStatusBar />

      <View className="px-6 pt-2 flex-row items-center justify-between mb-3">
        <Pressable onPress={() => router.back()}>
          <Text className="text-white/70 text-sm font-bold">← Terug</Text>
        </Pressable>
        <Text className="text-white text-base font-semibold">Focusmodus</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerClassName="px-6 pb-32">
        <View className="items-center mt-2 mb-4">
          <Mascot size={130} breathing="slow" />
        </View>

        <GlassCard className="p-6 mb-4">
          <Text className="text-white text-2xl font-extrabold text-center mb-1">
            Klaar om te focussen?
          </Text>
          <Text className="text-white/60 text-sm text-center mb-5">
            Kies een ritme dat bij je past.
          </Text>

          <Text className="text-white/50 text-xs font-bold uppercase tracking-widest mb-2">
            Duur
          </Text>
          <View className="flex-row gap-2 mb-5">
            {DURATIONS.map((d) => {
              const selected = d.dur === dur && d.brk === brk;
              return (
                <Pressable
                  key={d.label}
                  onPress={() => configure(d.dur, d.brk)}
                  className={`flex-1 py-3 rounded-2xl items-center ${
                    selected
                      ? "bg-primary border border-primary-soft"
                      : "bg-white/[0.06] border border-white/10"
                  }`}
                >
                  <Text className="text-white text-base font-bold">{d.label}</Text>
                  <Text className="text-white/50 text-[10px] font-semibold">{d.note}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text className="text-white/50 text-xs font-bold uppercase tracking-widest mb-2">
            Rondes
          </Text>
          <View className="flex-row gap-2">
            {[1, 2, 3, 4].map((n) => {
              const selected = n === rnds;
              return (
                <Pressable
                  key={n}
                  onPress={() => setRounds(n)}
                  className={`flex-1 py-3 rounded-2xl items-center ${
                    selected
                      ? "bg-primary border border-primary-soft"
                      : "bg-white/[0.06] border border-white/10"
                  }`}
                >
                  <Text className="text-white font-bold">{n}</Text>
                </Pressable>
              );
            })}
          </View>
        </GlassCard>

        <PrimaryButton
          label="Start focusblok"
          onPress={() => {
            start();
            router.push("/focus/running");
          }}
        />
        <Text className="text-center text-white/50 text-xs mt-3">
          🔒 Tijdens focus is je telefoon op slot.
        </Text>
      </ScrollView>
    </View>
  );
}
```

- [ ] **Step 3: `focus/running.tsx`**

```tsx
// powerplant/app/focus/running.tsx
import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { Pressable, Text, View } from "react-native";
import { useKeepAwake } from "expo-keep-awake";
import { Mascot } from "../../components/Mascot";
import { ProgressRing } from "../../components/ProgressRing";
import { useFocusStore } from "../../stores/useFocusStore";
import { useUserStore } from "../../stores/useUserStore";

function fmt(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export default function FocusRunning() {
  useKeepAwake();
  const remaining = useFocusStore((s) => s.remaining);
  const total = useFocusStore((s) => s.total);
  const isBreak = useFocusStore((s) => s.isBreak);
  const currentRnd = useFocusStore((s) => s.currentRnd);
  const rnds = useFocusStore((s) => s.rnds);
  const finished = useFocusStore((s) => s.finished);
  const tick = useFocusStore((s) => s.tick);
  const nextPhase = useFocusStore((s) => s.nextPhase);
  const stop = useFocusStore((s) => s.stop);
  const addPoints = useUserStore((s) => s.addPoints);

  const wasBreak = useRef(isBreak);

  // tick every second
  useEffect(() => {
    const id = setInterval(() => tick(), 1000);
    return () => clearInterval(id);
  }, [tick]);

  // transition phases
  useEffect(() => {
    if (remaining === 0 && total > 0) {
      if (!isBreak) addPoints(20, 0.1);
      nextPhase();
    }
  }, [remaining, total, isBreak, addPoints, nextPhase]);

  // exit when finished
  useEffect(() => {
    if (finished) {
      const t = setTimeout(() => router.replace("/(tabs)/home"), 2200);
      return () => clearTimeout(t);
    }
  }, [finished]);

  const progress = total ? 1 - remaining / total : 0;
  const label = finished
    ? "Klaar"
    : `${isBreak ? "Pauze" : "Werkblok"} ${currentRnd} van ${rnds}`;
  const mode = finished ? "Mooi gedaan." : isBreak ? "Pauze" : "Focus";
  const quote = finished
    ? "Je boom groeide vandaag. 🌿"
    : isBreak
      ? "Strek je benen. Drink wat water. Sprout wacht hier."
      : "Adem rustig in… en uit. Sprout zit met je mee.";

  return (
    <View className="flex-1 bg-night items-center justify-between py-12 px-6">
      <View className="items-center">
        <Text className="text-white/40 text-xs font-bold uppercase tracking-[0.3em]">
          {label}
        </Text>
        <Text className="text-white/80 text-sm font-semibold mt-1">{mode}</Text>
      </View>

      <View className="items-center justify-center" style={{ width: 300, height: 300 }}>
        <View style={{ position: "absolute" }}>
          <ProgressRing
            size={300}
            progress={progress}
            color={isBreak ? "#FFE38A" : "#9BCE5C"}
          />
        </View>
        <View className="items-center">
          <Text className="text-white text-7xl font-extrabold tabular-nums">
            {finished ? "✓" : fmt(remaining)}
          </Text>
          <Text className="text-white/40 text-xs uppercase tracking-[0.3em] mt-1 font-bold">
            {finished ? "" : isBreak ? "rust even" : "tikt rustig"}
          </Text>
        </View>
      </View>

      <View className="items-center gap-3">
        <Mascot size={96} breathing="fast" />
        <Text className="text-white/55 text-xs italic text-center px-6">{quote}</Text>
      </View>

      <Pressable
        onPress={() => {
          stop();
          router.back();
        }}
      >
        <Text className="text-white/35 text-[11px] font-bold">Noodstop</Text>
      </Pressable>
    </View>
  );
}
```

- [ ] **Step 4: Install expo-keep-awake**

```powershell
npx expo install expo-keep-awake
```

- [ ] **Step 5: Verify**

Run `npm start`. From Home → "Start focusblok" → setup screen. For testing, temporarily change defaults: in `useFocusStore.ts`, set `dur: 1, brk: 1` (we'll revert after). Tap Start. Expected: timer counts down from 01:00, ring fills, mascot breathes. At 0, points and ring update and the break phase begins (ring color shifts to yellow). After all rounds finish, returns to Home with extra points.

**Revert** `dur: 25, brk: 5` after testing.

- [ ] **Step 6: Commit**

```powershell
git add .
git commit -m "feat(focus): implement focus setup and running with phase transitions"
```

---

## Task 20: Implement Rust (Rustmoment) hub

**Files:**
- Modify: `powerplant/app/(tabs)/rust.tsx`

- [ ] **Step 1: Implement**

```tsx
// powerplant/app/(tabs)/rust.tsx
import { router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { DuskBackground } from "../../components/DuskBackground";
import { FakeStatusBar } from "../../components/FakeStatusBar";
import { GlassCard } from "../../components/GlassCard";
import { Mascot } from "../../components/Mascot";

type Tile = {
  emoji: string;
  title: string;
  sub: string;
  variant: "default" | "warm" | "green";
  onPress: () => void;
};

export default function Rust() {
  const tiles: Tile[] = [
    {
      emoji: "🌬️",
      title: "2 minuten ademhaling",
      sub: "4 — 7 — 8 ritme",
      variant: "default",
      onPress: () => router.push("/breathing"),
    },
    {
      emoji: "🧘",
      title: "Korte meditatie",
      sub: "5 of 10 min",
      variant: "warm",
      onPress: () => router.push("/meditation"),
    },
    {
      emoji: "📓",
      title: "Schrijf in je dagboek",
      sub: "1 zin is genoeg",
      variant: "default",
      onPress: () => router.push("/dagboek"),
    },
    {
      emoji: "📅",
      title: "Bekijk morgen",
      sub: "rustig vooruitkijken",
      variant: "green",
      onPress: () => router.push("/(tabs)/planning"),
    },
  ];

  return (
    <View className="flex-1">
      <DuskBackground />
      <FakeStatusBar />

      <View className="px-6 pt-2 flex-row items-center justify-between mb-2">
        <Text className="text-white text-2xl font-extrabold">Rustmoment</Text>
        <Mascot size={36} />
      </View>

      <ScrollView contentContainerClassName="px-6 pt-4 pb-32">
        <View className="mt-4 mb-8">
          <Text className="text-white text-3xl font-extrabold mb-2">
            Tijd om af te schakelen 🌙
          </Text>
          <Text className="text-white/70">Even je hoofd laten zakken?</Text>
        </View>

        <View className="flex-row flex-wrap" style={{ gap: 12 }}>
          {tiles.map((t) => (
            <Pressable
              key={t.title}
              onPress={t.onPress}
              style={{ width: "47%", aspectRatio: 1 }}
            >
              <GlassCard variant={t.variant} className="p-5 flex-1 justify-between">
                <Text style={{ fontSize: 28 }}>{t.emoji}</Text>
                <View>
                  <Text className="text-white font-extrabold text-base">{t.title}</Text>
                  <Text className="text-white/50 text-xs mt-1">{t.sub}</Text>
                </View>
              </GlassCard>
            </Pressable>
          ))}
        </View>

        <Text className="text-center text-white/40 text-xs mt-6">Geen druk. Kies wat past.</Text>
      </ScrollView>
    </View>
  );
}
```

- [ ] **Step 2: Verify**

Run `npm start`. Rust tab shows 4 tiles. Tap each — first three navigate (breathing/meditation/dagboek will be empty modals for now; planning works).

- [ ] **Step 3: Commit**

```powershell
git add .
git commit -m "feat(rust): implement Rustmoment hub with four tiles"
```

---

## Task 21: Implement Breathing modal (4-7-8)

**Files:**
- Create: `powerplant/app/breathing.tsx`

- [ ] **Step 1: Implement**

```tsx
// powerplant/app/breathing.tsx
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Mascot } from "../components/Mascot";

type Phase = "in" | "hold" | "out" | "done";

const CUE: Record<Phase, { text: string; count: string }> = {
  in: { text: "Adem in…", count: "4 sec" },
  hold: { text: "Houd vast…", count: "7 sec" },
  out: { text: "Adem uit…", count: "8 sec" },
  done: { text: "Mooi gedaan.", count: "🌿" },
};

export default function Breathing() {
  const [phase, setPhase] = useState<Phase>("in");
  const [round, setRound] = useState(1);
  const height = useSharedValue(30);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function go(p: Phase) {
      setPhase(p);
      if (p === "in") {
        height.value = withTiming(220, { duration: 4000, easing: Easing.inOut(Easing.sin) });
        timer.current = setTimeout(() => go("hold"), 4000);
      } else if (p === "hold") {
        timer.current = setTimeout(() => go("out"), 7000);
      } else if (p === "out") {
        height.value = withTiming(30, { duration: 8000, easing: Easing.inOut(Easing.sin) });
        timer.current = setTimeout(() => {
          if (round < 4) {
            setRound((r) => r + 1);
            go("in");
          } else {
            go("done");
            timer.current = setTimeout(() => router.back(), 1800);
          }
        }, 8000);
      }
    }
    go("in");
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [round]);

  const barStyle = useAnimatedStyle(() => ({ height: height.value }));

  return (
    <View className="flex-1 items-center justify-center">
      <LinearGradient
        colors={["#1B3A2F", "#0F2820"]}
        style={{ position: "absolute", inset: 0 }}
      />

      <Pressable onPress={() => router.back()} className="absolute top-12 right-6">
        <Text className="text-white/60 text-sm font-bold">Sluiten ×</Text>
      </Pressable>

      <Text className="text-white text-3xl font-extrabold mb-2">{CUE[phase].text}</Text>
      <Text className="text-white/50 text-sm mb-10">{CUE[phase].count}</Text>

      <View style={{ height: 240, justifyContent: "flex-end" }}>
        <Animated.View
          style={[
            {
              width: 80,
              borderRadius: 999,
              backgroundColor: "#9BCE5C",
              shadowColor: "#7CB342",
              shadowOpacity: 0.5,
              shadowRadius: 40,
            },
            barStyle,
          ]}
        />
      </View>

      <View className="mt-10">
        <Mascot size={64} breathing="slow" />
      </View>
      <Text className="text-white/40 text-xs mt-6">
        Ronde {round} van 4
      </Text>
    </View>
  );
}
```

- [ ] **Step 2: Verify**

Run `npm start`. From Rust → "2 minuten ademhaling". Expected: bar grows over 4s (inhale), holds 7s, shrinks 8s (exhale), cue text updates each phase, round counter increases. Close button dismisses.

- [ ] **Step 3: Commit**

```powershell
git add .
git commit -m "feat(breathing): implement 4-7-8 breathing modal with animated bar"
```

---

## Task 22: Implement Dagboek (index + writer)

**Files:**
- Create: `powerplant/app/dagboek/_layout.tsx`
- Create: `powerplant/app/dagboek/index.tsx`
- Create: `powerplant/app/dagboek/writer.tsx`

- [ ] **Step 1: Dagboek layout**

```tsx
// powerplant/app/dagboek/_layout.tsx
import { Stack } from "expo-router";

export default function DagboekLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="writer" options={{ presentation: "modal" }} />
    </Stack>
  );
}
```

- [ ] **Step 2: `dagboek/index.tsx`**

```tsx
// powerplant/app/dagboek/index.tsx
import { router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { DuskBackground } from "../../components/DuskBackground";
import { FakeStatusBar } from "../../components/FakeStatusBar";
import { GlassCard } from "../../components/GlassCard";
import { Mascot } from "../../components/Mascot";
import { PrimaryButton } from "../../components/buttons";
import { useJournalStore, Mood } from "../../stores/useJournalStore";

const MOOD_LABEL: Record<Mood, string> = {
  moe: "Moe 😴",
  onrustig: "Onrustig 😣",
  rustig: "Rustig 😌",
  blij: "Blij 🙂",
  dankbaar: "Dankbaar 🌿",
};

const MOOD_FACE: Record<Mood, string> = {
  moe: "😴",
  onrustig: "😣",
  rustig: "😌",
  blij: "🙂",
  dankbaar: "🌿",
};

export default function DagboekIndex() {
  const entries = useJournalStore((s) => s.entries);
  const todayId = useJournalStore((s) => s.todayEntryId);
  const today = entries.find((e) => e.id === todayId);
  const older = entries.filter((e) => e.id !== todayId);

  return (
    <View className="flex-1">
      <DuskBackground />
      <FakeStatusBar />

      <View className="px-6 pt-2 flex-row items-center justify-between mb-2">
        <View className="flex-row items-center gap-2">
          <Pressable onPress={() => router.back()}>
            <Text className="text-white/70 text-lg font-bold">←</Text>
          </Pressable>
          <Text className="text-white text-2xl font-extrabold">Dagboek</Text>
        </View>
        <Mascot size={36} />
      </View>

      <ScrollView contentContainerClassName="px-5 pt-2 pb-32">
        <Text className="text-white/70 text-sm leading-snug px-1 mb-5">
          Schrijf elke avond een paar woorden. Niemand leest mee — alleen jij.
        </Text>

        <GlassCard variant="warm" className="p-5 mb-5">
          <View className="flex-row justify-between mb-2">
            <Text className="text-yellow text-xs font-bold uppercase tracking-widest">
              Vandaag · do 11 mei
            </Text>
            <Text className="text-white/55 text-[10px] font-bold">
              {today ? MOOD_LABEL[today.mood] : "nog niet geschreven"}
            </Text>
          </View>
          <Text className="text-white/85 text-sm leading-snug mb-4">
            {today
              ? `"${today.text.slice(0, 140)}${today.text.length > 140 ? "…" : ""}"`
              : "Hoe voelde vandaag voor jou?"}
          </Text>
          <PrimaryButton
            label={today ? "✏️ Aanpassen" : "✏️ Schrijf nu"}
            onPress={() => router.push("/dagboek/writer")}
          />
        </GlassCard>

        <View className="flex-row items-center justify-between px-1 mb-2">
          <Text className="text-white/55 text-xs font-bold uppercase tracking-widest">
            Eerder geschreven
          </Text>
          <Text className="text-white/40 text-xs font-bold">
            {older.length} {older.length === 1 ? "entry" : "entries"}
          </Text>
        </View>

        {older.length === 0 ? (
          <GlassCard className="p-6 items-center">
            <Text style={{ fontSize: 30 }}>📓</Text>
            <Text className="text-white font-bold mt-2">Nog geen entries</Text>
            <Text className="text-white/55 text-xs">Begin vanavond met één zin.</Text>
          </GlassCard>
        ) : (
          <View style={{ gap: 10 }}>
            {older.map((e) => (
              <GlassCard key={e.id} className="p-4">
                <View className="flex-row justify-between mb-1">
                  <Text className="text-white/55 text-xs font-bold">{e.date}</Text>
                  <Text>{MOOD_FACE[e.mood]}</Text>
                </View>
                <Text className="text-white/80 text-sm" numberOfLines={3}>
                  {e.text}
                </Text>
              </GlassCard>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
```

- [ ] **Step 3: `dagboek/writer.tsx`**

```tsx
// powerplant/app/dagboek/writer.tsx
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { FakeStatusBar } from "../../components/FakeStatusBar";
import { MoodPicker } from "../../components/MoodPicker";
import { SoftButton } from "../../components/buttons";
import { useJournalStore, Mood } from "../../stores/useJournalStore";

const PROMPTS = [
  "Iets kleins wat ik vandaag fijn vond was…",
  "Waar ik mee zat vandaag is…",
  "Morgen wil ik rustig…",
];

export default function Writer() {
  const today = useJournalStore((s) =>
    s.entries.find((e) => e.id === s.todayEntryId),
  );
  const upsert = useJournalStore((s) => s.upsertToday);

  const [mood, setMood] = useState<Mood | null>(today?.mood ?? null);
  const [text, setText] = useState(today?.text ?? "");

  const save = () => {
    if (!mood) return;
    upsert({ date: "do 11 mei", mood, text });
    router.back();
  };

  return (
    <View className="flex-1">
      <LinearGradient
        colors={["#2D4356", "#122538"]}
        style={{ position: "absolute", inset: 0 }}
      />
      <FakeStatusBar />

      <View className="px-6 pt-2 flex-row items-center justify-between mb-4">
        <Pressable onPress={() => router.back()}>
          <Text className="text-white/70 font-bold text-sm">Annuleer</Text>
        </Pressable>
        <Text className="text-white text-base font-semibold">Nieuwe entry</Text>
        <Pressable onPress={save} disabled={!mood}>
          <Text className={`font-bold text-sm ${mood ? "text-primary-soft" : "text-white/30"}`}>
            Bewaren
          </Text>
        </Pressable>
      </View>

      <ScrollView contentContainerClassName="px-6 pb-12">
        <Text className="text-white/55 text-xs font-bold uppercase tracking-widest mb-3">
          vandaag · do 11 mei
        </Text>

        <Text className="text-white text-sm font-bold mb-3">Hoe voel je je?</Text>
        <MoodPicker value={mood} onChange={setMood} />

        <Text className="text-white text-sm font-bold mt-6 mb-2">
          Een paar woorden over vandaag
        </Text>
        <TextInput
          multiline
          value={text}
          onChangeText={setText}
          placeholder="Vandaag was…"
          placeholderTextColor="rgba(255,255,255,0.35)"
          className="bg-white/[0.07] border border-white/10 rounded-3xl p-4 text-white text-base"
          style={{ minHeight: 180, textAlignVertical: "top" }}
        />

        <Text className="text-white/45 text-xs font-bold uppercase tracking-widest mt-5 mb-2">
          Geen idee? Probeer…
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {PROMPTS.map((p) => (
            <SoftButton
              key={p}
              label={p.length > 24 ? p.slice(0, 22) + "…" : p}
              onPress={() => setText((t) => (t ? t + "\n" + p : p))}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
```

- [ ] **Step 4: Verify**

Run `npm start`. Rust → Dagboek. See today's prompt card + 3 prototype entries. Tap "Schrijf nu" → writer opens as modal, pick a mood, write a sentence, save. Back on index: today's card now shows your text, mood badge, entry count updates.

- [ ] **Step 5: Commit**

```powershell
git add .
git commit -m "feat(dagboek): implement journal index and writer modal"
```

---

## Task 23: Implement Meditation

**Files:**
- Create: `powerplant/app/meditation.tsx`

- [ ] **Step 1: Implement single-route state machine (setup → running → done)**

```tsx
// powerplant/app/meditation.tsx
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useKeepAwake } from "expo-keep-awake";
import { DuskBackground } from "../components/DuskBackground";
import { FakeStatusBar } from "../components/FakeStatusBar";
import { GlassCard } from "../components/GlassCard";
import { Mascot } from "../components/Mascot";
import { PrimaryButton } from "../components/buttons";
import { ProgressRing } from "../components/ProgressRing";

type Phase = "setup" | "running" | "done";
type Ambient = "stilte" | "bos" | "regen";

export default function Meditation() {
  useKeepAwake();
  const [phase, setPhase] = useState<Phase>("setup");
  const [minutes, setMinutes] = useState(5);
  const [ambient, setAmbient] = useState<Ambient>("stilte");
  const [remaining, setRemaining] = useState(0);

  // tick during running
  useEffect(() => {
    if (phase !== "running") return;
    const id = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(id);
          setPhase("done");
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  const fmt = (s: number) =>
    `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const total = minutes * 60;
  const progress = total ? 1 - remaining / total : 0;

  if (phase === "setup") {
    return (
      <View className="flex-1">
        <DuskBackground variant="deep" />
        <FakeStatusBar />
        <View className="px-6 pt-2 flex-row items-center justify-between mb-3">
          <Pressable onPress={() => router.back()}>
            <Text className="text-white/70 font-bold text-sm">← Terug</Text>
          </Pressable>
          <Text className="text-white text-base font-semibold">Korte meditatie</Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView contentContainerClassName="px-6 pb-32">
          <View className="items-center mt-4 mb-5">
            <Mascot size={130} breathing="slow" />
          </View>

          <GlassCard className="p-6 mb-4">
            <Text className="text-white text-2xl font-extrabold text-center mb-1">
              Even stilstaan
            </Text>
            <Text className="text-white/65 text-sm text-center mb-5">
              Sluit straks je ogen. Sprout helpt je terug naar je adem.
            </Text>

            <Text className="text-white/50 text-xs font-bold uppercase tracking-widest mb-2">
              Duur
            </Text>
            <View className="flex-row gap-2 mb-5">
              {([3, 5, 10] as const).map((m) => {
                const selected = m === minutes;
                return (
                  <Pressable
                    key={m}
                    onPress={() => setMinutes(m)}
                    className={`flex-1 py-3 rounded-2xl items-center ${
                      selected
                        ? "bg-primary border border-primary-soft"
                        : "bg-white/[0.06] border border-white/10"
                    }`}
                  >
                    <Text className="text-white text-base font-bold">{m} min</Text>
                  </Pressable>
                );
              })}
            </View>

            <Text className="text-white/50 text-xs font-bold uppercase tracking-widest mb-2">
              Sfeer
            </Text>
            <View className="flex-row gap-2">
              {(["stilte", "bos", "regen"] as Ambient[]).map((a) => {
                const selected = a === ambient;
                const icon = a === "stilte" ? "✨" : a === "bos" ? "🌲" : "🌧️";
                return (
                  <Pressable
                    key={a}
                    onPress={() => setAmbient(a)}
                    className={`flex-1 py-2.5 rounded-2xl items-center ${
                      selected
                        ? "bg-primary border border-primary-soft"
                        : "bg-white/[0.06] border border-white/10"
                    }`}
                  >
                    <Text className="text-white text-xs font-bold">
                      {icon} {a[0].toUpperCase() + a.slice(1)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </GlassCard>

          <PrimaryButton
            label="Start meditatie"
            onPress={() => {
              setRemaining(minutes * 60);
              setPhase("running");
            }}
          />
          <Text className="text-center text-white/45 text-xs mt-3">
            Je kunt op elk moment stoppen.
          </Text>
        </ScrollView>
      </View>
    );
  }

  if (phase === "running") {
    return (
      <View className="flex-1 items-center justify-between py-12 px-6">
        <DuskBackground variant="deep" showMoon={false} />
        <View className="items-center">
          <Text className="text-white/40 text-xs font-bold uppercase tracking-[0.3em]">
            Adem rustig
          </Text>
          <Text className="text-white/75 text-sm font-semibold mt-1">{ambient}</Text>
        </View>
        <View className="items-center justify-center" style={{ width: 280, height: 280 }}>
          <View style={{ position: "absolute" }}>
            <ProgressRing size={280} progress={progress} />
          </View>
          <View className="items-center">
            <Mascot size={110} breathing="slow" />
            <Text className="text-white text-4xl font-extrabold tabular-nums mt-3">
              {fmt(remaining)}
            </Text>
          </View>
        </View>
        <Text className="text-white/60 text-sm italic text-center px-6">
          Laat je schouders zakken. Voel je adem komen en gaan.
        </Text>
        <Pressable onPress={() => router.back()}>
          <Text className="text-white/40 text-[11px] font-bold">Beëindigen</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 items-center justify-center px-6">
      <DuskBackground variant="deep" />
      <Mascot size={140} breathing="slow" />
      <Text className="text-white text-3xl font-extrabold mt-6 mb-2">Mooi gedaan 🌿</Text>
      <Text className="text-white/65 text-center mb-8 max-w-[260px]">
        Neem nog even een seconde. Sta dan rustig op.
      </Text>
      <PrimaryButton label="Klaar" onPress={() => router.back()} className="w-64" />
    </View>
  );
}
```

- [ ] **Step 2: Verify (use 1-min duration temporarily)**

Change `setMinutes(5)` default to `setMinutes(1)` for testing. Run `npm start`. Rust → Meditatie → Start. Ring fills over 60s, then "Mooi gedaan 🌿" screen. Tap Klaar to dismiss. Revert default to 5 after.

- [ ] **Step 3: Commit**

```powershell
git add .
git commit -m "feat(meditation): implement setup → running → done meditation flow"
```

---

## Task 24: Implement Mijn boom

**Files:**
- Modify: `powerplant/app/(tabs)/tree.tsx`

- [ ] **Step 1: Implement**

```tsx
// powerplant/app/(tabs)/tree.tsx
import { ScrollView, Text, View } from "react-native";
import { DuskBackground } from "../../components/DuskBackground";
import { FakeStatusBar } from "../../components/FakeStatusBar";
import { GlassCard } from "../../components/GlassCard";
import { Mascot } from "../../components/Mascot";
import { Tree } from "../../components/Tree";
import { useUserStore } from "../../stores/useUserStore";

const WEEK = [
  { l: "m", state: "done" },
  { l: "d", state: "done" },
  { l: "w", state: "skip" },
  { l: "d", state: "done" },
  { l: "v", state: "today" },
  { l: "z", state: "future" },
  { l: "z", state: "future" },
] as const;

export default function MijnBoom() {
  const points = useUserStore((s) => s.points);
  const treeStage = useUserStore((s) => s.treeStage);
  const streak = useUserStore((s) => s.streak);

  return (
    <View className="flex-1">
      <DuskBackground />
      <FakeStatusBar />

      <View className="px-6 pt-2 flex-row items-center justify-between mb-2">
        <Text className="text-white text-2xl font-extrabold">Mijn boom</Text>
        <Mascot size={36} />
      </View>

      <ScrollView contentContainerClassName="px-5 pt-2 pb-32">
        <View className="h-[300px] items-center justify-end mb-3">
          <Tree size={240} stage={treeStage as 1 | 2 | 3 | 4 | 5 | 6 | 7} />
        </View>

        <View className="flex-row gap-2 mb-5">
          <GlassCard className="flex-1 p-3 items-center">
            <Text className="text-white/55 text-[10px] font-bold uppercase tracking-widest">
              Punten
            </Text>
            <Text className="text-white text-2xl font-extrabold tabular-nums">{points}</Text>
          </GlassCard>
          <GlassCard className="flex-1 p-3 items-center">
            <Text className="text-white/55 text-[10px] font-bold uppercase tracking-widest">
              Streak
            </Text>
            <Text className="text-white text-2xl font-extrabold tabular-nums">
              {streak} <Text className="text-base">dgn</Text>
            </Text>
          </GlassCard>
          <GlassCard className="flex-1 p-3 items-center">
            <Text className="text-white/55 text-[10px] font-bold uppercase tracking-widest">
              Deze week
            </Text>
            <Text className="text-white text-2xl font-extrabold tabular-nums">12/15</Text>
          </GlassCard>
        </View>

        <GlassCard className="p-4 mb-4">
          <View className="flex-row justify-between mb-3">
            <Text className="text-white font-extrabold text-sm">Deze week</Text>
            <Text className="text-white/45 text-xs font-bold">week 19</Text>
          </View>
          <View className="flex-row" style={{ gap: 6 }}>
            {WEEK.map((d, i) => (
              <View key={i} className="flex-1 items-center" style={{ gap: 6 }}>
                <Text className={`text-[10px] font-bold ${d.state === "today" ? "text-white" : "text-white/45"}`}>
                  {d.l}
                </Text>
                <View
                  className={`w-9 h-9 rounded-2xl items-center justify-center ${
                    d.state === "done"
                      ? "bg-primary"
                      : d.state === "today"
                        ? "border-2 border-primary-soft bg-primary/15"
                        : "bg-white/10"
                  }`}
                >
                  <Text className={`text-sm font-bold ${d.state === "future" ? "text-white/30" : "text-white"}`}>
                    {d.state === "done" ? "✓" : d.state === "future" ? "—" : "·"}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </GlassCard>

        <GlassCard variant="warm" className="p-4 mb-4">
          <Text className="text-white text-sm font-semibold leading-snug">
            Je hebt <Text className="text-yellow font-extrabold">4 van de 5</Text> dagen je
            planning gevolgd. Dat is sterke groei. 🌱
          </Text>
        </GlassCard>

        <GlassCard className="p-4 mb-4">
          <Text className="text-white/55 text-xs font-bold uppercase tracking-widest mb-2">
            Volgende beloning
          </Text>
          <View className="flex-row items-center gap-4">
            <View className="w-14 h-14 rounded-2xl bg-white/[0.06] border border-white/10 items-center justify-center">
              <Text style={{ fontSize: 28 }}>🦋</Text>
            </View>
            <View className="flex-1">
              <Text className="text-white text-sm font-bold">Een vlinder voor je boom</Text>
              <Text className="text-white/55 text-xs">Nog 60 punten te gaan</Text>
              <View className="mt-2 h-1.5 w-full bg-white/10 rounded-full">
                <View className="h-full bg-primary-soft rounded-full" style={{ width: "80%" }} />
              </View>
            </View>
          </View>
        </GlassCard>
      </ScrollView>
    </View>
  );
}
```

- [ ] **Step 2: Verify**

Run `npm start`. Mijn boom tab: big tree, three stat cards, week grid, encouragement, next reward.

- [ ] **Step 3: Commit**

```powershell
git add .
git commit -m "feat(tree): implement Mijn boom screen with stats, week grid, and next reward"
```

---

## Task 25: Implement Settings (Meer)

**Files:**
- Modify: `powerplant/app/(tabs)/settings.tsx`
- Create: `powerplant/stores/usePrefsStore.ts`

- [ ] **Step 1: Add a prefs store**

```ts
// powerplant/stores/usePrefsStore.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type PrefsState = {
  sound: boolean;
  notifications: boolean;
  darkMode: boolean;
  bedtimeReminder: boolean;
  toggle: (k: keyof Omit<PrefsState, "toggle">) => void;
};

export const usePrefsStore = create<PrefsState>()(
  persist(
    (set) => ({
      sound: true,
      notifications: true,
      darkMode: true,
      bedtimeReminder: true,
      toggle: (k) => set((s) => ({ [k]: !s[k] } as Partial<PrefsState>)),
    }),
    { name: "powerplant-prefs", storage: createJSONStorage(() => AsyncStorage) },
  ),
);
```

- [ ] **Step 2: Settings screen**

```tsx
// powerplant/app/(tabs)/settings.tsx
import { router } from "expo-router";
import { Pressable, ScrollView, Switch, Text, View } from "react-native";
import { DuskBackground } from "../../components/DuskBackground";
import { FakeStatusBar } from "../../components/FakeStatusBar";
import { GlassCard } from "../../components/GlassCard";
import { Mascot } from "../../components/Mascot";
import { usePrefsStore } from "../../stores/usePrefsStore";
import { useUserStore } from "../../stores/useUserStore";

const PREF_ROWS: { key: "sound" | "notifications" | "darkMode" | "bedtimeReminder"; emoji: string; label: string }[] = [
  { key: "sound", emoji: "🔊", label: "Geluid" },
  { key: "notifications", emoji: "🔔", label: "Meldingen" },
  { key: "darkMode", emoji: "🌙", label: "Donkere modus" },
  { key: "bedtimeReminder", emoji: "🛏️", label: "Bedtijd-herinnering" },
];

export default function Settings() {
  const name = useUserStore((s) => s.name);
  const treeStage = useUserStore((s) => s.treeStage);
  const prefs = usePrefsStore();

  return (
    <View className="flex-1">
      <DuskBackground />
      <FakeStatusBar />

      <View className="px-6 pt-2 flex-row items-center justify-between mb-2">
        <Text className="text-white text-2xl font-extrabold">Meer</Text>
        <Mascot size={36} />
      </View>

      <ScrollView contentContainerClassName="px-5 pt-2 pb-32">
        <GlassCard className="p-4 mb-5 flex-row items-center gap-4">
          <Mascot size={56} />
          <View className="flex-1">
            <Text className="text-white text-base font-extrabold">{name || "Jouw naam"}</Text>
            <Text className="text-white/55 text-xs">Stadium {treeStage} · Jonge boom</Text>
          </View>
          <Text className="text-white/45 text-lg">›</Text>
        </GlassCard>

        <Text className="text-white/55 text-xs font-bold uppercase tracking-widest px-1 mb-2">
          Voorkeuren
        </Text>
        <GlassCard className="mb-5 overflow-hidden">
          {PREF_ROWS.map((p, i) => (
            <View
              key={p.key}
              className={`px-4 py-3.5 flex-row items-center justify-between ${
                i < PREF_ROWS.length - 1 ? "border-b border-white/10" : ""
              }`}
            >
              <View className="flex-row items-center gap-3">
                <Text>{p.emoji}</Text>
                <Text className="text-white text-sm font-semibold">{p.label}</Text>
              </View>
              <Switch
                value={prefs[p.key]}
                onValueChange={() => prefs.toggle(p.key)}
                trackColor={{ true: "#7CB342", false: "rgba(255,255,255,0.15)" }}
                thumbColor="#fff"
              />
            </View>
          ))}
        </GlassCard>

        <Text className="text-white/55 text-xs font-bold uppercase tracking-widest px-1 mb-2">
          Doelen & app
        </Text>
        <GlassCard className="mb-5 overflow-hidden">
          <Pressable
            onPress={() => router.push("/(tabs)/planning")}
            className="px-4 py-3.5 flex-row items-center justify-between border-b border-white/10"
          >
            <View className="flex-row items-center gap-3">
              <Text>🎯</Text>
              <Text className="text-white text-sm font-semibold">Doelen aanpassen</Text>
            </View>
            <Text className="text-white/40">›</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push("/dagboek")}
            className="px-4 py-3.5 flex-row items-center justify-between border-b border-white/10"
          >
            <View className="flex-row items-center gap-3">
              <Text>📓</Text>
              <Text className="text-white text-sm font-semibold">Mijn dagboek</Text>
            </View>
            <Text className="text-white/40">›</Text>
          </Pressable>
          <View className="px-4 py-3.5 flex-row items-center justify-between border-b border-white/10">
            <View className="flex-row items-center gap-3">
              <Text>📤</Text>
              <Text className="text-white text-sm font-semibold">Gegevens exporteren</Text>
            </View>
            <Text className="text-white/40">›</Text>
          </View>
          <View className="px-4 py-3.5 flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
              <Text>ℹ️</Text>
              <View>
                <Text className="text-white text-sm font-semibold">Over Powerplan(t)</Text>
                <Text className="text-white/55 text-[11px] leading-snug max-w-[220px]">
                  Een rustige app die je helpt je eigen doelen te halen, op jouw tempo.
                </Text>
              </View>
            </View>
            <Text className="text-white/40">›</Text>
          </View>
        </GlassCard>

        <Text className="text-center text-white/45 text-xs mt-2">
          Gemaakt met 🌿 voor MBO-studenten
        </Text>
      </ScrollView>
    </View>
  );
}
```

- [ ] **Step 3: Verify**

Run `npm start`. Settings tab: profile row, 4 preference toggles (all on by default), 4 doelen/app links. Toggle a switch, kill the app, reopen — toggle state persists.

- [ ] **Step 4: Commit**

```powershell
git add .
git commit -m "feat(settings): implement Meer screen with persisted preferences"
```

---

## Task 26: Final polish + smoke test

**Files:**
- Modify: any file as needed for polish

- [ ] **Step 1: Add `expo-haptics` taps to task toggle**

Edit `powerplant/app/(tabs)/home.tsx`. At the top:
```tsx
import * as Haptics from "expo-haptics";
```
In `onToggle`, after `addPoints(...)`:
```tsx
Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
```

- [ ] **Step 2: Add haptic to focus start**

Edit `powerplant/app/focus/setup.tsx`. Add import:
```tsx
import * as Haptics from "expo-haptics";
```
In the PrimaryButton `onPress`:
```tsx
onPress={() => {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  start();
  router.push("/focus/running");
}}
```

- [ ] **Step 3: Manual smoke walkthrough**

Run `npm start --clear`. Tap through:

1. Onboarding step 1: type a name, "Verder".
2. Step 2: pick 2-3 goals, "Verder".
3. Step 3: bump bedtime to 22:30, "Klaar".
4. Home: tap each task → +10 floats up, points/ring update.
5. Bedtime card shows 22:30.
6. Tap Planning tab → goals match what you picked.
7. Tap Rust tab → 4 tiles.
8. Tap "2 minuten ademhaling" → bar grows/shrinks, completes 4 rounds, dismisses.
9. Tap "Korte meditatie" → setup → start 3min → completes → "Mooi gedaan".
10. Tap "Schrijf in je dagboek" → write entry → save → see today's preview update.
11. Tap "▶ Start focusblok" from Home → setup → use 15/3 with 1 round → run through one work + break (will take ~18 min in practice; for the smoke test only verify the timer counts down for 30 seconds, the ring fills, and the "Noodstop" works).
12. Mijn boom tab → tree, stats, week grid all visible.
13. Settings tab → toggle "Geluid" off, kill app, reopen → still off. Profile name matches onboarding.

All flows should work without crashes. Animations should feel smooth.

- [ ] **Step 4: Run all tests**

```powershell
npm test
```
Expected: all store tests pass.

- [ ] **Step 5: Final commit**

```powershell
git add .
git commit -m "feat: smoke-tested powerplant Expo app — all screens wired end-to-end"
```

---

## Self-review notes

Spec coverage map (every spec section maps to at least one task):
- Project location + bootstrap → Task 1
- Stack pinning → Tasks 2, 3, 4
- Theme + Tailwind config → Task 3
- Fonts → Task 4
- Stores (user, tasks, journal, focus) → Tasks 5, 6, 7, 8
- DuskBackground / stars / hills → Task 9
- GlassCard + button primitives + chip → Task 10
- Mascot SVG → Task 11
- Tree SVG (7 stages) → Task 12
- ProgressRing → Task 13
- FakeStatusBar / TaskRow (+10 float) / MoodPicker → Task 14
- Navigation gate + tabs + stub screens → Task 15
- Onboarding → Task 16
- Home → Task 17
- Planning → Task 18
- Focus setup + running → Task 19
- Rust → Task 20
- Breathing modal → Task 21
- Dagboek index + writer → Task 22
- Meditation (setup → running → done) → Task 23
- Mijn boom → Task 24
- Settings with persisted prefs → Task 25
- Haptics + smoke test → Task 26
- AsyncStorage hydration gate → Task 15 (root `_layout`)
- Out-of-scope items (chat, AI logic, audio, OS lock, notifications) → explicitly omitted

No "TBD"/"TODO"/"implement later" markers. All store types and method names are consistent between tasks (verified `toggleTask`, `addPoints`, `upsertToday`, `nextPhase` etc. spelled the same throughout). Every code step shows full code blocks. Every test step has the test and the expected fail/pass.
