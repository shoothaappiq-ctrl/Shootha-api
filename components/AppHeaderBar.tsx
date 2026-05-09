import React, { useCallback, useState } from "react";
import {
  View,
  StyleSheet,
  Platform,
  PixelRatio,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/context/ThemeContext";
import { HexBackground } from "@/components/HexBackground";

function mmToLayout(mm: number): number {
  return (mm * 160) / 25.4 / PixelRatio.get();
}

type Props = {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** مسافة سفلية داخل الشريط */
  paddingBottom?: number;
  /** إذا false: لا يُضاف paddingTop لمنطقة الـ safe area (مثلاً داخل سكرول وعندك safe منفصل) */
  includeSafeAreaTop?: boolean;
  /** فراغ أسفل الشريط الأخضر قبل المحتوى التالي (بالميليمتر) — افتراضي 3 */
  marginBelowMm?: number;
};

export function AppHeaderBar({
  children,
  style,
  paddingBottom = 8,
  includeSafeAreaTop = true,
  marginBelowMm = 3,
}: Props) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const top = includeSafeAreaTop ? (Platform.OS === "web" ? 67 : insets.top) : 0;
  const inset3mm = mmToLayout(3);
  const marginBelow = mmToLayout(marginBelowMm);
  const [headerSize, setHeaderSize] = useState({ w: 0, h: 0 });
  const onHeaderLayout = useCallback((e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setHeaderSize({ w: Math.round(width), h: Math.round(height) });
    }
  }, []);
  return (
    <View
      onLayout={onHeaderLayout}
      style={[
        styles.bar,
        {
          backgroundColor: colors.appHeaderBar,
          paddingTop: top,
          paddingBottom,
          marginBottom: marginBelow,
        },
        style,
      ]}
    >
      {headerSize.w > 0 && headerSize.h > 0 ? (
        <HexBackground
          width={headerSize.w}
          height={headerSize.h}
          patternOpacity={0.18}
          strokeWidth={1.2}
          hexRadius={26}
          strokeColor="rgba(255,255,255,0.4)"
          maxHexes={18}
          cornerBias={0.85}
          layout="grid"
        />
      ) : null}
      <View style={[styles.foreground, { gap: inset3mm }]} pointerEvents="box-none">
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: "relative",
    flexDirection: "column",
    paddingHorizontal: 20,
  },
  foreground: {
    position: "relative",
    zIndex: 2,
    flexDirection: "column",
    ...Platform.select({
      android: { elevation: 2 },
      default: {},
    }),
  },
});
