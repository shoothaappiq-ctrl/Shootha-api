import React, { useMemo } from "react";
import { View, StyleSheet } from "react-native";
import Svg, { Circle, Line, Rect } from "react-native-svg";
import { VENUE_CARD_DECOR_GREEN } from "@/constants/colors";
import { venueGeometricDecorLayout, type VenueGeometricDecorItem } from "@/lib/venue-card-geometric-decor";

function GeometricBall({ size, color }: { size: number; color: string }) {
  const vb = 32;
  const stroke = Math.max(1.2, size * 0.07);
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${vb} ${vb}`}>
      <Circle cx="16" cy="16" r="12" fill="none" stroke={color} strokeWidth={stroke} strokeOpacity={0.95} />
      <Circle cx="16" cy="16" r="5.5" fill="none" stroke={color} strokeWidth={stroke * 0.55} strokeOpacity={0.45} />
      <Line x1="16" y1="4" x2="16" y2="10" stroke={color} strokeWidth={stroke * 0.5} strokeOpacity={0.5} />
      <Line x1="16" y1="22" x2="16" y2="28" stroke={color} strokeWidth={stroke * 0.5} strokeOpacity={0.5} />
      <Line x1="4" y1="16" x2="10" y2="16" stroke={color} strokeWidth={stroke * 0.5} strokeOpacity={0.5} />
      <Line x1="22" y1="16" x2="28" y2="16" stroke={color} strokeWidth={stroke * 0.5} strokeOpacity={0.5} />
    </Svg>
  );
}

function GeometricPitch({ width, height, color }: { width: number; height: number; color: string }) {
  const vbW = 48;
  const vbH = 28;
  const stroke = Math.max(1, Math.min(width, height) * 0.06);
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${vbW} ${vbH}`}>
      <Rect
        x="1.5"
        y="1.5"
        width={vbW - 3}
        height={vbH - 3}
        rx="2"
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeOpacity={0.9}
      />
      <Line
        x1={vbW / 2}
        y1="2"
        x2={vbW / 2}
        y2={vbH - 2}
        stroke={color}
        strokeWidth={stroke * 0.85}
        strokeOpacity={0.65}
      />
      <Circle
        cx={vbW / 2}
        cy={vbH / 2}
        r="5"
        fill="none"
        stroke={color}
        strokeWidth={stroke * 0.75}
        strokeOpacity={0.7}
      />
      <Rect
        x={vbW / 2 - 8}
        y="2"
        width="16"
        height="6"
        rx="1"
        fill="none"
        stroke={color}
        strokeWidth={stroke * 0.55}
        strokeOpacity={0.45}
      />
      <Rect
        x={vbW / 2 - 8}
        y={vbH - 8}
        width="16"
        height="6"
        rx="1"
        fill="none"
        stroke={color}
        strokeWidth={stroke * 0.55}
        strokeOpacity={0.45}
      />
    </Svg>
  );
}

function DecorItemView({ item, color }: { item: VenueGeometricDecorItem; color: string }) {
  const { kind, size, opacity, rotateDeg } = item;
  if (kind === "ball") {
    return (
      <View style={[styles.wrap, { opacity, transform: [{ rotate: `${rotateDeg}deg` }] }]}>
        <GeometricBall size={size} color={color} />
      </View>
    );
  }
  const pw = Math.round(size * 1.55);
  const ph = Math.round(size * 0.88);
  return (
    <View style={[styles.wrap, { opacity, transform: [{ rotate: `${rotateDeg}deg` }] }]}>
      <GeometricPitch width={pw} height={ph} color={color} />
    </View>
  );
}

type Props = {
  venueId: string;
  max?: number;
  color?: string;
};

export function VenueCardGeometricDecor({ venueId, max = 5, color = VENUE_CARD_DECOR_GREEN }: Props) {
  const items = useMemo(() => venueGeometricDecorLayout(venueId, max), [venueId, max]);
  return (
    <>
      {items.map((item, i) => (
        <View
          key={`${venueId}-g-${i}`}
          pointerEvents="none"
          style={[
            styles.abs,
            {
              top: `${item.topPct}%`,
              left: `${item.leftPct}%`,
            },
          ]}
        >
          <DecorItemView item={item} color={color} />
        </View>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  abs: {
    position: "absolute",
    zIndex: 0,
  },
  wrap: {
    alignItems: "center",
    justifyContent: "center",
  },
});
