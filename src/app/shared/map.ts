import { AfterViewInit, Component, ElementRef, OnDestroy, effect, input, output, viewChild } from '@angular/core';
import * as L from 'leaflet';
import { LatLng, Outlet } from '../core/models';

@Component({
  selector: 'app-map',
  template: `<div #host class="host"></div>`,
  styles: [`:host { display: block; } .host { width: 100%; height: 100%; min-height: 220px; border-radius: inherit; }`],
})
export class MapView implements AfterViewInit, OnDestroy {
  readonly route = input<LatLng[]>([]);
  readonly outlets = input<Outlet[]>([]);
  readonly selectedId = input<string | null>(null);
  readonly me = input<LatLng | null>(null);
  readonly single = input<LatLng | null>(null);   // a lone location (e.g. customer last seen)
  readonly zoom = input(12);
  readonly pick = output<string>();

  private host = viewChild.required<ElementRef<HTMLDivElement>>('host');
  private map?: L.Map;
  private layer = L.layerGroup();
  private ready = false;
  private fitKey = '';

  constructor() {
    effect(() => {
      // track all inputs
      this.route(); this.outlets(); this.selectedId(); this.me(); this.single();
      if (this.ready) this.draw();
    });
  }

  ngAfterViewInit() {
    this.map = L.map(this.host().nativeElement, { zoomControl: false, attributionControl: true }).setView([16.5, 79], 6);
    L.control.zoom({ position: 'bottomright' }).addTo(this.map);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18, attribution: '© OpenStreetMap contributors',
    }).addTo(this.map);
    this.layer.addTo(this.map);
    this.ready = true;
    this.draw();
    setTimeout(() => this.map?.invalidateSize(), 150);
  }

  ngOnDestroy() { this.map?.remove(); }

  private pin(o: Outlet, selected: boolean) {
    const cls = selected ? 'pin sel' : o.promoted ? 'pin promo' : 'pin';
    return L.divIcon({
      className: '', iconSize: [34, 34], iconAnchor: [8, 32],
      html: `<div class="${cls}"><span>${o.emoji}</span></div>`,
    });
  }

  private draw() {
    const map = this.map; if (!map) return;
    this.layer.clearLayers();
    const route = this.route();
    const bounds: L.LatLngExpression[] = [];

    if (route.length > 1) {
      const pts = route.map(p => [p.lat, p.lng] as L.LatLngTuple);
      L.polyline(pts, { color: '#ffffff', weight: 9, opacity: 0.9 }).addTo(this.layer);
      L.polyline(pts, { color: '#e4572e', weight: 5, opacity: 0.95, lineCap: 'round' }).addTo(this.layer);
      L.marker(pts[0], { icon: L.divIcon({ className: '', html: '<div class="end-dot" style="background:#1f9d6b"></div>', iconSize: [16, 16], iconAnchor: [8, 8] }) }).addTo(this.layer);
      L.marker(pts[pts.length - 1], { icon: L.divIcon({ className: '', html: '<div class="end-dot"></div>', iconSize: [16, 16], iconAnchor: [8, 8] }) }).addTo(this.layer);
      bounds.push(...pts);
    }
    for (const o of this.outlets()) {
      const m = L.marker([o.lat, o.lng], { icon: this.pin(o, o.id === this.selectedId()), zIndexOffset: o.id === this.selectedId() ? 1000 : 0 });
      m.bindTooltip(o.name, { direction: 'top', offset: [0, -28] });
      m.on('click', () => this.pick.emit(o.id));
      m.addTo(this.layer);
      if (!route.length) bounds.push([o.lat, o.lng]);
    }
    const me = this.me();
    if (me) L.marker([me.lat, me.lng], { icon: L.divIcon({ className: '', html: '<div class="me-dot"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }), zIndexOffset: 2000 }).addTo(this.layer);
    const one = this.single();
    if (one) { L.marker([one.lat, one.lng], { icon: L.divIcon({ className: '', html: '<div class="me-dot"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }) }).addTo(this.layer); bounds.push([one.lat, one.lng]); }

    // only re-fit when the underlying data set changes, not on every selection
    const key = `${route.length}:${route[0]?.lat}:${route.at(-1)?.lat}:${this.outlets().length}:${one?.lat}`;
    if (key !== this.fitKey && bounds.length) {
      this.fitKey = key;
      if (bounds.length === 1) map.setView(bounds[0], this.zoom());
      else map.fitBounds(L.latLngBounds(bounds), { padding: [30, 30] });
    }
    const sel = this.outlets().find(o => o.id === this.selectedId());
    if (sel) map.panTo([sel.lat, sel.lng], { animate: true });
  }
}
