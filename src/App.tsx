import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Footer, Header } from './components/Chrome';
import { baseForTargetNet, computePayslip, rulesFor } from './engine';
import { makeFmt } from './format';
import { COUNTRY_PAGES, RouterProvider, useRoute, type Lang, type Page } from './i18n';
import { metaFor } from './seo';
import { Compare } from './views/Compare';
import { Contact } from './views/Contact';
import { Home } from './views/Home';
import { Sources } from './views/Sources';
import { Terms } from './views/Terms';
import { Understand } from './views/Understand';
import { decode, defaultState, encode, toInput, type AppState } from './state';
import { measure, measureOncePerSession, navigationType, openedFromSharedLink } from './measure';

const today = new Date().toISOString().slice(0, 10);
const SIM_KEY = 'monsalaire-simulation';

/** The simulation comes from the link first (shared links), else from this browser's last one, else defaults. */
function initialState(): AppState {
  if (window.location.hash.length > 1) return decode(window.location.hash);
  try {
    const saved = localStorage.getItem(SIM_KEY);
    if (saved) return decode(saved);
  } catch {
    /* storage blocked */
  }
  return decode('');
}

/** One React island per page: the static HTML is rendered with the defaults, the browser then restores the simulation. */
export default function App({ lang, page, country = 'TG' }: { lang: Lang; page: Page; country?: string }) {
  return (
    <RouterProvider lang={lang} page={page} country={country}>
      <Shell />
    </RouterProvider>
  );
}

function Shell() {
  const { page, lang, t, country, setCountry } = useRoute();
  const rules = useMemo(() => rulesFor(today, country), [country]);
  const [s, setS] = useState<AppState>(() => ({ ...defaultState(), country }));
  const [ready, setReady] = useState(false);
  const set = (patch: Partial<AppState>) => setS((prev) => ({ ...prev, ...patch }));

  const computedBase = useMemo(() => (s.mode === 'net' ? baseForTargetNet(s.targetNet, toInput({ ...s, base: 0 }), rules) : s.base), [s, rules]);
  const slip = useMemo(() => computePayslip(toInput({ ...s, base: computedBase }), rules, lang), [s, computedBase, rules, lang]);

  // Read the shared link or the last simulation before the first paint, so the defaults never overwrite it.
  // On a country page the address decides the country; elsewhere the simulation's country is kept.
  useLayoutEffect(() => {
    if (page === 'home' && openedFromSharedLink(window.location.hash, document.referrer, window.location.host, navigationType())) measure('shared_link_open', 'simulator');
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) measureOncePerSession('monsalaire-app-open', 'app_open');
    const init = initialState();
    if (COUNTRY_PAGES.includes(page)) init.country = country;
    else setCountry(init.country);
    setS(init);
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The country picker and the back button change the route: the simulation follows. The work-risk choice is an
  // index into each country's own options (Togo: surcharge, Benin: rate class): it starts again from the first one.
  useEffect(() => {
    setS((prev) => (prev.country === country ? prev : { ...prev, country, workRisk: 0 }));
  }, [country]);

  useEffect(() => {
    if (!ready) return;
    const h = encode(s);
    if (page === 'home') window.history.replaceState(null, '', `${window.location.pathname}#${h}`);
    try {
      localStorage.setItem(SIM_KEY, h);
    } catch {
      /* not remembered */
    }
  }, [s, page, ready]);

  // Audience: one "simulation" per country and page load, once the person has changed the payslip and stopped typing.
  const loaded = useRef<string | null>(null);
  const counted = useRef(new Set<string>());
  useEffect(() => {
    if (!ready || page !== 'home') return;
    const h = encode(s);
    if (loaded.current === null) {
      loaded.current = h;
      return;
    }
    if (h === loaded.current || counted.current.has(s.country)) return;
    const timer = window.setTimeout(() => {
      counted.current.add(s.country);
      measure('simulation', s.country);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [s, page, ready]);

  // A shared link opened in a tab already on the site only changes the hash: read it again.
  useEffect(() => {
    const onHash = () => {
      if (window.location.hash.length > 1 && window.location.hash.slice(1) !== encode(s)) setS({ ...decode(window.location.hash), country });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [s, country]);

  useEffect(() => {
    document.title = metaFor(country, lang, page).title;
  }, [page, lang, country]);

  // What the share menu and the printed or PDF payslip point back to: this page with the simulation in the address.
  const shareUrl = ready && typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}#${encode(s)}` : '';
  const share = {
    url: shareUrl,
    title: t('Ma simulation de salaire', 'My salary simulation'),
    text: `${t('Net à payer', 'Net pay')} : ${makeFmt(lang).fcfa(slip.netPay)}`,
    fileName: `monsalaire-${t('bulletin', 'payslip')}-${Math.round(slip.netPay)}.pdf`,
  };

  return (
    <>
      <Header share={page === 'home' && shareUrl ? share : undefined} />
      <main className="wrap" id="contenu">
        {page === 'compare' && <Compare />}
        {page === 'home' && <Home s={s} set={set} rules={rules} slip={slip} computedBase={computedBase} shareUrl={shareUrl} />}
        {page === 'understand' && <Understand s={s} rules={rules} slip={slip} computedBase={computedBase} />}
        {page === 'sources' && <Sources rules={rules} />}
        {page === 'terms' && <Terms />}
        {page === 'contact' && <Contact />}
      </main>
      <Footer rules={rules} />
    </>
  );
}
