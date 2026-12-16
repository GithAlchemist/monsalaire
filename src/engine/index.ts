import bj2026 from '../../rules/bj/2026.json';
import ci2026 from '../../rules/ci/2026.json';
import ga2026 from '../../rules/ga/2026.json';
import sn2026 from '../../rules/sn/2026.json';
import tg2026 from '../../rules/tg/2026.json';
import type { Rules } from './types';

export * from './types';
export { computePayslip, baseForTargetNet, seniorityRate, categoryMinimum, dependentsCount, partsCount, emptyInput, labelOf } from './payroll';
export { progressiveTax, periodTax, partsOf, roundBase, roundTax } from './tax';
export { fill, pick } from './text';

/** Every rule set shipped with the app, newest first per country. Add a file in /rules and list it here. */
export const RULESETS: Rules[] = [tg2026 as unknown as Rules, bj2026 as unknown as Rules, ga2026 as unknown as Rules, sn2026 as unknown as Rules, ci2026 as unknown as Rules];

/** The rule set of a country in force on a given date (ISO yyyy-mm-dd). Falls back to the country's oldest one. */
export function rulesFor(date: string, country = 'TG'): Rules {
  const sets = RULESETS.filter((r) => r.country === country);
  return (
    sets.find((r) => r.valid_from <= date && (r.valid_to === null || date <= r.valid_to)) ?? sets[sets.length - 1]
  );
}
