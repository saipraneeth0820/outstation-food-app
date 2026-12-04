import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Store } from '../core/store';
import { Journey } from '../core/models';
import { Icon } from '../shared/icon';
import { OutletCard } from '../shared/outlet-card';
import { defaultDeparture } from './plan';

@Component({
  selector: 'app-journeys',
  imports: [RouterLink, CurrencyPipe, DatePipe, Icon, OutletCard],
  template: `
    <div class="page wide">
      <h1>Your trips</h1>
      <p class="muted" style="margin-top:6px">{{ store.myJourneys().length }} journeys · {{ totalKm() }} km on the road</p>

      <div class="stats">
        <div class="card flat"><b>{{ store.myJourneys().length }}</b><span>Trips</span></div>
        <div class="card flat"><b>{{ totalKm() }}</b><span>Kilometres</span></div>
        <div class="card flat"><b>{{ store.visitedOutletIds().size }}</b><span>Outlets visited</span></div>
        <div class="card flat"><b>{{ spend() | currency:'INR':'symbol':'1.0-0' }}</b><span>Spent on food</span></div>
      </div>

      <div class="section-title"><h2>Journey history</h2></div>
      <div class="grid">
        @for (j of store.myJourneys(); track j.id) {
          <div class="card stack fade-up">
            <div class="row between">
              <div class="row" style="gap:10px"><b class="city">{{ j.from }}</b><app-icon name="arrow-right" [size]="16" /><b class="city">{{ j.to }}</b></div>
              <span class="small muted">{{ j.date | date:'d MMM y' }}</span>
            </div>
            <div class="row wrap" style="gap:6px">
              <span class="chip lav">{{ j.distanceKm }} km</span>
              <span class="chip lav">{{ j.travelers }} travellers</span>
              <span class="chip">{{ j.spend | currency:'INR':'symbol':'1.0-0' }}</span>
            </div>
            <div class="row wrap small" style="gap:6px">
              @for (id of j.outletIds; track id) {
                <a class="chip green" [routerLink]="['/outlet', id]">{{ store.outlet(id)?.emoji }} {{ store.outlet(id)?.name }}</a>
              }
            </div>
            <button class="btn soft sm" (click)="again(j)"><app-icon name="route" [size]="15" /> Plan this route again</button>
          </div>
        }
      </div>

      @if (store.recommendations().again.length) {
        <div class="section-title"><h2>Visit again</h2></div>
        <div class="hscroll">@for (o of store.recommendations().again; track o.id) { <div class="slide"><app-outlet-card [outlet]="o" /></div> }</div>
      }
      <div class="section-title"><h2>Recommended for you</h2></div>
      <p class="small muted" style="margin:-6px 0 10px">Based on your trips and food preference.</p>
      <div class="hscroll">@for (o of store.recommendations().fresh; track o.id) { <div class="slide"><app-outlet-card [outlet]="o" /></div> }</div>
    </div>
  `,
  styles: [`
    .stats { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-top: 18px; }
    .stats .card { display: flex; flex-direction: column; gap: 2px; }
    .stats b { font-family: var(--font-head); font-size: 1.6rem; color: var(--primary-dark); }
    .stats span { color: var(--ink-2); font-size: .85rem; }
    .grid { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); }
    .city { font-family: var(--font-head); font-size: 1.1rem; }
    .slide { width: 270px; }
    @media (min-width: 700px) { .stats { grid-template-columns: repeat(4, 1fr); } }
  `],
})
export class Journeys {
  readonly store = inject(Store);
  private router = inject(Router);
  totalKm() { return this.store.myJourneys().reduce((s, j) => s + j.distanceKm, 0); }
  spend() { return this.store.myJourneys().reduce((s, j) => s + j.spend, 0); }
  again(j: Journey) {
    this.store.setJourney({ from: j.from, to: j.to, departAt: defaultDeparture().toISOString(), travelers: j.travelers });
    this.router.navigate(['/route'], { queryParams: { from: j.from, to: j.to } });
  }
}
