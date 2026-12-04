import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Store } from '../core/store';
import { RouteService, SLOT_EMOJI, SLOT_LABEL, slotAt } from '../core/route.service';
import { LocationService } from '../core/location';
import { haversineKm } from '../core/geo';
import { MealSlot, OutletOnRoute } from '../core/models';
import { Icon } from '../shared/icon';
import { MapView } from '../shared/map';
import { OutletCard } from '../shared/outlet-card';
import { defaultDeparture } from './plan';

type DietFilter = 'all' | 'veg' | 'nonveg';

@Component({
  selector: 'app-route-results',
  imports: [RouterLink, DatePipe, Icon, MapView, OutletCard],
  template: `
    <div class="page wide">
      @if (!plan().supported && !gps()) {
        <div class="card empty">
          <div class="big">🛣️</div>
          <h2>No outlets on this route yet</h2>
          <p class="muted">We're adding more highways soon.</p>
          <a routerLink="/plan" class="btn">Choose another route</a>
        </div>
      } @else {
        @if (live()) {
          <header class="head fade-up">
            <div class="grow">
              <h1>Food near me</h1>
              <div class="row wrap" style="gap:8px;margin-top:10px">
                <span class="chip lav"><app-icon name="pin" [size]="13" /> Near {{ nearTown() }}</span>
                <span class="chip green">{{ visible().length }} outlets within {{ windowKm() }} km</span>
              </div>
            </div>
          </header>

          <div class="card live fade-up">
            <div class="row between wrap">
              @if (gps()) {
                <span class="chip" style="background:#e1ebff;color:#1c47a8"><span class="live-dot"></span> Live location{{ loc.accuracyM() ? ' · ±' + loc.accuracyM() + ' m' : '' }}</span>
              } @else {
                <span class="chip lav">📍 Demo location</span>
              }
              <div class="row wrap" style="gap:6px">
                @for (w of windows; track w) {
                  <button class="chip btnlike" [class.on]="windowKm() === w" (click)="windowKm.set(w)">Within {{ w }} km</button>
                }
              </div>
            </div>
            @if (!gps()) {
              <input type="range" min="0" [max]="plan().distanceKm" step="1" [value]="pos()" (input)="onPos($event)" class="range" aria-label="Move your demo location">
              <p class="small muted">
                @switch (loc.status()) {
                  @case ('asking') { Waiting for your location… allow it in the browser prompt. }
                  @case ('denied') { Location is blocked in your browser, so we're using a demo position. Allow it in the site settings, then tap Try again. }
                  @case ('unavailable') { We couldn't get your location, so we're using a demo position. }
                  @default { Location is off. Drag to simulate moving around, or enable location to see real outlets near you. }
                }
              </p>
              <div class="row wrap" style="gap:8px">
                @if (loc.consent() !== 'granted') { <button class="btn sm" (click)="loc.accept()">Enable location</button> }
                @else { <button class="btn soft sm" (click)="loc.retry()">Try again</button> }
              </div>
            }
          </div>
        } @else {
          <header class="head fade-up">
            <div class="grow">
              <div class="route-line">
                <h1>{{ plan().from }}</h1><app-icon name="arrow-right" [size]="22" /><h1>{{ plan().to }}</h1>
              </div>
              <div class="row wrap" style="gap:8px;margin-top:10px">
                <span class="chip lav"><app-icon name="route" [size]="13" /> {{ plan().distanceKm.toFixed(0) }} km</span>
                <span class="chip lav"><app-icon name="clock" [size]="13" /> ~{{ dur() }}</span>
                <span class="chip lav"><app-icon name="users" [size]="13" /> {{ travelers() }} travellers</span>
                <span class="chip lav"><app-icon name="sun" [size]="13" /> Leaves {{ departAt() | date:'EEE, h:mm a' }}</span>
                <span class="chip green">{{ plan().stops.length }} outlets on the way</span>
              </div>
            </div>
            <div class="row">
              <a routerLink="/plan" class="btn ghost sm"><app-icon name="edit" [size]="15" /> Edit</a>
              <a routerLink="/nearby" class="btn soft sm"><app-icon name="navigation" [size]="15" /> Food near me</a>
            </div>
          </header>
        }

        @if (!live() && plan().stops.length) {
          <div class="section-title"><h2>Your suggested meal plan</h2></div>
          <div class="hscroll">
            @for (s of suggestions(); track s.slot) {
              <a class="plan-card card" [routerLink]="['/outlet', s.stop.outlet.id]"
                 [style.background]="'linear-gradient(160deg,' + s.stop.outlet.colors[0] + '66, #fff 65%)'">
                <div class="row between"><span class="chip">{{ emoji[s.slot] }} {{ label[s.slot] }}</span><small class="muted">{{ s.stop.eta | date:'h:mm a' }}</small></div>
                <b class="pn">{{ s.stop.outlet.name }}</b>
                <small class="muted">{{ s.stop.outlet.town }} · {{ s.stop.alongKm.toFixed(0) }} km</small>
                <span class="row small" style="gap:4px;color:var(--green);font-weight:700"><app-icon name="star" [size]="13" fill="currentColor" /> {{ s.stop.outlet.rating.toFixed(1) }}</span>
              </a>
            }
          </div>
        }

        <div class="filters">
          <div class="row" style="gap:6px;flex-wrap:wrap">
            @for (d of diets; track d.v) {
              <button class="chip btnlike" [class.on]="diet() === d.v" (click)="diet.set(d.v)">{{ d.label }}</button>
            }
            <span class="sep"></span>
            @for (s of slotOpts; track s.v) {
              <button class="chip btnlike" [class.on]="slot() === s.v" (click)="slot.set(s.v)">{{ s.label }}</button>
            }
            <span class="sep"></span>
            <button class="chip btnlike" [class.on]="top()" (click)="top.set(!top())"><app-icon name="star" [size]="12" /> 4.5+</button>
          </div>
        </div>

        <div class="toggle">
          <button [class.on]="view() === 'list'" (click)="view.set('list')">List</button>
          <button [class.on]="view() === 'map'" (click)="view.set('map')">Map</button>
        </div>

        <div class="split">
          <section class="list" [class.hide]="view() === 'map'">
            @for (s of visible(); track s.outlet.id) {
              <div class="item fade-up" [id]="'o-' + s.outlet.id" [class.sel]="selected() === s.outlet.id" (mouseenter)="selected.set(s.outlet.id)">
                <app-outlet-card [outlet]="s.outlet" [eta]="s.eta" [km]="live() ? kmAway(s) : s.alongKm" [kmLabel]="live() ? 'away' : 'from start'" />
              </div>
            } @empty {
              <div class="card empty"><div class="big">🔍</div><p>No outlets match these filters.</p>
                <button class="btn soft sm" (click)="reset()">Clear filters</button></div>
            }
          </section>
          <section class="mapcol" [class.hide]="view() === 'list'">
            <div class="mapbox">
              <app-map [route]="live() ? [] : plan().points" [outlets]="mapOutlets()" [selectedId]="selected()" [me]="live() ? mePoint() : null" (pick)="focus($event)" />
            </div>
          </section>
        </div>
      }
    </div>
  `,
  styles: [`
    .head { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
    .route-line { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .route-line h1 { font-size: 1.7rem; }
    .live { margin-top: 18px; display: flex; flex-direction: column; gap: 12px; background: linear-gradient(135deg, #eef3ff, #fff); }
    .live-dot { width: 8px; height: 8px; border-radius: 50%; background: #2f6bff; animation: pulse 1.4s infinite; }
    @keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(47,107,255,.6); } 100% { box-shadow: 0 0 0 10px rgba(47,107,255,0); } }
    .range { width: 100%; accent-color: var(--primary); height: 28px; }
    .plan-card { width: 220px; display: flex; flex-direction: column; gap: 6px; padding: 14px; transition: transform .15s; }
    .plan-card:hover { transform: translateY(-3px); }
    .pn { font-family: var(--font-head); font-size: 1.05rem; line-height: 1.2; }
    .filters { margin: 20px 0 12px; overflow-x: auto; padding-bottom: 4px; }
    .filters .row { flex-wrap: nowrap !important; }
    .sep { width: 1px; height: 22px; background: var(--line); margin: 0 4px; flex: none; }
    .toggle { display: inline-flex; background: var(--sand); border-radius: 999px; padding: 4px; margin-bottom: 14px; }
    .toggle button { padding: 7px 22px; border-radius: 999px; font-weight: 600; }
    .toggle button.on { background: #fff; box-shadow: var(--shadow); }
    .list { display: grid; gap: 14px; grid-template-columns: 1fr; align-content: start; }
    .item { border-radius: var(--radius); transition: box-shadow .2s; }
    .item.sel { box-shadow: 0 0 0 3px var(--primary); }
    .mapbox { height: 68vh; min-height: 380px; border-radius: var(--radius); overflow: hidden; border: 1px solid var(--line); box-shadow: var(--shadow); }
    .hide { display: none; }
    .empty { text-align: center; padding: 36px 20px; display: flex; flex-direction: column; align-items: center; gap: 10px; grid-column: 1 / -1; }
    .big { font-size: 48px; }
    @media (min-width: 900px) {
      .toggle { display: none; }
      .split { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); gap: 22px; align-items: start; }
      .list { grid-template-columns: 1fr 1fr; }
      .hide { display: block !important; }
      .mapcol { position: sticky; top: 84px; }
      .mapbox { height: calc(100vh - 120px); }
    }
  `],
})
export class RouteResults {
  readonly store = inject(Store);
  readonly svc = inject(RouteService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  readonly live = signal<boolean>(!!this.route.snapshot.data['live']);
  readonly emoji = SLOT_EMOJI;
  readonly label = SLOT_LABEL;
  readonly windows = [25, 50, 100];
  readonly loc = inject(LocationService);
  /** Real GPS position, only in "Food near me" mode and only once the browser has given us one. */
  readonly gps = computed(() => (this.live() ? this.loc.pos() : null));
  kmAway(s: OutletOnRoute) { return this.gps() ? s.alongKm : Math.abs(s.alongKm - this.pos()); }

  private qp = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });

  private readonly endpoints = computed(() => {
    const q = this.qp();
    const j = this.store.journey();
    const from = q.get('from') ?? j?.from ?? 'Hyderabad';
    const to = q.get('to') ?? j?.to ?? 'Chennai';
    return { from, to };
  });

  private readonly journeyMeta = computed(() => {
    const { from, to } = this.endpoints();
    const j = this.store.journey();
    if (j && j.from === from && j.to === to) return { departAt: new Date(j.departAt), travelers: j.travelers };
    return { departAt: defaultDeparture(), travelers: 4 };
  });
  readonly travelers = computed(() => this.journeyMeta().travelers);
  readonly departAt = computed(() => this.journeyMeta().departAt);

  readonly geometry = computed(() => this.svc.geometry(this.endpoints().from, this.endpoints().to));
  readonly pos = signal(0);
  readonly windowKm = signal(50);
  private posInit = false;

  readonly plan = computed(() => {
    const { from, to } = this.endpoints();
    const depart = this.live()
      ? new Date(Date.now() - (this.pos() / 62) * 3600_000) // so ETAs are relative to "now"
      : this.departAt();
    return this.svc.plan(from, to, depart, this.store.outlets());
  });

  readonly dur = computed(() => {
    const m = this.plan().durationMin;
    return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
  });

  readonly diet = signal<DietFilter>(this.store.user()?.diet === 'veg' ? 'veg' : this.store.user()?.diet === 'nonveg' ? 'nonveg' : 'all');
  readonly slot = signal<MealSlot | 'all'>('all');
  readonly top = signal(false);
  readonly view = signal<'list' | 'map'>('list');
  readonly selected = signal<string | null>(null);

  readonly diets: { v: DietFilter; label: string }[] = [
    { v: 'all', label: 'All' }, { v: 'veg', label: '🥬 Veg' }, { v: 'nonveg', label: '🍗 Non-veg' },
  ];
  readonly slotOpts: { v: MealSlot | 'all'; label: string }[] = [
    { v: 'all', label: 'Any meal' }, { v: 'breakfast', label: '🌅 Breakfast' }, { v: 'lunch', label: '🍛 Lunch' },
    { v: 'snacks', label: '☕ Snacks' }, { v: 'dinner', label: '🌙 Dinner' },
  ];

  readonly suggestions = computed(() => {
    const d = this.store.user()?.diet ?? 'any';
    return this.svc.suggestions(this.plan(), d);
  });

  /** Outlets around the real GPS position (any highway), nearest first. alongKm holds the straight-line distance. */
  private readonly aroundMe = computed<OutletOnRoute[]>(() => {
    const me = this.gps();
    if (!me) return [];
    const now = Date.now();
    return this.store.outlets().filter(o => o.active).map(o => {
      const km = haversineKm(me, { lat: o.lat, lng: o.lng });
      const eta = new Date(now + (km / 62) * 3600_000);
      return { outlet: o, alongKm: km, offsetKm: 0, eta: eta.toISOString(), slot: slotAt(eta) };
    }).sort((a, b) => a.alongKm - b.alongKm);
  });

  readonly visible = computed<OutletOnRoute[]>(() => {
    const live = this.live();
    if (this.gps()) {
      return this.aroundMe().filter(s => {
        if (s.alongKm > this.windowKm()) return false;
        if (this.diet() === 'veg' && !this.svc.dietOk(s.outlet, 'veg')) return false;
        if (this.diet() === 'nonveg' && s.outlet.diet === 'veg') return false;
        if (this.slot() !== 'all' && !s.outlet.slots.includes(this.slot() as MealSlot)) return false;
        if (this.top() && s.outlet.rating < 4.5) return false;
        return true;
      });
    }
    const pos = this.pos();
    const win = this.windowKm();
    return this.plan().stops.filter(s => {
      if (live && Math.abs(s.alongKm - pos) > win) return false;
      if (this.diet() === 'veg' && !this.svc.dietOk(s.outlet, 'veg')) return false;
      if (this.diet() === 'nonveg' && s.outlet.diet === 'veg') return false;
      if (this.slot() !== 'all' && !s.outlet.slots.includes(this.slot() as MealSlot)) return false;
      if (this.top() && s.outlet.rating < 4.5) return false;
      return true;
    });
  });
  readonly mapOutlets = computed(() => this.visible().map(s => s.outlet));

  readonly mePoint = computed(() => {
    if (this.gps()) return this.gps();
    const g = this.geometry();
    return g ? this.svc.pointAt(g, this.pos()) : null;
  });
  readonly nearTown = computed(() => {
    if (this.gps()) return this.aroundMe()[0]?.outlet.town ?? 'you';
    const stops = this.plan().stops;
    if (!stops.length) return this.plan().from;
    return stops.reduce((b, s) => (Math.abs(s.alongKm - this.pos()) < Math.abs(b.alongKm - this.pos()) ? s : b)).outlet.town;
  });

  constructor() {
    // start the live demo about a third of the way in
    effect(() => {
      const g = this.geometry();
      if (g && !this.posInit) { this.posInit = true; this.pos.set(this.live() ? Math.round(g.distanceKm * 0.32) : 0); }
    });
    // reset position when the route changes
    effect(() => { this.endpoints(); this.selected.set(null); });
  }

  onPos(e: Event) { this.pos.set(+(e.target as HTMLInputElement).value); }

  focus(id: string) {
    this.selected.set(id);
    this.view.set('list');
    setTimeout(() => document.getElementById('o-' + id)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
  }
  reset() { this.diet.set('all'); this.slot.set('all'); this.top.set(false); }
}
