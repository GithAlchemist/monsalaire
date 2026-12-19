import { Hundred, TaxStairs, Waterfall } from '../components/Charts';
import { Icon } from '../components/fields';
import library from '../../sources/sources.json';
import { fill, pick, seniorityRate, type Payslip, type Ref, type Rules, type Text } from '../engine';
import { refLabel, refUrl, useFmt } from '../format';
import { Link, useRoute } from '../i18n';
import type { AppState } from '../state';

export function Understand({ s, rules, slip, computedBase }: { s: AppState; rules: Rules; slip: Payslip; computedBase: number }) {
  const { t, lang } = useRoute();
  const { fcfa } = useFmt();
  const deps = slip.dependents;
  const say = (text?: Text) => pick(text, lang);
  const docs = (library as { country: string }[]).filter((d) => d.country === rules.country).length;

  return (
    <article className="doc-page">
      <header className="page-hero">
        <h1>
          {t('Comment votre salaire', 'How your pay')} <em>{t('est calculé', 'is calculated')}</em>
        </h1>
        <p className="lead">
          {t(
            "Le salaire brut n'est ni ce que vous touchez, ni ce que vous coûtez. Cette page suit chaque franc, de la poche de l'employeur jusqu'à votre compte, avec les chiffres de votre simulation.",
            "Gross pay is neither what you take home nor what you cost your employer. This page follows every franc from your employer’s pocket to your bank account, using the figures from your simulation.",
          )}
        </p>
        <div className="sim-chip">
          <span>
            {t('Votre simulation :', 'Your simulation:')} <b>{fcfa(s.mode === 'net' ? computedBase : s.base)}</b> {t('de base', 'base')}
            {deps ? ` · ${deps} ${t(deps > 1 ? 'personnes à charge' : 'personne à charge', deps > 1 ? 'dependants' : 'dependant')}` : ''} · {t('net', 'net')} <b>{fcfa(slip.netPay)}</b>
          </span>
          <Link to="home" className="sim-edit">
            {t('Modifier', 'Edit')} <Icon.arrow />
          </Link>
        </div>
      </header>

      <Section n="01" title={t('Le chemin de l’argent', 'Where the money goes')} lead={t("Chaque barre part de la précédente : ce que l'employeur dépense, puis ce que chacun prélève en route.", 'Each bar starts where the previous one ends: what the employer spends, then what gets taken out along the way.')}>
        <div className="u-split">
          <div className="u-card">
            <Waterfall slip={slip} taxName={[rules.income_tax.short, ...(rules.income_tax.wage_taxes ?? []).map((w) => w.short ?? w.id.toUpperCase())].join(', ')} />
            <div className="read-notes">
              <p>
                <b>{t('Charges patronales.', 'Employer contributions.')}</b> {say(rules.texts.understand_employer)}
              </p>
              <p>
                <b>{t('Vos cotisations.', 'Your contributions.')}</b> {say(rules.texts.understand_contributions)}
              </p>
              <p>
                <b>{t('Impôt.', 'Tax.')}</b> {say(rules.texts.understand_tax)}
              </p>
            </div>
          </div>
          <div className="u-card centred">
            <h3 className="u-h3">{t("Sur 100 F dépensés par l'employeur", 'For every 100 F the employer spends')}</h3>
            <Hundred slip={slip} />
          </div>
        </div>
      </Section>

      <Section n="02" title={t('Trois montants à ne pas confondre', 'Three figures not to confuse')}>
        <div className="trio">
          <Amount3
            tone="gross"
            name={t('Le brut', 'Gross')}
            value={slip.grossTotal}
            text={t(
              'Tout ce que l’employeur vous attribue pour le mois : salaire de base, primes, heures supplémentaires et avantages en nature. C’est le chiffre du contrat, et la base des cotisations.',
              'Everything your employer pays you for the month: base salary, bonuses, overtime and benefits in kind. It’s the figure in your contract, and the basis for contributions.',
            )}
          />
          <Amount3
            tone="net"
            name={t('Le net à payer', 'Net pay')}
            value={slip.netPay}
            text={t(
              'Ce qui arrive sur votre compte : le brut moins vos cotisations et l’impôt, moins les avantages déjà reçus en nature et les avances, plus les frais remboursés.',
              'What lands in your account: gross pay minus your contributions and tax, minus benefits already received in kind and any advances, plus reimbursed expenses.',
            )}
          />
          <Amount3
            tone="cost"
            name={t("Le coût pour l'employeur", 'Cost to the employer')}
            value={slip.employerCost}
            text={say(rules.texts.understand_cost)}
          />
        </div>
      </Section>

      <Section
        n="03"
        title={t('Les cotisations sociales', 'Social contributions')}
        lead={say(rules.texts.contributions_lead)}
      >
        <Contributions slip={slip} rules={rules} />
      </Section>

      <Section
        n="04"
        title={say(rules.texts.tax_title)}
        lead={say(rules.income_tax.lead)}
      >
        <div className="u-split tax">
          <ol className="steps big">
            {slip.taxSteps.map((st) => (
              <li key={st.label} className={st.kind}>
                <span>{st.label}</span>
                <span className="s-amt">
                  {st.kind === 'minus' ? '− ' : ''}
                  {fcfa(st.amount)}
                </span>
                {st.note && <span className="s-note">{st.note}</span>}
              </li>
            ))}
          </ol>
          <div className="u-card">
            <h3 className="u-h3">{t('Le barème, tranche par tranche', 'Bracket by bracket')}</h3>
            <TaxStairs slip={slip} />
            <Brackets slip={slip} monthly={rules.income_tax.period === 'monthly'} perPart={rules.income_tax.family.method === 'quotient'} />
          </div>
        </div>
      </Section>

      <Section n="05" title={t('Les règles qui s’appliquent', 'The rules that apply')} lead={t('Les repères à connaître, chacun avec son texte.', 'The key figures, each with its source.')}>
        <Facts rules={rules} />
      </Section>

      <Link to="sources" className="next-link wide">
        <span>
          <strong>{t('Les textes officiels', 'The official texts')}</strong>
          <span>{t(`${docs} textes archivés et transcrits page par page, et ce que le simulateur ne couvre pas encore.`, `${docs} texts archived and transcribed page by page, plus what the simulator doesn’t cover yet.`)}</span>
        </span>
        <Icon.arrow />
      </Link>
    </article>
  );
}

