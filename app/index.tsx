import React, { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { resetApp } from "../lib/reset";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { Screen } from "../components/Screen";
import { Text } from "../components/Text";
import { Button } from "../components/Button";
import { Logo } from "../components/Logo";
import { ParticleField } from "../components/ParticleField";
import { colors } from "../lib/theme";
import { tap, success } from "../lib/haptics";
import { getItem, StorageKeys } from "../lib/storage";
import { getBalance, type BalanceResponse } from "../lib/api";
import { WalletCard } from "../components/WalletCard";

export default function Landing() {
  const router = useRouter();
  const [reg, setReg] = useState<{ walletAddress: string } | null>(null);
  const [balanceData, setBalanceData] = useState<BalanceResponse | null>(null);
  
  const haloScale = useSharedValue(0.9);
  const haloOpacity = useSharedValue(0.4);
  const titleY = useSharedValue(20);
  const titleOpacity = useSharedValue(0);
  const subOpacity = useSharedValue(0);
  const ctaOpacity = useSharedValue(0);

  useEffect(() => {
    (async () => {
      const stored = await getItem<{ walletAddress: string }>(StorageKeys.registration);
      if (stored) {
        setReg(stored);
        const res = await getBalance(stored.walletAddress);
        if (res.ok) setBalanceData(res.data);
      }
    })();

    haloScale.value = withRepeat(
      withTiming(1.08, { duration: 2600, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
    haloOpacity.value = withRepeat(
      withTiming(0.7, { duration: 2600, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
    titleY.value = withDelay(200, withTiming(0, { duration: 640 }));
    titleOpacity.value = withDelay(200, withTiming(1, { duration: 640 }));
    subOpacity.value = withDelay(520, withTiming(1, { duration: 600 }));
    ctaOpacity.value = withDelay(780, withTiming(1, { duration: 600 }));
  }, [haloScale, haloOpacity, titleY, titleOpacity, subOpacity, ctaOpacity]);

  const haloStyle = useAnimatedStyle(() => ({
    transform: [{ scale: haloScale.value }],
    opacity: haloOpacity.value,
  }));
  const titleStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: titleY.value }],
    opacity: titleOpacity.value,
  }));
  const subStyle = useAnimatedStyle(() => ({ opacity: subOpacity.value }));
  const ctaStyle = useAnimatedStyle(() => ({ opacity: ctaOpacity.value }));

  const goRegister = () => {
    success();
    router.push("/(auth)/role-select?mode=register");
  };
  const goClaim = () => {
    tap();
    router.push("/(auth)/role-select?mode=claim");
  };

  return (
    <Screen variant="hero">
      <View style={styles.halo}>
        <Animated.View style={[styles.haloInner, haloStyle]} />
      </View>

      <ParticleField count={24} />

      <View style={styles.top}>
        <Logo />
        <View style={styles.tag}>
          <View style={styles.tagDot} />
          <Text variant="caption" tone="muted">
            ATHERNEX · v1.0
          </Text>
        </View>
      </View>

      <View style={styles.center}>
        {reg ? (
          <View style={{ marginBottom: 30 }}>
            <WalletCard 
              address={reg.walletAddress} 
              balance={balanceData?.balance}
              network="Polygon Amoy"
            />
            <View style={styles.statusBox}>
              <View style={[styles.statusDot, { backgroundColor: balanceData?.status === "Aid Received" ? colors.teal : colors.amber }]} />
              <Text variant="captionBold" tone="muted">
                STATUS: {balanceData?.status?.toUpperCase() || "FETCHING..."}
              </Text>
            </View>
          </View>
        ) : (
          <Animated.View style={titleStyle}>
            <Text variant="caption" tone="amber" style={{ marginBottom: 14 }}>
              BIOMETRIC AID DISBURSEMENT
            </Text>
            <Text variant="display" style={{ marginBottom: 4 }}>
              Your heartbeat
            </Text>
            <Text variant="display" tone="amber">
              is your key.
            </Text>
          </Animated.View>
        )}

        <Animated.View style={[subStyle, { marginTop: 10, maxWidth: 320 }]}>
          <Text variant="body" tone="muted">
            {reg 
              ? "Your wallet is active and secured by your pulse. You can claim aid during any active disbursement round."
              : "Proof of life, on-chain. Every pulse becomes a tamper-proof key that releases stablecoin aid — without paperwork, without middlemen."}
          </Text>
        </Animated.View>
      </View>

      <Animated.View style={[styles.cta, ctaStyle]}>
        {!reg && (
          <Button
            title="Register as Beneficiary"
            size="lg"
            onPress={goRegister}
          />
        )}
        <Button
          title="Claim Aid"
          variant={reg ? "primary" : "secondary"}
          size="lg"
          glow={!!reg}
          onPress={goClaim}
        />
        <View style={styles.meta}>
          <View style={styles.metaDot} />
          <Text variant="caption" tone="muted">
            On-device biometrics · Polygon network
          </Text>
        </View>
      </Animated.View>

      <Pressable
        style={styles.footer}
        onLongPress={() => {
          Alert.alert(
            "Reset demo?",
            "This clears the wallet, registration, and all local claims. Use this between demo runs.",
            [
              { text: "Cancel", style: "cancel" },
              {
                text: "Reset",
                style: "destructive",
                onPress: async () => {
                  await resetApp();
                  setReg(null);
                  setBalanceData(null);
                  Alert.alert("Reset complete", "Restart the app for a clean state.");
                },
              },
            ],
          );
        }}
        delayLongPress={1200}
      >
        <Text variant="caption" tone="muted">
          LIVEWALLET · v1.0.0 · ATHERNEX HACKATHON
        </Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  halo: {
    position: "absolute",
    top: -120,
    left: -60,
    right: -60,
    height: 520,
    alignItems: "center",
    justifyContent: "center",
  },
  haloInner: {
    width: 520,
    height: 520,
    borderRadius: 999,
    backgroundColor: "rgba(245,166,35,0.18)",
    shadowColor: colors.amber,
    shadowOpacity: 0.6,
    shadowRadius: 80,
    shadowOffset: { width: 0, height: 0 },
  },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  tagDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: colors.teal,
    shadowColor: colors.teal,
    shadowOpacity: 0.9,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
  },
  center: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: "center",
  },
  statusBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
    backgroundColor: "rgba(255,255,255,0.03)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    alignSelf: "flex-start",
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  cta: {
    paddingHorizontal: 24,
    gap: 12,
    marginBottom: 24,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 12,
  },
  metaDot: {
    width: 4,
    height: 4,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  footer: {
    alignItems: "center",
    paddingBottom: 18,
  },
});
