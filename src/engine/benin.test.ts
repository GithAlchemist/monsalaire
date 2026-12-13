import { describe, expect, it } from 'vitest';
import { baseForTargetNet, computePayslip, emptyInput, rulesFor, seniorityRate, type PayInput } from './index';

const rules = rulesFor('2026-12-13', 'BJ');
const slip = (baseSalary: number, extra: Partial<PayInput> = {}, lang: 'fr' | 'en' = 'fr') => computePayslip({ ...emptyInput(), baseSalary, ...extra }, rules, lang);
const line = (s: ReturnType<typeof slip>, id: string) => s.lines.find((l) => l.id === id);

/*
 * Reference cases worked out by hand from the texts in sources/ (see sources/README.md):
 * - CNSS: 3.6 % employee (pension), employer 6.4 % pension + 9 % family benefits + 1 to 4 % occupational risks, on all
 *   pay including benefits in kind, no floor and no ceiling (Social Security Code art. 22, CNSS rates page);
 * - ITS: monthly scale on the month's taxable gross, nothing deducted (CGI 2025 art. 122 to 125): 0 % up to 60 000,
 *   10 % to 150 000, 15 % to 250 000, 19 % to 500 000, 30 % above; base rounded down to the thousand, tax to the
 *   nearest ten (art. 514);
 * - VPS: 4 % of the ITS base, paid by the employer (art. 191 to 194).
 */
describe('Benin: three payslips worked out by hand', () => {
  it('low pay, 80 000 F, single: net 75 120 F, employer cost 96 320 F', () => {
    // CNSS employee: 80 000 x 3.6 % = 2 880
    // ITS: base 80 000; (80 000 - 60 000) x 10 % = 2 000
    // Net: 80 000 - 2 880 - 2 000 = 75 120
    // Employer: 80 000 x (9 % + 1 % + 6.4 %) = 7 200 + 800 + 5 120 = 13 120; VPS 80 000 x 4 % = 3 200
    // Cost: 80 000 + 13 120 + 3 200 = 96 320
    const s = slip(80000);
    expect(s.employeeContributions).toBe(2880);
    expect(s.incomeTax).toBe(2000);
    expect(s.netPay).toBe(75120);
    expect(s.employerContributions).toBe(13120);
    expect(s.employerTaxes).toBe(3200);
    expect(s.employerCost).toBe(96320);
  });

  it('middle pay, 300 000 F and a 25 000 F transport allowance, married with 3 children: ITS 38 250 F, net 275 050 F', () => {
    // Gross: 300 000 + 25 000 = 325 000 (transport allowances are taxable, CGI art. 122)
    // CNSS employee: 325 000 x 3.6 % = 11 700
    // ITS: 90 000 x 10 % + 100 000 x 15 % + 75 000 x 19 % = 9 000 + 15 000 + 14 250 = 38 250
    // Net: 325 000 - 11 700 - 38 250 = 275 050
    // Employer: 325 000 x 16.4 % = 53 300; VPS 13 000; cost 325 000 + 53 300 + 13 000 = 391 300
    const family = { spouses: 1, children: 3, maritalStatus: 'married' as const };
    const s = slip(300000, { items: { prime_transport: 25000 }, ...family });
    expect(s.grossTotal).toBe(325000);
    expect(s.employeeContributions).toBe(11700);
    expect(s.incomeTax).toBe(38250);
    expect(s.netPay).toBe(275050);
    expect(s.employerCost).toBe(391300);
    // The ITS has no reduction for family charges since the 2020 finance law: the same pay without family gives the same.
    expect(slip(300000, { items: { prime_transport: 25000 } }).netPay).toBe(275050);
    expect(s.dependents).toBe(0);
  });

  it('high pay, 1 200 000 F, 8 years, housing in kind, 3 % work-risk rate: net 870 596 F', () => {
    // Seniority (2005 agreement art. 65): 5 % from 5 years, +1 point a year from the 7th: 7 % at 8 years
    //   1 200 000 x 7 % = 84 000
    // Housing in kind at the flat rate of 15 % of the base salary (CGI art. 123): 180 000
    // Gross: 1 200 000 + 84 000 + 180 000 = 1 464 000
    // CNSS employee: 1 464 000 x 3.6 % = 52 704
    // ITS: 9 000 + 15 000 + 250 000 x 19 % + (1 464 000 - 500 000) x 30 % = 9 000 + 15 000 + 47 500 + 289 200 = 360 700
    // Net salary: 1 464 000 - 52 704 - 360 700 = 1 050 596; net pay, housing received in kind: 1 050 596 - 180 000 = 870 596
    // Employer: 1 464 000 x (9 % + 3 % + 6.4 %) = 131 760 + 43 920 + 93 696 = 269 376; VPS 58 560
    // Cost: 1 464 000 + 269 376 + 58 560 = 1 791 936
    const s = slip(1200000, { seniorityYears: 8, items: { aen_logement: 180000 }, workRiskSurcharge: 2 });
    expect(s.seniority.amount).toBe(84000);
    expect(s.grossTotal).toBe(1464000);
    expect(s.bases.cnss).toBe(1464000);
    expect(s.employeeContributions).toBe(52704);
    expect(s.incomeTax).toBe(360700);
    expect(s.netSalary).toBe(1050596);
    expect(s.netPay).toBe(870596);
    expect(line(s, 'cnss_work_risk')!.employer).toBe(43920);
    expect(s.employerContributions).toBe(269376);
    expect(s.employerTaxes).toBe(58560);
    expect(s.employerCost).toBe(1791936);
    expect(s.marginalRate).toBe(0.3);
  });
});

