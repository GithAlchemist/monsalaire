import type { Lang, Text } from './types';

/** The text in the requested language (French is the reference). */
export const pick = (t: Text | undefined, lang: Lang): string => (t ? (lang === 'en' ? t.en : t.fr) : '');

/**
 * Fills a template from the rules file: {name} is replaced by vars.name, and {n|one|many} picks "one" when vars.n
 * is 1 or less, "many" otherwise. Unknown names are left as they are, so a typo shows on the page and in tests.
 */
export function fill(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)(?:\|([^|}]*)\|([^}]*))?\}/g, (whole, name: string, one?: string, many?: string) => {
    const v = vars[name];
    if (v === undefined) return whole;
    if (one !== undefined) return Number(v) > 1 ? (many ?? '') : one;
    return String(v);
  });
}

/** Number formats of the payslip texts: French spaces and "4 %", or English commas and "4%". */
export function formats(lang: Lang) {
  const loc = lang === 'en' ? 'en-GB' : 'fr-FR';
  return {
    pct: (r: number) => `${(r * 100).toLocaleString(loc, { maximumFractionDigits: 2 })}${lang === 'en' ? '' : ' '}%`,
    fcfa: (n: number) => `${Math.round(n).toLocaleString(loc)} F`,
    /** A plain number with its decimals: 173,33 in French, 173.33 in English. */
    num: (n: number) => n.toLocaleString(loc, { maximumFractionDigits: 2 }),
  };
}
