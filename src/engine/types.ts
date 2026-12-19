/**
 * Types shared by the payroll engine. The engine is pure: rules (data) + input -> payslip.
 *
 * Every country is described by data only, in /rules/<country>/<year>.json: rates, ceilings, tax scales, the order of
 * the tax computation, and every sentence that names a law, an institution or a figure of that country. The engine
 * holds no country constant: adding a country means adding a rules file (see docs/AJOUTER_UN_PAYS.md).
 */

/** Where a value comes from: a source id from /sources, the article and the page of the original document. */
export interface Ref {
  source: string;
  article: string;
  page?: number;
}

export type Lang = 'fr' | 'en';

/** A text in both languages. Templates may hold {name} placeholders and {n|singular|plural} choices. */
export interface Text {
  fr: string;
  en: string;
}

/**
 * Rule status: verified against an official text; corroborated, when no official text was found but several
 * independent published sources agree (they are cited); or to_verify, when the sources found do not settle it.
 * Anything but "verified" is shown as such.
 */
export type Status = 'verified' | 'corroborated' | 'to_verify';

export interface Bracket {
  /** Upper bound of the bracket (same period as the scale), null for the last one. */
  up_to: number | null;
  rate: number;
}

export interface PayItemRule {
  id: string;
  label: string;
  label_en?: string;
  /** Bases this item counts in: contribution scheme bases and the income tax base (ids from `bases`). */
  subject: string[];
  /** Paid in cash (false = benefit in kind: counted, not paid). */
  cash: boolean;
  hint?: string;
  hint_en?: string;
  /** Explanation of the line when it differs from the general one of its kind (an allowance taxed but not subject to contributions). */
  explain?: Text;
  /** Part of the monthly amount that is an exempt refund of expenses (no tax, no contribution); only the excess counts in `subject` (Senegal's transport allowance). */
  exempt_monthly?: number;
  /** Explanation of the exempt part's line, with {amount} for the monthly limit and {option} for the chosen limit's label. */
  explain_exempt?: Text;
  /**
   * Exempt monthly limits to choose from, the first being the default (Côte d'Ivoire's transport allowance: Abidjan,
   * Bouaké, elsewhere). When set, it replaces `exempt_monthly`; the choice is in `PayInput.itemOptions`.
   */
  exempt_options?: { label: Text; amount: number }[];
  /** Name of that choice in the controls. */
  exempt_options_label?: Text;
  status?: Status;
  ref?: Ref;
}

export interface RateLine {
  id: string;
  label: string;
  label_en?: string;
  rate: number;
}

export interface SourceRef {
  title: string;
  title_en?: string;
  publisher: string;
  url: string;
}

/** One line of a contribution scheme: an employee share, an employer share, or both. */
export interface ContributionLine {
  id: string;
  label: string;
  label_en?: string;
  employee_rate?: number;
  employer_rate?: number;
  /** Fixed monthly amounts, on top of (or instead of) the rates. */
  employee_flat?: number;
  employer_flat?: number;
  /** Ceiling of this line when it differs from the scheme's. */
  ceiling?: number | null;
  /** This line's rate follows the work-risk option chosen by the user (see Rules.work_risk). */
  work_risk?: boolean;
  /**
   * The flat amounts are due for each person covered: the employee, a spouse with no income and each child
   * (Côte d'Ivoire's CMU). The employer shares the cost of at most `max_children_shared` children; for the others the
   * employee pays both shares.
   */
  per_person?: {
    max_children_shared: number;
    /** What this line charges the employee for each child beyond `max_children_shared` (default: both shares). */
    employee_flat_alone?: number;
  };
  /** What the line pays for, shown on How it works. */
  purpose?: Text;
  explain: Text;
  /** Sentence added when there are benefits in kind and the scheme's base leaves them out. */
  explain_no_benefits?: Text;
  ref?: Ref;
}

