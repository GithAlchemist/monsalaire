import { describe, expect, it } from 'vitest';
import { baseForTargetNet, computePayslip, emptyInput, partsOf, rulesFor, type PayInput } from './index';

const rules = rulesFor('2026-12-16', 'SN');
const slip = (baseSalary: number, extra: Partial<PayInput> = {}, lang: 'fr' | 'en' = 'fr') => computePayslip({ ...emptyInput(), baseSalary, ...extra }, rules, lang);
const line = (s: ReturnType<typeof slip>, id: string) => s.lines.find((l) => l.id === id);

/*
 * Reference cases worked out by hand from the texts in sources/ (see sources/README.md):
 * - IPRES general scheme: 5.6 % employee, 8.4 % employer, capped at 432 000 F a month; managers' complementary
 *   scheme (cadres only): 2.4 % and 3.6 % of all pay up to 1 296 000 F, from the first franc (rates, ceilings and
 *   the worked example of a manager on 450 000 F on the CSS and IPRES portal NDAMLI; Social Security Code 2026
 *   art. 73, 74, 243);
 * - CSS: family benefits 7 % and work accidents 1 % (1, 3 or 5 %), employer only, capped at 63 000 F, base never
 *   below the SMIG (so 63 000 F in practice);
 * - CFCE: 3 % of gross pay, employer (CGI art. 266, 267);
 * - IR: yearly. Gross taxable pay minus a 30 % allowance capped at 900 000 F (art. 182), rounded down to the
 *   thousand (art. 173), scale 0 / 20 / 30 / 35 / 37 / 40 / 43 % (art. 173), then a reduction by parts: rate of the
 *   tax between a floor and a ceiling (art. 174), never more than the tax; divided by twelve;
 * - TRIMF: a yearly amount by band of gross annual pay (art. 282), counted twice for a married employee whose
 *   spouse has no income (art. 276), divided by twelve.
 */
