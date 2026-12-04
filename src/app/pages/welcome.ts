import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Store } from '../core/store';
import { Icon } from '../shared/icon';

@Component({
  selector: 'app-welcome',
  imports: [FormsModule, RouterLink, Icon],
  template: `
    <div class="wrap">
      <div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>
      <section class="hero fade-up">
        <div class="brand"><span class="mark">🍽️</span> Outstation<b>Food</b></div>
        <h1>Great food,<br>all along your <em>road trip</em>.</h1>
        <p class="muted lead">Tell us where you're heading. We'll line up the best restaurants, dhabas and chai stops on your route, so you can pre-book a table or your meal before you get there.</p>
        <ul class="points">
          <li><app-icon name="route" [size]="18" /> Outlets mapped on your exact route</li>
          <li><app-icon name="ticket" [size]="18" /> Pre-book tables &amp; takeaway in seconds</li>
          <li><app-icon name="bell" [size]="18" /> Smart nudge when you hit the highway</li>
        </ul>
      </section>

      <form class="card login fade-up" (ngSubmit)="go()" style="animation-delay:.1s">
        <h2>Let's get you on the road</h2>
        <div class="field">
          <label for="n">Your name</label>
          <input id="n" class="input" name="name" [(ngModel)]="name" placeholder="e.g. Sai Praneeth" required autocomplete="name">
        </div>
        <div class="field">
          <label for="p">Mobile number</label>
          <input id="p" class="input" name="phone" [(ngModel)]="phone" placeholder="98765 43210" inputmode="tel" required autocomplete="tel">
        </div>
        <div class="field">
          <label>I eat</label>
          <div class="row wrap">
            @for (d of diets; track d.v) {
              <button type="button" class="chip btnlike" [class.on]="diet() === d.v" (click)="diet.set(d.v)">{{ d.label }}</button>
            }
          </div>
        </div>
        @if (error()) { <p class="err small">{{ error() }}</p> }
        <button class="btn block" type="submit">Continue <app-icon name="arrow-right" [size]="18" /></button>
        <p class="small muted center">Demo prototype · no real OTP or data is sent anywhere.</p>
        <a routerLink="/admin" class="admin small">Outlet / admin console →</a>
      </form>
    </div>
  `,
  styles: [`
    .wrap { position: relative; min-height: 100vh; overflow: hidden; display: grid; gap: 28px; padding: 28px 18px 40px; max-width: 1050px; margin: 0 auto; align-content: center; }
    .blob { position: fixed; z-index: -1; border-radius: 50%; filter: blur(2px); }
    .b1 { width: 420px; height: 320px; background: var(--lavender); opacity: .55; top: -140px; left: -120px; border-radius: 60% 40% 55% 45%; }
    .b2 { width: 560px; height: 560px; background: var(--blush); right: -220px; top: 20%; border-radius: 45% 55% 40% 60%; }
    .b3 { width: 360px; height: 260px; background: var(--sage); bottom: -100px; left: 8%; border-radius: 50% 50% 40% 60%; opacity: .8; }
    .brand { font-family: var(--font-head); font-size: 1.25rem; font-weight: 600; display: flex; align-items: center; gap: 8px; margin-bottom: 22px; }
    .brand b { color: var(--primary); }
    .mark { display: grid; place-items: center; width: 38px; height: 38px; background: #fff; border-radius: 12px; box-shadow: var(--shadow); }
    h1 { font-size: clamp(2.1rem, 6.5vw, 3.4rem); }
    h1 em { color: var(--primary); font-style: italic; }
    .lead { margin: 16px 0 20px; max-width: 520px; font-size: 1.05rem; }
    .points { list-style: none; display: grid; gap: 10px; }
    .points li { display: flex; align-items: center; gap: 10px; font-weight: 500; }
    .points app-icon { color: var(--primary); background: #fff; padding: 7px; border-radius: 10px; box-sizing: content-box; box-shadow: var(--shadow); }
    .login { display: flex; flex-direction: column; gap: 16px; padding: 24px; backdrop-filter: blur(6px); background: rgba(255,255,255,.92); }
    .err { color: var(--danger); }
    .center { text-align: center; }
    .admin { text-align: center; color: var(--ink-3); }
    .admin:hover { color: var(--primary); }
    @media (min-width: 880px) { .wrap { grid-template-columns: 1.1fr .9fr; align-items: center; gap: 56px; } }
  `],
})
export class Welcome {
  private store = inject(Store);
  private router = inject(Router);
  name = this.store.user()?.name ?? '';
  phone = this.store.user()?.phone ?? '';
  readonly diet = signal<'veg' | 'nonveg' | 'any'>(this.store.user()?.diet ?? 'any');
  readonly error = signal('');
  readonly diets = [
    { v: 'any' as const, label: 'Everything' },
    { v: 'veg' as const, label: '🥬 Veg only' },
    { v: 'nonveg' as const, label: '🍗 Non-veg' },
  ];

  go() {
    if (!this.name.trim()) return this.error.set('Please enter your name');
    if (this.phone.replace(/\D/g, '').length < 10) return this.error.set('Enter a valid 10-digit mobile number');
    this.store.login(this.name, this.phone, this.diet());
    this.router.navigateByUrl('/home');
  }
}
