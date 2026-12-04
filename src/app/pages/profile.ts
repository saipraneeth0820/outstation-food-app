import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Store } from '../core/store';
import { Icon } from '../shared/icon';
import { OutletCard } from '../shared/outlet-card';

@Component({
  selector: 'app-profile',
  imports: [FormsModule, RouterLink, Icon, OutletCard],
  template: `
    <div class="page">
      <div class="card row" style="gap:16px">
        <div class="avatar">{{ store.firstName().charAt(0) }}</div>
        <div class="grow"><h2>{{ store.user()?.name }}</h2><p class="muted small">{{ store.user()?.phone }}</p></div>
      </div>

      <section class="card stack" style="margin-top:14px">
        <h3>Preferences</h3>
        <div class="field"><label for="nm">Name</label><input id="nm" class="input" [ngModel]="name()" (ngModelChange)="name.set($event)"></div>
        <div class="field">
          <label>I eat</label>
          <div class="row wrap">
            @for (d of diets; track d.v) { <button class="chip btnlike" [class.on]="diet() === d.v" (click)="diet.set(d.v)">{{ d.label }}</button> }
          </div>
        </div>
        <button class="btn sm" style="align-self:flex-start" (click)="save()">Save changes</button>
      </section>

      <section class="card stack" style="margin-top:14px">
        <h3>Travel alerts</h3>
        <label class="switch">
          <span><b>Notify me when I start travelling</b><br><small class="muted">We'll suggest food stops once you leave your city (needs location access in the mobile app).</small></span>
          <input type="checkbox" [checked]="alerts()" (change)="alerts.set(!alerts())">
          <i></i>
        </label>
        <a routerLink="/notification" class="btn soft sm" style="align-self:flex-start"><app-icon name="bell" [size]="15" /> Preview the alert</a>
      </section>

      <div class="section-title"><h2>Saved outlets</h2></div>
      @if (favourites().length) {
        <div class="hscroll">@for (o of favourites(); track o.id) { <div class="slide"><app-outlet-card [outlet]="o" [compact]="true" /></div> }</div>
      } @else { <p class="muted small">Tap the ♥ on any outlet to save it here.</p> }

      <div class="stack" style="margin-top:24px">
        <a routerLink="/admin" class="btn ghost"><app-icon name="settings" [size]="18" /> Open admin console</a>
        <button class="btn ghost" style="color:var(--danger)" (click)="logout()"><app-icon name="logout" [size]="18" /> Sign out</button>
      </div>
    </div>
  `,
  styles: [`
    .avatar { width: 64px; height: 64px; border-radius: 50%; background: var(--primary); color: #fff; display: grid; place-items: center; font-family: var(--font-head); font-size: 1.8rem; font-weight: 700; }
    .switch { display: flex; align-items: center; justify-content: space-between; gap: 16px; cursor: pointer; position: relative; }
    .switch input { position: absolute; opacity: 0; }
    .switch i { width: 48px; height: 28px; flex: none; background: var(--line); border-radius: 999px; position: relative; transition: background .2s; }
    .switch i::after { content: ''; position: absolute; top: 3px; left: 3px; width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 2px 4px rgba(0,0,0,.25); transition: transform .2s; }
    .switch input:checked + i { background: var(--green); } .switch input:checked + i::after { transform: translateX(20px); }
    .slide { width: 240px; }
  `],
})
export class Profile {
  readonly store = inject(Store);
  private router = inject(Router);
  readonly name = signal(this.store.user()?.name ?? '');
  readonly diet = signal(this.store.user()?.diet ?? 'any');
  readonly alerts = signal(true);
  readonly diets = [
    { v: 'any' as const, label: 'Everything' }, { v: 'veg' as const, label: '🥬 Veg only' }, { v: 'nonveg' as const, label: '🍗 Non-veg' },
  ];
  favourites = () => this.store.favourites().flatMap(id => { const o = this.store.outlet(id); return o ? [o] : []; });

  save() {
    if (!this.name().trim()) return this.store.toast('Name can\'t be empty');
    this.store.login(this.name(), this.store.user()?.phone ?? '', this.diet());
    this.store.toast('Profile updated');
  }
  logout() { this.store.logout(); this.router.navigateByUrl('/welcome'); }
}
