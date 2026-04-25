import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { colors, radii } from "../lib/theme";
import { Text } from "./Text";
import { tap } from "../lib/haptics";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "success";

type Props = Omit<PressableProps, "children"> & {
  title: string;
  variant?: Variant;
  loading?: boolean;
  icon?: React.ReactNode;
  size?: "md" | "lg";
  glow?: boolean;
};

export function Button({
  title,
  variant = "primary",
  loading,
  icon,
  size = "md",
  glow = true,
  disabled,
  onPressIn,
  onPressOut,
  onPress,
  style,
  ...rest
}: Props) {
  const scale = useSharedValue(1);
  const glowOpacity = useSharedValue(glow ? 0.55 : 0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glowOpacity.value }));

  const pressIn = () => {
    scale.value = withSpring(0.97, { damping: 18, stiffness: 240 });
    glowOpacity.value = withTiming(0.85, { duration: 160 });
  };
  const pressOut = () => {
    scale.value = withSpring(1, { damping: 14, stiffness: 180 });
    glowOpacity.value = withTiming(glow ? 0.55 : 0, { duration: 220 });
  };

  const padV = size === "lg" ? 18 : 14;
  const padH = size === "lg" ? 28 : 22;

  const gradientColors = (() => {
    switch (variant) {
      case "primary":
        return ["#FFC05C", colors.amber, colors.amberDark];
      case "success":
        return ["#25E8C3", colors.teal, "#009E83"];
      case "danger":
        return ["#FF7A7F", colors.danger, "#C63F44"];
      case "secondary":
        return [colors.navy800, "#0B1A2D", "#05111F"];
      case "ghost":
      default:
        return ["transparent", "transparent", "transparent"];
    }
  })() as [string, string, string];

  const textTone =
    variant === "primary"
      ? "default"
      : variant === "secondary" || variant === "ghost"
        ? "default"
        : "default";

  const borderColor =
    variant === "ghost"
      ? colors.border
      : variant === "secondary"
        ? "rgba(245,166,35,0.24)"
        : "transparent";

  return (
    <Animated.View style={[animatedStyle, styles.wrap, style as object]}>
      {glow && variant === "primary" && (
        <Animated.View
          pointerEvents="none"
          style={[styles.glow, glowStyle]}
        />
      )}
      <Pressable
        accessibilityRole="button"
        disabled={disabled || loading}
        onPressIn={(e) => {
          pressIn();
          tap();
          onPressIn?.(e);
        }}
        onPressOut={(e) => {
          pressOut();
          onPressOut?.(e);
        }}
        onPress={onPress}
        style={{ borderRadius: radii.lg }}
        {...rest}
      >
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.button,
            {
              paddingVertical: padV,
              paddingHorizontal: padH,
              borderColor,
              opacity: disabled ? 0.5 : 1,
            },
          ]}
        >
          <View style={styles.inner}>
            {loading ? (
              <ActivityIndicator
                color={variant === "primary" ? "#1B1304" : colors.white}
              />
            ) : (
              <>
                {icon ? <View style={{ marginRight: 10 }}>{icon}</View> : null}
                <Text
                  variant="bodyBold"
                  tone={textTone}
                  style={{
                    color:
                      variant === "primary"
                        ? "#1B1304"
                        : variant === "success"
                          ? "#02231C"
                          : colors.white,
                    fontSize: size === "lg" ? 16 : 15,
                    letterSpacing: 0.3,
                  }}
                >
                  {title}
                </Text>
              </>
            )}
          </View>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "relative",
  },
  glow: {
    position: "absolute",
    inset: -6,
    borderRadius: radii.lg + 8,
    backgroundColor: colors.glow,
    shadowColor: colors.amber,
    shadowOpacity: 0.9,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 0 },
  } as never,
  button: {
    borderRadius: radii.lg,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  inner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
});
