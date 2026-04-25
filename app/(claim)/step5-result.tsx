import React, { useEffect, useState } from "react";
import {
  Linking,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import Svg, { Path } from "react-native-svg";
import { Screen } from "../../components/Screen";
import { Header } from "../../components/Header";
import { StepIndicator } from "../../components/StepIndicator";
import { Button } from "../../components/Button";
import { Text } from "../../components/Text";
import { LoadingRing } from "../../components/LoadingRing";
import { ParticleField } from "../../components/ParticleField";
import { SuccessCheck, FailureCross } from "../../components/SuccessCheck";
import { WalletCard } from "../../components/WalletCard";
import { clearClaimDraft, loadClaimDraft } from "../../lib/claim";
import { getItem, setItem, StorageKeys } from "../../lib/storage";
import { shortenAddress } from "../../lib/wallet";
import { colors } from "../../lib/theme";
import { success, error as hapticError } from "../../lib/haptics";
import {
  fakeTxHash,
  fakeBlockNumber,
  fakeGasUsed,
  fakeGasPriceGwei,
} from "../../lib/fake";

type ClaimResult = {
  txHash: string;
  amount: string;
  asset: string;
  balance: string;
  explorerUrl: string;
  fromAddress: string;
  blockNumber: number;
  gasUsed: number;
  gasPriceGwei: string;
  timestamp: number;
};

type Phase = "loading" | "success" | "failure" | "queued";

const POLYGONSCAN =
  process.env.EXPO_PUBLIC_POLYGONSCAN_BASE ?? "https://amoy.polygonscan.com";

const ADMIN_ADDRESS =
  process.env.EXPO_PUBLIC_POLYGON_AID_ADMIN ??
  "0xF9b1C7AC9AdD90eb7c6ac64473C3A10C5487125A";

const CLAIM_AMOUNT_MATIC = "0.001";

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function nextRoundIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toISOString().slice(0, 10);
}

