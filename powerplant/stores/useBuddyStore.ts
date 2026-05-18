// powerplant/stores/useBuddyStore.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type Message = {
  id: string;
  text: string;
  fromMe: boolean;
  time: string;
};

export type Buddy = {
  id: string;
  name: string;
  goal: string;
  avatar: string;
  status: string;
  messages: Message[];
};

const INITIAL_BUDDIES: Buddy[] = [
  {
    id: "1",
    name: "Selin",
    goal: "Minder stress",
    avatar: "🌿",
    status: "Goed bezig vandaag! 💪",
    messages: [
      { id: "m1", text: "Hey! Hoe gaat het met je doelen?", fromMe: false, time: "10:23" },
    ],
  },
  {
    id: "2",
    name: "Daan",
    goal: "Meer bewegen",
    avatar: "🌱",
    status: "Vandaag 20 min gewandeld ✓",
    messages: [
      { id: "m2", text: "Heb je je focus-blok al gedaan?", fromMe: false, time: "09:45" },
    ],
  },
];

const EXTRA_BUDDIES: Buddy[] = [
  {
    id: "3",
    name: "Lena",
    goal: "Betere slaap",
    avatar: "🍃",
    status: "Vroeg naar bed gegaan!",
    messages: [
      { id: "m3", text: "Goed bezig! Trots op je 👏", fromMe: false, time: "Gisteren" },
    ],
  },
  {
    id: "4",
    name: "Ravi",
    goal: "Schooldoelen",
    avatar: "🌾",
    status: "Klaar met huiswerk ✓",
    messages: [],
  },
  {
    id: "5",
    name: "Yasmin",
    goal: "Minder stress",
    avatar: "🌸",
    status: "Meditatie gedaan 🧘",
    messages: [],
  },
];

const AUTO_REPLIES = [
  "Goed bezig! 💪",
  "Dat klinkt top!",
  "Ik ook! Volhouden 🌱",
  "Mooi zo, ga zo door!",
  "Inspirerend!",
  "Je doet het super.",
  "Trots op je 👏",
  "Samen komen we er!",
  "Nice! Keep it up 🌿",
];

type BuddyState = {
  buddies: Buddy[];
  myStatus: string;
  chatEnabled: boolean;
  setMyStatus: (status: string) => void;
  toggleChat: () => void;
  sendMessage: (buddyId: string, text: string) => void;
  receiveReply: (buddyId: string) => void;
  requestNewBuddy: () => boolean;
};

export const useBuddyStore = create<BuddyState>()(
  persist(
    (set, get) => ({
      buddies: INITIAL_BUDDIES,
      myStatus: "Vandaag gefocust gewerkt ✓",
      chatEnabled: true,

      setMyStatus: (status) => set({ myStatus: status }),

      toggleChat: () => set((s) => ({ chatEnabled: !s.chatEnabled })),

      sendMessage: (buddyId, text) => {
        const time = new Date().toLocaleTimeString("nl-NL", {
          hour: "2-digit",
          minute: "2-digit",
        });
        const msg: Message = { id: `${Date.now()}`, text, fromMe: true, time };
        set((s) => ({
          buddies: s.buddies.map((b) =>
            b.id === buddyId ? { ...b, messages: [...b.messages, msg] } : b
          ),
        }));
        setTimeout(
          () => get().receiveReply(buddyId),
          1200 + Math.random() * 2000,
        );
      },

      receiveReply: (buddyId) => {
        const reply = AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)];
        const time = new Date().toLocaleTimeString("nl-NL", {
          hour: "2-digit",
          minute: "2-digit",
        });
        const msg: Message = { id: `${Date.now()}-r`, text: reply, fromMe: false, time };
        set((s) => ({
          buddies: s.buddies.map((b) =>
            b.id === buddyId ? { ...b, messages: [...b.messages, msg] } : b
          ),
        }));
      },

      requestNewBuddy: () => {
        const existingIds = get().buddies.map((b) => b.id);
        const available = EXTRA_BUDDIES.filter((b) => !existingIds.includes(b.id));
        if (available.length === 0) return false;
        set((s) => ({ buddies: [...s.buddies, available[0]] }));
        return true;
      },
    }),
    { name: "powerplant-buddy", storage: createJSONStorage(() => AsyncStorage) },
  ),
);
