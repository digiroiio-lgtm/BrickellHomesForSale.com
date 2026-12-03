// Lifestyle themes: 12 ways buyers describe how they want to live, each built from sub-cards that are measured
// exactly like the categories in ./categories.ts (same data, same scoring). A sub-card is shown only when places
// exist within its reference window; a theme needs at least two sub-cards. `priority` orders work only and is
// never shown. Sources are pluggable (see docs/backlog.md: Google Places API integration): a theme only names
// POI categories/subcategories, never a data provider.
import { categoryById, wellnessCards, type LifestyleCategory } from './categories';

export type LifestyleTheme = {
  id: string; label: string; icon: string; image: string; priority: number;
  description: string; // one line, no numbers, no quality claims
  cards: LifestyleCategory[];
};

// Sub-card helper. window: 0–2 walk 5/10/15 min, 3–6 drive 5/10/15/20 min.
const sub = (id: string, label: string, icon: string, cat: string, subs: string[] | undefined, window: number, target: number, noun: string, description: string, priority = 80): LifestyleCategory =>
  ({ id, label, icon, priority, kind: 'density', window, target, noun, description, feeds: [{ cat, ...(subs ? { subs } : {}) }] });
const reuse = (id: string) => { const c = categoryById(id); if (!c) throw new Error(`Unknown lifestyle category ${id}`); return c; };

