// powerplant/app/buddy/index.tsx
import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { DuskBackground } from "../../components/DuskBackground";
import { FakeStatusBar } from "../../components/FakeStatusBar";
import { GlassCard } from "../../components/GlassCard";
import { Mascot } from "../../components/Mascot";
import { GhostButton, PrimaryButton } from "../../components/buttons";
import { useBuddyStore } from "../../stores/useBuddyStore";

export default function BuddyIndex() {
  const buddies = useBuddyStore((s) => s.buddies);
  const myStatus = useBuddyStore((s) => s.myStatus);
  const chatEnabled = useBuddyStore((s) => s.chatEnabled);
  const setMyStatus = useBuddyStore((s) => s.setMyStatus);
  const toggleChat = useBuddyStore((s) => s.toggleChat);
  const requestNewBuddy = useBuddyStore((s) => s.requestNewBuddy);

  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [draftStatus, setDraftStatus] = useState(myStatus);

  function handleSaveStatus() {
    if (draftStatus.trim()) setMyStatus(draftStatus.trim());
    setStatusModalVisible(false);
  }

  function handleNewBuddy() {
    const added = requestNewBuddy();
    if (!added) {
      Alert.alert("Geen nieuwe buddy's beschikbaar", "Probeer het later nog eens.");
    }
  }

  return (
    <View className="flex-1">
      <DuskBackground />
      <FakeStatusBar />

      {/* Header */}
      <View className="px-6 pt-2 flex-row items-center justify-between mb-2">
        <View className="flex-row items-center gap-2">
          <Pressable onPress={() => router.back()}>
            <Text className="text-white/70 text-lg font-bold">←</Text>
          </Pressable>
          <Text className="text-white text-2xl font-extrabold">Buddy</Text>
        </View>
        <Mascot size={36} />
      </View>

      <ScrollView contentContainerClassName="px-5 pt-2 pb-40">
        {/* My status card */}
        <GlassCard variant="green" className="p-4 mb-4">
          <Text className="text-primary-soft text-xs font-bold uppercase tracking-widest mb-1">
            Jouw status
          </Text>
          <Text className="text-white/85 text-sm leading-snug">"{myStatus}"</Text>
        </GlassCard>

        {/* Chat toggle */}
        <GlassCard className="p-4 mb-5 flex-row items-center justify-between">
          <View>
            <Text className="text-white font-bold">Chatfunctie</Text>
            <Text className="text-white/50 text-xs mt-0.5">
              {chatEnabled ? "Buddy's kunnen je berichten" : "Je ontvangt geen berichten"}
            </Text>
          </View>
          <Switch
            value={chatEnabled}
            onValueChange={toggleChat}
            trackColor={{ false: "rgba(255,255,255,0.15)", true: "#9BCE5C" }}
            thumbColor="#fff"
          />
        </GlassCard>

        {/* Buddy list header */}
        <Text className="text-white/55 text-xs font-bold uppercase tracking-widest px-1 mb-3">
          Jouw buddy's
        </Text>

        {buddies.length === 0 ? (
          <GlassCard className="p-8 items-center mb-4">
            <Text style={{ fontSize: 32 }}>🌱</Text>
            <Text className="text-white font-bold mt-3">Nog geen buddy's</Text>
            <Text className="text-white/55 text-xs text-center mt-1">
              Zoek een buddy met een vergelijkbaar doel.
            </Text>
          </GlassCard>
        ) : (
          <View style={{ gap: 10 }}>
            {buddies.map((buddy) => {
              const lastMsg = buddy.messages[buddy.messages.length - 1];
              return (
                <Pressable
                  key={buddy.id}
                  onPress={() =>
                    chatEnabled
                      ? router.push(`/buddy/${buddy.id}` as any)
                      : Alert.alert(
                          "Chat uitgeschakeld",
                          "Zet de chatfunctie aan om berichten te sturen.",
                        )
                  }
                >
                  <GlassCard className="p-4 flex-row items-center gap-3">
                    {/* Avatar */}
                    <View
                      className="w-11 h-11 rounded-full bg-primary/20 border border-primary-soft/30 items-center justify-center"
                    >
                      <Text style={{ fontSize: 20 }}>{buddy.avatar}</Text>
                    </View>

                    {/* Info */}
                    <View className="flex-1">
                      <View className="flex-row items-center justify-between">
                        <Text className="text-white font-bold">{buddy.name}</Text>
                        {lastMsg && (
                          <Text className="text-white/40 text-[10px]">{lastMsg.time}</Text>
                        )}
                      </View>
                      <Text className="text-white/50 text-xs mt-0.5" numberOfLines={1}>
                        {lastMsg ? lastMsg.text : buddy.status}
                      </Text>
                    </View>

                    <Text className="text-white/30 text-base">›</Text>
                  </GlassCard>
                </Pressable>
              );
            })}
          </View>
        )}

        {/* Action buttons */}
        <View className="mt-6" style={{ gap: 10 }}>
          <PrimaryButton label="🔍 Zoek nieuwe buddy" onPress={handleNewBuddy} />
          <GhostButton
            label="💬 Deel status"
            onPress={() => {
              setDraftStatus(myStatus);
              setStatusModalVisible(true);
            }}
          />
        </View>

        <Text className="text-center text-white/30 text-xs mt-6">
          Zonder cijfers en zonder competitie.
        </Text>
      </ScrollView>

      {/* Status modal */}
      <Modal
        visible={statusModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setStatusModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center px-6" style={{ backgroundColor: "rgba(0,0,0,0.6)" }}>
          <GlassCard variant="strong" className="p-6 w-full">
            <Text className="text-white text-lg font-extrabold mb-1">Deel je status</Text>
            <Text className="text-white/55 text-xs mb-4">
              Laat je buddy's weten hoe het gaat.
            </Text>
            <TextInput
              value={draftStatus}
              onChangeText={setDraftStatus}
              placeholder="bijv. Vandaag mijn doel gehaald ✓"
              placeholderTextColor="rgba(255,255,255,0.3)"
              className="text-white text-sm"
              style={{
                backgroundColor: "rgba(255,255,255,0.07)",
                borderRadius: 14,
                padding: 14,
                borderWidth: 1,
                borderColor: "rgba(255,255,255,0.12)",
                marginBottom: 16,
                fontFamily: "Nunito_600SemiBold",
              }}
              maxLength={80}
              returnKeyType="done"
              onSubmitEditing={handleSaveStatus}
            />
            <View style={{ gap: 8 }}>
              <PrimaryButton label="Opslaan" onPress={handleSaveStatus} />
              <GhostButton label="Annuleer" onPress={() => setStatusModalVisible(false)} />
            </View>
          </GlassCard>
        </View>
      </Modal>
    </View>
  );
}
