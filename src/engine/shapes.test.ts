import { describe, expect, it } from 'vitest';
import { computePayslip, emptyInput, partsOf, rulesFor, type IncomeTax, type PayInput, type Rules } from './index';

/**
 * The shapes the next countries need (Gabon, Senegal, Côte d'Ivoire), checked on made-up rules: ceilings, flat
 * amounts, an annual scale with a capped percentage allowance, the family quotient, a reduction by parts and a flat
 * tax by income bracket. The figures are invented for the test; each country's session brings its own, with sources.
 */
const fake = (patch: (r: Rules) => void): Rules => {
  const r = structuredClone(rulesFor('2026-12-13', 'BJ'));
  r.country = 'XX';
  r.employer_taxes = [];
  r.income_tax.levies = [];
  patch(r);
  return r;
};
const pay = (rules: Rules, baseSalary: number, extra: Partial<PayInput> = {}) => computePayslip({ ...emptyInput(), baseSalary, ...extra }, rules);

const annualScale = (t: IncomeTax) => {
  t.period = 'annual';
  t.rounding = { base_down_to: 1000, tax_step: 1, tax_mode: 'down' };
  t.brackets = [
    { up_to: 1_200_000, rate: 0 },
    { up_to: null, rate: 0.2 },
  ];
};

describe('contribution schemes', () => {
  it('caps a scheme at its ceiling, a line at its own ceiling, and adds flat amounts', () => {
    const r = fake((r) => {
      const sc = r.contributions[0];
      sc.ceiling = 200_000;
      sc.lines[1].ceiling = 70_000; // family benefits, capped lower
      sc.lines.push({ id: 'health', label: 'Santé', label_en: 'Health', employee_flat: 1_000, employer_flat: 2_000, explain: { fr: 'x', en: 'x' } });
    });
    const s = pay(r, 500_000);
    const line = (id: string) => s.lines.find((l) => l.id === id)!;
    expect(line('cnss_pension_employee').base).toBe(200_000);
    expect(line('cnss_pension_employee').employee).toBe(Math.round(200_000 * 0.036));
    expect(line('cnss_family').employer).toBe(Math.round(70_000 * 0.09));
    expect(line('health').employee).toBe(1_000);
    expect(line('health').employer).toBe(2_000);
  });
});

describe('income tax shapes', () => {
  it('takes a percentage allowance capped in amount, after contributions', () => {
    const r = fake((r) => {
      annualScale(r.income_tax);
      r.income_tax.steps = [
        { kind: 'contributions', parts: [{ scheme: 'cnss' }], label: { fr: 'Cotisations', en: 'Contributions' } },
        { kind: 'percent', rate: 0.3, cap_amount: 900_000, label: { fr: 'Abattement', en: 'Allowance' } },
      ];
    });
    // 400 000 x 12 = 4 800 000; contributions 400 000 x 3.6 % x 12 = 172 800; 4 627 200 x 30 % = 1 388 160, capped at 900 000
    // 4 627 200 - 900 000 = 3 727 200 -> 3 727 000; (3 727 000 - 1 200 000) x 20 % = 505 400 a year
    const s = pay(r, 400_000);
    expect(s.taxSteps.find((x) => x.label === 'Abattement')!.amount).toBe(900_000);
    expect(s.incomeTaxAnnual).toBe(505_400);
    expect(s.incomeTax).toBe(Math.round(505_400 / 12));
  });

  it('counts parts and applies the family quotient, with the gain per half-part capped', () => {
    const parts = { single: 1, married: 2, per_child: 0.5, max: 5 };
    expect(partsOf(parts, 'married', 2)).toBe(3);
    expect(partsOf(parts, 'single', 0)).toBe(1);
    expect(partsOf({ ...parts, single_parent_extra: 0.5 }, 'divorced', 1)).toBe(2);
    expect(partsOf(parts, 'married', 9)).toBe(5);
    const r = fake((r) => {
      annualScale(r.income_tax);
      r.income_tax.family = { method: 'quotient', parts, cap_per_half_part: null, ref: r.income_tax.ref };
    });
    // 300 000 x 12 = 3 600 000. Single: (3 600 000 - 1 200 000) x 20 % = 480 000
    expect(pay(r, 300_000).incomeTaxAnnual).toBe(480_000);
    // Married, 2 children: 3 parts, 1 200 000 a part: no tax
    const s = pay(r, 300_000, { maritalStatus: 'married', children: 2 });
    expect(s.parts).toBe(3);
    expect(s.incomeTaxAnnual).toBe(0);
    // Capped at 50 000 per half-part: married base (2 parts) = 2 x (1 800 000 - 1 200 000) x 20 % = 240 000;
    // the 2 extra half-parts may save 100 000 at most: 240 000 - 100 000 = 140 000
    const capped = fake((x) => {
      annualScale(x.income_tax);
      x.income_tax.family = { method: 'quotient', parts, cap_per_half_part: 50_000, ref: x.income_tax.ref };
    });
    expect(pay(capped, 300_000, { maritalStatus: 'married', children: 2 }).incomeTaxAnnual).toBe(140_000);
  });

  it('reduces the tax by number of parts, by an amount or a capped rate', () => {
    const parts = { single: 1, married: 2, per_child: 0.5, max: 5 };
    const byAmount = fake((r) => {
      annualScale(r.income_tax);
      r.income_tax.family = { method: 'reduction', parts, table: [{ parts: 1, amount: 0 }, { parts: 2, amount: 5_000 }, { parts: 3, amount: 10_000 }], ref: r.income_tax.ref };
    });
    // 480 000 a year; 3 parts: 10 000 a month = 120 000 a year off
    expect(pay(byAmount, 300_000, { maritalStatus: 'married', children: 2 }).incomeTaxAnnual).toBe(360_000);
    const byRate = fake((r) => {
      annualScale(r.income_tax);
      r.income_tax.family = { method: 'reduction', parts, table: [{ parts: 2, rate: 0.1, min: 0, max: 30_000 }], ref: r.income_tax.ref };
    });
    // 10 % of 480 000 = 48 000, capped at 30 000
    expect(pay(byRate, 300_000, { maritalStatus: 'married' }).incomeTaxAnnual).toBe(450_000);
  });

  it('adds a flat tax by income bracket', () => {
    const r = fake((r) => {
      r.income_tax.flat_taxes = [
        {
          id: 'flat',
          label: 'Forfait',
          label_en: 'Flat tax',
          period: 'annual',
          brackets: [
            { up_to: 600_000, amount: 900 },
            { up_to: 1_000_000, amount: 3_600 },
            { up_to: null, amount: 12_000 },
          ],
          explain: { fr: 'x', en: 'x' },
          ref: r.income_tax.ref,
        },
      ];
    });
    const low = pay(r, 60_000);
    expect(low.lines.find((l) => l.id === 'flat')!.employee).toBe(300);
    const high = pay(r, 400_000);
    expect(high.otherTaxes).toBe(1_000);
    expect(high.netSalary).toBe(high.grossTotal - high.employeeContributions - high.incomeTax - 1_000);
  });
});
