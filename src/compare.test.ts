import { describe, expect, it } from 'vitest';
import { compareCountries, decodeCompare, defaultCompare, encodeCompare, isSimulatorHash, simHash, type CompareState } from './compare';
import { LIVE } from './countries';
import { computePayslip, rulesFor } from './engine';
import { decode, toInput } from './state';

const DATE = '2026-12-01';

describe('compareCountries', () => {
  it('lists every live country once, the most of gross kept first', () => {
    const rows = compareCountries(defaultCompare(), DATE);
    expect(rows.map((r) => r.code).sort()).toEqual(LIVE.map((c) => c.code).sort());
    for (let i = 1; i < rows.length; i++) expect(rows[i - 1].kept).toBeGreaterThanOrEqual(rows[i].kept);
  });

  it('gives each country exactly what its own simulator gives (no tax logic of its own)', () => {
    const c: CompareState = { mode: 'gross', amount: 750000, family: 'married', children: 2 };
    for (const r of compareCountries(c, DATE)) {
      const slip = computePayslip(toInput(r.sim), rulesFor(DATE, r.code), 'fr');
      expect(r.gross).toBe(slip.grossTotal);
      expect(r.net).toBe(slip.netPay);
      expect(r.contributions).toBe(slip.employeeContributions);
      expect(r.taxes).toBe(slip.incomeTax + slip.otherTaxes);
      expect(r.employerCost).toBe(slip.employerCost);
      expect(r.kept).toBeCloseTo(slip.netSalary / slip.grossTotal, 10);
    }
  });

  it('breaks the totals down into lines that add up to them', () => {
    const sum = (ls: { amount: number }[]) => ls.reduce((a, l) => a + l.amount, 0);
    for (const c of [defaultCompare(), { mode: 'gross', amount: 2000000, family: 'married', children: 3 } as CompareState]) {
      for (const r of compareCountries(c, DATE)) {
        expect(sum(r.contributionLines)).toBe(r.contributions);
        expect(sum(r.taxLines)).toBe(r.taxes);
        expect(r.gross + sum(r.employerLines)).toBe(r.employerCost);
      }
    }
  });

  it('finds, in net to gross, the gross that pays at least the net typed in every country', () => {
    const c: CompareState = { mode: 'net', amount: 400000, family: 'single', children: 0 };
    for (const r of compareCountries(c, DATE)) {
      expect(r.net).toBeGreaterThanOrEqual(400000);
      expect(r.net - 400000).toBeLessThan(5);
      expect(r.gross).toBeGreaterThan(r.net);
    }
  });

  it('keeps the payslip link on the same figures', () => {
    const c: CompareState = { mode: 'net', amount: 300000, family: 'married', children: 1 };
    for (const r of compareCountries(c, DATE)) {
      const sim = decode(`#${simHash(r)}`);
      expect(sim.country).toBe(r.code);
      expect(sim.mode).toBe('net');
      expect(sim.children).toBe(1);
      expect(isSimulatorHash(simHash(r))).toBe(true);
    }
  });
});

describe('comparison address', () => {
  it('reads back what it writes', () => {
    const c: CompareState = { mode: 'net', amount: 1250000, family: 'married', children: 3 };
    expect(decodeCompare(`#${encodeCompare(c)}`)).toEqual(c);
    expect(decodeCompare('')).toEqual(defaultCompare());
  });

  it('is never taken for a simulator link', () => {
    expect(isSimulatorHash(encodeCompare({ mode: 'net', amount: 500000, family: 'married', children: 2 }))).toBe(false);
    expect(isSimulatorHash('#b=500000&n=1')).toBe(true);
  });
});
