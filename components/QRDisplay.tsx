import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { colors, radii } from "../lib/theme";

type Props = {
  value: string;
  size?: number;
};

export function QRDisplay({ value, size = 220 }: Props) {
  const scale = useSharedValue(0.7);
  const opacity = useSharedValue(0);

  useEffect(() => {
    scale.value = withDelay(120, withSpring(1, { damping: 12, stiffness: 140 }));
    opacity.value = withTiming(1, { duration: 520 });
  }, [scale, opacity]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.wrap, style]}>
      <View style={styles.frame}>
        <QRCode
          value={value}
          size={size}
          color={colors.base900}
          backgroundColor="#FFFFFF"
          quietZone={6}
        />
      </View>
      <View style={[styles.corner, styles.tl]} />
      <View style={[styles.corner, styles.tr]} />
      <View style={[styles.corner, styles.bl]} />
      <View style={[styles.corner, styles.br]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    padding: 16,
    borderRadius: radii.lg,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderWidth: 1,
    borderColor: "rgba(245,166,35,0.22)",
    alignItems: "center",
    justifyContent: "center",
  },
  frame: {
    padding: 12,
    borderRadius: radii.md,
    backgroundColor: "#FFFFFF",
  },
  corner: {
    position: "absolute",
    width: 18,
    height: 18,
    borderColor: colors.amber,
  },
  tl: { top: 6, left: 6, borderTopWidth: 2, borderLeftWidth: 2 },
  tr: { top: 6, right: 6, borderTopWidth: 2, borderRightWidth: 2 },
  bl: { bottom: 6, left: 6, borderBottomWidth: 2, borderLeftWidth: 2 },
  br: { bottom: 6, right: 6, borderBottomWidth: 2, borderRightWidth: 2 },
});
