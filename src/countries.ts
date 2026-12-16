import type { Text } from './engine/types';

/**
 * The countries of the site. A country is live when its rules file is in src/engine/index.ts (RULESETS); the others
 * show as "coming soon" in the footer, in the order of the plan (Benin, Gabon, Senegal, Côte d'Ivoire).
 * Togo's simulator is at /togo and /en/togo (its explanation and texts keep /comprendre and /textes); every other country
 * has its own: /benin, /en/benin... The root (/ and /en) is the comparison of every live country.
 */
export interface Country {
  code: string;
  /** Address segment: '' for Togo (root), 'benin', 'gabon'... */
  slug: string;
  name: Text;
  /** "au Togo", "au Bénin", "en Côte d'Ivoire" / "in Togo"... */
  in: Text;
  live: boolean;
}

export const COUNTRIES: Country[] = [
  { code: 'TG', slug: '', name: { fr: 'Togo', en: 'Togo' }, in: { fr: 'au Togo', en: 'in Togo' }, live: true },
  { code: 'BJ', slug: 'benin', name: { fr: 'Bénin', en: 'Benin' }, in: { fr: 'au Bénin', en: 'in Benin' }, live: true },
  { code: 'GA', slug: 'gabon', name: { fr: 'Gabon', en: 'Gabon' }, in: { fr: 'au Gabon', en: 'in Gabon' }, live: true },
  { code: 'SN', slug: 'senegal', name: { fr: 'Sénégal', en: 'Senegal' }, in: { fr: 'au Sénégal', en: 'in Senegal' }, live: true },
  { code: 'CI', slug: 'cote-divoire', name: { fr: "Côte d'Ivoire", en: "Côte d'Ivoire" }, in: { fr: "en Côte d'Ivoire", en: "in Côte d'Ivoire" }, live: true },
];

export const LIVE = COUNTRIES.filter((c) => c.live);
export const DEFAULT_COUNTRY = 'TG';

export const countryOf = (code: string): Country => COUNTRIES.find((c) => c.code === code) ?? COUNTRIES[0];
export const isLive = (code: string | null | undefined): code is string => !!code && LIVE.some((c) => c.code === code);
