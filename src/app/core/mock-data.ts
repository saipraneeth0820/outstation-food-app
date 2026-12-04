import {
  City, CorridorId, Customer, Diet, Journey, LatLng, MealSlot, MenuItem, Offer, Outlet, Partnership, Review,
} from './models';

/* ------------------------------------------------------------------ *
 *  SAMPLE DATA – everything here is made up for the UI prototype.
 *  Phase 2 replaces this with the .NET API + SQL Server.
 * ------------------------------------------------------------------ */

interface Waypoint extends LatLng { name: string; city?: boolean; }

export const CORRIDORS: Record<CorridorId, { label: string; points: Waypoint[] }> = {
  A: {
    label: 'Hyderabad – Vijayawada – Nellore – Chennai',
    points: [
      { name: 'Hyderabad', lat: 17.385, lng: 78.4867, city: true },
      { name: 'Choutuppal', lat: 17.2477, lng: 78.8933 },
      { name: 'Narketpally', lat: 17.2, lng: 79.17 },
      { name: 'Suryapet', lat: 17.1405, lng: 79.62 },
      { name: 'Kodad', lat: 16.9981, lng: 79.9667 },
      { name: 'Vijayawada', lat: 16.5062, lng: 80.648, city: true },
      { name: 'Guntur', lat: 16.3067, lng: 80.4365, city: true },
      { name: 'Ongole', lat: 15.5057, lng: 80.0499, city: true },
      { name: 'Kavali', lat: 14.915, lng: 79.993 },
      { name: 'Nellore', lat: 14.4426, lng: 79.9865, city: true },
      { name: 'Sullurpeta', lat: 13.701, lng: 80.016 },
      { name: 'Gummidipoondi', lat: 13.4065, lng: 80.11 },
      { name: 'Chennai', lat: 13.0827, lng: 80.2707, city: true },
    ],
  },
  B: {
    label: 'Hyderabad – Kurnool – Anantapur – Bengaluru',
    points: [
      { name: 'Hyderabad', lat: 17.385, lng: 78.4867, city: true },
      { name: 'Shadnagar', lat: 17.07, lng: 78.2 },
      { name: 'Jadcherla', lat: 16.764, lng: 78.137 },
      { name: 'Kothakota', lat: 16.368, lng: 77.95 },
      { name: 'Kurnool', lat: 15.8281, lng: 78.0373, city: true },
      { name: 'Gooty', lat: 15.119, lng: 77.632 },
      { name: 'Anantapur', lat: 14.6819, lng: 77.6006, city: true },
      { name: 'Penukonda', lat: 14.087, lng: 77.596 },
      { name: 'Hindupur', lat: 13.828, lng: 77.491 },
      { name: 'Devanahalli', lat: 13.247, lng: 77.713 },
      { name: 'Bengaluru', lat: 12.9716, lng: 77.5946, city: true },
    ],
  },
};

export const CITIES: City[] = (() => {
  const seen = new Map<string, City>();
  for (const c of Object.values(CORRIDORS))
    for (const p of c.points) if (p.city && !seen.has(p.name)) seen.set(p.name, { name: p.name, lat: p.lat, lng: p.lng });
  return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
})();

/* ----------------------------- menus ------------------------------ */
type MenuKind = 'southveg' | 'northveg' | 'nonveg' | 'tea' | 'seafood' | 'mixed';
type Raw = [string, number, boolean, string, string, boolean?];

