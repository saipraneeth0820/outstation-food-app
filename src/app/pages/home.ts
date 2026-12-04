import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Store } from '../core/store';
import { LocationService } from '../core/location';
import { Icon } from '../shared/icon';
import { OutletCard } from '../shared/outlet-card';

@Component({
  selector: 'app-home',
  imports: [RouterLink, Icon, OutletCard],
  template: `
    <div class="page wide">
      <section class="hero fade-up">
        <div>
          <p class="hello">{{ greeting() }}, {{ store.firstName() }} 👋</p>
          <h1>Where are we eating<br>on the way today?</h1>
          <div class="row wrap" style="margin-top:18px">
            <a routerLink="/plan" class="btn"><app-icon name="route" [size]="18" /> Plan a trip</a>
            <a routerLink="/nearby" class="btn ghost"><app-icon name="navigation" [size]="18" /> Food near me</a>
          </div>
          <p class="small" style="margin-top:12px">
            @if (loc.status() === 'tracking') { <span class="chip green">📍 Location on</span> }
            @else if (loc.status() === 'asking') { <span class="chip lav">📍 Waiting for permission…</span> }
            @else { <button class="chip btnlike" (click)="loc.consent() === 'granted' ? loc.retry() : loc.accept()">📍 Location off – enable</button> }
          </p>
        </div>
        <div class="hero-art" aria-hidden="true">🚗💨<span>🍛</span><span>☕</span><span>🥞</span></div>
      </section>

      @if (!store.notificationSeen()) {
        <a routerLink="/notification" class="alert card fade-up" style="animation-delay:.05s">
          <span class="bell"><app-icon name="bell" [size]="22" /></span>
          <div class="grow">
            <b>Preview: travel alert</b>
            <p class="small muted">See the notification travellers get when they leave their city.</p>
          </div>
          <app-icon name="chevron" [size]="20" />
        </a>
      }

      @if (store.searches().length) {
        <div class="section-title"><h2>Recent routes</h2></div>
        <div class="hscroll">
          @for (s of store.searches(); track s.from + s.to) {
            <button class="route-chip card flat" (click)="openRoute(s.from, s.to)">
              <span>{{ s.from }}</span><app-icon name="arrow-right" [size]="16" /><span>{{ s.to }}</span>
            </button>
          }
        </div>
      }

      <div class="section-title"><h2>Featured on the highway</h2><a routerLink="/plan">Find on my route</a></div>
      <div class="hscroll">
        @for (o of store.promoted(); track o.id) {
          <div class="slide"><app-outlet-card [outlet]="o" /></div>
        }
      </div>

      <div class="section-title"><h2>Offers for you</h2></div>
      <div class="offers">
        @for (f of store.offers().slice(0, 4); track f.id) {
          <div class="offer">
            <div class="pct">{{ f.discountPct }}<small>%</small><span>OFF</span></div>
            <div class="grow">
              <b>{{ f.title }}</b>
              <p class="small muted">{{ f.desc }}</p>
              <span class="code">{{ f.code }}</span>
            </div>
          </div>
        }
      </div>

      <div class="section-title"><h2>Hungry by the hour</h2></div>
      <div class="slots">
        @for (s of slots; track s.k) {
          <a routerLink="/plan" class="slot" [style.background]="s.bg">
            <span class="e">{{ s.e }}</span><b>{{ s.k }}</b><small>{{ s.t }}</small>
          </a>
        }
      </div>
    </div>
  `,
  styles: [`
    .hero { display: grid; grid-template-columns: 1fr; gap: 10px; background: linear-gradient(135deg, var(--blush), var(--sand)); border-radius: 28px; padding: 28px 24px; position: relative; overflow: hidden; }
    .hello { color: var(--primary-dark); font-weight: 600; margin-bottom: 6px; }
    .hero-art { position: absolute; right: 18px; bottom: 6px; font-size: 54px; opacity: .9; display: none; }
    .hero-art span { font-size: 38px; margin-left: 10px; }
    .alert { display: flex; align-items: center; gap: 14px; margin-top: 16px; background: var(--primary-soft); border-color: #f6c9bb; }
    .bell { width: 44px; height: 44px; display: grid; place-items: center; background: var(--primary); color: #fff; border-radius: 14px; flex: none; }
    .route-chip { display: inline-flex; align-items: center; gap: 10px; padding: 12px 18px; font-weight: 600; border-radius: 999px; }
    .route-chip:hover { background: var(--sand); }
    .slide { width: 270px; }
    .offers { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); }
    .offer { display: flex; gap: 14px; align-items: center; background: #fff; border: 1.5px dashed #e8c9b8; border-radius: var(--radius); padding: 14px; }
    .pct { width: 72px; height: 72px; flex: none; border-radius: 16px; background: var(--primary); color: #fff; display: grid; place-content: center; text-align: center; font-family: var(--font-head); font-weight: 700; font-size: 1.7rem; line-height: 1; }
    .pct small { font-size: .9rem; } .pct span { font-family: var(--font-body); font-size: .65rem; letter-spacing: .1em; margin-top: 3px; }
    .code { display: inline-block; margin-top: 6px; font-weight: 700; font-size: .78rem; letter-spacing: .1em; padding: 3px 10px; background: var(--sand); border-radius: 6px; }
    .slots { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
    .slot { display: flex; flex-direction: column; gap: 2px; padding: 18px; border-radius: var(--radius); transition: transform .15s; }
    .slot:hover { transform: translateY(-3px); }
    .slot .e { font-size: 30px; } .slot small { color: var(--ink-2); }
    @media (min-width: 700px) { .slots { grid-template-columns: repeat(4, 1fr); } .hero-art { display: block; } .hero { padding: 40px; } }
  `],
})
export class Home {
  readonly store = inject(Store);
  readonly loc = inject(LocationService);
  private router = inject(Router);
  readonly greeting = computed(() => {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  });
  readonly slots = [
    { k: 'Breakfast', e: '🥞', t: '6 – 11 AM', bg: '#fbe6c8' },
    { k: 'Lunch', e: '🍛', t: '11 AM – 4 PM', bg: '#f7d9d2' },
    { k: 'Snacks', e: '☕', t: '4 – 7 PM', bg: '#d6ddd9' },
    { k: 'Dinner', e: '🌙', t: '7 PM onwards', bg: '#dcdeea' },
  ];
  openRoute(from: string, to: string) {
    this.router.navigate(['/route'], { queryParams: { from, to } });
  }
}
