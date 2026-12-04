import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Icon } from '../shared/icon';

@Component({
  selector: 'app-admin-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon],
  template: `
    <aside>
      <a routerLink="/admin" class="logo"><span class="mark">🍽️</span><span>Outstation<b>Food</b><small>Admin</small></span></a>
      <nav>
        @for (n of nav; track n.path) {
          <a [routerLink]="n.path" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: n.exact }">
            <app-icon [name]="n.icon" [size]="19" /> <span>{{ n.label }}</span>
          </a>
        }
      </nav>
      <a routerLink="/home" class="back"><app-icon name="arrow-left" [size]="16" /> <span>Traveller app</span></a>
    </aside>
    <main><router-outlet /></main>
  `,
  styles: [`
    :host { display: block; min-height: 100vh; }
    aside { display: flex; flex-direction: column; gap: 6px; background: #fff; border-bottom: 1px solid var(--line); padding: 10px 12px; position: sticky; top: 0; z-index: 400; }
    .logo { display: flex; align-items: center; gap: 8px; font-family: var(--font-head); font-size: 1.15rem; font-weight: 600; padding: 4px 6px; }
    .logo b { color: var(--primary); }
    .logo small { display: block; font-family: var(--font-body); font-size: .65rem; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); margin-top: -3px; }
    .mark { display: grid; place-items: center; width: 34px; height: 34px; background: var(--primary-soft); border-radius: 10px; }
    nav { display: flex; gap: 4px; overflow-x: auto; scrollbar-width: none; }
    nav a { display: flex; align-items: center; gap: 8px; padding: 9px 14px; border-radius: 12px; color: var(--ink-2); font-weight: 500; white-space: nowrap; }
    nav a:hover { background: var(--sand); }
    nav a.active { background: var(--primary-soft); color: var(--primary-dark); font-weight: 600; }
    .back { display: none; align-items: center; gap: 8px; color: var(--ink-3); padding: 10px 14px; margin-top: auto; }
    main { padding: 18px 14px 40px; max-width: 1200px; margin: 0 auto; }
    @media (min-width: 900px) {
      :host { display: grid; grid-template-columns: 250px 1fr; }
      aside { position: sticky; top: 0; height: 100vh; border-right: 1px solid var(--line); border-bottom: 0; padding: 20px 14px; }
      nav { flex-direction: column; }
      .back { display: flex; }
      main { padding: 32px 36px; width: 100%; }
    }
  `],
})
export class AdminShell {
  readonly nav = [
    { path: '/admin', label: 'Dashboard', icon: 'chart', exact: true },
    { path: '/admin/outlets', label: 'Outlets', icon: 'store', exact: false },
    { path: '/admin/partnerships', label: 'Partnerships', icon: 'handshake', exact: false },
    { path: '/admin/offers', label: 'Offers', icon: 'gift', exact: false },
    { path: '/admin/customers', label: 'Customers', icon: 'users', exact: false },
  ];
}