const MENUS: Record<MenuKind, Raw[]> = {
  southveg: [
    ['Idli (3 pcs)', 60, true, 'Breakfast', 'Soft idlis with sambar and three chutneys', true],
    ['Ghee Pongal', 80, true, 'Breakfast', 'Peppery rice-lentil comfort with ghee'],
    ['Masala Dosa', 95, true, 'Breakfast', 'Crisp dosa, spiced potato filling', true],
    ['Full Meals', 190, true, 'Lunch', 'Unlimited rice, 3 curries, sambar, rasam, curd', true],
    ['Curd Rice', 70, true, 'Lunch', 'Cool and tempered, with pickle'],
    ['Veg Pulao', 140, true, 'Lunch', 'Fragrant rice with seasonal vegetables'],
    ['Filter Coffee', 30, true, 'Beverages', 'Strong decoction, frothy milk'],
    ['Gulab Jamun (2 pcs)', 60, true, 'Dessert', 'Warm, syrup-soaked'],
  ],
  northveg: [
    ['Paneer Butter Masala', 230, true, 'Mains', 'Silky tomato-cashew gravy', true],
    ['Dal Tadka', 160, true, 'Mains', 'Yellow lentils, smoky ghee tadka'],
    ['Veg Biryani', 190, true, 'Rice', 'Dum-cooked with raita', true],
    ['Butter Naan', 45, true, 'Breads', 'Tandoor fresh'],
    ['Tandoori Roti', 25, true, 'Breads', 'Whole wheat, charred'],
    ['Jeera Rice', 120, true, 'Rice', 'Cumin-scented basmati'],
    ['Sweet Lassi', 80, true, 'Beverages', 'Thick and chilled'],
    ['Rasmalai (2 pcs)', 90, true, 'Dessert', 'Saffron milk, soft paneer discs'],
  ],
  nonveg: [
    ['Chicken Dum Biryani', 270, false, 'Rice', 'Slow-cooked, with mirchi ka salan', true],
    ['Mutton Biryani', 360, false, 'Rice', 'Tender mutton, long-grain rice', true],
    ['Chicken 65', 190, false, 'Starters', 'Spicy, curry-leaf fried'],
    ['Apollo Fish', 270, false, 'Starters', 'Tangy, crisp-fried boneless fish'],
    ['Egg Curry', 150, false, 'Mains', 'Boiled eggs in onion-tomato masala'],
    ['Butter Chicken', 290, false, 'Mains', 'Creamy tomato gravy'],
    ['Veg Biryani', 180, true, 'Rice', 'For the veg member of your crew'],
    ['Rumali Roti', 30, true, 'Breads', 'Paper-thin and soft'],
    ['Double Ka Meetha', 90, true, 'Dessert', 'Hyderabadi bread pudding'],
  ],
  tea: [
    ['Masala Chai', 25, true, 'Beverages', 'Ginger, cardamom, strong', true],
    ['Filter Coffee', 35, true, 'Beverages', 'Hot and frothy'],
    ['Cold Coffee', 95, true, 'Beverages', 'Blended with ice cream'],
    ['Samosa (2 pcs)', 40, true, 'Snacks', 'Crisp, with mint chutney', true],
    ['Mirchi Bajji (3 pcs)', 45, true, 'Snacks', 'Stuffed chillies, gram flour batter'],
    ['Veg Puff', 35, true, 'Snacks', 'Flaky, spiced filling'],
    ['Club Sandwich', 110, true, 'Snacks', 'Grilled, with fries'],
    ['Chicken Puff', 45, false, 'Snacks', 'Peppery chicken filling'],
  ],
  seafood: [
    ['Chepala Pulusu Meals', 290, false, 'Lunch', 'Tangy Nellore fish curry with rice', true],
    ['Fish Fry', 250, false, 'Starters', 'Masala-coated, shallow fried'],
    ['Prawn Fry', 310, false, 'Starters', 'Garlic-chilli prawns', true],
    ['Nellore Chicken Curry', 230, false, 'Mains', 'Andhra-style, fiery'],
    ['Curd Rice', 70, true, 'Lunch', 'Cool and tempered'],
    ['Veg Meals', 170, true, 'Lunch', 'Unlimited, South Indian'],
    ['Buttermilk', 30, true, 'Beverages', 'Spiced'],
  ],
  mixed: [
    ['Chicken Biryani', 250, false, 'Rice', 'Family-size available', true],
    ['Paneer Tikka', 220, true, 'Starters', 'Charred, with mint dip'],
    ['Veg Thali', 200, true, 'Lunch', 'Dal, 2 sabzi, roti, rice, sweet', true],
    ['Dhaba Chicken Curry', 260, false, 'Mains', 'Bone-in, rustic masala'],
    ['Butter Naan', 45, true, 'Breads', 'Tandoor fresh'],
    ['Egg Bhurji Pav', 110, false, 'Breakfast', 'Spicy scramble, buttered pav'],
    ['Aloo Paratha', 90, true, 'Breakfast', 'With curd and pickle', true],
    ['Fresh Lime Soda', 60, true, 'Beverages', 'Sweet or salted'],
  ],
};

