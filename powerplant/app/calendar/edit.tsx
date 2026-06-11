import { View, Text, Pressable, TextInput, ScrollView } from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import { useCalendarStore } from "../../stores/useCalendarStore";

const DAYS_MAP: Record<number, string> = {
  0: "Zo",
  1: "Ma",
  2: "Di",
  3: "Wo",
  4: "Do",
  5: "Vr",
  6: "Za",
};

export default function EditCalendar() {
  const { entries, removeEntry, updateEntry } = useCalendarStore();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTime, setEditTime] = useState("");
  const [editEndTime, setEditEndTime] = useState("");

  function startEdit(id: string, time: string, endTime: string) {
    setEditingId(id);
    setEditTime(time);
    setEditEndTime(endTime);
  }

  function saveEdit(id: string) {
    const entry = entries.find((e) => e.id === id);
    if (!entry) return;

    updateEntry({
      ...entry,
      time: editTime,
      endTime: editEndTime,
    });

    setEditingId(null);
  }

  return (
    <View className="flex-1 bg-black px-5 pt-10">
      <Text className="text-white text-2xl font-bold mb-6">
        Bewerk planning
      </Text>

      <ScrollView>
        {entries.map((entry) => (
          <View key={entry.id} className="bg-white/10 p-4 rounded-xl mb-3">

            {/* TITEL */}
            <Text className="text-white font-bold text-base">
              {entry.emoji} {entry.title}
            </Text>

            {/* DAGEN */}
            <Text className="text-white/60 text-xs mt-1">
              {entry.days.map((d) => DAYS_MAP[d]).join(" • ")}
            </Text>

            {/* TIJDEN */}
            {editingId === entry.id ? (
              <>
                <TextInput
                  value={editTime}
                  onChangeText={setEditTime}
                  placeholder="Starttijd (08:30)"
                  placeholderTextColor="#666"
                  className="bg-white/20 text-white p-2 rounded mt-3"
                />

                <TextInput
                  value={editEndTime}
                  onChangeText={setEditEndTime}
                  placeholder="Eindtijd (10:00)"
                  placeholderTextColor="#666"
                  className="bg-white/20 text-white p-2 rounded mt-2"
                />

                <Pressable
                  onPress={() => saveEdit(entry.id)}
                  className="bg-primary-soft mt-3 p-2 rounded"
                >
                  <Text className="text-black text-center font-bold">
                    Opslaan
                  </Text>
                </Pressable>
              </>
            ) : (
              <>
                {/* DISPLAY TIJD */}
                <Text className="text-white/70 mt-1">
                  {entry.time} - {entry.endTime}
                </Text>

                {/* ACTIONS */}
                <View className="flex-row gap-2 mt-3">
                  <Pressable
                    onPress={() =>
                      startEdit(entry.id, entry.time, entry.endTime)
                    }
                    className="bg-white/10 px-3 py-2 rounded"
                  >
                    <Text className="text-white">✏️ Tijd</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => removeEntry(entry.id)}
                    className="bg-red-500/30 px-3 py-2 rounded"
                  >
                    <Text className="text-white">🗑 Verwijder</Text>
                  </Pressable>
                </View>
              </>
            )}
          </View>
        ))}
      </ScrollView>

      {/* BACK BUTTON */}
      <Pressable
        onPress={() => router.back()}
        className="bg-white/10 p-4 rounded-xl mt-4"
      >
        <Text className="text-white text-center">
          Terug
        </Text>
      </Pressable>
    </View>
  );
}