import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { colors } from "../lib/theme";
import { Text } from "./Text";

type Props = {
  size?: "sm" | "md" | "lg";
};

export function Logo({ size = "md" }: Props) {
  const dims = size === "lg" ? 36 : size === "sm" ? 18 : 24;
  return (
    <View style={styles.wrap}>
      <View style={[styles.mark, { width: dims + 12, height: dims + 12 }]}>
        <Svg width={dims} height={dims} viewBox="0 0 24 24">
          <Path
            d="M2 12h3l2-6 3 12 3-9 2 6h7"
            stroke={colors.amber}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </Svg>
      </View>
      <Text
        variant={size === "lg" ? "h1" : "h3"}
        style={{ letterSpacing: -0.5 }}
      >
        Live<Text variant={size === "lg" ? "h1" : "h3"} tone="amber">Wallet</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  mark: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(245,166,35,0.35)",
    backgroundColor: "rgba(245,166,35,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
});
