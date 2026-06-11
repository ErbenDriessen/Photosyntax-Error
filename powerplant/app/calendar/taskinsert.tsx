import { View, Text, TextInput, Pressable, ActivityIndicator } from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import { useCalendarStore } from "../../stores/useCalendarStore";

/* 🔑 API KEY (alles in 1 bestand) */
const OPENROUTER_API_KEY = "***REMOVED***";

/* ---------------- helpers ---------------- */

function formatMinutes(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function safeParseAI(text: string) {
  try {
    return JSON.parse(
      text.replace(/```json/g, "").replace(/```/g, "").trim()
    );
  } catch (e) {
    console.log("❌ JSON PARSE ERROR:", e);
    return null;
  }
}

/* ---------------- component ---------------- */

export default function TaskInsert() {
  const addEntry = useCalendarStore((s) => s.addEntry);
  const entries = useCalendarStore((s) => s.entries ?? []);

  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState("");
  const [loading, setLoading] = useState(false);

  async function planWithAI() {
    if (!title || !duration) return;

    setLoading(true);

    const payload = {
      model: "openrouter/owl-alpha",
      messages: [
        {
          role: "system",
          content: `
JE BENT EEN STRICT PLANNING ENGINE.

REGELS:
- Opgegeven duration is in minuten
- Geen overlap met bestaande taken
- Dag = 08:00 tot 22:00
- Kies eerste vrije tijdslot behalve als er taken zijn ingepland voor 10:00, dan het tijdslot daarna
- Als je inpland na een bezet tijdslot dat School of Werk is, laat 1 uur vrije tijd tussen de tijdsloten
- Output alleen JSON:
{"start":"HH:MM","end":"HH:MM"}
          `.trim(),
        },
        {
          role: "user",
          content: JSON.stringify({
            task: title,
            duration: Number(duration),
            blocks: entries.map((e) => ({
              title: e.title,
              start: e.time,
              end: e.endTime,
            })),
          }),
        },
      ],
    };

    try {
      console.log("📤 REQUEST:", JSON.stringify(payload, null, 2));

      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        },
        body: JSON.stringify(payload),
      });

      console.log("📥 STATUS:", res.status);

      const data = await res.json();

      console.log("📥 RAW RESPONSE:", JSON.stringify(data, null, 2));

      const content = data?.choices?.[0]?.message?.content;

      console.log("📥 AI CONTENT:", content);

      const parsed = content ? safeParseAI(content) : null;

      console.log("📥 PARSED:", parsed);

      let start = "15:00";
      let end = "15:30";

      const dur = Number(duration) || 30;

      if (parsed?.start && parsed?.end) {
        start = parsed.start;
        end = parsed.end;
      } else {
        console.log("⚠️ FALLBACK USED");

        const now = new Date();
        const base = now.getHours() * 60 + now.getMinutes() + 60;

        start = formatMinutes(base);
        end = formatMinutes(base + dur);
      }

      addEntry({
        id: Date.now().toString(),
        title,
        time: start,
        endTime: end,
        days: [new Date().getDay()],
        category: "other",
        emoji: "🧠",
      });

      router.back();
    } catch (err) {
      console.log("❌ ERROR:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View className="flex-1 bg-black px-5 pt-10">
      <Text className="text-white text-2xl font-bold mb-6">
        Taak plannen met AI
      </Text>

      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Taak"
        placeholderTextColor="#666"
        className="bg-white/10 text-white p-3 rounded-xl mb-4"
      />

      <TextInput
        value={duration}
        onChangeText={setDuration}
        placeholder="Duur (minuten)"
        placeholderTextColor="#666"
        keyboardType="numeric"
        className="bg-white/10 text-white p-3 rounded-xl mb-6"
      />

      <Pressable
        onPress={planWithAI}
        disabled={loading}
        className="bg-primary-soft p-4 rounded-xl"
      >
        {loading ? (
          <ActivityIndicator />
        ) : (
          <Text className="text-black text-center font-bold">
            Laat AI plannen
          </Text>
        )}
      </Pressable>
    </View>
  );
}