import { site } from './site';

/**
 * Central locale configuration. The site is English-only today; every page still declares its
 * language alternates so a translated edition can be added by extending `locales` (plus its routes)
 * without touching page code.
 */
export type Locale = { code: string; hreflang: string; ogLocale: string; bcp47: string; prefix: string };

export const locales: Locale[] = [{ code: 'en', hreflang: 'en', ogLocale: 'en_US', bcp47: 'en-US', prefix: '' }];
export const defaultLocale: Locale = locales[0];

/** Absolute URL of a path in the given locale. The default locale has no prefix. */
export const localizedUrl = (path: string, locale: Locale = defaultLocale): string => `${site.origin}${locale.prefix}${path}`;

/** hreflang map for a path: one entry per locale plus x-default (the default locale). */
export function alternatesFor(path: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const l of locales) out[l.hreflang] = localizedUrl(path, l);
  out['x-default'] = localizedUrl(path, defaultLocale);
  return out;
}
