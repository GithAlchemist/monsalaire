import { describe, expect, it } from 'vitest';
import { baseForTargetNet, computePayslip, emptyInput, partsOf, rulesFor, type PayInput } from './index';

const rules = rulesFor('2026-12-16', 'CI');
const slip = (baseSalary: number, extra: Partial<PayInput> = {}, lang: 'fr' | 'en' = 'fr') => computePayslip({ ...emptyInput(), baseSalary, ...extra }, rules, lang);
const line = (s: ReturnType<typeof slip>, id: string) => s.lines.find((l) => l.id === id);

/*
 * Reference cases worked out by hand from the texts in sources/ (see sources/README.md):
 * - CNPS pension: 6.3 % employee, 7.7 % employer, capped at 3 375 000 F a month, base never below the SMIG
 *   (CNPS notice of January 2023, CLEISS, PwC);
 * - CNPS family benefits 5 %, maternity 0.75 %, work accidents 2 % (2 to 5 %), employer only, capped at 75 000 F
 *   (CNPS notice; 70 000 F for the CLEISS and PwC, to be checked), base never below the SMIG of 75 000 F, so
 *   75 000 F in practice;
 * - CMU: 1 000 F a month for the employee, half each (public service portal, CLEISS);
 * - employer payroll taxes: 2.8 % of gross pay for a local employee, 12 % for an expatriate (PwC);
 * - ITS: monthly, on gross taxable pay with no allowance and no deduction of contributions, scale 0 / 16 / 21 / 24 /
 *   28 / 32 % (tax code art. 119 bis), less a fixed reduction by parts (RICF, art. 120), never more than the tax.
 */