describe('Senegal: payslips worked out by hand', () => {
  it('middle pay, 300 000 F, single: IR 44 500 F, TRIMF 1 000 F, net 237 700 F, cost 339 240 F', () => {
    // IPRES: 300 000 x 5.6 % = 16 800 (employee), x 8.4 % = 25 200 (employer); complementary: none (<= 432 000)
    // CSS: 63 000 x 7 % = 4 410 and x 1 % = 630; CFCE: 300 000 x 3 % = 9 000
    // IR: 3 600 000; 30 % = 1 080 000, capped at 900 000 -> 2 700 000
    //   0 on 630 000; 20 % x 870 000 = 174 000; 30 % x 1 200 000 = 360 000 -> 534 000 a year, 44 500 a month
    //   one part: no reduction
    // TRIMF: 3 600 000 a year is in the 2 000 000 to 6 999 999 band: 12 000 a year, 1 000 a month
    // Net: 300 000 - 16 800 - 44 500 - 1 000 = 237 700; cost: 300 000 + 25 200 + 4 410 + 630 + 9 000 = 339 240
    const s = slip(300000);
    expect(s.employeeContributions).toBe(16800);
    expect(line(s, 'ipres_rcc_employee')!.employee).toBe(0);
    expect(line(s, 'css_family')!.employer).toBe(4410);
    expect(line(s, 'css_work_risk')!.employer).toBe(630);
    expect(s.incomeTaxAnnual).toBe(534000);
    expect(s.incomeTax).toBe(44500);
    expect(line(s, 'trimf')!.employee).toBe(1000);
    expect(s.otherTaxes).toBe(1000);
    expect(s.netPay).toBe(237700);
    expect(s.employerTaxes).toBe(9000);
    expect(s.employerCost).toBe(339240);
    expect(s.warnings).toHaveLength(0);
  });

  it('low pay, 150 000 F, married with a spouse without income and two children: 3 parts, no IR, TRIMF counted twice', () => {
    // IPRES: 8 400 employee. IR: 1 800 000; 30 % = 540 000 -> 1 260 000; 20 % x 630 000 = 126 000
    //   3 parts (1.5 married + 0.5 spouse without income + 2 x 0.5): reduction 25 %, at least 400 000 -> the whole tax
    // TRIMF: 1 800 000 a year -> 4 800, for the employee and the spouse: 9 600 a year, 800 a month
    // Net: 150 000 - 8 400 - 800 = 140 800
    const s = slip(150000, { maritalStatus: 'married', spouses: 1, children: 2 });
    expect(s.parts).toBe(3);
    expect(s.incomeTax).toBe(0);
    expect(line(s, 'trimf')!.employee).toBe(800);
    expect(s.netPay).toBe(140800);
    // The same household without the spouse's extra half part: 2.5 parts, TRIMF once.
    const working = slip(150000, { maritalStatus: 'married', spouses: 0, children: 2 });
    expect(working.parts).toBe(2.5);
    expect(line(working, 'trimf')!.employee).toBe(400);
  });

  it('high pay, 1 500 000 F, married with one child, manager: complementary pension, IR 429 083 F, net 1 012 621 F', () => {
    // IPRES general: 432 000 x 5.6 % = 24 192, employer x 8.4 % = 36 288
    // Managers' scheme: 1 296 000 (ceiling) x 2.4 % = 31 104, employer x 3.6 % = 46 656
    // IR: 18 000 000 - 900 000 = 17 100 000
    //   174 000 + 750 000 + 1 400 000 + 2 035 000 + 40 % x 3 600 000 = 1 440 000 -> 5 799 000
    //   2 parts: 15 % x 5 799 000 = 869 850, at most 650 000 -> 5 149 000 a year, 429 083 a month
    // TRIMF: 12 000 000 and above: 36 000 a year, 3 000 a month (spouse with income: once)
    // Net: 1 500 000 - 24 192 - 31 104 - 429 083 - 3 000 = 1 012 621 (the IR does not deduct contributions)
    const s = slip(1500000, { maritalStatus: 'married', children: 1, status: 'manager' });
    expect(s.parts).toBe(2);
    expect(line(s, 'ipres_rg_employee')!.employee).toBe(24192);
    expect(line(s, 'ipres_rcc_employee')!.base).toBe(1296000);
    expect(line(s, 'ipres_rcc_employee')!.employee).toBe(31104);
    expect(line(s, 'ipres_rcc_employer')!.employer).toBe(46656);
    expect(s.incomeTaxAnnual).toBe(5149000);
    expect(s.incomeTax).toBe(429083);
    expect(line(s, 'trimf')!.employee).toBe(3000);
    expect(s.netPay).toBe(1012621);
    // The same pay for a non-manager: no complementary scheme, 31 104 F more in net pay
    expect(slip(1500000, { maritalStatus: 'married', children: 1 }).netPay).toBe(1012621 + 31104);
  });

  it('charges the managers’ scheme on all pay from the first franc, and nothing for other employees', () => {
    const manager = (b: number, extra: Partial<PayInput> = {}) => slip(b, { status: 'manager', ...extra });
    // 300 000 F: 300 000 x 2.4 % = 7 200, employer x 3.6 % = 10 800
    expect(line(manager(300000), 'ipres_rcc_employee')!.employee).toBe(7200);
    expect(line(manager(300000), 'ipres_rcc_employer')!.employer).toBe(10800);
    // 2 000 000 F: capped at 1 296 000 F -> 31 104
    expect(line(manager(2000000), 'ipres_rcc_employee')!.employee).toBe(31104);
    // Non-managers pay nothing, whatever their pay
    for (const b of [300000, 500000, 2000000]) {
      expect(line(slip(b), 'ipres_rcc_employee')!.employee).toBe(0);
      expect(line(slip(b), 'ipres_rcc_employer')!.employer).toBe(0);
    }
  });

  it('matches the worked example of the CSS and IPRES portal for a manager on 450 000 F in building work', () => {
    // Portal: PF 63 000 x 7 % = 4 410; AT 63 000 x 5 % = 3 150; RCC 450 000 x 3.6 % = 16 200 and x 2.4 % = 10 800.
    // Its general scheme uses the former ceiling, 360 000 F; the simulator uses today's, 432 000 F.
    const s = slip(450000, { status: 'manager', workRiskSurcharge: 2 });
    expect(line(s, 'css_family')!.employer).toBe(4410);
    expect(line(s, 'css_work_risk')!.employer).toBe(3150);
    expect(line(s, 'ipres_rcc_employer')!.employer).toBe(16200);
    expect(line(s, 'ipres_rcc_employee')!.employee).toBe(10800);
    expect(line(s, 'ipres_rg_employee')!.employee).toBe(24192);
  });

  it('charges the CSS on at least the SMIG, within its 63 000 F ceiling', () => {
    // A part-time 40 000 F: the base is floored at the SMIG, then capped at 63 000 F -> 4 410 and 630
    const s = slip(40000);
    expect(line(s, 'css_family')!.employer).toBe(4410);
    expect(line(s, 'css_work_risk')!.employer).toBe(630);
    // IPRES has no such floor: 40 000 x 5.6 %
    expect(line(s, 'ipres_rg_employee')!.employee).toBe(2240);
  });

  it('leaves the transport allowance out of tax and contributions up to 26 000 F, and taxes the excess', () => {
    // 200 000 F and the 26 000 F statutory allowance: nothing changes but the net, 26 000 F more
    const s = slip(200000, { items: { prime_transport: 26000 } });
    expect(s.bases.ipres).toBe(200000);
    expect(s.taxableMonthly).toBe(200000);
    expect(s.reimbursements).toBe(26000);
    expect(s.netPay).toBe(slip(200000).netPay + 26000);
    expect(line(s, 'prime_transport_exempt')!.explain).toMatch(/26.000 F/);
    expect(line(s, 'prime_transport_exempt')!.status).toBe('verified');
    // 30 000 F: the 4 000 F above the limit is pay, in every base but the SMIG's
    const over = slip(200000, { items: { prime_transport: 30000 } });
    expect(over.bases.ipres).toBe(204000);
    expect(over.taxableMonthly).toBe(204000);
    expect(line(over, 'prime_transport')!.employee).toBe(4000);
    // 50 000 F plus 15 000 F of transport: below the SMIG all the same (decree 2023-1710, art. 3)
    expect(slip(50000, { items: { prime_transport: 15000 } }).warnings).toHaveLength(1);
    // A benefit in kind counts towards the SMIG.
    expect(slip(60000, { items: { aen_nourriture: 10000 } }).warnings).toHaveLength(0);
  });

  it('pays overtime at the rates of the 2019 collective agreement', () => {
    // 300 000 F: hourly rate 300 000 / 173.33 = 1 730.80 F
    // 10 h at +15 % = 19 904.2 -> 19 904; 4 h at +40 % = 9 692.5 -> 9 692 (or 9 693 by rounding); 2 h at night +60 % = 5 538.6
    const s = slip(300000, { overtimeHours: { ot_15: 10, ot_40: 4, ot_night_60: 2 } });
    expect(line(s, 'ot_15')!.employee).toBe(Math.round((300000 / 173.33) * 1.15 * 10));
    expect(line(s, 'ot_40')!.employee).toBe(Math.round((300000 / 173.33) * 1.4 * 4));
    expect(line(s, 'ot_night_60')!.employee).toBe(Math.round((300000 / 173.33) * 1.6 * 2));
    expect(Math.round((300000 / 173.33) * 1.15 * 10)).toBe(19904);
  });

  it('adds the seniority bonus of the agreement: 2 % at two years, then one point a year', () => {
    // No category known: estimated on the base salary. 300 000 F: 1 year 0, 2 years 6 000, 3 years 9 000, 10 years 30 000
    expect(slip(300000, { seniorityYears: 1 }).seniority.amount).toBe(0);
    expect(slip(300000, { seniorityYears: 2 }).seniority.amount).toBe(6000);
    expect(slip(300000, { seniorityYears: 3 }).seniority.amount).toBe(9000);
    expect(slip(300000, { seniorityYears: 10 }).seniority.amount).toBe(30000);
    expect(slip(300000, { seniorityYears: 10 }).seniority.approximate).toBe(true);
  });

  it('applies the reduction floor and ceiling of each number of parts', () => {
    // 600 000 F, married (1.5 parts): 7 200 000 - 900 000 = 6 300 000
    //   174 000 + 750 000 + 35 % x 2 300 000 = 805 000 -> 1 729 000; 10 % = 172 900 -> 172 900 (between 100 000 and 300 000)
    //   1 556 100 a year, 129 675 a month
    const s = slip(600000, { maritalStatus: 'married' });
    expect(s.parts).toBe(1.5);
    expect(s.incomeTaxAnnual).toBe(1556100);
    expect(s.incomeTax).toBe(129675);
    // 200 000 F, 1.5 parts: 2 400 000 - 720 000 = 1 680 000; 174 000 + 30 % x 180 000 = 54 000 -> 228 000
    //   10 % = 22 800, raised to the 100 000 floor -> 128 000 a year
    expect(slip(200000, { maritalStatus: 'married' }).incomeTaxAnnual).toBe(128000);
  });

  it('counts the parts of article 174', () => {
    const f = rules.income_tax.family;
    const p = f.method === 'reduction' ? f.parts : null;
    expect(partsOf(p!, 'single', 0)).toBe(1);
    expect(partsOf(p!, 'married', 0)).toBe(1.5);
    expect(partsOf(p!, 'married', 0, true)).toBe(2);
    expect(partsOf(p!, 'divorced', 1)).toBe(1.5);
    expect(partsOf(p!, 'single', 2)).toBe(2);
    expect(partsOf(p!, 'widowed', 0)).toBe(1);
    expect(partsOf(p!, 'widowed', 1)).toBe(2);
    expect(partsOf(p!, 'married', 3)).toBe(3);
    expect(partsOf(p!, 'married', 9, true)).toBe(5);
    // A spouse "without income" only counts for a married person.
    expect(partsOf(p!, 'single', 0, true)).toBe(1);
  });

  it('rounds the taxable income down to the thousand', () => {
    // 100 333 F: 1 203 996 x 70 % = 842 797.2 -> 842 000; 20 % x 212 000 = 42 400 a year
    expect(slip(100333).incomeTaxAnnual).toBe(42400);
  });

  it('flags pay below the SMIG of 64 223 F', () => {
    expect(slip(60000).warnings[0]).toMatch(/64.223 F/);
    expect(slip(64223).warnings).toHaveLength(0);
  });

  it('takes the 13th month as what it adds to the year’s tax', () => {
    // 300 000 F and a 13th month of 300 000 F: 3 900 000; 900 000 allowance -> 3 000 000
    //   174 000 + 30 % x 1 500 000 = 450 000 -> 624 000; 534 000 without it: 90 000 more this month
    const s = slip(300000, { exceptional: 300000 });
    expect(s.incomeTax).toBe(44500 + 90000);
    // IPRES on 600 000 this month, capped at 432 000; no managers' scheme for a non-manager, 2.4 % of 600 000 for one.
    expect(line(s, 'ipres_rg_employee')!.employee).toBe(24192);
    expect(line(s, 'ipres_rcc_employee')!.employee).toBe(0);
    expect(line(slip(300000, { exceptional: 300000, status: 'manager' }), 'ipres_rcc_employee')!.employee).toBe(14400);
  });

  it('lets the employer pick a work accident rate and a CFCE exemption', () => {
    const s = slip(300000, { workRiskSurcharge: 2, employerOptions: { cfce: 1 } });
    expect(line(s, 'css_work_risk')!.employer).toBe(3150);
    expect(s.employerTaxes).toBe(0);
  });

  it('counts benefits in kind in the tax and contribution bases', () => {
    // 250 000 F plus housing worth 67 000 F (two rooms in Dakar): 317 000 F in every base
    const s = slip(250000, { items: { aen_logement: 67000 } });
    expect(s.bases.ipres).toBe(317000);
    expect(line(s, 'cfce')!.base).toBe(317000);
    expect(s.taxableMonthly).toBe(317000);
    expect(s.netPay).toBe(slip(317000).netPay - 67000);
  });
});

