import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Path, Defs, LinearGradient, Stop } from "react-native-svg";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  cancelAnimation,
} from "react-native-reanimated";
import { colors } from "../lib/theme";
import { Text } from "./Text";

type Props = {
  bpm: number;
  live: boolean;
  connecting?: boolean;
  source?: "device" | "simulation" | null;
  width?: number;
  height?: number;
};

const SAMPLES = 160;

function ecgSample(i: number, phase: number) {
  const x = (i + phase) % SAMPLES;
  const beat = x % 40;
  if (beat === 8) return -1.4;
  if (beat === 10) return 2.4;
  if (beat === 12) return -1.0;
  if (beat === 14) return 0.4;
  if (beat === 24) return 0.8;
  return Math.sin(x / 2) * 0.06;
}

export function PulseAnimation({
  bpm,
  live,
  connecting,
  source,
  width = 320,
  height = 160,
}: Props) {
  const [phase, setPhase] = useState(0);
  const heartScale = useSharedValue(1);

  useEffect(() => {
    if (!live) return;
    const interval = setInterval(() => {
      setPhase((p) => (p + 2) % SAMPLES);
    }, 45);
    return () => clearInterval(interval);
  }, [live]);

  useEffect(() => {
    if (live && bpm > 0) {
      const msPerBeat = Math.max(240, 60000 / Math.max(bpm, 30));
      heartScale.value = withRepeat(
        withTiming(1.22, {
          duration: msPerBeat / 2,
          easing: Easing.out(Easing.quad),
        }),
        -1,
        true,
      );
    } else {
      cancelAnimation(heartScale);
      heartScale.value = withTiming(1, { duration: 200 });
    }
  }, [live, bpm, heartScale]);

  const heartStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
  }));

  const points: string[] = [];
  const mid = height / 2;
  for (let i = 0; i < SAMPLES; i++) {
    const v = ecgSample(i, phase);
    const x = (i / (SAMPLES - 1)) * width;
    const y = mid - v * (height * 0.28);
    points.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  const path = points.join(" ");

  return (
    <View style={[styles.wrap, { width }]}>
      <View style={[styles.frame, { width, height }]}>
        {Array.from({ length: 6 }).map((_, r) => (
          <View
            key={`row-${r}`}
            style={{
              position: "absolute",
              top: ((r + 1) * height) / 7,
              left: 0,
              right: 0,
              height: 1,
              backgroundColor: "rgba(245,166,35,0.06)",
            }}
          />
        ))}
        {Array.from({ length: 10 }).map((_, c) => (
          <View
            key={`col-${c}`}
            style={{
              position: "absolute",
              left: ((c + 1) * width) / 11,
              top: 0,
              bottom: 0,
              width: 1,
              backgroundColor: "rgba(245,166,35,0.06)",
            }}
          />
        ))}

        <Svg width={width} height={height}>
          <Defs>
            <LinearGradient id="ecg" x1="0" x2="1" y1="0" y2="0">
              <Stop offset="0" stopColor={colors.amber} stopOpacity={0} />
              <Stop offset="0.15" stopColor={colors.amber} stopOpacity={0.7} />
              <Stop offset="1" stopColor={colors.amber} stopOpacity={1} />
            </LinearGradient>
          </Defs>
          <Path
            d={path}
            stroke="url(#ecg)"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </Svg>
      </View>

      <View style={styles.footer}>
        <View style={styles.bpmGroup}>
          <Animated.View style={heartStyle}>
            <Svg width={22} height={22} viewBox="0 0 24 24">
              <Path
                d="M12 21s-7-4.5-9.5-9.3C.9 8.4 2.8 4.5 6.4 4.5c2 0 3.4 1 4.6 2.6 1.2-1.6 2.6-2.6 4.6-2.6 3.6 0 5.5 3.9 3.9 7.2C19 16.5 12 21 12 21z"
                fill={colors.amber}
              />
            </Svg>
          </Animated.View>
          <Text variant="display" style={styles.bpmText}>
            {bpm.toString().padStart(2, "0")}
          </Text>
          <Text variant="caption" tone="muted" style={{ marginBottom: 8 }}>
            BPM
          </Text>
        </View>

        <View style={styles.status}>
          <View
            style={[
              styles.dot,
              {
                backgroundColor:
                  connecting ? colors.amber : live ? colors.teal : "#555",
              },
            ]}
          />
          <Text variant="caption" tone="muted">
            {connecting
              ? "CONNECTING"
              : source === "device"
                ? "DEVICE LINKED"
                : source === "simulation"
                  ? "SIMULATION"
                  : "IDLE"}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center" },
  frame: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(245,166,35,0.18)",
    backgroundColor: "rgba(10,13,20,0.7)",
    overflow: "hidden",
  },
  footer: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 14,
  },
  bpmGroup: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
  },
  bpmText: {
    color: colors.white,
    lineHeight: 46,
  },
  status: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },
});
