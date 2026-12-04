import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe, Location } from '@angular/common';
import { Store } from '../core/store';
import { Icon } from '../shared/icon';
import { MapView } from '../shared/map';
import { DIET_LABEL, DietDot, Stars } from '../shared/ui';

@Component({
  selector: 'app-outlet-detail',
  imports: [RouterLink, CurrencyPipe, DatePipe, Icon, MapView, Stars, DietDot],
  template: `
    @if (outlet(); as o) {
      <div class="hero" [style.background]="'linear-gradient(135deg,' + o.colors[0] + ',' + o.colors[1] + ')'">
        <button class="back" (click)="back()" aria-label="Back"><app-icon name="arrow-left" [size]="20" /></button>
        <button class="fav" (click)="store.toggleFav(o.id)" [class.on]="isFav()" aria-label="Save">
          <app-icon name="heart" [size]="20" [fill]="isFav() ? 'currentColor' : 'none'" />
        </button>
        <div class="tiles">
          <span>{{ o.emoji }}</span><span class="t2">{{ o.menu[0].veg ? '🥗' : '🍗' }}</span><span class="t3">🍽️</span>
        </div>
      </div>

      <div class="page sheet">
        <div class="row between" style="align-items:flex-start;gap:12px">
          <div>
            @if (o.promoted) { <span class="chip gold" style="margin-bottom:8px">⭐ Featured partner</span> }
            <h1>{{ o.name }}</h1>
            <p class="muted" style="margin-top:4px">{{ o.tagline }}</p>
          </div>
          <div class="score">
            <b><app-icon name="star" [size]="14" fill="currentColor" /> {{ o.rating.toFixed(1) }}</b>
            <small>{{ o.reviewCount }} reviews</small>
          </div>
        </div>

        <div class="row wrap" style="gap:8px;margin:14px 0">
          <span class="chip"><app-diet-dot [diet]="o.diet" /> {{ dietLabel[o.diet] }}</span>
          @for (c of o.cuisines; track c) { <span class="chip lav">{{ c }}</span> }
          <span class="chip">{{ o.priceForTwo | currency:'INR':'symbol':'1.0-0' }} for two</span>
        </div>

        <div class="cta">
          <a class="btn" [routerLink]="['/book', o.id]" [queryParams]="{ type: 'dine-in' }"><app-icon name="utensils" [size]="18" /> Book a table</a>
          <a class="btn green" [routerLink]="['/book', o.id]" [queryParams]="{ type: 'takeaway' }"><app-icon name="bag" [size]="18" /> Order food</a>
        </div>

        @if (offers().length) {
          <div class="hscroll" style="margin-top:18px">
            @for (f of offers(); track f.id) {
              <div class="offer"><app-icon name="tag" [size]="18" /><div><b>{{ f.title }}</b><br><small class="muted">Use code <b>{{ f.code }}</b></small></div></div>
            }
          </div>
        }

        <div class="tabs">
          @for (t of tabs; track t) {
            <button [class.on]="tab() === t" (click)="tab.set(t)">{{ t }}</button>
          }
        </div>

        @switch (tab()) {
          @case ('Menu') {
            <div class="row between" style="margin-bottom:6px">
              <span class="muted small">{{ o.menu.length }} items</span>
              <button class="chip btnlike" [class.on]="vegOnly()" (click)="vegOnly.set(!vegOnly())"><span class="veg-dot"></span> Veg only</button>
            </div>
            @for (cat of categories(); track cat.name) {
              <h3 class="cat">{{ cat.name }}</h3>
              @for (m of cat.items; track m.id) {
                <div class="dish">
                  <div class="grow">
                    <div class="row" style="gap:8px"><span [class]="m.veg ? 'veg-dot' : 'nonveg-dot'"></span>
                      <b>{{ m.name }}</b> @if (m.popular) { <span class="chip red" style="padding:1px 8px;font-size:.7rem">Bestseller</span> }</div>
                    <div class="small muted" style="margin:3px 0 4px">{{ m.desc }}</div>
                    <b>{{ m.price | currency:'INR':'symbol':'1.0-0' }}</b>
                  </div>
                  @if (store.qty(o.id, m.id); as q) {
                    <div class="qty"><button (click)="store.changeQty(o.id, m.id, -1)"><app-icon name="minus" [size]="16" /></button><b>{{ q }}</b><button (click)="store.changeQty(o.id, m.id, 1)"><app-icon name="plus" [size]="16" /></button></div>
                  } @else {
                    <button class="add" (click)="store.changeQty(o.id, m.id, 1)">ADD</button>
                  }
                </div>
              }
            }
          }
          @case ('Reviews') {
            <div class="card flat rv-sum">
              <div class="big">{{ o.rating.toFixed(1) }}</div>
              <div>
                <app-stars [value]="o.rating" [size]="18" />
                <div class="small muted">{{ o.reviewCount }} ratings</div>
              </div>
              <div class="grow"></div>
              <div class="small">Food <b>{{ avg('food') }}</b><br>Service <b>{{ avg('service') }}</b></div>
            </div>
            @for (r of o.reviews; track r.id) {
              <div class="review">
                <div class="row between"><b>{{ r.author }}</b><small class="muted">{{ r.date | date:'d MMM y' }}</small></div>
                <app-stars [value]="r.rating" [size]="14" />
                <p style="margin-top:6px">{{ r.text }}</p>
                <small class="muted">Food {{ r.food }}/5 · Service {{ r.service }}/5</small>
              </div>
            }
          }
          @case ('Info') {
            <div class="card flat stack">
              <div class="row"><app-icon name="pin" [size]="18" /> <span>{{ o.address }}</span></div>
              <div class="row"><app-icon name="clock" [size]="18" /> <span>{{ o.hours }}</span></div>
              <div class="row"><app-icon name="phone" [size]="18" /> <span>{{ o.phone }}</span></div>
              <div class="row wrap" style="gap:8px">@for (a of o.amenities; track a) { <span class="chip green">{{ a }}</span> }</div>
            </div>
            <div class="mini"><app-map [outlets]="[o]" [zoom]="13" /></div>
          }
        }
      </div>

      @if (store.cartOutlet()?.id === o.id && store.cartCount() > 0) {
        <div class="cartbar">
          <div><b>{{ store.cartCount() }} item{{ store.cartCount() > 1 ? 's' : '' }}</b> · {{ store.cartSubtotal() | currency:'INR':'symbol':'1.0-0' }}</div>
          <a class="btn sm" [routerLink]="['/book', o.id]">Continue <app-icon name="arrow-right" [size]="16" /></a>
        </div>
      }
    } @else {
      <div class="page"><div class="card" style="text-align:center;padding:40px">Outlet not found. <a routerLink="/home" style="color:var(--primary)">Go home</a></div></div>
    }
  `,
  styles: [`
    .hero { height: 200px; position: relative; display: grid; place-items: center; }
    .back, .fav { position: absolute; top: 14px; width: 40px; height: 40px; border-radius: 50%; background: rgba(255,255,255,.92); display: grid; place-items: center; box-shadow: var(--shadow); }
    .back { left: 14px; } .fav { right: 14px; } .fav.on { color: var(--danger); }
    .tiles { display: flex; gap: 18px; font-size: 60px; filter: drop-shadow(0 6px 12px rgba(0,0,0,.2)); }
    .tiles .t2 { font-size: 46px; margin-top: 22px; } .tiles .t3 { font-size: 40px; margin-top: -10px; }
    .sheet { margin-top: -26px; background: var(--bg); border-radius: 28px 28px 0 0; position: relative; padding-bottom: 110px; }
    .score { text-align: center; flex: none; }
    .score b { display: inline-flex; gap: 4px; align-items: center; background: var(--green); color: #fff; padding: 5px 11px; border-radius: 10px; font-size: 1rem; }
    .score small { display: block; margin-top: 4px; color: var(--ink-3); font-size: .72rem; }
    .cta { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .offer { display: flex; gap: 10px; align-items: center; background: var(--primary-soft); border: 1.5px dashed #f0b8a6; color: var(--primary-dark); padding: 10px 14px; border-radius: 14px; min-width: 240px; }
    .tabs { display: flex; border-bottom: 1px solid var(--line); margin: 22px 0 14px; }
    .tabs button { flex: 1; padding: 12px; font-weight: 600; color: var(--ink-3); border-bottom: 3px solid transparent; }
    .tabs button.on { color: var(--primary); border-color: var(--primary); }
    .cat { margin: 18px 0 4px; }
    .dish { display: flex; gap: 14px; align-items: center; padding: 14px 0; border-bottom: 1px solid var(--line); }
    .add { border: 1.5px solid var(--green); color: var(--green); font-weight: 700; padding: 7px 24px; border-radius: 10px; background: var(--green-soft); }
    .qty { display: flex; align-items: center; gap: 12px; background: var(--green); color: #fff; border-radius: 10px; padding: 6px 8px; }
    .qty button { display: grid; place-items: center; }
    .rv-sum { display: flex; gap: 16px; align-items: center; margin-bottom: 8px; }
    .big { font-family: var(--font-head); font-size: 2.6rem; font-weight: 700; }
    .review { padding: 14px 0; border-bottom: 1px solid var(--line); }
    .mini { height: 220px; margin-top: 14px; border-radius: var(--radius); overflow: hidden; border: 1px solid var(--line); }
    .cartbar { position: fixed; left: 12px; right: 12px; bottom: 84px; max-width: 736px; margin: 0 auto; z-index: 450; background: var(--ink); color: #fff; padding: 12px 14px 12px 20px; border-radius: 18px; display: flex; align-items: center; justify-content: space-between; box-shadow: var(--shadow-lg); }
    @media (min-width: 900px) { .cartbar { bottom: 24px; } .hero { height: 240px; } }
  `],
})
export class OutletDetail {
  readonly store = inject(Store);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private loc = inject(Location);
  readonly dietLabel = DIET_LABEL;
  readonly tabs = ['Menu', 'Reviews', 'Info'];
  readonly tab = signal('Menu');
  readonly vegOnly = signal(false);

  private params = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });
  readonly outlet = computed(() => this.store.outlet(this.params().get('id')));
  readonly isFav = computed(() => this.store.favourites().includes(this.outlet()?.id ?? ''));
  readonly offers = computed(() => (this.outlet() ? this.store.offersFor(this.outlet()!.id) : []));

  readonly categories = computed(() => {
    const o = this.outlet();
    if (!o) return [];
    const map = new Map<string, typeof o.menu>();
    for (const m of o.menu) {
      if (this.vegOnly() && !m.veg) continue;
      map.set(m.category, [...(map.get(m.category) ?? []), m]);
    }
    return [...map.entries()].map(([name, items]) => ({ name, items }));
  });

  constructor() {
    effect(() => { this.params(); window.scrollTo({ top: 0 }); });
  }

  avg(k: 'food' | 'service') {
    const r = this.outlet()?.reviews ?? [];
    return r.length ? (r.reduce((s, x) => s + x[k], 0) / r.length).toFixed(1) : '–';
  }
  back() {
    if (history.length > 1) this.loc.back(); else this.router.navigateByUrl('/home');
  }
}
