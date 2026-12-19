import { describe, expect, it } from 'vitest';
import { DESKTOP_SNOOZE_DAYS, installKind, shouldOffer } from './install';

const UA = {
  iphoneSafari: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',
  iphoneChrome: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/138.0.7204.119 Mobile/15E148 Safari/604.1',
  iphoneInstagram: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 389.0.0.29.88',
  ipadDesktopMode: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15',
  androidChrome: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Mobile Safari/537.36',
  androidSamsung: 'Mozilla/5.0 (Linux; Android 14; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36',
  androidFirefox: 'Mozilla/5.0 (Android 14; Mobile; rv:140.0) Gecko/140.0 Firefox/140.0',
  androidFacebook: 'Mozilla/5.0 (Linux; Android 14; SM-A546B Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/138.0.7204.63 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/520.0.0.47.73;]',
  macChrome: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36',
  winEdge: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36 Edg/138.0.0.0',
  macSafari: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15',
  macSafari16: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Safari/605.1.15',
  winFirefox: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0',
};

const kind = (ua: string, touchPoints = 0, standalone = false) => installKind({ ua, touchPoints, standalone });

describe('installKind', () => {
  it('offers nothing inside the installed app', () => {
    expect(kind(UA.androidChrome, 5, true)).toBe('standalone');
    expect(kind(UA.iphoneSafari, 5, true)).toBe('standalone');
  });
  it('sends iPhone and iPad browsers to Share, then Add to Home Screen', () => {
    expect(kind(UA.iphoneSafari, 5)).toBe('ios');
    expect(kind(UA.iphoneChrome, 5)).toBe('ios');
    expect(kind(UA.ipadDesktopMode, 5)).toBe('ios');
  });
  it('asks social apps’ built-in browsers to open the page in the real browser', () => {
    expect(kind(UA.iphoneInstagram, 5)).toBe('in-app');
    expect(kind(UA.androidFacebook, 5)).toBe('in-app');
  });
  it('gives Android a one-click button, or the menu steps where the browser has no install prompt', () => {
    expect(kind(UA.androidChrome, 5)).toBe('android');
    expect(kind(UA.androidSamsung, 5)).toBe('android');
    expect(kind(UA.androidFirefox, 5)).toBe('android-manual');
  });
  it('tells computers apart', () => {
    expect(kind(UA.macChrome)).toBe('desktop');
    expect(kind(UA.winEdge)).toBe('desktop');
    expect(kind(UA.macSafari)).toBe('desktop-safari');
    expect(kind(UA.macSafari16)).toBe('none');
    expect(kind(UA.winFirefox)).toBe('none');
  });
});

describe('shouldOffer', () => {
  const fresh = { installed: false, seenThisVisit: false, snoozedAt: null };
  const now = Date.UTC(2026, 11, 19);
  it('asks a phone at every visit, once per visit, until the app is installed', () => {
    expect(shouldOffer('ios', fresh, now)).toBe(true);
    expect(shouldOffer('android', { ...fresh, snoozedAt: now }, now)).toBe(true);
    expect(shouldOffer('android', { ...fresh, seenThisVisit: true }, now)).toBe(false);
    expect(shouldOffer('ios', { ...fresh, installed: true }, now)).toBe(false);
  });
  it('asks a computer again only after the snooze', () => {
    expect(shouldOffer('desktop', fresh, now)).toBe(true);
    expect(shouldOffer('desktop', { ...fresh, snoozedAt: now - 86_400_000 }, now)).toBe(false);
    expect(shouldOffer('desktop', { ...fresh, snoozedAt: now - (DESKTOP_SNOOZE_DAYS + 1) * 86_400_000 }, now)).toBe(true);
  });
  it('never asks where nothing can be installed', () => {
    expect(shouldOffer('none', fresh, now)).toBe(false);
    expect(shouldOffer('standalone', fresh, now)).toBe(false);
  });
});
