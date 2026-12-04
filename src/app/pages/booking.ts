import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { Store } from '../core/store';
import { RouteService } from '../core/route.service';
import { BookingType } from '../core/models';
import { Icon } from '../shared/icon';
import { toLocalInput } from './plan';

@Component({
  selector: 'app-booking',
  imports: [FormsModule, RouterLink, CurrencyPipe, Icon],
  template: `
    @if (outlet(); as o) {
      <div class="page">
        <a [routerLink]="['/outlet', o.id]" class="backlink"><app-icon name="arrow-left" [size]="18" /> {{ o.name }}</a>
        <h1 style="margin-top:10px">{{ type() === 'dine-in' ? 'Book a table' : 'Order for takeaway' }}</h1>

        <div class="seg">
          <button [class.on]="type() === 'dine-in'" (click)="type.set('dine-in')"><app-icon name="utensils" [size]="17" /> Dine-in</button>
          <button [class.on]="type() === 'takeaway'" (click)="type.set('takeaway')"><app-icon name="bag" [size]="17" /> Takeaway</button>
        </div>

        <section class="card stack">
          <h3>{{ type() === 'dine-in' ? 'When will you arrive?' : 'Pick-up time' }}</h3>
          <input type="datetime-local" class="input" [ngModel]="arrival()" (ngModelChange)="arrival.set($event)">
          @if (eta()) { <p class="small muted">💡 Based on your trip, you'll reach {{ o.town }} around <b>{{ etaLabel() }}</b>.
            <button class="link" (click)="arrival.set(eta()!)">Use this time</button></p> }
          @if (type() === 'dine-in') {
            <div class="row between"><span><b>Party size</b><br><small class="muted">We'll hold a table for your group</small></span>
              <div class="stepper"><button (click)="party.set(Math.max(1, party() - 1))"><app-icon name="minus" [size]="16" /></button><b>{{ party() }}</b><button (click)="party.set(Math.min(30, party() + 1))"><app-icon name="plus" [size]="16" /></button></div>
            </div>
          }
        </section>

        <section class="card stack">
          <div class="row between"><h3>{{ type() === 'dine-in' ? 'Pre-order (optional)' : 'Your order' }}</h3>
            <a [routerLink]="['/outlet', o.id]" class="link">+ Add items</a></div>
          @for (l of lines(); track l.item.id) {
            <div class="line">
              <span [class]="l.item.veg ? 'veg-dot' : 'nonveg-dot'"></span>
              <div class="grow"><b>{{ l.item.name }}</b><br><small class="muted">{{ l.item.price | currency:'INR':'symbol':'1.0-0' }}</small></div>
              <div class="qty"><button (click)="store.changeQty(o.id, l.item.id, -1)"><app-icon name="minus" [size]="14" /></button><b>{{ l.qty }}</b><button (click)="store.changeQty(o.id, l.item.id, 1)"><app-icon name="plus" [size]="14" /></button></div>
              <b class="amt">{{ l.item.price * l.qty | currency:'INR':'symbol':'1.0-0' }}</b>
            </div>
          } @empty {
            <p class="muted small">{{ type() === 'dine-in' ? 'No pre-order. You can order at the restaurant and pay in the app afterwards.' : 'Your cart is empty.' }}</p>
          }
        </section>

        <section class="card stack">
          <h3>Offers</h3>
          <div class="row" style="gap:8px">
            <input class="input" placeholder="Enter promo code" [ngModel]="code()" (ngModelChange)="code.set($event.toUpperCase())" style="text-transform:uppercase">
            <button class="btn soft" (click)="apply()">Apply</button>
          </div>
          @if (applied(); as a) { <p class="small" [style.color]="a.ok ? 'var(--green)' : 'var(--danger)'">{{ a.ok ? '✓ ' : '' }}{{ a.message }}</p> }
          <div class="row wrap" style="gap:8px">
            @for (f of store.offersFor(o.id); track f.id) {
              <button class="chip btnlike red" (click)="code.set(f.code); apply()"><app-icon name="tag" [size]="12" /> {{ f.code }} · {{ f.discountPct }}%</button>
            }
          </div>
        </section>

        <section class="card stack">
          <h3>Notes for the restaurant</h3>
          <textarea class="input" rows="2" placeholder="Allergies, high chair, less spicy…" [ngModel]="notes()" (ngModelChange)="notes.set($event)"></textarea>
        </section>

        <section class="card stack summary">
          <div class="row between"><span class="muted">Item total</span><span>{{ subtotal() | currency:'INR':'symbol':'1.0-0' }}</span></div>
          @if (discount() > 0) { <div class="row between" style="color:var(--green)"><span>Discount ({{ applied()?.code }})</span><span>− {{ discount() | currency:'INR':'symbol':'1.0-0' }}</span></div> }
          <div class="divider" style="margin:4px 0"></div>
          <div class="row between"><b>To pay</b><b style="font-size:1.2rem">{{ subtotal() - discount() | currency:'INR':'symbol':'1.0-0' }}</b></div>
          @if (error()) { <p class="small" style="color:var(--danger)">{{ error() }}</p> }
          <button class="btn block" (click)="confirm()">Confirm {{ type() === 'dine-in' ? 'booking' : 'order' }} <app-icon name="check" [size]="18" /></button>
          <p class="small muted" style="text-align:center">You can pay now, or after your meal from the Bookings tab.</p>
        </section>
      </div>
    }
  `,
  styles: [`
    .backlink { display: inline-flex; align-items: center; gap: 6px; color: var(--ink-2); font-weight: 500; }
    .seg { display: grid; grid-template-columns: 1fr 1fr; background: var(--sand); padding: 4px; border-radius: 999px; margin: 16px 0; }
    .seg button { display: flex; gap: 8px; align-items: center; justify-content: center; padding: 11px; border-radius: 999px; font-weight: 600; }
    .seg button.on { background: #fff; box-shadow: var(--shadow); color: var(--primary-dark); }
    section.card { margin-bottom: 14px; }
    .link { color: var(--primary); font-weight: 600; }
    .stepper { display: flex; align-items: center; gap: 14px; }
    .stepper button, .qty button { width: 32px; height: 32px; border-radius: 10px; background: var(--sand); display: grid; place-items: center; }
    .line { display: flex; align-items: center; gap: 12px; }
    .qty { display: flex; align-items: center; gap: 10px; } .qty button { width: 28px; height: 28px; }
    .amt { min-width: 64px; text-align: right; }
    textarea.input { resize: vertical; }
  `],
})
export class BookingPage {
  readonly store = inject(Store);
  private svc = inject(RouteService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  readonly Math = Math;

  private params = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });
  readonly outlet = computed(() => this.store.outlet(this.params().get('id')));

  readonly type = signal<BookingType>(this.route.snapshot.queryParamMap.get('type') === 'takeaway' ? 'takeaway' : 'dine-in');
  readonly party = signal(this.store.journey()?.travelers ?? 2);
  readonly notes = signal('');
  readonly code = signal('');
  readonly error = signal('');
  readonly applied = signal<{ ok: boolean; message: string; code: string; discount: number } | null>(null);

  // arrival defaults to the ETA at this outlet if the traveller has a planned trip
  readonly eta = computed(() => {
    const o = this.outlet(); const j = this.store.journey();
    if (!o || !j || !this.svc.isSupported(j.from, j.to)) return null;
    const plan = this.svc.plan(j.from, j.to, new Date(j.departAt), this.store.outlets());
    return plan.stops.find(s => s.outlet.id === o.id)?.eta ?? null;
  });
  readonly etaLabel = computed(() => (this.eta() ? new Date(this.eta()!).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : ''));
  readonly arrival = signal(toLocalInput(new Date(Date.now() + 90 * 60_000)));

  readonly lines = computed(() => {
    const o = this.outlet(); const c = this.store.cart();
    if (!o || !c || c.outletId !== o.id) return [];
    return c.lines.flatMap(l => { const item = o.menu.find(m => m.id === l.itemId); return item ? [{ item, qty: l.qty }] : []; });
  });
  readonly subtotal = computed(() => this.lines().reduce((s, l) => s + l.item.price * l.qty, 0));
  readonly discount = computed(() => {
    const a = this.applied();
    return a?.ok ? this.store.applyOffer(a.code, this.outlet()!.id, this.subtotal()).discount : 0;
  });

  constructor() {
    const e = this.eta();
    if (e) this.arrival.set(toLocalInput(new Date(e)));
  }

  apply() {
    const o = this.outlet(); if (!o || !this.code()) return;
    this.applied.set(this.store.applyOffer(this.code(), o.id, this.subtotal()));
  }

  confirm() {
    const o = this.outlet(); if (!o) return;
    this.error.set('');
    if (this.type() === 'takeaway' && !this.lines().length) return this.error.set('Add at least one item for takeaway.');
    if (!this.arrival()) return this.error.set('Choose a time.');
    const a = this.applied();
    const b = this.store.createBooking({
      outletId: o.id, type: this.type(), partySize: this.type() === 'dine-in' ? this.party() : 1,
      arrival: new Date(this.arrival()).toISOString(), notes: this.notes(), offerCode: a?.ok ? a.code : null,
    });
    this.router.navigate(['/pay', b.id], { queryParams: { new: 1 } });
  }
}
