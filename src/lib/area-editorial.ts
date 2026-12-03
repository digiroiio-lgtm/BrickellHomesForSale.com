// Original editorial notes per neighbourhood page. General, verifiable descriptions only:
// no prices (those come from profiles), no rankings, no claims about specific buildings.
import type { AreaKey } from './market-segments';

export type AreaEditorial = { living: string; fits: string; access: string; check: string };

export const areaEditorial: Partial<Record<AreaKey, AreaEditorial>> = {
  beach: {
    living: 'Life is split between the busy, walkable streets of South Beach and the calmer residential blocks of Mid and North Beach. Many buildings sit on the ocean or on Biscayne Bay, and the beach, parks and Lincoln Road are the daily anchors.',
    fits: 'Buyers who want beach access and walkability, second-home owners who lock and leave, and investors who study each building’s short- and long-term rental rules closely.',
    access: 'Brickell is across the bay via the MacArthur or Venetian causeways; the drive is short off-peak and much longer at rush hour or on event weekends.',
    check: 'Flood zone and elevation, the building’s milestone inspection and reserve status, city and association rental restrictions, and parking costs, which can be extra in older buildings.'
  },
  gables: {
    living: 'Coral Gables is a planned city with tree canopy, Mediterranean-style architecture and strict design rules. Daily life centres on Miracle Mile, Giralda Plaza, parks and well-known schools and universities nearby.',
    fits: 'Families who want a house with a yard, buyers who value quiet streets and consistent zoning, and condo buyers looking for low- and mid-rise buildings rather than towers.',
    access: 'Brickell is a short drive north-east via US-1 or local roads, and Metrorail stations along US-1 link to the Brickell station.',
    check: 'City permitting and design review for any renovation, tree and landscape rules, flood zone for lots near the water, and roof age and wind-mitigation features for insurance.'
  },
  grove: {
    living: 'Coconut Grove feels like a village on the bay: shaded streets, marinas, parks such as Peacock Park, and a walkable centre around CocoWalk. Houses, townhouses and boutique buildings sit side by side.',
    fits: 'Families and buyers who want green space and water access close to Brickell, sailors and boaters, and buyers trading tower living for a calmer pace.',
    access: 'Brickell is a few minutes north along South Bayshore Drive or US-1, and the Coconut Grove Metrorail station connects to Brickell.',
    check: 'Flood zone and elevation near the bay, tree-protection rules for lots with large trees, marina and dock rules if you have a boat, and the age of systems in older houses.'
  },
  core: {
    living: 'The financial core packs high-rise condos, offices, Brickell City Centre, restaurants and gyms into a few blocks. Most errands are on foot, and the Metromover loop is free.',
    fits: 'Professionals who want to walk to work, first-time buyers starting with a studio or one-bedroom, and investors who want a deep pool of renters.',
    access: 'You are already in Brickell: Metromover, Metrorail and the I-95 ramps are a short walk or drive, and Downtown is across the river.',
    check: 'Monthly association fees and what they include, reserve funding and any planned special assessment, rental rules (minimum lease terms vary by building), and noise from busy streets or construction.'
  },
  bay: {
    living: 'Towers along Brickell Avenue and Brickell Bay Drive face Biscayne Bay, with a baywalk, marinas and small parks. Older buildings with larger floor plans sit next to newer high-amenity residences.',
    fits: 'Buyers who want water views and more space per dollar in older buildings, downsizers and second-home owners, and those who want the core within walking distance.',
    access: 'The financial core is a short walk north; Metromover stations run along Brickell Avenue, and the Rickenbacker Causeway to Key Biscayne starts just south.',
    check: 'Building age, milestone inspection and recertification status, reserves and special assessments for older towers, view protection, and windstorm and flood insurance costs.'
  },
  south: {
    living: 'South Brickell is the quieter, more residential end of Brickell, with bay-side towers, Alice Wainwright Park and a few houses on tree-lined streets. Restaurants are fewer, but the core is close.',
    fits: 'Families and long-term owners who want Brickell without the late-night activity, buyers who want larger units, and owners who walk or bike along the bay.',
    access: 'The financial core is a short drive, bike ride or long walk north along Brickell Avenue; US-1 and the Rickenbacker Causeway are nearby.',
    check: 'Building age and recertification status, reserve funding, flood zone close to the bay, and whether the building allows the rental terms you need.'
  },
  river: {
    living: 'Towers line the Miami River and its riverwalk, with marinas, river-view restaurants and boats passing below. Downtown is a bridge away and the core is a short walk south.',
    fits: 'Buyers who work Downtown or in the core, those who want river views and a slightly calmer setting, and investors looking at newer buildings.',
    access: 'Bridges connect to Downtown in minutes; Metromover stations and the I-95 ramps are close.',
    check: 'Bridge openings that can slow traffic, noise from river traffic and nearby construction, association fees in amenity-heavy buildings, and rental rules.'
  },
  key: {
    living: 'Brickell Key is a small island of towers with a waterfront walking and jogging loop, a park and a hotel, linked to Brickell by a short bridge. It is quiet and green compared with the core.',
    fits: 'Buyers who want water on all sides and a calm, secure setting close to the core, families, and second-home owners.',
    access: 'One bridge connects the island to Brickell Avenue; the core and Metromover are a short walk or drive.',
    check: 'Island and building association fees and what they cover, the age and reserves of each tower, flood and windstorm insurance, and parking for guests.'
  },
  roads: {
    living: 'The Roads is a leafy, low-rise neighbourhood of houses, townhouses and small buildings on diagonal streets just west of South Brickell. It feels residential while staying minutes from the core.',
    fits: 'Families who want a house or townhouse close to Brickell, buyers leaving tower living, and owners who want a yard without a long commute.',
    access: 'The financial core is a few minutes by car or bike, and Metrorail and the I-95 ramps are close.',
    check: 'Flood zone and elevation, roof age and wind-mitigation features for insurance, permits for past renovations, and zoning if you plan to expand.'
  },
  west: {
    living: 'West Brickell sits just west of the financial core, around the Metrorail line and I-95, with mid- and high-rise towers, older low-rise blocks and quieter streets than Brickell Avenue.',
    fits: 'Buyers who want Brickell access for less than the core, commuters who use Metrorail, and investors looking for two- and three-bedroom units.',
    access: 'The financial core is a 5–15 minute walk east; the Brickell Metrorail station and I-95 are close by.',
    check: 'Noise from the highway and rail line on lower floors, building age and reserves, parking rights, and the building’s minimum lease term.'
  },
  downtown: {
    living: 'Downtown Miami is north of Brickell across the Miami River: new towers, Bayfront Park, the arena and museums along Biscayne Boulevard, linked by the free Metromover.',
    fits: 'Professionals who want a central home near transit, buyers who want bay views for less than Brickell, and investors.',
    access: 'Brickell is a few minutes south by Metromover, car or on foot across the river bridges.',
    check: 'Event-night noise and traffic near the arena and parks, association fees in new towers, flood zone near the bay, and rental rules.'
  },
  ues: {
    living: 'The Upper East Side runs along Biscayne Boulevard north of the Design District, with historic bayside districts, MiMo-era motels turned shops, parks on the bay and a mix of houses and small buildings.',
    fits: 'Families who want a house or townhouse near the bay, and buyers who prefer a residential neighbourhood close to the Design District.',
    access: 'Brickell is about a 15–25 minute drive south via Biscayne Boulevard or I-95, depending on traffic.',
    check: 'Historic-district rules for renovations, flood zone and elevation near the bay, insurance for older houses, and permits for past work.'
  },
  edgewater: {
    living: 'Edgewater runs along Biscayne Bay north of Downtown, with a mix of new towers and older low-rise blocks, Margaret Pace Park and quick access to Wynwood, Midtown and the Design District.',
    fits: 'Buyers who want bay views and newer buildings with more space for the money, professionals who work in Brickell or Downtown, and investors.',
    access: 'Brickell is about a 10–20 minute drive south via Biscayne Boulevard or I-95, depending on traffic.',
    check: 'Construction around new towers, association fees and reserve plans in new buildings, flood zone near the bay, and rental rules.'
  },
  midtown: {
    living: 'Midtown Miami is a compact grid of mid-rise towers, shops and restaurants between Edgewater and Wynwood; the Design District next door adds galleries, public art and flagship boutiques.',
    fits: 'Buyers who want a walkable, newer-building neighbourhood with design, dining and shopping on foot, and second-home buyers who value lock-and-leave towers.',
    access: 'Brickell is about a 10–20 minute drive south via I-95 or Biscayne Boulevard, depending on traffic.',
    check: 'Association fees and amenities in newer towers, noise near nightlife and event streets, parking rights, and the building’s rental rules.'
  },
  wynwood: {
    living: 'Wynwood and Buena Vista mix galleries, street art, restaurants and design shops with character houses and newer low-rise homes. Evenings can be lively close to the arts district.',
    fits: 'Buyers who want character homes and a creative neighbourhood, and owners who value restaurants and culture over a quiet suburb.',
    access: 'Brickell is a short drive south via I-95 or Biscayne Boulevard; traffic varies with events.',
    check: 'Noise near nightlife streets, the age and condition of older houses, permits for past work, and parking.'
  },
  sunny: {
    living: 'Sunny Isles Beach is a strip of oceanfront towers between the ocean and the Intracoastal, with resort-style buildings, a long beach and a walking path. Daily life is quieter and car-based.',
    fits: 'Buyers who want large oceanfront condos and full-service buildings, second-home owners, and families who want the beach without South Beach crowds.',
    access: 'Brickell is a longer drive south via Collins Avenue or I-95; plan for traffic.',
    check: 'Association fees in full-service towers, reserves and inspection status, flood and windstorm insurance, and rental rules, which can be strict.'
  },
  aventura: {
    living: 'Aventura is a condo-heavy city on the Intracoastal with large units, a major shopping mall, parks and a well-known walking and jogging loop. Life is car-based and family-oriented.',
    fits: 'Families and buyers who want space and a quieter city, second-home owners, and buyers who split time between Miami and Fort Lauderdale.',
    access: 'Brickell is a longer drive south via I-95 or Biscayne Boulevard; Brightline and Tri-Rail stations are nearby for some trips.',
    check: 'Building age and recertification status, reserve funding, association fees, and rental and pet rules in each building.'
  },
  keyb: {
    living: 'Key Biscayne is an island village with beaches, two large parks, a village centre and quiet residential streets of houses and mid-rise condos. Life slows down once you cross the causeway.',
    fits: 'Families who want a village setting with beaches and parks, second-home owners, and buyers who prioritise calm over nightlife.',
    access: 'Brickell is across the Rickenbacker Causeway; the drive is short off-peak but depends on causeway traffic.',
    check: 'Flood zone and elevation, windstorm and flood insurance, village permitting rules, building reserves and inspection status, and causeway access during storms.'
  }
};
