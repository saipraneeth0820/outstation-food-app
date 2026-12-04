import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { Store } from '../../core/store';
import { Icon } from '../../shared/icon';
import { MapView } from '../../shared/map';

@Component({
  selector: 'app-admin-customer-detail',
  imports: [RouterLink, CurrencyPipe, DatePipe, Icon, MapView],
  template: `
    <a routerLink="/admin/customers" class="back"><app-icon name="arrow-left" [size]="16" /> All customers</a>
    @if (c(); as c) {
      <div class="top">
        <div class="card">
          <div class="row" style="gap:14px">
            <span class="av">{{ c.name[0] }}</span>
            <div><h2>{{ c.name }}</h2><div class="muted small">{{ c.homeCity }} · prefers {{ c.diet }}</div></div>
          </div>
          <div class="divider"></div>
          <div class="stack" style="gap:8px">
            <div class="row small"><app-icon name="phone" [size]="15" /> {{ c.phone }}</div>
            <div class="row small"><app-icon name="user" [size]="15" /> {{ c.email }}</div>
          </div>
          <div class="stats">
            <div><b>{{ c.journeys }}</b><span class="small muted">Journeys</span></div>
            <div><b>{{ c.totalSpend | currency:'INR':'symbol':'1.0-0' }}</b><span class="small muted">Total spend</span></div>
          </div>
        </div>
        <div class="card" style="padding:0;overflow:hidden">
          <div class="mapbox"><app-map [single]="{ lat: c.lastSeen.lat, lng: c.lastSeen.lng }" [zoom]="9" /></div>
          <div class="seen"><app-icon name="navigation" [size]="16" /> Last seen near <b>{{ c.lastSeen.label }}</b> · {{ c.lastSeen.at | date:'d MMM y, h:mm a' }}</div>
        </div>
      </div>

      <div class="section-title"><h2>Travelling history</h2></div>
      <div class="stack">
        @for (j of journeys(); track j.id) {
          <div class="card fade-up">
            <div class="row between wrap">
              <b>{{ j.from }} <app-icon name="arrow-right" [size]="14" /> {{ j.to }}</b>
              <span class="muted small">{{ j.date | date:'EEE d MMM y' }}</span>
            </div>
            <div class="row wrap" style="margin:8px 0">
              <span class="chip">{{ j.distanceKm }} km</span><span class="chip">{{ j.travelers }} travellers</span>
              <span class="chip green">{{ j.spend | currency:'INR':'symbol':'1.0-0' }} spent</span>
            </div>
            <div class="small muted">Food stops:</div>
            <div class="row wrap" style="margin-top:6px">
              @for (id of j.outletIds; track id) { <span class="chip lav">{{ store.outlet(id)?.emoji }} {{ store.outlet(id)?.name }}</span> }
            </div>
          </div>
        } @empty { <div class="card muted" style="text-align:center">No journeys recorded.</div> }
      </div>
    } @else {
      <div class="card" style="text-align:center">Customer not found.</div>
    }
  `,
  styles: [`
    .back { display: inline-flex; align-items: center; gap: 6px; color: var(--ink-2); margin-bottom: 14px; }
    .top { display: grid; gap: 16px; }
    .av { width: 56px; height: 56px; border-radius: 50%; background: var(--primary-soft); color: var(--primary-dark); display: grid; place-items: center; font: 600 1.5rem var(--font-head); }
    .stats { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 16px; }
    .stats div { background: var(--bg); border-radius: 12px; padding: 12px; display: flex; flex-direction: column; }
    .stats b { font-family: var(--font-head); font-size: 1.3rem; }
    .mapbox { height: 240px; }
    .seen { padding: 12px 16px; display: flex; gap: 8px; align-items: center; font-size: .9rem; }
    @media (min-width: 800px) { .top { grid-template-columns: 1fr 1.4fr; } }
  `],
})
export class AdminCustomerDetail {
  readonly store = inject(Store);
  private id = toSignal(inject(ActivatedRoute).paramMap.pipe(map(p => p.get('id'))));
  readonly c = computed(() => this.store.customers().find(x => x.id === this.id()));
  readonly journeys = computed(() => this.store.journeys().filter(j => j.customerId === this.id()).sort((a, b) => b.date.localeCompare(a.date)));
}
