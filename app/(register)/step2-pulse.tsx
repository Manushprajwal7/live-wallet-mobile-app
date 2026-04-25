import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "../../components/Screen";
import { Header } from "../../components/Header";
import { StepIndicator } from "../../components/StepIndicator";
import { PulseAnimation } from "../../components/PulseAnimation";
import { Button } from "../../components/Button";
import { Text } from "../../components/Text";
import { usePulse } from "../../hooks/usePulse";
import { updateDraft } from "../../lib/registration";
import { bump, success } from "../../lib/haptics";
import { colors } from "../../lib/theme";
import { sha256Hex } from "../../lib/hash";

export default function Step2Pulse() {
  const router = useRouter();
  const pulse = usePulse();
  const [captured, setCaptured] = useState(false);

  const connect = async () => {
    bump();
    await pulse.connect();
  };

  const capture = async () => {
    if (!pulse.isReady) return;
    setCaptured(true);
    const bpmSignature = sha256Hex(
      `pulse:${pulse.bpm}:${pulse.raw}:${Date.now()}`,
    );
    await updateDraft({
      bpm: pulse.bpm,
      bpmSignature,
      pulseSource: pulse.source || "device",
    });
    success();
  };

  const continueNext = () => router.push("/(register)/step3-location");

  return (
    <Screen>
      <Header onBack={() => router.back()} title="REGISTER" />

      <View style={styles.top}>
        <StepIndicator total={5} current={2} label="LIVENESS" />
        <View style={{ marginTop: 18 }}>
          <Text variant="h1">Prove you are alive.</Text>
          <Text variant="body" tone="muted" style={{ marginTop: 8 }}>
            We pair with the LiveWallet pulse sensor over Bluetooth. No
            device? We'll fall back to simulation mode so you can still demo.
          </Text>
        </View>
      </View>

      <View style={styles.center}>
        <PulseAnimation
          bpm={pulse.bpm}
          live={pulse.live}
          connecting={pulse.connecting}
          source={pulse.source}
          width={320}
          height={160}
        />

        {pulse.live && !captured && (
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

        {pulse.live && !pulse.isReady && !captured && (
          <Text variant="caption" tone="danger">
            Place finger properly to capture
          </Text>
        )}
      </View>

      <View style={styles.footer}>
        {!pulse.live ? (
          <Button
            title={pulse.connecting ? "Scanning..." : "Connect Device"}
            loading={pulse.connecting}
            onPress={connect}
            size="lg"
          />
        ) : !captured ? (
          <Button
            title="Capture Heartbeat"
            disabled={!pulse.isReady}
            onPress={capture}
            size="lg"
          />
        ) : (
          <Button title="Continue" onPress={continueNext} size="lg" />
        )}

        <Text
          variant="caption"
          tone="muted"
          style={{ textAlign: "center", marginTop: 12 }}
        >
          LIVENESS CONFIRMED · PULSE HASHED LOCALLY
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: 24, paddingTop: 4 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 28,
    paddingHorizontal: 24,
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
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 18,
  },
});
