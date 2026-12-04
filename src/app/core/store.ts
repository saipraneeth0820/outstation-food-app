import { Injectable, computed, effect, signal } from '@angular/core';
import {
  ActiveJourney, Booking, BookingType, CartLine, Customer, Journey, Offer, Outlet, Partnership, Review, User,
} from './models';
import { CUSTOMERS, JOURNEYS, OFFERS, OUTLETS, PARTNERSHIPS } from './mock-data';

const KEY = 'outstation.v1';
const DEMO_CUSTOMER_ID = 'c1';

interface Persisted {
  user: User | null;
  journey: ActiveJourney | null;
  bookings: Booking[];
  favourites: string[];
  searches: ActiveJourney[];
  cart: { outletId: string; lines: CartLine[] } | null;
  notificationSeen: boolean;
}

function load(): Partial<Persisted> {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}'); } catch { return {}; }
}

/**
 * Single in-memory "backend" for the prototype.
 * In Phase 2 each of these signals becomes an HTTP call to the .NET API.
 */
@Injectable({ providedIn: 'root' })
export class Store {
  private saved = load();

  // ---- session / traveller state (persisted in the browser)
  readonly user = signal<User | null>(this.saved.user ?? null);
  readonly journey = signal<ActiveJourney | null>(this.saved.journey ?? null);
  readonly bookings = signal<Booking[]>(this.saved.bookings ?? []);
  readonly favourites = signal<string[]>(this.saved.favourites ?? []);
  readonly searches = signal<ActiveJourney[]>(this.saved.searches ?? []);
  readonly cart = signal<{ outletId: string; lines: CartLine[] } | null>(this.saved.cart ?? null);
  readonly notificationSeen = signal<boolean>(this.saved.notificationSeen ?? false);

  // ---- "database" (reset on reload, like a fresh demo)
  readonly outlets = signal<Outlet[]>(OUTLETS);
  readonly offers = signal<Offer[]>(OFFERS);
  readonly partnerships = signal<Partnership[]>(PARTNERSHIPS);
  readonly customers = signal<Customer[]>(CUSTOMERS);
  readonly journeys = signal<Journey[]>(JOURNEYS);

  readonly toasts = signal<{ id: number; text: string }[]>([]);
  private toastId = 0;

