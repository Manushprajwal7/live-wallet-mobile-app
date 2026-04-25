import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  cancelAnimation,
} from "react-native-reanimated";
import Svg, { Path, Circle, Line } from "react-native-svg";
import { Screen } from "../../components/Screen";
import { Header } from "../../components/Header";
import { StepIndicator } from "../../components/StepIndicator";
import { Button } from "../../components/Button";
import { Text } from "../../components/Text";
import { useLocation } from "../../hooks/useLocation";
import { updateDraft } from "../../lib/registration";
import { colors, radii } from "../../lib/theme";
import { success } from "../../lib/haptics";

export default function Step3Location() {
  const router = useRouter();
  const loc = useLocation();

  const pinDrop = useSharedValue(-40);
  const pinOpacity = useSharedValue(0);
  const ripple1 = useSharedValue(0);
  const ripple2 = useSharedValue(0);
  const mapShift = useSharedValue(0);

  useEffect(() => {
    mapShift.value = withRepeat(
      withTiming(1, { duration: 18000, easing: Easing.linear }),
      -1,
      false,
    );
    return () => cancelAnimation(mapShift);
  }, [mapShift]);

  const capture = async () => {
    pinDrop.value = -60;
    pinOpacity.value = 0;
    const result = await loc.capture();
    if (result) {
      await updateDraft({
        latitude: result.latitude,
        longitude: result.longitude,
        accuracy: result.accuracy,
        locationTimestamp: result.timestamp,
      });
      pinOpacity.value = withTiming(1, { duration: 220 });
      pinDrop.value = withSequence(
        withSpring(0, { damping: 8, stiffness: 220 }),
      );
      ripple1.value = 0;
      ripple1.value = withRepeat(
        withTiming(1, { duration: 1800, easing: Easing.out(Easing.ease) }),
        -1,
        false,
      );
      ripple2.value = 0;
      ripple2.value = withDelay(
        600,
        withRepeat(
          withTiming(1, { duration: 1800, easing: Easing.out(Easing.ease) }),
          -1,
          false,
        ),
      );
      success();
    }
  };

  const pinStyle = useAnimatedStyle(() => ({
    opacity: pinOpacity.value,
    transform: [{ translateY: pinDrop.value }],
  }));

  const ripple1Style = useAnimatedStyle(() => ({
    opacity: 1 - ripple1.value,
    transform: [{ scale: 0.2 + ripple1.value * 1.5 }],
  }));
  const ripple2Style = useAnimatedStyle(() => ({
    opacity: 1 - ripple2.value,
    transform: [{ scale: 0.2 + ripple2.value * 1.5 }],
  }));

  const mapStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -mapShift.value * 40 }],
  }));

  const has = !!loc.result;

  return (
    <Screen>
      <Header onBack={() => router.back()} title="REGISTER" />

      <View style={styles.top}>
        <StepIndicator total={5} current={3} label="LOCATION" />
        <View style={{ marginTop: 18 }}>
          <Text variant="h1">Where are you?</Text>
          <Text variant="body" tone="muted" style={{ marginTop: 8 }}>
            Your current coordinates anchor this aid distribution to a real
            place, helping auditors verify fair coverage.
          </Text>
        </View>
      </View>

      <View style={styles.mapCard}>
        <Animated.View style={[StyleSheet.absoluteFill, mapStyle]}>
          <MapGrid />
        </Animated.View>

        <View style={styles.pinStage}>
          <Animated.View style={[styles.ripple, ripple1Style]} />
          <Animated.View style={[styles.ripple, ripple2Style]} />
          <Animated.View style={[styles.pin, pinStyle]}>
            <Svg width={38} height={46} viewBox="0 0 24 30">
              <Path
                d="M12 2c5.5 0 10 4.5 10 10 0 7-10 18-10 18S2 19 2 12C2 6.5 6.5 2 12 2z"
                fill={colors.amber}
                stroke="#1B1304"
                strokeWidth={1.4}
              />
              <Circle cx={12} cy={12} r={3.4} fill="#1B1304" />
            </Svg>
          </Animated.View>
        </View>

        <View style={styles.crosshair} pointerEvents="none">
          <Svg width={120} height={120}>
            <Circle cx={60} cy={60} r={58} stroke="rgba(245,166,35,0.18)" strokeWidth={1} fill="none" />
            <Circle cx={60} cy={60} r={36} stroke="rgba(245,166,35,0.14)" strokeWidth={1} fill="none" />
            <Line x1={60} y1={0} x2={60} y2={120} stroke="rgba(245,166,35,0.18)" strokeWidth={1} />
            <Line x1={0} y1={60} x2={120} y2={60} stroke="rgba(245,166,35,0.18)" strokeWidth={1} />
          </Svg>
        </View>
      </View>

      <View style={styles.infoGrid}>
        <InfoTile
          label="LATITUDE"
          value={has ? loc.result!.latitude.toFixed(5) : "—"}
        />
        <InfoTile
          label="LONGITUDE"
          value={has ? loc.result!.longitude.toFixed(5) : "—"}
        />
        <InfoTile
          label="ACCURACY"
          value={has ? `±${Math.round(loc.result!.accuracy)} m` : "—"}
          tone="teal"
        />
      </View>

      <View style={styles.footer}>
        {!has ? (
          <Button
            title={loc.loading ? "Capturing…" : "Capture Location"}
            loading={loc.loading}
            onPress={capture}
            size="lg"
          />
        ) : (
          <Button
            title="Continue"
            onPress={() => router.push("/(register)/step4-pin")}
            size="lg"
          />
        )}
        {loc.error ? (
          <Text
            variant="caption"
            tone="danger"
            style={{ textAlign: "center", marginTop: 12 }}
          >
            {loc.error.toUpperCase()}
          </Text>
        ) : (
          <Text
            variant="caption"
            tone="muted"
            style={{ textAlign: "center", marginTop: 12 }}
          >
            ENCRYPTED · TIMESTAMPED · ON-CHAIN ANCHORED
          </Text>
        )}
      </View>
    </Screen>
  );
}