describe('Benin: ITS details (CGI 2025)', () => {
  it('rounds the base down to the thousand (art. 514)', () => {
    // 123 456 -> 123 000; (123 000 - 60 000) x 10 % = 6 300
    expect(slip(123456).incomeTax).toBe(6300);
  });

  it('taxes a 13th month at the average rate (art. 126), rounded to the nearest ten', () => {
    // Regular pay 250 500: base 250 000, tax 9 000 + 15 000 = 24 000
    // With a 100 000 F one-off payment: 24 000 x (350 500 / 250 500) = 33 580.84 -> 33 580
    const s = slip(250500, { exceptional: 100000 });
    expect(s.incomeTax).toBe(33580);
    // Without the relief the month would be taxed on 350 000: 9 000 + 15 000 + 19 000 = 43 000
    expect(s.incomeTax).toBeLessThan(43000);
    // 300 000 + 300 000: 33 500 x 2 = 67 000
    expect(slip(300000, { exceptional: 300000 }).incomeTax).toBe(67000);
  });

  it('adds the ORTB levy: 1 000 F in March for everyone, 3 000 F in June above the first band (art. 125-2)', () => {
    expect(line(slip(55000, { month: 3 }), 'ortb_march')!.employee).toBe(1000);
    expect(line(slip(55000, { month: 6 }), 'ortb_june')).toBeUndefined();
    const june = slip(200000, { month: 6 });
    expect(line(june, 'ortb_june')!.employee).toBe(3000);
    expect(june.netPay).toBe(slip(200000).netPay - 3000);
    expect(line(slip(200000, { month: 9 }), 'ortb_june')).toBeUndefined();
  });

  it('keeps the CNSS on pay below the SMIG, with a warning (no floor in the code)', () => {
    const s = slip(40000);
    expect(s.bases.cnss).toBe(40000);
    expect(s.employeeContributions).toBe(1440);
    expect(s.warnings.some((w) => /52.000 F/.test(w) && w.includes('2022-692'))).toBe(true);
  });

  it('leaves expense reimbursements out of ITS and CNSS (Social Security Code art. 22)', () => {
    const a = slip(300000);
    const b = slip(300000, { items: { frais_rembourses: 40000 } });
    expect(b.incomeTax).toBe(a.incomeTax);
    expect(b.employeeContributions).toBe(a.employeeContributions);
    expect(b.netPay).toBe(a.netPay + 40000);
  });

  it('applies the VPS options: 4 %, 2 % (private schools), exempt', () => {
    expect(slip(500000).employerTaxes).toBe(20000);
    expect(slip(500000, { employerOptions: { vps: 1 } }).employerTaxes).toBe(10000);
    expect(slip(500000, { employerOptions: { vps: 2 } }).employerTaxes).toBe(0);
  });
});

