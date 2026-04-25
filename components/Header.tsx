import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { colors } from "../lib/theme";
import { Text } from "./Text";
import { tap } from "../lib/haptics";

type Props = {
  onBack?: () => void;
  title?: string;
  right?: React.ReactNode;
};

export function Header({ onBack, title, right }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.side}>
        {onBack ? (
          <Pressable
            onPress={() => {
              tap();
              onBack();
            }}
            style={styles.backBtn}
            hitSlop={12}
          >
            <Svg width={18} height={18} viewBox="0 0 24 24">
              <Path
                d="M15 6l-6 6 6 6"
                stroke={colors.white}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </Svg>
          </Pressable>
        ) : null}
      </View>

      {title ? (
        <Text variant="caption" tone="muted">
          {title}
        </Text>
      ) : (
        <View />
      )}

      <View style={styles.side}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 6,
  },
  side: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(255,255,255,0.03)",
  },
});
