import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "../../components/Screen";
import { Header } from "../../components/Header";
import { StepIndicator } from "../../components/StepIndicator";
import { BiometricCard } from "../../components/BiometricCard";
import { Button } from "../../components/Button";
import { Text } from "../../components/Text";
import { useBiometric } from "../../hooks/useBiometric";
import { updateClaimDraft } from "../../lib/claim";
import { success, warning } from "../../lib/haptics";

export default function ClaimStep1Fingerprint() {
  const router = useRouter();
  const bio = useBiometric();
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const start = async () => {
    setScanning(true);
    setError(undefined);
    const result = await bio.authenticate("Verify identity to claim aid");
    setScanning(false);
    if (!result.ok) {
      setError(result.error ?? "Fingerprint check failed");
      warning();
      return;
    }
    await updateClaimDraft({
      biometricVerified: true,
      biometricToken: result.token,
    });
    success();
    setTimeout(() => router.push("/(claim)/step2-fingerprint"), 900);
  };

  const demoMode = bio.ready && (!bio.supported || !bio.enrolled);

  const runDemo = async () => {
    setScanning(true);
    setTimeout(async () => {
      await updateClaimDraft({
        biometricVerified: true,
        biometricToken: `demo:${Date.now()}`,
      });
      setScanning(false);
      success();
      router.push("/(claim)/step2-fingerprint");
    }, 1500);
  };

  return (
    <Screen>
      <Header onBack={() => router.back()} title="CLAIM" />

      <View style={styles.top}>
        <StepIndicator total={5} current={1} label="FINGERPRINT" />
        <View style={{ marginTop: 18 }}>
          <Text variant="h1">Prove you're the owner.</Text>
          <Text variant="body" tone="muted" style={{ marginTop: 8 }}>
            Your fingerprint must match the one you registered with to authorize this claim.
          </Text>
        </View>
      </View>

      <View style={styles.center}>
        <BiometricCard
          scanning={scanning}
          confirmed={bio.authenticated}
          subtitle={
            error ??
            (demoMode
              ? "Demo mode active"
              : "Place your finger on the sensor")
          }
        />
      </View>

      <View style={styles.footer}>
        {demoMode ? (
          <Button
            title={scanning ? "Verifying…" : "Run Demo"}
            loading={scanning}
            onPress={runDemo}
            size="lg"
          />
        ) : (
          <Button
            title={scanning ? "Verifying…" : bio.authenticated ? "Verified" : "Verify Fingerprint"}
            loading={scanning}
            disabled={bio.authenticated}
            onPress={start}
            size="lg"
          />
        )}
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
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 18,
  },
});
