import { useEffect, useRef, useState, type FormEvent } from 'react';
import { pathOf, type Lang } from '../i18n';
import { Turnstile } from './Turnstile';

/** Remix Icon paths (same set as src/components/fields.tsx). */
const P = {
  chat: 'M2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22H2L4.92893 19.0711C3.11929 17.2614 2 14.7614 2 12ZM6.82843 20H12C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4C7.58172 4 4 7.58172 4 12C4 14.1524 4.85124 16.1649 6.34315 17.6569L7.75736 19.0711L6.82843 20ZM8 13H16C16 15.2091 14.2091 17 12 17C9.79086 17 8 15.2091 8 13Z',
  bug: 'M13 19.9C15.2822 19.4367 17 17.419 17 15V12C17 11.299 16.8564 10.6219 16.5846 10H7.41538C7.14358 10.6219 7 11.299 7 12V15C7 17.419 8.71776 19.4367 11 19.9V14H13V19.9ZM5.5358 17.6907C5.19061 16.8623 5 15.9534 5 15H2V13H5V12C5 11.3573 5.08661 10.7348 5.2488 10.1436L3.0359 8.86602L4.0359 7.13397L6.05636 8.30049C6.11995 8.19854 6.18609 8.09835 6.25469 8H17.7453C17.8139 8.09835 17.88 8.19854 17.9436 8.30049L19.9641 7.13397L20.9641 8.86602L18.7512 10.1436C18.9134 10.7348 19 11.3573 19 12V13H22V15H19C19 15.9534 18.8094 16.8623 18.4642 17.6907L20.9641 19.134L19.9641 20.866L17.4383 19.4077C16.1549 20.9893 14.1955 22 12 22C9.80453 22 7.84512 20.9893 6.56171 19.4077L4.0359 20.866L3.0359 19.134L5.5358 17.6907ZM8 6C8 3.79086 9.79086 2 12 2C14.2091 2 16 3.79086 16 6H8Z',
  mail: 'M3 3H21C21.5523 3 22 3.44772 22 4V20C22 20.5523 21.5523 21 21 21H3C2.44772 21 2 20.5523 2 20V4C2 3.44772 2.44772 3 3 3ZM20 7.23792L12.0718 14.338L4 7.21594V19H20V7.23792ZM4.51146 5L12.0619 11.662L19.501 5H4.51146Z',
  spark: 'M17.0007 1.20825 18.3195 3.68108 20.7923 4.99992 18.3195 6.31876 17.0007 8.79159 15.6818 6.31876 13.209 4.99992 15.6818 3.68108 17.0007 1.20825ZM10.6673 9.33325 15.6673 11.9999 10.6673 14.6666 8.00065 19.6666 5.33398 14.6666.333984 11.9999 5.33398 9.33325 8.00065 4.33325 10.6673 9.33325ZM11.4173 11.9999 9.18905 10.8115 8.00065 8.58325 6.81224 10.8115 4.58398 11.9999 6.81224 13.1883 8.00065 15.4166 9.18905 13.1883 11.4173 11.9999ZM19.6673 16.3333 18.0007 13.2083 16.334 16.3333 13.209 17.9999 16.334 19.6666 18.0007 22.7916 19.6673 19.6666 22.7923 17.9999 19.6673 16.3333Z',
  close: 'M11.9997 10.5865L16.9495 5.63672L18.3637 7.05093L13.4139 12.0007L18.3637 16.9504L16.9495 18.3646L11.9997 13.4149L7.04996 18.3646L5.63574 16.9504L10.5855 12.0007L5.63574 7.05093L7.04996 5.63672L11.9997 10.5865Z',
  back: 'M7.82843 10.9999H20V12.9999H7.82843L13.1924 18.3638L11.7782 19.778L4 11.9999L11.7782 4.22168L13.1924 5.63589L7.82843 10.9999Z',
  arrow: 'M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z',
};

