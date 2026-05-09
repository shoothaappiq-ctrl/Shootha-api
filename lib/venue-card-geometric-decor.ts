export type GeometricDecorKind = "ball" | "pitch";

export type VenueGeometricDecorItem = {
  kind: GeometricDecorKind;
  topPct: number;
  leftPct: number;
  /** قطر تقريبي للكرة، أو ارتفاع أساسي للملعب (يُحسب العرض منه) */
  size: number;
  opacity: number;
  rotateDeg: number;
};

function hashId(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** تخطيط ثابت لكل `venueId` — خليط كرة / ملعب مصغر */
export function venueGeometricDecorLayout(venueId: string, max = 5): VenueGeometricDecorItem[] {
  const id = venueId || "0";
  let s = hashId(id);
  const n = 3 + (s % 3);
  const out: VenueGeometricDecorItem[] = [];
  for (let i = 0; i < Math.min(max, n); i++) {
    s = Math.imul(s, 1664525) + 1013904223;
    const kind: GeometricDecorKind = s % 2 === 0 ? "ball" : "pitch";
    const topPct = 6 + (s % 58);
    const leftPct = (s >>> 7) % 72;
    const size = 14 + ((s >>> 13) % 18);
    const opacity = 0.2 + (((s >>> 17) % 20) / 100);
    const rotateDeg = -22 + ((s >>> 3) % 44);
    out.push({ kind, topPct, leftPct, size, opacity, rotateDeg });
    s >>>= 5;
  }
  return out;
}