/** A social security scheme (CNSS, AMU, IPRES, CNPS...): its base, floor, ceiling and lines. */
export interface ContributionScheme {
  id: string;
  label: string;
  label_en?: string;
  /** Id of the base the scheme is charged on; pay items list it in `subject`. */
  base: string;
  /** Monthly floor: a number, or "minimum_wage" for the SMIG. */
  floor: number | 'minimum_wage' | null;
  /** Monthly ceiling of the base, null when there is none. */
  ceiling: number | null;
  lines: ContributionLine[];
  /** No contribution at all, employee or employer, when the scheme's base is at or below this amount (Gabon's CNAMGS: the SMIG). */
  exempt_at_or_below?: number | 'minimum_wage';
  /** The scheme is charged only on the part of its base above this amount, within the ceiling (Senegal's IPRES complementary scheme, between the general scheme's ceiling and its own). */
  charged_above?: number;
  /** Explanation of the lines when the base is not above `charged_above`. */
  explain_not_charged?: Text;
  /** Worker statuses the scheme applies to; every status when absent (Senegal's IPRES complementary scheme: managers only). */
  statuses?: WorkerStatus[];
  /** Explanation of the lines for a status the scheme does not apply to. */
  explain_other_status?: Text;
  /** Explanation of the lines when the salary is exempt. */
  explain_exempt?: Text;
  ref_exempt?: Ref;
  ref: Ref;
  ref_base: Ref;
  status: Status;
}

/** Work-risk rate choice: a surcharge multiplying the line's rate (Togo), or a rate per risk class (Benin). */
export interface WorkRisk {
  mode: 'surcharge' | 'rate';
  options: { label: Text; value: number }[];
  label: Text;
  hint: Text;
  /** Explanation of the line when the option is not the first one (surcharge mode). */
  explain_raised?: Text;
  ref?: Ref;
}

/** A tax paid by the employer on the payroll (VPS in Benin, FDFP in Côte d'Ivoire...), outside social security. */
export interface EmployerTax {
  id: string;
  /** What it pays for, shown on How it works. */
  purpose?: Text;
  label: string;
  label_en?: string;
  /** Base id: usually the income tax base. */
  base: string;
  /** Monthly ceiling of the base (Gabon's FNH: the CNSS ceiling), none when absent or null. */
  ceiling?: number | null;
  /** Rate options; the user picks one (index 0 by default). */
  options: { label: Text; rate: number; hint?: Text }[];
  rounding?: Rounding;
  explain: Text;
  ref: Ref;
  status: Status;
}

export interface Rounding {
  /** Taxable income rounded down to this step (1 = no rounding). */
  base_down_to: number;
  /** Tax rounded to this step... */
  tax_step: number;
  /** ...down, or to the nearest. */
  tax_mode: 'down' | 'nearest';
}

/** One step of the income tax computation, applied in order to the gross taxable income of the period. */
export type TaxStep =
  | {
      /** Employee contributions withheld: sum of the employee rates of the listed schemes, each part optionally capped. */
      kind: 'contributions';
      parts: { scheme: string; cap_rate_of_gross?: number }[];
      label: Text;
      note?: Text;
    }
  | {
      /** A percentage of what is left, on the part up to cap_income, at most cap_amount. */
      kind: 'percent';
      rate: number;
      cap_income?: number | null;
      cap_amount?: number | null;
      label: Text;
      note?: Text;
    }
  | {
      /** Voluntary pension savings entered by the user, within a share of what is left. */
      kind: 'voluntary_pension';
      cap_rate: number;
      label: Text;
      note?: Text;
    }
  | {
      /** Life insurance premiums entered by the user, within a cap plus an amount per child. */
      kind: 'life_insurance';
      base_cap: number;
      per_child: number;
      max_children: number;
      label: Text;
      note?: Text;
    }
  | {
      /** A fixed amount per dependant per month (Togo). */
      kind: 'per_dependant';
      amount_per_month: number;
      max: number;
      label: Text;
      note?: Text;
    }
  | {
      /** Bonuses exempt within a yearly cap (Gabon, CGI art. 91): see IncomeTax.exempt_bonuses. */
      kind: 'exempt_bonuses';
      label: Text;
      note?: Text;
    }
  | {
      /** Another tax on wages withheld from the employee, deductible from this tax's base (Gabon's TCTS): its id in IncomeTax.wage_taxes. */
      kind: 'wage_tax';
      tax: string;
      label: Text;
      note?: Text;
    };

/** Bonuses that the income tax (and the wage taxes that say so) leaves out, within a yearly cap shared by all of them. */
export interface ExemptBonuses {
  /** Pay items that count (performance bonuses, year-end bonuses...). */
  items: string[];
  /** The one-off payment (13th month) counts too. */
  exceptional: boolean;
  annual_cap: number;
  ref: Ref;
}