describe("Côte d'Ivoire: payslips worked out by hand", () => {
  it('middle pay, 300 000 F, single: ITS 39 000 F, net 241 600 F, cost 337 813 F', () => {
    // CNPS pension: 300 000 x 6.3 % = 18 900 (employee), x 7.7 % = 23 100 (employer)
    // Other branches on 75 000: 5 % = 3 750, 0.75 % = 562.5 -> 563, 2 % = 1 500; CMU 500 and 500
    // ITS: 16 % x 165 000 = 26 400; 21 % x 60 000 = 12 600 -> 39 000; one part: no reduction
    // Employer taxes: 2.8 % x 300 000 = 8 400
    // Net: 300 000 - 18 900 - 500 - 39 000 = 241 600; cost: 300 000 + 23 100 + 3 750 + 563 + 1 500 + 500 + 8 400
    const s = slip(300000);
    expect(line(s, 'cnps_retraite_employee')!.employee).toBe(18900);
    expect(line(s, 'cnps_retraite_employer')!.employer).toBe(23100);
    expect(line(s, 'cnps_pf')!.base).toBe(75000);
    expect(line(s, 'cnps_pf')!.employer).toBe(3750);
    expect(line(s, 'cnps_maternite')!.employer).toBe(563);
    expect(line(s, 'cnps_at')!.employer).toBe(1500);
    expect(line(s, 'cmu_employee')!.employee).toBe(500);
    expect(line(s, 'cmu_employer')!.employer).toBe(500);
    expect(s.employeeContributions).toBe(19400);
    expect(s.incomeTax).toBe(39000);
    expect(s.incomeTaxAnnual).toBe(468000);
    expect(s.employerTaxes).toBe(8400);
    expect(s.netPay).toBe(241600);
    expect(s.employerCost).toBe(337813);
    expect(s.warnings).toHaveLength(0);
  });

  it('570 000 F, married with two children: 3 parts, ITS 73 700 F, net 458 890 F', () => {
    // ITS: 26 400 + 21 % x 330 000 = 69 300 -> 95 700; RICF for 3 parts: 22 000 -> 73 700
    // CNPS: 570 000 x 6.3 % = 35 910. CMU: 500 F each for the employee and two children = 1 500
    // Net: 570 000 - 35 910 - 1 500 - 73 700 = 458 890
    const s = slip(570000, { maritalStatus: 'married', children: 2 });
    expect(s.parts).toBe(3);
    expect(s.incomeTax).toBe(73700);
    expect(s.netPay).toBe(458890);
  });

  it('1 470 000 F, single parent of two: 2.5 parts, ITS 288 300 F, net 1 087 590 F', () => {
    // ITS: 26 400 + 21 % x 560 000 = 117 600 + 24 % x 670 000 = 160 800 -> 304 800; 2.5 parts: 16 500 -> 288 300
    // CNPS: 1 470 000 x 6.3 % = 92 610. CMU for three people: 1 500. Net: 1 470 000 - 92 610 - 1 500 - 288 300 = 1 087 590
    const s = slip(1470000, { maritalStatus: 'single', children: 2 });
    expect(s.parts).toBe(2.5);
    expect(s.incomeTax).toBe(288300);
    expect(s.netPay).toBe(1087590);
  });

  it('caps the pension at 3 375 000 F and the other branches at 75 000 F', () => {
    const s = slip(4000000);
    expect(line(s, 'cnps_retraite_employee')!.base).toBe(3375000);
    expect(line(s, 'cnps_retraite_employee')!.employee).toBe(212625);
    expect(line(s, 'cnps_pf')!.employer).toBe(3750);
    // ITS on 4 000 000: 26 400 + 117 600 + 384 000 + 28 % x 1 600 000 = 448 000 -> 976 000
    expect(s.incomeTax).toBe(976000);
  });

  it('floors the CNPS base at the SMIG and flags pay below 75 000 F', () => {
    const s = slip(60000);
    expect(s.warnings[0]).toMatch(/75.000 F/);
    expect(line(s, 'cnps_retraite_employee')!.employee).toBe(Math.round(75000 * 0.063));
    expect(s.incomeTax).toBe(0);
    expect(slip(75000).warnings).toHaveLength(0);
  });

  it('never takes off more than the tax for the family reduction', () => {
    // 100 000 F, married: 16 % x 25 000 = 4 000, less up to 11 000 -> 0
    expect(slip(100000, { maritalStatus: 'married' }).incomeTax).toBe(0);
  });

  it('counts the parts of article 120', () => {
    const f = rules.income_tax.family;
    const p = f.method === 'reduction' ? f.parts : null;
    expect(partsOf(p!, 'single', 0)).toBe(1);
    expect(partsOf(p!, 'married', 0)).toBe(2);
    expect(partsOf(p!, 'single', 1)).toBe(2);
    expect(partsOf(p!, 'divorced', 1)).toBe(2);
    expect(partsOf(p!, 'married', 1)).toBe(2.5);
    expect(partsOf(p!, 'widowed', 0)).toBe(1);
    expect(partsOf(p!, 'widowed', 1)).toBe(2.5);
    expect(partsOf(p!, 'single', 4)).toBe(3.5);
    expect(partsOf(p!, 'married', 3)).toBe(3.5);
    expect(partsOf(p!, 'married', 9)).toBe(5);
  });

  it('taxes a 13th month with the pay of the month it is paid in', () => {
    // 300 000 F and a 13th month of 300 000 F: 600 000 this month -> 26 400 + 21 % x 360 000 = 102 000, 63 000 more
    const s = slip(300000, { exceptional: 300000 });
    expect(s.incomeTax).toBe(39000 + 63000);
    expect(line(s, 'cnps_retraite_employee')!.employee).toBe(37800);
  });

  it('lets the employer pick a work accident rate and the expatriate payroll tax', () => {
    const s = slip(300000, { workRiskSurcharge: 3, employerOptions: { impots_employeur: 1 } });
    expect(line(s, 'cnps_at')!.employer).toBe(3750);
    expect(s.employerTaxes).toBe(36000);
  });

  it('leaves reimbursed expenses out of tax and contributions', () => {
    const s = slip(300000, { items: { frais_rembourses: 20000 } });
    expect(s.taxableMonthly).toBe(300000);
    expect(s.netPay).toBe(slip(300000).netPay + 20000);
  });
});

describe("Côte d'Ivoire: nothing from another country shows", () => {
  it('has no Togo, Benin, Gabon or Senegal label or institution on a full payslip, in French and English', () => {
    const input = {
      maritalStatus: 'married' as const,
      children: 2,
      items: { prime_rendement: 50000, heures_supplementaires: 20000, frais_rembourses: 10000 },
      exceptional: 200000,
      otherDeductions: 5000,
    };
    for (const lang of ['fr', 'en'] as const) {
      const s = slip(650000, input, lang);
      const all = [...s.lines.flatMap((l) => [l.label, l.explain]), ...s.taxSteps.flatMap((x) => [x.label, x.note ?? '']), ...s.warnings].join(' ');
      for (const word of ['Togo', 'OTR', 'AMU', 'CCIT', 'Bénin', 'Benin', 'VPS', 'ORTB', 'Gabon', 'CNSS', 'CNAMGS', 'TCTS', 'IRPP', 'FNH', 'Sénégal', 'Senegal', 'IPRES', 'CSS', 'TRIMF', 'CFCE'])
        expect(all).not.toContain(word);
      expect(s.lines.find((l) => l.id === 'its')!.label).toContain('(ITS)');
    }
  });

  it('writes the payslip in English', () => {
    const s = slip(300000, { maritalStatus: 'married', children: 1 }, 'en');
    expect(line(s, 'cmu_employee')!.label).toBe('CMU (employee share)');
    expect(s.taxSteps.map((x) => x.label)).toContain('Family-charge reduction, RICF (2.5 parts)');
  });

  it('finds the base salary for a target net', () => {
    const base = baseForTargetNet(500000, emptyInput(), rules);
    expect(computePayslip({ ...emptyInput(), baseSalary: base }, rules).netPay).toBeGreaterThanOrEqual(500000);
    expect(computePayslip({ ...emptyInput(), baseSalary: base - 1 }, rules).netPay).toBeLessThan(500000);
  });
});

