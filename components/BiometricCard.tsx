import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { colors } from "../lib/theme";
import { Text } from "./Text";

type Props = {
  scanning: boolean;
  confirmed: boolean;
  subtitle?: string;
};

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export function BiometricCard({ scanning, confirmed, subtitle }: Props) {
  const ring1 = useSharedValue(0);
  const ring2 = useSharedValue(0);
  const ring3 = useSharedValue(0);
  const shimmer = useSharedValue(0);
  const confirmedScale = useSharedValue(0.9);

  useEffect(() => {
    if (scanning && !confirmed) {
      ring1.value = 0;
      ring1.value = withRepeat(
        withTiming(1, { duration: 2200, easing: Easing.out(Easing.ease) }),
        -1,
        false,
      );
      ring2.value = 0;
      ring2.value = withRepeat(
        withTiming(1, { duration: 2200, easing: Easing.out(Easing.ease) }),
        -1,
        false,
      );
      ring3.value = 0;
      ring3.value = withRepeat(
        withTiming(1, { duration: 2200, easing: Easing.out(Easing.ease) }),
        -1,
        false,
      );
      shimmer.value = 0;
      shimmer.value = withRepeat(
        withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
        -1,
        true,
      );
    } else {
      cancelAnimation(ring1);
      cancelAnimation(ring2);
      cancelAnimation(ring3);
      cancelAnimation(shimmer);
    }
  }, [scanning, confirmed, ring1, ring2, ring3, shimmer]);

  useEffect(() => {
    if (confirmed) {
      confirmedScale.value = withTiming(1, { duration: 420 });
    } else {
      confirmedScale.value = withTiming(0.9, { duration: 220 });
    }
  }, [confirmed, confirmedScale]);

  const ring1Style = useAnimatedStyle(() => ({
    opacity: 1 - ring1.value,
    transform: [{ scale: 0.4 + ring1.value * 1.4 }],
  }));
  const ring2Style = useAnimatedStyle(() => {
    const v = Math.max(0, ring2.value - 0.25);
    return { opacity: 1 - v, transform: [{ scale: 0.4 + v * 1.4 }] };
  });
  const ring3Style = useAnimatedStyle(() => {
    const v = Math.max(0, ring3.value - 0.5);
    return { opacity: 1 - v, transform: [{ scale: 0.4 + v * 1.4 }] };
  });

  const shimmerStyle = useAnimatedStyle(() => ({
    opacity: 0.35 + shimmer.value * 0.55,
  }));

  const confirmedStyle = useAnimatedStyle(() => ({
    opacity: confirmed ? 1 : 0,
    transform: [{ scale: confirmedScale.value }],
  }));

  const stroke = confirmed ? colors.teal : colors.amber;

  return (
    <View style={styles.wrap}>
      <View style={styles.stage}>
        <Animated.View style={[styles.ring, ring1Style, { borderColor: stroke }]} />
        <Animated.View style={[styles.ring, ring2Style, { borderColor: stroke }]} />
        <Animated.View style={[styles.ring, ring3Style, { borderColor: stroke }]} />

        <Animated.View style={[styles.print, shimmerStyle]}>
          <Svg width={164} height={164} viewBox="0 0 100 100" fill="none">
            <AnimatedCircle cx={50} cy={50} r={46} stroke={stroke} strokeOpacity={0.2} strokeWidth={1} />
            <Path
              d="M50 14c-15 0-28 11-28 30 0 6 1 13 4 20"
              stroke={stroke}
              strokeWidth={2.4}
              strokeLinecap="round"
            />
            <Path
              d="M34 32c7-8 25-8 32 0 4 5 4 13 2 20"
              stroke={stroke}
              strokeWidth={2.2}
              strokeLinecap="round"
            />
            <Path
              d="M40 40c4-5 16-5 20 0 3 4 3 10 1 16"
              stroke={stroke}
              strokeWidth={2}
              strokeLinecap="round"
            />
            <Path
              d="M46 50c2-3 6-3 8 0 1 3 1 9-1 14"
              stroke={stroke}
              strokeWidth={1.8}
              strokeLinecap="round"
            />
            <Path
              d="M50 60v18"
              stroke={stroke}
              strokeWidth={1.6}
              strokeLinecap="round"
            />
            <Path
              d="M28 56c2 10 8 18 16 24"
              stroke={stroke}
              strokeWidth={1.6}
              strokeLinecap="round"
            />
            <Path
              d="M72 58c-1 9-5 18-12 24"
              stroke={stroke}
              strokeWidth={1.6}
              strokeLinecap="round"
            />
          </Svg>
        </Animated.View>

        <Animated.View style={[styles.checkWrap, confirmedStyle]}>
          <View style={[styles.checkCircle, { borderColor: colors.teal }]}>
            <Svg width={40} height={40} viewBox="0 0 24 24">
              <Path
                d="M5 12.5l4.5 4.5L19 7"
                stroke={colors.teal}
                strokeWidth={2.6}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </Svg>
          </View>
        </Animated.View>
      </View>

      <View style={{ alignItems: "center", gap: 6, marginTop: 28 }}>
        <Text variant="h3" tone={confirmed ? "teal" : "default"}>
          {confirmed ? "Identity Confirmed" : scanning ? "Scanning…" : "Place finger"}
        </Text>
        {subtitle ? (
          <Text variant="body" tone="muted">
            {subtitle}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  stage: {
    width: 260,
    height: 260,
    alignItems: "center",
    justifyContent: "center",
  },
  ring: {
    position: "absolute",
    width: 240,
    height: 240,
    borderRadius: 999,
    borderWidth: 1.4,
  },
  print: {
    width: 164,
    height: 164,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    backgroundColor: "rgba(245,166,35,0.06)",
  },
  checkWrap: {
    position: "absolute",
  },
  checkCircle: {
    width: 92,
    height: 92,
    borderRadius: 999,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,201,167,0.08)",
  },
});