function menu(id: string, kind: MenuKind): MenuItem[] {
  return MENUS[kind].map((r, i) => ({
    id: `${id}-m${i}`, name: r[0], price: r[1], veg: r[2], category: r[3], desc: r[4], popular: !!r[5],
  }));
}

/* ----------------------------- reviews ---------------------------- */
const AUTHORS = ['Ravi K.', 'Anjali S.', 'Mohammed A.', 'Priya R.', 'Karthik N.', 'Sneha M.', 'Vikram T.', 'Divya P.', 'Arjun B.', 'Lakshmi V.'];
const TEXTS = [
  'Perfect halt on the highway. Food was hot and the staff were quick even though we had 4 kids.',
  'Clean washrooms, ample parking and tasty food. Will stop here every trip.',
  'Pre-booked the table and our order was ready as we walked in. Saved us 30 minutes.',
  'Good food but a bit crowded at lunch. Service was still polite.',
  'Best stop on this stretch. The signature dish is worth the detour.',
  'Decent value for money. Tea was excellent.',
  'Spotless kitchen, honest portions. Loved it.',
  'Slightly slow service during rush hour, but the taste makes up for it.',
];
function reviews(seed: number, base: number): Review[] {
  const n = 3 + (seed % 3);
  return Array.from({ length: n }, (_, i) => {
    const k = seed * 3 + i;
    const jitter = ((k * 7) % 5) / 10 - 0.2;
    const r = Math.max(3, Math.min(5, Math.round((base + jitter) * 2) / 2));
    return {
      id: `r${seed}-${i}`,
      author: AUTHORS[k % AUTHORS.length],
      rating: r,
      food: Math.min(5, Math.round(r + (k % 2 ? 0 : 0.5))),
      service: Math.max(3, Math.round(r - (k % 3 === 0 ? 0.5 : 0))),
      text: TEXTS[k % TEXTS.length],
      date: new Date(2026, 8 - (k % 6), 3 + ((k * 5) % 24)).toISOString(),
    };
  });
}

/* ----------------------------- outlets ---------------------------- */
interface OutletSeed {
  id: string; name: string; tagline: string; diet: Diet; town: string; lat: number; lng: number;
  corridor: CorridorId; slots: MealSlot[]; rating: number; reviewCount: number; price: number;
  emoji: string; colors: [string, string]; kind: MenuKind; cuisines: string[];
  promoted?: boolean; amenities?: string[]; hours?: string;
}
const AMEN = ['Parking', 'Clean washrooms', 'Family seating', 'Wi-Fi', 'EV charging', 'Play area', 'AC hall', 'UPI accepted'];
const pick = (n: number, seed: number) => Array.from({ length: n }, (_, i) => AMEN[(seed + i * 3) % AMEN.length]);

