import type { Bracket, BracketUse, IncomeTax, MaritalStatus, Parts, Rounding, TaxStep } from './types';

/** Progressive tax on an income, bracket by bracket (the brackets and the income share the same period). */
export function progressiveTax(income: number, brackets: Bracket[]): { tax: number; uses: BracketUse[]; marginal: number } {
  let tax = 0;
  let from = 0;
  let marginal = 0;
  const uses: BracketUse[] = [];
  for (const b of brackets) {
    const to = b.up_to;
    const top = to === null ? income : Math.min(income, to);
    const taxed = Math.max(0, top - from);
    const part = taxed * b.rate;
    uses.push({ from, to, rate: b.rate, taxed, tax: part });
    if (taxed > 0) marginal = b.rate;
    tax += part;
    if (to === null) break;
    from = to;
  }
  return { tax, uses, marginal };
}

export const roundBase = (value: number, r: Rounding) => Math.floor(value / r.base_down_to) * r.base_down_to;
export const roundTax = (tax: number, r: Rounding) =>
  r.tax_mode === 'down' ? Math.floor(tax / r.tax_step) * r.tax_step : Math.round(tax / r.tax_step) * r.tax_step;

/** Number of parts of a household, for the family quotient or a reduction by parts. */
export function partsOf(p: Parts, marital: MaritalStatus = 'single', children = 0, spouseWithoutIncome = false): number {
  const kids = Math.min(Math.max(0, Math.floor(children)), p.max_children ?? Infinity);
  // A widowed parent counted on their own base (as married) gets no single-parent extra on top (Côte d'Ivoire).
  const widowedParent = marital === 'widowed' && kids > 0 && p.widowed_with_children !== undefined;
  const base =
    marital === 'married'
      ? p.married
      : marital === 'widowed'
        ? kids > 0 && p.widowed_with_children !== undefined
          ? p.widowed_with_children
          : (p.widowed ?? p.single)
        : marital === 'divorced'
          ? (p.divorced ?? p.single)
          : p.single;
  const extra = marital !== 'married' && kids > 0 && !widowedParent ? (p.single_parent_extra ?? 0) : 0;
  const spouse = marital === 'married' && spouseWithoutIncome ? (p.spouse_without_income ?? 0) : 0;
  return Math.min(base + kids * p.per_child + extra + spouse, p.max);
}

export interface PeriodTaxInput {
  /** Gross taxable income of the period (year or month, as the scale), cash and benefits in kind. */
  grossTaxable: number;
  /** Employee contributions withheld over the period, by scheme id. */
  contributions: Record<string, number>;
  voluntaryPension: number;
  lifeInsurance: number;
  dependents: number;
  children: number;
  parts: number;
  marital: MaritalStatus;
  /** Bonuses exempt within the yearly cap, over the period. */
  exemptBonuses?: number;
  /** Other wage taxes withheld over the period, by id (deductible when a step says so). */
  wageTaxes?: Record<string, number>;
}

export interface PeriodTax {
  grossTaxable: number;
  /** Amount of each step of the rules, in order. */
  steps: { step: TaxStep; amount: number }[];
  taxableIncome: number;
  /** Tax from the scale, before any family reduction. */
  scaleTax: number;
  familyReduction: number;
  /** Tax of the period, rounded as the rules say. */
  tax: number;
  uses: BracketUse[];
  marginal: number;
}

/**
 * Tax of one period (a year or a month, as the scale): the steps of the rules applied in order to the gross taxable
 * income (contributions, allowances, savings, dependants), rounding of the base, the scale, then family charges
 * acting on the tax (quotient or reduction by parts) and the rounding of the tax.
 */
export function periodTax(i: PeriodTaxInput, t: IncomeTax): PeriodTax {
  const months = t.period === 'annual' ? 12 : 1;
  let v = i.grossTaxable;
  const steps: PeriodTax['steps'] = [];
  for (const s of t.steps) {
    let amount = 0;
    switch (s.kind) {
      case 'contributions':
        amount = s.parts.reduce((sum, p) => {
          const c = i.contributions[p.scheme] ?? 0;
          return sum + (p.cap_rate_of_gross !== undefined ? Math.min(c, i.grossTaxable * p.cap_rate_of_gross) : c);
        }, 0);
        v = Math.max(0, v - amount);
        break;
      case 'percent':
        amount = Math.min(v, s.cap_income ?? Infinity) * s.rate;
        if (s.cap_amount != null) amount = Math.min(amount, s.cap_amount);
        v -= amount;
        break;
      case 'voluntary_pension':
        amount = Math.min(Math.max(0, i.voluntaryPension), v * s.cap_rate);
        v -= amount;
        break;
      case 'life_insurance':
        amount = Math.min(Math.max(0, i.lifeInsurance), s.base_cap + s.per_child * Math.min(Math.max(0, i.children), s.max_children));
        v -= amount;
        break;
      case 'per_dependant':
        amount = Math.min(Math.max(0, Math.floor(i.dependents)), s.max) * s.amount_per_month * months;
        v -= amount;
        break;
      case 'exempt_bonuses':
        amount = Math.min(v, Math.max(0, i.exemptBonuses ?? 0));
        v -= amount;
        break;
      case 'wage_tax':
        amount = Math.min(v, Math.max(0, i.wageTaxes?.[s.tax] ?? 0));
        v -= amount;
        break;
    }
    steps.push({ step: s, amount });
  }
  const taxableIncome = roundBase(Math.max(0, v), t.rounding);

  const f = t.family;
  let scaleTax: number;
  let uses: BracketUse[];
  let marginal: number;
  let familyReduction = 0;
  if (f.method === 'quotient') {
    const parts = Math.max(1, i.parts);
    const perPart = progressiveTax(taxableIncome / parts, t.brackets);
    scaleTax = perPart.tax * parts;
    // The brackets apply to one part: their uses are shown for one part, the tax is then multiplied by the parts.
    uses = perPart.uses;
    marginal = perPart.marginal;
    if (f.cap_per_half_part != null) {
      const baseParts = i.marital === 'married' ? f.parts.married : f.parts.single;
      const withoutQuotient = progressiveTax(taxableIncome / baseParts, t.brackets).tax * baseParts;
      const maxGain = f.cap_per_half_part * Math.max(0, (parts - baseParts) / 0.5);
      if (withoutQuotient - scaleTax > maxGain) familyReduction = -(withoutQuotient - scaleTax - maxGain);
    }
  } else {
    ({ tax: scaleTax, uses, marginal } = progressiveTax(taxableIncome, t.brackets));
    if (f.method === 'reduction') {
      const row = [...f.table].sort((a, b) => b.parts - a.parts).find((r) => r.parts <= i.parts);
      if (row) {
        let r = row.amount !== undefined ? row.amount * (t.period === 'annual' ? 12 : 1) : scaleTax * (row.rate ?? 0);
        if (row.min !== undefined) r = Math.max(r, row.min);
        if (row.max !== undefined) r = Math.min(r, row.max);
        familyReduction = Math.min(r, scaleTax);
      }
    }
  }
  return {
    grossTaxable: i.grossTaxable,
    steps,
    taxableIncome,
    scaleTax,
    familyReduction,
    tax: roundTax(Math.max(0, scaleTax - familyReduction), t.rounding),
    uses,
    marginal,
  };
}
