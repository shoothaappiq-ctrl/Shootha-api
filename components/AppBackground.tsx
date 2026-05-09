import React, { useCallback, useState } from "react";
import { LayoutChangeEvent, StyleSheet, View, ViewStyle } from "react-native";
import { useTheme } from "@/context/ThemeContext";
import { HexBackground } from "@/components/HexBackground";

type Props = {
  children: React.ReactNode;
  style?: ViewStyle;
};

export function AppBackground({ children, style }: Props) {
  const { isDark } = useTheme();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) setSize({ w: Math.round(width), h: Math.round(height) });
  }, []);

  return (
    <View
      onLayout={onLayout}
      style={[styles.bg, { backgroundColor: isDark ? "#000000" : "#FFFFFF" }, style]}
    >
      {isDark && size.w > 0 && size.h > 0 ? (
        <HexBackground
          width={size.w}
          height={size.h}
          strokeColor="rgba(34,139,34,0.95)"
          patternOpacity={0.42}
          strokeWidth={2}
          hexRadius={84}
          maxHexes={16}
          cornerBias={0.75}
          layout="grid"
        />
      ) : null}
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, position: "relative", overflow: "hidden" },
  content: { flex: 1, backgroundColor: "transparent" },
});
