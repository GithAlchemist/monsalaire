import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import type { Lang } from '../i18n';
import { INSTALLED_KEY, SEEN_KEY, SNOOZE_KEY, installKind, isMobileKind, shouldOffer, type InstallKind } from '../install';
import { measure } from '../measure';
import { Icon } from './fields';

/** Chrome, Edge and Samsung Internet's install offer, held back by the head script of src/layouts/Base.astro. */
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };

declare global {
  interface Window {
    __msInstall?: InstallEvent | null;
    /** ?install-preview=..., read by the head script before the app rewrites the address. */
    __msPreview?: string | null;
  }
}

/** Remix Icon paths (same set as src/components/fields.tsx) for the browser buttons the steps point to. */
const Glyph = {
  download: 'M3 19H21V21H3V19ZM13 13.1716L19.0711 7.1005L20.4853 8.51472L12 17L3.51472 8.51472L4.92893 7.1005L11 13.1716V2H13V13.1716Z',
  share: 'M12 2L16.24 6.24L14.83 7.66L13 5.83V15H11V5.83L9.17 7.66L7.76 6.24L12 2ZM5 10H8V12H6V20H18V12H16V10H19C19.55 10 20 10.45 20 11V21C20 21.55 19.55 22 19 22H5C4.45 22 4 21.55 4 21V11C4 10.45 4.45 10 5 10Z',
  add: 'M4 3H20C20.5523 3 21 3.44772 21 4V20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V4C3 3.44772 3.44772 3 4 3ZM5 5V19H19V5H5ZM11 11V7H13V11H17V13H13V17H11V13H7V11H11Z',
  more: 'M4.5 10.5C3.675 10.5 3 11.175 3 12C3 12.825 3.675 13.5 4.5 13.5C5.325 13.5 6 12.825 6 12C6 11.175 5.325 10.5 4.5 10.5ZM19.5 10.5C18.675 10.5 18 11.175 18 12C18 12.825 18.675 13.5 19.5 13.5C20.325 13.5 21 12.825 21 12C21 11.175 20.325 10.5 19.5 10.5ZM12 10.5C11.175 10.5 10.5 11.175 10.5 12C10.5 12.825 11.175 13.5 12 13.5C12.825 13.5 13.5 12.825 13.5 12C13.5 11.175 12.825 10.5 12 10.5Z',
  menu: 'M12 3C11.175 3 10.5 3.675 10.5 4.5C10.5 5.325 11.175 6 12 6C12.825 6 13.5 5.325 13.5 4.5C13.5 3.675 12.825 3 12 3ZM12 18C11.175 18 10.5 18.675 10.5 19.5C10.5 20.325 11.175 21 12 21C12.825 21 13.5 20.325 13.5 19.5C13.5 18.675 12.825 18 12 18ZM12 10.5C11.175 10.5 10.5 11.175 10.5 12C10.5 12.825 11.175 13.5 12 13.5C12.825 13.5 13.5 12.825 13.5 12C13.5 11.175 12.825 10.5 12 10.5Z',
};

