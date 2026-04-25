import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "../../components/Screen";
import { Header } from "../../components/Header";
import { StepIndicator } from "../../components/StepIndicator";
import { PinPad } from "../../components/PinPad";
import { Text } from "../../components/Text";
import { updateDraft } from "../../lib/registration";
import { success } from "../../lib/haptics";

export default function Step4Pin() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [phase, setPhase] = useState<"enter" | "confirm">("enter");
  const [shake, setShake] = useState(false);

  useEffect(() => {
    if (phase === "enter" && pin.length === 8) {
      const t = setTimeout(() => setPhase("confirm"), 260);
      return () => clearTimeout(t);
    }
    if (phase === "confirm" && confirm.length === 8) {
      if (confirm === pin) {
        (async () => {
          await updateDraft({ pin });
          success();
          router.push("/(register)/step5-confirm");
        })();
      } else {
        setShake(true);
        const t = setTimeout(() => {
          setConfirm("");
        }, 520);
        return () => clearTimeout(t);
      }
    }
  }, [pin, confirm, phase, router]);

  return (
    <Screen>
      <Header onBack={() => router.back()} title="REGISTER" />
      <View style={styles.top}>
        <StepIndicator total={5} current={4} label="PIN" />
        <View style={{ marginTop: 18 }}>
          <Text variant="h1">
            {phase === "enter" ? "Create a PIN." : "Confirm your PIN."}
          </Text>
          <Text variant="body" tone="muted" style={{ marginTop: 8 }}>
            {phase === "enter"
              ? "Eight digits. Used later to claim aid. Never leaves your device in plaintext."
              : "Enter the same eight digits again."}
          </Text>
        </View>
      </View>

      <View style={styles.padWrap}>
        <PinPad
          value={phase === "enter" ? pin : confirm}
          onChange={(v) => (phase === "enter" ? setPin(v) : setConfirm(v))}
          shake={shake}
          onShakeDone={() => setShake(false)}
        />
      </View>

      <View style={styles.footer}>
        <Text variant="caption" tone="muted" style={{ textAlign: "center" }}>
          PIN HASHED WITH SHA-256 · USED AS WALLET ENCRYPTION KEY
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: 24, paddingTop: 4 },
  padWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 18,
  },
});
