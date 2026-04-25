import React from "react";
import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path } from "react-native-svg";
import { colors, radii } from "../lib/theme";
import { Text } from "./Text";
import { shortenAddress } from "../lib/wallet";

type Props = {
  address: string;
  balance?: string;
  network?: string;
};

export function WalletCard({
  address,
  balance,
  network = "Polygon",
}: Props) {
  return (
    <View style={styles.wrap}>
      <LinearGradient
        colors={["#1B1304", "#221604", "#0D1B2A"] as [string, string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.glow} />
      <View style={styles.topRow}>
        <View style={styles.badge}>
          <Svg width={14} height={14} viewBox="0 0 24 24">
            <Path
              d="M12 2l8 4v6c0 5-3.5 9-8 10-4.5-1-8-5-8-10V6l8-4z"
              fill={colors.amber}
            />
          </Svg>
          <Text variant="caption" tone="amber">
            {network}
          </Text>
        </View>
        <Text variant="caption" tone="muted">
          LIVEWALLET (TESTNET)
        </Text>
      </View>

      <View style={{ marginTop: 18 }}>
        <Text variant="caption" tone="muted">
          WALLET ADDRESS
        </Text>
        <Text variant="h3" style={{ marginTop: 6 }}>
          {shortenAddress(address, 6)}
        </Text>
      </View>

      {balance !== undefined ? (
        <View style={{ marginTop: 18 }}>
          <Text variant="caption" tone="muted">
            DEMO FUNDS
          </Text>
          <View style={{ flexDirection: "row", alignItems: "baseline", gap: 6 }}>
            <Text variant="h1" tone="amber">
              {balance}
            </Text>
            <Text variant="body" tone="muted">
              MATIC (Testnet)
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radii.lg,
    padding: 22,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(245,166,35,0.25)",
    shadowColor: colors.amber,
    shadowOpacity: 0.3,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 8 },
  },
  glow: {
    position: "absolute",
    top: -60,
    right: -60,
    width: 180,
    height: 180,
    borderRadius: 999,
    backgroundColor: "rgba(245,166,35,0.18)",
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "rgba(245,166,35,0.12)",
    borderWidth: 1,
    borderColor: "rgba(245,166,35,0.3)",
  },
});
