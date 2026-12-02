// Proximity taxonomy (v1 = P1 categories). Each subcategory is fed by OpenStreetMap tags or a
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
  countyPark: { url: `${COUNTY}/CountyParkCenterpoints_PROS_View_for_ALWAYS_ON/FeatureServer/0`, name: 'NAME', label: 'Miami-Dade County Open Data: County Operated Park' }
};

export const poiCategories: PoiCategory[] = [
  { key: 'transit', label: 'Transit', priority: 1, subs: [
    { key: 'metrorail', label: 'Metrorail', osm: ['node["railway"="station"]["network"~"Metrorail"]', 'node["railway"="station"]["operator"~"Miami-Dade"]["station"!="monorail"]'] },
    { key: 'metromover', label: 'Metromover', osm: ['node["railway"="station"]["station"="monorail"]', 'node["public_transport"="station"]["network"~"Metromover"]'] },
    { key: 'commuter-rail', label: 'Brightline / Tri-Rail', osm: ['node["railway"="station"]["operator"~"Brightline|Tri-Rail|South Florida Regional"]'] },
    { key: 'bus', label: 'Bus and trolley stop', osm: ['node["highway"="bus_stop"]'] },
    { key: 'bike-share', label: 'Bike share', osm: ['node["amenity"="bicycle_rental"]'] }
  ] },
  { key: 'groceries', label: 'Groceries and daily shopping', priority: 1, subs: [
    { key: 'supermarket', label: 'Supermarket', osm: ['nwr["shop"="supermarket"]'] },
    { key: 'grocery', label: 'Grocery and convenience', osm: ['nwr["shop"~"^(convenience|greengrocer|organic|health_food)$"]'] },
    { key: 'mall', label: 'Shopping centre', osm: ['nwr["shop"="mall"]'] },
    { key: 'hardware', label: 'Home and hardware', osm: ['nwr["shop"~"^(doityourself|hardware)$"]'] }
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
    { key: 'dog-park', label: 'Dog park', osm: ['nwr["leisure"="dog_park"]'] },
    { key: 'beach', label: 'Beach access', osm: ['nwr["natural"="beach"]'] },
    { key: 'marina', label: 'Marina', osm: ['nwr["leisure"="marina"]'] }
  ] },
  { key: 'fitness', label: 'Fitness and wellness', priority: 1, subs: [
    { key: 'gym', label: 'Gym', osm: ['nwr["leisure"="fitness_centre"]'] },
    { key: 'studio', label: 'Yoga and Pilates', osm: ['nwr["sport"~"yoga|pilates"]'] },
    { key: 'pool', label: 'Public pool', osm: ['nwr["leisure"="swimming_pool"]["access"~"yes|public"]'] },
    { key: 'courts', label: 'Tennis and padel', osm: ['nwr["leisure"="pitch"]["sport"~"tennis|padel"]'] }
  ] },
  { key: 'dining', label: 'Food and drink', priority: 1, subs: [
    { key: 'restaurant', label: 'Restaurant', osm: ['nwr["amenity"="restaurant"]'] },
    { key: 'cafe', label: 'Café and bakery', osm: ['nwr["amenity"="cafe"]', 'nwr["shop"="bakery"]'] },
    { key: 'fast-food', label: 'Quick bite', osm: ['nwr["amenity"="fast_food"]'] },
    { key: 'bar', label: 'Bar', osm: ['nwr["amenity"~"^(bar|pub)$"]'] }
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
export const driveBuckets = [5, 10, 20] as const;
export const proximityAttribution = '© OpenStreetMap contributors (ODbL) · Miami-Dade County Open Data · routing by OSRM';
export const schoolBoundaryUrl = 'https://www.dadeschools.net/';