const SEEDS: OutletSeed[] = [
  { id: 'o1', name: 'Kakatiya Tiffins', tagline: 'Piping hot idli & dosa before the highway opens up', diet: 'veg', town: 'Choutuppal', lat: 17.2535, lng: 78.8861, corridor: 'A', slots: ['breakfast'], rating: 4.3, reviewCount: 612, price: 250, emoji: '🥞', colors: ['#f6d9a8', '#f0a860'], kind: 'southveg', cuisines: ['South Indian', 'Tiffins'] },
  { id: 'o2', name: 'Hi-TEA', tagline: 'Chai, coffee and fresh snacks – a 10 minute pit stop', diet: 'snacks', town: 'Narketpally', lat: 17.2043, lng: 79.1654, corridor: 'A', slots: ['breakfast', 'snacks'], rating: 4.8, reviewCount: 1840, price: 180, emoji: '☕', colors: ['#d8c3a5', '#8e6c4a'], kind: 'tea', cuisines: ['Tea', 'Coffee', 'Snacks'], promoted: true, hours: '5:30 AM – 11:30 PM' },
  { id: 'o3', name: 'Nandani Family Dhaba', tagline: 'Rustic dhaba flavours, charpai seating, big parking', diet: 'both', town: 'Suryapet', lat: 17.1359, lng: 79.6143, corridor: 'A', slots: ['lunch', 'dinner'], rating: 4.4, reviewCount: 2210, price: 600, emoji: '🍛', colors: ['#f4b6a0', '#d9573a'], kind: 'mixed', cuisines: ['North Indian', 'Dhaba'], promoted: true },
  { id: 'o4', name: 'Highway Spice Kodad', tagline: 'Dum biryani cooked in copper handis', diet: 'nonveg', town: 'Kodad', lat: 17.0034, lng: 79.9582, corridor: 'A', slots: ['lunch', 'dinner'], rating: 4.2, reviewCount: 934, price: 700, emoji: '🍗', colors: ['#f2c6a0', '#c4552b'], kind: 'nonveg', cuisines: ['Biryani', 'Hyderabadi'] },
  { id: 'o5', name: 'Amalodhbhavi Family Restaurant', tagline: 'Pure vegetarian. Andhra meals served on banana leaf', diet: 'veg', town: 'Vijayawada', lat: 16.5171, lng: 80.6322, corridor: 'A', slots: ['lunch', 'dinner'], rating: 4.6, reviewCount: 3120, price: 500, emoji: '🍽️', colors: ['#cfe3c8', '#6fa66a'], kind: 'southveg', cuisines: ['Andhra', 'Pure Veg'], promoted: true, amenities: [...pick(5, 1), 'Banquet hall'] },
  { id: 'o6', name: 'Guntur Spice Hub', tagline: 'The famous Guntur heat, tamed on request', diet: 'both', town: 'Guntur', lat: 16.3139, lng: 80.4412, corridor: 'A', slots: ['lunch', 'snacks', 'dinner'], rating: 4.1, reviewCount: 1456, price: 450, emoji: '🌶️', colors: ['#f6b8a8', '#cf3f2a'], kind: 'mixed', cuisines: ['Andhra', 'Spicy'] },
  { id: 'o7', name: 'Ongole Breeze Café', tagline: 'Sea-breeze snacks, shakes and sandwiches', diet: 'snacks', town: 'Ongole', lat: 15.5122, lng: 80.0451, corridor: 'A', slots: ['snacks', 'breakfast'], rating: 4.5, reviewCount: 780, price: 300, emoji: '🥪', colors: ['#cfe0ea', '#6e9bb5'], kind: 'tea', cuisines: ['Café', 'Snacks', 'Shakes'] },
  { id: 'o8', name: 'Kavali Roadside Biryani', tagline: 'Famous for mutton biryani and hot rumali roti', diet: 'nonveg', town: 'Kavali', lat: 14.9208, lng: 79.9971, corridor: 'A', slots: ['lunch', 'dinner'], rating: 4.0, reviewCount: 540, price: 650, emoji: '🍖', colors: ['#f0cfa8', '#b8692f'], kind: 'nonveg', cuisines: ['Biryani'] },
  { id: 'o9', name: 'Nellore Chepala Pulusu House', tagline: 'Authentic Nellore fish curry and seafood fry', diet: 'nonveg', town: 'Nellore', lat: 14.4501, lng: 79.9801, corridor: 'A', slots: ['lunch', 'dinner'], rating: 4.7, reviewCount: 2675, price: 750, emoji: '🐟', colors: ['#bfd9e4', '#3f7f9c'], kind: 'seafood', cuisines: ['Seafood', 'Andhra'], promoted: true },
  { id: 'o10', name: 'Sullurpeta Sweets & Snacks', tagline: 'Hot mirchi bajji, sweets and packed treats for the road', diet: 'veg', town: 'Sullurpeta', lat: 13.7061, lng: 80.0112, corridor: 'A', slots: ['snacks', 'breakfast'], rating: 4.3, reviewCount: 420, price: 220, emoji: '🍬', colors: ['#f7dcc0', '#e09a56'], kind: 'tea', cuisines: ['Sweets', 'Snacks'] },
  { id: 'o11', name: 'Gummidipoondi Grand Veg', tagline: 'Spotless, spacious, pure veg – last big stop before Chennai', diet: 'veg', town: 'Gummidipoondi', lat: 13.4112, lng: 80.1049, corridor: 'A', slots: ['snacks', 'dinner'], rating: 4.4, reviewCount: 1190, price: 520, emoji: '🥘', colors: ['#d9e4cf', '#7aa05a'], kind: 'northveg', cuisines: ['South Indian', 'North Indian', 'Pure Veg'] },
  { id: 'o12', name: 'Madhavaram Midnight Mess', tagline: 'Late-night dosas and parottas, open till 2 AM', diet: 'both', town: 'Chennai outskirts', lat: 13.1489, lng: 80.2412, corridor: 'A', slots: ['dinner'], rating: 4.2, reviewCount: 860, price: 380, emoji: '🌙', colors: ['#c8cbe0', '#6b6fa0'], kind: 'mixed', cuisines: ['Tamil', 'Parotta'], hours: '6 PM – 2 AM' },

  { id: 'o13', name: 'Shadnagar Dhaba Express', tagline: 'Quick parathas and chai on NH44', diet: 'both', town: 'Shadnagar', lat: 17.0752, lng: 78.1931, corridor: 'B', slots: ['breakfast', 'lunch'], rating: 4.1, reviewCount: 702, price: 380, emoji: '🫓', colors: ['#f4d6a8', '#d08a3e'], kind: 'mixed', cuisines: ['Punjabi', 'Dhaba'] },
  { id: 'o14', name: 'Jadcherla Tea Point', tagline: 'Irani chai and bun maska, the way Hyderabad likes it', diet: 'snacks', town: 'Jadcherla', lat: 16.7691, lng: 78.1319, corridor: 'B', slots: ['breakfast', 'snacks'], rating: 4.5, reviewCount: 990, price: 160, emoji: '🍵', colors: ['#e3cdb0', '#a47a4f'], kind: 'tea', cuisines: ['Irani Chai', 'Snacks'] },
  { id: 'o15', name: 'Kurnool Royal Biryani', tagline: 'Kurnool-style biryani with a smoky finish', diet: 'nonveg', town: 'Kurnool', lat: 15.8344, lng: 78.0289, corridor: 'B', slots: ['lunch', 'dinner'], rating: 4.6, reviewCount: 1980, price: 800, emoji: '🍚', colors: ['#f2c9a2', '#c0562c'], kind: 'nonveg', cuisines: ['Biryani', 'Kebabs'], promoted: true },
  { id: 'o16', name: 'Gooty Fort Meals', tagline: 'Ragi sangati and country chicken, village style', diet: 'both', town: 'Gooty', lat: 15.1243, lng: 77.6274, corridor: 'B', slots: ['lunch'], rating: 4.0, reviewCount: 388, price: 420, emoji: '🏰', colors: ['#e0d2b4', '#9b8350'], kind: 'mixed', cuisines: ['Rayalaseema'] },
  { id: 'o17', name: 'Anantapur Green Leaf', tagline: 'Pure veg, organic ingredients, calm garden seating', diet: 'veg', town: 'Anantapur', lat: 14.6871, lng: 77.5951, corridor: 'B', slots: ['lunch', 'snacks', 'dinner'], rating: 4.5, reviewCount: 1105, price: 480, emoji: '🌿', colors: ['#cfe5cf', '#5f9c5f'], kind: 'southveg', cuisines: ['Pure Veg', 'South Indian'] },
  { id: 'o18', name: 'Penukonda Coffee Co.', tagline: 'Estate coffee, brownies and a view of the hills', diet: 'snacks', town: 'Penukonda', lat: 14.0912, lng: 77.5911, corridor: 'B', slots: ['snacks', 'breakfast'], rating: 4.7, reviewCount: 640, price: 340, emoji: '🍰', colors: ['#e1cdb8', '#8a6140'], kind: 'tea', cuisines: ['Café', 'Bakery'] },
  { id: 'o19', name: 'Devanahalli Highway Kitchen', tagline: 'Airport-road comfort food, veg & non-veg', diet: 'both', town: 'Devanahalli', lat: 13.2519, lng: 77.7082, corridor: 'B', slots: ['dinner', 'snacks'], rating: 4.3, reviewCount: 1530, price: 600, emoji: '✈️', colors: ['#cdd6e6', '#5f77a8'], kind: 'mixed', cuisines: ['Multi-cuisine'] },
];

