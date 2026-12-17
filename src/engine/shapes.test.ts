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

describe('shapes added for Gabon', () => {
  it('deducts capped contributions from the tax as withheld, not on the whole pay', () => {
    const r = fake((r) => {
      annualScale(r.income_tax);
      r.contributions[0].ceiling = 200_000;
      r.income_tax.steps = [{ kind: 'contributions', parts: [{ scheme: 'cnss' }], label: { fr: 'Cotisations', en: 'Contributions' } }];
    });
    // Employee pension 3.6 % on 200 000 (not 500 000): 7 200 a month, 86 400 a year
    const s = pay(r, 500_000);
    expect(s.employeeContributions).toBe(7_200);
    expect(s.taxSteps.find((x) => x.label === 'Cotisations')!.amount).toBe(86_400);
  });

  it('charges nothing in a scheme at or below its exemption threshold', () => {
    const r = fake((r) => {
      r.contributions[0].exempt_at_or_below = 'minimum_wage';
      r.contributions[0].explain_exempt = { fr: 'Exonéré jusqu’au SMIG ({smig})', en: 'Exempt up to the minimum wage ({smig})' };
    });
    const at = pay(r, r.minimum_wage.smig_monthly);
    expect(at.employeeContributions + at.employerContributions).toBe(0);
    expect(at.lines.find((l) => l.id === 'cnss_pension_employee')!.explain).toContain('Exonéré');
    expect(pay(r, r.minimum_wage.smig_monthly + 1).employeeContributions).toBeGreaterThan(0);
  });

  it('caps an employer tax at its own ceiling', () => {
    const r = fake((r) => {
      r.employer_taxes = [{ ...structuredClone(rulesFor('2026-12-13', 'BJ').employer_taxes[0]), rounding: undefined, ceiling: 100_000 }];
    });
    expect(pay(r, 500_000).employerTaxes).toBe(4_000);
  });

  it('caps the children counted in the parts', () => {
    expect(partsOf({ single: 1, married: 2, per_child: 0.5, single_parent_extra: 0.5, max_children: 2, max: 10 }, 'single', 5)).toBe(2.5);
  });

  it('withholds a wage tax above a monthly allowance, deductible from the income tax, and exempts bonuses within a yearly cap', () => {
    const r = fake((r) => {
      annualScale(r.income_tax);
      r.income_tax.exempt_bonuses = { items: ['prime_rendement'], exceptional: true, annual_cap: 1_200_000, ref: r.income_tax.ref };
      r.income_tax.wage_taxes = [
        { id: 'wt', label: 'Taxe', label_en: 'Tax', rate: 0.1, allowance_monthly: 100_000, deduct: ['cnss'], exempt_bonuses: true, explain: { fr: 'x', en: 'x' }, ref: r.income_tax.ref, status: 'verified' },
      ];
      r.income_tax.steps = [
        { kind: 'exempt_bonuses', label: { fr: 'Primes', en: 'Bonuses' } },
        { kind: 'wage_tax', tax: 'wt', label: { fr: 'Taxe', en: 'Tax' } },
      ];
    });
    // 300 000 base + 150 000 bonus. CNSS 3.6 % of 450 000 = 16 200. Exempt: min(1 800 000, 1 200 000) / 12 = 100 000
    // Wage tax: (450 000 - 16 200 - 100 000 - 100 000) x 10 % = 23 380
    // Income tax: 5 400 000 - 1 200 000 - 280 560 = 3 919 440 -> 3 919 000; (3 919 000 - 1 200 000) x 20 % = 543 800
    const s = pay(r, 300_000, { items: { prime_rendement: 150_000 } });
    expect(s.lines.find((l) => l.id === 'wt')!.employee).toBe(23_380);
    expect(s.otherTaxes).toBe(23_380);
    expect(s.incomeTaxAnnual).toBe(543_800);
  });
});

describe('wage taxes and exempt statuses', () => {
  it('withholds and deducts no wage tax for a status exempt from the income tax', () => {
    const r = fake((r) => {
      annualScale(r.income_tax);
      r.statuses = [...r.statuses, { id: 'apprentice', label: { fr: 'Apprenti', en: 'Apprentice' }, payslip: { fr: 'Apprenti', en: 'Apprentice' } }];
      r.income_tax.exempt_statuses = ['apprentice'];
      r.income_tax.wage_taxes = [
        { id: 'wt', label: 'Taxe', label_en: 'Tax', rate: 0.1, allowance_monthly: 0, deduct: [], exempt_bonuses: false, explain: { fr: 'x', en: 'x' }, ref: r.income_tax.ref, status: 'verified' },
      ];
      r.income_tax.steps = [{ kind: 'wage_tax', tax: 'wt', label: { fr: 'Taxe', en: 'Tax' } }];
    });
    const s = pay(r, 300_000, { status: 'apprentice' });
    expect(s.otherTaxes).toBe(0);
    expect(s.taxSteps.find((x) => x.label === 'Taxe')?.amount ?? 0).toBe(0);
  });
});

