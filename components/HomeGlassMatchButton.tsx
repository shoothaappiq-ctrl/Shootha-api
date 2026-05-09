import React from "react";
import { View, Text, StyleSheet, Pressable, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "@/context/ThemeContext";

const BTN_H = 96;
const CARD_RADIUS = 20;

function hexToRgbTuple(hex: string): [number, number, number] {
  const n = hex.replace("#", "").trim();
  const full = n.length === 3 ? n.split("").map((c) => c + c).join("") : n;
  if (full.length !== 6) return [34, 139, 34];
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

function rgbaFromHex(hex: string, a: number): string {
  const [r, g, b] = hexToRgbTuple(hex);
  return `rgba(${r},${g},${b},${a})`;
}

function darkenHex(hex: string, amount: number): string {
  const [r, g, b] = hexToRgbTuple(hex);
  const k = Math.max(0, Math.min(1, 1 - amount));
  return `rgb(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k)})`;
}

export type HomeGlassMatchVariant = "create" | "join";
type IoniconsName = React.ComponentProps<typeof Ionicons>["name"];

type Props = {
  variant: HomeGlassMatchVariant;
  title: string;
  icon: IoniconsName;
  onPress: () => void;
  accessibilityLabel?: string;
};

export function HomeGlassMatchButton({ variant, title, icon, onPress, accessibilityLabel }: Props) {
  const { colors } = useTheme();
  const isJoin = variant === "join";
  const headerGreen = colors.appHeaderBar;
  const dark1 = darkenHex(headerGreen, 0.38);
  const dark2 = darkenHex(headerGreen, 0.25);
  const dark3 = darkenHex(headerGreen, 0.14);
  const cardColors: [string, string, string] = isJoin
    ? [dark1, dark2, dark3]
    : [dark2, dark1, dark3];

  const handlePress = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.cardOuter,
        isJoin ? styles.joinShadow : styles.createShadow,
        pressed && styles.pressed,
      ]}
    >
      <LinearGradient
        colors={cardColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.cardBg}
      >
        <View style={[styles.softShape, styles.shapeTopRight, isJoin ? styles.joinShapeTop : styles.createShapeTop]} />
        <View style={[styles.softShape, styles.shapeBottomLeft, isJoin ? styles.joinShapeBottom : styles.createShapeBottom]} />
        <View style={styles.content} pointerEvents="none">
          <Ionicons name={icon} size={18} color="rgba(255,255,255,0.96)" style={styles.mainIcon} />
          <Text style={styles.label} numberOfLines={2}>
            {title}
          </Text>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cardOuter: {
    flex: 1,
    minWidth: 0,
    borderRadius: CARD_RADIUS,
  },
  cardBg: {
    height: BTN_H,
    borderRadius: CARD_RADIUS,
    overflow: "hidden",
    position: "relative",
    borderWidth: 0,
    borderColor: "transparent",
  },
  pressed: {
    transform: [{ translateY: -2 }, { scale: 0.995 }],
  },
  createShadow: {
    ...Platform.select({
      ios: {
        shadowColor: "rgba(17, 94, 51, 0.52)",
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 1,
        shadowRadius: 20,
      },
      android: { elevation: 8 },
      default: {},
    }),
  },
  joinShadow: {
    ...Platform.select({
      ios: {
        shadowColor: "rgba(31, 143, 78, 0.45)",
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 1,
        shadowRadius: 20,
      },
      android: { elevation: 8 },
      default: {},
    }),
  },
  softShape: {
    position: "absolute",
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.14)",
  },
  shapeTopRight: { width: 110, height: 110, top: -34, right: -30 },
  shapeBottomLeft: { width: 105, height: 105, bottom: -38, left: -26 },
  createShapeTop: { backgroundColor: "rgba(255,255,255,0.13)" },
  createShapeBottom: { backgroundColor: "rgba(12,72,38,0.24)" },
  joinShapeTop: { backgroundColor: "rgba(255,255,255,0.16)" },
  joinShapeBottom: { backgroundColor: "rgba(13,70,38,0.22)" },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 10,
  },
  mainIcon: {
    marginBottom: 6,
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    textAlign: "center",
    color: "rgba(255,255,255,0.98)",
    fontFamily: "Cairo_700Bold",
  },
});
