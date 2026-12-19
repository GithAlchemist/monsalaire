/**
 * Installing monsalaire as an app (PWA): which invitation fits the device and browser, and when to show it again.
 * Kept free of the DOM so the rules can be tested (src/install.test.ts); the invitation itself is
 * src/components/InstallPrompt.tsx.
 */

/**
 * - `standalone`: already running as an installed app, nothing to offer.
 * - `android`: Android browser; one-click install when it fires `beforeinstallprompt` (Chrome, Edge, Samsung...).
 * - `android-manual`: Android browser that never offers one-click install (Firefox, Opera...): show its menu steps.
 * - `ios`: iPhone or iPad browser (Safari, Chrome, Firefox, Edge): Share, then Add to Home Screen.
 * - `in-app`: a social app's built-in browser, which cannot install: open the page in the real browser first.
 * - `desktop`: computer with a Chromium browser (Chrome, Edge, Brave...): install button when the browser offers it.
 * - `desktop-safari`: Safari on a Mac (File, then Add to Dock).
 * - `none`: nothing works there (Firefox on a computer...).
 */
export type InstallKind = 'standalone' | 'android' | 'android-manual' | 'ios' | 'in-app' | 'desktop' | 'desktop-safari' | 'none';

export interface Device {
  ua: string;
  /** navigator.maxTouchPoints: an iPad asking for the desktop site says "Macintosh" but has a touch screen. */
  touchPoints: number;
  /** display-mode: standalone, or navigator.standalone on iOS. */
  standalone: boolean;
}

const IN_APP = /FBAN|FBAV|FB_IAB|Instagram|LinkedInApp|Line\/|Snapchat|TikTok|musical_ly|Twitter|GSA\/|; wv\)/i;

export function installKind({ ua, touchPoints, standalone }: Device): InstallKind {
  if (standalone) return 'standalone';
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1);
  const android = /Android/.test(ua);
  if ((ios || android) && IN_APP.test(ua)) return 'in-app';
  if (ios) return 'ios';
  if (android) return /Firefox|OPR\/|Opera|UCBrowser/.test(ua) ? 'android-manual' : 'android';
  if (/Mobi/.test(ua)) return 'none';
  if (/Safari\//.test(ua) && /Version\/(\d+)/.test(ua) && !/Chrome|Chromium|CriOS|Edg|OPR|Firefox/.test(ua)) {
    // Add to Dock arrived with Safari 17 (macOS Sonoma).
    return Number(/Version\/(\d+)/.exec(ua)?.[1]) >= 17 ? 'desktop-safari' : 'none';
  }
  if (/Chrome|Chromium|Edg/.test(ua) && !/Firefox/.test(ua)) return 'desktop';
  return 'none';
}

/** Phones and tablets get the full invitation from the bottom of the screen; computers a small card. */
export const isMobileKind = (kind: InstallKind) => kind === 'android' || kind === 'android-manual' || kind === 'ios' || kind === 'in-app';

export const INSTALLED_KEY = 'monsalaire-installed';
export const SEEN_KEY = 'monsalaire-install-seen';
export const SNOOZE_KEY = 'monsalaire-install-later';

/** A computer that said "later" is asked again after this many days. */
export const DESKTOP_SNOOZE_DAYS = 14;

/**
 * Whether to show the invitation now. Phones: once per visit (the session), every visit, until the app is installed.
 * Computers: once, then again `DESKTOP_SNOOZE_DAYS` after "later".
 */
export function shouldOffer(kind: InstallKind, store: { installed: boolean; seenThisVisit: boolean; snoozedAt: number | null }, now = Date.now()): boolean {
  if (kind === 'standalone' || kind === 'none' || store.installed) return false;
  if (isMobileKind(kind)) return !store.seenThisVisit;
  if (store.seenThisVisit) return false;
  return store.snoozedAt === null || now - store.snoozedAt > DESKTOP_SNOOZE_DAYS * 86_400_000;
}