/*
 * Review of 17 December 2026: more payslips worked out by hand from the CGI (art. 168, 173, 174, 282), the CCNI 2019
 * and decision n° 792 of 23 June 2023 (transport allowance 26 000 F), and a published example.
 */
describe('Senegal: review payslips (17 December 2026)', () => {
  it('at the SMIG, 64 223 F, single: no IR, TRIMF 300 F, net 60 327 F', () => {
    // IPRES 5.6 % x 64 223 = 3 596.5 -> 3 596. IR: 770 676 a year - 30 % (231 203) = 539 473 -> 539 000: 0
    // TRIMF: 770 676 a year is in the 600 000 to 999 999 band: 3 600 a year, 300 a month
    // Net 64 223 - 3 596 - 300 = 60 327
    const s = slip(64223);
    expect(s.incomeTax).toBe(0);
    expect(line(s, 'trimf')!.employee).toBe(300);
    expect(s.netPay).toBe(60327);
    expect(s.warnings).toHaveLength(0);
  });

  it('at the IPRES ceiling, 432 000 F, single: IR 85 283 F, net 321 525 F', () => {
    // IPRES 5.6 % x 432 000 = 24 192; complementary: nothing. IR: 5 184 000 - 900 000 (cap) = 4 284 000
    //   174 000 + 30 % x 2 500 000 = 750 000 + 35 % x 284 000 = 99 400 -> 1 023 400 a year, 85 283 a month
    // TRIMF 12 000 a year, 1 000 a month. Net 432 000 - 24 192 - 85 283 - 1 000 = 321 525
    const s = slip(432000);
    expect(line(s, 'ipres_rcc_employee')!.employee).toBe(0);
    expect(s.incomeTaxAnnual).toBe(1023400);
    expect(s.netPay).toBe(321525);
  });

  it('above every IPRES ceiling, 2 000 000 F, single: IR 683 250 F, net 1 289 558 F (manager 1 258 454 F)', () => {
    // IPRES 24 192. IR: 24 000 000 - 900 000 = 23 100 000
    //   174 000 + 750 000 + 1 400 000 + 37 % x 5 500 000 = 2 035 000 + 40 % x 9 600 000 = 3 840 000 -> 8 199 000
    //   683 250 a month. TRIMF 36 000 a year, 3 000 a month. Net 2 000 000 - 24 192 - 683 250 - 3 000 = 1 289 558
    // A manager adds 1 296 000 x 2.4 % = 31 104: contributions 55 296, net 1 258 454
    const s = slip(2000000);
    expect(s.employeeContributions).toBe(24192);
    expect(s.incomeTax).toBe(683250);
    expect(s.netPay).toBe(1289558);
    const m = slip(2000000, { status: 'manager' });
    expect(m.employeeContributions).toBe(55296);
    expect(m.netPay).toBe(1258454);
  });

  it('single parent of two, 400 000 F: 2 parts, the reduction floor of 200 000 F applies, net 318 767 F', () => {
    // Parts: 1 + 2 x 0.5 = 2 (art. 174: "célibataire ou divorcé ayant 2 enfants : 2")
    // IR: 4 800 000 - 900 000 = 3 900 000 -> 174 000 + 30 % x 2 400 000 = 720 000 -> 894 000
    //   15 % = 134 100, below the 200 000 floor -> 694 000 a year, 57 833 a month
    // IPRES 22 400; TRIMF 12 000 a year, 1 000 a month. Net 400 000 - 22 400 - 57 833 - 1 000 = 318 767
    const s = slip(400000, { maritalStatus: 'divorced', children: 2 });
    expect(s.parts).toBe(2);
    expect(s.incomeTaxAnnual).toBe(694000);
    expect(s.netPay).toBe(318767);
  });

  it('married, spouse with no income, three children, 800 000 F: 3.5 parts, IR 150 675 F, net 622 133 F', () => {
    // Parts 1.5 + 0.5 + 3 x 0.5 = 3.5 -> 30 %, between 500 000 and 2 030 000
    // IR: 9 600 000 - 900 000 = 8 700 000 -> 174 000 + 750 000 + 1 400 000 + 37 % x 700 000 = 259 000 -> 2 583 000
    //   minus 30 % (774 900) -> 1 808 100 a year, 150 675 a month
    // IPRES 24 192 (non-manager: no complementary scheme); TRIMF 18 000 x 2 (spouse) = 36 000 a year, 3 000 a month
    // Net 800 000 - 24 192 - 150 675 - 3 000 = 622 133
    const s = slip(800000, { maritalStatus: 'married', spouses: 1, children: 3 });
    expect(s.parts).toBe(3.5);
    expect(s.incomeTax).toBe(150675);
    expect(line(s, 'trimf')!.employee).toBe(3000);
    expect(s.netPay).toBe(622133);
  });

  it('transport allowance above 26 000 F, housing provided and overtime on 250 000 F: net 224 124 F', () => {
    // Overtime: 250 000 / 173.33 = 1 442.34 an hour; 4 h at +15 % = 6 634.7 -> 6 635
    // Transport 30 000: 26 000 exempt (decision n° 792), 4 000 is pay. Housing 40 000 (benefit in kind).
    // Bases: 250 000 + 6 635 + 4 000 + 40 000 = 300 635; IPRES 5.6 % = 16 835.6 -> 16 836
    // IR: 3 607 620 - 900 000 = 2 707 620 -> 2 707 000; 174 000 + 30 % x 1 207 000 = 362 100 -> 536 100, 44 675 a month
    // TRIMF 12 000 a year, 1 000 a month. Net paid: 250 000 + 6 635 + 30 000 - 16 836 - 44 675 - 1 000 = 224 124
    const s = slip(250000, { items: { prime_transport: 30000, aen_logement: 40000 }, overtimeHours: { ot_15: 4 } });
    expect(line(s, 'ot_15')!.employee).toBe(6635);
    expect(s.reimbursements).toBe(26000);
    expect(line(s, 'ipres_rg_employee')!.employee).toBe(16836);
    expect(s.incomeTax).toBe(44675);
    expect(s.netPay).toBe(224124);
  });

  it('finds a base salary for a net of 237 700 F even where the net is not monotonic', () => {
    // The taxable income is rounded down to the thousand (art. 173): 299 999 F gives 2 699 000 F of yearly
    // income, 300 000 F gives 2 700 000 F, so net pay drops by 24 F from 299 999 F (237 724 F) to 300 000 F
    // (237 700 F). The search returns a base whose net is exactly the target, below 300 000 F.
    const base = baseForTargetNet(237700, emptyInput(), rules);
    expect(base).toBeLessThanOrEqual(300000);
    expect(slip(base).netPay).toBe(237700);
    expect(slip(299999).netPay).toBe(237724);
  });

  it('matches calculmonsalaire.com on IPRES, CSS and CFCE at 150 000 and 400 000 F (IPM left out)', () => {
    // Guide: employee IPRES 8 400 / 22 400; employer IPRES 12 600 / 33 600; CSS 4 410 + 630; CFCE 4 500 / 12 000.
    // The guide adds an IPM of 3 %, which the simulator leaves out (not modelled). At 1 500 000 F the guide charges
    // the complementary scheme on the slice above 432 000 F for everyone, which the CSS and IPRES portal contradicts
    // (managers only, from the first franc): only its general scheme figure (24 192 F) is compared.
    expect(line(slip(1500000), 'ipres_rg_employee')!.employee).toBe(24192);
    for (const [gross, ipres, ipresEmployer, cfce] of [
      [150000, 8400, 12600, 4500],
      [400000, 22400, 33600, 12000],
    ]) {
      const s = slip(gross);
      expect(s.employeeContributions).toBe(ipres);
      expect(line(s, 'ipres_rg_employer')!.employer + line(s, 'ipres_rcc_employer')!.employer).toBe(ipresEmployer);
      expect(line(s, 'css_family')!.employer + line(s, 'css_work_risk')!.employer).toBe(5040);
      expect(s.employerTaxes).toBe(cfce);
    }
  });
});

