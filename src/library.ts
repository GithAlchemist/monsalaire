import library from '../sources/sources.json';
import type { Lang } from './i18n';

/**
 * The legal library (sources/sources.json), as the site shows it. Every text has its own page on the site
 * (`/textes/<id>`, `/en/sources/<id>`) with its page-by-page transcription, and the original PDF is served by the
 * site itself (`/sources/originals/<id>.pdf`), so a reader never needs GitHub to check a source.
 */
export interface Doc {
  id: string;
  country: string;
  topic: 'tax' | 'labour' | 'social';
  title: string;
  publisher: string;
  date: string;
  pages?: number;
  /** `text` (text layer of a PDF), `ocr` (scanned PDF) or `html` (web page, kept as the HTML it served). */
  method: string;
  official_page?: string;
  download_url?: string;
  downloaded_on?: string;
  /** A press article, a payroll guide or a foreign body's page, used to cross-check a rule no official text was found for. */
  secondary?: boolean;
  short_fr: string;
  use_fr: string;
  short_en: string;
  use_en: string;
}

export const DOCS = library as Doc[];

export const docOf = (id: string): Doc | undefined => DOCS.find((d) => d.id === id);

/** Address of a text's page on the site, in a language. */
export const docPath = (lang: Lang, id: string) => `${lang === 'en' ? '/en/sources' : '/textes'}/${id}`;

/** Address of the original PDF served by the site; web pages have none (their address of origin is linked instead). */
export const originalPath = (d: Doc): string | null => (d.method === 'html' ? null : `/sources/originals/${d.id}.pdf`);
