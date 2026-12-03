// Proximity taxonomy. Each subcategory is fed by OpenStreetMap tags or a
// Miami-Dade County Open Data layer; scripts/build-proximity.mjs turns these into src/data/proximity.json.
// A place may match several categories (e.g. a mall with a food hall and a Metromover stop).

export type PoiSource = { osm?: string[]; county?: string };
export type PoiSub = { key: string; label: string } & PoiSource;
export type PoiCategory = { key: string; label: string; priority: 1 | 2 | 3; subs: PoiSub[]; note?: string };

const COUNTY = 'https://services.arcgis.com/8Pc9XBTAsYuxx9Ny/arcgis/rest/services';
// County layers (point geometry; LAT/LON fields). Name field differs for libraries (BRANCH).
export const countyLayers: Record<string, { url: string; name: string; label: string }> = {
  publicSchool: { url: `${COUNTY}/SchoolSite_gdb/FeatureServer/0`, name: 'NAME', label: 'Miami-Dade County Open Data: Public School' },
  charterSchool: { url: `${COUNTY}/CharterSchool_gdb/FeatureServer/0`, name: 'NAME', label: 'Miami-Dade County Open Data: Charter School' },
  privateSchool: { url: `${COUNTY}/PrivateSchool_gdb/FeatureServer/0`, name: 'NAME', label: 'Miami-Dade County Open Data: Private School' },
  hospital: { url: `${COUNTY}/Hospital_gdb/FeatureServer/0`, name: 'NAME', label: 'Miami-Dade County Open Data: Hospital' },
  countyLibrary: { url: `${COUNTY}/Library_gdb/FeatureServer/0`, name: 'BRANCH', label: 'Miami-Dade County Open Data: County Library' },
  municipalLibrary: { url: `${COUNTY}/MunicipalLibrary_gdb/FeatureServer/0`, name: 'BRANCH', label: 'Miami-Dade County Open Data: Municipal Library' },
  municipalPark: { url: `${COUNTY}/MunicipalPark_gdb/FeatureServer/0`, name: 'NAME', label: 'Miami-Dade County Open Data: Municipal Park' },
  // Official station layers: OpenStreetMap tags most Metrorail stations inconsistently, so rail access is
  // measured from the County's own station list (23 Metrorail, 21 Metromover stations).
  metrorailStation: { url: `${COUNTY}/MetroRailStations_gdb/FeatureServer/0`, name: 'NAME', label: 'Miami-Dade County Open Data: Metrorail Station' },
  metromoverStation: { url: `${COUNTY}/MetroMoverStations_gdb/FeatureServer/0`, name: 'NAME', label: 'Miami-Dade County Open Data: Metromover Station' },
  countyPark: { url: `${COUNTY}/CountyParkCenterpoints_PROS_View_for_ALWAYS_ON/FeatureServer/0`, name: 'NAME', label: 'Miami-Dade County Open Data: County Operated Park' }
};

