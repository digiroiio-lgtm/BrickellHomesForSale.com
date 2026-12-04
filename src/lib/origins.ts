// Where a buyer is buying from. Kept tiny: the inquiry form (client) and the API import it.
export const origins = ['new-york', 'chicago', 'canada', 'turkiye', 'other-us', 'other-abroad'] as const;
export type Origin = (typeof origins)[number];