/**
 * A tax on wages withheld from the employee besides the income tax, worked out every month (Gabon's TCTS): a rate on
 * the taxable pay of the month, less the listed schemes' employee contributions and the exempt bonuses, above a monthly
 * allowance.
 */
export interface WageTax {
  id: string;
  label: string;
  label_en?: string;
  rate: number;
  /** Short name for the charts (TCTS). */
  short?: string;
  /** Part of the monthly base that is not taxed. */
  allowance_monthly: number;
  /** Contribution schemes whose employee share comes off the base. */
  deduct: string[];
  /** The bonuses exempt from the income tax are exempt from this tax too. */
  exempt_bonuses: boolean;
  explain: Text;
  ref: Ref;
  status: Status;
}

/** Family charges that act on the tax itself, not on the income: parts (quotient) or a reduction per parts. */
export interface Parts {
  single: number;
  married: number;
  /** Parts for a widowed or divorced person, when they differ from single. */
  widowed?: number;
  divorced?: number;
  per_child: number;
  /** Children counted at most (Gabon: six), when the law caps the children rather than the parts. */
  max_children?: number;
  /** Extra half-part for a single parent with children, when the law grants one. */
  single_parent_extra?: number;
  /** Parts of a widowed person with at least one child, when the law counts them as for a married person (Senegal). */
  widowed_with_children?: number;
  /** Extra parts for a married person whose spouse has no income (Senegal: half a part). */
  spouse_without_income?: number;
  max: number;
}

export type Family =
  | { method: 'none' }
  /** Dependants reduce the income through a `per_dependant` tax step (Togo). */
  | { method: 'deduction' }
  /** Family quotient (Senegal, Gabon): tax = parts × scale(income / parts), the gain per half-part optionally capped. */
  | { method: 'quotient'; parts: Parts; cap_per_half_part?: number | null; ref: Ref }
  /** Reduction of the tax by number of parts (Côte d'Ivoire): a fixed amount, or a rate with a floor and a ceiling. */
  | { method: 'reduction'; parts: Parts; table: { parts: number; amount?: number; rate?: number; min?: number; max?: number }[]; ref: Ref };

/** A flat tax by income bracket (Senegal's TRIMF...): the amount of the first bracket the income falls in. */
export interface FlatTax {
  id: string;
  label: string;
  label_en?: string;
  /** Period of the bracket bounds and amounts. */
  period: 'monthly' | 'annual';
  brackets: { up_to: number | null; amount: number }[];
  /** Also due for a spouse without income: the amount is counted twice for a married person whose spouse has none (Senegal's TRIMF). */
  spouse_without_income?: boolean;
  explain: Text;
  ref: Ref;
}

/** A fixed levy added to the tax in given months (Benin's ORTB levy in March and June). */
export interface Levy {
  id: string;
  label: string;
  label_en?: string;
  month: number;
  amount: number;
  /** Not due when the taxable income stays in the scale's first bracket. */
  exempt_in_first_bracket: boolean;
  explain: Text;
  ref: Ref;
}

export interface IncomeTax {
  /** Id of the payslip line: irpp, its... */
  id: string;
  /** Short name used on the payslip and the charts: IRPP, ITS... */
  short: string;
  label: Text;
  /** Id of the base the tax is charged on; pay items list it in `subject`. */
  base: string;
  /** Period of the scale: annual (the yearly tax is divided by twelve) or monthly. */
  period: 'annual' | 'monthly';
  steps: TaxStep[];
  family: Family;
  brackets: Bracket[];
  rounding: Rounding;
  flat_taxes: FlatTax[];
  levies: Levy[];
  /** Other taxes on wages withheld from the employee (Gabon's TCTS). */
  wage_taxes?: WageTax[];
  exempt_bonuses?: ExemptBonuses;
  /** Worker statuses exempt from the tax. */
  exempt_statuses: string[];
  /** One-off payments (13th month): extra tax on the year (Togo) or average rate of the last twelve months (Benin). */
  exceptional: { method: 'annual_marginal' | 'average_rate'; explain: Text; ref?: Ref; note?: Text };
  explain: Text;
  explain_exempt?: Text;
  /** Lead paragraph of the tax section of How it works. */
  lead: Text;
  ref: Ref;
  ref_deductions?: Ref;
  ref_dependents?: Ref;
  ref_exempt?: Ref;
  ref_withholding?: Ref;
  /** Rounding rule of the tax (Benin: CGI art. 514). */
  ref_rounding?: Ref;
  /** Finance law of the year, checked for changes to the wage tax. */
  ref_2026?: Ref;
  status: Status;
}