const G = ({ d, size = 18 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d={d} />
  </svg>
);

/** A browser button as it looks on screen, inside a step. */
const Key = ({ d, label }: { d: string; label: string }) => (
  <span className="install-key" role="img" aria-label={label}>
    <G d={d} size={16} />
  </span>
);

const read = (store: Storage, key: string) => {
  try {
    return store.getItem(key);
  } catch {
    return null;
  }
};
const write = (store: Storage, key: string, value: string) => {
  try {
    store.setItem(key, value);
  } catch {
    /* private mode: the invitation simply comes back */
  }
};

/**
 * Invitation to install monsalaire as an app. Phones and tablets: a sheet that rises from the bottom of the screen
 * at every visit until the app is installed, with a one-click button on Android and the Share steps on iPhone and
 * iPad. Computers: a small card in a corner, asked again two weeks after "later". Nothing inside the installed app.
 * Mounted on every page by src/layouts/Base.astro; the rules are in src/install.ts.
 */
export default function InstallPrompt({ lang }: { lang: Lang }) {
  const t = (fr: string, en: string) => (lang === 'en' ? en : fr);
  const [kind, setKind] = useState<InstallKind | null>(null);
  const [offer, setOffer] = useState<InstallEvent | null>(null);
  const [due, setDue] = useState(false);
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const [drag, setDrag] = useState(0);
  const done = useRef(false);
  const preview = useRef(false);
  const start = useRef<number | null>(null);
  const sheet = useRef<HTMLElement>(null);

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    // Preview deployments and local runs only: ?install-preview=ios (or android, android-manual, in-app, desktop,
    // desktop-safari) shows that invitation on any device, to check its look.
    const forced = /\.vercel\.app$|^localhost$/.test(location.hostname) ? ((window.__msPreview ?? null) as InstallKind | null) : null;
    const k = forced ?? installKind({ ua: navigator.userAgent, touchPoints: navigator.maxTouchPoints || 0, standalone });
    const snooze = Number(read(localStorage, SNOOZE_KEY));
    const store = forced
      ? { installed: false, seenThisVisit: false, snoozedAt: null }
      : { installed: read(localStorage, INSTALLED_KEY) === '1', seenThisVisit: read(sessionStorage, SEEN_KEY) === '1', snoozedAt: snooze > 0 ? snooze : null };
    if (forced) preview.current = true;
    const installed = () => {
      if (!forced) measure('installed');
      write(localStorage, INSTALLED_KEY, '1');
      done.current = true;
      setOpen(false);
    };
    window.addEventListener('appinstalled', installed);
    if (!shouldOffer(k, store)) return () => window.removeEventListener('appinstalled', installed);
    setKind(k);
    const ready = () => setOffer(window.__msInstall ?? null);
    ready();
    window.addEventListener('ms-installable', ready);
    // Let the page settle first: a phone gets the sheet after a couple of seconds, a computer a little later.
    const timer = window.setTimeout(() => setDue(true), isMobileKind(k) ? 2500 : 8000);
    return () => {
      window.removeEventListener('appinstalled', installed);
      window.removeEventListener('ms-installable', ready);
      window.clearTimeout(timer);
    };
  }, []);

  // Chromium browsers show the invitation only once they offer the install: on Android Chrome, no offer means the
  // app is already installed (or cannot be), and a button that does nothing would be worse than no invitation.
  const needsOffer = kind === 'android' || kind === 'desktop';
  useEffect(() => {
    if (!kind || !due || done.current || (needsOffer && !offer && !preview.current)) return;
    done.current = true;
    write(sessionStorage, SEEN_KEY, '1');
    if (!preview.current) measure('install_offer', kind);
    setOpen(true);
  }, [kind, due, offer, needsOffer]);

  // Mount, then slide in two frames later (so the browser paints the start position); slide out, then unmount.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    if (open) return setMounted(true);
    setShown(false);
    const timer = window.setTimeout(() => setMounted(false), 320);
    return () => window.clearTimeout(timer);
  }, [open]);
  useEffect(() => {
    if (!open || !mounted) return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setShown(true));
    });
    return () => cancelAnimationFrame(frame);
  }, [open, mounted]);

  const mobile = kind !== null && isMobileKind(kind);
  useEffect(() => {
    if (!shown || !mobile) return;
    const keys = (e: KeyboardEvent) => {
      if (e.key === 'Escape') later();
      if (e.key !== 'Tab' || !sheet.current) return;
      const items = [...sheet.current.querySelectorAll<HTMLElement>('button')];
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
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', keys);
    sheet.current?.querySelector<HTMLElement>('.install-go, .install-ok')?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', keys);
    };
  }, [shown, mobile]);

  function later() {
    if (!preview.current) measure('install_answer', 'later');
    if (kind && !isMobileKind(kind)) write(localStorage, SNOOZE_KEY, String(Date.now()));
    setOpen(false);
  }
  function alreadyInstalled(answered = true) {
    if (answered && !preview.current) measure('install_answer', 'already');
    write(localStorage, INSTALLED_KEY, '1');
    setOpen(false);
  }
  async function install() {
    const event = offer ?? window.__msInstall;
    if (!event) return;
    if (kind && !preview.current) measure('install_click', kind);
    await event.prompt();
    const { outcome } = await event.userChoice;
    if (!preview.current) measure('install_choice', outcome);
    // An install offer works once; the browser sends a new one if the person may still install.
    window.__msInstall = null;
    setOffer(null);
    if (outcome === 'accepted') alreadyInstalled(false);
    else {
      if (kind && !isMobileKind(kind)) write(localStorage, SNOOZE_KEY, String(Date.now()));
      setOpen(false);
    }
  }

  // Pull the sheet down to close it.
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest('button')) return;
    start.current = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: ReactPointerEvent) => {
    if (start.current !== null) setDrag(Math.max(0, e.clientY - start.current));
  };
  const onUp = () => {
    if (start.current === null) return;
    start.current = null;
    if (drag > 80) later();
    setDrag(0);
  };

  if (!mounted || !kind) return null;

  const title = mobile ? t('Installez monsalaire sur votre téléphone', 'Install monsalaire on your phone') : t('Installez monsalaire sur cet ordinateur', 'Install monsalaire on this computer');

  const steps = (items: ReactNode[]) => (
    <ol className="install-steps">
      {items.map((item, i) => (
        <li key={i}>
          <span className="install-n" aria-hidden="true">
            {i + 1}
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ol>
  );

  let body: ReactNode;
  let actions: ReactNode;
  const laterBtn = (
    <button type="button" className="install-later" onClick={later}>
      {t('Plus tard', 'Not now')}
    </button>
  );
  if (kind === 'android' || kind === 'desktop') {
    body = (
      <p className="install-lead">
        {kind === 'android'
          ? t('Votre simulateur en un geste depuis l’écran d’accueil, en plein écran, comme une vraie application.', 'Your salary simulator one tap away on your home screen, full screen, like any other app.')
          : t('Une fenêtre à part, ouverte en un clic depuis votre barre des tâches ou votre Dock.', 'A window of its own, opened in one click from your taskbar or Dock.')}
      </p>
    );
    actions = (
      <>
        <button type="button" className="install-go" onClick={install}>
          <G d={Glyph.download} />
          {kind === 'android' ? t('Installer l’application', 'Install the app') : t('Installer', 'Install')}
        </button>
        {kind === 'android' && <p className="install-fine">{t('En un clic, gratuit, sans passer par le Play Store.', 'One tap, free, no Play Store needed.')}</p>}
        {laterBtn}
      </>
    );
  } else if (kind === 'ios') {
    body = (
      <>
        <p className="install-lead">{t('Votre simulateur en un geste depuis l’écran d’accueil, en plein écran, comme une vraie application.', 'Your salary simulator one tap away on your home screen, full screen, like any other app.')}</p>
        {steps([
          <>
            {t('Touchez Partager', 'Tap Share')} <Key d={Glyph.share} label={t('Partager', 'Share')} />{' '}
            {t('dans la barre du navigateur. Sur les iPhone récents, il est dans le menu', 'in the browser bar. On recent iPhones it sits in the')}{' '}
            <span className="install-nb">
              <Key d={Glyph.more} label="•••" />
              {t('.', ' menu.')}
            </span>
          </>,
          <>
            {t('Choisissez « Sur l’écran d’accueil »', 'Choose “Add to Home Screen”')}{' '}
            <span className="install-nb">
              <Key d={Glyph.add} label={t('Sur l’écran d’accueil', 'Add to Home Screen')} />
              {t(',', ',')}
            </span>{' '}
            {t('en faisant défiler la liste si besoin.', 'scrolling down the list if needed.')}
          </>,
          <>{t('Touchez « Ajouter » : monsalaire rejoint vos applications.', 'Tap “Add”: monsalaire joins your apps.')}</>,
        ])}
      </>
    );
    actions = (
      <>
        <button type="button" className="install-ok" onClick={later}>
          {t('J’ai compris', 'Got it')}
        </button>
        <button type="button" className="install-later" onClick={() => alreadyInstalled()}>
          {t('Je l’ai déjà installée', 'I have already installed it')}
        </button>
      </>
    );
  } else if (kind === 'android-manual') {
    body = (
      <>
        <p className="install-lead">{t('Votre simulateur en un geste depuis l’écran d’accueil, en plein écran, comme une vraie application.', 'Your salary simulator one tap away on your home screen, full screen, like any other app.')}</p>
        {steps([
          <>
            {t('Ouvrez le menu du navigateur', 'Open the browser menu')}{' '}
            <span className="install-nb">
              <Key d={Glyph.menu} label={t('Menu', 'Menu')} />.
            </span>
          </>,
          <>{t('Choisissez « Installer » ou « Ajouter à l’écran d’accueil ».', 'Choose “Install” or “Add to Home screen”.')}</>,
          <>{t('Confirmez : monsalaire rejoint vos applications.', 'Confirm: monsalaire joins your apps.')}</>,
        ])}
      </>
    );
    actions = (
      <>
        <button type="button" className="install-ok" onClick={later}>
          {t('J’ai compris', 'Got it')}
        </button>
        <button type="button" className="install-later" onClick={() => alreadyInstalled()}>
          {t('Je l’ai déjà installée', 'I have already installed it')}
        </button>
      </>
    );
  } else if (kind === 'in-app') {
    body = (
      <>
        <p className="install-lead">{t('Cette application ne peut pas installer de site. Ouvrez la page dans votre navigateur pour installer monsalaire.', 'This app cannot install websites. Open the page in your browser to install monsalaire.')}</p>
        {steps([
          <>
            {t('Touchez le menu', 'Tap the menu')} <Key d={Glyph.more} label="•••" /> {t('ou', 'or')} <Key d={Glyph.menu} label={t('Menu', 'Menu')} /> {t('de l’application.', 'of the app.')}
          </>,
          <>{t('Choisissez « Ouvrir dans le navigateur » (Safari ou Chrome).', 'Choose “Open in browser” (Safari or Chrome).')}</>,
          <>{t('Installez monsalaire depuis le navigateur.', 'Install monsalaire from the browser.')}</>,
        ])}
      </>
    );
    actions = (
      <button type="button" className="install-ok" onClick={later}>
        {t('J’ai compris', 'Got it')}
      </button>
    );
  } else {
    // Safari on a Mac.
    body = <p className="install-lead">{t('Dans Safari, ouvrez le menu Fichier puis choisissez « Ajouter au Dock ». monsalaire s’ouvrira dans sa propre fenêtre.', 'In Safari, open the File menu and choose “Add to Dock”. monsalaire will open in a window of its own.')}</p>;
    actions = (
      <button type="button" className="install-ok" onClick={later}>
        {t('J’ai compris', 'Got it')}
      </button>
    );
  }

  const head = (
    <div className="install-head">
      <img src="/icon-192.png" alt="" width={48} height={48} className="install-icon" />
      <div>
        <h2 id="install-title">{title}</h2>
        <p>{t('Les salaires en perspective.', 'Salaries in perspective.')}</p>
      </div>
      <button type="button" className="install-x" onClick={later} aria-label={t('Fermer', 'Close')}>
        <Icon.x />
      </button>
    </div>
  );

  if (!mobile) {
    return (
      <section className={`install-card${shown ? ' in' : ''}`} role="dialog" aria-labelledby="install-title" onKeyDown={(e) => e.key === 'Escape' && later()}>
        {head}
        {body}
        <div className="install-row">{actions}</div>
      </section>
    );
  }

  return (
    <div className={`install-wrap${shown ? ' in' : ''}`}>
      <div className="install-scrim" onClick={later} aria-hidden="true" />
      <section
        ref={sheet}
        className="install-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="install-title"
        style={drag ? { transform: `translateY(${drag}px)`, transition: 'none' } : undefined}
      >
        <div className="install-pull" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
          <span className="install-grab" aria-hidden="true" />
          {head}
        </div>
        {body}
        <div className="install-actions">{actions}</div>
      </section>
    </div>
  );
}
