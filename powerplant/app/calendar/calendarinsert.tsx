// Insert calendar from user input or Google calander sync

import { View, Text, TextInput, Pressable, ScrollView } from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import { SoftButton } from "../../components/buttons";
import { useCalendarStore } from "../../stores/useCalendarStore";


type Day = {
  id: number;
  label: string;
};

const DAYS: Day[] = [
  { id: 1, label: "Maandag" },
  { id: 2, label: "Dinsdag" },
  { id: 3, label: "Woensdag" },
  { id: 4, label: "Donderdag" },
  { id: 5, label: "Vrijdag" },
  { id: 6, label: "Zaterdag" },
  { id: 0, label: "Zondag" },
];

const TYPES = [
  { label: "School", emoji: "📚" },
  { label: "Werk", emoji: "💼" },
  { label: "Sport", emoji: "⚽" },
  { label: "Vrije tijd", emoji: "🎮" },
];

export default function CalendarInsert() {
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [selectedDays, setSelectedDays] = useState<number[]>([]);
  const [type, setType] = useState(TYPES[0]);
  const addEntry = useCalendarStore((s) => s.addEntry);

  function toggleDay(id: number) {
    if (selectedDays.includes(id)) {
      setSelectedDays(selectedDays.filter(d => d !== id));
    } else {
      setSelectedDays([...selectedDays, id]);
    }
  }

function save() {
  addEntry({
    id: Date.now().toString(),
    title,
    time,
    endTime,
    days: selectedDays,
    category:
      type.label === "School"
        ? "school"
        : type.label === "Werk"
        ? "work"
        : type.label === "Sport"
        ? "sport"
        : "other",
    emoji: type.emoji,
  });

  router.back();
}

  return (
    <View className="flex-1 bg-black px-5 pt-10">
      <Text className="text-white text-2xl font-bold mb-6">
        Kalender vullen
      </Text>

      {/* TITEL */}
      <Text className="text-white/60 mb-2">Activiteit</Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Bijv. school, werk, voetbal"
        placeholderTextColor="#666"
        className="bg-white/10 text-white p-3 rounded-xl mb-4"
      />

      {/* TIJD */}
      <Text className="text-white/60 mb-2">Tijd</Text>
      <TextInput
        value={time}
        onChangeText={setTime}
        placeholder="08:30"
        placeholderTextColor="#666"
        className="bg-white/10 text-white p-3 rounded-xl mb-4"
      />

      <Text className="text-white/60 mb-2">Eindtijd</Text>
      <TextInput
        value={endTime}
        onChangeText={setEndTime}
        placeholder="09:30"
        placeholderTextColor="#666"
        className="bg-white/10 text-white p-3 rounded-xl mb-4"
        />

      {/* TYPE */}
      <Text className="text-white/60 mb-2">Type</Text>
      <View className="flex-row gap-2 mb-4 flex-wrap">
        {TYPES.map((t) => (
          <Pressable
            key={t.label}
            onPress={() => setType(t)}
            className={`px-3 py-2 rounded-xl border ${
              type.label === t.label
                ? "bg-primary-soft/30 border-primary-soft"
                : "bg-white/5 border-white/10"
            }`}
          >
            <Text className="text-white">
              {t.emoji} {t.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* DAGEN */}
      <Text className="text-white/60 mb-2">Herhaal op</Text>
      <ScrollView className="max-h-48 mb-4">
        {DAYS.map(day => (
          <Pressable
            key={day.id}
            onPress={() => toggleDay(day.id)}
            className={`p-3 rounded-xl mb-2 border ${
              selectedDays.includes(day.id)
                ? "bg-primary-soft/30 border-primary-soft"
                : "bg-white/5 border-white/10"
            }`}
          >
            <Text className="text-white">{day.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* OPSLAAN */}
      <Pressable
        onPress={save}
        className="bg-primary-soft p-4 rounded-xl"
      >
        <Text className="text-black text-center font-bold">
          Opslaan in kalender
        </Text>
      </Pressable>
      
        <View className="px-5 pb-8 pt-3">
            <SoftButton
            label="Terug naar overzicht"
            onPress={() => router.back()}
            />
        </View>
    </View>
  );
}