export const poiCategories: PoiCategory[] = [
  { key: 'transit', label: 'Transit', priority: 1, subs: [
    { key: 'metrorail', label: 'Metrorail', county: 'metrorailStation' },
    { key: 'metromover', label: 'Metromover', county: 'metromoverStation' },
    { key: 'commuter-rail', label: 'Brightline / Tri-Rail', osm: ['node["railway"="station"]["operator"~"Brightline|Tri-Rail|South Florida Regional"]'] },
    { key: 'bus', label: 'Bus and trolley stop', osm: ['node["highway"="bus_stop"]'] },
    { key: 'bike-share', label: 'Bike share', osm: ['node["amenity"="bicycle_rental"]'] }
  ] },
  { key: 'groceries', label: 'Groceries and daily shopping', priority: 1, subs: [
    { key: 'supermarket', label: 'Supermarket', osm: ['nwr["shop"="supermarket"]'] },
    { key: 'grocery', label: 'Grocery and convenience', osm: ['nwr["shop"~"^(convenience|greengrocer)$"]'] },
    { key: 'specialty', label: 'Butcher, deli and wine shop', osm: ['nwr["shop"~"^(butcher|deli|seafood|cheese|wine)$"]'] }
  ] },
  { key: 'health', label: 'Health', priority: 1, subs: [
    { key: 'hospital', label: 'Hospital', county: 'hospital' },
    { key: 'urgent-care', label: 'Urgent care and clinic', osm: ['nwr["amenity"="clinic"]', 'nwr["healthcare"="urgent_care"]'] },
    { key: 'doctor', label: 'Doctor', osm: ['nwr["amenity"="doctors"]'] },
    { key: 'dentist', label: 'Dentist', osm: ['nwr["amenity"="dentist"]'] },
    { key: 'pharmacy', label: 'Pharmacy', osm: ['nwr["amenity"="pharmacy"]'] }
  ] },
  { key: 'schools', label: 'Schools and childcare', priority: 1, note: 'Nearby schools, not the attendance boundary for an address. Check the boundary with Miami-Dade County Public Schools.', subs: [
    { key: 'public-school', label: 'Public school', county: 'publicSchool' },
    { key: 'charter-school', label: 'Charter school', county: 'charterSchool' },
    { key: 'private-school', label: 'Private school', county: 'privateSchool' },
    { key: 'childcare', label: 'Childcare and preschool', osm: ['nwr["amenity"~"^(childcare|kindergarten)$"]'] },
    { key: 'college', label: 'College and university', osm: ['nwr["amenity"~"^(college|university)$"]'] }
  ] },
  { key: 'parks', label: 'Parks and outdoors', priority: 1, subs: [
    { key: 'park', label: 'Park', county: 'municipalPark' },
    { key: 'county-park', label: 'County park', county: 'countyPark' },
    { key: 'playground', label: 'Playground', osm: ['nwr["leisure"="playground"]'] },
    { key: 'garden', label: 'Garden and nature area', osm: ['nwr["leisure"~"^(garden|nature_reserve)$"]["access"!="private"]'] }
  ] },
  { key: 'waterfront', label: 'Waterfront', priority: 2, subs: [
    { key: 'beach', label: 'Beach access', osm: ['nwr["natural"="beach"]'] },
    { key: 'marina', label: 'Marina', osm: ['nwr["leisure"="marina"]'] },
    { key: 'boat-ramp', label: 'Boat ramp', osm: ['nwr["leisure"="slipway"]'] },
    { key: 'pier', label: 'Pier and boardwalk', osm: ['nwr["man_made"="pier"]'] }
  ] },
  { key: 'pets', label: 'Pets', priority: 2, subs: [
    { key: 'dog-park', label: 'Dog park', osm: ['nwr["leisure"="dog_park"]'] },
    { key: 'vet', label: 'Veterinarian', osm: ['nwr["amenity"="veterinary"]'] },
    { key: 'pet-shop', label: 'Pet shop and grooming', osm: ['nwr["shop"~"^(pet|pet_grooming)$"]'] }
  ] },
  { key: 'fitness', label: 'Fitness and wellness', priority: 1, subs: [
    { key: 'gym', label: 'Gym', osm: ['nwr["leisure"="fitness_centre"]'] },
    { key: 'studio', label: 'Yoga and Pilates', osm: ['nwr["sport"~"yoga|pilates"]'] },
    { key: 'pool', label: 'Public pool', osm: ['nwr["leisure"="swimming_pool"]["access"~"yes|public"]'] },
    { key: 'sports-centre', label: 'Sports centre', osm: ['nwr["leisure"="sports_centre"]'] }
  ] },
  // Healthy living: shops and places people use for a health-focused routine. Counts only; no health claims.
  { key: 'wellness', label: 'Healthy living', priority: 2, subs: [
    { key: 'supplements', label: 'Supplement and vitamin store', osm: ['nwr["shop"~"^(nutrition_supplements|herbalist)$"]'] },
    { key: 'organic-market', label: 'Health-food and organic market', osm: ['nwr["shop"~"^(health_food|organic)$"]', 'nwr["shop"="supermarket"]["organic"~"^(only|yes)$"]'] },
    { key: 'juice-bar', label: 'Juice, smoothie and açaí bar', osm: ['nwr["cuisine"~"juice|smoothie|acai|açaí"]["amenity"~"^(cafe|fast_food|restaurant|ice_cream)$"]', 'nwr["shop"="beverages"]["cuisine"~"juice|smoothie"]'] },
    { key: 'plant-based', label: 'Plant-based eatery', osm: ['nwr["diet:vegan"="only"]', 'nwr["diet:vegetarian"="only"]', 'nwr["cuisine"~"vegan|vegetarian"]["amenity"~"^(cafe|fast_food|restaurant)$"]'] },
    { key: 'spa-recovery', label: 'Spa, sauna and massage', osm: ['nwr["leisure"~"^(sauna|spa)$"]', 'nwr["amenity"~"^(spa|public_bath)$"]', 'nwr["shop"="massage"]'] }
  ] },
  { key: 'racket', label: 'Padel and tennis', priority: 2, subs: [
    { key: 'tennis', label: 'Tennis court', osm: ['nwr["leisure"="pitch"]["sport"~"tennis"]'] },
    { key: 'padel', label: 'Padel court', osm: ['nwr["sport"~"padel"]'] },
    { key: 'pickleball', label: 'Pickleball court', osm: ['nwr["leisure"="pitch"]["sport"~"pickleball"]'] }
  ] },
  { key: 'dining', label: 'Food and drink', priority: 1, subs: [
    { key: 'restaurant', label: 'Restaurant', osm: ['nwr["amenity"="restaurant"]'] },
    { key: 'cafe', label: 'Café', osm: ['nwr["amenity"="cafe"]'] },
    { key: 'bakery', label: 'Bakery', osm: ['nwr["shop"~"^(bakery|pastry)$"]'] },
    { key: 'fast-food', label: 'Quick bite', osm: ['nwr["amenity"~"^(fast_food|ice_cream)$"]'] }
  ] },
  { key: 'nightlife', label: 'Nightlife', priority: 2, subs: [
    { key: 'bar', label: 'Bar and pub', osm: ['nwr["amenity"~"^(bar|pub|biergarten)$"]'] },
    { key: 'nightclub', label: 'Nightclub', osm: ['nwr["amenity"="nightclub"]'] },
    { key: 'live-music', label: 'Live music venue', osm: ['nwr["amenity"="music_venue"]'] }
  ] },
  { key: 'arts', label: 'Arts and culture', priority: 2, subs: [
    { key: 'museum', label: 'Museum', osm: ['nwr["tourism"="museum"]'] },
    { key: 'gallery', label: 'Art gallery', osm: ['nwr["tourism"="gallery"]', 'nwr["shop"="art"]'] },
    { key: 'theatre', label: 'Theatre and concert hall', osm: ['nwr["amenity"~"^(theatre|arts_centre|concert_hall)$"]'] },
    { key: 'cinema', label: 'Cinema', osm: ['nwr["amenity"="cinema"]'] }
  ] },
  { key: 'retail', label: 'Shopping', priority: 2, subs: [
    { key: 'mall', label: 'Shopping centre', osm: ['nwr["shop"~"^(mall|department_store)$"]'] },
    { key: 'fashion', label: 'Fashion and boutiques', osm: ['nwr["shop"~"^(clothes|boutique|shoes|fashion_accessories|bag)$"]'] },
    { key: 'jewelry', label: 'Jewellery and watches', osm: ['nwr["shop"~"^(jewelry|watches)$"]'] },
    { key: 'beauty', label: 'Beauty and cosmetics', osm: ['nwr["shop"~"^(cosmetics|perfumery|beauty)$"]'] },
    { key: 'home', label: 'Home and hardware', osm: ['nwr["shop"~"^(doityourself|hardware|furniture|interior_decoration)$"]'] }
  ] },
  { key: 'coworking', label: 'Coworking', priority: 2, subs: [
    { key: 'coworking', label: 'Coworking space', osm: ['nwr["amenity"="coworking_space"]', 'nwr["office"="coworking"]'] }
  ] },
  { key: 'hotels', label: 'Hotels', priority: 3, subs: [
    { key: 'hotel', label: 'Hotel', osm: ['nwr["tourism"="hotel"]'] },
    { key: 'upscale-hotel', label: '4- and 5-star hotel (OSM stars tag)', osm: ['nwr["tourism"="hotel"]["stars"~"^[45]"]'] }
  ] },
  { key: 'banks', label: 'Banks and ATMs', priority: 1, subs: [
    { key: 'bank', label: 'Bank branch', osm: ['nwr["amenity"="bank"]'] },
    { key: 'atm', label: 'ATM', osm: ['node["amenity"="atm"]'] },
    { key: 'exchange', label: 'Currency exchange and money services', osm: ['nwr["amenity"~"^(bureau_de_change|money_transfer)$"]'] }
  ] },
  { key: 'libraries', label: 'Libraries', priority: 2, subs: [
    { key: 'library', label: 'Public library', county: 'countyLibrary' },
    { key: 'municipal-library', label: 'Municipal library', county: 'municipalLibrary' }
  ] }
];

// Buckets shown on the site (minutes, road network).
export const walkBuckets = [5, 10, 15] as const;
export const driveBuckets = [5, 10, 15, 20] as const;
export const proximityAttribution = '© OpenStreetMap contributors (ODbL) · Miami-Dade County Open Data · routing by OSRM';
export const schoolBoundaryUrl = 'https://www.dadeschools.net/';
