import { partsOf, periodTax, progressiveTax, roundBase, roundTax, type PeriodTax, type PeriodTaxInput } from './tax';
import { fill, formats, pick } from './text';
import type { ContributionScheme, Lang, PayInput, PayLine, Payslip, Rules, TaxStepView, WorkerStatus } from './types';

const round = (n: number) => Math.round(n);
/** A number of tax parts as written in each language: 2,5 in French, 2.5 in English. */
const fmtParts = (n: number, lang: Lang) => n.toLocaleString(lang === 'en' ? 'en-GB' : 'fr-FR', { maximumFractionDigits: 1 });
const pos = (n: number | undefined) => Math.max(0, n || 0);

export const emptyInput = (): PayInput => ({
  status: 'employee',
  baseSalary: 0,
  category: null,
  echelon: 0,
  seniorityYears: 0,
  items: {},
  overtimeHours: {},
  mealAllowances: 0,
  missions: { oneMeal: 0, twoMeals: 0, night: 0 },
  exceptional: 0,
  spouses: 0,
  children: 0,
  otherDependents: 0,
  maritalStatus: 'single',
  voluntaryPension: 0,
  lifeInsuranceAnnual: 0,
  otherDeductions: 0,
  workRiskSurcharge: 0,
  employerOptions: {},
  month: 0,
});

/**
 * Seniority bonus rate from the rules: the rate of the last step reached, then one increment a year from
 * `increment.from_year` (until `until_year`), capped. Togo: 2 % at 2 years, +1 point a year from the 4th, 35 % at most.
 */
export function seniorityRate(years: number, rules: Rules): number {
  const s = rules.seniority;
  if (!s) return 0;
  const y = Math.floor(Math.max(0, years));
  const stepRate = (at: number) => s.steps.reduce((r, st) => (at >= st.years ? st.rate : r), 0);
  let rate = stepRate(y);
  const inc = s.increment;
  if (inc && y >= inc.from_year) {
    const last = inc.until_year === null ? y : Math.min(y, inc.until_year);
    rate = stepRate(inc.from_year - 1) + (last - inc.from_year + 1) * inc.rate;
  }
  return Math.min(s.cap, Math.round(rate * 10000) / 10000);
}

export function categoryMinimum(rules: Rules, category?: string | null, echelon = 0): number | null {
  if (!category || !rules.categories) return null;
  const steps = rules.categories.grid[category];
  if (!steps) return null;
  return steps[Math.min(Math.max(0, echelon), steps.length - 1)];
}

/** Dependants counted by a per-dependant deduction (spouses, children and others, capped), 0 when the tax has none. */
export function dependentsCount(input: Pick<PayInput, 'spouses' | 'children' | 'otherDependents'>, rules: Rules): number {
  const step = rules.income_tax.steps.find((s) => s.kind === 'per_dependant');
  if (!step || step.kind !== 'per_dependant') return 0;
  return Math.min(pos(input.spouses) + pos(input.children) + pos(input.otherDependents), step.max);
}

/** Parts of the household for countries that count parts (quotient or reduction), 0 otherwise. */
export function partsCount(input: Pick<PayInput, 'maritalStatus' | 'children'> & Partial<Pick<PayInput, 'spouses'>>, rules: Rules): number {
  const f = rules.income_tax.family;
  return f.method === 'quotient' || f.method === 'reduction' ? partsOf(f.parts, input.maritalStatus, pos(input.children), spouseWithoutIncome(input)) : 0;
}

/** A married person whose spouse has no income (the `spouses` count of the input, read as yes or no). */
export const spouseWithoutIncome = (input: Partial<Pick<PayInput, 'maritalStatus' | 'spouses'>>) => input.maritalStatus === 'married' && pos(input.spouses) > 0;

/** Label of a rule entry in the requested language (French is the reference text). */
export const labelOf = (o: { label: string; label_en?: string }, lang: Lang) => (lang === 'en' && o.label_en ? o.label_en : o.label);

/** Contribution base of a scheme: floored at the SMIG or a fixed amount, 0 without a base salary (ceilings apply per line). */
function schemeBase(scheme: ContributionScheme, value: number, hasBase: boolean, rules: Rules): number {
  if (!hasBase) return 0;
  const floor = scheme.floor === 'minimum_wage' ? rules.minimum_wage.smig_monthly : (scheme.floor ?? 0);
  return Math.max(value, floor);
}

/** True when a scheme charges nothing on this base (Gabon's CNAMGS at or below the SMIG). */
function schemeExempt(scheme: ContributionScheme, b: number, rules: Rules, status: WorkerStatus): boolean {
  if (schemeOtherStatus(scheme, status) || schemeNotCharged(scheme, b)) return true;
  const t = scheme.exempt_at_or_below;
  if (t === undefined) return false;
  return b <= (t === 'minimum_wage' ? rules.minimum_wage.smig_monthly : t);
}

