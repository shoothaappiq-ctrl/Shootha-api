import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { G, Polygon } from "react-native-svg";

type Props = {
  width: number;
  height: number;
};

const INV_SQRT2 = 1 / Math.sqrt(2);

/** تلاشٍ من زاوية: أقوى عند الزاوية، يصبح صفراً قبل منتصف الشاشة (حيث العنوان). */
function cornerFalloff(nx: number, ny: number, corner: "topRight" | "bottomLeft", radius: number, power: number): number {
  let d: number;
  if (corner === "topRight") {
    d = Math.hypot(1 - nx, ny) * INV_SQRT2;
  } else {
    d = Math.hypot(nx, 1 - ny) * INV_SQRT2;
  }
  return Math.pow(Math.max(0, 1 - d / radius), power);
}

function flatTopHexPoints(cx: number, cy: number, R: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const rad = ((-30 + i * 60) * Math.PI) / 180;
    pts.push(`${cx + R * Math.cos(rad)},${cy + R * Math.sin(rad)}`);
  }
  return pts.join(" ");
}

function buildCells(w: number, h: number, R: number) {
  const dx = Math.sqrt(3) * R;
  const dy = 1.5 * R;
  const cols = Math.ceil(w / dx) + 3;
  const rows = Math.ceil(h / dy) + 3;
  const startX = -dx;
  const startY = -dy;
  const out: { key: string; points: string; opacity: number }[] = [];
  /** نصف قطر التلاشٍ: أصغر = يختفي النمط قبل الوصول لوسط الشاشة */
  const fadeRadius = 0.4;
  const power = 1.75;

  for (let row = 0; row < rows; row++) {
    const offsetX = (row % 2) * (dx / 2);
    for (let col = 0; col < cols; col++) {
      const cx = startX + col * dx + offsetX;
      const cy = startY + row * dy;
      const nx = Math.max(0, Math.min(1, cx / Math.max(w, 1)));
      const ny = Math.max(0, Math.min(1, cy / Math.max(h, 1)));
      const tr = cornerFalloff(nx, ny, "topRight", fadeRadius, power);
      const bl = cornerFalloff(nx, ny, "bottomLeft", fadeRadius, power);
      const strength = Math.max(tr, bl);
      if (strength < 0.04) continue;
      const opacity = 0.05 + strength * 0.42;
      out.push({
        key: `${row}-${col}`,
        points: flatTopHexPoints(cx, cy, R),
        opacity,
      });
    }
  }
  return out;
}

export function SplashHoneycomb({ width, height }: Props) {
  const R = useMemo(() => {
    if (width < 8 || height < 8) return 18;
    const area = width * height;
    const target = 170;
    const k = 1.5 * Math.sqrt(3);
    const r2 = area / (target * k);
    return Math.max(14, Math.min(30, Math.sqrt(r2)));
  }, [width, height]);

  const cells = useMemo(
    () => (width < 8 || height < 8 ? [] : buildCells(width, height, R)),
    [width, height, R],
  );

  if (!cells.length) return null;

  return (
    <View style={styles.wrap} pointerEvents="none">
      <Svg width={width} height={height} style={StyleSheet.absoluteFillObject}>
        <G>
          {cells.map((c) => (
            <Polygon
              key={c.key}
              points={c.points}
              fill="rgba(255,255,255,0.04)"
              stroke="rgba(255,255,255,0.5)"
              strokeWidth={1.1}
              opacity={c.opacity}
            />
          ))}
        </G>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
});
