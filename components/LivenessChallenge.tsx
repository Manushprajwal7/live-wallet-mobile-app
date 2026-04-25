import React, { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { colors } from "../lib/theme";
import { Text } from "./Text";
import { tap, success, error as hapticError } from "../lib/haptics";

type DotColor = "red" | "green" | "blue";

type Props = {
  onComplete: (passed: boolean) => void;
  disabled?: boolean;
};

const COLORS: Record<DotColor, string> = {
  red: "#FF5A5F",
  green: "#00C9A7",
  blue: "#4E9CF5",
};

type Phase = "idle" | "showing" | "awaiting" | "done" | "failed";

export function LivenessChallenge({ onComplete, disabled }: Props) {
  const [sequence, setSequence] = useState<DotColor[]>([]);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [tapIdx, setTapIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const lastShowTimeRef = useRef(0);

  const generate = () => {
    const palette: DotColor[] = ["red", "green", "blue"];
    const s: DotColor[] = [];
    for (let i = 0; i < 3; i++) {
      s.push(palette[Math.floor(Math.random() * 3)]);
    }
    return s;
  };

  const begin = () => {
    const s = generate();
    setSequence(s);
    setTapIdx(0);
    setPhase("showing");
    let i = 0;
    const step = () => {
      if (i >= s.length) {
        setActiveIdx(null);
        setPhase("awaiting");
        lastShowTimeRef.current = Date.now();
        return;
      }
      setActiveIdx(i);
      tap();
      setTimeout(() => {
        setActiveIdx(null);
        i += 1;
        setTimeout(step, 220);
      }, 520);
    };
    setTimeout(step, 400);
  };

  const tapped = (color: DotColor) => {
    if (phase !== "awaiting" || disabled) return;
    const expected = sequence[tapIdx];
    const now = Date.now();
    const elapsed = now - lastShowTimeRef.current;
    lastShowTimeRef.current = now;
    if (color !== expected || elapsed > 3000) {
      setPhase("failed");
      hapticError();
      onComplete(false);
      return;
    }
    tap();
    const nextIdx = tapIdx + 1;
    setTapIdx(nextIdx);
    if (nextIdx >= sequence.length) {
      setPhase("done");
      success();
      onComplete(true);
    }
  };

  useEffect(() => {
    if (phase === "idle") begin();
  }, [phase]);

  const status =
    phase === "showing"
      ? `Watch the sequence (${(activeIdx ?? -1) + 1}/3)`
      : phase === "awaiting"
        ? `Tap the colors in order (${tapIdx}/${sequence.length})`
        : phase === "done"
          ? "Liveness Confirmed"
          : phase === "failed"
            ? "Sequence failed — try again"
            : "Preparing challenge…";

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <Text variant="caption" tone={phase === "done" ? "teal" : "amber"}>
          LIVENESS CHALLENGE
        </Text>
        <Text variant="caption" tone="muted">
          RANDOM LED TEST
        </Text>
      </View>

      <Text variant="body" style={{ marginTop: 6 }}>
        {status}
      </Text>

      <View style={styles.dots}>
        {(["red", "green", "blue"] as DotColor[]).map((c) => (
          <Dot
            key={c}
            color={c}
            litIdx={activeIdx}
            sequence={sequence}
            onPress={() => tapped(c)}
            disabled={phase !== "awaiting"}
          />
        ))}
      </View>

      <View style={styles.row}>
        {sequence.map((c, i) => (
          <View
            key={i}
            style={[
              styles.pip,
              {
                backgroundColor:
                  i < tapIdx ? COLORS[c] : "rgba(255,255,255,0.1)",
              },
            ]}
          />
        ))}
      </View>

      {phase === "failed" ? (
        <Pressable
          style={styles.retry}
          onPress={() => {
            setSequence([]);
            setActiveIdx(null);
            setTapIdx(0);
            setPhase("idle");
          }}
        >
          <Text variant="caption" tone="amber">
            TAP TO RETRY
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function Dot({
  color,
  litIdx,
  sequence,
  onPress,
  disabled,
}: {
  color: DotColor;
  litIdx: number | null;
  sequence: DotColor[];
  onPress: () => void;
  disabled: boolean;
}) {
  const isLit = litIdx !== null && sequence[litIdx] === color;
  const scale = useSharedValue(1);
  const glow = useSharedValue(0);

  useEffect(() => {
    if (isLit) {
      glow.value = withTiming(1, { duration: 160 });
      scale.value = withTiming(1.15, {
        duration: 220,
        easing: Easing.out(Easing.quad),
      });
    } else {
      glow.value = withTiming(0.15, { duration: 320 });
      scale.value = withTiming(1, { duration: 220 });
    }
  }, [isLit, glow, scale]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: 0.4 + glow.value * 0.6,
    shadowOpacity: glow.value * 0.9,
  }));

  return (
    <Pressable
      onPressIn={() => (scale.value = withTiming(0.92, { duration: 80 }))}
      onPressOut={() =>
        (scale.value = withTiming(isLit ? 1.15 : 1, { duration: 120 }))
      }
      onPress={onPress}
      disabled={disabled}
    >
      <Animated.View
        style={[
          styles.dot,
          {
            backgroundColor: COLORS[color],
            shadowColor: COLORS[color],
          },
          style,
        ]}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: "100%",
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    backgroundColor: "rgba(255,255,255,0.02)",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 28,
    marginTop: 22,
    marginBottom: 16,
  },
  dot: {
    width: 64,
    height: 64,
    borderRadius: 999,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 0 },
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  row: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginTop: 4,
  },
  pip: {
    width: 10,
    height: 10,
    borderRadius: 999,
  },
  retry: {
    alignSelf: "center",
    marginTop: 14,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(245,166,35,0.4)",
    backgroundColor: "rgba(245,166,35,0.08)",
  },
});