export const OUTLETS: Outlet[] = SEEDS.map((s, i) => ({
  id: s.id, name: s.name, tagline: s.tagline, diet: s.diet, cuisines: s.cuisines,
  rating: s.rating, reviewCount: s.reviewCount,
  address: `NH ${s.corridor === 'A' ? '65 / 16' : '44'}, ${s.town}`,
  town: s.town, lat: s.lat, lng: s.lng, corridor: s.corridor, slots: s.slots,
  priceForTwo: s.price, hours: s.hours ?? '6:00 AM – 11:00 PM', phone: `+91 90000 ${String(10000 + i * 137).slice(-5)}`,
  amenities: s.amenities ?? pick(5, i), promoted: !!s.promoted, active: true,
  emoji: s.emoji, colors: s.colors, menu: menu(s.id, s.kind), reviews: reviews(i + 1, s.rating),
}));

/* ----------------------------- offers ----------------------------- */
export const OFFERS: Offer[] = [
  { id: 'f1', outletId: null, code: 'WELCOME15', title: '15% off your first booking', desc: 'Valid on any partner outlet. Min order ₹300.', discountPct: 15, minOrder: 300 },
  { id: 'f2', outletId: null, code: 'ROADTRIP10', title: 'Road-trip special – 10% off', desc: 'Pre-book at least 1 hour ahead and save.', discountPct: 10, minOrder: 0 },
  { id: 'f3', outletId: 'o3', code: 'DHABA20', title: '20% off for groups of 4+', desc: 'Nandani Family Dhaba. Min order ₹600.', discountPct: 20, minOrder: 600 },
  { id: 'f4', outletId: 'o2', code: 'SNACKTIME', title: '12% off on chai & snacks', desc: 'Hi-TEA. Min order ₹150.', discountPct: 12, minOrder: 150 },
  { id: 'f5', outletId: 'o5', code: 'PUREVEG', title: '10% off Andhra meals', desc: 'Amalodhbhavi. Min order ₹400.', discountPct: 10, minOrder: 400 },
  { id: 'f6', outletId: 'o15', code: 'BIRYANI25', title: '25% off family biryani', desc: 'Kurnool Royal Biryani. Min order ₹800.', discountPct: 25, minOrder: 800 },
  { id: 'f7', outletId: 'o9', code: 'SEAFOOD15', title: '15% off seafood platters', desc: 'Nellore Chepala Pulusu House. Min order ₹700.', discountPct: 15, minOrder: 700 },
];

