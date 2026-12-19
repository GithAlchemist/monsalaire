import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AccountButton } from './Account';
import { COUNTRIES, countryOf, LIVE } from '../countries';
import { RULESETS } from '../engine';
import type { Rules } from '../engine';
import { useFmt } from '../format';
import { useTheme, type Theme } from '../hooks';
import { Link, PATHS, useRoute, type Lang, type Page } from '../i18n';
import { acontaLink } from '../seo';
import { measure } from '../measure';
import { Icon } from './fields';

export const REPO = 'https://github.com/GithAlchemist/monsalaire';
export const CONTACT = 'monsalaire@aconta.io';
export const CREATOR = 'https://kevin.aconta.io';

/** The brand: Africa symbol and wordmark, each with a light version for the dark theme. */
export function Logo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  return (
    <span className={`logo logo-${size}`}>
      <img className="only-light" src="/brand/symbol.png" alt="" />
      <img className="only-dark" src="/brand/symbol-dark.png" alt="" />
      <img className="only-light wm" src="/brand/wordmark.png" alt="monsalaire" />
      <img className="only-dark wm" src="/brand/wordmark-dark.png" alt="monsalaire" />
    </span>
  );
}

/** "par Aconta": the publisher's signature, a plain link to aconta.io. */
export function ByAconta({ place, className = '' }: { place: string; className?: string }) {
  const { t } = useRoute();
  return (
    <a className={`by-aconta ${className}`} href={acontaLink(place)} target="_blank" rel="noopener" title={t('Visiter aconta.io', 'Visit aconta.io')}>
      <span>{t('par', 'by')}</span>
      <img className="only-light" src="/brand/aconta-logo.png" alt="Aconta" width="80" height="24" />
      <img className="only-dark" src="/brand/aconta-logo-dark.png" alt="Aconta" width="80" height="24" />
    </a>
  );
}

export function LangSwitch({ compact }: { compact?: boolean }) {
  const { lang, page, t, altHref } = useRoute();
  const other: Lang = lang === 'fr' ? 'en' : 'fr';
  // An article page links to its translation, or to the articles in the other language when there is none.
  if (altHref)
    return (
      <a href={altHref} className={`btn lang-btn${compact ? ' icon' : ''}`} hrefLang={other} lang={other} title={t('Read in English', 'Lire en français')}>
        <Icon.globe />
        <span>{other === 'en' ? 'EN' : 'FR'}</span>
      </a>
    );
  return (
    <Link to={page} lang={other} className={`btn lang-btn${compact ? ' icon' : ''}`} hrefLang={other} title={t('Read in English', 'Lire en français')}>
      <Icon.globe />
      <span>{other === 'en' ? 'EN' : 'FR'}</span>
    </Link>
  );
}

export type ShareInfo = { url: string; title: string; text: string; fileName: string };

