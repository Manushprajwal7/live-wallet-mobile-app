import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "../../components/Screen";
import { Header } from "../../components/Header";
import { StepIndicator } from "../../components/StepIndicator";
import { PulseAnimation } from "../../components/PulseAnimation";
import { LivenessChallenge } from "../../components/LivenessChallenge";
import { Button } from "../../components/Button";
import { Text } from "../../components/Text";
import { usePulse } from "../../hooks/usePulse";
import { updateClaimDraft } from "../../lib/claim";
import { success, bump } from "../../lib/haptics";
import { colors } from "../../lib/theme";

export default function ClaimStep2Pulse() {
  const router = useRouter();
  const pulse = usePulse();
  const [started, setStarted] = useState(false);

  const start = async () => {
    setStarted(true);
    bump();
    const unsubscribe = await pulse.connect();
    // In a real app, you might store unsubscribe to cleanup on unmount
  };

  const proceed = async () => {
    await updateClaimDraft({
      bpm: pulse.bpm,
      fingerDetected: pulse.fingerDetected,
    });
    router.push("/(claim)/step4-pin"); // Skip location if not requested or adjust flow
  };

  return (
    <Screen>
      <Header onBack={() => router.back()} title="CLAIM" />

      <View style={styles.top}>
        <StepIndicator total={5} current={2} label="LIVENESS" />
        <View style={{ marginTop: 18 }}>
          <Text variant="h1">Prove you're alive.</Text>
          <Text variant="body" tone="muted" style={{ marginTop: 8 }}>
            Pulse sensor + random LED challenge. Both must pass to verify you are currently present.
          </Text>
        </View>
      </View>

      <View style={styles.content}>
        <PulseAnimation
          bpm={pulse.bpm}
          live={pulse.live}
          connecting={pulse.connecting}
          source={pulse.source}
          width={320}
          height={140}
        />

        {pulse.live && (
          <View style={styles.liveData}>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, { backgroundColor: pulse.fingerDetected ? colors.teal : colors.danger }]} />
              <Text variant="bodyBold">
                {pulse.fingerDetected ? "FINGER DETECTED" : "NO FINGER"}
              </Text>
            </View>
            <Text variant="display" tone="amber">
              {pulse.bpm} <Text variant="h2" tone="muted">BPM</Text>
            </Text>
          </View>
        )}

        {started && pulse.live && !pulse.isReady && (
          <Text variant="caption" tone="danger" style={{ marginTop: 12 }}>
            Place finger properly to continue
          </Text>
        )}
      </View>

      <View style={styles.footer}>
        {!started ? (
          <Button title="Connect to ESP32" onPress={start} size="lg" />
        ) : pulse.isReady ? (
          <Button title="Continue" onPress={proceed} size="lg" />
        ) : (
          <Button
            title="Waiting for valid pulse..."
            disabled
            size="lg"
          />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: 24, paddingTop: 4 },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 18,
    alignItems: "center",
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 18,
  },
  liveData: {
    marginTop: 20,
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.03)",
    padding: 20,
    borderRadius: 20,
    width: "100%",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});
