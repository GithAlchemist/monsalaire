import { describe, expect, it } from 'vitest';
import { baseForTargetNet, computePayslip, emptyInput, partsOf, rulesFor, type PayInput } from './index';

const rules = rulesFor('2026-12-13', 'GA');
const slip = (baseSalary: number, extra: Partial<PayInput> = {}, lang: 'fr' | 'en' = 'fr') => computePayslip({ ...emptyInput(), baseSalary, ...extra }, rules, lang);
const line = (s: ReturnType<typeof slip>, id: string) => s.lines.find((l) => l.id === id);

/*
 * Reference cases worked out by hand from the texts in sources/ (see sources/README.md):
 * - CNSS: 5 % employee (pension); employer 11 % pension, 5 % family benefits, 2 % work risks; all pay including
 *   benefits in kind, capped at 1 500 000 F a month (Social Security Code art. 26; rates and ceiling from the CLEISS,
 *   to be checked against the decree of December 2025);
 * - CNAMGS: 2 % employee, 4.1 % employer, on pay subject to income tax without benefits in kind, capped at
 *   2 500 000 F, nothing at or below the SMIG of 80 000 F (Decree 578 of 2016, art. 2 to 6);
 * - TCTS: 5 % of the month's pay after CNSS and CNAMGS, above 150 000 F (CGI art. 346 to 351);
 * - IRPP: yearly. Taxable pay, minus exempt bonuses (up to 4 000 000 F a year, art. 91), CNSS and CNAMGS (art. 92),
 *   the TCTS (art. 351), then 20 % for work expenses capped at 10 000 000 F (art. 94); rounded down to the thousand,
 *   divided by the parts (art. 168 and 170), scale per part (art. 174), multiplied by the parts, divided by twelve;
 * - Employer levies: FNH 3 % (2026 amending finance law) and CFP 0.5 % (2017 finance law), within the CNSS ceiling.
 *
 * Scale per part (art. 174), as written in the code: 0 up to 1 500 000; 5 % x Q - 75 000; 10 % x Q - 171 000 from
 * 1 920 001; 15 % x Q - 306 000 from 2 700 001; 20 % x Q - 486 000 from 3 600 001; 25 % x Q - 744 000 from 5 160 001;
 * 30 % x Q - 1 119 000 from 7 500 001; 35 % x Q - 1 669 000 from 11 000 001. These are the bracket rates of the rules
 * file, written in the "rate x Q minus a constant" form.
 */