export const lifestyleThemes: LifestyleTheme[] = [
  { id: 'healthy-living', label: 'Healthy Living', icon: 'leaf', image: 'healthy-living', priority: 97,
    description: 'Supplement stores, organic markets, healthy cafés, studios and spas.', cards: wellnessCards },
  { id: 'sports-active', label: 'Sports & Active Life', icon: 'fitness', image: 'fitness', priority: 97,
    description: 'Gyms, courts, pools, sports centres and bike share.', cards: [
      sub('gyms', 'Gyms', 'fitness', 'fitness', ['gym'], 2, 8, 'gyms', 'Gyms and fitness centres.'),
      sub('padel-pickleball', 'Padel & Pickleball', 'racket', 'racket', ['padel', 'pickleball'], 2, 4, 'padel and pickleball courts', 'Padel and pickleball courts.'),
      sub('tennis', 'Tennis', 'racket', 'racket', ['tennis'], 2, 8, 'tennis courts', 'Public and club tennis courts.'),
      sub('pools-sports', 'Pools & Sports Centres', 'pool', 'fitness', ['pool', 'sports-centre'], 2, 4, 'public pools and sports centres', 'Public pools and sports centres.'),
      sub('bike-share', 'Bike Share', 'steps', 'transit', ['bike-share'], 1, 6, 'bike-share stations', 'Bike-share stations for short rides.')
    ] },
  { id: 'dining-coffee', label: 'Dining & Coffee', icon: 'dining', image: 'dining', priority: 96,
    description: 'Restaurants, cafés, bakeries and quick bites.', cards: [
      sub('restaurants', 'Restaurants', 'dining', 'dining', ['restaurant'], 1, 50, 'restaurants', 'Sit-down restaurants.'),
      sub('cafes', 'Cafés', 'coffee', 'dining', ['cafe'], 1, 12, 'cafés', 'Cafés and coffee shops.'),
      sub('bakeries', 'Bakeries', 'coffee', 'dining', ['bakery'], 2, 6, 'bakeries', 'Bakeries and pastry shops.'),
      sub('quick-bites', 'Quick Bites', 'dining', 'dining', ['fast-food'], 1, 15, 'quick-bite places', 'Counter-service food and ice cream.')
    ] },
  { id: 'nightlife', label: 'Nightlife', icon: 'glass', image: 'nightlife', priority: 92,
    description: 'Bars, nightclubs and live-music venues.', cards: [
      sub('bars', 'Bars & Pubs', 'glass', 'nightlife', ['bar'], 2, 20, 'bars and pubs', 'Bars, pubs and beer gardens.'),
      sub('nightclubs', 'Nightclubs', 'glass', 'nightlife', ['nightclub'], 2, 5, 'nightclubs', 'Nightclubs and dance venues.'),
      sub('live-music', 'Live Music', 'glass', 'nightlife', ['live-music'], 2, 4, 'live-music venues', 'Live-music venues.')
    ] },
  { id: 'work-business', label: 'Work & Business', icon: 'briefcase', image: 'coworking', priority: 98,
    description: 'Coworking, the financial core, banks and hotels for visitors.', cards: [
      reuse('coworking'), reuse('business'),
      sub('banks', 'Banks', 'coin', 'banks', ['bank'], 2, 8, 'bank branches', 'Bank branches.'),
      sub('visitor-hotels', 'Hotels for Visitors', 'bell', 'hotels', ['hotel'], 2, 30, 'hotels', 'Hotels for visiting colleagues and family.')
    ] },
  { id: 'waterfront', label: 'Yachting & Waterfront', icon: 'waves', image: 'waterfront', priority: 96,
    description: 'Marinas, beaches, piers and boat ramps.', cards: [
      sub('marinas', 'Marinas', 'waves', 'waterfront', ['marina'], 3, 3, 'marinas', 'Marinas and yacht moorings.'),
      sub('beaches', 'Beaches', 'umbrella', 'waterfront', ['beach'], 3, 3, 'beach access points', 'Beach access points.'),
      sub('piers', 'Piers & Boardwalks', 'waves', 'waterfront', ['pier'], 2, 4, 'piers and boardwalks', 'Piers and boardwalks.'),
      sub('boat-ramps', 'Boat Ramps', 'waves', 'waterfront', ['boat-ramp'], 3, 2, 'boat ramps', 'Public boat ramps.')
    ] },
  { id: 'shopping', label: 'Shopping & Style', icon: 'bag', image: 'shopping', priority: 93,
    description: 'Shopping centres, boutiques, jewellers and home stores.', cards: [
      sub('malls', 'Shopping Centres', 'bag', 'retail', ['mall'], 3, 3, 'shopping centres and department stores', 'Shopping centres and department stores.'),
      sub('boutiques', 'Fashion & Boutiques', 'bag', 'retail', ['fashion'], 2, 25, 'fashion shops and boutiques', 'Fashion shops and boutiques.'),
      sub('jewellers', 'Jewellery & Watches', 'sparkle', 'retail', ['jewelry'], 2, 8, 'jewellers', 'Jewellery and watch shops.'),
      sub('home-design', 'Home & Design', 'newHome', 'retail', ['home'], 2, 10, 'home and design stores', 'Furniture, home and hardware stores.')
    ] },
  { id: 'arts-culture', label: 'Arts & Culture', icon: 'palette', image: 'arts', priority: 91,
    description: 'Museums, galleries, theatres and cinemas.', cards: [
      sub('museums', 'Museums', 'palette', 'arts', ['museum'], 3, 3, 'museums', 'Museums.'),
      sub('galleries', 'Galleries', 'palette', 'arts', ['gallery'], 2, 10, 'galleries', 'Art galleries.'),
      sub('theatres', 'Theatres & Concert Halls', 'palette', 'arts', ['theatre'], 3, 3, 'theatres and concert halls', 'Theatres, arts centres and concert halls.'),
      sub('cinemas', 'Cinemas', 'palette', 'arts', ['cinema'], 3, 2, 'cinemas', 'Cinemas.')
    ] },
  { id: 'family', label: 'Family Life', icon: 'family', image: 'childcare', priority: 90,
    description: 'Schools, childcare and playgrounds.', cards: [
      reuse('schools'), reuse('childcare'),
      sub('playgrounds', 'Playgrounds', 'tree', 'parks', ['playground'], 2, 6, 'playgrounds', 'Public playgrounds.')
    ] },
  { id: 'pets', label: 'Pet-Friendly Living', icon: 'paw', image: 'pets', priority: 90,
    description: 'Dog parks, veterinarians and pet shops.', cards: [
      sub('dog-parks', 'Dog Parks', 'paw', 'pets', ['dog-park'], 2, 3, 'dog parks', 'Fenced dog parks.'),
      sub('vets', 'Veterinarians', 'health', 'pets', ['vet'], 3, 4, 'veterinarians', 'Veterinary clinics.'),
      sub('pet-shops', 'Pet Shops & Grooming', 'paw', 'pets', ['pet-shop'], 2, 4, 'pet shops and groomers', 'Pet shops and grooming.')
    ] },
  { id: 'parks-outdoors', label: 'Parks & Outdoors', icon: 'tree', image: 'parks', priority: 92,
    description: 'Parks and nature areas.', cards: [
      sub('parks-local', 'Parks', 'tree', 'parks', ['park', 'county-park'], 2, 20, 'parks', 'City and county parks.'),
      sub('nature', 'Gardens & Nature', 'tree', 'parks', ['garden'], 3, 3, 'gardens and nature areas', 'Public gardens and nature areas.')
    ] },
  { id: 'everyday', label: 'Everyday Essentials', icon: 'basket', image: 'groceries', priority: 94,
    description: 'Groceries, pharmacies, transit and banking.', cards: [
      reuse('groceries'), reuse('transit'),
      sub('pharmacies', 'Pharmacies', 'health', 'health', ['pharmacy'], 2, 4, 'pharmacies', 'Pharmacies.'),
      sub('cash', 'Banks & ATMs', 'coin', 'banks', undefined, 1, 10, 'banks and ATMs', 'Bank branches and ATMs.')
    ] }
];

export const themeById = (id: string) => lifestyleThemes.find(t => t.id === id);
