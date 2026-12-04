import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Store } from '../../core/store';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-admin-customers',
  imports: [RouterLink, FormsModule, CurrencyPipe, DatePipe, Icon],
  template: `
    <div class="head"><h1>Customers</h1><p class="muted">Travellers, where they were last seen and how they travel</p></div>
    <div class="search"><app-icon name="search" [size]="17" /><input placeholder="Search by name, city or phone" [ngModel]="q()" (ngModelChange)="q.set($event)" /></div>

    <div class="card tbl-wrap" style="padding:0">
      <table class="tbl">
        <thead><tr><th>Customer</th><th>Home city</th><th>Last seen</th><th>Journeys</th><th>Spend</th><th>Diet</th><th></th></tr></thead>
        <tbody>
          @for (c of shown(); track c.id) {
            <tr>
              <td><div class="row"><span class="av">{{ c.name[0] }}</span><div><b>{{ c.name }}</b><div class="small muted">{{ c.phone }}</div></div></div></td>
              <td>{{ c.homeCity }}</td>
              <td><app-icon name="pin" [size]="13" /> {{ c.lastSeen.label }}<div class="small muted">{{ c.lastSeen.at | date:'d MMM, h:mm a' }}</div></td>
              <td>{{ c.journeys }}</td>
              <td>{{ c.totalSpend | currency:'INR':'symbol':'1.0-0' }}</td>
              <td><span class="chip" [class.green]="c.diet === 'veg'" [class.red]="c.diet === 'nonveg'">{{ c.diet }}</span></td>
              <td><a class="btn ghost sm" [routerLink]="[c.id]">View</a></td>
            </tr>
          } @empty { <tr><td colspan="7" class="muted" style="text-align:center;padding:30px">No customers match.</td></tr> }
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .head { margin-bottom: 16px; }
    .search { display: flex; align-items: center; gap: 8px; background: #fff; border: 1.5px solid var(--line); border-radius: 999px; padding: 0 14px; margin-bottom: 14px; color: var(--ink-3); max-width: 420px; }
    .search input { border: 0; outline: 0; padding: 11px 0; width: 100%; background: none; }
    .av { width: 36px; height: 36px; border-radius: 50%; background: var(--primary-soft); color: var(--primary-dark); display: grid; place-items: center; font-weight: 700; flex: none; }
  `],
})
export class AdminCustomers {
  private store = inject(Store);
  readonly q = signal('');
  readonly shown = computed(() => {
    const q = this.q().trim().toLowerCase();
    return this.store.customers().filter(c => !q || [c.name, c.homeCity, c.phone, c.lastSeen.label].some(v => v.toLowerCase().includes(q)));
  });
}