describe('Gabon: payslips worked out by hand', () => {
  it('minimum wage, 80 000 F, single: no CNAMGS, no tax, net 76 000 F, cost 97 200 F', () => {
    // CNSS employee: 80 000 x 5 % = 4 000; CNAMGS: none, pay at the SMIG (Decree 578, art. 2)
    // TCTS: 80 000 - 4 000 < 150 000 -> 0
    // IRPP: 960 000 - 48 000 = 912 000; less 20 % = 729 600 -> 729 000, below 1 500 000 -> 0
    // Net: 80 000 - 4 000 = 76 000
    // Employer: CNSS 80 000 x 18 % = 14 400; FNH 2 400; CFP 400; cost 80 000 + 14 400 + 2 800 = 97 200
    const s = slip(80000);
    expect(line(s, 'cnamgs')!.employee).toBe(0);
    expect(line(s, 'cnamgs')!.employer).toBe(0);
    expect(s.employeeContributions).toBe(4000);
    expect(s.otherTaxes).toBe(0);
    expect(s.incomeTax).toBe(0);
    expect(s.netPay).toBe(76000);
    expect(s.employerContributions).toBe(14400);
    expect(s.employerTaxes).toBe(2800);
    expect(s.employerCost).toBe(97200);
    // Below the minimum monthly income (RMM, 150 000 F), not below the SMIG.
    expect(s.warnings).toHaveLength(1);
    expect(s.warnings[0]).toContain('RMM');
  });

  it('pays CNAMGS just above the SMIG', () => {
    expect(line(slip(80001), 'cnamgs')!.employee).toBe(1600);
  });

  it('middle pay, 600 000 F, single: TCTS 20 400 F, IRPP 45 500 F, net 492 100 F, cost 753 600 F', () => {
    // CNSS employee: 30 000; CNAMGS employee: 12 000; total 42 000
    // TCTS: (600 000 - 42 000 - 150 000) x 5 % = 408 000 x 5 % = 20 400
    // IRPP: 7 200 000 - 504 000 - 244 800 = 6 451 200; 20 % = 1 290 240; 5 160 960 -> 5 160 000
    //   one part: 20 % x 5 160 000 - 486 000 = 546 000 a year, 45 500 a month
    // Net: 600 000 - 42 000 - 20 400 - 45 500 = 492 100
    // Employer: CNSS 108 000 + CNAMGS 24 600 = 132 600; FNH 18 000 + CFP 3 000 = 21 000; cost 753 600
    const s = slip(600000);
    expect(s.employeeContributions).toBe(42000);
    expect(line(s, 'tcts')!.employee).toBe(20400);
    expect(s.incomeTaxAnnual).toBe(546000);
    expect(s.incomeTax).toBe(45500);
    expect(s.netPay).toBe(492100);
    expect(s.employerContributions).toBe(132600);
    expect(s.employerTaxes).toBe(21000);
    expect(s.employerCost).toBe(753600);
    expect(s.parts).toBe(1);
    expect(s.taxSteps.find((x) => x.kind === 'result' && x.amount === 5160000)).toBeTruthy();
  });

  it('same pay, married with 3 children: 3.5 parts, no IRPP, net 537 600 F', () => {
    // Parts: 2 + 3 x 0.5 = 3.5 (art. 170); 5 160 000 / 3.5 = 1 474 286, below 1 500 000 -> 0
    // Net: 600 000 - 42 000 - 20 400 = 537 600 (the TCTS ignores the family)
    const s = slip(600000, { maritalStatus: 'married', children: 3 });
    expect(s.parts).toBe(3.5);
    expect(s.incomeTax).toBe(0);
    expect(s.netPay).toBe(537600);
  });

  it('same pay, single parent with 2 children: 2.5 parts, IRPP 7 375 F', () => {
    // Parts: 1 + 2 x 0.5 + 0.5 = 2.5 (art. 170: "célibataire ou divorcé ayant deux enfants à charge : 2,5")
    // 5 160 000 / 2.5 = 2 064 000: 10 % x 2 064 000 - 171 000 = 35 400 per part; x 2.5 = 88 500 a year; 7 375 a month
    // Net: 600 000 - 42 000 - 20 400 - 7 375 = 530 225
    const s = slip(600000, { maritalStatus: 'divorced', children: 2 });
    expect(s.parts).toBe(2.5);
    expect(s.incomeTax).toBe(7375);
    expect(s.netPay).toBe(530225);
  });

  it('high pay above both ceilings, 3 000 000 F, married with 2 children: net 2 361 200 F, cost 3 425 000 F', () => {
    // CNSS employee: 1 500 000 x 5 % = 75 000; CNAMGS: 2 500 000 x 2 % = 50 000; total 125 000
    // TCTS: (3 000 000 - 125 000 - 150 000) x 5 % = 136 250
    // IRPP: 36 000 000 - 1 500 000 - 1 635 000 = 32 865 000; 20 % = 6 573 000 (below the 10 000 000 cap);
    //   26 292 000; 3 parts: 8 764 000 per part; 30 % x 8 764 000 - 1 119 000 = 1 510 200; x 3 = 4 530 600 a year,
    //   377 550 a month
    // Net: 3 000 000 - 125 000 - 136 250 - 377 550 = 2 361 200
    // Employer: CNSS 1 500 000 x 18 % = 270 000; CNAMGS 2 500 000 x 4.1 % = 102 500; FNH 45 000; CFP 7 500
    // Cost: 3 000 000 + 372 500 + 52 500 = 3 425 000
    const s = slip(3000000, { maritalStatus: 'married', children: 2 });
    expect(s.parts).toBe(3);
    expect(line(s, 'cnss_pension_employee')!.base).toBe(1500000);
    expect(line(s, 'cnamgs')!.base).toBe(2500000);
    expect(s.employeeContributions).toBe(125000);
    expect(line(s, 'tcts')!.employee).toBe(136250);
    expect(s.incomeTax).toBe(377550);
    expect(s.netPay).toBe(2361200);
    expect(line(s, 'fnh')!.base).toBe(1500000);
    expect(s.employerTaxes).toBe(52500);
    expect(s.employerCost).toBe(3425000);
  });

  it('caps the 20 % allowance at 10 000 000 F a year', () => {
    // 6 000 000 F a month, single. CNSS 75 000; CNAMGS 50 000; TCTS (6 000 000 - 125 000 - 150 000) x 5 % = 286 250
    // 72 000 000 - 1 500 000 - 3 435 000 = 67 065 000; 20 % would be 13 413 000 -> 10 000 000; 57 065 000
    // 35 % x 57 065 000 - 1 669 000 = 18 303 750 a year; 1 525 312.5 -> 1 525 313 a month
    const s = slip(6000000);
    expect(line(s, 'tcts')!.employee).toBe(286250);
    expect(s.incomeTaxAnnual).toBe(18303750);
    expect(s.incomeTax).toBe(1525313);
  });
});

