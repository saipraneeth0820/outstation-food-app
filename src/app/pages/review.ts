import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Store } from '../core/store';
import { Stars } from '../shared/ui';

@Component({
  selector: 'app-review',
  imports: [FormsModule, RouterLink, Stars],
  template: `
    @if (outlet(); as o) {
      <div class="page">
        <div class="card stack fade-up">
          <div class="head" [style.background]="'linear-gradient(135deg,' + o.colors[0] + ',' + o.colors[1] + ')'"><span>{{ o.emoji }}</span></div>
          <h1>How was {{ o.name }}?</h1>
          <p class="muted">Your review helps fellow travellers pick the right stop.</p>

          <div class="rate"><span>Food</span><app-stars [value]="food()" [size]="34" [interactive]="true" (changed)="food.set($event)" /></div>
          <div class="rate"><span>Service</span><app-stars [value]="service()" [size]="34" [interactive]="true" (changed)="service.set($event)" /></div>
          <div class="row wrap" style="gap:8px">
            @for (t of tags; track t) { <button class="chip btnlike" [class.on]="text().includes(t)" (click)="toggle(t)">{{ t }}</button> }
          </div>
          <textarea class="input" rows="4" placeholder="Tell us more (optional)…" [ngModel]="text()" (ngModelChange)="text.set($event)"></textarea>
          @if (error()) { <p class="small" style="color:var(--danger)">{{ error() }}</p> }
          <button class="btn block" (click)="submit()">Submit review</button>
          <a routerLink="/bookings" class="small muted" style="text-align:center">Maybe later</a>
        </div>
      </div>
    }
  `,
  styles: [`
    .head { height: 90px; border-radius: 14px; display: grid; place-items: center; font-size: 46px; }
    .rate { display: flex; align-items: center; justify-content: space-between; }
    .rate > span { font-weight: 600; }
  `],
})
export class ReviewPage {
  private store = inject(Store);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private params = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });
  readonly booking = computed(() => this.store.booking(this.params().get('id')));
  readonly outlet = computed(() => this.store.outlet(this.booking()?.outletId));
  readonly food = signal(0);
  readonly service = signal(0);
  readonly text = signal('');
  readonly error = signal('');
  readonly tags = ['Tasty food', 'Quick service', 'Clean washrooms', 'Good parking', 'Value for money', 'Great for families'];

  toggle(t: string) {
    this.text.update(v => (v.includes(t) ? v.replace(t + '. ', '').replace(t, '') : `${v}${t}. `));
  }
  submit() {
    if (!this.food() || !this.service()) return this.error.set('Please rate both food and service.');
    const b = this.booking(); if (!b) return;
    this.store.addReview(b.id, { food: this.food(), service: this.service(), text: this.text().trim() || 'Great stop!' });
    this.store.toast('Thanks! Your review is live ⭐');
    this.router.navigate(['/outlet', b.outletId]);
  }
}
