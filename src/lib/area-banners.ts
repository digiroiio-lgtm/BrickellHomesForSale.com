// Editorial photo banners for selected neighbourhood pages (rendered only where an entry exists).
// Photos are free-licence (Unsplash / Pexels licences: free commercial use, no attribution required);
// we credit the photographer anyway. Crops live in public/areas/ (2400×900 desktop, 900×1000 mobile).
import type { AreaKey } from './market-segments';

export type AreaBanner = {
  label: string;
  title: string;
  description: string;
  images: { wide: string; mobile: string; alt: string };
  credit: { author: string; source: string; licence: string; url: string };
};

export const areaBanners: Partial<Record<AreaKey, AreaBanner>> = {
  wynwood: {
    label: 'Arts & design districts',
    title: 'Wynwood & Buena Vista',
    description: 'Murals, galleries and Miami’s creative pulse',
    images: { wide: '/areas/wynwood-buena-vista-wide.webp', mobile: '/areas/wynwood-buena-vista-mobile.webp', alt: 'A colourfully painted bakery on a sunny Wynwood street corner, with bicycles and people outside' },
    credit: { author: 'Daniel', source: 'Unsplash', licence: 'Unsplash License', url: 'https://unsplash.com/photos/i4Iypy_YU3k' }
  },
  edgewater: {
    label: 'Bayfront living',
    title: 'Edgewater',
    description: 'Bay-side towers, skyline views and the arts districts next door',
    images: { wide: '/areas/edgewater-wide.webp', mobile: '/areas/edgewater-mobile.webp', alt: 'Residential towers along Biscayne Bay under a blue sky, seen across the water' },
    credit: { author: 'Following NYC', source: 'Pexels', licence: 'Pexels License', url: 'https://www.pexels.com/photo/sea-shore-in-city-8611579/' }
  },
  beach: {
    label: 'Sun, sand & Deco',
    title: 'Miami Beach',
    description: 'Art Deco streets, lifeguard towers and the Atlantic at the door',
    images: { wide: '/areas/miami-beach-wide.webp', mobile: '/areas/miami-beach-mobile.webp', alt: 'A pink and orange Miami Beach lifeguard tower on wide white sand, with the Atlantic and a soft blue sky beyond' },
    credit: { author: 'Lucas Pelucas', source: 'Unsplash', licence: 'Unsplash License', url: 'https://unsplash.com/photos/nZ8apjORQNg' }
  },
  gables: {
    label: 'Mediterranean revival',
    title: 'Coral Gables',
    description: 'Tree-lined streets, red-tile roofs and the Biltmore on the skyline',
    images: { wide: '/areas/coral-gables-wide.webp', mobile: '/areas/coral-gables-mobile.webp', alt: 'An aerial view over Coral Gables’ tree-lined streets and red-tile-roof homes toward the Biltmore Hotel and its golf course' },
    credit: { author: 'Alexander Wark Feeney', source: 'Unsplash', licence: 'Unsplash License', url: 'https://unsplash.com/photos/2_zGhTtzQII' }
  },
  grove: {
    label: 'Bayside village',
    title: 'Coconut Grove',
    description: 'A leafy village on the bay, with marinas, parks and cafés',
    images: { wide: '/areas/coconut-grove-wide.webp', mobile: '/areas/coconut-grove-mobile.webp', alt: 'An aerial view of Coconut Grove at sunset, with the leafy canopy in front and bayfront towers against an orange and blue sky' },
    credit: { author: 'Adrian Diaz-Sieckel', source: 'Unsplash', licence: 'Unsplash License', url: 'https://unsplash.com/photos/XJ31YIQ74Pg' }
  },
  core: {
    label: 'Financial district',
    title: 'Brickell Financial Core',
    description: 'Towers, offices and Brickell City Centre within a short walk',
    images: { wide: '/areas/brickell-financial-core-wide.webp', mobile: '/areas/brickell-financial-core-mobile.webp', alt: 'An elevated dusk view of Brickell’s financial core, with high-rises around the Brickell City Centre complex and its elevated roadways' },
    credit: { author: 'Felipe Simo', source: 'Unsplash', licence: 'Unsplash License', url: 'https://unsplash.com/photos/HaOKtA3olN0' }
  },
  bay: {
    label: 'Biscayne Bay views',
    title: 'Brickell Bay Side',
    description: 'Bay-front towers with open water views east of Brickell Avenue',
    images: { wide: '/areas/brickell-bay-side-wide.webp', mobile: '/areas/brickell-bay-side-mobile.webp', alt: 'The Brickell skyline seen from Biscayne Bay in warm late light, with the towers reflected in the calm water' },
    credit: { author: 'Sergio Arteaga', source: 'Unsplash', licence: 'Unsplash License', url: 'https://unsplash.com/photos/FaWLxxQvRl0' }
  },
  south: {
    label: 'Towers by the bay',
    title: 'South Brickell',
    description: 'Quieter residential towers between Brickell Avenue and the bay',
    images: { wide: '/areas/south-brickell-wide.webp', mobile: '/areas/south-brickell-mobile.webp', alt: 'A rooftop dusk view across Brickell’s residential towers down to Biscayne Bay, with a curved balcony tower in the foreground' },
    credit: { author: 'Blake Connally', source: 'Unsplash', licence: 'Unsplash License', url: 'https://unsplash.com/photos/gQvoSVg3Sf4' }
  },
  river: {
    label: 'Life on the river',
    title: 'Brickell River Side',
    description: 'The Miami River, the river walk and towers at Brickell’s northern edge',
    images: { wide: '/areas/brickell-river-side-wide.webp', mobile: '/areas/brickell-river-side-mobile.webp', alt: 'The Miami River at water level, with the Metrorail bridge curving over the riverbank and Brickell towers under a blue sky' },
    credit: { author: 'Walter Martin', source: 'Unsplash', licence: 'Unsplash License', url: 'https://unsplash.com/photos/cEGF2Q3E4kc' }
  },
  west: {
    label: 'Urban & connected',
    title: 'West Brickell',
    description: 'Metrorail, mid-rise streets and Brickell access for less',
    images: { wide: '/areas/west-brickell-wide.webp', mobile: '/areas/west-brickell-mobile.webp', alt: 'The elevated Metrorail tracks and Brickell station running between mid-rise and high-rise buildings in West Brickell' },
    credit: { author: 'Guido Coppa', source: 'Unsplash', licence: 'Unsplash License', url: 'https://unsplash.com/photos/TAMrAR7C9PI' }
  },
  aventura: {
    label: 'Intracoastal living',
    title: 'Aventura',
    description: 'Condo towers along the Intracoastal, marinas and shopping nearby',
    images: { wide: '/areas/aventura-wide.webp', mobile: '/areas/aventura-mobile.webp', alt: 'An aerial view up the Intracoastal Waterway past a bascule bridge toward a line of waterfront condo towers' },
    credit: { author: 'Michel Reyes', source: 'Unsplash', licence: 'Unsplash License', url: 'https://unsplash.com/photos/uiJjqRRFAFw' }
  },
  keyb: {
    label: 'Island escape',
    title: 'Key Biscayne',
    description: 'An island village with beaches, parks and the Cape Florida lighthouse',
    images: { wide: '/areas/key-biscayne-wide.webp', mobile: '/areas/key-biscayne-mobile.webp', alt: 'The white Cape Florida Lighthouse on Key Biscayne rising above palms and dune grass under a cloud-streaked blue sky' },
    credit: { author: 'Quick PS', source: 'Unsplash', licence: 'Unsplash License', url: 'https://unsplash.com/photos/AyupIb9O3Nc' }
  },
  sunny: {
    label: 'Oceanfront towers',
    title: 'Sunny Isles Beach',
    description: 'Resort-style towers on a long stretch of Atlantic beach',
    images: { wide: '/areas/sunny-isles-beach-wide.webp', mobile: '/areas/sunny-isles-beach-mobile.webp', alt: 'An aerial view of Sunny Isles Beach, where oceanfront condo towers line a long sandy beach beside calm Atlantic water' },
    credit: { author: 'Avi Werde', source: 'Unsplash', licence: 'Unsplash License', url: 'https://unsplash.com/photos/l1cORHsLqZ0' }
  },
  downtown: {
    label: 'Heart of the city',
    title: 'Downtown Miami',
    description: 'Bayfront Park, museums, the arena and Metromover at your door',
    images: { wide: '/areas/downtown-miami-wide.webp', mobile: '/areas/downtown-miami-mobile.webp', alt: 'An aerial view of the Downtown Miami skyline over Biscayne Bay, with the bayfront park, marina and arena in the foreground' },
    credit: { author: 'Alejandro Luengo', source: 'Unsplash', licence: 'Unsplash License', url: 'https://unsplash.com/photos/Ev0Vj_0PPck' }
  },
  key: {
    label: 'Island living',
    title: 'Brickell Key',
    description: 'A quiet island of towers, minutes on foot from the Brickell core',
    images: { wide: '/areas/brickell-key-wide.webp', mobile: '/areas/brickell-key-mobile.webp', alt: 'The channel at Brickell Key at dusk, with the island’s lit condo towers on the right and dark glass towers on the left under a purple sky' },
    credit: { author: 'ronan colin', source: 'Unsplash', licence: 'Unsplash License', url: 'https://unsplash.com/photos/LTe9k8a8BlA' }
  },
  ues: {
    label: 'MiMo heritage',
    title: 'Upper East Side',
    description: 'Mid-century Biscayne Boulevard, bayside streets and historic districts',
    images: { wide: '/areas/upper-east-side-wide.webp', mobile: '/areas/upper-east-side-mobile.webp', alt: 'The 1950s MiMo-style New Yorker Hotel on Biscayne Boulevard, with turquoise doors, an open staircase and a vintage neon sign' },
    credit: { author: 'Hector Falcon', source: 'Unsplash', licence: 'Unsplash License', url: 'https://unsplash.com/photos/Zs2Xpn31hzE' }
  },
  roads: {
    label: 'Under the canopy',
    title: 'The Roads',
    description: 'Leafy, low-rise streets of houses right next to Brickell',
    images: { wide: '/areas/the-roads-wide.webp', mobile: '/areas/the-roads-mobile.webp', alt: 'A quiet Miami residential street under a dense canopy of mature shade trees, with cars parked along the curb' },
    credit: { author: 'Faith Crabtree', source: 'Unsplash', licence: 'Unsplash License', url: 'https://unsplash.com/photos/6ROWaq9mdew' }
  },
  midtown: {
    label: 'Design District',
    title: 'Midtown & Design District',
    description: 'Galleries, public art and boutiques, with mid-rise towers next door',
    images: { wide: '/areas/midtown-design-district-wide.webp', mobile: '/areas/midtown-design-district-mobile.webp', alt: 'A street in Miami’s Design District under an overcast sky, with a bright yellow “Design District” wall behind trees and a white-and-magenta building with large circular cut-outs' },
    credit: { author: 'Daniel', source: 'Unsplash', licence: 'Unsplash License', url: 'https://unsplash.com/photos/hyYjAg6l57M' }
  }
};
