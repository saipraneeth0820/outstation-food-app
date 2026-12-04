import { Injectable, NgZone, inject, signal } from '@angular/core';
import { LatLng } from './models';

export type LocationStatus = 'idle' | 'asking' | 'tracking' | 'denied' | 'unavailable';
type Consent = 'granted' | 'skipped' | null;

const CONSENT_KEY = 'outstation.location-consent';

function loadConsent(): Consent {
  try { const v = localStorage.getItem(CONSENT_KEY); return v === 'granted' || v === 'skipped' ? v : null; } catch { return null; }
}

/**
 * Tracks the traveller's real position with the browser Geolocation API.
 * The shell shows an explanation screen first; only after the user agrees do we
 * trigger the browser's own permission prompt. The position stays in memory only.
 */
@Injectable({ providedIn: 'root' })
export class LocationService {
  private zone = inject(NgZone);
  readonly pos = signal<LatLng | null>(null);
  readonly accuracyM = signal<number | null>(null);
  readonly status = signal<LocationStatus>('idle');
  readonly consent = signal<Consent>(loadConsent());
  private watchId: number | null = null;

  private saveConsent(c: Consent) {
    this.consent.set(c);
    try { c ? localStorage.setItem(CONSENT_KEY, c) : localStorage.removeItem(CONSENT_KEY); } catch { /* storage unavailable */ }
  }

  /** User tapped "Enable location" on the explanation screen. */
  accept() { this.saveConsent('granted'); this.start(); }
  /** User tapped "Not now". */
  skip() { this.saveConsent('skipped'); }
  /** Lets the user be asked again (profile / banner). */
  reset() { this.stop(); this.saveConsent(null); }

  /** Called when the signed-in shell loads: resume tracking if the user agreed earlier. */
  resume() { if (this.consent() === 'granted') this.start(); }

  start() {
    if (this.watchId !== null) return;
    if (typeof navigator === 'undefined' || !navigator.geolocation) { this.status.set('unavailable'); return; }
    this.status.set('asking');
    this.watchId = navigator.geolocation.watchPosition(
      p => this.zone.run(() => {
        this.pos.set({ lat: p.coords.latitude, lng: p.coords.longitude });
        this.accuracyM.set(Math.round(p.coords.accuracy));
        this.status.set('tracking');
      }),
      err => this.zone.run(() => {
        this.status.set(err.code === err.PERMISSION_DENIED ? 'denied' : 'unavailable');
        this.stop(false);
      }),
      { enableHighAccuracy: true, maximumAge: 15_000, timeout: 20_000 },
    );
  }

  retry() { this.stop(false); this.start(); }

  stop(clear = true) {
    if (this.watchId !== null && typeof navigator !== 'undefined') navigator.geolocation.clearWatch(this.watchId);
    this.watchId = null;
    if (clear) { this.pos.set(null); this.accuracyM.set(null); this.status.set('idle'); }
  }
}