function InfoTile({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: "default" | "teal";
}) {
  return (
    <View style={styles.tile}>
      <Text variant="caption" tone="muted">
        {label}
      </Text>
      <Text
        variant="bodyBold"
        tone={tone === "teal" ? "teal" : "default"}
        style={{ marginTop: 4, fontSize: 14 }}
      >
        {value}
      </Text>
    </View>
  );
}

function MapGrid() {
  return (
    <View style={styles.grid}>
      {Array.from({ length: 12 }).map((_, i) => (
        <View
          key={`h-${i}`}
          style={{
            position: "absolute",
            top: (i * 22) + 8,
            left: -40,
            right: -40,
            height: 1,
            backgroundColor: "rgba(245,166,35,0.06)",
          }}
        />
      ))}
      {Array.from({ length: 16 }).map((_, i) => (
        <View
          key={`v-${i}`}
          style={{
            position: "absolute",
            left: (i * 30) - 20,
            top: 0,
            bottom: 0,
            width: 1,
            backgroundColor: "rgba(245,166,35,0.05)",
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: 24, paddingTop: 4 },
  mapCard: {
    marginHorizontal: 20,
    marginTop: 20,
    height: 260,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: "rgba(245,166,35,0.2)",
    backgroundColor: "rgba(15,17,23,0.8)",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  grid: { flex: 1 },
  pinStage: {
    width: 120,
    height: 120,
    alignItems: "center",
    justifyContent: "center",
  },
  ripple: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 999,
    borderWidth: 1.4,
    borderColor: colors.amber,
  },
  pin: {
    shadowColor: colors.amber,
    shadowOpacity: 0.8,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
  },
  crosshair: {
    position: "absolute",
  },
  infoGrid: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 20,
    marginTop: 16,
  },
  tile: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    backgroundColor: "rgba(255,255,255,0.02)",
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 18,
    marginTop: "auto",
  },
});
