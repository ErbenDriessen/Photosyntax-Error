// powerplant/app/buddy/[id].tsx
import { useLocalSearchParams, router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { DuskBackground } from "../../components/DuskBackground";
import { FakeStatusBar } from "../../components/FakeStatusBar";
import { GlassCard } from "../../components/GlassCard";
import { useBuddyStore } from "../../stores/useBuddyStore";

export default function BuddyChat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const buddies = useBuddyStore((s) => s.buddies);
  const sendMessage = useBuddyStore((s) => s.sendMessage);

  const buddy = buddies.find((b) => b.id === id);
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: false }), 100);
  }, [buddy?.messages.length]);

  if (!buddy) {
    return (
      <View className="flex-1 items-center justify-center">
        <DuskBackground />
        <Text className="text-white/60">Buddy niet gevonden.</Text>
      </View>
    );
  }

  function handleSend() {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    sendMessage(buddy!.id, text);
  }

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={0}
    >
      <DuskBackground />
      <FakeStatusBar />

      {/* Header */}
      <View className="px-6 pt-2 flex-row items-center gap-3 mb-3">
        <Pressable onPress={() => router.back()}>
          <Text className="text-white/70 text-lg font-bold">←</Text>
        </Pressable>
        <View
          className="w-9 h-9 rounded-full bg-primary/20 border border-primary-soft/30 items-center justify-center"
        >
          <Text style={{ fontSize: 17 }}>{buddy.avatar}</Text>
        </View>
        <View className="flex-1">
          <Text className="text-white font-extrabold text-base">{buddy.name}</Text>
          <Text className="text-white/45 text-[11px]">{buddy.goal}</Text>
        </View>
      </View>

      {/* Status banner */}
      <View className="mx-5 mb-2">
        <GlassCard variant="green" className="px-4 py-2 flex-row items-center gap-2">
          <Text style={{ fontSize: 13 }}>💬</Text>
          <Text className="text-white/70 text-xs flex-1" numberOfLines={1}>
            "{buddy.status}"
          </Text>
        </GlassCard>
      </View>

      {/* Messages */}
      <ScrollView
        ref={scrollRef}
        contentContainerClassName="px-5 pt-2 pb-4"
        style={{ flex: 1 }}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
      >
        {buddy.messages.length === 0 ? (
          <View className="items-center mt-16">
            <Text style={{ fontSize: 36 }}>🌱</Text>
            <Text className="text-white/50 text-sm mt-3 text-center">
              Stuur een aanmoediging!
            </Text>
          </View>
        ) : (
          <View style={{ gap: 8 }}>
            {buddy.messages.map((msg) => (
              <View
                key={msg.id}
                className={`flex-row ${msg.fromMe ? "justify-end" : "justify-start"}`}
              >
                <View style={{ maxWidth: "78%" }}>
                  <View
                    className={
                      msg.fromMe
                        ? "bg-primary/80 rounded-3xl rounded-br-md px-4 py-3"
                        : "bg-white/10 border border-white/10 rounded-3xl rounded-bl-md px-4 py-3"
                    }
                  >
                    <Text
                      className={`text-sm leading-snug ${msg.fromMe ? "text-white font-semibold" : "text-white/85"}`}
                    >
                      {msg.text}
                    </Text>
                  </View>
                  <Text
                    className={`text-white/35 text-[10px] mt-1 ${msg.fromMe ? "text-right" : "text-left"}`}
                  >
                    {msg.time}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Input bar */}
      <View
        className="mx-5 mb-6 flex-row items-end gap-2"
        style={{ paddingBottom: Platform.OS === "android" ? 8 : 0 }}
      >
        <View className="flex-1 bg-white/[0.07] border border-white/12 rounded-3xl px-4 py-3">
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Stuur een aanmoediging…"
            placeholderTextColor="rgba(255,255,255,0.3)"
            className="text-white text-sm"
            style={{ fontFamily: "Nunito_600SemiBold", maxHeight: 100 }}
            multiline
            returnKeyType="send"
            onSubmitEditing={handleSend}
            blurOnSubmit
          />
        </View>
        <Pressable
          onPress={handleSend}
          className={`w-11 h-11 rounded-full items-center justify-center ${draft.trim() ? "bg-primary" : "bg-white/10"}`}
        >
          <Text className="text-white text-base font-extrabold">›</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
