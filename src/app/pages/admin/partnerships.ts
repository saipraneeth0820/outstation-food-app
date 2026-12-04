import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Store } from '../../core/store';
import { Partnership, PartnershipStatus } from '../../core/models';

@Component({
  selector: 'app-admin-partnerships',
  imports: [FormsModule, DatePipe],
  template: `
    <div class="head"><h1>Partnerships</h1><p class="muted">Tiers, commission and promoted placement for each outlet</p></div>

    <div class="row wrap" style="margin-bottom:14px">
      @for (s of filters; track s) {
        <button class="chip btnlike" [class.on]="filter() === s" (click)="filter.set(s)">{{ s === 'all' ? 'All' : s }} · {{ count(s) }}</button>
      }
    </div>

    <div class="card tbl-wrap" style="padding:0">
      <table class="tbl">
        <thead><tr><th>Outlet</th><th>Tier</th><th>Status</th><th>Commission</th><th>Valid till</th><th>Promoted slot</th><th></th></tr></thead>
        <tbody>
          @for (p of shown(); track p.id) {
            <tr>
              <td><b>{{ name(p) }}</b><div class="small muted">Since {{ p.since | date:'MMM y' }}</div></td>
              <td><select class="input sel" [ngModel]="p.tier" (ngModelChange)="set(p, { tier: $event })"><option>Gold</option><option>Silver</option><option>Basic</option></select></td>
              <td><span class="chip" [class.green]="p.status === 'active'" [class.gold]="p.status === 'pending'" [class.red]="p.status === 'expired'">{{ p.status }}</span></td>
              <td><span class="row" style="gap:4px"><input class="input num" type="number" min="0" max="40" [ngModel]="p.commissionPct" (ngModelChange)="set(p, { commissionPct: +$event })" /> %</span></td>
              <td>{{ p.validTill | date:'d MMM y' }}</td>
              <td><button class="sw" [class.on]="p.promotedSlot" (click)="promote(p)" aria-label="Toggle promoted slot"><i></i></button></td>
              <td>
                @if (p.status === 'pending') { <button class="btn green sm" (click)="status(p, 'active')">Approve</button> }
                @if (p.status === 'active') { <button class="btn ghost sm" (click)="status(p, 'expired')">End</button> }
                @if (p.status === 'expired') { <button class="btn soft sm" (click)="renew(p)">Renew</button> }
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .head { margin-bottom: 18px; }
    .sel { padding: 8px 10px; width: auto; }
    .num { padding: 8px 10px; width: 72px; }
    .sw { width: 40px; height: 22px; border-radius: 99px; background: var(--line); position: relative; transition: background .15s; }
    .sw i { position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%; background: #fff; transition: transform .15s; box-shadow: 0 1px 3px rgba(0,0,0,.3); }
    .sw.on { background: var(--green); } .sw.on i { transform: translateX(18px); }
  `],
})
export class AdminPartnerships {
  private store = inject(Store);
  readonly filters: ('all' | PartnershipStatus)[] = ['all', 'active', 'pending', 'expired'];
  readonly filter = signal<'all' | PartnershipStatus>('all');
  readonly shown = computed(() => this.store.partnerships().filter(p => this.filter() === 'all' || p.status === this.filter()));
  count(s: 'all' | PartnershipStatus) { return this.store.partnerships().filter(p => s === 'all' || p.status === s).length; }
  name(p: Partnership) { return this.store.outlet(p.outletId)?.name ?? p.outletId; }
  set(p: Partnership, patch: Partial<Partnership>) { this.store.updatePartnership(p.id, patch); }
  status(p: Partnership, status: PartnershipStatus) { this.set(p, { status }); this.store.toast(`${this.name(p)} → ${status}`); }
  renew(p: Partnership) {
    this.set(p, { status: 'active', validTill: new Date(Date.now() + 365 * 864e5).toISOString() });
    this.store.toast(`${this.name(p)} renewed for a year`);
  }
  promote(p: Partnership) { this.store.setOutletPromoted(p.outletId, !p.promotedSlot); }
}