/** "Partager": copy (or share) the link, print, or share as PDF; the PDF and the print carry the way back. */
function ShareMenu({ share }: { share: ShareInfo }) {
  const { t, lang } = useRoute();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);
  const flash = (m: string) => {
    setNote(m);
    setTimeout(() => setNote(''), 2000);
  };
  const touch = typeof window !== 'undefined' && !!navigator.share && window.matchMedia('(pointer: coarse)').matches;
  const link = async () => {
    setOpen(false);
    try {
      if (touch) {
        await navigator.share({ title: share.title, text: share.text, url: share.url });
        measure('share', 'simulator/native');
      } else {
        await navigator.clipboard.writeText(share.url);
        measure('share', 'simulator/link');
        flash(t('Lien copié', 'Link copied'));
      }
    } catch {
      /* share sheet closed or clipboard blocked */
    }
  };
  const pdf = async () => {
    setOpen(false);
    flash(t('PDF en cours…', 'Making the PDF…'));
    try {
      const { payslipPdf } = await import('../pdf');
      const r = await payslipPdf({ url: share.url, fileName: share.fileName, title: share.title, lang, linkText: t('Revoir cette simulation sur monsalaire.aconta.io', 'Open this simulation again on monsalaire.aconta.io') });
      if (r === 'saved') measure('share', 'simulator/pdf');
      flash(r === 'saved' ? t('PDF enregistré', 'PDF saved') : '');
    } catch {
      flash(t('Le PDF n’a pas pu être créé', 'The PDF could not be made'));
    }
  };
  return (
    <div className="share-menu" ref={box}>
      <button type="button" className="btn has-label" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)} aria-label={t('Partager cette simulation', 'Share this simulation')}>
        <Icon.share />
        <span className="label-md">{note || t('Partager', 'Share')}</span>
      </button>
      {open && (
        <div className="share-pop" role="menu">
          <a role="menuitem" href={`https://wa.me/?text=${encodeURIComponent(`${share.text} ${share.url}`)}`} target="_blank" rel="noopener" onClick={() => {
              measure('share', 'simulator/whatsapp');
              setOpen(false);
            }}>
            <Icon.whatsapp />
            <span>
              <b>{t('Envoyer sur WhatsApp', 'Send on WhatsApp')}</b>
              <small>{t('Le net et le lien vers la simulation', 'The net pay and the link to the simulation')}</small>
            </span>
          </a>
          <button type="button" role="menuitem" onClick={link}>
            <Icon.link />
            <span>
              <b>{touch ? t('Partager le lien', 'Share the link') : t('Copier le lien', 'Copy the link')}</b>
              <small>{t('La simulation s’ouvre avec vos chiffres', 'Opens the simulation with your figures')}</small>
            </span>
          </button>
          <button type="button" role="menuitem" onClick={() => { setOpen(false); window.print(); }}>
            <Icon.print />
            <span>
              <b>{t('Imprimer', 'Print')}</b>
              <small>{t('Le bulletin, avec le lien pour y revenir', 'The payslip, with the link back to it')}</small>
            </span>
          </button>
          <button type="button" role="menuitem" onClick={pdf}>
            <Icon.pdf />
            <span>
              <b>{touch ? t('Partager en PDF', 'Share as PDF') : t('Télécharger en PDF', 'Download as PDF')}</b>
              <small>{t('Un fichier avec un lien qui rouvre la simulation', 'A file with a link that reopens the simulation')}</small>
            </span>
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Phones and tablets: the pages sit behind a menu button at the top left instead of a row of links. The menu also
 * carries the theme and the source code, whose buttons have no room in the header on a phone.
 */
/**
 * The page menu on tablets and phones: a panel that slides in from the left over half the screen, the rest dimmed.
 * Rendered in <body>, outside the header, whose backdrop filter would otherwise trap a fixed element.
 */
function PageMenu({ nav, theme, nextTheme, themeLabel }: { nav: { to: Page; label: string }[]; theme: Theme; nextTheme: () => void; themeLabel: string }) {
  const { t, page } = useRoute();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!open) return;
    const keys = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key !== 'Tab' || !panel.current) return;
      // Keep the focus inside the drawer: Tab wraps from the last element to the first, and back.
      const items = [...panel.current.querySelectorAll<HTMLElement>('a, button')];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    // A tablet turned to landscape loses the menu button: close the drawer rather than leave the page locked.
    const wide = window.matchMedia('(min-width: 981px)');
    const onWide = () => wide.matches && setOpen(false);
    wide.addEventListener('change', onWide);
    document.addEventListener('keydown', keys);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel.current?.querySelector<HTMLElement>('a, button')?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener('keydown', keys);
      wide.removeEventListener('change', onWide);
      document.body.style.overflow = overflow;
      toggle.current?.focus({ preventScroll: true });
    };
  }, [open]);
  const close = () => setOpen(false);
  const pages: { to: Page; label: string }[] = [...nav, { to: 'contact', label: t('Contact', 'Contact') }];
  return (
    <div className="page-menu">
      <button ref={toggle} type="button" className="btn icon" aria-expanded={open} aria-controls="page-menu" onClick={() => setOpen(!open)} aria-label={t('Menu', 'Menu')}>
        <Icon.menu />
      </button>
      {mounted &&
        createPortal(
          <div className={`drawer${open ? ' open' : ''}`} inert={!open}>
            <div className="drawer-scrim" onClick={close} aria-hidden="true" />
            <nav id="page-menu" ref={panel} className="drawer-panel" role="dialog" aria-modal="true" aria-label={t('Menu des pages', 'Page menu')}>
              <div className="drawer-head">
                <span>{t('Menu', 'Menu')}</span>
                <button type="button" className="drawer-x" onClick={close} aria-label={t('Fermer le menu', 'Close the menu')}>
                  <Icon.x />
                </button>
              </div>
              <ul className="drawer-links">
                {pages.map((n) => (
                  <li key={n.to}>
                    <Link to={n.to} aria-current={page === n.to ? 'page' : undefined} onClick={close}>
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="drawer-foot">
                <button type="button" onClick={nextTheme}>
                  {theme === 'light' ? <Icon.sun /> : theme === 'dark' ? <Icon.moon /> : <Icon.auto />}
                  <span>{themeLabel}</span>
                </button>
                <a href={REPO} target="_blank" rel="noreferrer">
                  <Icon.github />
                  <span>{t('Code source', 'Source code')}</span>
                </a>
              </div>
            </nav>
          </div>,
          document.body,
        )}
    </div>
  );
}

export function Header({ share }: { share?: ShareInfo }) {
  const { t, page } = useRoute();
  const [theme, setTheme] = useTheme();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const next: Record<Theme, Theme> = { system: 'light', light: 'dark', dark: 'system' };
  const label: Record<Theme, string> = {
    system: t('Thème : celui de l’appareil', 'Theme: system'),
    light: t('Thème : clair', 'Theme: light'),
    dark: t('Thème : sombre', 'Theme: dark'),
  };
  const nav: { to: Page; label: string }[] = [
    { to: 'compare', label: t('Comparer', 'Compare') },
    { to: 'home', label: t('Simulateur', 'Simulator') },
    { to: 'understand', label: t('Comprendre', 'How it works') },
    { to: 'articles', label: t('Articles', 'Articles') },
    { to: 'sources', label: t('Les textes', 'Sources') },
  ];
  return (
    <header className={`header${scrolled ? ' scrolled' : ''}`}>
      <div className="wrap header-in">
        <Link to="compare" className="brand" aria-label={t('monsalaire, accueil', 'monsalaire, home')}>
          <Logo />
        </Link>
        <ByAconta place="header" className="h-by" />
        <nav className="nav" aria-label={t('Pages', 'Pages')}>
          {nav.map((n) => (
            <Link key={n.to} to={n.to} aria-current={page === n.to ? 'page' : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="h-start">
          <PageMenu nav={nav} theme={theme} nextTheme={() => setTheme(next[theme])} themeLabel={label[theme]} />
          {share && <ShareMenu share={share} />}
        </div>
        <div className="header-actions">
          <AccountButton />
          <LangSwitch />
          <button type="button" className="btn icon hide-xs" onClick={() => setTheme(next[theme])} aria-label={label[theme]} title={label[theme]}>
            {theme === 'light' ? <Icon.sun /> : theme === 'dark' ? <Icon.moon /> : <Icon.auto />}
          </button>
          <a className="btn icon hide-xs" href={REPO} target="_blank" rel="noreferrer" aria-label={t('Code source sur GitHub', 'Source code on GitHub')}>
            <Icon.github />
          </a>
        </div>
      </div>
    </header>
  );
}

/** When each live country's rules were last checked against its texts: one date per country, not Togo's for all. */
const VERIFIED: Record<string, string> = Object.fromEntries(RULESETS.map((r) => [r.country, r.verified_on]));

export function Footer({ rules }: { rules: Pick<Rules, 'version' | 'verified_on'> & { country?: string } }) {
  const { t, lang, page } = useRoute();
  const rss = `${PATHS[lang].articles}/rss.xml`;
  const { date } = useFmt();
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="f-grid">
          <div className="f-brand">
            <Link to="compare" className="brand" aria-label="monsalaire">
              <Logo size="lg" />
            </Link>
            <div className="f-brand-text">
              <p className="tagline">{t('Les salaires en perspective.', 'Salaries in perspective.')}</p>
              <p>{t('Le bulletin de paie, calculé sous vos yeux et expliqué ligne par ligne. Libre, gratuit, sans compte.', 'Your payslip, worked out as you type and explained line by line. Free, open source, no sign-up.')}</p>
            </div>
            <div className="f-brand-side">
              <p className="f-meta">
                {page === 'compare' || !rules.country
                  ? t(`${LIVE.length} pays, règles vérifiées pays par pays`, `${LIVE.length} countries, rules checked country by country`)
                  : `${t('Règles', 'Rules')} ${countryOf(rules.country).name[lang]} ${rules.version} · ${t('vérifiées le', 'checked on')} ${date(rules.verified_on)}`}
              </p>
              <div className="f-actions">
                <LangSwitch />
                <ThemeButton />
              </div>
            </div>
          </div>
          <div>
            <h3>{t('Simulateur', 'Simulator')}</h3>
            <ul>
              <li>
                <Link to="compare">{t('Comparer les pays', 'Compare countries')}</Link>
              </li>
              <li>
                <Link to="home">{t('Calculer mon salaire', 'Calculate my pay')}</Link>
              </li>
              <li>
                <Link to="understand">{t('Comprendre le calcul', 'How it’s calculated')}</Link>
              </li>
              <li>
                <Link to="sources">{t('Les textes officiels', 'Official texts')}</Link>
              </li>
            </ul>
          </div>
          <div>
            <h3>{t('Articles', 'Articles')}</h3>
            <ul>
              <li>
                <Link to="articles">{t('Derniers articles', 'Latest articles')}</Link>
              </li>
              <li>
                <a href={`${PATHS[lang].articles}#themes`}>{t('Par thème', 'By theme')}</a>
              </li>
              <li>
                <a href={rss} type="application/rss+xml">
                  {t('Flux RSS', 'RSS feed')}
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3>{t('Pays', 'Countries')}</h3>
            <ul>
              {COUNTRIES.map((c) =>
                c.live ? (
                  <li key={c.code}>
                    <Link to="home" country={c.code}>
                      {lang === 'en' ? c.name.en : c.name.fr}
                    </Link>
                    {VERIFIED[c.code] && (
                      <small className="f-verified">
                        {t('vérifié le', 'checked on')} {date(VERIFIED[c.code])}
                      </small>
                    )}
                  </li>
                ) : (
                  <li key={c.code}>
                    {lang === 'en' ? c.name.en : c.name.fr} <span className="pill">{t('bientôt', 'coming soon')}</span>
                  </li>
                ),
              )}
              <li>
                <Link to="contact">{t('Proposer un pays', 'Suggest a country')}</Link>
              </li>
            </ul>
          </div>
          <div>
            <h3>{t('Projet libre', 'Open source')}</h3>
            <ul>
              <li>
                <a href={REPO} target="_blank" rel="noreferrer">
                  {t('Code source', 'Source code')}
                </a>
              </li>
              <li>
                <a href={`${REPO}/blob/main/CONTRIBUTING.md`} target="_blank" rel="noreferrer">
                  {t('Contribuer', 'Contribute')}
                </a>
              </li>
              <li>
                <Link to="contact">{t('Signaler une règle fausse', 'Report an incorrect rule')}</Link>
              </li>
              <li>
                <a href={`${REPO}#roadmap`} target="_blank" rel="noreferrer">
                  {t('Feuille de route', 'Roadmap')}
                </a>
              </li>
              <li>
                <a href={`${REPO}/blob/main/LICENSE`} target="_blank" rel="noreferrer">
                  {t('Licence MIT', 'MIT licence')}
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3>{t('Autres projets', 'Other projects')}</h3>
            <ul>
              <li>
                <a className="f-project" href={acontaLink('footer')} target="_blank" rel="noopener">
                  <img src="/brand/aconta-emblem.png" alt="" width="18" height="18" />
                  <span>
                    <b>aconta.io</b>
                    <small>{t('Le suivi de l’argent des petites entreprises, sans cahier ni Excel.', 'Keep track of your small business’s money, no notebook or spreadsheet needed.')}</small>
                  </span>
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3>{t('À savoir', 'Legal')}</h3>
            <ul>
              <li>
                <Link to="terms">{t("Conditions d'utilisation", 'Terms of use')}</Link>
              </li>
              <li>
                <Link to="terms">{t('Confidentialité', 'Privacy')}</Link>
              </li>
              <li>
                <Link to="contact">{t('Nous écrire', 'Contact us')}</Link>
              </li>
              <li>
                <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
              </li>
              <li className="f-note">{t('Simulateur sans compte ni cookie : vos montants restent dans votre navigateur.', 'The simulator needs no account or cookie: your figures stay in your browser.')}</li>
            </ul>
          </div>
        </div>
        <div className="f-bottom">
          <span>
            © 2026 monsalaire · {t('projet libre sous licence MIT', 'open source under the MIT licence')} · <ByAconta place="footer-bottom" /> ·{' '}
            {t('créé par', 'created by')}{' '}
            <a className="f-creator" href={CREATOR} target="_blank" rel="author noopener">
              Kévin
            </a>
          </span>
          <span>{t('Simulation indicative : elle ne remplace pas le bulletin de votre employeur.', 'This is an estimate, not your employer’s payslip.')}</span>
        </div>
      </div>
    </footer>
  );
}

function ThemeButton() {
  const { t } = useRoute();
  const [theme, setTheme] = useTheme();
  const next: Record<Theme, Theme> = { system: 'light', light: 'dark', dark: 'system' };
  const label: Record<Theme, string> = {
    system: t('Thème : celui de l’appareil', 'Theme: system'),
    light: t('Thème : clair', 'Theme: light'),
    dark: t('Thème : sombre', 'Theme: dark'),
  };
  return (
    <button type="button" className="btn" onClick={() => setTheme(next[theme])} aria-label={label[theme]}>
      {theme === 'light' ? <Icon.sun /> : theme === 'dark' ? <Icon.moon /> : <Icon.auto />}
      <span>{label[theme].split(': ').pop()?.split(' : ').pop()}</span>
    </button>
  );
}
