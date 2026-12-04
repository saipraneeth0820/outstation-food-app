import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Store } from '../core/store';
import { Booking } from '../core/models';
import { Icon } from '../shared/icon';

@Component({
  selector: 'app-bookings',
  imports: [RouterLink, CurrencyPipe, DatePipe, Icon],
  template: `
    <div class="page">
      <h1>My bookings</h1>
      <div class="seg">
        <button [class.on]="tab() === 'upcoming'" (click)="tab.set('upcoming')">Upcoming <span>{{ upcoming().length }}</span></button>
        <button [class.on]="tab() === 'past'" (click)="tab.set('past')">Past <span>{{ past().length }}</span></button>
      </div>

      <div class="stack">
        @for (b of shown(); track b.id) {
          <div class="card stack fade-up">
            <div class="row" style="gap:14px">
              <div class="ico" [style.background]="'linear-gradient(135deg,' + oc(b).colors[0] + ',' + oc(b).colors[1] + ')'">{{ oc(b).emoji }}</div>
              <div class="grow">
                <a [routerLink]="['/outlet', b.outletId]"><b>{{ oc(b).name }}</b></a>
                <div class="small muted">{{ b.arrival | date:'EEE d MMM, h:mm a' }} · {{ b.type === 'dine-in' ? 'Table for ' + b.partySize : 'Takeaway' }}</div>
              </div>
              <span class="chip" [class.green]="b.status === 'paid'" [class.red]="b.status === 'cancelled'" [class.lav]="b.status === 'confirmed'">
                {{ b.status === 'confirmed' ? 'Awaiting payment' : b.status === 'paid' ? 'Paid' : 'Cancelled' }}
              </span>
            </div>
            <div class="row between small muted">
              <span>#{{ b.id }}</span>
              <span>{{ b.total ? (b.total | currency:'INR':'symbol':'1.0-0') : 'Pay at outlet' }}</span>
            </div>
            <div class="row wrap" style="gap:8px">
              @if (b.status === 'confirmed') {
                <a class="btn green sm" [routerLink]="['/pay', b.id]"><app-icon name="wallet" [size]="15" /> Pay now</a>
                <button class="btn ghost sm" (click)="cancel(b.id)">Cancel</button>
              }
              @if (b.status === 'paid' && !b.reviewed) { <a class="btn sm" [routerLink]="['/review', b.id]"><app-icon name="star" [size]="15" /> Rate</a> }
              @if (b.status === 'paid' && b.reviewed) { <span class="chip gold">⭐ Reviewed</span> }
              <a class="btn ghost sm" [routerLink]="['/outlet', b.outletId]">View outlet</a>
            </div>
          </div>
        } @empty {
          <div class="card empty">
            <div style="font-size:48px">🧳</div>
            <h3>{{ tab() === 'upcoming' ? 'No upcoming bookings' : 'No past bookings yet' }}</h3>
            <p class="muted small">Plan a trip and pre-book your meals on the way.</p>
            <a routerLink="/plan" class="btn">Plan a trip</a>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .seg { display: grid; grid-template-columns: 1fr 1fr; background: var(--sand); padding: 4px; border-radius: 999px; margin: 16px 0; }
    .seg button { padding: 10px; border-radius: 999px; font-weight: 600; }
    .seg button.on { background: #fff; box-shadow: var(--shadow); }
    .seg span { background: var(--primary); color: #fff; font-size: .7rem; padding: 1px 7px; border-radius: 999px; margin-left: 4px; }
    .ico { width: 52px; height: 52px; border-radius: 14px; display: grid; place-items: center; font-size: 26px; flex: none; }
    .empty { text-align: center; display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 36px 20px; }
  `],
})
export class Bookings {
  private store = inject(Store);
  readonly tab = signal<'upcoming' | 'past'>('upcoming');
  readonly upcoming = computed(() => this.store.bookings().filter(b => b.status === 'confirmed' || (b.status === 'paid' && !b.reviewed)));
  readonly past = computed(() => this.store.bookings().filter(b => b.status === 'cancelled' || (b.status === 'paid' && b.reviewed)));
  readonly shown = computed(() => (this.tab() === 'upcoming' ? this.upcoming() : this.past()));
  oc(b: Booking) { return this.store.outlet(b.outletId)!; }
  cancel(id: string) { this.store.cancelBooking(id); this.store.toast('Booking cancelled'); }
}
