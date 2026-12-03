// Card photos for Lifestyle & Proximity. All are free-licence Unsplash photos (Unsplash License: free commercial
// use, no attribution required; Unsplash+ excluded); we credit the photographer anyway. Each licence was confirmed on
// the photo's Unsplash page. Files: public/lifestyle/{key}-{480|720}.{avif|webp}, 16:9, lazy-loaded.
// These are illustrative category photos: alt text describes the photo itself and never claims it shows a
// specific local place unless the photo page says where it was taken.

export type LifestyleImage = { alt: string; author: string; url: string; place?: string };
const L = (alt: string, author: string, id: string, place?: string): LifestyleImage => ({ alt, author, url: `https://unsplash.com/photos/${id}`, place });

export const lifestyleImages: Record<string, LifestyleImage> = {
  dining: L('Open-air restaurant terrace with a wooden roof, hanging plants and wicker lamps', 'Sebastian Enrique', 'BuSx3CVu2IU', 'Miami'),
  walkability: L('Palm-lined street with Art Deco buildings, café awnings and a wide sidewalk and bike lane', 'Luise and Nic', '4wNO0xVb6BA', 'Miami'),
  coffee: L('Café interior with wooden tables, an industrial ceiling and a coffee counter', 'Petr Sevcovic', 'qE1jxYXiwOA'),
  transit: L('Elevated train passing between tall buildings, seen from below through trees', 'Marek Lumi', 's13te0fDEkA'),
  schools: L('Red-brick school building behind a lawn and trees', 'goodrich kingrey', 'nGlQGJZ-9k8'),
  fitness: L('Bright gym with treadmills facing floor-to-ceiling windows', 'Aalo Lens', 'uYnHRrm63uo'),
  nightlife: L('Dimly lit bar with bottles and glasses on backlit shelves', 'Kenneth Running', 'udPv6ANWQhU'),
  shopping: L('Multi-level shopping centre atrium with balconies, plants and shopfronts', 'Hazel J', 'L_i6fJbTu74'),
  groceries: L('Grocery shelves stacked with oranges, apples, lemons and limes', 'Gemma C', 'stpjHJGqZyw'),
  waterfront: L('Aerial view of Biscayne Bay with a marina, a causeway bridge and the Miami Beach skyline', 'Oskar Kadaksoo', 'T9p8JzWzVNU', 'Biscayne Bay'),
  parks: L('Waterfront walkway lined with palm trees beside residential towers', 'Austin Hervias', 'hla61oF8mto', 'Miami'),
  'healthy-living': L('Glass of green smoothie with a straw and mint beside green apples', 'Giorgi Iremadze', '3OV0ft7mG_o'),
  supplements: L('Orange and lime slices with soft-gel supplements and capsules on a wooden table', 'Madara', '6IfOjsRKtCg'),
  'organic-grocery': L('Market display of leafy greens and vegetables in wicker baskets', 'Scott Warman', 'NpNvI4ilT4A'),
  'healthy-cafes': L('Two açaí bowls topped with banana, berries and granola on a marble table', 'Vicky Ng', 'yIh0i6TYGrs'),
  'pilates-yoga': L('Computer rendering of a bright Pilates studio with rows of reformer machines', 'Maverick Frame', 'GQuXJnv4t60'),
  'recovery-spa': L('Wooden sauna with bench seating, a stone heater and a glass wall', 'Auroom Wellness', 'IXHVsu6n5vA'),
  beauty: L('Softly lit shelves of skincare bottles in a calm hallway', 'Grace Anne Bobadilla', 'uaD-0u_DwQw'),
  business: L('High-rise towers across the water under a blue sky', 'Zoshua Colah', 'X_jVmZDlc5E', 'Miami'),
  healthcare: L('A stethoscope on a light blue background', 'Etactics Inc', 'g3PsF4_y7ZY'),
  childcare: L('Empty wooden playground equipment on a sunny lawn', 'Jonathan Cosens Photography', 'maeiJ4YI93c'),
  padel: L('Aerial view of blue padel courts beside a parking area', 'Bruno Vaccaro Vercellino', 'dFJFwlGtFl0'),
  pets: L('Small dog in a harness exploring a sandy open area', 'Robinson Greig', 'My_XWXWdrnQ'),
  airport: L('Passenger jet parked at an airport gate at sunset', 'Rocker Sta', 'RSYBi_1fhfM'),
  arts: L('Gallery wall with colourful abstract artworks', 'Alina Grubnyak', 'uhHPgq6QFgE'),
  coworking: L('Shared workspace with desks, monitors and task lamps', 'Annie Spratt', 'FSFfEQkd1sc'),
  hotels: L('Rooftop pool with a fountain, loungers and city towers behind', 'Adriana Lozano', 'N_EnjLpCOeU', 'Miami')
};

export const imageSrc = (key: string, w: 480 | 720, ext: 'avif' | 'webp') => `/lifestyle/${key}-${w}.${ext}`;
