import { describe, expect, it } from 'vitest';
import { baseForTargetNet, computePayslip, emptyInput, rulesFor, type Lang, type PayInput, type Payslip } from './index';

/**
 * Togo must stay identical to the franc (and word for word) while the engine is made multi-country.
 * These payslips were recorded with the Togo-only engine, before any change (13 December 2026). The snapshot
 * file must never be updated to make this test pass: a difference means the Togo payslip changed.
 *
 * Only `view` may change, to read the same figures from a renamed field.
 */
const rules = rulesFor('2026-11-01', 'TG');

const view = (s: Payslip) => ({
  lines: s.lines.map((l) => ({
    id: l.id,
    label: l.label,
    kind: l.kind,
    base: l.base,
    rate: l.rate,
    employerRate: l.employerRate,
    quantity: l.quantity,
    unit: l.unit,
    employee: l.employee,
    employer: l.employer,
    explain: l.explain,
    ref: l.ref,
  })),
  grossTotal: s.grossTotal,
  grossCash: s.grossCash,
  benefitsInKind: s.benefitsInKind,
  reimbursements: s.reimbursements,
  cnssBase: s.bases.cnss,
  amuBase: s.bases.amu,
  taxableMonthly: s.taxableMonthly,
  employeeContributions: s.employeeContributions,
  employerContributions: s.employerContributions,
  irpp: s.incomeTax,
  irppAnnual: s.incomeTaxAnnual,
  irppSteps: s.taxSteps,
  irppBrackets: s.taxBrackets,
  irppExempt: s.taxExempt,
  irppEffectiveRate: s.taxEffectiveRate,
  marginalRate: s.marginalRate,
  voluntaryPension: s.voluntaryPension,
  otherDeductions: s.otherDeductions,
  netPay: s.netPay,
  netSalary: s.netSalary,
  employerCost: s.employerCost,
  dependents: s.dependents,
  seniority: s.seniority,
  hourlyRate: s.hourlyRate,
  warnings: s.warnings,
});

const cases: [string, Partial<PayInput>, Lang?][] = [
  ['SMIG, no dependant', { baseSalary: 52500 }],
  ['below the SMIG', { baseSalary: 40000 }],
  ['150 000 F, no dependant', { baseSalary: 150000 }],
  ['300 000 F, married, 2 children', { baseSalary: 300000, spouses: 1, children: 2 }],
  [
    '800 000 F, C4 step B, 12 years, transport and housing allowances',
    { baseSalary: 800000, spouses: 1, children: 3, category: 'C4', echelon: 1, seniorityYears: 12, items: { prime_transport: 30000, indemnite_logement: 50000 } },
  ],
  [
    '1 500 000 F with benefits in kind, life insurance and voluntary pension',
    { baseSalary: 1500000, spouses: 1, children: 4, items: { aen_logement: 200000, aen_vehicule: 100000, aen_utilites: 30000 }, lifeInsuranceAnnual: 500000, voluntaryPension: 50000 },
  ],
  ['5 000 000 F, flat allowance capped', { baseSalary: 5000000, children: 2 }],
  ['apprentice, 120 000 F', { baseSalary: 120000, status: 'apprentice', children: 1 }],
  [
    'overtime, meals and missions, M2 step A',
    {
      baseSalary: 200000,
      category: 'M2',
      echelon: 0,
      items: { sursalaire: 20000 },
      overtimeHours: { ot_20: 8, ot_40: 4, ot_65: 2, ot_night_65: 1, ot_night_100: 3 },
      mealAllowances: 4,
      missions: { oneMeal: 1, twoMeals: 1, night: 1 },
    },
  ],
  [
    '13th month, reimbursed expenses and an advance',
    { baseSalary: 400000, children: 1, exceptional: 400000, items: { frais_rembourses: 25000, prime_rendement: 0 }, otherDeductions: 30000 },
  ],
  ['work risk +100 %, other dependants, performance bonus', { baseSalary: 250000, otherDependents: 2, workRiskSurcharge: 2, items: { prime_rendement: 40000 } }],
  ['E3 step C, 4 years, under the category minimum, work risk +50 %', { baseSalary: 70000, category: 'E3', echelon: 2, seniorityYears: 4, workRiskSurcharge: 1 }],
  [
    'in English: 800 000 F, C4 step B, 12 years',
    { baseSalary: 800000, spouses: 1, children: 3, category: 'C4', echelon: 1, seniorityYears: 12, items: { prime_transport: 30000, indemnite_logement: 50000 } },
    'en',
  ],
  [
    'in English: benefits in kind, 13th month, overtime',
    { baseSalary: 650000, items: { aen_logement: 120000, sursalaire: 30000, commissions: 45000 }, exceptional: 650000, overtimeHours: { ot_20: 6 }, mealAllowances: 2, lifeInsuranceAnnual: 150000 },
    'en',
  ],
  ['in English: apprentice under the SMIG', { baseSalary: 45000, status: 'apprentice' }, 'en'],
];

describe('Togo payslips stay identical (snapshot recorded before the multi-country engine)', () => {
  it.each(cases)('%s', (_name, extra, lang = 'fr') => {
    expect(view(computePayslip({ ...emptyInput(), ...extra }, rules, lang))).toMatchSnapshot();
  });

  it('net to gross gives the same base salaries', () => {
    const targets = [60000, 250000, 400000, 1200000].map((n) => baseForTargetNet(n, { ...emptyInput(), children: 2 }, rules));
    expect(targets).toMatchSnapshot();
  });
});
