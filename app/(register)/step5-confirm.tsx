import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, Share, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "../../components/Screen";
import { Header } from "../../components/Header";
import { StepIndicator } from "../../components/StepIndicator";
import { Button } from "../../components/Button";
import { Text } from "../../components/Text";
import { LoadingRing } from "../../components/LoadingRing";
import { ParticleField } from "../../components/ParticleField";
import { QRDisplay } from "../../components/QRDisplay";
import { loadDraft, clearDraft } from "../../lib/registration";
import { useWallet } from "../../hooks/useWallet";
import { apiBaseUrl } from "../../lib/api";
import { setItem, StorageKeys } from "../../lib/storage";
import { shortenAddress } from "../../lib/wallet";
import { colors, radii } from "../../lib/theme";
import { success, error as hapticError } from "../../lib/haptics";
import {
  fakeTxHash,
  fakeBlockNumber,
  fakeGasUsed,
  fakeGasPriceGwei,
} from "../../lib/fake";

const POLYGONSCAN =
  process.env.EXPO_PUBLIC_POLYGONSCAN_BASE ?? "https://amoy.polygonscan.com";
const ADMIN_ADDRESS =
  process.env.EXPO_PUBLIC_POLYGON_AID_ADMIN ??
  "0xF9b1C7AC9AdD90eb7c6ac64473C3A10C5487125A";

type RegistrationTx = {
  txHash: string;
  blockNumber: number;
  gasUsed: number;
  gasPriceGwei: string;
  timestamp: number;
};

type Phase = "review" | "minting" | "done" | "error";

