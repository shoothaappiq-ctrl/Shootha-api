import React from "react";
import { View, StyleSheet, useWindowDimensions, type StyleProp, type ViewStyle } from "react-native";
import { SPLASH_BACKGROUND_GREEN } from "@/constants/colors";
import { SplashHoneycomb } from "@/components/SplashHoneycomb";

type Props = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** خلفية مصادقة اللاعب: نفس أخضر السبلاش + نفس شبكة السداسيات (`SplashHoneycomb`). */
export function AuthGreenHoneycombBackground({ children, style }: Props) {
  const { width, height } = useWindowDimensions();
  return (
    <View style={[styles.root, style]}>
      <View style={styles.hexLayer} pointerEvents="none">
        <SplashHoneycomb width={width} height={height} />
      </View>
      <View style={styles.foreground} pointerEvents="box-none">
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: SPLASH_BACKGROUND_GREEN,
  },
  hexLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  foreground: {
    flex: 1,
    zIndex: 1,
  },
});
