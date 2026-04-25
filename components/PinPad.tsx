import React, { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { colors, radii } from "../lib/theme";
import { Text } from "./Text";
import { tap, error as hapticError } from "../lib/haptics";

type Props = {
  value: string;
  onChange: (next: string) => void;
  maxLength?: number;
  shake?: boolean;
  onShakeDone?: () => void;
};

export function PinPad({
  value,
  onChange,
  maxLength = 8,
  shake,
  onShakeDone,
}: Props) {
  const shakeX = useSharedValue(0);

  useEffect(() => {
    if (shake) {
      hapticError();
      shakeX.value = withSequence(
        withTiming(-10, { duration: 60 }),
        withRepeat(withTiming(10, { duration: 60 }), 5, true),
        withTiming(0, { duration: 60 }, () => {
          if (onShakeDone) {
            // called from UI thread
          }
        }),
      );
      const t = setTimeout(() => onShakeDone?.(), 520);
      return () => clearTimeout(t);
    }
  }, [shake, shakeX, onShakeDone]);

  const dotsStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const press = (digit: string) => {
    if (value.length >= maxLength) return;
    tap();
    onChange(value + digit);
  };
  const backspace = () => {
    if (value.length === 0) return;
    tap();
    onChange(value.slice(0, -1));
  };

  const keys = [
    ["1", "2", "3"],
    ["4", "5", "6"],
    ["7", "8", "9"],
    ["", "0", "←"],
  ];

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.dots, dotsStyle]}>
        {Array.from({ length: maxLength }).map((_, i) => {
          const filled = i < value.length;
          return (
            <PinDot key={i} filled={filled} index={i} shake={!!shake} />
          );
        })}
      </Animated.View>

      <View style={styles.grid}>
        {keys.flatMap((row, ri) =>
          row.map((k, ki) => {
            const key = `${ri}-${ki}`;
            if (k === "") return <View key={key} style={styles.key} />;
            if (k === "←")
              return (
                <KeyButton key={key} onPress={backspace}>
                  <Svg width={24} height={24} viewBox="0 0 24 24">
                    <Path
                      d="M8 5h11a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-6-7 6-7z"
                      stroke={colors.white}
                      strokeWidth={1.6}
                      fill="none"
                      strokeLinejoin="round"
                    />
                    <Path
                      d="M12 10l4 4M16 10l-4 4"
                      stroke={colors.white}
                      strokeWidth={1.6}
                      strokeLinecap="round"
                    />
                  </Svg>
                </KeyButton>
              );
            return (
              <KeyButton key={key} onPress={() => press(k)}>
                <Text variant="h2">{k}</Text>
              </KeyButton>
            );
          }),
        )}
      </View>
    </View>
  );
}

function PinDot({ filled, index, shake }: { filled: boolean; index: number; shake: boolean }) {
  const scale = useSharedValue(1);
  const bg = useSharedValue(0);

  useEffect(() => {
    if (filled) {
      scale.value = withSequence(
        withSpring(1.35, { damping: 6, stiffness: 180 }),
        withSpring(1, { damping: 10, stiffness: 160 }),
      );
      bg.value = withTiming(1, { duration: 220 });
    } else {
      bg.value = withTiming(0, { duration: 160 });
    }
  }, [filled, scale, bg]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    backgroundColor:
      bg.value > 0.5 ? colors.amber : "rgba(255,255,255,0.08)",
    borderColor: shake && !filled ? colors.danger : "rgba(245,166,35,0.35)",
    shadowOpacity: bg.value * 0.8,
  }));

  return (
    <Animated.View
      style={[styles.dot, style, { marginLeft: index === 0 ? 0 : 16 }]}
    />
  );
}

function KeyButton({
  onPress,
  children,
}: {
  onPress: () => void;
  children: React.ReactNode;
}) {
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.key, style]}>
      <Pressable
        onPressIn={() => (scale.value = withSpring(0.92))}
        onPressOut={() => (scale.value = withSpring(1))}
        onPress={onPress}
        style={styles.keyInner}
        android_ripple={{ color: "rgba(245,166,35,0.15)", borderless: true }}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    gap: 36,
  },
  dots: {
    flexDirection: "row",
    alignItems: "center",
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 999,
    borderWidth: 1.5,
    shadowColor: colors.amber,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  grid: {
    width: 280,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
  },
  key: {
    width: 84,
    height: 84,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  keyInner: {
    width: "100%",
    height: "100%",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(255,255,255,0.03)",
    alignItems: "center",
    justifyContent: "center",
  },
});
