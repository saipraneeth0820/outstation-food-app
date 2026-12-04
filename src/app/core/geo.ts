import { LatLng } from './models';

const R = 6371;
const rad = (d: number) => (d * Math.PI) / 180;

export function haversineKm(a: LatLng, b: LatLng): number {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

/** Cumulative distance (km) at each vertex of the polyline. */
export function cumulative(points: LatLng[]): number[] {
  const out = [0];
  for (let i = 1; i < points.length; i++) out.push(out[i - 1] + haversineKm(points[i - 1], points[i]));
  return out;
}

/** Project point p onto the polyline; returns km along the line and km offset from it. */
export function project(points: LatLng[], cum: number[], p: LatLng): { along: number; offset: number } {
  let best = { along: 0, offset: Infinity };
  const kx = Math.cos(rad(p.lat)) * 111.32;
  const ky = 110.57;
  for (let i = 0; i < points.length - 1; i++) {
    const ax = (points[i].lng - p.lng) * kx, ay = (points[i].lat - p.lat) * ky;
    const bx = (points[i + 1].lng - p.lng) * kx, by = (points[i + 1].lat - p.lat) * ky;
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    let t = len2 === 0 ? 0 : -(ax * dx + ay * dy) / len2;
    t = Math.max(0, Math.min(1, t));
    const px = ax + t * dx, py = ay + t * dy;
    const off = Math.hypot(px, py);
    if (off < best.offset) best = { along: cum[i] + t * (cum[i + 1] - cum[i]), offset: off };
  }
  return best;
}

/** Point at a given km along the polyline. */
export function pointAt(points: LatLng[], cum: number[], km: number): LatLng {
  const total = cum[cum.length - 1];
  const d = Math.max(0, Math.min(total, km));
  for (let i = 0; i < points.length - 1; i++) {
    if (d <= cum[i + 1]) {
      const seg = cum[i + 1] - cum[i] || 1;
      const t = (d - cum[i]) / seg;
      return {
        lat: points[i].lat + (points[i + 1].lat - points[i].lat) * t,
        lng: points[i].lng + (points[i + 1].lng - points[i].lng) * t,
      };
    }
  }
  return points[points.length - 1];
}
