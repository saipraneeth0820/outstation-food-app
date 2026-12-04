import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Outlet } from '../core/models';
import { Store } from '../core/store';
import { DIET_LABEL, DietDot } from './ui';
import { Icon } from './icon';

@Component({
  selector: 'app-outlet-card',
  imports: [RouterLink, CurrencyPipe, DatePipe, Icon, DietDot],
  template: `
    <a class="oc" [class.compact]="compact()" [routerLink]="['/outlet', outlet().id]">
      <div class="thumb" [style.background]="'linear-gradient(135deg,' + outlet().colors[0] + ',' + outlet().colors[1] + ')'">
        <span class="emoji">{{ outlet().emoji }}</span>
        @if (outlet().promoted) { <span class="promo">Featured</span> }
        <button class="fav" type="button" (click)="fav($event)" [class.on]="isFav()" aria-label="Save outlet">
          <app-icon name="heart" [size]="16" [fill]="isFav() ? 'currentColor' : 'none'" />
        </button>
      </div>
      <div class="body">
        <div class="row between">
          <h3 class="name">{{ outlet().name }}</h3>
          <span class="rate"><app-icon name="star" [size]="13" fill="currentColor" /> {{ outlet().rating.toFixed(1) }}</span>
        </div>
        <div class="row small muted" style="gap:6px">
          <app-diet-dot [diet]="outlet().diet" /> {{ dietLabel() }} · {{ outlet().town }}
        </div>
        @if (!compact()) { <p class="tag small muted">{{ outlet().tagline }}</p> }
        <div class="row wrap meta small">
          <span class="chip">{{ outlet().priceForTwo | currency:'INR':'symbol':'1.0-0' }} for two</span>
          @if (eta()) { <span class="chip lav"><app-icon name="clock" [size]="12" /> {{ eta() | date:'h:mm a' }}</span> }
          @if (km() !== null) { <span class="chip green">{{ km()!.toFixed(0) }} km {{ kmLabel() }}</span> }
        </div>
      </div>
    </a>`,
  styles: [`
    .oc { display: flex; flex-direction: column; background: #fff; border: 1px solid var(--line); border-radius: var(--radius); overflow: hidden; box-shadow: var(--shadow); transition: transform .15s, box-shadow .15s; height: 100%; }
    .oc:hover { transform: translateY(-3px); box-shadow: var(--shadow-lg); }
    .thumb { position: relative; height: 112px; display: grid; place-items: center; }
    .compact .thumb { height: 88px; }
    .emoji { font-size: 44px; filter: drop-shadow(0 4px 8px rgba(0,0,0,.2)); }
    .promo { position: absolute; left: 10px; top: 10px; background: var(--gold); color: #3a2900; font-size: .7rem; font-weight: 700; padding: 3px 9px; border-radius: 999px; text-transform: uppercase; letter-spacing: .04em; }
    .fav { position: absolute; right: 10px; top: 10px; width: 32px; height: 32px; border-radius: 50%; background: rgba(255,255,255,.9); display: grid; place-items: center; color: var(--ink-2); }
    .fav.on { color: var(--danger); }
    .body { padding: 12px 14px 14px; display: flex; flex-direction: column; gap: 6px; flex: 1; }
    .name { font-size: 1.02rem; }
    .rate { display: inline-flex; align-items: center; gap: 3px; background: var(--green); color: #fff; font-weight: 700; font-size: .78rem; padding: 3px 8px; border-radius: 8px; flex: none; }
    .tag { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .meta { gap: 6px; margin-top: auto; padding-top: 4px; }
  `],
})
export class OutletCard {
  private store = inject(Store);
  readonly outlet = input.required<Outlet>();
  readonly eta = input<string | null>(null);
  readonly km = input<number | null>(null);
  readonly kmLabel = input('from start');
  readonly compact = input(false);
  readonly dietLabel = computed(() => DIET_LABEL[this.outlet().diet]);
  readonly isFav = computed(() => this.store.favourites().includes(this.outlet().id));
  fav(e: Event) {
    e.preventDefault(); e.stopPropagation();
    this.store.toggleFav(this.outlet().id);
    this.store.toast(this.isFav() ? 'Saved to favourites' : 'Removed from favourites');
  }
}

