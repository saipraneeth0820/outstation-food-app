import { Injectable } from '@angular/core';
import { CORRIDORS, CITIES } from './mock-data';
import { cumulative, pointAt, project } from './geo';
import { LatLng, MealSlot, Outlet, OutletOnRoute, RoutePlan } from './models';

export const AVG_SPEED_KMH = 62;
const ROAD_FACTOR = 1.12; // straight-line segments → real road distance
const MAX_OFFSET_KM = 8;

export const SLOT_LABEL: Record<MealSlot, string> = {
  breakfast: 'Breakfast', lunch: 'Lunch', snacks: 'Snacks', dinner: 'Dinner',
};
export const SLOT_EMOJI: Record<MealSlot, string> = {
  breakfast: '🌅', lunch: '🍛', snacks: '☕', dinner: '🌙',
};

export function slotAt(date: Date): MealSlot {
  const h = date.getHours();
  if (h >= 5 && h < 11) return 'breakfast';
  if (h >= 11 && h < 16) return 'lunch';
  if (h >= 16 && h < 19) return 'snacks';
  return 'dinner';
}

export interface RouteGeometry { points: LatLng[]; cum: number[]; distanceKm: number; }

@Injectable({ providedIn: 'root' })
export class RouteService {
  readonly cities = CITIES;

  /** Which city pairs we can route (sample data covers two highway corridors). */
  isSupported(from: string, to: string): boolean {
    return from !== to && !!this.findCorridor(from, to);
  }

  reachableFrom(city: string): string[] {
    return this.cities.map(c => c.name).filter(n => n !== city && this.isSupported(city, n));
  }

  private findCorridor(from: string, to: string) {
    for (const key of ['A', 'B'] as const) {
      const pts = CORRIDORS[key].points;
      const i = pts.findIndex(p => p.name === from);
      const j = pts.findIndex(p => p.name === to);
      if (i >= 0 && j >= 0 && i !== j) return { key, pts, i, j };
    }
    return null;
  }

  geometry(from: string, to: string): RouteGeometry | null {
    const c = this.findCorridor(from, to);
    if (!c) return null;
    let slice = c.pts.slice(Math.min(c.i, c.j), Math.max(c.i, c.j) + 1);
    if (c.i > c.j) slice = [...slice].reverse();
    const points = slice.map(p => ({ lat: p.lat, lng: p.lng }));
    const raw = cumulative(points);
    const cum = raw.map(d => d * ROAD_FACTOR);
    return { points, cum, distanceKm: cum[cum.length - 1] };
  }

  plan(from: string, to: string, departAt: Date, outlets: Outlet[]): RoutePlan {
    const c = this.findCorridor(from, to);
    const g = this.geometry(from, to);
    if (!c || !g) return { from, to, points: [], distanceKm: 0, durationMin: 0, stops: [], supported: false };

    const stops: OutletOnRoute[] = [];
    for (const o of outlets) {
      if (!o.active || o.corridor !== c.key) continue;
      // project on the un-scaled polyline then scale to road km
      const pr = project(g.points, g.cum, { lat: o.lat, lng: o.lng });
      if (pr.offset > MAX_OFFSET_KM) continue;
      const eta = new Date(departAt.getTime() + (pr.along / AVG_SPEED_KMH) * 3600_000);
      stops.push({ outlet: o, alongKm: pr.along, offsetKm: pr.offset, eta: eta.toISOString(), slot: slotAt(eta) });
    }
    stops.sort((a, b) => a.alongKm - b.alongKm);
    return {
      from, to, points: g.points, distanceKm: g.distanceKm,
      durationMin: Math.round((g.distanceKm / AVG_SPEED_KMH) * 60), stops, supported: true,
    };
  }

  /** Best stop for each meal slot, ordered by journey time. */
  suggestions(plan: RoutePlan, diet: 'veg' | 'nonveg' | 'any' = 'any'): { slot: MealSlot; stop: OutletOnRoute }[] {
    const out: { slot: MealSlot; stop: OutletOnRoute }[] = [];
    for (const slot of ['breakfast', 'lunch', 'snacks', 'dinner'] as MealSlot[]) {
      const cands = plan.stops.filter(s => s.slot === slot && s.outlet.slots.includes(slot) && this.dietOk(s.outlet, diet));
      if (!cands.length) continue;
      const score = (s: OutletOnRoute) => s.outlet.rating + (s.outlet.promoted ? 0.3 : 0) - s.offsetKm * 0.02;
      out.push({ slot, stop: cands.sort((a, b) => score(b) - score(a))[0] });
    }
    return out.sort((a, b) => a.stop.alongKm - b.stop.alongKm);
  }

  dietOk(o: Outlet, diet: 'veg' | 'nonveg' | 'any'): boolean {
    if (diet === 'any') return true;
    if (diet === 'veg') return o.diet === 'veg' || o.diet === 'both' || o.diet === 'snacks';
    return o.diet !== 'veg';
  }

  pointAt(g: RouteGeometry, km: number): LatLng { return pointAt(g.points, g.cum, km); }
}