describe("Côte d'Ivoire rules file", () => {
  it('is in francs CFA of West Africa', () => {
    expect(rules.currency).toBe('XOF');
  });

  it('cites a source, an article and a page for every block, and a status', () => {
    const it_ = rules.income_tax;
    const blocks = [rules.minimum_wage, ...rules.contributions, it_, rules.overtime, ...rules.employer_taxes];
    for (const b of blocks) {
      expect(b.ref.source in rules.sources).toBe(true);
      expect(b.ref.article).toBeTruthy();
      expect(b.ref.page).toBeGreaterThan(0);
      expect(['verified', 'corroborated', 'to_verify']).toContain(b.status);
    }
    const refs = [...rules.checks.flatMap((c) => [c.ref, ...(c.also ?? [])]), ...(rules.facts ?? []).map((f) => f.ref), ...Object.values(rules.refs)];
    for (const ref of refs) {
      expect(ref.source in rules.sources).toBe(true);
      expect(ref.page).toBeGreaterThan(0);
    }
    for (const item of rules.pay_items) expect(item.label_en).toBeTruthy();
    expect(rules.open_questions.length).toBe(rules.open_questions_en!.length);
    expect(rules.not_modeled.length).toBe(rules.not_modeled_en!.length);
  });

  it('marks the CNPS rates (the fund’s own page) and the ITS (the ordinance) as verified, the rest as cross-checked', () => {
    expect(rules.contributions.find((c) => c.id === 'cnps_retraite')!.status).toBe('verified');
    expect(rules.contributions.find((c) => c.id === 'cnps_autres')!.status).toBe('verified');
    expect(rules.contributions.find((c) => c.id === 'cmu')!.status).toBe('corroborated');
    expect(rules.employer_taxes[0].status).toBe('corroborated');
    expect(rules.working_time.status).toBe('corroborated');
    expect(rules.overtime.status).toBe('corroborated');
    expect(rules.income_tax.status).toBe('verified');
    // Every cross-checked rule cites at least two sources.
    for (const c of rules.checks.filter((x) => x.status === 'corroborated')) expect(1 + (c.also?.length ?? 0)).toBeGreaterThanOrEqual(2);
    // The disputed ceiling is an open question naming both readings.
    expect(rules.open_questions[0]).toMatch(/75 000 F/);
    expect(rules.open_questions[0]).toMatch(/70 000 F/);
  });
});

describe("Côte d'Ivoire: rules added from the CNPS page, the fiscal annexes and the guides", () => {
  it('charges the CMU for a spouse with no income and each child, the employee alone beyond six children', () => {
    // Married, spouse with no income, eight children: shared for 1 + 1 + 6 people; the employee pays 1 000 F for two
    const s = slip(300000, { maritalStatus: 'married', spouses: 1, children: 8 });
    expect(line(s, 'cmu_employee')!.employee).toBe(500 * 8 + 1000 * 2);
    expect(line(s, 'cmu_employer')!.employer).toBe(500 * 8);
  });

  it('exempts the transport allowance up to 30 000 F and taxes the excess', () => {
    const s = slip(300000, { items: { prime_transport: 40000 } });
    expect(s.reimbursements).toBe(30000);
    expect(s.taxableMonthly).toBe(310000);
    expect(s.bases.cnps_retraite).toBe(310000);
  });

  it('pays overtime at +15 % from the 41st to the 46th hour, then +50 %', () => {
    const s = slip(300000, { overtimeHours: { ot_15: 6, ot_50: 2 } });
    expect(line(s, 'ot_15')!.employee).toBe(Math.round((300000 / 173.33) * 1.15 * 6));
    expect(line(s, 'ot_50')!.employee).toBe(Math.round((300000 / 173.33) * 1.5 * 2));
  });
});