export interface Seniority {
  /** What the rate applies to: the category minimum (Togo) or the base salary (Benin). */
  base: 'category_minimum' | 'base_salary';
  /** Rates reached after a number of years, in order. */
  steps: { years: number; rate: number }[];
  /** One more increment a year from `from_year`, until `until_year` included (null: no end). */
  increment: { from_year: number; rate: number; until_year: number | null } | null;
  cap: number;
  explain: Text;
  /** Sentence added when the rate is taken on the category minimum, or estimated without a category. */
  explain_category?: Text;
  explain_no_category?: Text;
  /** Short summary for the field ("bonus after 2 years"). */
  hint: Text;
  ref: Ref;
  interpretation?: string;
  status: Status;
}

export interface Categories {
  ref: Ref;
  ref_definitions: Ref;
  status: Status;
  label: Text;
  hint: Text;
  groups: { id: string; label: string; label_en?: string }[];
  grid: Record<string, number[]>;
  examples: Record<string, string>;
  examples_en?: Record<string, string>;
  below_minimum: Text;
}

export interface Allowances {
  meal: { hours_multiplier: number; base_category: string; explain: Text; ref: Ref } | null;
  mission: {
    base: 'category_minimum' | 'base_salary';
    one_meal: number | null;
    two_meals: number | null;
    two_meals_and_night: number | null;
    explain: Text;
    ref: Ref;
  } | null;
  status: Status;
}

/** A sentence of the "Before you rely on this figure" box, or a line of the verification table. */
export interface Check {
  what: Text;
  value: Text;
  ref: Ref;
  /** Other sources that back the value (corroborated rules: several independent publications). */
  also?: Ref[];
  status?: Status;
}

export interface Rules {
  /** ISO country code: TG, BJ... */
  country: string;
  currency: string;
  version: string;
  valid_from: string;
  valid_to: string | null;
  status: string;
  verified_on: string;
  notes: string;
  minimum_wage: {
    smig_monthly: number;
    smig_hourly?: number;
    valid_from: string;
    /** Base compared with the SMIG to warn about a salary below it (and floored when a scheme says so). */
    compare_base: string;
    below: Text;
    ref: Ref;
    status: Status;
    /** A minimum monthly income, distinct from the SMIG (Gabon's RMM): a warning when gross pay stays below it. */
    income_minimum?: { amount: number; below: Text; ref: Ref; status: Status };
  };
  working_time: { weekly_hours: number; monthly_hours: number; hourly_base_items: string[]; ref: Ref; ref_hours: Ref; status: Status };
  /** Worker statuses offered (the first is the default). */
  statuses: { id: WorkerStatus; label: Text; payslip: Text }[];
  contributions: ContributionScheme[];
  work_risk: WorkRisk | null;
  employer_taxes: EmployerTax[];
  income_tax: IncomeTax;
  overtime: { rates: RateLine[]; explain: Text; with_items?: Text; hint: Text; ref: Ref; status: Status };
  seniority: Seniority | null;
  categories: Categories | null;
  allowances: Allowances;
  pay_items: PayItemRule[];
  pay_items_ref: { tax: Ref; exempt: Ref };
  /** Country-specific sentences of the payslip and the pages (keys listed in docs/AJOUTER_UN_PAYS.md). */
  texts: Record<string, Text>;
  /** Refs used by some texts (other deductions...). */
  refs: Record<string, Ref>;
  checks: Check[];
  /** Key figures of How it works, after the SMIG, hours, overtime and seniority ones built from the data. */
  facts?: { k: Text; l: Text; ref: Ref }[];
  not_modeled: string[];
  not_modeled_en?: string[];
  open_questions: string[];
  open_questions_en?: string[];
  sources: Record<string, SourceRef>;
}

export type WorkerStatus = 'employee' | 'apprentice' | 'manager';
export type MaritalStatus = 'single' | 'married' | 'widowed' | 'divorced';

