import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { colors } from "../lib/theme";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);

export function SuccessCheck({
  size = 120,
  tone = "teal",
}: {
  size?: number;
  tone?: "teal" | "amber";
}) {
  const circleProgress = useSharedValue(0);
  const checkProgress = useSharedValue(0);

  useEffect(() => {
    circleProgress.value = withTiming(1, {
      duration: 600,
      easing: Easing.out(Easing.cubic),
    });
    checkProgress.value = withDelay(
      420,
      withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) }),
    );
  }, [circleProgress, checkProgress]);

  const stroke = tone === "teal" ? colors.teal : colors.amber;
  const r = size / 2 - 4;
  const circumference = 2 * Math.PI * r;
  const checkLength = 40;

  const circleProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - circleProgress.value),
  }));
  const checkProps = useAnimatedProps(() => ({
    strokeDashoffset: checkLength * (1 - checkProgress.value),
  }));

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={4}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={stroke}
          strokeWidth={4}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circumference}`}
          animatedProps={circleProps}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        <AnimatedPath
          d={`M${size * 0.3} ${size * 0.52} L${size * 0.46} ${size * 0.68} L${size * 0.72} ${size * 0.38}`}
          stroke={stroke}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          strokeDasharray={`${checkLength}`}
          animatedProps={checkProps}
        />
      </Svg>
    </View>
  );
}

export function FailureCross({ size = 120 }: { size?: number }) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withTiming(1, { duration: 440 });
  }, [progress]);

  const r = size / 2 - 4;
  const circumference = 2 * Math.PI * r;
  const circleProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.value),
  }));
  const crossLen = 40;
  const crossProps = useAnimatedProps(() => ({
    strokeDashoffset: crossLen * (1 - progress.value),
  }));

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={4}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={colors.danger}
          strokeWidth={4}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circumference}`}
          animatedProps={circleProps}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        <AnimatedPath
          d={`M${size * 0.32} ${size * 0.32} L${size * 0.68} ${size * 0.68}`}
          stroke={colors.danger}
          strokeWidth={5}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${crossLen}`}
          animatedProps={crossProps}
        />
        <AnimatedPath
          d={`M${size * 0.68} ${size * 0.32} L${size * 0.32} ${size * 0.68}`}
          stroke={colors.danger}
          strokeWidth={5}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${crossLen}`}
          animatedProps={crossProps}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({});
