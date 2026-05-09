import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { G, Polygon } from "react-native-svg";

type HexBackgroundProps = {
  width: number;
  height: number;
  patternOpacity?: number;
  hexRadius?: number;
  strokeColor?: string;
  strokeWidth?: number;
  maxHexes?: number;
  cornerBias?: number;
  layout?: "random" | "grid";
};

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return function rnd() {
    t += 0x6d2b79f5;
    let n = Math.imul(t ^ (t >>> 15), 1 | t);
    n ^= n + Math.imul(n ^ (n >>> 7), 61 | n);
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}

function flatTopHexPoints(cx: number, cy: number, R: number, rotationDeg = 0): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const rad = ((-30 + rotationDeg + i * 60) * Math.PI) / 180;
    pts.push(`${cx + R * Math.cos(rad)},${cy + R * Math.sin(rad)}`);
  }
  return pts.join(" ");
}

function buildRandomHexes(
  w: number,
  h: number,
  R: number,
  maxHexes: number,
  cornerBias: number,
) {
  const out: { x: number; y: number; size: number; opacity: number; rotation: number }[] = [];
  const seed = Math.floor(w * 13 + h * 17 + R * 19 + maxHexes * 23);
  const rnd = mulberry32(seed);
  const bias = Math.min(1, Math.max(0, cornerBias));
  const minGap = Math.max(18, R * 0.3);
  const maxAttempts = Math.max(80, maxHexes * 60);
  let attempts = 0;

  while (out.length < maxHexes && attempts < maxAttempts) {
    attempts++;
    const nx = Math.pow(rnd(), 1.75 - bias * 0.95);
    const ny = Math.pow(rnd(), 1.2);
    const x = w * (0.12 + nx * 0.86);
    const y = h * (0.06 + ny * 0.88);
    const size = R * (0.85 + rnd() * 0.4);
    const opacity = 0.55 + rnd() * 0.45;
    const rotation = rnd() * 20 - 10;

    // Prevent overlap: center distance must exceed radii + gap.
    let collide = false;
    for (let i = 0; i < out.length; i++) {
      const p = out[i];
      const dx = p.x - x;
      const dy = p.y - y;
      const minDist = p.size + size + minGap;
      if (dx * dx + dy * dy < minDist * minDist) {
        collide = true;
        break;
      }
    }
    if (!collide) {
      out.push({ x, y, size, opacity, rotation });
    }
  }
  return out;
}

function buildGridHexes(
  w: number,
  h: number,
  R: number,
  maxHexes: number,
) {
  const out: { x: number; y: number; size: number; opacity: number; rotation: number }[] = [];
  const dx = Math.sqrt(3) * R;
  const dy = 1.5 * R;
  const cols = Math.max(1, Math.floor((w + dx) / dx));
  const rows = Math.max(1, Math.floor((h + dy) / dy));
  const startX = Math.max(R, (w - (cols - 1) * dx) / 2);
  const startY = Math.max(R, (h - (rows - 1) * dy) / 2);

  for (let row = 0; row < rows && out.length < maxHexes; row++) {
    const offsetX = (row % 2) * (dx / 2);
    for (let col = 0; col < cols && out.length < maxHexes; col++) {
      const x = startX + col * dx + offsetX;
      const y = startY + row * dy;
      if (x < R || x > w - R || y < R || y > h - R) continue;
      const nx = x / Math.max(w, 1);
      const ny = y / Math.max(h, 1);
      const centerBoost = 1 - Math.min(1, Math.abs(nx - 0.5) * 1.5 + Math.abs(ny - 0.45) * 1.2);
      const opacity = 0.72 + centerBoost * 0.28;
      out.push({ x, y, size: R, opacity, rotation: 0 });
    }
  }
  return out;
}

export function HexBackground({
  width,
  height,
  patternOpacity = 0.22,
  hexRadius = 110,
  strokeColor = "rgba(34,139,34,0.25)",
  strokeWidth = 1.35,
  maxHexes = 8,
  cornerBias = 0.85,
  layout = "random",
}: HexBackgroundProps) {
  const hexes = useMemo(() => {
    if (width < 8 || height < 8) return [];
    if (layout === "grid") {
      return buildGridHexes(width, height, hexRadius, maxHexes);
    }
    return buildRandomHexes(width, height, hexRadius, maxHexes, cornerBias);
  }, [width, height, hexRadius, maxHexes, cornerBias, layout]);

  if (!hexes.length) return null;

  return (
    <View style={styles.wrap} pointerEvents="none">
      <Svg width={width} height={height} style={StyleSheet.absoluteFillObject}>
        <G>
          {hexes.map((hex, i) => (
            <Polygon
              key={i}
              points={flatTopHexPoints(hex.x, hex.y, hex.size, hex.rotation)}
              fill="none"
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              opacity={patternOpacity * hex.opacity}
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
  },
});