import React from "react";
import { StyleSheet, View, ViewProps } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors, radii } from "../lib/theme";

type Props = ViewProps & {
  glow?: boolean;
  tone?: "default" | "amber" | "teal";
  padding?: number;
};

export function Card({
  children,
  style,
  glow,
  tone = "default",
  padding = 20,
  ...rest
}: Props) {
  const borderColor =
    tone === "amber"
      ? "rgba(245,166,35,0.32)"
      : tone === "teal"
        ? "rgba(0,201,167,0.28)"
        : "rgba(255,255,255,0.06)";

  return (
    <View
      style={[
        styles.wrap,
        {
          borderColor,
          padding,
          shadowOpacity: glow ? 0.45 : 0,
          shadowColor:
            tone === "teal" ? colors.teal : colors.amber,
        },
        style,
      ]}
      {...rest}
    >
      <LinearGradient
        colors={["rgba(255,255,255,0.035)", "rgba(255,255,255,0)"] as [string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radii.lg,
    backgroundColor: colors.base800,
    borderWidth: 1,
    overflow: "hidden",
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
  },
});
