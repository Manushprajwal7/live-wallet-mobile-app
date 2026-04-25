import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "../../components/Screen";
import { Header } from "../../components/Header";
import { StepIndicator } from "../../components/StepIndicator";
import { BiometricCard } from "../../components/BiometricCard";
import { Button } from "../../components/Button";
import { Text } from "../../components/Text";
import { useBiometric } from "../../hooks/useBiometric";
import { updateDraft, clearDraft } from "../../lib/registration";
import { success, warning } from "../../lib/haptics";

export default function Step1Fingerprint() {
  const router = useRouter();
  const bio = useBiometric();
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    (async () => {
      await clearDraft();
    })();
  }, []);

  const startScan = async () => {
    setScanning(true);
    setError(undefined);
    const result = await bio.authenticate("Register your fingerprint");
    setScanning(false);
    if (!result.ok) {
      setError(result.error ?? "Fingerprint check failed");
      warning();
      return;
    }
    success();
    await updateDraft({
      biometricAuthenticated: true,
      biometricToken: result.token,
    });
    setTimeout(() => router.push("/(register)/step2-pulse"), 900);
  };

  const hint = !bio.ready
    ? "Checking device…"
    : !bio.supported
      ? "This device has no biometric hardware — tap to continue in demo mode."
      : !bio.enrolled
        ? "No fingerprint enrolled on this device — tap to continue in demo mode."
        : "Place your finger on the sensor to begin.";

  const demoMode = bio.ready && (!bio.supported || !bio.enrolled);

  const runDemo = async () => {
    setScanning(true);
    setError(undefined);
    setTimeout(async () => {
      await updateDraft({
        biometricAuthenticated: true,
        biometricToken: `demo:${Date.now()}`,
      });
      setScanning(false);
      success();
      router.push("/(register)/step2-pulse");
    }, 1600);
  };

  return (
    <Screen>
      <Header onBack={() => router.back()} title="REGISTER" />

      <View style={styles.top}>
        <StepIndicator total={5} current={1} label="FINGERPRINT" />
        <View style={{ marginTop: 18 }}>
          <Text variant="h1">Prove you are you.</Text>
          <Text variant="body" tone="muted" style={{ marginTop: 8 }}>
            We use your device's secure biometric module. Nothing leaves this
            phone — only a one-way hash.
          </Text>
        </View>
      </View>

      <View style={styles.center}>
        <BiometricCard
          scanning={scanning}
          confirmed={bio.authenticated}
          subtitle={error ?? hint}
        />
      </View>

      <View style={styles.footer}>
        {demoMode ? (
          <Button
            title={scanning ? "Simulating…" : "Run Demo Scan"}
            loading={scanning}
            onPress={runDemo}
            size="lg"
          />
        ) : (
          <Button
            title={scanning ? "Scanning…" : bio.authenticated ? "Verified" : "Scan Fingerprint"}
            loading={scanning}
            disabled={bio.authenticated}
            onPress={startScan}
            size="lg"
          />
        )}
        <Text
          variant="caption"
          tone="muted"
          style={{ textAlign: "center", marginTop: 12 }}
        >
          BIOMETRIC DATA NEVER LEAVES YOUR DEVICE
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: {
    paddingHorizontal: 24,
    paddingTop: 4,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 18,
  },
});
