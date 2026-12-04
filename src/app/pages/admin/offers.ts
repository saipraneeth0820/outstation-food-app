import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { Store } from '../../core/store';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-admin-offers',
  imports: [FormsModule, CurrencyPipe, Icon],
  template: `
    <div class="head">
      <div><h1>Offers</h1><p class="muted">Discount codes travellers can apply at checkout</p></div>
      <button class="btn" (click)="adding.set(!adding())"><app-icon [name]="adding() ? 'x' : 'plus'" [size]="16" /> {{ adding() ? 'Close' : 'New offer' }}</button>
    </div>

    @if (adding()) {
      <form class="card form fade-up" (ngSubmit)="add()">
        <h3>Create offer</h3>
        <div class="grid">
          <div class="field"><label>Code</label><input class="input" name="code" [(ngModel)]="f.code" placeholder="HIGHWAY10" required /></div>
          <div class="field"><label>Title</label><input class="input" name="title" [(ngModel)]="f.title" required /></div>
          <div class="field"><label>Applies to</label>
            <select class="input" name="outlet" [(ngModel)]="f.outletId">
              <option [ngValue]="null">All partner outlets</option>
              @for (o of store.outlets(); track o.id) { <option [ngValue]="o.id">{{ o.name }}</option> }
            </select></div>
          <div class="field"><label>Discount %</label><input class="input" type="number" name="pct" [(ngModel)]="f.discountPct" min="1" max="60" /></div>
          <div class="field"><label>Min order (₹)</label><input class="input" type="number" name="min" [(ngModel)]="f.minOrder" min="0" /></div>
        </div>
        <div class="row" style="justify-content:flex-end"><button type="submit" class="btn" [disabled]="!f.code.trim() || !f.title.trim()">Publish offer</button></div>
      </form>
    }

    <div class="list">
      @for (o of store.offers(); track o.id) {
        <div class="card offer fade-up">
          <div class="pct">{{ o.discountPct }}<small>%</small><span>OFF</span></div>
          <div class="grow">
            <div class="row wrap" style="gap:8px"><b>{{ o.title }}</b><span class="chip lav code">{{ o.code }}</span></div>
            <div class="small muted">{{ o.desc }}</div>
            <div class="small" style="margin-top:6px">
              <span class="chip">{{ o.outletId ? (store.outlet(o.outletId)?.name) : 'All partner outlets' }}</span>
              @if (o.minOrder) { <span class="chip">Min {{ o.minOrder | currency:'INR':'symbol':'1.0-0' }}</span> }
            </div>
          </div>
          <button class="btn ghost sm" (click)="remove(o.id, o.code)" aria-label="Delete offer"><app-icon name="trash" [size]="15" /></button>
        </div>
      } @empty { <div class="card muted" style="text-align:center">No offers yet.</div> }
    </div>
  `,
  styles: [`
    .head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; margin-bottom: 18px; }
    .form { margin-bottom: 16px; display: flex; flex-direction: column; gap: 14px; }
    .grid { display: grid; gap: 12px; grid-template-columns: 1fr; }
    .list { display: grid; gap: 12px; }
    .offer { display: flex; align-items: center; gap: 16px; }
    .pct { width: 74px; height: 74px; border-radius: 16px; background: var(--primary-soft); color: var(--primary-dark); display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: var(--font-head); font-size: 1.7rem; font-weight: 600; line-height: 1; flex: none; }
    .pct small { font-size: .8rem; display: inline; } .pct span { font-family: var(--font-body); font-size: .65rem; letter-spacing: .1em; margin-top: 3px; }
    .code { font-family: monospace; letter-spacing: .05em; }
    @media (min-width: 700px) { .grid { grid-template-columns: repeat(3, 1fr); } .list { grid-template-columns: 1fr 1fr; } }
  `],
})
export class AdminOffers {
  readonly store = inject(Store);
  readonly adding = signal(false);
  f = this.blank();
  private blank() { return { code: '', title: '', outletId: null as string | null, discountPct: 10, minOrder: 0 }; }

  add() {
    const code = this.f.code.trim().toUpperCase();
    if (!code || !this.f.title.trim()) return;
    if (this.store.offers().some(o => o.code === code)) { this.store.toast('That code already exists'); return; }
    const outlet = this.store.outlet(this.f.outletId);
    this.store.addOffer({
      id: 'f' + Date.now(), outletId: this.f.outletId, code, title: this.f.title.trim(),
      desc: `${outlet ? outlet.name + '.' : 'Valid on any partner outlet.'}${this.f.minOrder ? ' Min order ₹' + this.f.minOrder + '.' : ''}`,
      discountPct: Math.min(60, Math.max(1, Number(this.f.discountPct) || 10)), minOrder: Number(this.f.minOrder) || 0,
    });
    this.store.toast(`Offer ${code} published`);
    this.f = this.blank();
    this.adding.set(false);
  }
  remove(id: string, code: string) { this.store.removeOffer(id); this.store.toast(`${code} removed`); }
}
