import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Store } from '../core/store';
import { Icon } from '../shared/icon';

@Component({
  selector: 'app-notification',
  imports: [RouterLink, Icon],
  template: `
    <div class="page">
      <h1>Travel alert preview</h1>
      <p class="muted" style="margin-top:6px">This is what a traveller sees on their phone when we detect they've left their city.</p>

      <div class="phone fade-up">
        <div class="notch"></div>
        <div class="time">{{ time }}</div>
        <div class="notif">
          <div class="nh"><span class="app">🍽️</span><b>Outstation Food</b><small>now</small></div>
          <p class="msg">Hey {{ store.firstName() }}, looks like you're travelling. Tap here for <b>yummy and delicious food</b> on your way.</p>
          <div class="actions">
            <button (click)="open('dine-in')"><app-icon name="utensils" [size]="16" /> Book Table</button>
            <button class="g" (click)="open('takeaway')"><app-icon name="bag" [size]="16" /> Book Food</button>
          </div>
        </div>
      </div>

      <div class="card flat stack" style="margin-top:22px">
        <h3>How this will work in the real app</h3>
        <ol class="steps small">
          <li>The mobile app notices you've moved away from your home city along a highway.</li>
          <li>It sends this push notification (works even when the app is closed).</li>
          <li>Tapping it opens the outlets ahead of you, with table &amp; food booking.</li>
        </ol>
        <p class="small muted">⚠️ Background location needs the native mobile app (a web page can't track you when closed). We'll add this after the API is ready.</p>
      </div>
      <a routerLink="/nearby" class="btn block" style="margin-top:16px">Open food near me <app-icon name="arrow-right" [size]="18" /></a>
    </div>
  `,
  styles: [`
    .phone { width: 300px; margin: 26px auto 0; padding: 14px 14px 26px; border-radius: 40px; background: linear-gradient(180deg, #2f3440, #151821); border: 6px solid #0c0e14; box-shadow: var(--shadow-lg); position: relative; min-height: 340px; }
    .notch { width: 90px; height: 22px; background: #0c0e14; border-radius: 0 0 16px 16px; margin: -14px auto 0; }
    .time { color: #fff; text-align: center; font-size: 3.2rem; font-weight: 300; margin: 22px 0 18px; letter-spacing: -2px; }
    .notif { background: rgba(255,255,255,.94); border-radius: 20px; padding: 14px; animation: pop .5s .2s ease both; }
    .nh { display: flex; align-items: center; gap: 8px; font-size: .78rem; } .nh small { margin-left: auto; color: var(--ink-3); }
    .app { width: 22px; height: 22px; background: var(--primary-soft); border-radius: 6px; display: grid; place-items: center; font-size: 13px; }
    .msg { margin: 10px 0 12px; font-size: .92rem; }
    .actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .actions button { display: flex; gap: 6px; align-items: center; justify-content: center; padding: 10px; border-radius: 12px; background: var(--primary-soft); color: var(--primary-dark); font-weight: 700; font-size: .85rem; }
    .actions button.g { background: var(--green-soft); color: #0f6a47; }
    .steps { padding-left: 18px; display: grid; gap: 6px; }
  `],
})
export class NotificationPage {
  readonly store = inject(Store);
  private router = inject(Router);
  readonly time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  open(type: 'dine-in' | 'takeaway') {
    this.store.notificationSeen.set(true);
    this.store.toast(type === 'dine-in' ? 'Showing places to book a table' : 'Showing places to order food');
    this.router.navigateByUrl('/nearby');
  }
}
