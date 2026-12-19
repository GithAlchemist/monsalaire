/**
 * First-party audience counter: a handful of actions (a simulation, an install, a share), counted per day and
 * nothing else. No cookie, no identifier, no amount: the server only adds 1 to a row (day, name, detail) of
 * monsalaire.daily_events (docs/db/004). Page views and visitors stay with Vercel Web Analytics (src/analytics.ts).
 * The same list is checked in the browser and by /api/event, so a stray or forged name is never stored.
 */

const COUNTRY = /^(TG|BJ|GA|SN|CI)$/;
const INSTALL_KIND = /^(android|android-manual|ios|in-app|desktop|desktop-safari)$/;
const PLACE_SHARE = /^(simulator|compare)\/(whatsapp|link|native|pdf)$/;

/** Event name -> what its detail may be. Kept in step with the comments of docs/db/004_audience_counter.sql. */
export const EVENTS = {
  /** The person changed the payslip after the page loaded (once per country per page load). Detail: country. */
  simulation: COUNTRY,
  /** The person changed the comparison of countries on the home page (once per page load). */
  comparison: /^$/,
  /** A page opened from a shared link (a simulation in the address, coming from outside the site). */
  shared_link_open: /^(simulator|compare)$/,
  /** Share menu or share row used. Detail: place/channel. */
  share: PLACE_SHARE,
  /** The install invitation was shown. Detail: kind of device. */
  install_offer: INSTALL_KIND,
  /** One-click install button pressed (Android, computers). */
  install_click: INSTALL_KIND,
  /** The browser's own install question was answered. */
  install_choice: /^(accepted|dismissed)$/,
  /** The browser reports the app installed (appinstalled). */
  installed: /^$/,
  /** "Already installed" or "later" in the invitation. */
  install_answer: /^(already|later)$/,
  /** A visit inside the installed app (once per session). */
  app_open: /^$/,
} as const;

export type EventName = keyof typeof EVENTS;

export function isEvent(name: unknown, detail: unknown): name is EventName {
  if (typeof name !== 'string' || typeof detail !== 'string') return false;
  if (!Object.prototype.hasOwnProperty.call(EVENTS, name)) return false;
  return EVENTS[name as EventName].test(detail);
}

/** Sends one count, in production builds only; never blocks the page and never throws. */
export function measure(name: EventName, detail = ''): void {
  if (!import.meta.env.PROD || typeof window === 'undefined' || !isEvent(name, detail)) return;
  try {
    void fetch('/api/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, detail }),
      keepalive: true,
      credentials: 'omit',
    }).catch(() => {});
  } catch {
    /* no fetch: not counted */
  }
}

/** Once per browser tab session for a given key (sessionStorage), e.g. app_open. */
export function measureOncePerSession(key: string, name: EventName, detail = ''): void {
  try {
    if (sessionStorage.getItem(key) === '1') return;
    sessionStorage.setItem(key, '1');
  } catch {
    /* storage blocked: count anyway */
  }
  measure(name, detail);
}

/**
 * True when the page was opened from a link carrying a simulation, from outside the site (a shared link), not
 * reloaded or reached from another page of monsalaire.
 */
export function openedFromSharedLink(hash: string, referrer: string, host: string, navType: string | undefined): boolean {
  if (hash.length <= 1 || navType === 'reload' || navType === 'back_forward') return false;
  if (!referrer) return true;
  try {
    return new URL(referrer).host !== host;
  } catch {
    return true;
  }
}

export const navigationType = (): string | undefined => {
  try {
    return (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type;
  } catch {
    return undefined;
  }
};
