import { Component, computed, inject, input, output } from '@angular/core';
import { Store } from '../core/store';
import { Icon } from './icon';

@Component({
  selector: 'app-stars',
  imports: [Icon],
  template: `
    <span class="stars" [style.--s]="size() + 'px'">
      @for (i of [1,2,3,4,5]; track i) {
        <button type="button" class="s" [class.on]="i <= filled()" [class.half]="i - 0.5 === filled()" [disabled]="!interactive()" (click)="pick(i)">
          <app-icon name="star" [size]="size()" [stroke]="1.6" [fill]="i <= filled() ? '#f2a900' : 'none'" />
        </button>
      }
    </span>`,
  styles: [`
    .stars { display: inline-flex; gap: 2px; }
    .s { color: #d9d3c7; line-height: 0; padding: 0; }
    .s.on { color: var(--gold); }
    .s:disabled { cursor: default; }
  `],
})
export class Stars {
  readonly value = input(0);
  readonly size = input(16);
  readonly interactive = input(false);
  readonly changed = output<number>();
  readonly filled = computed(() => Math.round(this.value()));
  pick(n: number) { if (this.interactive()) this.changed.emit(n); }
}

@Component({
  selector: 'app-toasts',
  template: `<div class="toast-host">@for (t of store.toasts(); track t.id) { <div class="toast">{{ t.text }}</div> }</div>`,
})
export class Toasts { readonly store = inject(Store); }

@Component({
  selector: 'app-diet-dot',
  template: `@if (diet() === 'veg') { <span class="veg-dot" title="Pure veg"></span> }
    @else if (diet() === 'nonveg') { <span class="nonveg-dot" title="Non-veg"></span> }
    @else if (diet() === 'both') { <span class="row" style="gap:3px"><span class="veg-dot"></span><span class="nonveg-dot"></span></span> }`,
})
export class DietDot { readonly diet = input<string>('veg'); }

export const DIET_LABEL: Record<string, string> = {
  veg: 'Pure Veg', nonveg: 'Non-Veg', both: 'Veg / Non-Veg', snacks: 'Tea · Coffee · Snacks',
};