describe('Gabon: bonuses exempt up to 4 000 000 F a year (CGI art. 91, 11°)', () => {
  it('exempts a monthly performance bonus within the yearly limit, from IRPP and TCTS but not from contributions', () => {
    // 500 000 base + 400 000 performance bonus, single. Gross 900 000.
    // CNSS 45 000; CNAMGS 18 000 (bonuses count for health insurance); total 63 000
    // Exempt: 12 x 400 000 = 4 800 000, capped at 4 000 000 a year, 333 333.33 a month
    // TCTS: (900 000 - 63 000 - 333 333.33 - 150 000) x 5 % = 17 683.33 -> 17 683
    // IRPP: 10 800 000 - 4 000 000 - 756 000 - 212 196 = 5 831 804; less 20 % (1 166 360.8) = 4 665 443.2 -> 4 665 000
    //   20 % x 4 665 000 - 486 000 = 447 000 a year, 37 250 a month
    // Net: 900 000 - 63 000 - 17 683 - 37 250 = 782 067
    const s = slip(500000, { items: { prime_rendement: 400000 } });
    expect(s.employeeContributions).toBe(63000);
    expect(line(s, 'tcts')!.employee).toBe(17683);
    expect(s.incomeTax).toBe(37250);
    expect(s.netPay).toBe(782067);
    expect(s.taxSteps.find((x) => x.amount === 4000000)?.kind).toBe('minus');
  });

  it('exempts a 13th month within the limit: only the contributions it bears change the tax', () => {
    // 600 000 base + 600 000 13th month, single.
    // Contributions: CNSS 1 200 000 x 5 % = 60 000; CNAMGS 1 200 000 x 2 % = 24 000; total 84 000
    // TCTS of the month: (1 200 000 - 84 000 - 600 000 exempt - 150 000) x 5 % = 18 300
    // IRPP, year with the payment: 7 800 000 - 600 000 - (504 000 + 42 000) - (244 800 + 18 300 - 20 400) = 6 411 300;
    //   less 20 % = 5 129 040 -> 5 129 000; 20 % x 5 129 000 - 486 000 = 539 800
    //   the regular year is 546 000: the payment lowers the year's tax by 6 200; month: 45 500 - 6 200 = 39 300
    // Net: 1 200 000 - 84 000 - 18 300 - 39 300 = 1 058 400
    const s = slip(600000, { exceptional: 600000 });
    expect(s.employeeContributions).toBe(84000);
    expect(line(s, 'tcts')!.employee).toBe(18300);
    expect(s.incomeTax).toBe(39300);
    expect(s.netPay).toBe(1058400);
  });

  it('taxes the part of the 13th month above what the bonuses left of the limit', () => {
    // 300 000 a month of performance bonus uses 3 600 000 of the limit; a 1 000 000 13th month has 400 000 left exempt.
    const withBonus = slip(1000000, { items: { prime_rendement: 300000 }, exceptional: 1000000 });
    const without = slip(1000000, { items: { prime_rendement: 300000 } });
    expect(withBonus.incomeTax).toBeGreaterThan(without.incomeTax);
    const exemptStep = withBonus.taxSteps.find((x) => x.label.startsWith('Primes exonérées'))!;
    expect(exemptStep.amount).toBe(4000000);
  });

  it('charges CNSS on a one-off payment only up to the ceiling', () => {
    // 1 400 000 base + 600 000 13th month: CNSS base 2 000 000 capped at 1 500 000 -> 75 000 (70 000 on the regular month)
    const s = slip(1400000, { exceptional: 600000 });
    expect(line(s, 'cnss_pension_employee')!.employee).toBe(75000);
  });
});

