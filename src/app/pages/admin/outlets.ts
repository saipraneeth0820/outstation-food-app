import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { Store } from '../../core/store';
import { Diet, Outlet } from '../../core/models';
import { Icon } from '../../shared/icon';
import { DIET_LABEL, DietDot } from '../../shared/ui';

@Component({
  selector: 'app-admin-outlets',
  imports: [FormsModule, CurrencyPipe, Icon, DietDot],
  template: `
    <div class="head">
      <div><h1>Outlets</h1><p class="muted">{{ store.outlets().length }} food outlets on the highways</p></div>
      <button class="btn" (click)="adding.set(!adding())"><app-icon [name]="adding() ? 'x' : 'plus'" [size]="16" /> {{ adding() ? 'Close' : 'Add outlet' }}</button>
    </div>

    @if (adding()) {
      <form class="card form fade-up" (ngSubmit)="add()">
        <h3>New outlet</h3>
        <div class="grid">
          <div class="field"><label>Name</label><input class="input" name="name" [(ngModel)]="f.name" required /></div>
          <div class="field"><label>Town</label><input class="input" name="town" [(ngModel)]="f.town" required /></div>
          <div class="field"><label>Type</label>
            <select class="input" name="diet" [(ngModel)]="f.diet">
              @for (d of diets; track d) { <option [value]="d">{{ label[d] }}</option> }
            </select></div>
          <div class="field"><label>Corridor</label>
            <select class="input" name="cor" [(ngModel)]="f.corridor"><option value="A">Hyderabad → Chennai</option><option value="B">Hyderabad → Bengaluru</option></select></div>
          <div class="field"><label>Price for two (₹)</label><input class="input" type="number" name="price" [(ngModel)]="f.price" min="50" /></div>
          <div class="field"><label>Phone</label><input class="input" name="phone" [(ngModel)]="f.phone" /></div>
        </div>
        <div class="row" style="justify-content:flex-end"><button type="submit" class="btn" [disabled]="!f.name.trim() || !f.town.trim()">Save outlet</button></div>
      </form>
    }

    <div class="row wrap bar">
      <div class="search"><app-icon name="search" [size]="17" /><input placeholder="Search outlets or towns" [ngModel]="q()" (ngModelChange)="q.set($event)" /></div>
      @for (c of corridors; track c[0]) {
        <button class="chip btnlike" [class.on]="cor() === c[0]" (click)="cor.set(c[0])">{{ c[1] }}</button>
      }
    </div>

    <div class="card tbl-wrap" style="padding:0">
      <table class="tbl">
        <thead><tr><th>Outlet</th><th>Type</th><th>Rating</th><th>For two</th><th>Promoted</th><th>Active</th></tr></thead>
        <tbody>
          @for (o of shown(); track o.id) {
            <tr [style.opacity]="o.active ? 1 : .55">
              <td><div class="row"><span class="em" [style.background]="'linear-gradient(135deg,' + o.colors[0] + ',' + o.colors[1] + ')'">{{ o.emoji }}</span>
                <div><b>{{ o.name }}</b><div class="small muted"><app-icon name="pin" [size]="12" /> {{ o.town }} · NH {{ o.corridor === 'A' ? '65/16' : '44' }}</div></div></div></td>
              <td><span class="row" style="gap:6px"><app-diet-dot [diet]="o.diet" /> <span class="small">{{ label[o.diet] }}</span></span></td>
              <td>⭐ {{ o.rating }} <span class="small muted">({{ o.reviewCount }})</span></td>
              <td>{{ o.priceForTwo | currency:'INR':'symbol':'1.0-0' }}</td>
              <td><button class="sw" [class.on]="o.promoted" (click)="store.setOutletPromoted(o.id, !o.promoted)" aria-label="Toggle promoted"><i></i></button></td>
              <td><button class="sw" [class.on]="o.active" (click)="store.setOutletActive(o.id, !o.active)" aria-label="Toggle active"><i></i></button></td>
            </tr>
          } @empty { <tr><td colspan="6" class="muted" style="text-align:center;padding:30px">No outlets match.</td></tr> }
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; margin-bottom: 18px; }
    .form { margin-bottom: 16px; display: flex; flex-direction: column; gap: 14px; }
    .grid { display: grid; gap: 12px; grid-template-columns: 1fr; }
    .bar { margin-bottom: 14px; }
    .search { display: flex; align-items: center; gap: 8px; background: #fff; border: 1.5px solid var(--line); border-radius: 999px; padding: 0 14px; flex: 1; min-width: 200px; color: var(--ink-3); }
    .search input { border: 0; outline: 0; padding: 11px 0; width: 100%; background: none; }
    .em { width: 38px; height: 38px; border-radius: 11px; display: grid; place-items: center; font-size: 19px; flex: none; }
    .sw { width: 40px; height: 22px; border-radius: 99px; background: var(--line); position: relative; transition: background .15s; }
    .sw i { position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%; background: #fff; transition: transform .15s; box-shadow: 0 1px 3px rgba(0,0,0,.3); }
    .sw.on { background: var(--green); } .sw.on i { transform: translateX(18px); }
    @media (min-width: 700px) { .grid { grid-template-columns: repeat(3, 1fr); } }
  `],
})
export class AdminOutlets {
  readonly store = inject(Store);
  readonly label = DIET_LABEL;
  readonly diets: Diet[] = ['veg', 'nonveg', 'both', 'snacks'];
  readonly corridors = [['all', 'All'], ['A', 'Chennai route'], ['B', 'Bengaluru route']];
  readonly adding = signal(false);
  readonly q = signal('');
  readonly cor = signal('all');
  f = this.blank();

  readonly shown = computed(() => {
    const q = this.q().trim().toLowerCase();
    return this.store.outlets().filter(o =>
      (this.cor() === 'all' || o.corridor === this.cor()) &&
      (!q || o.name.toLowerCase().includes(q) || o.town.toLowerCase().includes(q)));
  });

  private blank() { return { name: '', town: '', diet: 'both' as Diet, corridor: 'A' as 'A' | 'B', price: 400, phone: '' }; }

  add() {
    const { name, town, diet, corridor, price, phone } = this.f;
    if (!name.trim() || !town.trim()) return;
    const base = this.store.outlets().find(o => o.corridor === corridor)!;
    const o: Outlet = {
      id: 'o' + (this.store.outlets().length + 1), name: name.trim(), tagline: 'New partner outlet', diet, cuisines: ['Multi-cuisine'],
      rating: 4, reviewCount: 0, address: `NH ${corridor === 'A' ? '65 / 16' : '44'}, ${town.trim()}`, town: town.trim(),
      lat: base.lat, lng: base.lng, corridor, slots: ['lunch', 'dinner'], priceForTwo: Number(price) || 400, hours: '6:00 AM – 11:00 PM',
      phone: phone || '+91 90000 00000', amenities: ['Parking', 'UPI accepted'], promoted: false, active: true,
      emoji: '🍴', colors: ['#f3e4cd', '#e4b57a'], menu: base.menu.slice(0, 6), reviews: [],
    };
    this.store.addOutlet(o);
    this.store.toast(`${o.name} added (partnership pending)`);
    this.f = this.blank();
    this.adding.set(false);
  }
}
