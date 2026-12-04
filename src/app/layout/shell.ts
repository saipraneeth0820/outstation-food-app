import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Store } from '../core/store';
import { LocationService } from '../core/location';
import { Icon } from '../shared/icon';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon],
  template: `
    <header class="top">
      <div class="bar">
        <a routerLink="/home" class="logo"><span class="mark">🍽️</span><span>Outstation<b>Food</b></span></a>
        <nav class="desk">
          @for (t of tabs; track t.path) {
            <a [routerLink]="t.path" routerLinkActive="active">{{ t.label }}</a>
          }
        </nav>
        <div class="row" style="gap:8px">
          @if (store.cartCount() > 0) {
            <a class="cart" [routerLink]="['/book', store.cart()!.outletId]">
              <app-icon name="bag" [size]="18" /> <span>{{ store.cartCount() }}</span>
            </a>
          }
          <a routerLink="/notification" class="iconbtn" title="Travel alert preview"><app-icon name="bell" [size]="19" /></a>
          <a routerLink="/profile" class="avatar">{{ store.firstName().charAt(0) }}</a>
        </div>
      </div>
    </header>

    <main><router-outlet /></main>

    @if (loc.consent() === null) {
      <div class="scrim">
        <div class="sheet card fade-up" role="dialog" aria-labelledby="loc-title">
          <div class="pinbig">📍</div>
          <h2 id="loc-title">Find food on your way</h2>
          <p class="muted">Allow location so we can show outlets around you and along your road trip, and alert you when a meal stop is coming up.</p>
          <ul class="small muted">
            <li>Used only while you're signed in to the app</li>
            <li>Not stored or shared in this prototype</li>
            <li>You can turn it off in your browser any time</li>
          </ul>
          <button class="btn block" (click)="loc.accept()"><app-icon name="navigation" [size]="17" /> Enable location</button>
          <button class="btn ghost block" (click)="loc.skip()">Not now</button>
        </div>
      </div>
    }

    <nav class="tabs">
      @for (t of tabs; track t.path) {
        <a [routerLink]="t.path" routerLinkActive="active">
          <app-icon [name]="t.icon" [size]="22" />
          <span>{{ t.label }}</span>
        </a>
      }
    </nav>
  `,
  styles: [`
    :host { display: block; min-height: 100vh; padding-bottom: 76px; }
    .top { position: sticky; top: 0; z-index: 500; background: rgba(255,251,245,.88); backdrop-filter: blur(14px); border-bottom: 1px solid var(--line); }
    .bar { max-width: 1100px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; padding: 10px 16px; gap: 16px; }
    .logo { display: flex; align-items: center; gap: 8px; font-family: var(--font-head); font-size: 1.2rem; font-weight: 600; }
    .logo b { color: var(--primary); font-weight: 700; }
    .mark { display: grid; place-items: center; width: 34px; height: 34px; background: var(--primary-soft); border-radius: 10px; font-size: 18px; }
    .desk { display: none; gap: 4px; }
    .desk a { padding: 8px 14px; border-radius: 999px; font-weight: 500; color: var(--ink-2); }
    .desk a:hover { background: var(--sand); }
    .desk a.active { background: var(--ink); color: #fff; }
    .iconbtn, .avatar, .cart { display: grid; place-items: center; height: 38px; border-radius: 50%; }
    .iconbtn { width: 38px; background: var(--sand); }
    .avatar { width: 38px; background: var(--primary); color: #fff; font-weight: 700; }
    .cart { width: auto; padding: 0 14px; background: var(--green); color: #fff; border-radius: 999px; display: flex; gap: 6px; font-weight: 700; align-items: center; }
    .tabs { position: fixed; left: 0; right: 0; bottom: 0; z-index: 500; display: flex; justify-content: space-around; background: #fff; border-top: 1px solid var(--line); padding: 6px 4px calc(6px + env(safe-area-inset-bottom)); box-shadow: 0 -6px 24px rgba(60,40,20,.06); }
    .tabs a { display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: .7rem; font-weight: 600; color: var(--ink-3); padding: 4px 10px; border-radius: 12px; min-width: 58px; }
    .tabs a.active { color: var(--primary); }
    .scrim { position: fixed; inset: 0; z-index: 2500; background: rgba(42,42,46,.45); display: flex; align-items: flex-end; justify-content: center; padding: 16px; }
    .sheet { max-width: 420px; width: 100%; display: flex; flex-direction: column; gap: 12px; text-align: center; padding: 24px 22px; }
    .sheet ul { text-align: left; padding-left: 18px; display: flex; flex-direction: column; gap: 4px; }
    .pinbig { font-size: 44px; line-height: 1; }
    @media (min-width: 600px) { .scrim { align-items: center; } }
    @media (min-width: 900px) {
      .desk { display: flex; }
      .tabs { display: none; }
      :host { padding-bottom: 0; }
    }
  `],
})
export class Shell implements OnInit, OnDestroy {
  readonly store = inject(Store);
  readonly loc = inject(LocationService);
  // The shell only renders for signed-in users: resume tracking at login, stop at logout.
  ngOnInit() { this.loc.resume(); }
  ngOnDestroy() { this.loc.stop(); }
  readonly router = inject(Router);
  readonly tabs = [
    { path: '/home', label: 'Home', icon: 'home' },
    { path: '/plan', label: 'Plan trip', icon: 'route' },
    { path: '/bookings', label: 'Bookings', icon: 'ticket' },
    { path: '/journeys', label: 'Trips', icon: 'history' },
    { path: '/profile', label: 'Profile', icon: 'user' },
  ];
}
