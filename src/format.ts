import type { Ref, Rules } from './engine';
import { useRoute, type Lang } from './i18n';
import { docPath } from './library';

/** Number and date formats for a language: French spaces (250 000) or English commas (250,000). */
export function makeFmt(lang: Lang) {
  const loc = lang === 'en' ? 'en-GB' : 'fr-FR';
  const nf = new Intl.NumberFormat(loc, { maximumFractionDigits: 0 });
  const money = (n: number) => nf.format(Math.round(n));
  return {
    money,
    fcfa: (n: number) => `${money(n)} F`,
    /** A plain number with its decimals: 173,33 in French, 173.33 in English. */
    num: (n: number) => n.toLocaleString(loc, { maximumFractionDigits: 2 }),
    pct: (r: number, digits = 2) => `${(r * 100).toLocaleString(loc, { maximumFractionDigits: digits })}${lang === 'en' ? '' : '\u00a0'}%`,
    date: (iso: string) => new Date(iso).toLocaleDateString(loc, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
    monthLabel: (d = new Date()) => {
      const s = d.toLocaleDateString(loc, { month: 'long', year: 'numeric' });
      return s.charAt(0).toUpperCase() + s.slice(1);
    },
  };
}

export type Fmt = ReturnType<typeof makeFmt>;

export function useFmt(): Fmt {
  return makeFmt(useRoute().lang);
}

export const parseMoney = (s: string) => {
  const digits = s.replace(/[^\d]/g, '');
  return digits ? Math.min(Number(digits), 999_999_999) : 0;
};

/** Link to the page of the text on the site, at the cited page (each page of a transcription is anchored #page-25). */
export function refUrl(rules: Rules, ref: Ref | undefined, lang: Lang): string | null {
  if (!ref || !rules.sources[ref.source]) return null;
  const path = docPath(lang, ref.source);
  return ref.page ? `${path}#page-${ref.page}` : path;
}

/** Article references are stored in French ("art. 122 à 124"); English pages read "art. 122 to 124". */
/** French words that article references may carry, and their English (the rules files write references in French). */
const ARTICLE_EN: [RegExp, string][] = [
  [/\s+à\s+/g, ' to '],
  [/Code de sécurité sociale/g, 'Social Security Code'],
  [/loi de finances (\d{4})/g, '$1 finance law'],
  [/taux au 1er janvier (\d{4})/g, 'rates at 1 January $1'],
  [/Ministère des Affaires sociales/g, 'Ministry of Social Affairs'],
  [/^CGI /, 'tax code '],
];

export function articleLabel(article: string, lang: Lang): string {
  return lang === 'en' ? ARTICLE_EN.reduce((s, [re, to]) => s.replace(re, to), article) : article;
}

export function refLabel(rules: Rules, lang: Lang, ref?: Ref): string | null {
  if (!ref) return null;
  const src = rules.sources[ref.source];
  if (!src) return null;
  const title = lang === 'en' && src.title_en ? src.title_en : src.title;
  return `${title}, ${articleLabel(ref.article, lang)}${ref.page ? `, p. ${ref.page}` : ''}`;
}
