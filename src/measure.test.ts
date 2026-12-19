import { describe, expect, it } from 'vitest';
import { EVENTS, isEvent, openedFromSharedLink } from './measure';

describe('isEvent', () => {
  it('accepts the listed events with their details', () => {
    expect(isEvent('simulation', 'TG')).toBe(true);
    expect(isEvent('simulation', 'CI')).toBe(true);
    expect(isEvent('comparison', '')).toBe(true);
    expect(isEvent('share', 'simulator/whatsapp')).toBe(true);
    expect(isEvent('share', 'compare/link')).toBe(true);
    expect(isEvent('install_offer', 'android')).toBe(true);
    expect(isEvent('install_choice', 'accepted')).toBe(true);
    expect(isEvent('installed', '')).toBe(true);
    expect(isEvent('app_open', '')).toBe(true);
  });
  it('refuses unknown names, unknown details and anything that is not text', () => {
    expect(isEvent('pageview', '')).toBe(false);
    expect(isEvent('toString', '')).toBe(false);
    expect(isEvent('__proto__', '')).toBe(false);
    expect(isEvent('simulation', 'FR')).toBe(false);
    expect(isEvent('simulation', '')).toBe(false);
    expect(isEvent('simulation', 'TG250000')).toBe(false);
    expect(isEvent('share', 'simulator/email')).toBe(false);
    expect(isEvent('comparison', 'x')).toBe(false);
    expect(isEvent('installed', undefined)).toBe(false);
    expect(isEvent(42, '')).toBe(false);
    expect(isEvent('share', { toString: () => 'simulator/link' })).toBe(false);
  });
  it('never lets an amount through: every detail is a short fixed word', () => {
    for (const rule of Object.values(EVENTS)) expect(rule.test('250000')).toBe(false);
  });
});

describe('openedFromSharedLink', () => {
  const host = 'monsalaire.aconta.io';
  it('counts a link with a simulation opened from WhatsApp or typed', () => {
    expect(openedFromSharedLink('#b=250000', '', host, 'navigate')).toBe(true);
    expect(openedFromSharedLink('#b=250000', 'https://l.facebook.com/', host, 'navigate')).toBe(true);
  });
  it('ignores reloads, the back button, moves inside the site and plain addresses', () => {
    expect(openedFromSharedLink('#b=250000', '', host, 'reload')).toBe(false);
    expect(openedFromSharedLink('#b=250000', '', host, 'back_forward')).toBe(false);
    expect(openedFromSharedLink('#b=250000', 'https://monsalaire.aconta.io/', host, 'navigate')).toBe(false);
    expect(openedFromSharedLink('', 'https://www.google.com/', host, 'navigate')).toBe(false);
    expect(openedFromSharedLink('#', '', host, 'navigate')).toBe(false);
  });
});
