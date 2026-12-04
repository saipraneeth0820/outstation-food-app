import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Store } from '../core/store';
import { Icon } from '../shared/icon';

@Component({
  selector: 'app-payment',
  imports: [FormsModule, RouterLink, CurrencyPipe, DatePipe, Icon],
  template: `
    @if (booking(); as b) {
      <div class="page">
        @if (b.status === 'paid') {
          <div class="done card fade-up">
            <div class="tick"><app-icon name="check" [size]="36" [stroke]="2.6" /></div>
            <h1>Payment successful</h1>
            <p class="muted">{{ b.total | currency:'INR':'symbol':'1.0-0' }} paid via {{ b.paymentMethod }}</p>
            <p class="small muted">Receipt #{{ b.id }}</p>
            <div class="stack" style="width:100%;margin-top:14px">
              @if (!b.reviewed) { <a class="btn" [routerLink]="['/review', b.id]"><app-icon name="star" [size]="18" /> Rate your experience</a> }
              <a class="btn ghost" routerLink="/bookings">View all bookings</a>
              <a class="btn ghost" routerLink="/home">Back to home</a>
            </div>
          </div>
        } @else if (b.status === 'cancelled') {
          <div class="card done"><h2>This booking was cancelled</h2><a class="btn" routerLink="/bookings">My bookings</a></div>
        } @else {
          @if (isNew()) {
            <div class="confirmed fade-up">
              <div class="tick sm"><app-icon name="check" [size]="22" [stroke]="2.6" /></div>
              <div><b>{{ b.type === 'dine-in' ? 'Table booked' : 'Order placed' }}!</b>
                <p class="small">Booking ID <b>{{ b.id }}</b> · {{ b.arrival | date:'EEE, h:mm a' }}</p></div>
            </div>
          }
          <div class="card stack" style="margin-top:14px">
            <div class="row between"><h3>{{ outletName() }}</h3><span class="chip lav">{{ b.type === 'dine-in' ? 'Dine-in · ' + b.partySize + ' guests' : 'Takeaway' }}</span></div>
            @for (l of lineItems(); track l.name) {
              <div class="row between small"><span>{{ l.qty }} × {{ l.name }}</span><span>{{ l.price * l.qty | currency:'INR':'symbol':'1.0-0' }}</span></div>
            }
            @if (b.total === 0 && !b.lines.length) {
              <div class="field">
                <label for="amt">Bill amount (from the restaurant)</label>
                <input id="amt" type="number" class="input" min="1" placeholder="e.g. 1250" [ngModel]="amount()" (ngModelChange)="amount.set($event)">
              </div>
            } @else {
              <div class="divider" style="margin:2px 0"></div>
              @if (b.discount > 0) { <div class="row between small" style="color:var(--green)"><span>Discount ({{ b.offerCode }})</span><span>− {{ b.discount | currency:'INR':'symbol':'1.0-0' }}</span></div> }
              <div class="row between"><b>Total</b><b>{{ b.total | currency:'INR':'symbol':'1.0-0' }}</b></div>
            }
          </div>

          <h3 style="margin:22px 0 10px">Pay with</h3>
          <div class="methods">
            @for (m of methods; track m.name) {
              <button class="method card flat" [class.on]="method() === m.name" (click)="method.set(m.name)">
                <app-icon [name]="m.icon" [size]="22" /> <div class="grow"><b>{{ m.name }}</b><br><small class="muted">{{ m.sub }}</small></div>
                <span class="radio"></span>
              </button>
            }
          </div>
          @if (error()) { <p class="small" style="color:var(--danger);margin-top:10px">{{ error() }}</p> }
          <button class="btn green block" style="margin-top:18px" (click)="pay()" [disabled]="paying()">
            {{ paying() ? 'Processing…' : 'Pay ' + (payAmount() | currency:'INR':'symbol':'1.0-0') }}
          </button>
          <a routerLink="/bookings" class="later small">Pay later after my meal</a>
          <p class="small muted" style="text-align:center;margin-top:10px"><app-icon name="shield" [size]="13" /> Demo payment — no real money moves.</p>
        }
      </div>
    }
  `,
  styles: [`
    .done { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; padding: 32px 20px; }
    .tick { width: 72px; height: 72px; border-radius: 50%; background: var(--green); color: #fff; display: grid; place-items: center; animation: pop .4s ease; }
    .tick.sm { width: 42px; height: 42px; flex: none; }
    .confirmed { display: flex; align-items: center; gap: 14px; background: var(--green-soft); color: #0f5c3f; padding: 16px; border-radius: var(--radius); }
    .methods { display: grid; gap: 10px; }
    .method { display: flex; align-items: center; gap: 14px; text-align: left; padding: 14px 16px; border: 1.5px solid var(--line); }
    .method.on { border-color: var(--green); background: var(--green-soft); }
    .radio { width: 20px; height: 20px; border-radius: 50%; border: 2px solid var(--ink-3); position: relative; }
    .method.on .radio { border-color: var(--green); } .method.on .radio::after { content: ''; position: absolute; inset: 3px; background: var(--green); border-radius: 50%; }
    .later { display: block; text-align: center; margin-top: 14px; color: var(--primary); font-weight: 600; }
  `],
})
export class Payment {
  readonly store = inject(Store);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private params = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });

  readonly booking = computed(() => this.store.booking(this.params().get('id')));
  readonly isNew = signal(this.route.snapshot.queryParamMap.has('new'));
  readonly outletName = computed(() => this.store.outlet(this.booking()?.outletId)?.name ?? '');
  readonly method = signal('UPI');
  readonly amount = signal<number | null>(null);
  readonly paying = signal(false);
  readonly error = signal('');
  readonly methods = [
    { name: 'UPI', sub: 'GPay, PhonePe, Paytm', icon: 'phone' },
    { name: 'Card', sub: 'Credit or debit card', icon: 'card' },
    { name: 'Wallet', sub: 'Paytm, Amazon Pay', icon: 'wallet' },
  ];

  readonly lineItems = computed(() => {
    const b = this.booking(); const o = this.store.outlet(b?.outletId);
    if (!b || !o) return [];
    return b.lines.flatMap(l => { const m = o.menu.find(x => x.id === l.itemId); return m ? [{ name: m.name, price: m.price, qty: l.qty }] : []; });
  });
  readonly payAmount = computed(() => {
    const b = this.booking();
    if (!b) return 0;
    return b.total === 0 && !b.lines.length ? (this.amount() ?? 0) : b.total;
  });

  pay() {
    const b = this.booking(); if (!b) return;
    this.error.set('');
    const custom = b.total === 0 && !b.lines.length;
    if (custom && (!this.amount() || this.amount()! <= 0)) return this.error.set('Enter the bill amount to continue.');
    this.paying.set(true);
    setTimeout(() => {
      this.store.pay(b.id, this.method(), custom ? this.amount()! : undefined);
      this.paying.set(false);
      this.isNew.set(false);
    }, 900);
  }
}