export interface PayInput {
  status: WorkerStatus;
  /** Monthly base salary (salaire de base), FCFA. */
  baseSalary: number;
  /** Collective agreement category, e.g. "M2". Optional. */
  category?: string | null;
  /** Echelon index in the category (0 = A, 1 = B, 2 = C). */
  echelon?: number;
  /** Years of presence in the company. */
  seniorityYears: number;
  /** Bonuses, allowances and benefits in kind, by pay item id (monthly amounts). */
  items: Record<string, number>;
  /** Overtime hours this month, by overtime rate id. */
  overtimeHours: Record<string, number>;
  /** Number of meal allowances (prime de panier) this month. */
  mealAllowances: number;
  /** Mission days this month, by kind. */
  missions: { oneMeal: number; twoMeals: number; night: number };
  /** One-off taxable payment this month (13th month, exceptional bonus). */
  exceptional: number;
  /** Dependants: spouse(s) without income, children, other dependants. */
  spouses: number;
  children: number;
  otherDependents: number;
  /** Family situation, for countries that count parts (quotient or reduction). */
  maritalStatus?: MaritalStatus;
  /** Voluntary retirement savings withheld each month. */
  voluntaryPension: number;
  /** Life insurance premiums paid over the year. */
  lifeInsuranceAnnual: number;
  /** Advances, loan repayments and other deductions taken from the net. */
  otherDeductions: number;
  /** Index of the work-risk option of the rules (Togo: surcharge level; Benin: rate class). */
  workRiskSurcharge: number;
  /** Index of the option chosen for each employer tax, by tax id (0 by default). */
  employerOptions?: Record<string, number>;
  /** Index of the exempt limit chosen for each pay item that offers `exempt_options`, by item id (0 by default). */
  itemOptions?: Record<string, number>;
  /** Month of the payslip (1 to 12), for levies due in given months; 0 = another month. */
  month?: number;
}

export type LineKind = 'earning' | 'benefit' | 'reimbursement' | 'contribution' | 'employer_tax' | 'tax' | 'deduction';

export interface PayLine {
  id: string;
  label: string;
  kind: LineKind;
  /** Base the rate applies to (when relevant). */
  base?: number;
  /** Rate or multiplier shown on the payslip (employee side). */
  rate?: number;
  /** Employer rate, when it differs from the employee one. */
  employerRate?: number;
  /** Quantity (hours, days) when relevant. */
  quantity?: number;
  unit?: string;
  /** Amount added to the employee's pay (earnings) or withheld (contributions, tax, deductions). */
  employee: number;
  /** Amount paid by the employer on top of gross (employer contributions and taxes). */
  employer: number;
  /** Plain-language explanation of this line. */
  explain: string;
  ref?: Ref;
  /** What the line pays for (contributions), for How it works. */
  purpose?: string;
  /** Status of the rule behind the line: "to_verify" is shown as such on the payslip. */
  status?: Status;
}

export interface TaxStepView {
  label: string;
  amount: number;
  note?: string;
  kind: 'base' | 'minus' | 'result';
}

export interface BracketUse {
  from: number;
  to: number | null;
  rate: number;
  taxed: number;
  tax: number;
}

export interface Payslip {
  country: string;
  rulesVersion: string;
  lines: PayLine[];
  /** Everything earned this month, cash and benefits in kind (salaire brut). */
  grossTotal: number;
  grossCash: number;
  benefitsInKind: number;
  reimbursements: number;
  /** Base of each contribution scheme this month, by scheme id. */
  bases: Record<string, number>;
  taxableMonthly: number;
  employeeContributions: number;
  employerContributions: number;
  /** Employer payroll taxes (VPS...), outside social security. */
  employerTaxes: number;
  /** Income tax withheld this month (main scale). */
  incomeTax: number;
  /** Tax of the year (annual scale), or twelve times the month (monthly scale). */
  incomeTaxAnnual: number;
  /** Flat taxes and levies withheld this month, on top of the income tax. */
  otherTaxes: number;
  taxSteps: TaxStepView[];
  /** How the income falls in the brackets; for a family quotient, the income of one part. */
  taxBrackets: BracketUse[];
  taxExempt: boolean;
  /** Income tax as a share of gross. */
  taxEffectiveRate: number;
  marginalRate: number;
  voluntaryPension: number;
  otherDeductions: number;
  /** Money actually paid to the employee (net à payer). */
  netPay: number;
  /** Gross minus employee contributions and taxes: the usual "salaire net". */
  netSalary: number;
  employerCost: number;
  /** Dependants counted (per-dependant deduction), or parts (quotient and reduction), 0 when the tax ignores family. */
  dependents: number;
  parts: number;
  seniority: { rate: number; base: number; amount: number; approximate: boolean };
  hourlyRate: number;
  warnings: string[];
}