describe('Senegal: nothing from another country shows', () => {
  it('has no Togo, Benin or Gabon label or institution on a full payslip, in French and English', () => {
    const input = {
      maritalStatus: 'married' as const,
      spouses: 1,
      children: 2,
      items: { prime_transport: 30000, prime_rendement: 50000, aen_logement: 33500, frais_rembourses: 10000 },
      overtimeHours: { ot_15: 4 },
      seniorityYears: 5,
      exceptional: 200000,
      otherDeductions: 5000,
    };
    for (const lang of ['fr', 'en'] as const) {
      const s = slip(650000, input, lang);
      const all = [...s.lines.flatMap((l) => [l.label, l.explain]), ...s.taxSteps.flatMap((x) => [x.label, x.note ?? '']), ...s.warnings].join(' ');
      for (const word of ['Togo', 'OTR', 'AMU', 'CCIT', 'Bénin', 'Benin', 'ITS', 'VPS', 'ORTB', 'Gabon', 'CNSS', 'CNAMGS', 'TCTS', 'IRPP', 'FNH']) expect(all).not.toContain(word);
      expect(s.lines.find((l) => l.id === 'ir')!.label).toContain('(IR)');
    }
  });

  it('writes the payslip in English', () => {
    const s = slip(300000, { maritalStatus: 'married', children: 1 }, 'en');
    expect(line(s, 'trimf')!.label).toBe('Minimum tax on wages (TRIMF)');
    expect(s.taxSteps.map((x) => x.label)).toContain('30% flat allowance');
    expect(s.taxSteps.map((x) => x.label)).toContain('Reduction for family charges (2 parts)');
    expect(slip(300000, { maritalStatus: 'married' }).taxSteps.map((x) => x.label)).toContain('Réduction pour charges de famille (1,5 parts)');
  });

  it('explains why the managers’ scheme takes nothing from other employees, and names the open question', () => {
    const e = line(slip(600000), 'ipres_rcc_employee')!.explain;
    expect(e).toMatch(/cadres/);
    expect(e).toMatch(/art. 243/);
    expect(line(slip(600000, {}, 'en'), 'ipres_rcc_employee')!.explain).toMatch(/managers/);
  });

  it('finds the base salary for a target net', () => {
    const base = baseForTargetNet(500000, emptyInput(), rules);
    expect(computePayslip({ ...emptyInput(), baseSalary: base }, rules).netPay).toBeGreaterThanOrEqual(500000);
    expect(computePayslip({ ...emptyInput(), baseSalary: base - 1 }, rules).netPay).toBeLessThan(500000);
  });
});

