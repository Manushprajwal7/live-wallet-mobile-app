import React from "react";
import { View, ViewProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { colors } from "../lib/theme";

type Props = ViewProps & {
  variant?: "default" | "hero" | "dark";
  edges?: ("top" | "bottom" | "left" | "right")[];
};

export function Screen({
  children,
  style,
  variant = "default",
  edges = ["top", "bottom"],
  ...rest
}: Props) {
  const gradient =
    variant === "hero"
      ? [colors.base900, colors.navy900, "#060910"]
      : variant === "dark"
        ? ["#05070C", colors.base900, colors.base900]
        : [colors.base900, "#0A0C14", colors.base900];

  return (
    <View style={{ flex: 1, backgroundColor: colors.base900 }}>
      <LinearGradient
        colors={gradient as [string, string, string]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={{ position: "absolute", inset: 0 } as never}
      />
      <SafeAreaView style={{ flex: 1 }} edges={edges}>
        <View style={[{ flex: 1 }, style]} {...rest}>
          {children}
        </View>
      </SafeAreaView>
    </View>
  );
}