describe('shapes added for Senegal', () => {
  it('charges a scheme only on the part of its base above a threshold, within its ceiling', () => {
    const r = fake((r) => {
      const sc = structuredClone(r.contributions[0]);
      sc.id = 'top';
      sc.ceiling = 900_000;
      sc.charged_above = 300_000;
      sc.explain_not_charged = { fr: 'Rien sous {threshold}', en: 'Nothing below {threshold}' };
      sc.lines = [{ id: 'top_line', label: 'Complémentaire', label_en: 'Top-up', employee_rate: 0.02, employer_rate: 0.03, explain: { fr: 'x', en: 'x' } }];
      r.contributions.push(sc);
    });
    const at = pay(r, 300_000).lines.find((l) => l.id === 'top_line')!;
    expect(at.employee).toBe(0);
    expect(at.employer).toBe(0);
    expect(at.explain).toMatch(/Rien sous 300.000 F/);
    const above = pay(r, 1_000_000).lines.find((l) => l.id === 'top_line')!;
    // (900 000 - 300 000) = 600 000 x 2 % and 3 %
    expect(above.base).toBe(600_000);
    expect(above.employee).toBe(12_000);
    expect(above.employer).toBe(18_000);
  });

  it('counts a widowed parent as married and adds a part for a spouse without income', () => {
    const p = { single: 1, married: 1.5, widowed: 1, widowed_with_children: 1.5, per_child: 0.5, spouse_without_income: 0.5, max: 5 };
    expect(partsOf(p, 'widowed', 0)).toBe(1);
    expect(partsOf(p, 'widowed', 2)).toBe(2.5);
    expect(partsOf(p, 'married', 2, true)).toBe(3);
    expect(partsOf(p, 'divorced', 2, true)).toBe(2);
  });

  it('gives a widowed parent counted as married no single-parent extra on top', () => {
    const p = { single: 1, married: 2, widowed: 1, widowed_with_children: 2, per_child: 0.5, single_parent_extra: 0.5, max: 5 };
    expect(partsOf(p, 'widowed', 1)).toBe(2.5);
    expect(partsOf(p, 'single', 1)).toBe(2);
    // Without a widowed base of its own, a widowed parent is a single parent.
    expect(partsOf({ ...p, widowed_with_children: undefined }, 'widowed', 1)).toBe(2);
  });

  it('counts a flat tax twice for a married person whose spouse has no income', () => {
    const r = fake((r) => {
      r.income_tax.flat_taxes = [
        { id: 'ft', label: 'Forfait', label_en: 'Flat', period: 'monthly', spouse_without_income: true, brackets: [{ up_to: null, amount: 500 }], explain: { fr: 'x', en: 'x' }, ref: r.income_tax.ref },
      ];
    });
    const ft = (extra: Partial<PayInput>) => pay(r, 200_000, extra).lines.find((l) => l.id === 'ft')!.employee;
    expect(ft({})).toBe(500);
    expect(ft({ maritalStatus: 'married', spouses: 0 })).toBe(500);
    expect(ft({ maritalStatus: 'married', spouses: 1 })).toBe(1000);
    expect(ft({ maritalStatus: 'single', spouses: 1 })).toBe(500);
  });
});

describe('an allowance exempt up to a monthly amount', () => {
  it('treats the part up to the limit as a refund and the excess as pay', () => {
    const r = fake((r) => {
      r.pay_items.push({ id: 'transport', label: 'Transport', label_en: 'Transport', subject: [r.income_tax.base, r.contributions[0].base], cash: true, exempt_monthly: 10_000 });
    });
    const under = pay(r, 200_000, { items: { transport: 8_000 } });
    expect(under.reimbursements).toBe(8_000);
    expect(under.taxableMonthly).toBe(200_000);
    const over = pay(r, 200_000, { items: { transport: 15_000 } });
    expect(over.reimbursements).toBe(10_000);
    expect(over.taxableMonthly).toBe(205_000);
    expect(over.grossTotal).toBe(205_000);
  });
});

describe('an exempt limit chosen among several (by town)', () => {
  it('uses the first limit by default, the chosen one otherwise, the last one past the end', () => {
    const r = fake((r) => {
      r.pay_items.push({
        id: 'transport', label: 'Transport', label_en: 'Transport', subject: [r.income_tax.base, r.contributions[0].base], cash: true,
        exempt_options: [{ label: { fr: 'A', en: 'A' }, amount: 10_000 }, { label: { fr: 'B', en: 'B' }, amount: 6_000 }],
        explain_exempt: { fr: '{amount} ({option})', en: '{amount} ({option})' },
      });
    });
    const at = (k?: number) => pay(r, 200_000, { items: { transport: 15_000 }, ...(k === undefined ? {} : { itemOptions: { transport: k } }) });
    expect(at().reimbursements).toBe(10_000);
    expect(at().taxableMonthly).toBe(205_000);
    expect(at(1).reimbursements).toBe(6_000);
    expect(at(1).taxableMonthly).toBe(209_000);
    expect(at(1).lines.find((l) => l.id === 'transport_exempt')!.explain).toContain('(B)');
    expect(at(7).reimbursements).toBe(6_000);
  });
});

describe('the minimum-wage warning', () => {
  it('ignores overtime and a one-off payment', () => {
    const r = fake((r) => {
      r.overtime.rates = [{ id: 'ot', label: 'OT', label_en: 'OT', rate: 0.5 }];
    });
    const smig = r.minimum_wage.smig_monthly;
    expect(pay(r, smig - 1, { overtimeHours: { ot: 20 } }).warnings.length).toBeGreaterThan(0);
    expect(pay(r, smig - 1, { exceptional: smig }).warnings.length).toBeGreaterThan(0);
    expect(pay(r, smig, { overtimeHours: { ot: 20 } }).warnings).toHaveLength(0);
  });
});