/* --------------------------- partnerships ------------------------- */
const TIERS: Partnership['tier'][] = ['Gold', 'Silver', 'Basic'];
export const PARTNERSHIPS: Partnership[] = OUTLETS.map((o, i) => {
  const status: Partnership['status'] = i === 7 ? 'expired' : i === 5 || i === 17 ? 'pending' : 'active';
  return {
    id: `p${i + 1}`, outletId: o.id,
    tier: o.promoted ? 'Gold' : TIERS[1 + (i % 2)],
    status,
    commissionPct: o.promoted ? 8 : 10 + (i % 3),
    since: new Date(2025, 2 + (i % 9), 5 + i).toISOString(),
    validTill: new Date(status === 'expired' ? 2026 : 2027, (i * 2) % 12, 1 + i).toISOString(),
    promotedSlot: o.promoted,
  };
});

/* ----------------------------- customers -------------------------- */
const CUSTOMER_SEED: [string, string, string, string, 'veg' | 'nonveg' | 'any', string, number, number, number][] = [
  ['Sai Praneeth', '98480 11111', 'sai@example.com', 'Hyderabad', 'any', 'Suryapet', 17.1405, 79.62, 6],
  ['Anita Reddy', '98490 22222', 'anita@example.com', 'Hyderabad', 'veg', 'Vijayawada', 16.5062, 80.648, 4],
  ['Rahul Verma', '99890 33333', 'rahul@example.com', 'Chennai', 'nonveg', 'Nellore', 14.4426, 79.9865, 9],
  ['Meera Iyer', '97000 44444', 'meera@example.com', 'Bengaluru', 'veg', 'Anantapur', 14.6819, 77.6006, 3],
  ['Imran Sheikh', '90000 55555', 'imran@example.com', 'Hyderabad', 'nonveg', 'Kurnool', 15.8281, 78.0373, 7],
  ['Divya Nair', '96000 66666', 'divya@example.com', 'Chennai', 'any', 'Sullurpeta', 13.701, 80.016, 2],
  ['Kiran Kumar', '95000 77777', 'kiran@example.com', 'Guntur', 'any', 'Ongole', 15.5057, 80.0499, 5],
  ['Pooja Sharma', '94000 88888', 'pooja@example.com', 'Bengaluru', 'veg', 'Hindupur', 13.828, 77.491, 1],
];
export const CUSTOMERS: Customer[] = CUSTOMER_SEED.map((c, i) => ({
  id: `c${i + 1}`, name: c[0], phone: c[1], email: c[2], homeCity: c[3], diet: c[4],
  lastSeen: { label: c[5], lat: c[6], lng: c[7], at: new Date(2026, 11, 3 - (i % 3), 9 + i, 20).toISOString() },
  journeys: c[8], totalSpend: c[8] * (1400 + i * 230),
}));

