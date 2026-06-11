import { useCalendarStore } from "../stores/useCalendarStore";

export type PlanTone = "primary" | "bark" | "warm" | "neutral";

export type PlanBlock = {
  time: string;   
  label: string;  
  sub: string;    
  emoji: string;  
  tone: PlanTone; 
};

export type PlanSuggestion = {
  text: string;
  primaryAction?: { label: string }; // gele "doe het" knop
  dismissAction?: { label: string }; // grijze "laat zo" knop
};

export type RecurringTask = {
  id: string;
  title: string;
  time: string;
  days: number[];
  emoji: string;
  tone: PlanTone;
};


const RECURRING_TASKS: RecurringTask[] = [
  {
    id: "school",
    title: "School",
    time: "08:30",
    days: [1, 2, 3, 4, 5],
    emoji: "📚",
    tone: "bark",
  },
  {
    id: "training",
    title: "Voetbaltraining",
    time: "18:00",
    days: [2, 4],
    emoji: "⚽",
    tone: "primary",
  }]

export function getPlannedDay(): PlanBlock[] {
  const today = new Date().getDay();

  const entries = useCalendarStore
    .getState()
    .entries
    .filter((entry) => entry.days.includes(today));

  return entries
  .filter((entry) => entry.days.includes(today))
  .sort((a, b) => {
    const [aHour, aMinute] = a.time.split(":").map(Number);
    const [bHour, bMinute] = b.time.split(":").map(Number);

    return (aHour * 60 + aMinute) - (bHour * 60 + bMinute);
  })
  .map((entry) => ({
    time: entry.time,
    label: entry.title,
    sub: "Vaste activiteit",
    emoji: entry.emoji,
    tone:
      entry.category === "school"
        ? "bark"
        : entry.category === "sport"
        ? "primary"
        : entry.category === "work"
        ? "neutral"
        : "warm",
  }));
}

export function getSuggestion(): PlanSuggestion | null {
  const blockCount = getPlannedDay().length;

  if (blockCount >= 5) {
    return {
      text: "Je agenda is behoorlijk gevuld vandaag.",
      primaryAction: { label: "Bekijk planning" },
      dismissAction: { label: "Laat zo" },
    };
  }
  return null
}