describe('Benin: seniority and overtime', () => {
  it.each([
    [2, 0], [3, 0.03], [4, 0.03], [5, 0.05], [6, 0.05], [7, 0.06], [10, 0.09], [20, 0.19], [30, 0.19],
  ])('%i years -> %f (2005 agreement art. 65)', (y, r) => expect(seniorityRate(y, rules)).toBeCloseTo(r));

  it('pays overtime at the Labour Code minimum rates (art. 147) on base / 173.33', () => {
    const s = slip(173330, { overtimeHours: { ot_12: 8, ot_night_100: 2 } });
    expect(line(s, 'ot_12')!.employee).toBe(Math.round(8 * 1000 * 1.12));
    expect(line(s, 'ot_night_100')!.employee).toBe(Math.round(2 * 1000 * 2));
  });
});

describe('Benin: nothing from Togo shows', () => {
  it('has no Togo label or institution on a full payslip, in French and English', () => {
    const input = { seniorityYears: 9, items: { prime_transport: 20000, aen_vehicule: 30000, frais_rembourses: 10000 }, overtimeHours: { ot_35: 3 }, exceptional: 200000, otherDeductions: 5000, month: 6 };
    for (const lang of ['fr', 'en'] as const) {
      const s = slip(450000, input, lang);
      const all = [...s.lines.flatMap((l) => [l.label, l.explain]), ...s.taxSteps.flatMap((x) => [x.label, x.note ?? '']), ...s.warnings].join(' ');
      for (const word of ['Togo', 'OTR', 'AMU', 'CCIT', 'IRPP', '28 %', '28%', 'sursalaire', 'arrêté 3790']) expect(all).not.toContain(word);
      expect(s.lines.find((l) => l.kind === 'tax')!.label).toContain('ITS');
    }
  });

  it('finds the base salary for a target net', () => {
    const base = baseForTargetNet(300000, emptyInput(), rules);
    expect(computePayslip({ ...emptyInput(), baseSalary: base }, rules).netPay).toBeGreaterThanOrEqual(300000);
    expect(computePayslip({ ...emptyInput(), baseSalary: base - 1 }, rules).netPay).toBeLessThan(300000);
  });
});

describe('Benin rules file', () => {
  it('cites a source, an article and a page for every block, and a status', () => {
    const blocks = [rules.minimum_wage, ...rules.contributions, rules.income_tax, rules.overtime, rules.seniority!, ...rules.employer_taxes];
    for (const b of blocks) {
      expect(b.ref.source in rules.sources).toBe(true);
      expect(b.ref.article).toBeTruthy();
      expect(b.ref.page).toBeGreaterThan(0);
      expect(['verified', 'to_verify']).toContain(b.status);
    }
    for (const item of rules.pay_items) expect(item.label_en).toBeTruthy();
  });
});

describe('Benin: edge cases found in review', () => {
  it('taxes a one-off payment on the monthly scale when there is no regular pay to average', () => {
    // No base salary: 300 000 F alone -> 9 000 + 15 000 + 50 000 x 19 % = 33 500
    const s = computePayslip({ ...emptyInput(), baseSalary: 0, exceptional: 300000 }, rules);
    expect(s.incomeTax).toBe(33500);
  });
});
