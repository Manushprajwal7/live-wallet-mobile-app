import React, { useEffect, useMemo } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { colors } from "../lib/theme";

type Props = {
  count?: number;
  amber?: boolean;
};

export function ParticleField({ count = 28, amber = true }: Props) {
  const particles = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        key: i,
        x: Math.random() * 100,
        size: 1 + Math.random() * 3,
        duration: 4000 + Math.random() * 5000,
        delay: Math.random() * 4000,
        opacity: 0.12 + Math.random() * 0.4,
        drift: (Math.random() - 0.5) * 40,
      })),
    [count],
  );

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {particles.map((p) => (
        <Particle key={p.key} x={p.x} size={p.size} duration={p.duration} delay={p.delay} opacity={p.opacity} drift={p.drift} amber={amber} />
      ))}
    </View>
  );
}

function Particle({
  x,
  size,
  duration,
  delay,
  opacity,
  drift,
  amber,
}: {
  x: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  drift: number;
  amber: boolean;
}) {
  const y = useSharedValue(1.1);
  const o = useSharedValue(0);
  const dx = useSharedValue(0);

  useEffect(() => {
    y.value = withDelay(
      delay,
      withRepeat(
        withTiming(-0.1, { duration, easing: Easing.linear }),
        -1,
        false,
      ),
    );
    o.value = withDelay(
      delay,
      withRepeat(withTiming(opacity, { duration: duration / 2 }), -1, true),
    );
    dx.value = withDelay(
      delay,
      withRepeat(withTiming(drift, { duration }), -1, true),
    );
  }, [y, o, dx, duration, delay, opacity, drift]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value * 900 }, { translateX: dx.value }],
    opacity: o.value,
  }));

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          left: `${x}%`,
          width: size,
          height: size,
          backgroundColor: amber ? colors.amber : colors.teal,
          shadowColor: amber ? colors.amber : colors.teal,
        },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  particle: {
    position: "absolute",
    top: 0,
    borderRadius: 999,
    shadowOpacity: 0.9,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
});