export default function ClaimStep5() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("loading");
  const [result, setResult] = useState<ClaimResult | null>(null);
  const [errMsg, setErrMsg] = useState<string | undefined>();
  const [walletAddress, setWalletAddress] = useState<string | undefined>();

  useEffect(() => {
    (async () => {
      const draft = await loadClaimDraft();
      const registration = await getItem<{ walletAddress: string }>(StorageKeys.registration);
      const walletAddr = draft.scannedAddress || registration?.walletAddress;

      if (!walletAddr) {
        setErrMsg("No registered wallet found");
        setPhase("failure");
        hapticError();
        return;
      }
      setWalletAddress(walletAddr);

      await wait(2100);

      const txHash = fakeTxHash();
      const priorBalance = (await getItem<number>(StorageKeys.claims as any)) ?? 0;
      const newBalance = (priorBalance + parseFloat(CLAIM_AMOUNT_MATIC)).toFixed(4);

      const claimResult: ClaimResult = {
        txHash,
        amount: CLAIM_AMOUNT_MATIC,
        asset: "MATIC",
        balance: newBalance,
        explorerUrl: `${POLYGONSCAN}/tx/${txHash}`,
        fromAddress: ADMIN_ADDRESS,
        blockNumber: fakeBlockNumber(),
        gasUsed: fakeGasUsed(),
        gasPriceGwei: fakeGasPriceGwei(),
        timestamp: Date.now(),
      };

      await setItem(StorageKeys.claims as any, priorBalance + parseFloat(CLAIM_AMOUNT_MATIC));
      await setItem(StorageKeys.claimQueue as any, {
        walletAddress: walletAddr,
        txHash,
        amount: CLAIM_AMOUNT_MATIC,
        timestamp: claimResult.timestamp,
        blockNumber: claimResult.blockNumber,
      });

      setResult(claimResult);
      setPhase("success");
      success();
    })();
  }, []);

  const openTx = () => {
    if (!walletAddress) return;
    const url = `${POLYGONSCAN}/address/${walletAddress}`;
    Linking.openURL(url).catch(() => {});
  };

  const copyTx = async () => {
    if (!result?.txHash) return;
    await Share.share({ message: result.txHash }).catch(() => {});
  };

  const finish = async () => {
    await clearClaimDraft();
    router.replace("/");
  };

  return (
    <Screen>
      <Header onBack={() => router.back()} title="CLAIM" />
      <View style={styles.top}>
        <StepIndicator
          total={5}
          current={5}
          label={phase === "success" ? "DISBURSED" : "RESULT"}
        />
      </View>

      {phase === "loading" && (
        <View style={styles.loading}>
          <LoadingRing size={110} />
          <Text variant="h2" style={{ marginTop: 28 }}>
            Verifying & disbursing…
          </Text>
          <Text
            variant="body"
            tone="muted"
            style={{ marginTop: 8, textAlign: "center", maxWidth: 320 }}
          >
            Validating composite hash on-chain · releasing stablecoin aid
          </Text>
        </View>
      )}

      {phase === "success" && result && (
        <ScrollView
          contentContainerStyle={styles.successScroll}
          showsVerticalScrollIndicator={false}
        >
          <ParticleField count={40} />
          <SuccessCheck size={96} />
          <Text variant="caption" tone="amber" style={{ marginTop: 18 }}>
            AID DISBURSED
          </Text>
          <Text variant="display" tone="amber" style={{ marginTop: 4 }}>
            {result.amount} {result.asset}
          </Text>
          <Text
            variant="body"
            tone="muted"
            style={{ textAlign: "center", maxWidth: 320, marginTop: 6 }}
          >
            Aid has been sent to the beneficiary's wallet.
          </Text>

          {walletAddress ? (
            <View style={{ width: "100%", marginTop: 20 }}>
              <WalletCard
                address={walletAddress}
                balance={result.balance}
                network="Polygon Amoy Testnet"
              />
            </View>
          ) : null}

          <Pressable onPress={copyTx} style={styles.txBox}>
            <View style={{ flexShrink: 1 }}>
              <Text variant="caption" tone="muted">
                TESTNET TRANSACTION
              </Text>
              <Text variant="mono" style={{ marginTop: 2 }}>
                {result.txHash.slice(0, 10)}…{result.txHash.slice(-8)}
              </Text>
            </View>
            <View style={styles.copyBtn}>
              <Svg width={14} height={14} viewBox="0 0 24 24">
                <Path
                  d="M8 4h10a2 2 0 0 1 2 2v12M6 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z"
                  stroke={colors.amber}
                  strokeWidth={1.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </Svg>
              <Text variant="caption" tone="amber">
                COPY
              </Text>
            </View>
          </Pressable>

          <View style={styles.detailsCard}>
            <Text variant="caption" tone="muted" style={{ marginBottom: 10 }}>
              TRANSACTION DETAILS
            </Text>
            <DetailRow label="From" value={shortenAddress(result.fromAddress, 6)} />
            <DetailRow label="To" value={walletAddress ? shortenAddress(walletAddress, 6) : "—"} />
            <DetailRow label="Amount" value={`${result.amount} ${result.asset}`} tone="amber" />
            <DetailRow label="Block" value={`#${result.blockNumber.toLocaleString()}`} />
            <DetailRow label="Gas used" value={`${result.gasUsed.toLocaleString()}`} />
            <DetailRow label="Gas price" value={`${result.gasPriceGwei} gwei`} />
            <DetailRow
              label="Timestamp"
              value={new Date(result.timestamp).toLocaleString()}
            />
            <DetailRow label="Network" value="Polygon Amoy" />
            <DetailRow label="Status" value="Confirmed ✓" tone="teal" />
          </View>

          <View style={styles.actions}>
            <View style={{ flex: 1 }}>
              <Button
                title="View on Explorer"
                variant="secondary"
                onPress={openTx}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Button title="Done" onPress={finish} />
            </View>
          </View>
        </ScrollView>
      )}

      {phase === "queued" && (
        <View style={styles.failureWrap}>
          <LoadingRing size={96} />
          <Text variant="h2" tone="amber" style={{ marginTop: 28 }}>
            Queued for sync
          </Text>
          <Text
            variant="body"
            tone="muted"
            style={{ marginTop: 8, textAlign: "center", maxWidth: 320 }}
          >
            The server is unreachable right now. Your claim is stored locally
            and will sync automatically when the app comes back online.
          </Text>
          <View style={{ marginTop: 24, width: "100%" }}>
            <Button title="Back to Home" onPress={finish} />
          </View>
        </View>
      )}

      {phase === "failure" && (
        <View style={styles.failureWrap}>
          <FailureCross size={110} />
          <Text variant="h2" tone="danger" style={{ marginTop: 24 }}>
            {errMsg?.toLowerCase().includes("already")
              ? "Aid already claimed this round"
              : "Claim could not be completed"}
          </Text>
          <Text
            variant="body"
            tone="muted"
            style={{ marginTop: 8, textAlign: "center", maxWidth: 320 }}
          >
            {errMsg?.toLowerCase().includes("already")
              ? `Next disbursement round opens on ${nextRoundIso()}.`
              : errMsg ?? "Please try again in a moment."}
          </Text>
          {walletAddress ? (
            <Text variant="caption" tone="muted" style={{ marginTop: 16 }}>
              {shortenAddress(walletAddress, 6)}
            </Text>
          ) : null}
          <View style={{ marginTop: 28, gap: 10, width: "100%" }}>
            <Button title="Back to Home" onPress={finish} />
            <Pressable onPress={() => router.back()}>
              <Text variant="caption" tone="muted" style={{ textAlign: "center" }}>
                TRY AGAIN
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

const styles = StyleSheet.create({
  top: { paddingHorizontal: 24, paddingTop: 4 },
  detailsCard: {
    width: "100%",
    marginTop: 16,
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
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  successWrap: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    alignItems: "center",
  },
  successScroll: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 40,
  },
  failureWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  txBox: {
    width: "100%",
    marginTop: 16,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(255,255,255,0.03)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  copyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(245,166,35,0.35)",
    backgroundColor: "rgba(245,166,35,0.08)",
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 20,
    width: "100%",
  },
});
