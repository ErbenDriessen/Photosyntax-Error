# Powerplan(t) — Expo App Translation

**Date:** 2026-05-11
**Author:** Erben + Claude
**Status:** Draft, awaiting approval

## Goal

Port the existing HTML prototype (`Prototype/Powerplan(t).html`) to a real iOS + Android app built with Expo, 1:1 visually and behaviourally. The HTML stays in place as the design reference.

Powerplan(t) is a stress-reduction app for students. The user sets goals at their own pace, follows a calm daily plan, takes rest moments, and watches a tree grow as a reward. No competition, no forcing.

## Decisions

- **Stack:** Expo SDK 52 + Expo Router 4, NativeWind 4, react-native-svg 15, react-native-reanimated 3, Zustand 4 + AsyncStorage, expo-font (Nunito), expo-haptics.
- **Platforms:** iOS + Android, dev tested in Expo Go.
- **Scope (v1):** All screens from the prototype, minus the chat/buddy system (handed off to a teammate). The AI calendar's smart-suggestion logic is also a teammate's epic, but we keep the existing calendar UI as the prototype shows it.
- **Focus mode "phone lock":** Visual-only for v1 — we render the full-screen timer exactly as in the prototype. True OS-level locking is deferred (it requires a native module and is Android-only via lock-task; not worth it now).
- **Audio:** No audio in v1. The meditation ambiance picker stays as a visual choice with no sound playing, matching the current prototype.
- **Project location:** `C:\school\Vase 3\Project 3\powerplant\` — sibling of `Prototype/`.

## Architecture

### Project layout

```
powerplant/
  app/
    _layout.tsx              root stack; gates onboarding vs main app
    index.tsx                redirects to /onboarding or /(tabs)/home
    onboarding.tsx           3-step flow (name → goals → bedtime)
    (tabs)/
      _layout.tsx            bottom tab bar
      home.tsx               Vandaag — tree, today list, bedtime card, CTAs
      planning.tsx           goals + day timeline + AI suggestion card
      rust.tsx               4-tile Rustmoment grid
      tree.tsx               Mijn boom — tree, stats, week grid, next reward
      settings.tsx           Meer — profile + toggles + links
    focus/
      setup.tsx              duration + rounds picker
      running.tsx            full-screen timer (modal presentation)
    dagboek/
      index.tsx              entries list + today's prompt card
      writer.tsx             new/edit entry (modal presentation)
    meditation.tsx           setup → running → done, state-driven within one route
    breathing.tsx            4-7-8 breath overlay (modal presentation)
  components/
    Mascot.tsx               Sprout SVG, optional `breathing` prop
    Tree.tsx                 SVG with `stage` prop (1..7)
    DuskBackground.tsx       gradient + stars + moon + hill silhouettes
    GlassCard.tsx            variant: default | warm | green | strong
    ProgressRing.tsx         shared SVG ring; used by home + focus + meditation
    MoodPicker.tsx           5 emoji moods (moe/onrustig/rustig/blij/dankbaar)
    TaskRow.tsx              check + label + time, with +10 float animation
    Chip.tsx, PrimaryButton.tsx, GhostButton.tsx, SoftButton.tsx
    StatusBar.tsx            fake iOS status bar (9:41 + icons) for fidelity
  stores/
    useUserStore.ts          name, goals, bedtime{h,m}, hasOnboarded, points, treeStage, streak
    useTasksStore.ts         today's tasks (id, label, sub, time, done)
    useJournalStore.ts       entries [{id, date, mood, text}], todayEntryId
    useFocusStore.ts         current session (dur, brk, rnds, running, remaining, currentRnd, isBreak)
  theme/
    tailwind.config.js       full port of prototype tailwind config
    colors.ts                TS-typed export for non-className usage
    typography.ts            Nunito weights
  assets/
    fonts/Nunito-*.ttf
  app.json, tsconfig.json, babel.config.js, metro.config.js