function Section({ n, title, lead, children }: { n: string; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <section className="u-section">
      <div className="u-head">
        <span className="u-n">{n}</span>
        <div>
          <h2>{title}</h2>
          {lead && <p>{lead}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

function Amount3({ name, value, text, tone }: { name: string; value: number; text: string; tone: string }) {
  const { fcfa } = useFmt();
  return (
    <div className={`trio-card ${tone}`}>
      <div className="t-name">{name}</div>
      <div className="t-value">{fcfa(value)}</div>
      <p>{text}</p>
    </div>
  );
}

function Contributions({ slip, rules }: { slip: Payslip; rules: Rules }) {
  const { t, lang } = useRoute();
  const { fcfa, pct } = useFmt();
  const rows = slip.lines.filter((l) => l.kind === 'contribution' || l.kind === 'employer_tax');
  return (
    <div className="table-wrap u-card flush">
      <table className="u-table">
        <thead>
          <tr>
            <th>{t('Cotisation', 'Contribution')}</th>
            <th className="u-purpose">{t('À quoi elle sert', 'What it pays for')}</th>
            <th className="r">{t('Vous', 'You')}</th>
            <th className="r">{t('Employeur', 'Employer')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((l) => {
            const url = refUrl(rules, l.ref, lang);
            return (
              <tr key={l.id}>
                <td>
                  <b>{l.label}</b>
                  {l.purpose && <span className="u-purpose-inline">{l.purpose}</span>}
                  {url && (
                    <a className="mini-cite" href={url} target="_blank" rel="noreferrer">
                      {refLabel(rules, lang, l.ref)}
                    </a>
                  )}
                </td>
                <td className="u-purpose">{l.purpose ?? ''}</td>
                <td className="r num">
                  {l.employee ? fcfa(l.employee) : ''}
                  {l.rate !== undefined && l.employee ? <small>{pct(l.rate)}</small> : null}
                </td>
                <td className="r num">
                  {l.employer ? fcfa(l.employer) : ''}
                  {l.employerRate !== undefined && l.employer ? <small>{pct(l.employerRate)}</small> : null}
                </td>
              </tr>
            );
          })}
          <tr className="sum">
            <td>{t('Total', 'Total')}</td>
            <td className="u-purpose" />
            <td className="r num">{fcfa(slip.employeeContributions)}</td>
            <td className="r num">{fcfa(slip.employerContributions + slip.employerTaxes)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function Brackets({ slip, monthly, perPart }: { slip: Payslip; monthly: boolean; perPart: boolean }) {
  const { t, lang } = useRoute();
  const parts = slip.parts.toLocaleString(lang === 'en' ? 'en-GB' : 'fr-FR');
  const perPartTax = slip.taxBrackets.reduce((sum, b) => sum + b.tax, 0);
  const { money, pct, fcfa } = useFmt();
  return (
    <div className="table-wrap">
    <table className="u-table compact">
      <thead>
        <tr>
          <th>
            {monthly ? t('Tranche mensuelle', 'Monthly band') : t('Tranche annuelle', 'Annual bracket')}
            {perPart ? t(', pour une part', ', per part') : ''}
          </th>
          <th className="r">{t('Taux', 'Rate')}</th>
          <th className="r">{t('Votre part', 'Your income in it')}</th>
          <th className="r">{t('Impôt', 'Tax')}</th>
        </tr>
      </thead>
      <tbody>
        {slip.taxBrackets.map((b) => (
          <tr key={b.from} className={b.taxed ? '' : 'off'}>
            <td className="num">{b.to === null ? `${t('plus de', 'over')} ${money(b.from)}` : `${money(b.from)} ${t('à', 'to')} ${money(b.to)}`}</td>
            <td className="r num">{pct(b.rate, 0)}</td>
            <td className="r num">{b.taxed ? money(b.taxed) : ''}</td>
            <td className="r num">{b.tax ? money(b.tax) : ''}</td>
          </tr>
        ))}
        {perPart && (
          <tr>
            <td colSpan={3}>{t(`Impôt d’une part, × ${parts} parts`, `Tax on one part, × ${parts} parts`)}</td>
            <td className="r num">{money(Math.round(perPartTax * slip.parts))}</td>
          </tr>
        )}
        <tr className="sum">
          <td colSpan={3}>{t('Impôt du mois', 'Tax for the month')}</td>
          <td className="r num">{fcfa(slip.incomeTax)}</td>
        </tr>
      </tbody>
    </table>
    </div>
  );
}

function Facts({ rules }: { rules: Rules }) {
  const { t, lang } = useRoute();
  const { fcfa, pct, num } = useFmt();
  const mw = rules.minimum_wage;
  const ot = rules.overtime.rates;
  const sen = rules.seniority;
  const loc = lang === 'en' ? 'en-GB' : 'fr-FR';
  const facts: { k: string; l: string; ref: Ref }[] = [
    {
      k: fcfa(mw.smig_monthly),
      l: mw.smig_hourly
        ? t(`SMIG par mois, soit ${mw.smig_hourly.toLocaleString(loc)} F de l’heure`, `minimum wage a month, ${mw.smig_hourly.toLocaleString(loc)} F an hour`)
        : t('SMIG par mois', 'minimum wage a month'),
      ref: mw.ref,
    },
    { k: `${rules.working_time.weekly_hours} h`, l: t(`par semaine ; le taux horaire divise le salaire par ${num(rules.working_time.monthly_hours)} h`, `a week; the hourly rate is the monthly salary divided by ${num(rules.working_time.monthly_hours)} h`), ref: rules.working_time.ref_hours },
  ];
  // Overtime rates, when the rules carry any (Gabon leaves them to collective agreements).
  if (ot.length) facts.push({ k: ot.slice(0, 2).map((r) => t(`+${Math.round(r.rate * 100)} %`, `+${Math.round(r.rate * 100)}%`)).join(' · '), l: pick(rules.texts.fact_overtime, lang), ref: rules.overtime.ref });
  if (sen) facts.push({ k: `${pct(sen.steps[0]?.rate ?? 0, 0)} → ${pct(sen.cap, 0)}`, l: fill(pick(rules.texts.fact_seniority, lang), { ten: pct(seniorityRate(10, rules), 0) }), ref: sen.ref });
  for (const f of rules.facts ?? []) facts.push({ k: pick(f.k, lang), l: pick(f.l, lang), ref: f.ref });
  return (
    <div className="facts">
      {facts.map((f) => {
        const url = refUrl(rules, f.ref, lang);
        return (
          <div key={f.k} className="fact">
            <div className="f-k">{f.k}</div>
            <p>{f.l}</p>
            {url && (
              <a className="mini-cite" href={url} target="_blank" rel="noreferrer">
                <Icon.book /> {refLabel(rules, lang, f.ref)}
              </a>
            )}
          </div>
        );
      })}
    </div>
  );
}