describe('Gabon: family quotient (CGI art. 170)', () => {
  const p = rules.income_tax.family.method === 'quotient' ? rules.income_tax.family.parts : null;
  it('counts half a part per child, six children at most', () => {
    expect(partsOf(p!, 'single', 0)).toBe(1);
    expect(partsOf(p!, 'married', 0)).toBe(2);
    expect(partsOf(p!, 'single', 1)).toBe(2);
    expect(partsOf(p!, 'married', 1)).toBe(2.5);
    expect(partsOf(p!, 'divorced', 3)).toBe(3);
    expect(partsOf(p!, 'married', 6)).toBe(5);
    expect(partsOf(p!, 'married', 8)).toBe(5);
    expect(partsOf(p!, 'single', 8)).toBe(4.5);
  });
});

describe('Gabon: nothing from another country shows', () => {
  it('has no Togo or Benin label or institution on a full payslip, in French and English', () => {
    const input = {
      maritalStatus: 'married' as const,
      children: 2,
      items: { prime_transport: 20000, prime_rendement: 50000, aen_logement: 60000, frais_rembourses: 10000 },
      exceptional: 200000,
      otherDeductions: 5000,
    };
    for (const lang of ['fr', 'en'] as const) {
      const s = slip(450000, input, lang);
      const all = [...s.lines.flatMap((l) => [l.label, l.explain]), ...s.taxSteps.flatMap((x) => [x.label, x.note ?? '']), ...s.warnings].join(' ');
      for (const word of ['Togo', 'OTR', 'AMU', 'CCIT', 'Bénin', 'Benin', 'ITS', 'VPS', 'ORTB', '28 %', '28%', 'arrêté 3790']) expect(all).not.toContain(word);
      expect(s.lines.find((l) => l.id === 'irpp')!.label).toContain('IRPP');
    }
  });

  it('writes the payslip in English', () => {
    const s = slip(600000, {}, 'en');
    expect(line(s, 'tcts')!.label).toBe('Supplementary wage tax (TCTS)');
    expect(line(s, 'tcts')!.explain).toContain('150,000 F');
    expect(s.taxSteps.map((x) => x.label)).toContain('20% allowance for work expenses');
  });

  it('finds the base salary for a target net', () => {
    const base = baseForTargetNet(500000, emptyInput(), rules);
    expect(computePayslip({ ...emptyInput(), baseSalary: base }, rules).netPay).toBeGreaterThanOrEqual(500000);
    expect(computePayslip({ ...emptyInput(), baseSalary: base - 1 }, rules).netPay).toBeLessThan(500000);
  });
});