```

### Navigation

- Root `_layout` reads `useUserStore.hasOnboarded`. False → `/onboarding`. True → `/(tabs)/home`.
- Tab bar (5 tabs): **Vandaag** (home), **Planning**, **Mijn boom** (tree), **Rust**, **Meer** (settings).
- Modal screens (presented over tabs, hide tab bar): `focus/running`, `dagboek/writer`, `breathing`, `meditation` (while running phase). Expo Router's `presentation: 'modal'` covers this natively.
- Sub-routes inside Rust (breathing, meditation, dagboek) are reached via taps on the 4 tiles.
- Settings → "Doelen aanpassen" navigates to planning; "Mijn dagboek" navigates to dagboek. Matches the prototype.

### State & persistence

Zustand stores with `persist` middleware writing to AsyncStorage. Each store is independent. On app start, Zustand hydrates from AsyncStorage before the root layout renders content (block on `hasHydrated` to prevent onboarding flash).

Mirror of prototype's `state` object:

| Store | Keys |
|---|---|
| user | `name`, `goals: string[]`, `bedH`, `bedM`, `hasOnboarded`, `points`, `ringProgress`, `treeStage`, `streak` |
| tasks | `today: Task[]` (seeded with 3 prototype tasks on first launch) |
| journal | `entries: Entry[]` (seeded with 3 prototype entries on first launch), `todayEntryId` |
| focus | `dur` (25), `brk` (5), `rnds` (4), runtime: `running`, `remaining`, `currentRnd`, `isBreak` |

Seed data matches the prototype exactly so first-launch UX is identical.

### Theme & styling

The prototype's Tailwind config ports almost verbatim into `tailwind.config.js`:

- Colors: `primary` `#7CB342`, `primary-soft` `#9BCE5C`, `primary-deep` `#6BA235`, `deep` `#2E5D3A`, `cream` `#FAF6E8`, `yellow` `#FFF4C2`, `mist` `#E8EFE3`, `bark` `#8B6F47`, `night` `#1B3A2F`, `dusk-1..4`.
- `fontFamily.sans = ['Nunito']`.
- `borderRadius`: `4xl: 2rem`, `5xl: 2.5rem`.
- Custom shadows (`soft`, `glow`) declared in config and used via NativeWind.

Custom utility classes (`glass`, `glass-warm`, `glass-green`, `glass-strong`) are implemented as **reusable components** (`<GlassCard variant="warm">`), not className utilities, because NativeWind doesn't support `backdrop-filter`. We approximate the frosted look with a darkened semi-transparent fill (`bg-white/8`, border `border-white/10`, plus an `expo-blur` `<BlurView>` underneath where it matters — primarily the tab bar and the focus screen background).

Background gradients (`dusk-bg`, `dusk-bg.warm`, `dusk-bg.deep`) are implemented via `expo-linear-gradient` inside the shared `<DuskBackground>` component, which also draws stars (small `<View>` dots with Reanimated twinkle), the moon glow (radial gradient via `react-native-svg` `<RadialGradient>`), and the bottom hill silhouettes (SVG path from the prototype).

### Animations (Reanimated 3)

| Prototype animation | RN implementation |
|---|---|
| `breathe` (mascot scale 1 ↔ 1.04, 4.8s loop) | `withRepeat(withTiming(...))` on `scale` |
| `breathe-slow` (7s loop) | same, different duration |
| `sway` (tree rotate -1° ↔ 1°, 6s loop) | `withRepeat(withTiming(...))` on `rotate` |
| `fade-in` (opacity + translateY 320ms) | `Animated.View` with mount transition |
| `pop-in` (240ms scale .94 → 1) | `withSpring(...)` |
| `twinkle` (3s opacity/scale loop) | `withRepeat(...)` on `<Star>` component |
| Progress ring (`stroke-dashoffset`) | `Animated` `strokeDashoffset` prop on `<AnimatedCircle>` from react-native-svg |
| Breathing bar (height 30 → 220 → 30) | `useSharedValue` driving `height` with `withTiming` over 4s/7s/8s |
| `+10` float (1.2s rise + fade) | mount + `withSequence(withTiming(...), withTiming(...))`, unmount after 1.3s |
| Focus timer countdown | `setInterval(1000)` updating Zustand `remaining`; ring fill derives from `remaining/total` |
| Bloom message on phase end | conditional mount + fade |

### Screen-by-screen mapping

Each prototype screen maps to one Expo Router route. Below is the responsibility split; each is essentially a transcription job, not new design.

1. **Onboarding** (3 steps in one route, internal step state):
   - Step 1: name input → writes `useUserStore.name`.
   - Step 2: goal chips (multi-select) → writes `useUserStore.goals`.
   - Step 3: bedtime picker (hour ± 1, minute ± 15) → writes `bedH`/`bedM`.
   - "Klaar" sets `hasOnboarded = true`, root layout redirects to home.
   - Mascot shown breathing on each step.

2. **Home (Vandaag):** greeting with name, glass card hero with tree + progress ring + mascot + point pill, today task list (tap to toggle done → +10 points + float animation + ring fill bump), bedtime card, 2 CTAs (planning / focus setup). Mascot in app bar opens settings.

3. **Planning:** goals list (from `useUserStore.goals`, each toggleable for the week), AI day timeline (static cards mirroring prototype: 08:30 wandeling, 10:00 school, 13:00 studeerblok, 17:30 eten, 20:30 rustmoment), AI suggestion card (static "Je planning is best vol…" with two buttons). Add-goal button no-op for now (epic owned by teammate).