  constructor() {
    effect(() => {
      const data: Persisted = {
        user: this.user(), journey: this.journey(), bookings: this.bookings(), favourites: this.favourites(),
        searches: this.searches(), cart: this.cart(), notificationSeen: this.notificationSeen(),
      };
      try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage unavailable */ }
    });
  }

  // ---------------------------------------------------------- helpers
  readonly promoted = computed(() => {
    const active = new Set(this.partnerships().filter(p => p.status === 'active' && p.promotedSlot).map(p => p.outletId));
    return this.outlets().filter(o => o.active && o.promoted && active.has(o.id));
  });

  outlet(id: string | null | undefined): Outlet | undefined { return this.outlets().find(o => o.id === id); }
  partnershipOf(outletId: string) { return this.partnerships().find(p => p.outletId === outletId); }
  offersFor(outletId: string): Offer[] { return this.offers().filter(o => o.outletId === null || o.outletId === outletId); }
  firstName = computed(() => (this.user()?.name ?? 'Traveller').split(' ')[0]);

  toast(text: string) {
    const id = ++this.toastId;
    this.toasts.update(t => [...t, { id, text }]);
    setTimeout(() => this.toasts.update(t => t.filter(x => x.id !== id)), 2600);
  }

  // ---------------------------------------------------------- auth (mock)
  login(name: string, phone: string, diet: User['diet'] = 'any') {
    this.user.set({ name: name.trim(), phone: phone.trim(), diet });
  }
  logout() {
    this.user.set(null); this.cart.set(null); this.journey.set(null);
  }

  // ---------------------------------------------------------- journey
  setJourney(j: ActiveJourney) {
    this.journey.set(j);
    this.searches.update(list => [j, ...list.filter(x => !(x.from === j.from && x.to === j.to))].slice(0, 5));
  }

  // ---------------------------------------------------------- favourites
  toggleFav(id: string) {
    this.favourites.update(f => (f.includes(id) ? f.filter(x => x !== id) : [...f, id]));
  }

  // ---------------------------------------------------------- cart
  readonly cartOutlet = computed(() => this.outlet(this.cart()?.outletId));
  readonly cartCount = computed(() => (this.cart()?.lines ?? []).reduce((n, l) => n + l.qty, 0));
  readonly cartSubtotal = computed(() => {
    const o = this.cartOutlet();
    if (!o) return 0;
    return (this.cart()?.lines ?? []).reduce((sum, l) => sum + (o.menu.find(m => m.id === l.itemId)?.price ?? 0) * l.qty, 0);
  });

  qty(outletId: string, itemId: string): number {
    const c = this.cart();
    if (!c || c.outletId !== outletId) return 0;
    return c.lines.find(l => l.itemId === itemId)?.qty ?? 0;
  }

  changeQty(outletId: string, itemId: string, delta: number) {
    let cart = this.cart();
    if (!cart || cart.outletId !== outletId) {
      if (cart && cart.lines.length) this.toast('Cart switched to a new outlet');
      cart = { outletId, lines: [] };
    }
    const lines = [...cart.lines];
    const i = lines.findIndex(l => l.itemId === itemId);
    if (i >= 0) {
      const q = lines[i].qty + delta;
      if (q <= 0) lines.splice(i, 1); else lines[i] = { itemId, qty: q };
    } else if (delta > 0) lines.push({ itemId, qty: delta });
    this.cart.set(lines.length ? { outletId, lines } : null);
  }
  clearCart() { this.cart.set(null); }

  // ---------------------------------------------------------- offers
  applyOffer(code: string, outletId: string, subtotal: number): { ok: boolean; discount: number; message: string; code: string } {
    const c = code.trim().toUpperCase();
    const offer = this.offers().find(o => o.code === c);
    if (!offer) return { ok: false, discount: 0, message: 'Invalid code', code: c };
    if (offer.outletId && offer.outletId !== outletId) return { ok: false, discount: 0, message: 'Code not valid at this outlet', code: c };
    if (subtotal < offer.minOrder) return { ok: false, discount: 0, message: `Add ₹${offer.minOrder - subtotal} more to use ${c}`, code: c };
    return { ok: true, discount: Math.round((subtotal * offer.discountPct) / 100), message: `${offer.title} applied`, code: c };
  }

  // ---------------------------------------------------------- bookings
  createBooking(p: {
    outletId: string; type: BookingType; partySize: number; arrival: string; notes: string; offerCode: string | null;
  }): Booking {
    const subtotal = this.cartSubtotal();
    const disc = p.offerCode ? this.applyOffer(p.offerCode, p.outletId, subtotal) : null;
    const discount = disc?.ok ? disc.discount : 0;
    const booking: Booking = {
      id: 'OS' + Math.random().toString(36).slice(2, 8).toUpperCase(),
      outletId: p.outletId, type: p.type, partySize: p.partySize, arrival: p.arrival,
      lines: this.cart()?.outletId === p.outletId ? [...(this.cart()?.lines ?? [])] : [],
      subtotal, discount, total: subtotal - discount, offerCode: disc?.ok ? disc.code : null,
      status: 'confirmed', paymentMethod: null, reviewed: false, createdAt: new Date().toISOString(), notes: p.notes,
    };
    this.bookings.update(b => [booking, ...b]);
    this.clearCart();
    return booking;
  }
  booking(id: string | null | undefined) { return this.bookings().find(b => b.id === id); }
  pay(id: string, method: string, amount?: number) {
    this.bookings.update(l => l.map(b => {
      if (b.id !== id) return b;
      const total = amount !== undefined ? amount : b.total;
      return { ...b, status: 'paid', paymentMethod: method, total, subtotal: amount !== undefined ? amount : b.subtotal };
    }));
  }
  cancelBooking(id: string) {
    this.bookings.update(l => l.map(b => (b.id === id ? { ...b, status: 'cancelled' } : b)));
  }
  addReview(bookingId: string, r: { food: number; service: number; text: string }) {
    const b = this.booking(bookingId);
    const u = this.user();
    if (!b || !u) return;
    const review: Review = {
      id: 'rv' + Date.now(), author: u.name, rating: Math.round(((r.food + r.service) / 2) * 2) / 2,
      food: r.food, service: r.service, text: r.text, date: new Date().toISOString(),
    };
    this.outlets.update(l => l.map(o => {
      if (o.id !== b.outletId) return o;
      const count = o.reviewCount + 1;
      const rating = Math.round(((o.rating * o.reviewCount + review.rating) / count) * 10) / 10;
      return { ...o, rating, reviewCount: count, reviews: [review, ...o.reviews] };
    }));
    this.bookings.update(l => l.map(x => (x.id === bookingId ? { ...x, reviewed: true } : x)));
  }

  // ---------------------------------------------------------- journey history & recommendations
  readonly myJourneys = computed(() => this.journeys().filter(j => j.customerId === DEMO_CUSTOMER_ID));

  readonly visitedOutletIds = computed(() => {
    const ids = new Set<string>();
    for (const j of this.myJourneys()) j.outletIds.forEach(i => ids.add(i));
    for (const b of this.bookings()) if (b.status !== 'cancelled') ids.add(b.outletId);
    return ids;
  });

  readonly recommendations = computed(() => {
    const visited = this.visitedOutletIds();
    const diet = this.user()?.diet ?? 'any';
    const dietOk = (o: Outlet) => diet === 'any' || (diet === 'veg' ? o.diet !== 'nonveg' : o.diet !== 'veg');
    const again = this.outlets().filter(o => visited.has(o.id) && o.active && dietOk(o)).sort((a, b) => b.rating - a.rating).slice(0, 4);
    const fresh = this.outlets().filter(o => !visited.has(o.id) && o.active && dietOk(o)).sort((a, b) => b.rating - a.rating).slice(0, 4);
    return { again, fresh };
  });

  // ---------------------------------------------------------- admin actions
  setOutletActive(id: string, active: boolean) {
    this.outlets.update(l => l.map(o => (o.id === id ? { ...o, active } : o)));
  }
  setOutletPromoted(id: string, promoted: boolean) {
    this.outlets.update(l => l.map(o => (o.id === id ? { ...o, promoted } : o)));
    this.partnerships.update(l => l.map(p => (p.outletId === id ? { ...p, promotedSlot: promoted } : p)));
  }
  updatePartnership(id: string, patch: Partial<Partnership>) {
    this.partnerships.update(l => l.map(p => (p.id === id ? { ...p, ...patch } : p)));
  }
  addOutlet(o: Outlet) {
    this.outlets.update(l => [...l, o]);
    this.partnerships.update(l => [...l, {
      id: 'p' + (l.length + 1), outletId: o.id, tier: 'Basic', status: 'pending', commissionPct: 12,
      since: new Date().toISOString(), validTill: new Date(Date.now() + 365 * 864e5).toISOString(), promotedSlot: false,
    }]);
  }
  addOffer(o: Offer) { this.offers.update(l => [o, ...l]); }
  removeOffer(id: string) { this.offers.update(l => l.filter(o => o.id !== id)); }
}