/** True when a scheme is limited to some worker statuses and this worker has another one (Senegal's managers' scheme). */
const schemeOtherStatus = (scheme: ContributionScheme, status: WorkerStatus) => scheme.statuses !== undefined && !scheme.statuses.includes(status);

/** True when a scheme only charged above an amount (Senegal's IPRES complementary scheme) does not apply to this base. */
const schemeNotCharged = (scheme: ContributionScheme, b: number) => scheme.charged_above !== undefined && b <= scheme.charged_above;

/** Part of a base a line is charged on: within its ceiling, less the amount the scheme starts above. */
const chargedBase = (scheme: ContributionScheme, b: number, ceiling: number | null) => Math.max(0, (ceiling === null ? b : Math.min(b, ceiling)) - (scheme.charged_above ?? 0));

/** Whether a scheme's employee contributions are a plain rate on an uncapped base (Togo, Benin). */
const plainScheme = (sc: ContributionScheme) => sc.ceiling === null && sc.exempt_at_or_below === undefined && sc.charged_above === undefined && sc.lines.every((l) => l.ceiling === undefined || l.ceiling === null);

/**
 * Employee contributions of a scheme on a base, as withheld: each line's rate on the base within its ceiling.
 * Lines sharing a ceiling are summed before rounding, so an uncapped scheme gives round(base × total employee rate).
 */
function employeeContribution(sc: ContributionScheme, b: number, rules: Rules, status: WorkerStatus): number {
  if (schemeExempt(sc, b, rules, status)) return 0;
  const groups = new Map<number | null, number>();
  for (const l of sc.lines) {
    if (!l.employee_rate) continue;
    const c = l.ceiling !== undefined ? l.ceiling : sc.ceiling;
    groups.set(c, (groups.get(c) ?? 0) + l.employee_rate);
  }
  let sum = 0;
  for (const [c, rate] of groups) sum += chargedBase(sc, b, c) * rate;
  return round(sum);
}

