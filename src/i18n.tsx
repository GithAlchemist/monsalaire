import { createContext, useCallback, useContext, useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import { DEFAULT_COUNTRY, LIVE, countryOf } from './countries';

export type Lang = 'fr' | 'en';
export type Page = 'compare' | 'home' | 'understand' | 'articles' | 'sources' | 'terms' | 'contact';

/**
 * Every page has a French and an English address. French lives at the root, English under /en. The root is the
 * comparison of every country (compare); the simulator pages listed here are Togo's (its simulator lives at /togo).
 */
export const PATHS: Record<Lang, Record<Page, string>> = {
  fr: { compare: '/', home: '/togo', understand: '/comprendre', articles: '/articles', sources: '/textes', terms: '/conditions', contact: '/contact' },
  en: { compare: '/en', home: '/en/togo', understand: '/en/understand', articles: '/en/articles', sources: '/en/sources', terms: '/en/terms', contact: '/en/contact' },
};

/**
 * Pages drawn by the React app (src/App.tsx), built by src/pages/[...path].astro and switched without reloading.
 * The articles live in static Astro pages (src/pages/articles, src/pages/en/articles): links to them always load.
 */
export const APP_PAGES: Page[] = ['compare', 'home', 'understand', 'sources', 'terms', 'contact'];

/** Pages that belong to a country: each live country has its own (Togo at the root, Benin under /benin...). */
export const COUNTRY_PAGES: Page[] = ['home', 'understand', 'sources'];

/** Address of a page in a language, for a country (country pages) or for the whole site (the others). */
export function pathOf(lang: Lang, page: Page, country: string = DEFAULT_COUNTRY): string {
  const slug = countryOf(country).slug;
  if (!slug || !COUNTRY_PAGES.includes(page)) return PATHS[lang][page];
  const base = lang === 'en' ? `/en/${slug}` : `/${slug}`;
  return page === 'home' ? base : `${base}${PATHS[lang][page].replace(/^\/en/, '')}`;
}

/** Language, page and, for a country page, its country. */
export function parsePath(pathname: string): { lang: Lang; page: Page; country?: string } {
  const p = pathname.replace(/\/+$/, '') || '/';
  for (const lang of ['en', 'fr'] as Lang[]) {
    for (const page of Object.keys(PATHS[lang]) as Page[]) {
      for (const c of LIVE) {
        if (pathOf(lang, page, c.code) === p) return { lang, page, country: COUNTRY_PAGES.includes(page) ? c.code : undefined };
      }
    }
  }
  return { lang: p.startsWith('/en') ? 'en' : 'fr', page: 'compare' };
}

const LANG_KEY = 'monsalaire-lang';

interface Route {
  lang: Lang;
  page: Page;
  /** Country of the simulation: from the address on a country page, else the last one used. */
  country: string;
}

/**
 * Every page is rendered to static HTML at build time with its language, page and country, then hydrated in the
 * browser. The first-visit language redirect runs in an inline script of the page head (see src/layouts/Base.astro),
 * before anything is painted.
 */
interface Ctx extends Route {
  /** False on the static article pages: every internal link is then a plain page load. */
  spa: boolean;
  /** Address of this page in the other language, when it is not the other language's version of `page` (articles). */
  altHref?: string;
  go: (page: Page, lang?: Lang, country?: string) => void;
  href: (page: Page, lang?: Lang, country?: string) => string;
  /** Change the country of the simulation without moving (pages that belong to no country). */
  setCountry: (country: string) => void;
  t: (fr: string, en: string) => string;
}

const RouteContext = createContext<Ctx | null>(null);

export function RouterProvider({
  lang,
  page,
  country = DEFAULT_COUNTRY,
  spa = true,
  altHref,
  children,
}: {
  lang: Lang;
  page: Page;
  country?: string;
  spa?: boolean;
  altHref?: string;
  children: ReactNode;
}) {
  const [route, setRoute] = useState<Route>({ lang, page, country });

  useEffect(() => {
    if (!spa) return;
    const onPop = () => {
      const r = parsePath(window.location.pathname);
      setRoute((prev) => ({ lang: r.lang, page: r.page, country: r.country ?? prev.country }));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [spa]);

  useEffect(() => {
    document.documentElement.lang = route.lang;
    try {
      localStorage.setItem(LANG_KEY, route.lang);
    } catch {
      /* not remembered: fine */
    }
  }, [route.lang]);

  const href = useCallback((page: Page, lang?: Lang, country?: string) => pathOf(lang ?? route.lang, page, country ?? route.country), [route]);

  const go = useCallback(
    (page: Page, lang?: Lang, country?: string) => {
      const l = lang ?? route.lang;
      const c = country ?? route.country;
      // The simulation lives in the hash of the home page: keep it when switching language or country on the home page.
      const keepHash = page === 'home' && route.page === 'home' ? window.location.hash : '';
      window.history.pushState(null, '', pathOf(l, page, c) + keepHash);
      setRoute({ lang: l, page, country: c });
      if (page !== route.page) window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [route],
  );

  const setCountry = useCallback((country: string) => setRoute((prev) => (prev.country === country ? prev : { ...prev, country })), []);

  const t = useCallback((fr: string, en: string) => (route.lang === 'en' ? en : fr), [route.lang]);

  return <RouteContext.Provider value={{ ...route, spa, altHref, go, href, setCountry, t }}>{children}</RouteContext.Provider>;
}

export function useRoute(): Ctx {
  const c = useContext(RouteContext);
  if (!c) throw new Error('useRoute outside RouterProvider');
  return c;
}

/** Internal link: a real <a href> (works without JavaScript, opens in a new tab), handled by the router on click. */
export function Link({
  to,
  lang,
  country,
  className,
  children,
  onClick,
  ...rest
}: {
  to: Page;
  lang?: Lang;
  country?: string;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
  'aria-current'?: 'page';
  hrefLang?: string;
  title?: string;
}) {
  const { go, href, spa } = useRoute();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    // Pages outside the React app (articles), or any link from an article page: let the browser load the page.
    if (!spa || !APP_PAGES.includes(to)) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onClick?.();
    go(to, lang, country);
  };
  return (
    <a href={href(to, lang, country)} className={className} onClick={handle} {...rest}>
      {children}
    </a>
  );
}