/* ----------------------------- journeys --------------------------- */
const JOURNEY_SEED: [string, string, string, number, number, string[], number][] = [
  ['c1', 'Hyderabad', 'Chennai', 632, 4, ['o2', 'o3', 'o9', 'o11'], 3260],
  ['c1', 'Hyderabad', 'Bengaluru', 575, 3, ['o14', 'o15', 'o17'], 2480],
  ['c1', 'Hyderabad', 'Vijayawada', 275, 2, ['o2', 'o5'], 1240],
  ['c2', 'Hyderabad', 'Chennai', 632, 5, ['o1', 'o5', 'o9'], 3900],
  ['c3', 'Chennai', 'Hyderabad', 632, 4, ['o10', 'o8', 'o4', 'o2'], 3520],
  ['c4', 'Bengaluru', 'Hyderabad', 575, 2, ['o18', 'o17'], 1780],
  ['c5', 'Hyderabad', 'Kurnool', 215, 4, ['o13', 'o15'], 2100],
  ['c6', 'Chennai', 'Nellore', 175, 2, ['o11', 'o9'], 1500],
  ['c7', 'Guntur', 'Chennai', 400, 3, ['o7', 'o9'], 1960],
];
export const JOURNEYS: Journey[] = JOURNEY_SEED.map((j, i) => ({
  id: `j${i + 1}`, customerId: j[0], from: j[1], to: j[2], distanceKm: j[3], travelers: j[4],
  outletIds: j[5], spend: j[6], date: new Date(2026, 10 - (i % 5), 4 + i * 2, 6, 30).toISOString(),
}));