4. **Focus setup:** mascot, duration picker (3 options: 25/5, 50/10, eigen 15/3), rounds picker (1/2/3/4), start button → navigates to `/focus/running`.

5. **Focus running (modal):** label ("Werkblok X van Y"), large ring + countdown, breathing mascot, motivational quote. Phase transitions follow prototype exactly: work → "bloom" message + +20 points + ring fill → break → next work. Final round shows "✓ Klaar" then returns home. "Noodstop" returns to focus setup.

6. **Rust:** title + subtitle + 4 tiles (breathing → opens breathing modal; meditation → meditation route; dagboek → dagboek route; bekijk morgen → planning).

7. **Breathing overlay (modal):** 4-7-8 ritme, 4 rounds. Bar grows on inhale, holds, shrinks on exhale, updates cue text. Close button. Same exact timings as prototype (4s / 7s / 8s).

8. **Dagboek index:** today's prompt card (state-driven: "nog niet geschreven" vs preview + mood), entries list (oldest below), empty state. Tap card or tap "Schrijf nu" → writer modal.

9. **Dagboek writer (modal):** date header, mood picker (5 options), textarea, 3 prompt chips (tap to prepend a starter sentence). Save → upserts an entry for today, sets `todayEntryId`, returns to index. Cancel just dismisses.

10. **Meditation:** duration picker (3/5/10 min), ambiance picker (stilte/bos/regen — visual only). Start → running phase shows ring + countdown + breathing mascot + soft halo + cue text. End shows "Mooi gedaan 🌿" then returns to rust.

11. **Mijn boom:** tree centred (with sway), butterfly decoration, ground shadow, 3 stat cards (punten / streak / week), this-week grid (m/d/w/d/v/z/z with done/empty/upcoming states), warm encouragement card, "Volgende beloning" card with progress bar. Tree size derives from `treeStage` (1-7).

12. **Settings (Meer):** profile row (mascot + name + stage), preferences group (4 toggles: geluid / meldingen / donkere modus / bedtijd-herinnering — all persisted in user store, none functional yet), goals & app group (4 link rows; doelen → planning, dagboek → dagboek, export & about no-op).

13. **Bottom tab bar:** custom render in `(tabs)/_layout` so we can match the prototype's pill-shaped centred bar with blur + border + active dot. Hidden during onboarding and during focus-running (Expo Router options).

### Asset porting

The prototype's inline SVG mascot and tree templates port directly to react-native-svg JSX. The mascot is one SVG; the tree has 7 visual stages — for v1 we render **one tree** (stage 3, jonge boom) faithfully matching the prototype, and define a `stage` prop accepting 1-7 with sensible scale/foliage variations. Higher fidelity per-stage art can be added later without changing the API.

The user may later drop in PNG art (mirroring the prototype's `usePngs` flag). Out of scope for v1 — components stay as react-native-svg.

## Out of scope (for v1)

- Chat / buddy system (teammate's epic).
- Real AI day-planning logic (teammate's epic; UI stays as the static prototype shows).
- True OS-level focus-mode phone lock.
- Audio for meditation ambiance.
- Notifications (toggles are visual only).
- Multi-day task scheduling / monthly calendar.
- Authentication and any backend (all data stays on-device).
- Dark mode toggle (the app is already dark-themed; toggle is visual placeholder).
- Tips & tricks / chat-gpt-style search.

## Risks & mitigations

- **NativeWind 4 + new RN versions can have edge cases.** Mitigation: pin known-working versions in `package.json` (Expo SDK 52 + NativeWind 4.x stable).
- **Backdrop blur visual gap on Android.** Mitigation: use `<BlurView>` from `expo-blur` only where the effect is essential (tab bar, modals); elsewhere a darkened semi-transparent fill is good enough and looks consistent across platforms.
- **Reanimated worklet errors are notoriously confusing on first setup.** Mitigation: configure the Reanimated Babel plugin first, run one trivial animated component before building the rest.
- **Fonts in Expo Go take a moment to load.** Mitigation: render a tiny splash placeholder until `useFonts()` resolves; matches the prototype's calm aesthetic.

## Acceptance

Done when a fresh `npx expo start` from `powerplant/` launches the app, lets a new user complete onboarding (name + ≥1 goal + bedtime), lands them on home, and lets them:

- Toggle today's tasks (with point animation).
- Navigate every tab and see the prototype's content.
- Start a focus session, run through one work block + break, see the "bloom" message and points/ring update.
- Open the breathing overlay and complete one round.
- Start a meditation session (3 min) and see it complete.
- Write a journal entry with a mood, save it, see it appear in the entries list, kill the app, reopen, and see the entry still there.
- See the tree, stats, and week grid on the tree screen.
- Toggle settings preferences and see them persist across app restarts.

Visual: each screen matches the prototype's layout, colors, typography, and feel within reasonable platform variation.
