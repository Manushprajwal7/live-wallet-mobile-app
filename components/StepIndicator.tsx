import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { colors } from "../lib/theme";
import { Text } from "./Text";

type Props = {
  total: number;
  current: number;
  label?: string;
};

export function StepIndicator({ total, current, label }: Props) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(current / total, { duration: 420 });
  }, [current, total, progress]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${Math.max(0.06, progress.value) * 100}%`,
  }));

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text variant="caption" tone="muted">
          Step {current} of {total}
        </Text>
        {label ? (
          <Text variant="caption" tone="amber">
            {label}
          </Text>
        ) : null}
      </View>

      <View style={styles.track}>
        <Animated.View style={[styles.fill, barStyle]} />
      </View>

      <View style={styles.dots}>
        {Array.from({ length: total }).map((_, i) => {
          const active = i < current;
          return (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor: active ? colors.amber : "rgba(255,255,255,0.12)",
                  shadowOpacity: active ? 0.9 : 0,
                },
              ]}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
    marginBottom: 8,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  track: {
    height: 4,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.08)",
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: colors.amber,
  },
  dots: {
    flexDirection: "row",
    gap: 6,
  },
  dot: {
    height: 6,
    width: 6,
    borderRadius: 999,
    shadowColor: colors.amber,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
});
