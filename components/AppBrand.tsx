import React from "react";
import { Text, View, StyleSheet, TextStyle, ViewStyle, Platform } from "react-native";
import { useTheme } from "@/context/ThemeContext";

type Props = {
  size?: number;
  style?: ViewStyle;
  textStyle?: TextStyle;
  /** نص أبيض بالكامل فوق خلفية الهيدر الخضراء */
  tone?: "default" | "onHeaderBar";
};

/** شعار الكتابة: «SHOOT'HA» بخط Cairo Bold مع دعم أندرويد بدون قص */
export function AppBrand({ size = 28, style, textStyle, tone = "default" }: Props) {
  const { isDark } = useTheme();
  const lineHeight = Math.round(size * 1.35);
  const onBar = tone === "onHeaderBar";
  const brandColor = onBar ? "#FFFFFF" : isDark ? "#fff" : "#000";

  return (
    <View style={[styles.row, style]}>
      <Text
        style={[
          styles.text,
          {
            fontSize: size,
            lineHeight,
            color: brandColor,
            writingDirection: "rtl",
            textAlignVertical: "center",
          },
          textStyle,
        ]}
        numberOfLines={1}
        allowFontScaling={false}
      >
        SHOOT'HA
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: Platform.OS === "android" ? 46 : 40,
    paddingBottom: Platform.OS === "android" ? 2 : 0,
  },
  text: { fontFamily: "Cairo_700Bold", letterSpacing: 0.1 },
});
