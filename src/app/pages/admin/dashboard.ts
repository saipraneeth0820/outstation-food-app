import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Store } from '../../core/store';
import { Icon } from '../../shared/icon';
import { Stars } from '../../shared/ui';

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink, CurrencyPipe, DatePipe, Icon, Stars],
  template: `
    <div class="head">
      <div><h1>Dashboard</h1><p class="muted">Outstation Food – network overview</p></div>
      <a routerLink="/admin/outlets" class="btn"><app-icon name="plus" [size]="16" /> Add outlet</a>
    </div>

    <div class="kpis">
      @for (k of kpis(); track k.label) {
        <div class="card kpi fade-up">
          <div class="ico" [style.background]="k.bg"><app-icon [name]="k.icon" [size]="20" /></div>
          <div class="val">{{ k.value }}</div>
          <div class="small muted">{{ k.label }}</div>
        </div>
      }
    </div>

    <div class="cols">
      <div class="card">
        <div class="section-title" style="margin-top:0"><h3>Top rated outlets</h3><a routerLink="/admin/outlets">All outlets</a></div>
        <div class="stack" style="gap:12px">
          @for (o of top(); track o.id) {
            <div class="row">
              <span class="em" [style.background]="'linear-gradient(135deg,' + o.colors[0] + ',' + o.colors[1] + ')'">{{ o.emoji }}</span>
              <div class="grow">
                <b>{{ o.name }}</b>
                <div class="bar"><i [style.width.%]="o.rating / 5 * 100"></i></div>
              </div>
              <span class="row" style="gap:4px"><app-stars [value]="1" [size]="14" /> <b>{{ o.rating }}</b></span>
            </div>
          }
        </div>
      </div>

      <div class="card">
        <div class="section-title" style="margin-top:0"><h3>Partnerships</h3><a routerLink="/admin/partnerships">Manage</a></div>
        <div class="stack" style="gap:10px">
          @for (s of statusSplit(); track s.label) {
            <div>
              <div class="row between small"><span>{{ s.label }}</span><b>{{ s.count }}</b></div>
              <div class="bar"><i [style.width.%]="s.pct" [style.background]="s.color"></i></div>
            </div>
          }
        </div>
        <div class="divider"></div>
        <div class="row wrap">
          @for (t of tierSplit(); track t.tier) { <span class="chip" [class.gold]="t.tier === 'Gold'">{{ t.tier }} · {{ t.count }}</span> }
        </div>
      </div>
    </div>

    <div class="card" style="margin-top:16px">
      <div class="section-title" style="margin-top:0"><h3>Recent journeys</h3><a routerLink="/admin/customers">Customers</a></div>
      <div class="tbl-wrap">
        <table class="tbl">
          <thead><tr><th>Traveller</th><th>Route</th><th>Date</th><th>Group</th><th>Stops</th><th>Spend</th></tr></thead>
          <tbody>
            @for (j of recent(); track j.id) {
              <tr>
                <td><a [routerLink]="['/admin/customers', j.customerId]"><b>{{ name(j.customerId) }}</b></a></td>
                <td>{{ j.from }} → {{ j.to }} <span class="muted small">· {{ j.distanceKm }} km</span></td>
                <td>{{ j.date | date:'d MMM y' }}</td>
                <td>{{ j.travelers }}</td>
                <td>{{ j.outletIds.length }}</td>
                <td>{{ j.spend | currency:'INR':'symbol':'1.0-0' }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; margin-bottom: 18px; }
    .kpis { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 16px; }
    .kpi .ico { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; color: var(--ink); margin-bottom: 10px; }
    .kpi .val { font-family: var(--font-head); font-size: 1.7rem; font-weight: 600; }
    .cols { display: grid; gap: 16px; }
    .em { width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; font-size: 20px; flex: none; }
    .bar { height: 7px; background: var(--sand); border-radius: 99px; overflow: hidden; margin-top: 5px; }
    .bar i { display: block; height: 100%; background: var(--primary); border-radius: 99px; }
    @media (min-width: 700px) { .kpis { grid-template-columns: repeat(3, 1fr); } .cols { grid-template-columns: 3fr 2fr; } }
    @media (min-width: 1100px) { .kpis { grid-template-columns: repeat(6, 1fr); } }
  `],
})
export class AdminDashboard {
  private store = inject(Store);

  readonly kpis = computed(() => {
    const s = this.store;
    const revenue = s.journeys().reduce((n, j) => n + j.spend, 0);
    return [
      { label: 'Outlets', value: s.outlets().length, icon: 'store', bg: 'var(--primary-soft)' },
      { label: 'Active partnerships', value: s.partnerships().filter(p => p.status === 'active').length, icon: 'handshake', bg: 'var(--green-soft)' },
      { label: 'Customers', value: s.customers().length, icon: 'users', bg: '#e6e7f0' },
      { label: 'Journeys', value: s.journeys().length, icon: 'route', bg: 'var(--sand)' },
      { label: 'Live offers', value: s.offers().length, icon: 'gift', bg: '#fff1c9' },
      { label: 'Food revenue', value: '₹' + Math.round(revenue / 1000) + 'k', icon: 'wallet', bg: 'var(--blush)' },
    ];
  });
  readonly top = computed(() => [...this.store.outlets()].sort((a, b) => b.rating - a.rating).slice(0, 6));
  readonly statusSplit = computed(() => {
    const p = this.store.partnerships();
    const defs = [['active', 'Active', 'var(--green)'], ['pending', 'Pending', 'var(--gold)'], ['expired', 'Expired', 'var(--danger)']] as const;
    return defs.map(([k, label, color]) => {
      const count = p.filter(x => x.status === k).length;
      return { label, count, color, pct: p.length ? (count / p.length) * 100 : 0 };
    });
  });
  readonly tierSplit = computed(() => (['Gold', 'Silver', 'Basic'] as const).map(tier => ({ tier, count: this.store.partnerships().filter(p => p.tier === tier).length })));
  readonly recent = computed(() => [...this.store.journeys()].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6));
  name(id: string) { return this.store.customers().find(c => c.id === id)?.name ?? '—'; }
}