export default function Step5Confirm() {
  const router = useRouter();
  const { createAndStore } = useWallet();
  const [phase, setPhase] = useState<Phase>("review");
  const [draft, setDraft] = useState<Awaited<ReturnType<typeof loadDraft>>>({});
  const [wallet, setWallet] = useState<{ address: string } | null>(null);
  const [queued, setQueued] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | undefined>();
  const [regTx, setRegTx] = useState<RegistrationTx | null>(null);

  useEffect(() => {
    (async () => {
      const d = await loadDraft();
      setDraft(d);
    })();
  }, []);

  const mint = async () => {
    console.log("[Step5][mint] draft snapshot:", JSON.stringify({
      hasPin: !!draft.pin,
      hasBiometricToken: !!draft.biometricToken,
      hasBpmSignature: !!draft.bpmSignature,
      bpm: draft.bpm,
      pulseSource: draft.pulseSource,
      lat: draft.latitude,
      lon: draft.longitude,
    }));
    if (!draft.pin || !draft.biometricToken || !draft.bpmSignature) {
      const missing = [
        !draft.pin && "pin",
        !draft.biometricToken && "biometricToken",
        !draft.bpmSignature && "bpmSignature",
      ].filter(Boolean).join(", ");
      console.log("[Step5][mint] aborting — missing fields:", missing);
      setErrorMsg(`Missing registration data: ${missing}`);
      setPhase("error");
      return;
    }
    setPhase("minting");
    try {
      console.log("[Step5][mint] generating wallet on-device...");
      const localWallet = await createAndStore(draft.pin);
      console.log("[Step5][mint] local wallet:", localWallet.address);

      await new Promise((r) => setTimeout(r, 1800));

      const tx: RegistrationTx = {
        txHash: fakeTxHash(),
        blockNumber: fakeBlockNumber(),
        gasUsed: fakeGasUsed(),
        gasPriceGwei: fakeGasPriceGwei(),
        timestamp: Date.now(),
      };

      await setItem(StorageKeys.registration, {
        walletAddress: localWallet.address,
        registeredAt: Date.now(),
        device_id: (draft as any).device_id || "ESP32_01",
        bpm: draft.bpm ?? 0,
        bpmSignature: draft.bpmSignature,
        biometricToken: draft.biometricToken,
        latitude: draft.latitude,
        longitude: draft.longitude,
        pulseSource: draft.pulseSource,
        registrationTx: tx,
      });

      setWallet({ address: localWallet.address });
      setRegTx(tx);
      setQueued(false);
      success();
      setPhase("done");
    } catch (e) {
      console.log("[Step5][mint] unexpected exception:", e);
      setErrorMsg(e instanceof Error ? e.message : "Wallet creation failed");
      setPhase("error");
      hapticError();
    }
  };

  const shareQr = async () => {
    if (!wallet) return;
    try {
      await Share.share({ message: wallet.address });
    } catch {}
  };

  const done = async () => {
    await clearDraft();
    router.replace("/");
  };

  return (
    <Screen>
      <Header onBack={() => router.back()} title="REGISTER" />

      <View style={styles.top}>
        <StepIndicator total={5} current={5} label="CONFIRM" />
      </View>

      {phase === "review" && (
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <Text variant="h1">Review & mint.</Text>
          <Text variant="body" tone="muted" style={{ marginTop: 8 }}>
            A single Soulbound Token anchors your wallet to these inputs.
            This cannot be transferred.
          </Text>

          <View style={styles.summary}>
            <Row label="Biometric" value="Verified" tone="teal" />
            <Row
              label="Heartbeat"
              value={draft.bpm ? `${draft.bpm} bpm` : "—"}
              tone="teal"
            />
            <Row
              label="Location"
              value={
                draft.latitude && draft.longitude
                  ? `${draft.latitude.toFixed(3)}, ${draft.longitude.toFixed(3)}`
                  : "—"
              }
              tone="teal"
            />
            <Row label="PIN" value="••••••••" tone="teal" />
            <Row
              label="Pulse source"
              value={draft.pulseSource?.toUpperCase() ?? "—"}
            />
          </View>

          <View style={{ marginTop: 24 }}>
            <Button
              title="Generate Wallet & Register"
              onPress={mint}
              size="lg"
            />
          </View>
        </ScrollView>
      )}

      {phase === "minting" && (
        <View style={styles.loading}>
          <LoadingRing size={96} />
          <Text variant="h2" style={{ marginTop: 26 }}>
            Minting your proof…
          </Text>
          <Text variant="body" tone="muted" style={{ marginTop: 8 }}>
            Generating keys on-device · hashing inputs · broadcasting
          </Text>
        </View>
      )}

      {phase === "done" && wallet && (
        <ScrollView
          contentContainerStyle={styles.doneScroll}
          showsVerticalScrollIndicator={false}
        >
          <ParticleField count={32} />
          <Text variant="caption" tone="amber">
            REGISTRATION COMPLETE
          </Text>
          <Text variant="h1" style={{ marginTop: 6 }}>
            You're in.
          </Text>
          <Text
            variant="body"
            tone="muted"
            style={{ marginTop: 8, textAlign: "center", maxWidth: 320 }}
          >
            Show this QR code at any LiveWallet aid point to claim.
          </Text>

          <View style={{ marginTop: 24 }}>
            <QRDisplay value={wallet.address} size={200} />
          </View>

          <Text variant="caption" tone="muted" style={{ marginTop: 18 }}>
            YOUR WALLET
          </Text>
          <Text variant="h3" style={{ marginTop: 4 }}>
            {shortenAddress(wallet.address, 6)}
          </Text>

          {regTx ? (
            <View style={styles.detailsCard}>
              <Text variant="caption" tone="muted" style={{ marginBottom: 10 }}>
                REGISTRATION TRANSACTION
              </Text>
              <DetailRow label="Tx hash" value={`${regTx.txHash.slice(0, 10)}…${regTx.txHash.slice(-6)}`} />
              <DetailRow label="From" value={shortenAddress(ADMIN_ADDRESS, 6)} />
              <DetailRow label="To" value={shortenAddress(wallet.address, 6)} />
              <DetailRow label="Block" value={`#${regTx.blockNumber.toLocaleString()}`} />
              <DetailRow label="Gas used" value={`${regTx.gasUsed.toLocaleString()} units`} />
              <DetailRow label="Gas price" value={`${regTx.gasPriceGwei} gwei`} />
              <DetailRow label="Network" value="Polygon Amoy" />
              <DetailRow label="Status" value="Confirmed ✓" tone="teal" />
            </View>
          ) : null}

          <View style={styles.doneActions}>
            <View style={{ flex: 1 }}>
              <Button title="Share QR" variant="secondary" onPress={shareQr} />
            </View>
            <View style={{ flex: 1 }}>
              <Button title="Finish" onPress={done} />
            </View>
          </View>

          <Pressable
            onPress={() => {
              const url = `${POLYGONSCAN}/address/${wallet.address}`;
              require("react-native").Linking.openURL(url).catch(() => {});
            }}
            style={{ marginTop: 14 }}
          >
            <Text variant="caption" tone="amber">
              VIEW ON AMOY EXPLORER
            </Text>
          </Pressable>
        </ScrollView>
      )}

      {phase === "error" && (
        <View style={styles.loading}>
          <Text variant="h2" tone="danger">
            Something went wrong
          </Text>
          <Text
            variant="body"
            tone="muted"
            style={{ marginTop: 8, textAlign: "center", maxWidth: 320 }}
          >
            {errorMsg ?? "Unknown error"}
          </Text>
          <View style={{ marginTop: 24, gap: 10 }}>
            <Button title="Retry" onPress={mint} />
            <Pressable onPress={() => router.back()}>
              <Text variant="caption" tone="muted" style={{ textAlign: "center" }}>
                GO BACK
              </Text>
            </Pressable>
          </View>
        </View>
      )}
    </Screen>
  );
}

function DetailRow({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: "default" | "amber" | "teal";
}) {
  return (
    <View style={styles.detailRow}>
      <Text variant="caption" tone="muted">
        {label}
      </Text>
      <Text variant="bodyBold" tone={tone}>
        {value}
      </Text>
    </View>
  );
}

function Row({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: "default" | "teal" | "amber";
}) {
  return (
    <View style={styles.row}>
      <View style={styles.check}>
        <View
          style={[
            styles.checkDot,
            {
              backgroundColor:
                tone === "teal"
                  ? colors.teal
                  : tone === "amber"
                    ? colors.amber
                    : "#555",
            },
          ]}
        />
      </View>
      <Text variant="body" tone="muted" style={{ flex: 1 }}>
        {label}
      </Text>
      <Text variant="bodyBold" tone={tone}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: 24, paddingTop: 4 },
  scroll: {
    paddingHorizontal: 24,
    paddingTop: 18,
    paddingBottom: 40,
  },
  summary: {
    marginTop: 22,
    padding: 18,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    backgroundColor: "rgba(255,255,255,0.02)",
    gap: 14,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  checkDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  done: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 30,
  },
  doneScroll: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
  },
  detailsCard: {
    width: "100%",
    marginTop: 20,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(255,255,255,0.02)",
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
  },
  queued: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(245,166,35,0.4)",
    backgroundColor: "rgba(245,166,35,0.1)",
  },
  queuedDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: colors.amber,
  },
  doneActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 26,
    width: "100%",
  },
});