describe('Gabon rules file', () => {
  it('is in francs CFA of Central Africa', () => {
    expect(rules.currency).toBe('XAF');
  });

  it('cites a source, an article and a page for every block, and a status', () => {
    const it_ = rules.income_tax;
    const blocks = [rules.minimum_wage, rules.minimum_wage.income_minimum!, ...rules.contributions, it_, ...(it_.wage_taxes ?? []), rules.overtime, ...rules.employer_taxes];
    for (const b of blocks) {
      expect(b.ref.source in rules.sources).toBe(true);
      expect(b.ref.article).toBeTruthy();
      expect(b.ref.page).toBeGreaterThan(0);
      expect(['verified', 'corroborated', 'to_verify']).toContain(b.status);
    }
    const refs = [...rules.checks.map((c) => c.ref), ...(rules.facts ?? []).map((f) => f.ref), ...Object.values(rules.refs), it_.exempt_bonuses!.ref];
    for (const ref of refs) {
      expect(ref.source in rules.sources).toBe(true);
      expect(ref.page).toBeGreaterThan(0);
    }
    for (const item of rules.pay_items) expect(item.label_en).toBeTruthy();
    expect(rules.open_questions.length).toBe(rules.open_questions_en!.length);
    expect(rules.not_modeled.length).toBe(rules.not_modeled_en!.length);
  });

  it('rests the CNSS and the RMM on their decrees, overtime on cross-checked guides (review of 17 December 2026)', () => {
    const cnss = rules.contributions.find((c) => c.id === 'cnss')!;
    expect(cnss.status).toBe('verified');
    expect(cnss.ref.source).toBe('ga-decret-0487-2025-cnss');
    expect(rules.contributions.find((c) => c.id === 'cnamgs')!.status).toBe('verified');
    expect(rules.minimum_wage.income_minimum!.status).toBe('verified');
    expect(rules.minimum_wage.income_minimum!.ref.source).toBe('ga-decret-0127-2010-rmm');
    expect(rules.overtime.status).toBe('corroborated');
    // A cross-checked line names at least two other sources.
    const ot = rules.checks.find((c) => c.status === 'corroborated')!;
    expect(ot.also!.length).toBeGreaterThanOrEqual(2);
    // Nothing left "to be checked" in the texts a visitor reads.
    const all = JSON.stringify([rules.contributions, rules.minimum_wage, rules.texts, rules.checks]);
    expect(all).not.toMatch(/à vérifier|still to be checked|still need checking/);
  });
});

describe('Gabon: minimum-wage warning (review of 17 December 2026)', () => {
  it('does not let overtime, entered as a bonus here, lift a pay below the SMIG of 80 000 F', () => {
    // No overtime rates in the texts found: overtime is entered as the "heures supplémentaires" item.
    expect(slip(70000, { items: { heures_supplementaires: 20000 } }).warnings.some((w) => /80.000/.test(w))).toBe(true);
    // Other bonuses still count, as before.
    expect(slip(70000, { items: { prime_assiduite: 20000 } }).warnings.some((w) => /SMIG/.test(w))).toBe(false);
  });
});

