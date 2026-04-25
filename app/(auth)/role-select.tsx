import React, { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path, Circle } from "react-native-svg";
import { Screen } from "../../components/Screen";
import { Text } from "../../components/Text";
import { Header } from "../../components/Header";
import { colors, radii } from "../../lib/theme";
import { tap, success } from "../../lib/haptics";

type Variant = "register" | "claim";

export default function RoleSelect() {
  const router = useRouter();
  const { mode } = useLocalSearchParams<{ mode?: Variant }>();

  const goRegister = () => {
    success();
    router.push("/(register)/step1-fingerprint");
  };
  const goClaim = () => {
    tap();
    router.push("/(claim)/step1-scan");
  };

  return (
    <Screen variant="dark">
      <Header onBack={() => router.back()} title="SELECT ROLE" />

      <View style={styles.hero}>
        <Text variant="caption" tone="amber">
          LIVEWALLET
        </Text>
        <Text variant="h1" style={{ marginTop: 10 }}>
          How can we{"\n"}help today?
        </Text>
        <Text variant="body" tone="muted" style={{ marginTop: 10 }}>
          Choose a path — each uses your live biometrics to prove identity,
          liveness, and location on-chain.
        </Text>
      </View>

      <View style={styles.cards}>
        {(!mode || mode === "register") && (
          <RoleCard
            index={0}
            active={mode === "register"}
            title="Register"
            subtitle="As a Beneficiary"
            description="Create a biometric-anchored wallet. Your fingerprint, pulse, GPS, and PIN mint a Soulbound proof of identity."
            icon={<FingerprintIcon />}
            tone="amber"
            steps={["Fingerprint", "Pulse", "Location", "PIN", "Mint SBT"]}
            onPress={goRegister}
          />
        )}

        {(!mode || mode === "claim") && (
          <RoleCard
            index={1}
            active={mode === "claim"}
            title="Claim Aid"
            subtitle="Verify & Receive"
            description="Scan the device QR, pass biometric + liveness checks, and receive stablecoin aid directly to your wallet."
            icon={<ShieldIcon />}
            tone="teal"
            steps={["Fingerprint", "Pulse", "Location", "PIN", "Receive"]}
            onPress={goClaim}
          />
        )}
      </View>

      <View style={styles.footnote}>
        <Text variant="caption" tone="muted">
          ALL BIOMETRICS STAY ON DEVICE · ONLY HASHES LEAVE
        </Text>
      </View>
    </Screen>
  );
}

function RoleCard({
  index,
  active,
  title,
  subtitle,
  description,
  icon,
  tone,
  steps,
  onPress,
}: {
  index: number;
  active: boolean;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ReactNode;
  tone: "amber" | "teal";
  steps: string[];
  onPress: () => void;
}) {
  const y = useSharedValue(40);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    y.value = withDelay(120 + index * 90, withSpring(0, { damping: 14 }));
    opacity.value = withDelay(
      120 + index * 90,
      withTiming(1, { duration: 520 }),
    );
  }, [y, opacity, index]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: y.value }, { scale: scale.value }],
  }));

  const accent = tone === "amber" ? colors.amber : colors.teal;

  return (
    <Animated.View style={style}>
      <Pressable
        onPress={onPress}
        onPressIn={() => (scale.value = withSpring(0.98))}
        onPressOut={() => (scale.value = withSpring(1))}
      >
        <View
          style={[
            styles.card,
            {
              borderColor: active
                ? accent + "80"
                : "rgba(255,255,255,0.06)",
              shadowColor: accent,
              shadowOpacity: active ? 0.4 : 0.15,
            },
          ]}
        >
          <View style={styles.cardHead}>
            <View
              style={[
                styles.iconWrap,
                {
                  borderColor: accent + "55",
                  backgroundColor: accent + "14",
                  shadowColor: accent,
                },
              ]}
            >
              {icon}
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="caption" tone={tone === "amber" ? "amber" : "teal"}>
                {subtitle.toUpperCase()}
              </Text>
              <Text variant="h2" style={{ marginTop: 4 }}>
                {title}
              </Text>
            </View>
            <View style={styles.arrow}>
              <Svg width={18} height={18} viewBox="0 0 24 24">
                <Path
                  d="M9 6l6 6-6 6"
                  stroke={accent}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </Svg>
            </View>
          </View>

          <Text variant="body" tone="muted" style={{ marginTop: 14 }}>
            {description}
          </Text>

          <View style={styles.steps}>
            {steps.map((s, i) => (
              <View key={s} style={styles.stepChip}>
                <Text variant="caption" tone="muted">
                  {String(i + 1).padStart(2, "0")} · {s}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

function FingerprintIcon() {
  return (
    <Svg width={28} height={28} viewBox="0 0 24 24">
      <Path
        d="M12 2a8 8 0 0 0-8 8c0 3 1 5 2 7M6 17c2 2 4 4 6 4M8 5a6 6 0 0 1 10 5c0 5-2 9-4 10M10 11a2 2 0 0 1 4 0c0 5-1 8-2 10M14 8a4 4 0 0 0-6 0"
        stroke={colors.amber}
        strokeWidth={1.6}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

function ShieldIcon() {
  return (
    <Svg width={28} height={28} viewBox="0 0 24 24">
      <Path
        d="M12 3l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z"
        stroke={colors.teal}
        strokeWidth={1.6}
        fill="none"
        strokeLinejoin="round"
      />
      <Path
        d="M8.5 12l2.4 2.4L15.5 10"
        stroke={colors.teal}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 24,
  },
  cards: {
    paddingHorizontal: 20,
    gap: 16,
    flex: 1,
  },
  card: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: 20,
    backgroundColor: "rgba(255,255,255,0.025)",
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
  },
  cardHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
  },
  arrow: {
    width: 36,
    height: 36,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  steps: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 16,
  },
  stepChip: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(255,255,255,0.02)",
  },
  footnote: {
    alignItems: "center",
    paddingVertical: 18,
  },
});