/** Compute a full monthly payslip from the input and the rules in force. Texts are written in `lang`. */
export function computePayslip(input: PayInput, rules: Rules, lang: Lang = 'fr'): Payslip {
  const en = lang === 'en';
  const tr = (fr: string, e: string) => (en ? e : fr);
  const { pct, fcfa, num } = formats(lang);
  const say = (t: Parameters<typeof pick>[0], vars?: Record<string, string | number>) => fill(pick(t, lang), vars);
  const text = (key: string, vars?: Record<string, string | number>) => say(rules.texts[key], vars);

  const lines: PayLine[] = [];
  const warnings: string[] = [];
  const base = pos(input.baseSalary);
  const items = input.items ?? {};
  const wt = rules.working_time;
  const hourlyBase = base + wt.hourly_base_items.reduce((s, id) => s + pos(items[id]), 0);
  const hourlyRate = hourlyBase / wt.monthly_hours;
  const it = rules.income_tax;
  const status = rules.statuses.some((s) => s.id === input.status) ? input.status : rules.statuses[0].id;

  // 1. Earnings -------------------------------------------------------------------------------------------------
  lines.push({
    id: 'base',
    label: tr('Salaire de base', 'Base salary'),
    kind: 'earning',
    employee: round(base),
    employer: 0,
    explain: text('base_salary'),
    ref: rules.refs.base_salary,
  });

  const catMin = categoryMinimum(rules, input.category, input.echelon);
  const sen = rules.seniority;
  const senRate = seniorityRate(input.seniorityYears, rules);
  const senBase = sen?.base === 'category_minimum' ? (catMin ?? base) : base;
  const seniorityAmount = round(senBase * senRate);
  if (sen && senRate > 0) {
    const years = Math.floor(input.seniorityYears);
    const tail =
      sen.base !== 'category_minimum'
        ? ''
        : catMin
          ? say(sen.explain_category, { category: input.category ?? '', min: fcfa(catMin) })
          : say(sen.explain_no_category);
    lines.push({
      id: 'seniority',
      label: tr("Prime d'ancienneté", 'Seniority bonus'),
      kind: 'earning',
      base: senBase,
      rate: senRate,
      employee: seniorityAmount,
      employer: 0,
      explain: say(sen.explain, { rate: pct(senRate), years }) + tail,
      ref: sen.ref,
      status: sen.status,
    });
  }

  let overtimeTotal = 0;
  for (const ot of rules.overtime.rates) {
    const hours = pos(input.overtimeHours?.[ot.id]);
    if (!hours) continue;
    const amount = round(hours * hourlyRate * (1 + ot.rate));
    overtimeTotal += amount;
    const withItems = wt.hourly_base_items.some((id) => items[id]);
    lines.push({
      id: ot.id,
      label: tr(`Heures supplémentaires +${Math.round(ot.rate * 100)} %`, `Overtime +${Math.round(ot.rate * 100)}%`),
      kind: 'earning',
      quantity: hours,
      unit: 'h',
      base: Math.round(hourlyRate),
      rate: 1 + ot.rate,
      employee: amount,
      employer: 0,
      explain: say(rules.overtime.explain, {
        label: labelOf(ot, lang),
        hours: num(hours),
        hourly: fcfa(hourlyRate),
        with: withItems ? say(rules.overtime.with_items) : '',
        monthly_hours: num(wt.monthly_hours),
        pct: Math.round(ot.rate * 100),
      }),
      ref: rules.overtime.ref,
    });
  }

  // Pay items, counted in each base they are subject to.
  const extra: Record<string, number> = {};
  let cashExtra = 0;
  let benefitsInKind = 0;
  let reimbursements = 0;
  for (const item of rules.pay_items) {
    let amount = round(pos(items[item.id]));
    if (!amount) continue;
    const option = item.exempt_options?.length
      ? item.exempt_options[Math.min(Math.max(0, Math.floor(input.itemOptions?.[item.id] ?? 0)), item.exempt_options.length - 1)]
      : undefined;
    const limit = option ? option.amount : item.exempt_monthly;
    if (limit) {
      // The exempt part is a refund of expenses (no tax, no contribution); only the excess is pay.
      const free = Math.min(amount, limit);
      reimbursements += free;
      lines.push({
        id: `${item.id}_exempt`,
        label: amount > free ? tr(`${labelOf(item, lang)} (part exonérée)`, `${labelOf(item, lang)} (exempt part)`) : labelOf(item, lang),
        kind: 'reimbursement',
        employee: free,
        employer: 0,
        explain: item.explain_exempt ? say(item.explain_exempt, { amount: fcfa(limit), option: option ? pick(option.label, lang) : '' }) : text('item_reimbursement'),
        ref: item.ref ?? rules.pay_items_ref.exempt,
        status: item.status,
      });
      amount -= free;
      if (!amount) continue;
    }
    const kind = !item.cash ? 'benefit' : item.subject.length === 0 ? 'reimbursement' : 'earning';
    for (const b of item.subject) extra[b] = (extra[b] ?? 0) + amount;
    if (item.cash && kind === 'earning') cashExtra += amount;
    if (kind === 'benefit') benefitsInKind += amount;
    if (kind === 'reimbursement') reimbursements += amount;
    lines.push({
      id: item.id,
      label: limit ? tr(`${labelOf(item, lang)} (au-delà de ${fcfa(limit)})`, `${labelOf(item, lang)} (above ${fcfa(limit)})`) : labelOf(item, lang),
      kind,
      employee: amount,
      employer: 0,
      explain: item.explain ? say(item.explain, { amount: fcfa(limit ?? 0) }) : text(kind === 'benefit' ? 'item_benefit' : kind === 'reimbursement' ? 'item_reimbursement' : 'item_earning'),
      ref: kind === 'reimbursement' ? rules.pay_items_ref.exempt : rules.pay_items_ref.tax,
      status: item.status,
    });
  }

  // Allowances computed from the collective agreement (expense allowances, not taxed).
  const al = rules.allowances;
  const meals = pos(input.mealAllowances);
  if (al.meal && meals) {
    const e1Hourly = (rules.categories?.grid[al.meal.base_category]?.[0] ?? 0) / wt.monthly_hours;
    const amount = round(meals * al.meal.hours_multiplier * e1Hourly);
    reimbursements += amount;
    lines.push({
      id: 'meal',
      label: tr('Primes de panier', 'Meal allowances'),
      kind: 'reimbursement',
      quantity: meals,
      unit: '×',
      base: round(al.meal.hours_multiplier * e1Hourly),
      employee: amount,
      employer: 0,
      explain: say(al.meal.explain, { amount: fcfa(al.meal.hours_multiplier * e1Hourly) }),
      ref: al.meal.ref,
    });
  }
  const mission = al.mission;
  const m = input.missions ?? { oneMeal: 0, twoMeals: 0, night: 0 };
  if (mission) {
    const missionHourly = (mission.base === 'category_minimum' ? (catMin ?? base) : base) / wt.monthly_hours;
    const missionAmount = round(
      (pos(m.oneMeal) * (mission.one_meal ?? 0) + pos(m.twoMeals) * (mission.two_meals ?? 0) + pos(m.night) * (mission.two_meals_and_night ?? 0)) * missionHourly,
    );
    if (missionAmount) {
      reimbursements += missionAmount;
      lines.push({
        id: 'mission',
        label: tr('Frais de mission', 'Travel allowances'),
        kind: 'reimbursement',
        quantity: pos(m.oneMeal) + pos(m.twoMeals) + pos(m.night),
        unit: 'j',
        employee: missionAmount,
        employer: 0,
        explain: say(mission.explain, { hourly: fcfa(missionHourly) }),
        ref: mission.ref,
      });
    }
  }

  const exceptional = round(pos(input.exceptional));
  if (exceptional) {
    lines.push({
      id: 'exceptional',
      label: tr('Treizième mois ou prime exceptionnelle', '13th month or one-off bonus'),
      kind: 'earning',
      employee: exceptional,
      employer: 0,
      explain: say(it.exceptional.explain),
      ref: it.exceptional.ref,
    });
  }

  // 2. Gross ----------------------------------------------------------------------------------------------------
  const regular = base + seniorityAmount + overtimeTotal;
  /** Regular pay of the month in a base (without the one-off payment). */
  const regularIn = (b: string) => round(regular + (extra[b] ?? 0));
  const regularTaxable = regularIn(it.base);
  const grossCash = round(regular + cashExtra + exceptional);
  const grossTotal = grossCash + benefitsInKind;

  // 3. Social contributions --------------------------------------------------------------------------------------
  const smig = rules.minimum_wage.smig_monthly;
  // The SMIG pays the normal hours of a month: overtime and one-off payments don't make up for a pay below it.
  if (base > 0 && regularIn(rules.minimum_wage.compare_base) - overtimeTotal < smig) {
    warnings.push(say(rules.minimum_wage.below, { smig: fcfa(smig) }));
  }
  const im = rules.minimum_wage.income_minimum;
  if (im && base > 0 && regularIn(rules.minimum_wage.compare_base) - overtimeTotal < im.amount) warnings.push(say(im.below, { amount: fcfa(im.amount) }));
  if (catMin && base > 0 && base < catMin && rules.categories) {
    warnings.push(say(rules.categories.below_minimum, { category: input.category ?? '', min: fcfa(catMin) }));
  }

  const wr = rules.work_risk;
  const wrIndex = wr ? Math.min(Math.max(0, input.workRiskSurcharge || 0), wr.options.length - 1) : 0;
  const bases: Record<string, number> = {};
  /** Employee rate of each scheme, for the income tax deduction of contributions. */
  const employeeRate: Record<string, number> = {};
  let employeeContributions = 0;
  let employerContributions = 0;
  for (const sc of rules.contributions) {
    const b = schemeBase(sc, regularIn(sc.base) + exceptional, base > 0, rules);
    bases[sc.id] = b;
    employeeRate[sc.id] = sc.lines.reduce((s, l) => s + (l.employee_rate ?? 0), 0);
    const scExempt = base > 0 && schemeExempt(sc, b, rules, status);
    for (const l of sc.lines) {
      const ceiling = l.ceiling !== undefined ? l.ceiling : sc.ceiling;
      const lineBase = base > 0 && schemeOtherStatus(sc, status) ? 0 : chargedBase(sc, b, ceiling);
      let erRate = l.employer_rate;
      let raised = false;
      if (l.work_risk && wr && erRate !== undefined) {
        const opt = wr.options[wrIndex];
        if (wr.mode === 'surcharge') {
          erRate = erRate * (1 + opt.value);
          raised = opt.value > 0;
        } else erRate = opt.value;
      }
      const emp = l.employee_rate !== undefined && !scExempt ? round(lineBase * l.employee_rate) : 0;
      const er = erRate !== undefined && !scExempt ? round(lineBase * erRate) : 0;
      // Flat amounts, once, or for each person covered by the household (CMU).
      let empFlat = base > 0 ? (l.employee_flat ?? 0) : 0;
      let erFlat = base > 0 ? (l.employer_flat ?? 0) : 0;
      if (l.per_person) {
        const kids = Math.floor(pos(input.children));
        const shared = 1 + (spouseWithoutIncome(input) ? 1 : 0) + Math.min(kids, l.per_person.max_children_shared);
        const alone = Math.max(0, kids - l.per_person.max_children_shared);
        empFlat = empFlat * shared + (l.per_person.employee_flat_alone ?? empFlat + erFlat) * alone;
        erFlat = erFlat * shared;
      }
      const employee = scExempt ? 0 : emp + empFlat;
      const employer = scExempt ? 0 : er + erFlat;
      employeeContributions += employee;
      employerContributions += employer;
      const vars = {
        employee_rate: pct(l.employee_rate ?? 0),
        employer_rate: pct(erRate ?? 0),
        total_rate: pct((l.employee_rate ?? 0) + (erRate ?? 0)),
        pct: wr && raised ? Math.round(wr.options[wrIndex].value * 100) : 0,
      };
      lines.push({
        id: l.id,
        label: labelOf(l, lang),
        kind: 'contribution',
        base: lineBase,
        rate: l.employee_rate,
        employerRate: erRate,
        employee,
        employer,
        explain:
          scExempt && schemeOtherStatus(sc, status) && sc.explain_other_status
            ? say(sc.explain_other_status)
            : scExempt && schemeNotCharged(sc, b) && sc.explain_not_charged
            ? say(sc.explain_not_charged, { threshold: fcfa(sc.charged_above ?? 0) })
            : scExempt && sc.explain_exempt
              ? say(sc.explain_exempt, { smig: fcfa(rules.minimum_wage.smig_monthly) })
              : raised && wr?.explain_raised ? say(wr.explain_raised, vars) : say(l.explain, vars),
        ref: scExempt && sc.ref_exempt ? sc.ref_exempt : raised && wr?.ref ? wr.ref : (l.ref ?? sc.ref),
        purpose: l.purpose ? pick(l.purpose, lang) : undefined,
        status: sc.status,
      });
    }
  }
  // Sentence added to a line when there are benefits in kind and its scheme leaves them out of its base.
  if (benefitsInKind) {
    for (const sc of rules.contributions) {
      for (const l of sc.lines) {
        const line = lines.find((x) => x.id === l.id);
        if (l.explain_no_benefits && line) line.explain += pick(l.explain_no_benefits, lang);
      }
    }
  }

  // Employer payroll taxes (outside social security).
  let employerTaxes = 0;
  for (const et of rules.employer_taxes) {
    const idx = Math.min(Math.max(0, input.employerOptions?.[et.id] ?? 0), et.options.length - 1);
    const opt = et.options[idx];
    const r = et.rounding ?? { base_down_to: 1, tax_step: 1, tax_mode: 'nearest' as const };
    const etRaw = regularIn(et.base) + exceptional;
    const etBase = roundBase(et.ceiling != null ? Math.min(etRaw, et.ceiling) : etRaw, r);
    const amount = roundTax(etBase * opt.rate, r);
    employerTaxes += amount;
    lines.push({
      id: et.id,
      label: labelOf(et, lang),
      kind: 'employer_tax',
      base: etBase,
      employerRate: opt.rate,
      employee: 0,
      employer: amount,
      explain: say(et.explain, { rate: pct(opt.rate), option: pick(opt.label, lang) }),
      ref: et.ref,
      purpose: et.purpose ? pick(et.purpose, lang) : undefined,
      status: et.status,
    });
  }

  // 4. Income tax -------------------------------------------------------------------------------------------------
  const annual = it.period === 'annual';
  const months = annual ? 12 : 1;
  // Voluntary pension savings only exist on the payslip where the tax relieves them (a step of the rules).
  const voluntaryPension = it.steps.some((st) => st.kind === 'voluntary_pension') ? round(pos(input.voluntaryPension)) : 0;
  const children = pos(input.children);
  const dependents = dependentsCount(input, rules);
  const parts = partsCount(input, rules);
  const marital = input.maritalStatus ?? 'single';

  /** Employee contributions of the regular month in a scheme, as withheld (floor, ceilings, exemption, rounding). */
  const regularContribution = (sc: ContributionScheme) => employeeContribution(sc, schemeBase(sc, regularIn(sc.base), base > 0, rules), rules, status);
  /** What the one-off payment adds to a scheme's employee contributions (within its ceilings). */
  const exceptionalContribution = (sc: ContributionScheme) => {
    if (plainScheme(sc)) return round(exceptional * employeeRate[sc.id]);
    return employeeContribution(sc, schemeBase(sc, regularIn(sc.base) + exceptional, base > 0, rules), rules, status) - regularContribution(sc);
  };
  const contributions: Record<string, number> = {};
  for (const sc of rules.contributions) contributions[sc.id] = regularContribution(sc) * months;

  // Bonuses exempt within a yearly cap (Gabon): the regular ones use the cap first, the one-off payment what is left.
  const eb = it.exempt_bonuses;
  // Only items that are in the income tax base can be taken out of it.
  const inTaxBase = (id: string) => rules.pay_items.some((p) => p.id === id && p.subject.includes(it.base));
  const bonusMonthly = eb ? eb.items.filter(inTaxBase).reduce((sum, id) => sum + round(pos(items[id])), 0) : 0;
  const exemptYear = eb ? Math.min(bonusMonthly * 12, eb.annual_cap) : 0;
  const exemptMonthly = exemptYear / 12;
  const exemptExceptional = eb?.exceptional ? Math.min(exceptional, Math.max(0, eb.annual_cap - exemptYear)) : 0;

  // Other wage taxes of the month (Gabon's TCTS), on the regular month and on the month with the one-off payment.
  const wageTaxes = it.wage_taxes ?? [];
  const wageTaxOf = (wt: (typeof wageTaxes)[number], withExceptional: boolean) => {
    const deducted = rules.contributions
      .filter((sc) => wt.deduct.includes(sc.id))
      .reduce((sum, sc) => sum + regularContribution(sc) + (withExceptional ? exceptionalContribution(sc) : 0), 0);
    const exempt = wt.exempt_bonuses ? exemptMonthly + (withExceptional ? exemptExceptional : 0) : 0;
    const taxable = regularTaxable + (withExceptional ? exceptional : 0) - deducted - exempt;
    return round(Math.max(0, taxable - wt.allowance_monthly) * wt.rate);
  };
  // A status exempt from the income tax is exempt from these taxes too: nothing withheld, nothing deducted.
  const taxedStatus = !it.exempt_statuses.includes(status);
  const wageRegular: Record<string, number> = {};
  const wageMonth: Record<string, number> = {};
  for (const wt of wageTaxes) {
    wageRegular[wt.id] = taxedStatus ? wageTaxOf(wt, false) : 0;
    wageMonth[wt.id] = taxedStatus && exceptional ? wageTaxOf(wt, true) : wageRegular[wt.id];
  }
  const wagePeriod = (extra: boolean) => Object.fromEntries(wageTaxes.map((wt) => [wt.id, wageRegular[wt.id] * months + (extra ? wageMonth[wt.id] - wageRegular[wt.id] : 0)]));

  const periodInput: PeriodTaxInput = {
    grossTaxable: regularTaxable * months,
    contributions,
    voluntaryPension: voluntaryPension * months,
    lifeInsurance: annual ? pos(input.lifeInsuranceAnnual) : pos(input.lifeInsuranceAnnual) / 12,
    dependents,
    children,
    parts,
    marital,
    exemptBonuses: annual ? exemptYear : exemptMonthly,
    wageTaxes: wagePeriod(false),
  };
  const exempt = it.exempt_statuses.includes(status);
  const regularPeriod = periodTax(periodInput, it);
  let display: PeriodTax = regularPeriod;
  let incomeTax = exempt ? 0 : round(regularPeriod.tax / months);
  let incomeTaxAnnual = exempt ? 0 : annual ? regularPeriod.tax : regularPeriod.tax * 12;
  const averageSteps: TaxStepView[] = [];
  if (exceptional) {
    if (it.exceptional.method === 'annual_marginal') {
      // The one-off payment is added to the year: its tax is what it adds to the tax of the year.
      const exc: Record<string, number> = {};
      for (const sc of rules.contributions) exc[sc.id] = contributions[sc.id] + exceptionalContribution(sc);
      const withExc = periodTax(
        {
          ...periodInput,
          grossTaxable: periodInput.grossTaxable + exceptional,
          contributions: exc,
          exemptBonuses: (periodInput.exemptBonuses ?? 0) + exemptExceptional,
          wageTaxes: wagePeriod(true),
        },
        it,
      );
      display = withExc;
      if (!exempt) {
        incomeTax += withExc.tax - regularPeriod.tax;
        incomeTaxAnnual = annual ? withExc.tax : incomeTaxAnnual + withExc.tax - regularPeriod.tax;
      }
    } else if (regularTaxable <= 0) {
      // No regular pay to average: the one-off payment is the month's whole taxable pay.
      const alone = periodTax({ ...periodInput, grossTaxable: exceptional, exemptBonuses: exemptExceptional, wageTaxes: wageMonth }, it);
      display = alone;
      if (!exempt) {
        incomeTax = alone.tax;
        incomeTaxAnnual = alone.tax;
      }
    } else {
      // Average rate: the tax on the average monthly pay of the last twelve months (taken here as this month's
      // regular pay) is multiplied by the ratio of this month's total pay to that average.
      const average = regularPeriod.tax / (annual ? 12 : 1);
      const ratio = (regularTaxable + exceptional - exemptExceptional) / regularTaxable;
      const withExc = roundTax(average * ratio, it.rounding);
      if (!exempt) {
        incomeTax = withExc;
        incomeTaxAnnual = round(average) * 11 + withExc;
      }
      averageSteps.push(
        { kind: 'result', label: tr('Impôt sur le salaire moyen', 'Tax on the average pay'), amount: round(average), note: tr('Le salaire du mois sans le versement exceptionnel tient lieu de salaire moyen des douze derniers mois', 'This month’s pay without the one-off payment stands for the average pay of the last twelve months') },
        {
          kind: 'result',
          label: tr('Impôt du mois', 'Tax for the month'),
          amount: exempt ? 0 : withExc,
          note: tr(
            `Impôt moyen × ${(ratio).toLocaleString('fr-FR', { maximumFractionDigits: 3 })} (salaire du mois et versement exceptionnel, divisés par le salaire moyen)`,
            `Average tax × ${ratio.toLocaleString('en-GB', { maximumFractionDigits: 3 })} (this month’s pay and the one-off payment, divided by the average pay)`,
          ),
        },
      );
    }
  }

  // Steps shown on How it works.
  const stepVars = (s: (typeof it.steps)[number]): Record<string, string | number> => {
    switch (s.kind) {
      case 'percent':
        return { rate: pct(s.rate), cap: fcfa(s.cap_income ?? 0), cap_amount: fcfa(s.cap_amount ?? 0) };
      case 'voluntary_pension':
        return { cap: pct(s.cap_rate) };
      case 'life_insurance':
        return { base_cap: fcfa(s.base_cap), per_child: fcfa(s.per_child) };
      case 'per_dependant':
        return { n: dependents, amount: fcfa(s.amount_per_month), max: s.max };
      case 'exempt_bonuses':
        return { cap: fcfa(eb?.annual_cap ?? 0) };
      default:
        return {};
    }
  };
  const taxSteps: TaxStepView[] = [
    annual
      ? {
          kind: 'base',
          label: tr('Revenu imposable de l’année', 'Annual taxable income'),
          amount: display.grossTaxable,
          note: exceptional
            ? tr('Salaire imposable du mois × 12, plus le versement exceptionnel', 'Monthly taxable pay × 12, plus the one-off payment')
            : tr('Salaire imposable du mois × 12, avantages en nature compris', 'Monthly taxable pay × 12, including benefits in kind'),
        }
      : {
          kind: 'base',
          label: tr('Salaire imposable du mois', 'Taxable pay this month'),
          amount: display.grossTaxable,
          note: exceptional && it.exceptional.method === 'average_rate' ? tr('Sans le versement exceptionnel, imposé à part', 'Without the one-off payment, taxed separately') : say(rules.texts.tax_base_note),
        },
  ];
  for (const { step, amount } of display.steps) {
    const optional = step.kind === 'voluntary_pension' || step.kind === 'life_insurance' || step.kind === 'exempt_bonuses';
    if (optional && !amount) continue;
    const vars = stepVars(step);
    // Contributions are shown as withheld (a cap of 6 % of gross may leave cents); allowances are rounded to the franc.
    taxSteps.push({ kind: 'minus', label: say(step.label, vars), amount: step.kind === 'contributions' ? amount : round(amount), note: step.note ? say(step.note, vars) : undefined });
  }
  const r = it.rounding;
  const baseNote =
    r.base_down_to === 1000 ? tr('Arrondi au millier inférieur', 'Rounded down to the nearest thousand') : r.base_down_to > 1 ? tr(`Arrondi à ${fcfa(r.base_down_to)} près, vers le bas`, `Rounded down to the nearest ${fcfa(r.base_down_to)}`) : undefined;
  const taxRounding =
    r.tax_step === 10
      ? r.tax_mode === 'down'
        ? tr('arrondi à la dizaine inférieure', 'rounded down to the nearest 10')
        : tr('arrondi à la dizaine la plus proche', 'rounded to the nearest 10')
      : '';
  taxSteps.push({ kind: 'result', label: annual ? tr('Revenu net imposable', 'Net taxable income') : tr('Base imposable du mois', 'Taxable base for the month'), amount: display.taxableIncome, note: baseNote });
  if (display.familyReduction > 0)
    taxSteps.push({ kind: 'minus', label: say(rules.texts.family_reduction, { parts: fmtParts(parts, lang) }), amount: round(display.familyReduction) });
  if (averageSteps.length) taxSteps.push(...averageSteps);
  else
    taxSteps.push({
      kind: 'result',
      label: annual ? tr('Impôt de l’année', 'Tax for the year') : tr('Impôt du mois', 'Tax for the month'),
      amount: annual ? incomeTaxAnnual : incomeTax,
      note: exempt
        ? say(rules.texts.tax_exempt_note)
        : [
            annual ? tr('Barème par tranches', 'Tax brackets') : tr('Barème mensuel par tranches', 'Monthly tax brackets'),
            it.family.method === 'quotient' && parts > 0
              ? tr(`appliqué à une part sur ${fmtParts(parts, 'fr')}, puis multiplié par ${fmtParts(parts, 'fr')}`, `applied to one of ${fmtParts(parts, 'en')} parts, then multiplied by ${fmtParts(parts, 'en')}`)
              : '',
            taxRounding,
          ]
            .filter(Boolean)
            .join(', '),
    });

  const taxableMonthly = regularTaxable + exceptional;
  lines.push({
    id: it.id,
    label: say(it.label),
    kind: 'tax',
    base: taxableMonthly,
    employee: incomeTax,
    employer: 0,
    explain: exempt ? say(it.explain_exempt) : say(it.explain),
    ref: exempt ? it.ref_exempt : it.ref,
    status: it.status,
  });

  // Flat taxes by income bracket and levies of given months, withheld with the income tax.
  let otherTaxes = 0;
  if (!exempt) {
    for (const wt of wageTaxes) {
      const amount = wageMonth[wt.id];
      otherTaxes += amount;
      lines.push({
        id: wt.id,
        label: labelOf(wt, lang),
        kind: 'tax',
        rate: wt.rate,
        employee: amount,
        employer: 0,
        explain: say(wt.explain, { rate: pct(wt.rate), allowance: fcfa(wt.allowance_monthly) }),
        ref: wt.ref,
        status: wt.status,
      });
    }
    for (const ft of it.flat_taxes) {
      const income = ft.period === 'annual' ? regularTaxable * 12 : regularTaxable;
      const row = ft.brackets.find((b) => b.up_to === null || income <= b.up_to);
      const persons = ft.spouse_without_income && spouseWithoutIncome(input) ? 2 : 1;
      const amount = row ? round(((ft.period === 'annual' ? row.amount / 12 : row.amount) * persons)) : 0;
      if (!amount) continue;
      otherTaxes += amount;
      lines.push({ id: ft.id, label: labelOf(ft, lang), kind: 'tax', employee: amount, employer: 0, explain: say(ft.explain), ref: ft.ref });
    }
    const firstBracketTop = it.brackets[0]?.up_to ?? Infinity;
    const monthlyTaxable = annual ? display.taxableIncome / 12 : display.taxableIncome;
    for (const lv of it.levies) {
      if (lv.month !== input.month) continue;
      if (lv.exempt_in_first_bracket && monthlyTaxable <= (annual ? firstBracketTop / 12 : firstBracketTop)) continue;
      otherTaxes += lv.amount;
      lines.push({ id: lv.id, label: labelOf(lv, lang), kind: 'tax', employee: lv.amount, employer: 0, explain: say(lv.explain), ref: lv.ref });
    }
  }

  // 5. Net ---------------------------------------------------------------------------------------------------------
  if (voluntaryPension) {
    lines.push({
      id: 'voluntary_pension',
      label: tr('Épargne retraite volontaire', 'Voluntary pension savings'),
      kind: 'deduction',
      employee: voluntaryPension,
      employer: 0,
      explain: text('voluntary_pension'),
      ref: it.ref_deductions,
    });
  }
  if (benefitsInKind) {
    lines.push({
      id: 'benefits_back',
      label: tr('Avantages en nature (reçus en nature)', 'Benefits in kind (already received)'),
      kind: 'deduction',
      employee: benefitsInKind,
      employer: 0,
      explain: tr(
        "Les avantages en nature ont été ajoutés au brut pour calculer l'impôt et les cotisations. Ils sont retirés ici, puisque vous les recevez autrement qu'en argent.",
        'Benefits in kind were added to gross pay to work out tax and contributions. They’re taken back out here because you don’t receive them as cash.',
      ),
    });
  }
  const otherDeductions = round(pos(input.otherDeductions));
  if (otherDeductions) {
    lines.push({
      id: 'other',
      label: tr('Avances et autres retenues', 'Advances and other deductions'),
      kind: 'deduction',
      employee: otherDeductions,
      employer: 0,
      explain: text('other_deductions'),
      ref: rules.refs.other_deductions,
    });
  }

  const netSalary = grossTotal - employeeContributions - incomeTax - otherTaxes;
  const netPay = netSalary - benefitsInKind - voluntaryPension + reimbursements - otherDeductions;
  const employerCost = grossTotal + reimbursements + employerContributions + employerTaxes;

  return {
    country: rules.country,
    rulesVersion: rules.version,
    lines,
    grossTotal,
    grossCash,
    benefitsInKind,
    reimbursements,
    bases,
    taxableMonthly,
    employeeContributions,
    employerContributions,
    employerTaxes,
    incomeTax,
    incomeTaxAnnual,
    otherTaxes,
    taxSteps,
    taxBrackets: display.uses,
    taxExempt: exempt,
    taxEffectiveRate: grossTotal > 0 ? incomeTax / grossTotal : 0,
    marginalRate: exempt ? 0 : display.marginal,
    voluntaryPension,
    otherDeductions,
    netPay,
    netSalary,
    employerCost,
    dependents,
    parts,
    seniority: { rate: senRate, base: senBase, amount: seniorityAmount, approximate: sen?.base === 'category_minimum' && !catMin },
    hourlyRate,
    warnings,
  };
}

/**
 * Reverse calculation: the base salary needed to reach a target net pay, every other input unchanged.
 * Net is non-decreasing in the base salary, so a bisection on whole francs converges.
 */
export function baseForTargetNet(target: number, input: PayInput, rules: Rules): number {
  const net = (b: number) => computePayslip({ ...input, baseSalary: b }, rules).netPay;
  if (target <= net(0)) return 0;
  let lo = 0;
  let hi = Math.max(1000, target * 2);
  while (net(hi) < target) hi *= 2;
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (net(mid) >= target) hi = mid;
    else lo = mid;
  }
  return hi;
}

export { progressiveTax };
