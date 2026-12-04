import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Store } from '../core/store';
import { RouteService } from '../core/route.service';
import { Icon } from '../shared/icon';
import { MapView } from '../shared/map';

export function toLocalInput(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
export function defaultDeparture(): Date {
  const d = new Date();
  d.setHours(6, 30, 0, 0);
  if (d.getTime() < Date.now()) { d.setTime(Date.now() + 30 * 60_000); d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5, 0, 0); }
  return d;
}

@Component({
  selector: 'app-plan',
  imports: [FormsModule, Icon, MapView],
  template: `
    <div class="page">
      <h1>Plan your journey</h1>
      <p class="muted" style="margin-top:6px">Tell us where you're going. We'll find every food stop on the way.</p>

      <form class="card form fade-up" (ngSubmit)="retrieve()">
        <div class="ft">
          <div class="field">
            <label for="from">From</label>
            <div class="sel"><app-icon name="pin" [size]="18" />
              <select id="from" class="input" name="from" [ngModel]="from()" (ngModelChange)="setFrom($event)">
                <option value="" disabled>Choose start city</option>
                @for (c of svc.cities; track c.name) { <option [value]="c.name">{{ c.name }}</option> }
              </select>
            </div>
          </div>
          <button type="button" class="swap" (click)="swap()" title="Swap" [disabled]="!from() || !to()"><app-icon name="swap" [size]="18" /></button>
          <div class="field">
            <label for="to">To</label>
            <div class="sel"><app-icon name="navigation" [size]="18" />
              <select id="to" class="input" name="to" [ngModel]="to()" (ngModelChange)="to.set($event)">
                <option value="" disabled>Choose destination</option>
                @for (c of destinations(); track c) { <option [value]="c">{{ c }}</option> }
              </select>
            </div>
          </div>
        </div>

        <div class="two">
          <div class="field">
            <label for="dep">Leaving at</label>
            <input id="dep" type="datetime-local" class="input" name="dep" [ngModel]="depart()" (ngModelChange)="depart.set($event)">
          </div>
          <div class="field">
            <label>Travellers</label>
            <div class="stepper">
              <button type="button" (click)="travelers.set(Math.max(1, travelers() - 1))"><app-icon name="minus" [size]="16" /></button>
              <b>{{ travelers() }}</b>
              <button type="button" (click)="travelers.set(Math.min(20, travelers() + 1))"><app-icon name="plus" [size]="16" /></button>
            </div>
          </div>
        </div>

        @if (preview(); as p) {
          <div class="preview">
            <div class="map"><app-map [route]="p.points" /></div>
            <div class="row wrap" style="gap:8px">
              <span class="chip lav"><app-icon name="route" [size]="13" /> {{ p.distanceKm.toFixed(0) }} km</span>
              <span class="chip lav"><app-icon name="clock" [size]="13" /> ~{{ hours(p.durationMin) }} drive</span>
              <span class="chip green">{{ stopCount() }} food stops on the way</span>
            </div>
          </div>
        } @else if (from() && to() && from() !== to()) {
          <p class="warn small">We don't have outlets on this route yet. Try Hyderabad ⇄ Chennai, Bengaluru, Vijayawada or Kurnool.</p>
        }
        @if (error()) { <p class="warn small">{{ error() }}</p> }

        <button class="btn block" type="submit"><app-icon name="search" [size]="18" /> Retrieve food outlets</button>
      </form>

      <p class="small muted hint">💡 Prototype covers two highway corridors: Hyderabad–Chennai (via Vijayawada &amp; Nellore) and Hyderabad–Bengaluru (via Kurnool &amp; Anantapur).</p>
    </div>
  `,
  styles: [`
    .form { display: flex; flex-direction: column; gap: 18px; margin-top: 20px; padding: 20px; }
    .ft { display: grid; gap: 12px; align-items: end; grid-template-columns: 1fr; position: relative; }
    .sel { position: relative; } .sel app-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: var(--primary); z-index: 1; pointer-events: none; }
    .sel .input { padding-left: 42px; appearance: none; }
    .swap { width: 40px; height: 40px; border-radius: 50%; background: var(--sand); display: grid; place-items: center; justify-self: center; margin: -4px 0; }
    .two { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .stepper { display: flex; align-items: center; justify-content: space-between; border: 1.5px solid var(--line); border-radius: var(--radius-sm); padding: 5px; }
    .stepper button { width: 36px; height: 36px; border-radius: 10px; background: var(--sand); display: grid; place-items: center; }
    .preview { display: flex; flex-direction: column; gap: 10px; }
    .map { height: 210px; border-radius: var(--radius-sm); overflow: hidden; border: 1px solid var(--line); }
    .warn { color: var(--primary-dark); background: var(--primary-soft); padding: 10px 14px; border-radius: 10px; }
    .hint { margin-top: 14px; }
    @media (min-width: 700px) { .ft { grid-template-columns: 1fr 44px 1fr; } .swap { margin: 0 0 4px; } }
  `],
})
export class Plan {
  private store = inject(Store);
  private router = inject(Router);
  readonly svc = inject(RouteService);
  readonly Math = Math;

  readonly from = signal(this.store.journey()?.from ?? 'Hyderabad');
  readonly to = signal(this.store.journey()?.to ?? 'Chennai');
  readonly depart = signal(toLocalInput(this.store.journey() ? new Date(this.store.journey()!.departAt) : defaultDeparture()));
  readonly travelers = signal(this.store.journey()?.travelers ?? 4);
  readonly error = signal('');

  readonly destinations = computed(() => (this.from() ? this.svc.reachableFrom(this.from()) : this.svc.cities.map(c => c.name)));

  readonly preview = computed(() => {
    if (!this.svc.isSupported(this.from(), this.to())) return null;
    return this.svc.plan(this.from(), this.to(), new Date(this.depart() || Date.now()), this.store.outlets());
  });
  readonly stopCount = computed(() => this.preview()?.stops.length ?? 0);

  hours(min: number) { return `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}m`; }

  setFrom(v: string) {
    this.from.set(v);
    if (!this.svc.isSupported(v, this.to())) this.to.set('');
  }
  swap() {
    const f = this.from(); this.from.set(this.to()); this.to.set(f);
  }
  retrieve() {
    this.error.set('');
    if (!this.from() || !this.to()) return this.error.set('Please choose both From and To locations.');
    if (this.from() === this.to()) return this.error.set('From and To can\'t be the same.');
    if (!this.svc.isSupported(this.from(), this.to())) return this.error.set('No outlets on this route yet.');
    const departAt = new Date(this.depart() || Date.now()).toISOString();
    this.store.setJourney({ from: this.from(), to: this.to(), departAt, travelers: this.travelers() });
    this.router.navigate(['/route'], { queryParams: { from: this.from(), to: this.to() } });
  }
}
