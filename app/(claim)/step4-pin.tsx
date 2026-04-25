import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "../../components/Screen";
import { Header } from "../../components/Header";
import { StepIndicator } from "../../components/StepIndicator";
import { PinPad } from "../../components/PinPad";
import { Text } from "../../components/Text";
import { updateClaimDraft } from "../../lib/claim";
import { tap } from "../../lib/haptics";

export default function ClaimStep4Pin() {
  const router = useRouter();
  const [pin, setPin] = useState("");

  useEffect(() => {
    if (pin.length === 8) {
      (async () => {
        await updateClaimDraft({ pin });
        tap();
        setTimeout(() => router.push("/(claim)/step5-result"), 260);
      })();
    }
  }, [pin, router]);

  return (
    <Screen>
      <Header onBack={() => router.back()} title="CLAIM" />
      <View style={styles.top}>
        <StepIndicator total={5} current={4} label="PIN" />
        <View style={{ marginTop: 18 }}>
          <Text variant="h1">Enter your PIN.</Text>
          <Text variant="body" tone="muted" style={{ marginTop: 8 }}>
            The 8 digits you set during registration.
          </Text>
        </View>
      </View>

      <View style={styles.pad}>
        <PinPad value={pin} onChange={setPin} />
      </View>

      <View style={styles.footer}>
        <Text variant="caption" tone="muted" style={{ textAlign: "center" }}>
          PIN CHECKED LOCALLY AND AGAINST THE REGISTERED HASH
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: 24, paddingTop: 4 },
  pad: { flex: 1, alignItems: "center", justifyContent: "center" },
  footer: { paddingHorizontal: 24, paddingBottom: 18 },
});
