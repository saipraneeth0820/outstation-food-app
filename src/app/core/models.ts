export type Diet = 'veg' | 'nonveg' | 'both' | 'snacks';
export type MealSlot = 'breakfast' | 'lunch' | 'snacks' | 'dinner';
export type CorridorId = 'A' | 'B';

export interface LatLng { lat: number; lng: number; }

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  veg: boolean;
  category: string;
  desc: string;
  popular?: boolean;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  food: number;
  service: number;
  text: string;
  date: string; // ISO
}

export interface Outlet {
  id: string;
  name: string;
  tagline: string;
  diet: Diet;
  cuisines: string[];
  rating: number;
  reviewCount: number;
  address: string;
  town: string;
  lat: number;
  lng: number;
  corridor: CorridorId;
  slots: MealSlot[];
  priceForTwo: number;
  hours: string;
  phone: string;
  amenities: string[];
  promoted: boolean;
  active: boolean;
  emoji: string;
  colors: [string, string];
  menu: MenuItem[];
  reviews: Review[];
}

export interface Offer {
  id: string;
  outletId: string | null; // null = valid at all partner outlets
  code: string;
  title: string;
  desc: string;
  discountPct: number;
  minOrder: number;
}

export type PartnershipStatus = 'active' | 'pending' | 'expired';
export interface Partnership {
  id: string;
  outletId: string;
  tier: 'Gold' | 'Silver' | 'Basic';
  status: PartnershipStatus;
  commissionPct: number;
  since: string;
  validTill: string;
  promotedSlot: boolean;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  homeCity: string;
  lastSeen: { label: string; lat: number; lng: number; at: string };
  journeys: number;
  totalSpend: number;
  diet: 'veg' | 'nonveg' | 'any';
}

export interface Journey {
  id: string;
  customerId: string;
  from: string;
  to: string;
  date: string; // ISO
  distanceKm: number;
  travelers: number;
  outletIds: string[];
  spend: number;
}

export interface CartLine { itemId: string; qty: number; }
export type BookingType = 'dine-in' | 'takeaway';
export type BookingStatus = 'confirmed' | 'paid' | 'cancelled';
export interface Booking {
  id: string;
  outletId: string;
  type: BookingType;
  partySize: number;
  arrival: string; // ISO
  lines: CartLine[];
  subtotal: number;
  discount: number;
  total: number;
  offerCode: string | null;
  status: BookingStatus;
  paymentMethod: string | null;
  reviewed: boolean;
  createdAt: string;
  notes: string;
}

export interface User { name: string; phone: string; diet: 'veg' | 'nonveg' | 'any'; }

export interface ActiveJourney {
  from: string;
  to: string;
  departAt: string; // ISO
  travelers: number;
}

export interface City extends LatLng { name: string; }

export interface OutletOnRoute {
  outlet: Outlet;
  alongKm: number;   // distance from route start
  offsetKm: number;  // distance from the road
  eta: string;       // ISO
  slot: MealSlot;    // meal slot at ETA
}

export interface RoutePlan {
  from: string;
  to: string;
  points: LatLng[];
  distanceKm: number;
  durationMin: number;
  stops: OutletOnRoute[];
  supported: boolean;
}
