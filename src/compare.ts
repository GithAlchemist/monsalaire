import { LIVE } from './countries';
import { baseForTargetNet, computePayslip, rulesFor, type Payslip, type Status } from './engine';
import type { Lang } from './i18n';
import { defaultState, encode, toInput, type AppState, type Mode } from './state';

/**
 * The comparison of the home page: one salary, every live country, computed by each country's own engine and rules
 * file (nothing is re-implemented here). Same assumptions everywhere: an employee, no bonus, no overtime.
 */
export type Family = 'single' | 'married';

export interface CompareState {
  mode: Mode;
  amount: number;
  family: Family;
  children: number;
}

/** One line of a country's payslip, for the detail rows of the comparison. */
export interface DetailLine {
  label: string;
  amount: number;
  status?: Status;
}

export interface CountryResult {
  code: string;
  /** Gross that gives this result: the amount typed (gross mode) or the one needed to reach the net typed (net mode). */
  gross: number;
  net: number;
  /** Share of gross kept: net salary over gross, as on the simulator. */
  kept: number;
  contributions: number;
  taxes: number;
  employerCost: number;
  /** What makes up the employee contributions, the taxes and the employer's charges, line by line. */
  contributionLines: DetailLine[];
  taxLines: DetailLine[];
  employerLines: DetailLine[];
  /** A rule marked "to verify" in its rules file weighs on this result. */
  toVerify: boolean;
  /** Below the minimum wage or another legal floor (the engine's own warnings). */
  warnings: string[];
  /** The simulator's state for this country, to open its payslip with the same figures. */
  sim: AppState;
}

export const defaultCompare = (): CompareState => ({ mode: 'gross', amount: 500000, family: 'single', children: 0 });

/** The simulator state that matches the comparison for one country. */
export function simFor(c: CompareState, code: string): AppState {
  const married = c.family === 'married';
  return {
    ...defaultState(),
    country: code,
    mode: c.mode,
    base: c.amount,
    targetNet: c.amount,
    maritalStatus: married ? 'married' : 'single',
    spouses: married ? 1 : 0,
    children: c.children,
  };
}

function resultOf(code: string, sim: AppState, slip: Payslip): CountryResult {
  const gross = slip.grossTotal;
  const moving = (l: Payslip['lines'][number]) => l.employee !== 0 || l.employer !== 0;
  return {
    code,
    gross,
    net: slip.netPay,
    kept: gross > 0 ? slip.netSalary / gross : 0,
    contributions: slip.employeeContributions,
    taxes: slip.incomeTax + slip.otherTaxes,
    employerCost: slip.employerCost,
    contributionLines: slip.lines.filter((l) => l.kind === 'contribution' && l.employee !== 0).map((l) => ({ label: l.label, amount: l.employee, status: l.status })),
    taxLines: slip.lines.filter((l) => l.kind === 'tax' && l.employee !== 0).map((l) => ({ label: l.label, amount: l.employee, status: l.status })),
    employerLines: slip.lines.filter((l) => l.employer !== 0).map((l) => ({ label: l.label, amount: l.employer, status: l.status })),
    toVerify: slip.lines.some((l) => l.status === 'to_verify' && moving(l)),
    warnings: slip.warnings,
    sim,
  };
}

/** Every live country, the one where the most of gross is kept first. */
export function compareCountries(c: CompareState, date: string, lang: Lang = 'fr'): CountryResult[] {
  return LIVE.map(({ code }) => {
    const rules = rulesFor(date, code);
    const sim = simFor(c, code);
    const base = c.mode === 'net' ? baseForTargetNet(c.amount, toInput({ ...sim, base: 0 }), rules) : c.amount;
    const slip = computePayslip(toInput({ ...sim, base }), rules, lang);
    return resultOf(code, { ...sim, base }, slip);
  }).sort((a, b) => b.kept - a.kept || a.code.localeCompare(b.code));
}

/** Hash of the home page: its own keys (salaire, sens, famille, enfants), never the simulator's (b, n, pays...). */
export function encodeCompare(c: CompareState): string {
  const p = new URLSearchParams();
  p.set('salaire', String(c.amount));
  if (c.mode === 'net') p.set('sens', 'net');
  if (c.family === 'married') p.set('famille', 'marie');
  if (c.children) p.set('enfants', String(c.children));
  return p.toString();
}

export function decodeCompare(hash: string): CompareState {
  const c = defaultCompare();
  const p = new URLSearchParams(hash.replace(/^#/, ''));
  const n = Number(p.get('salaire'));
  if (p.has('salaire') && Number.isFinite(n) && n >= 0) c.amount = Math.min(Math.round(n), 999_999_999);
  if (p.get('sens') === 'net') c.mode = 'net';
  if (p.get('famille') === 'marie') c.family = 'married';
  const k = Number(p.get('enfants'));
  if (Number.isFinite(k) && k > 0) c.children = Math.min(Math.floor(k), 6);
  return c;
}

/** True for an old shared link of the simulator, made when it lived at the root (/#b=250000...). */
export const isSimulatorHash = (hash: string) => /(^#?|&)(b|n|pays|m)=/.test(hash);

/** Hash that opens a country's simulator with the comparison's figures. */
export const simHash = (r: CountryResult) => encode(r.sim);