describe('Gabon: review of 17 December 2026, payslips worked out by hand', () => {
  it('low pay at the RMM, 150 000 F, single: no TCTS, no IRPP, net 139 500 F, cost 188 400 F', () => {
    // CNSS employee: 150 000 x 5 % = 7 500 (decree 0487, art. 2); CNAMGS: 150 000 x 2 % = 3 000
    // TCTS: 150 000 - 10 500 is below 150 000 -> 0
    // IRPP: 1 800 000 - 126 000 = 1 674 000; less 20 % = 1 339 200 -> 1 339 000, below 1 500 000 -> 0
    // Employer: CNSS 27 000 + CNAMGS 6 150 = 33 150; FNH 4 500 + CFP 750 = 5 250; cost 188 400
    const s = slip(150000);
    expect(s.employeeContributions).toBe(10500);
    expect(s.otherTaxes).toBe(0);
    expect(s.incomeTax).toBe(0);
    expect(s.netPay).toBe(139500);
    expect(s.employerCost).toBe(188400);
    expect(s.warnings).toHaveLength(0);
  });

  it('matches PaieGabon at 500 000 F to the franc on contributions and TCTS; IRPP 67 F higher (yearly rounding)', () => {
    // CNSS 25 000; CNAMGS 10 000; TCTS (500 000 - 35 000 - 150 000) x 5 % = 15 750 (PaieGabon: same)
    // IRPP: 6 000 000 - 420 000 - 189 000 = 5 391 000; less 20 % = 4 312 800 -> 4 312 000 (CGI art. 168, yearly)
    //   20 % x 4 312 000 - 486 000 = 376 400 a year; 31 366.67 -> 31 367 a month
    // PaieGabon shows 31 300: it rounds each month's base (359 400 -> 359 000, x 12 = 4 308 000 -> 375 600 a year).
    // Net: 500 000 - 35 000 - 15 750 - 31 367 = 417 883 (PaieGabon 417 950)
    const s = slip(500000);
    expect(s.employeeContributions).toBe(35000);
    expect(line(s, 'tcts')!.employee).toBe(15750);
    expect(s.incomeTaxAnnual).toBe(376400);
    expect(s.incomeTax).toBe(31367);
    expect(s.netPay).toBe(417883);
  });

  it('matches PaieGabon at 1 500 000 F on contributions and TCTS; IRPP 58 F higher (yearly rounding)', () => {
    // CNSS 75 000 (at the ceiling); CNAMGS 30 000; TCTS (1 500 000 - 105 000 - 150 000) x 5 % = 62 250
    // IRPP: 18 000 000 - 1 260 000 - 747 000 = 15 993 000; less 20 % = 12 794 400 -> 12 794 000
    //   35 % x 12 794 000 - 1 669 000 = 2 808 900 a year; 234 075 a month (PaieGabon 234 017)
    // Net: 1 500 000 - 105 000 - 62 250 - 234 075 = 1 098 675 (PaieGabon 1 098 733)
    const s = slip(1500000);
    expect(line(s, 'tcts')!.employee).toBe(62250);
    expect(s.incomeTax).toBe(234075);
    expect(s.netPay).toBe(1098675);
  });

  it('housing provided, transport allowance and overtime paid: net to pay 300 651 F, cost 495 736 F', () => {
    // 300 000 base + 25 000 transport + 31 000 overtime (entered as an item) + 40 000 housing provided, single.
    // Gross: 356 000 in cash + 40 000 in kind = 396 000
    // CNSS (all pay, benefits in kind included, decree 0487 art. 3): 396 000 x 5 % = 19 800; employer 18 % = 71 280
    // CNAMGS (pay subject to IRPP, benefits in kind left out, decree 578 art. 5): 356 000 x 2 % = 7 120; employer 14 596
    // TCTS: (396 000 - 26 920 - 150 000) x 5 % = 10 954
    // IRPP: 4 752 000 - 323 040 - 131 448 = 4 297 512; less 20 % = 3 438 009.6 -> 3 438 000
    //   15 % x 3 438 000 - 306 000 = 209 700 a year; 17 475 a month
    // Net salary: 396 000 - 26 920 - 10 954 - 17 475 = 340 651; less the housing provided: 300 651 to pay
    // Employer: 71 280 + 14 596 = 85 876; FNH 396 000 x 3 % = 11 880; CFP 1 980; cost 396 000 + 85 876 + 13 860 = 495 736
    const s = slip(300000, { items: { prime_transport: 25000, heures_supplementaires: 31000, aen_logement: 40000 } });
    expect(line(s, 'cnss_pension_employee')!.base).toBe(396000);
    expect(line(s, 'cnamgs')!.base).toBe(356000);
    expect(s.employeeContributions).toBe(26920);
    expect(line(s, 'tcts')!.employee).toBe(10954);
    expect(s.incomeTax).toBe(17475);
    expect(s.netPay).toBe(300651);
    expect(s.employerContributions).toBe(85876);
    expect(s.employerTaxes).toBe(13860);
    expect(s.employerCost).toBe(495736);
    expect(s.warnings).toHaveLength(0);
  });

  it('compares the RMM with pay without overtime or a one-off bonus (decree 0127 of 2010, art. 3)', () => {
    const rmm = (s: ReturnType<typeof slip>) => s.warnings.some((w) => w.includes('RMM'));
    // 140 000 + 20 000 of overtime: 160 000 gross, but 140 000 for the RMM -> flagged
    expect(rmm(slip(140000, { items: { heures_supplementaires: 20000 } }))).toBe(true);
    // 140 000 + a 20 000 13th month -> still flagged
    expect(rmm(slip(140000, { exceptional: 20000 }))).toBe(true);
    // 140 000 + a 15 000 transport allowance: 155 000 -> not flagged
    expect(rmm(slip(140000, { items: { prime_transport: 15000 } }))).toBe(false);
  });
});
