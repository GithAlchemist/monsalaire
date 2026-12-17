import { useId, useState } from 'react';
import { categoryMinimum, fill, labelOf, pick, seniorityRate, type Rules } from '../engine';
import { useFmt } from '../format';
import { useRoute } from '../i18n';
import { defaultState, type AppState } from '../state';
import { CountryPicker } from './CountryPicker';
import { Counter, Field, Icon, MoneyInput, Section, Seg } from './fields';

type Set = (patch: Partial<AppState>) => void;

const MONTHS: Record<number, [string, string]> = {
  1: ['Janvier', 'January'],
  2: ['Février', 'February'],
  3: ['Mars', 'March'],
  4: ['Avril', 'April'],
  5: ['Mai', 'May'],
  6: ['Juin', 'June'],
  7: ['Juillet', 'July'],
  8: ['Août', 'August'],
  9: ['Septembre', 'September'],
  10: ['Octobre', 'October'],
  11: ['Novembre', 'November'],
  12: ['Décembre', 'December'],
};

/** Every field comes from the country's rules: a field the country has no rule for is not shown. */
export function Controls({ s, set, rules, computedBase }: { s: AppState; set: Set; rules: Rules; computedBase: number }) {
  const { t, lang, go } = useRoute();
  const { fcfa, pct, num } = useFmt();
  const say = (text: Parameters<typeof pick>[0], vars?: Record<string, string | number>) => fill(pick(text, lang), vars);
  const countryLabel = useId();
  const it = rules.income_tax;
  const cash = rules.pay_items.filter((i) => i.cash && i.subject.length > 0);
  const kind = rules.pay_items.filter((i) => !i.cash);
  const cats = rules.categories;
  const catMin = categoryMinimum(rules, s.category, s.echelon);
  const senRate = seniorityRate(s.seniorityYears, rules);
  const otHours = rules.overtime.rates.reduce((a, r) => a + (s.overtime[r.id] || 0), 0);
  const sum = (list: { id: string }[]) => list.reduce((a, i) => a + (s.items[i.id] || 0), 0);
  const has = (list: { id: string }[]) => list.some((i) => i.id in s.items);
  const deps = s.spouses + s.children + s.otherDependents;
  const perDependant = it.steps.find((st) => st.kind === 'per_dependant');
  const maxDeps = perDependant && perDependant.kind === 'per_dependant' ? perDependant.max : 0;
  const countsParts = it.family.method === 'quotient' || it.family.method === 'reduction';
  // A married person whose spouse has no income gets more parts (Senegal): asked only where the rules say so,
  // ...or where a contribution is due for each person covered (Côte d'Ivoire's CMU).
  const spouseCounts =
    ((it.family.method === 'quotient' || it.family.method === 'reduction') && it.family.parts.spouse_without_income !== undefined) ||
    rules.contributions.some((sc) => sc.lines.some((l) => l.per_person));
  const voluntary = it.steps.find((st) => st.kind === 'voluntary_pension');
  const life = it.steps.find((st) => st.kind === 'life_insurance');
  const mission = rules.allowances.mission;
  const meal = rules.allowances.meal;
  const reimbursable = rules.pay_items.some((i) => i.id === 'frais_rembourses');
  const levyMonths = [...new Set(it.levies.map((l) => l.month))].sort((a, b) => a - b);
  const missionDays = mission ? s.missions.oneMeal + s.missions.twoMeals + (mission.two_meals_and_night ? s.missions.night : 0) : 0;
  const monthCount =
    (s.exceptional ? 1 : 0) +
    (reimbursable && s.items.frais_rembourses ? 1 : 0) +
    (s.otherDeductions ? 1 : 0) +
    (meal && s.meals ? 1 : 0) +
    (missionDays ? 1 : 0) +
    (levyMonths.includes(s.month) ? 1 : 0);
  const savings = (voluntary && s.voluntaryPension) || (life && s.lifeInsurance);
  // A tax with a single rate leaves nothing to choose (Gabon's FNH): it only shows on the payslip.
  const choosableTaxes = rules.employer_taxes.filter((et) => et.options.length > 1);
  const employerSet = !!s.workRisk || choosableTaxes.some((e) => s.employerOptions[e.id]);
  const target = s.mode === 'gross' ? s.base : s.targetNet;
  const examples = cats ? (lang === 'en' && cats.examples_en) || cats.examples : {};
  const liCap = life && life.kind === 'life_insurance' ? life.base_cap + life.per_child * Math.min(s.children, life.max_children) : 0;
  const smig = rules.minimum_wage.smig_monthly;

  return (
    <aside className="controls" aria-label={t('Vos paramètres', 'Your details')} id="parametres">
      <div className="c-title">
        <h2>{t('Vos paramètres', 'Your details')}</h2>
        <button type="button" className="c-reset" onClick={() => set({ ...defaultState(), mode: s.mode, country: s.country })}>
          {t('Tout effacer', 'Clear all')}
        </button>
      </div>

      <div className="field">
        <div className="f-label">
          <span id={countryLabel}>{t('Pays', 'Country')}</span>
        </div>
        <CountryPicker labelId={countryLabel} value={s.country} onPick={(code) => go('home', undefined, code)} />
      </div>

      <Seg
        label={t('Type de calcul', 'Calculation type')}
        value={s.mode}
        onChange={(mode) => set({ mode, ...(mode === 'gross' && s.mode === 'net' ? { base: computedBase } : {}), ...(mode === 'net' && s.mode === 'gross' ? { targetNet: s.targetNet || 250000 } : {}) })}
        options={[
          { value: 'gross', label: t('Du brut au net', 'Gross to net') },
          { value: 'net', label: t('Du net au brut', 'Net to gross') },
        ]}
      />

      {s.mode === 'gross' ? (
        <Field label={t('Salaire de base mensuel', 'Monthly base salary')} aside={t('avant primes', 'before bonuses')}>
          {(id) => (
            <>
              <MoneyInput id={id} big value={s.base} onChange={(base) => set({ base })} />
              <Presets smig={smig} value={target} onPick={(base) => set({ base })} />
            </>
          )}
        </Field>
      ) : (
        <Field
          label={t('Net que vous voulez toucher', 'Target net pay')}
          aside={t('par mois', 'a month')}
          hint={
            <>
              {t('Salaire de base à demander :', 'Base salary to ask for:')} <strong>{fcfa(computedBase)}</strong>
              {t(', avec les primes et la situation ci-dessous.', ', given the bonuses and details below.')}
            </>
          }
        >
          {(id) => (
            <>
              <MoneyInput id={id} big value={s.targetNet} onChange={(targetNet) => set({ targetNet })} />
              <Presets smig={smig} value={target} onPick={(targetNet) => set({ targetNet })} />
            </>
          )}
        </Field>
      )}

      {perDependant && (
        <Field label={t('Personnes à charge', 'Dependants')} aside={t(`${Math.min(deps, maxDeps)} sur ${maxDeps} au plus`, `${Math.min(deps, maxDeps)} of ${maxDeps} max`)} hint={say(rules.texts.dependants_hint)}>
          {() => (
            <div className="family">
              <Counter label={t('Conjoint', 'Spouse')} value={s.spouses} max={4} disabledPlus={deps >= maxDeps} onChange={(spouses) => set({ spouses })} />
              <Counter label={t('Enfants', 'Children')} value={s.children} max={maxDeps} disabledPlus={deps >= maxDeps} onChange={(children) => set({ children })} />
              <Counter label={t('Autres', 'Other')} value={s.otherDependents} max={maxDeps} disabledPlus={deps >= maxDeps} onChange={(otherDependents) => set({ otherDependents })} />
            </div>
          )}
        </Field>
      )}

      {countsParts && (
        <Field label={t('Situation de famille', 'Family situation')} hint={say(rules.texts.dependants_hint)}>
          {() => (
            <>
              <Seg
                small
                label={t('Situation de famille', 'Family situation')}
                value={s.maritalStatus}
                onChange={(maritalStatus) => set({ maritalStatus })}
                options={[
                  { value: 'single', label: t('Célibataire', 'Single') },
                  { value: 'married', label: t('Marié', 'Married') },
                  { value: 'divorced', label: t('Divorcé', 'Divorced') },
                  { value: 'widowed', label: t('Veuf', 'Widowed') },
                ]}
              />
              <div className={spouseCounts && s.maritalStatus === 'married' ? 'family' : 'stepper-row'}>
                <Counter label={t('Enfants à charge', 'Dependent children')} value={s.children} max={20} onChange={(children) => set({ children })} />
                {spouseCounts && s.maritalStatus === 'married' && (
                  <Counter label={t('Conjoint sans revenus', 'Spouse with no income')} value={Math.min(s.spouses, 1)} max={1} onChange={(spouses) => set({ spouses })} />
                )}
              </div>
            </>
          )}
        </Field>
      )}

      {rules.statuses.length > 1 && (
        <Field label={t('Statut', 'Status')}>
          {() => <Seg small label={t('Statut', 'Status')} value={s.status} onChange={(status) => set({ status })} options={rules.statuses.map((st) => ({ value: st.id, label: pick(st.label, lang) }))} />}
        </Field>
      )}

      <div style={{ marginTop: 8 }} />

      <Section title={t('Primes et indemnités', 'Bonuses and allowances')} icon={<Icon.gift />} badge={has(cash) ? fcfa(sum(cash)) : undefined}>
        <ItemList list={cash} s={s} set={set} placeholder={t('Ajouter une prime', 'Add a bonus')} />
      </Section>

      <Section title={t('Avantages en nature', 'Benefits in kind')} icon={<Icon.home />} badge={has(kind) ? fcfa(sum(kind)) : undefined}>
        <p className="note">
          {t(
            "Fournis par l'employeur au lieu d'être payés. Ils sont imposés pour leur valeur réelle sans être versés en argent.",
            'Things your employer provides instead of paying you for them. They are taxed at their actual value even though no cash changes hands.',
          )}
        </p>
        <ItemList list={kind} s={s} set={set} placeholder={t('Ajouter un avantage', 'Add a benefit')} />
      </Section>

      {(cats || rules.seniority) && (
        <Section
          title={cats ? t('Catégorie et ancienneté', 'Category and seniority') : t('Ancienneté', 'Seniority')}
          icon={<Icon.badge />}
          badge={
            cats && s.category && cats.grid[s.category]
              ? `${s.category}${(cats.grid[s.category]?.length ?? 0) > 1 ? 'ABC'[s.echelon] : ''}${senRate ? ` · +${pct(senRate)}` : ''}`
              : senRate
                ? `+${pct(senRate)}`
                : undefined
          }
        >
          {cats && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 96px', gap: 8 }}>
                <Field label={say(cats.label)}>
                  {(id) => (
                    <select id={id} className="select" value={cats.grid[s.category] ? s.category : ''} onChange={(e) => set({ category: e.target.value, echelon: 0 })}>
                      <option value="">{t('Je ne sais pas', "I don't know")}</option>
                      {cats.groups.map((g) => (
                        <optgroup key={g.id} label={labelOf(g, lang)}>
                          {Object.keys(cats.grid)
                            .filter((c) => c.startsWith(g.id))
                            .map((c) => (
                              <option key={c} value={c}>
                                {c} · {examples[c]}
                              </option>
                            ))}
                        </optgroup>
                      ))}
                    </select>
                  )}
                </Field>
                <Field label={t('Échelon', 'Step')}>
                  {(id) => (
                    <select id={id} className="select" value={s.echelon} disabled={(cats.grid[s.category]?.length ?? 0) < 2} onChange={(e) => set({ echelon: Number(e.target.value) })}>
                      {(cats.grid[s.category] ?? [0]).map((_, i) => (
                        <option key={i} value={i}>
                          {'ABC'[i]}
                        </option>
                      ))}
                    </select>
                  )}
                </Field>
              </div>
              <p className="f-hint">
                {catMin ? (
                  <>
                    {t('Minimum de la catégorie :', 'Category minimum:')} <strong>{fcfa(catMin)}</strong> {t('par mois.', 'a month.')}
                  </>
                ) : (
                  say(cats.hint)
                )}
              </p>
            </>
          )}
          {rules.seniority && (
            <Field label={t("Années dans l'entreprise", 'Years with the company')} aside={senRate ? t(`prime de ${pct(senRate)}`, `${pct(senRate)} bonus`) : say(rules.seniority.hint)}>
              {() => (
                <div className="stepper-row">
                  <Counter label={t('Ancienneté (ans)', 'Seniority (years)')} value={s.seniorityYears} max={50} onChange={(seniorityYears) => set({ seniorityYears })} />
                </div>
              )}
            </Field>
          )}
          {rules.seniority?.status === 'to_verify' && <p className="f-hint">{t('Règle de la convention collective, encore à vérifier.', 'Collective agreement rule, still to be checked.')}</p>}
        </Section>
      )}

      {rules.overtime.rates.length > 0 && (
      <Section title={t('Heures supplémentaires', 'Overtime')} icon={<Icon.clock />} badge={otHours ? `${otHours} h` : undefined}>
        {rules.overtime.rates.map((ot) => (
          <div className="item-row two" key={ot.id}>
            <label htmlFor={`ot-${ot.id}`}>
              {labelOf(ot, lang)}
              <small>{t(`majorées de ${Math.round(ot.rate * 100)} %`, `paid ${Math.round(ot.rate * 100)}% extra`)}</small>
            </label>
            <MoneyInput id={`ot-${ot.id}`} unit="h" max={300} value={s.overtime[ot.id] || 0} onChange={(v) => set({ overtime: { ...s.overtime, [ot.id]: v } })} />
          </div>
        ))}
        <p className="f-hint">{say(rules.overtime.hint, { monthly_hours: num(rules.working_time.monthly_hours) })}</p>
      </Section>
      )}

      <Section title={t('Ce mois-ci', 'This month')} icon={<Icon.calendar />} badge={monthCount ? `${monthCount}` : undefined}>
        {levyMonths.length > 0 && (
          <Field label={t('Mois du bulletin', 'Payslip month')} hint={say(rules.texts.month_hint)}>
            {() => (
              <Seg
                small
                label={t('Mois du bulletin', 'Payslip month')}
                value={levyMonths.includes(s.month) ? s.month : 0}
                onChange={(month) => set({ month })}
                options={[{ value: 0, label: t('Autre mois', 'Another month') }, ...levyMonths.map((m) => ({ value: m, label: t(...MONTHS[m]) }))]}
              />
            )}
          </Field>
        )}
        <Field label={t('Treizième mois ou prime exceptionnelle', '13th month or one-off bonus')} hint={say(rules.texts.exceptional_hint)}>
          {(id) => <MoneyInput id={id} value={s.exceptional} onChange={(exceptional) => set({ exceptional })} />}
        </Field>
        {meal && (
          <Field label={t('Primes de panier', 'Meal allowances')} aside={say(rules.texts.meal_aside)} hint={say(rules.texts.meal_hint)}>
            {() => (
              <div className="stepper-row">
                <Counter label={t('Nombre de primes', 'Number of allowances')} value={s.meals} max={31} onChange={(meals) => set({ meals })} />
              </div>
            )}
          </Field>
        )}
        {mission && (
          <Field label={t('Jours de mission', 'Business travel days')} hint={say(rules.texts.mission_hint)}>
            {() => (
              <div className="family">
                {mission.one_meal != null && <Counter label={t('Un repas', 'One meal')} value={s.missions.oneMeal} max={31} onChange={(v) => set({ missions: { ...s.missions, oneMeal: v } })} />}
                {mission.two_meals != null && <Counter label={t('Deux repas', 'Two meals')} value={s.missions.twoMeals} max={31} onChange={(v) => set({ missions: { ...s.missions, twoMeals: v } })} />}
                {mission.two_meals_and_night != null && <Counter label={t('Avec nuit', 'Overnight')} value={s.missions.night} max={31} onChange={(v) => set({ missions: { ...s.missions, night: v } })} />}
              </div>
            )}
          </Field>
        )}
        {reimbursable && (
          <Field label={t('Frais réels remboursés', 'Expenses reimbursed')} hint={t('Sur justificatifs : ni imposés, ni cotisés.', 'With receipts: no tax, no contributions.')}>
            {(id) => (
              <MoneyInput
                id={id}
                value={s.items.frais_rembourses || 0}
                onChange={(v) => {
                  const items = { ...s.items };
                  if (v) items.frais_rembourses = v;
                  else delete items.frais_rembourses;
                  set({ items });
                }}
              />
            )}
          </Field>
        )}
        <Field label={t('Avances et autres retenues', 'Advances and other deductions')} hint={t('Avance sur salaire, prêt, mutuelle : retirées du net.', 'Salary advance, loan, top-up health insurance: taken off your net pay.')}>
          {(id) => <MoneyInput id={id} value={s.otherDeductions} onChange={(otherDeductions) => set({ otherDeductions })} />}
        </Field>
      </Section>

      {(voluntary || life || rules.work_risk || choosableTaxes.length > 0) && (
      <Section
        title={voluntary || life ? t('Épargne et côté employeur', 'Savings and employer settings') : t('Côté employeur', 'Employer settings')}
        icon={<Icon.shield />}
        badge={savings || employerSet ? '•' : undefined}
      >
        {voluntary && (
          <Field label={t('Épargne retraite volontaire', 'Voluntary pension savings')} aside={t('par mois', 'a month')} hint={say(rules.texts.voluntary_pension_hint)}>
            {(id) => <MoneyInput id={id} value={s.voluntaryPension} onChange={(voluntaryPension) => set({ voluntaryPension })} />}
          </Field>
        )}
        {life && (
          <Field label={t("Primes d'assurance vie", 'Life insurance premiums')} aside={t('par an', 'a year')} hint={say(rules.texts.life_insurance_hint, { cap: fcfa(liCap) })}>
            {(id) => <MoneyInput id={id} value={s.lifeInsurance} onChange={(lifeInsurance) => set({ lifeInsurance })} />}
          </Field>
        )}
        {rules.work_risk && (
          <Field label={say(rules.work_risk.label)} hint={say(rules.work_risk.hint)}>
            {() => (
              <Seg
                small
                label={say(rules.work_risk!.label)}
                value={Math.min(s.workRisk, rules.work_risk!.options.length - 1)}
                onChange={(workRisk) => set({ workRisk })}
                options={rules.work_risk!.options.map((o, i) => ({ value: i, label: pick(o.label, lang) }))}
              />
            )}
          </Field>
        )}
        {choosableTaxes.map((et) => {
          const idx = Math.min(s.employerOptions[et.id] ?? 0, et.options.length - 1);
          return (
            <Field key={et.id} label={labelOf(et, lang)} hint={pick(et.options[idx].hint, lang)}>
              {() => (
                <Seg
                  small
                  label={labelOf(et, lang)}
                  value={idx}
                  onChange={(v) => set({ employerOptions: { ...s.employerOptions, [et.id]: v } })}
                  options={et.options.map((o, i) => ({ value: i, label: pick(o.label, lang) }))}
                />
              )}
            </Field>
          );
        })}
      </Section>
      )}
    </aside>
  );
}