describe('Senegal rules file', () => {
  it('is in francs CFA of West Africa', () => {
    expect(rules.currency).toBe('XOF');
  });

  it('cites a source, an article and a page for every block, and a status', () => {
    const it_ = rules.income_tax;
    const blocks = [rules.minimum_wage, ...rules.contributions, it_, rules.overtime, rules.seniority!, ...rules.employer_taxes];
    for (const b of blocks) {
      expect(b.ref.source in rules.sources).toBe(true);
      expect(b.ref.article).toBeTruthy();
      expect(b.ref.page).toBeGreaterThan(0);
      expect(['verified', 'corroborated', 'to_verify']).toContain(b.status);
    }
    const refs = [...rules.checks.flatMap((c) => [c.ref, ...(c.also ?? [])]), ...(rules.facts ?? []).map((f) => f.ref), ...Object.values(rules.refs), ...it_.flat_taxes.map((f) => f.ref)];
    for (const ref of refs) {
      expect(ref.source in rules.sources).toBe(true);
      expect(ref.page).toBeGreaterThan(0);
    }
    for (const item of rules.pay_items) expect(item.label_en).toBeTruthy();
    expect(rules.open_questions.length).toBe(rules.open_questions_en!.length);
    expect(rules.not_modeled.length).toBe(rules.not_modeled_en!.length);
  });

  it('marks the IPRES and CSS rates, published by the funds themselves, as checked, and the managers’ scheme as to be checked', () => {
    expect(rules.contributions.find((c) => c.id === 'ipres')!.status).toBe('verified');
    expect(rules.contributions.find((c) => c.id === 'css')!.status).toBe('verified');
    expect(rules.contributions.find((c) => c.id === 'ipres')!.ref.source).toBe('sn-ndamli-regime-retraite');
    expect(rules.contributions.find((c) => c.id === 'ipres_rcc')!.statuses).toEqual(['manager']);
    expect(rules.contributions.find((c) => c.id === 'ipres_rcc')!.status).toBe('to_verify');
    // Every cross-checked rule cites at least three sources.
    for (const c of rules.checks.filter((x) => x.status === 'corroborated')) expect(1 + (c.also?.length ?? 0)).toBeGreaterThanOrEqual(3);
    expect(rules.income_tax.status).toBe('verified');
    expect(rules.minimum_wage.status).toBe('verified');
  });
});
