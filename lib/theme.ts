export const colors = {
  base900: "#0F1117",
  base800: "#141824",
  base700: "#1A1F2E",
  navy900: "#0D1B2A",
  navy800: "#102338",
  amber: "#F5A623",
  amberLight: "#FFB84A",
  amberDark: "#D48A10",
  teal: "#00C9A7",
  tealLight: "#2EDCBB",
  white: "#FFFFFF",
  textMuted: "#8A93A6",
  danger: "#FF5A5F",
  overlay: "rgba(15,17,23,0.72)",
  border: "rgba(245,166,35,0.18)",
  glow: "rgba(245,166,35,0.35)",
} as const;

export const radii = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const spacing = (n: number) => n * 4;