function Presets({ smig, value, onPick }: { smig: number; value: number; onPick: (n: number) => void }) {
  const { t } = useRoute();
  const presets = [smig, 100000, 250000, 500000, 1000000];
  const label = (n: number) => (n === smig ? t('SMIG', 'Min. wage') : n >= 1000000 ? `${n / 1000000} M` : `${n / 1000} k`);
  return (
    <div className="presets" role="group" aria-label={t('Montants courants', 'Common amounts')}>
      {presets.map((p) => (
        <button key={p} type="button" className="chip" aria-pressed={value === p} onClick={() => onPick(p)}>
          {label(p)}
        </button>
      ))}
    </div>
  );
}

function ItemList({ list, s, set, placeholder }: { list: Rules['pay_items']; s: AppState; set: Set; placeholder: string }) {
  const { t, lang } = useRoute();
  const [choice, setChoice] = useState('');
  const present = list.filter((i) => i.id in s.items);
  const missing = list.filter((i) => !(i.id in s.items));
  return (
    <>
      {present.map((i) => (
        <div className="item-row" key={i.id}>
          <label htmlFor={`it-${i.id}`}>
            {labelOf(i, lang)}
            {(lang === 'en' ? i.hint_en : i.hint) && <small>{lang === 'en' ? i.hint_en : i.hint}</small>}
          </label>
          <MoneyInput id={`it-${i.id}`} value={s.items[i.id] || 0} onChange={(v) => set({ items: { ...s.items, [i.id]: v } })} />
          <button
            type="button"
            className="x-btn"
            aria-label={`${t('Retirer', 'Remove')} ${labelOf(i, lang)}`}
            onClick={() => {
              const items = { ...s.items };
              delete items[i.id];
              set({ items });
            }}
          >
            <Icon.x />
          </button>
          {i.exempt_options && i.exempt_options.length > 1 && (
            <div className="item-option">
              <small>{pick(i.exempt_options_label, lang)}</small>
              <Seg
                small
                label={pick(i.exempt_options_label, lang)}
                value={Math.min(s.itemOptions[i.id] ?? 0, i.exempt_options.length - 1)}
                onChange={(v) => set({ itemOptions: { ...s.itemOptions, [i.id]: v } })}
                options={i.exempt_options.map((o, k) => ({ value: k, label: pick(o.label, lang) }))}
              />
            </div>
          )}
        </div>
      ))}
      {missing.length > 0 && (
        <select
          className="select add-select"
          aria-label={placeholder}
          value={choice}
          onChange={(e) => {
            const id = e.target.value;
            if (id) set({ items: { ...s.items, [id]: 0 } });
            setChoice('');
            requestAnimationFrame(() => document.getElementById(`it-${id}`)?.focus());
          }}
        >
          <option value="">+ {placeholder}</option>
          {missing.map((i) => (
            <option key={i.id} value={i.id}>
              {labelOf(i, lang)}
            </option>
          ))}
        </select>
      )}
    </>
  );
}