const G = ({ d, size = 20 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d={d} />
  </svg>
);

const ISSUES = 'https://github.com/GithAlchemist/monsalaire/issues/new?template=bug.yml';

type View = 'menu' | 'bug' | 'sent';

/** What we attach to a bug report so it can be reproduced: the page, the screen, the theme, the browser. */
function context(): string {
  const dark =
    document.documentElement.dataset.theme === 'dark' ||
    (document.documentElement.dataset.theme !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  return [
    `Page : ${location.pathname}${location.hash ? ' (avec une simulation)' : ''}`,
    `Écran : ${window.innerWidth} × ${window.innerHeight} px, ${dark ? 'mode nuit' : 'mode jour'}`,
    `Navigateur : ${navigator.userAgent}`,
  ].join('\n');
}

/**
 * Floating help button, bottom right of every page: a small menu that asks what the visitor wants. Report a bug
 * (sent through the contact endpoint, with the page and screen attached), write to us (the Contact page), and later
 * chat with an assistant (shown as coming soon). Mounted on every page by src/layouts/Base.astro.
 */
export default function HelpButton({ lang }: { lang: Lang }) {
  const t = (fr: string, en: string) => (lang === 'en' ? en : fr);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>('menu');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [captcha, setCaptcha] = useState<string | null>(null);
  const [captchaVersion, setCaptchaVersion] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const fab = useRef<HTMLButtonElement>(null);

  const close = () => {
    setOpen(false);
    fab.current?.focus();
  };

  // Escape and a click outside close the menu; the first control of each view takes the focus.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    const onDown = (e: PointerEvent) => {
      const n = e.target as Node;
      if (!panel.current?.contains(n) && !fab.current?.contains(n)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open]);
  useEffect(() => {
    if (open) panel.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
  }, [open, view]);

  const toggle = () => {
    if (open) return close();
    if (view === 'sent') setView('menu');
    setError('');
    setOpen(true);
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'bug',
          page: location.pathname,
          email: f.get('email'),
          message: `${String(f.get('message') ?? '').trim()}\n\n---\n${context()}`,
          website: f.get('website'),
          turnstile: captcha,
          lang,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok) {
        setView('sent');
        setBusy(false);
        return;
      }
      const m: Record<string, string> = {
        email: t('Cette adresse email ne semble pas valide.', 'That email address does not look right.'),
        message: t('Décrivez le problème en quelques mots de plus.', 'Please describe the problem in a few more words.'),
        too_many: t('Trop de messages envoyés. Réessayez dans une heure.', 'Too many messages sent. Try again in an hour.'),
        captcha: t('La vérification anti-robot n’a pas abouti. Réessayez.', 'The robot check did not go through. Try again.'),
      };
      setCaptchaVersion((v) => v + 1);
      setError(m[d.error] ?? t('L’envoi a échoué. Écrivez-nous à monsalaire@aconta.io.', 'Sending failed. Write to us at monsalaire@aconta.io.'));
    } catch {
      setCaptchaVersion((v) => v + 1);
      setError(t('L’envoi a échoué. Écrivez-nous à monsalaire@aconta.io.', 'Sending failed. Write to us at monsalaire@aconta.io.'));
    }
    setBusy(false);
  };

  return (
    <div className={`help${open ? ' open' : ''}`}>
      {open && (
        <div className="help-scrim" aria-hidden="true" onClick={() => setOpen(false)} />
      )}
      <div
        ref={panel}
        id="help-panel"
        className="help-panel"
        role="dialog"
        aria-modal="false"
        aria-label={t('Aide', 'Help')}
        hidden={!open}
      >
        {view === 'menu' && (
          <>
            <div className="help-head">
              <strong>{t('Comment pouvons-nous aider ?', 'How can we help?')}</strong>
              <button type="button" className="help-x" aria-label={t('Fermer', 'Close')} onClick={close}>
                <G d={P.close} />
              </button>
            </div>
            <ul className="help-menu">
              <li>
                <button type="button" data-autofocus onClick={() => setView('bug')}>
                  <span className="help-ico bug">
                    <G d={P.bug} />
                  </span>
                  <span className="help-txt">
                    <b>{t('Signaler un bug', 'Report a bug')}</b>
                    <small>{t('Un chiffre faux, un écran qui coince', 'A wrong figure, a screen that sticks')}</small>
                  </span>
                  <G d={P.arrow} size={16} />
                </button>
              </li>
              <li>
                <a href={pathOf(lang, 'contact')}>
                  <span className="help-ico">
                    <G d={P.mail} />
                  </span>
                  <span className="help-txt">
                    <b>{t('Nous écrire', 'Contact us')}</b>
                    <small>{t('Une question, une idée', 'A question, an idea')}</small>
                  </span>
                  <G d={P.arrow} size={16} />
                </a>
              </li>
              <li>
                <button type="button" disabled aria-describedby="help-soon">
                  <span className="help-ico spark">
                    <G d={P.spark} />
                  </span>
                  <span className="help-txt">
                    <b>{t('Discuter avec l’assistant', 'Chat with the assistant')}</b>
                    <small>{t('Vos questions de paie', 'Your payroll questions')}</small>
                  </span>
                  <span className="help-soon" id="help-soon">
                    {t('Bientôt', 'Soon')}
                  </span>
                </button>
              </li>
            </ul>
          </>
        )}

        {view === 'bug' && (
          <form className="help-form" onSubmit={submit}>
            <div className="help-head">
              <button type="button" className="help-x" aria-label={t('Retour', 'Back')} onClick={() => setView('menu')}>
                <G d={P.back} />
              </button>
              <strong>{t('Signaler un bug', 'Report a bug')}</strong>
              <button type="button" className="help-x" aria-label={t('Fermer', 'Close')} onClick={close}>
                <G d={P.close} />
              </button>
            </div>
            <label className="acct-field">
              <span>{t('Ce qui ne va pas', 'What went wrong')}</span>
              <textarea
                name="message"
                required
                minLength={10}
                maxLength={4000}
                rows={4}
                data-autofocus
                placeholder={t('Ce que vous faisiez, ce que vous avez vu, ce que vous attendiez.', 'What you were doing, what you saw, what you expected.')}
              />
            </label>
            <label className="acct-field">
              <span>{t('Votre email, pour vous répondre', 'Your email, so we can reply')}</span>
              <input name="email" type="email" required maxLength={254} autoComplete="email" />
            </label>
            <input className="hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <p className="help-note">{t('La page, la taille de l’écran et le navigateur sont joints au message.', 'The page, screen size and browser are attached to the message.')}</p>
            <Turnstile onToken={setCaptcha} version={captchaVersion} lang={lang} />
            {error && (
              <p className="acct-error" role="alert">
                {error}
              </p>
            )}
            <div className="help-actions">
              <button className="btn primary" disabled={busy}>
                {t('Envoyer', 'Send')}
              </button>
              <a className="help-gh" href={ISSUES} target="_blank" rel="noopener">
                {t('ou sur GitHub', 'or on GitHub')}
              </a>
            </div>
          </form>
        )}

        {view === 'sent' && (
          <div className="help-sent" role="status">
            <div className="help-head">
              <strong>{t('Merci, c’est noté', 'Thank you, got it')}</strong>
              <button type="button" className="help-x" aria-label={t('Fermer', 'Close')} onClick={close} data-autofocus>
                <G d={P.close} />
              </button>
            </div>
            <p>{t('Votre signalement est bien parti. Nous vous répondons par email.', 'Your report is on its way. We will reply by email.')}</p>
          </div>
        )}
      </div>

      <button
        ref={fab}
        type="button"
        className="help-fab"
        aria-expanded={open}
        aria-controls="help-panel"
        aria-label={open ? t('Fermer l’aide', 'Close help') : t('Aide : signaler un bug, nous écrire', 'Help: report a bug, contact us')}
        onClick={toggle}
      >
        <G d={open ? P.close : P.chat} size={24} />
      </button>
    </div>
  );
}
