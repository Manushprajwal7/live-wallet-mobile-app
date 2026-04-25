import React from "react";
import { Text as RNText, TextProps, StyleSheet } from "react-native";
import { colors } from "../lib/theme";

type Variant =
  | "display"
  | "h1"
  | "h2"
  | "h3"
  | "body"
  | "bodyBold"
  | "caption"
  | "mono";

type Props = TextProps & {
  variant?: Variant;
  tone?: "default" | "muted" | "amber" | "teal" | "danger";
};

const variants: Record<Variant, object> = {
  display: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 44,
    lineHeight: 50,
    letterSpacing: -1,
  },
  h1: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.5,
  },
  h2: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 24,
    lineHeight: 30,
  },
  h3: {
    fontFamily: "SpaceGrotesk_500Medium",
    fontSize: 18,
    lineHeight: 24,
  },
  body: {
    fontFamily: "DMSans_400Regular",
    fontSize: 15,
    lineHeight: 22,
  },
  bodyBold: {
    fontFamily: "DMSans_700Bold",
    fontSize: 15,
    lineHeight: 22,
  },
  caption: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  mono: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    letterSpacing: 0.4,
  },
};

const tones = {
  default: colors.white,
  muted: colors.textMuted,
  amber: colors.amber,
  teal: colors.teal,
  danger: colors.danger,
};

export function Text({
  variant = "body",
  tone = "default",
  style,
  ...rest
}: Props) {
  return (
    <RNText
      style={[
        styles.base,
        variants[variant],
        { color: tones[tone] },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    color: colors.white,
  },
});
