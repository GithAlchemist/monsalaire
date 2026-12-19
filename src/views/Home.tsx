import { useEffect, useState } from 'react';
import { Controls } from '../components/Controls';
import { Faq } from '../components/Faq';
import { Icon, SplitBar } from '../components/fields';
import { AccountOffer } from '../components/Account';
import { Amount, Payslip } from '../components/Payslip';
import { categoryMinimum, computePayslip, fill, pick, type Payslip as Slip, type Rules } from '../engine';
import { useFmt } from '../format';
import { useTweened } from '../hooks';
import { Link, useRoute } from '../i18n';
import { toInput, type AppState } from '../state';

export function Home({ s, set, rules, slip, computedBase, shareUrl }: { s: AppState; set: (p: Partial<AppState>) => void; rules: Rules; slip: Slip; computedBase: number; shareUrl: string }) {
  const { t, lang } = useRoute();
  const { fcfa, pct } = useFmt();
  const [period, setPeriod] = useState<'month' | 'year'>('month');
  const [dockHidden, setDockHidden] = useState(false);
  const k = period === 'year' ? 12 : 1;
  const netShown = useTweened(slip.netPay * k);
  const catMin = categoryMinimum(rules, s.category, s.echelon);
  const grid = rules.categories?.grid;
  const categoryText = grid && grid[s.category] ? `${s.category}${grid[s.category].length > 1 ? ` ${t('échelon', 'step')} ${'ABC'[s.echelon]}` : ''}` : '';
  const status = rules.statuses.find((st) => st.id === s.status) ?? rules.statuses[0];

  useEffect(() => {
    const on = () => {
      const box = document.querySelector('.netbox');
      if (!box) return;
      const r = box.getBoundingClientRect();
      const footer = document.querySelector('.site-footer')?.getBoundingClientRect();
      setDockHidden(r.top < window.innerHeight || (!!footer && footer.top < window.innerHeight));
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  return (
    <>
      <section className="hero compact">
        <h1>
          {t('Votre bulletin de paie,', 'Your payslip,')} <em>{t('calculé sous vos yeux.', 'worked out as you type.')}</em>
        </h1>
        <p className="hero-sub">
          {t(
            'Tapez un salaire : cotisations, impôt et net se recalculent à chaque chiffre, et chaque ligne renvoie à son article de loi.',
            'Enter a salary and watch contributions, tax and net pay update instantly. Every line links to the law behind it.',
          )}
        </p>
      </section>

      <div className="desk" id="simulateur">
        <Controls s={s} set={set} rules={rules} computedBase={computedBase} />

        <div className="stage" id="resultat">
          <div className="summary" aria-live="polite">
            <div className="net">
              <div className="k-label">
                {t('Net à payer', 'Net pay')}
                <span className="period-toggle" role="group" aria-label={t('Période', 'Period')}>
                  <button type="button" aria-pressed={period === 'month'} onClick={() => setPeriod('month')}>
                    {t('Mois', 'Month')}
                  </button>
                  <button type="button" aria-pressed={period === 'year'} onClick={() => setPeriod('year')}>
                    {t('Année', 'Year')}
                  </button>
                </span>
              </div>
              <div className="k-value">
                {fcfa(netShown).replace(/\sF$/, '')}
                <small>F</small>
              </div>
              <div className="k-sub">
                {slip.grossTotal > 0
                  ? t(`${pct(slip.netSalary / slip.grossTotal, 1)} du brut, ${period === 'year' ? 'sur douze mois' : 'ce mois-ci'}`, `${pct(slip.netSalary / slip.grossTotal, 1)} of gross, ${period === 'year' ? 'over twelve months': 'this month'}`)
                  : t('Saisissez un salaire', 'Enter a salary')}
              </div>
              {slip.grossTotal > 0 && (
                <SplitBar className="k-bar" gross={slip.grossTotal} contributions={slip.employeeContributions} taxes={slip.incomeTax + slip.otherTaxes} />
              )}
            </div>
            <div>
              <div className="k-label">{t('Brut', 'Gross')}</div>
              <div className="k-value">
                <Amount value={slip.grossTotal * k} />
              </div>
              <div className="k-sub">
                {s.mode === 'net' ? `${t('base', 'base')} ${fcfa(computedBase)}` : catMin ? `${t('minimum', 'minimum')} ${s.category}${t(' :', ':')} ${fcfa(catMin)}` : t('primes comprises', 'bonuses included')}
              </div>
            </div>
            <div>
              <div className="k-label">{t('Coût employeur', 'Employer cost')}</div>
              <div className="k-value">
                <Amount value={slip.employerCost * k} />
              </div>
              <div className="k-sub">
                {slip.employerTaxes > 0
                  ? t(
                      `dont ${fcfa(slip.employerContributions * k)} de cotisations et ${fcfa(slip.employerTaxes * k)} de taxe`,
                      `incl. ${fcfa(slip.employerContributions * k)} in contributions and ${fcfa(slip.employerTaxes * k)} in payroll tax`,
                    )
                  : t(`dont ${fcfa(slip.employerContributions * k)} de charges`, `incl. ${fcfa(slip.employerContributions * k)} in contributions`)}
              </div>
            </div>
          </div>

          <Disclaimer rules={rules} />

          {slip.warnings.map((w) => (
            <div className="warn" role="status" key={w}>
              <Icon.alert />
              <span>{w}</span>
            </div>
          ))}

          <Payslip
            slip={slip}
            rules={rules}
            statusLabel={pick(status.payslip, lang)}
            category={categoryText}
            shareUrl={shareUrl}
            month={rules.income_tax.levies.some((l) => l.month === s.month) ? s.month : 0}
          />

          <WhatIf s={s} set={set} rules={rules} slip={slip} />

          <Link to="understand" className="next-link">
            <span>
              <strong>{t('Comprendre ce calcul', 'How this is calculated')}</strong>
              <span>{t('Où va chaque franc, l’impôt pas à pas, les cotisations.', 'Where every franc goes, tax step by step, and contributions.')}</span>
            </span>
            <Icon.arrow />
          </Link>

          <AccountOffer />
        </div>
      </div>

      <Faq country={rules.country} />

      <a className={`dock${dockHidden ? ' hidden' : ''}`} href="#resultat" aria-label={t('Voir le bulletin', 'See the payslip')}>
        <span>
          <span className="d-l">{t('Net à payer', 'Net pay')}</span>
          <br />
          <span className="d-v">{fcfa(slip.netPay)}</span>
        </span>
        <span className="d-go">{t('Voir le bulletin ↓', 'See the payslip ↓')}</span>
      </a>
    </>
  );
}

/** One line by default; opens on what to know before trusting the figure. */
function Disclaimer({ rules }: { rules: Rules }) {
  const { t, lang } = useRoute();
  const { date } = useFmt();
  return (
    <details className="disclaimer">
      <summary>
        <Icon.info />
        <span>{t('À savoir avant de vous fier à ce calcul', 'Before you rely on this figure')}</span>
        <span className="chev" aria-hidden="true">
          <Icon.chevron />
        </span>
      </summary>
      <div className="d-body">
        <ul>
          <li>
            {fill(pick(rules.texts.disclaimer_scope, lang))} {date(rules.verified_on)}.
          </li>
          <li>
            {t(
              'Votre bulletin réel peut différer de quelques francs : chaque employeur arrondit, régularise l’impôt dans l’année et applique parfois une convention de branche plus favorable.',
              'Your actual payslip may differ by a few francs: employers round differently, adjust tax during the year and sometimes apply a more generous industry agreement.',
            )}
          </li>
          <li>{pick(rules.texts.disclaimer_limits, lang)}</li>
          <li>
            {t('Ce calcul ne remplace ni le bulletin de votre employeur, ni l’avis d’un professionnel.', 'This calculation is no substitute for your employer’s payslip or professional advice.')}{' '}
            <Link to="sources">{t('Voir les textes et les limites', 'See the sources and limitations')}</Link>.
          </li>
        </ul>
      </div>
    </details>
  );
}

/**
 * "Et si…": a few changes worked out with the same engine and rules, each showing what it does to net pay this month.
 * A tap applies it. Only in the gross-to-net direction (in the other one the base is worked out, not typed), and only
 * the changes that move the net.
 */
function WhatIf({ s, set, rules, slip }: { s: AppState; set: (p: Partial<AppState>) => void; rules: Rules; slip: Slip }) {
  const { t, lang } = useRoute();
  const { fcfa } = useFmt();
  if (s.mode !== 'gross' || s.base <= 0) return null;
  const netWith = (patch: Partial<AppState>) => computePayslip(toInput({ ...s, ...patch }), rules, lang).netPay;
  const raise = Math.round((s.base * 1.1) / 1000) * 1000;
  const options: { key: string; label: string; patch: Partial<AppState> }[] = [
    { key: 'raise', label: t(`Une hausse de 10 % : base de ${fcfa(raise)}`, `A 10% rise: base of ${fcfa(raise)}`), patch: { base: raise } },
  ];
  if (s.spouses === 0)
    options.push({ key: 'spouse', label: t('Marié(e), conjoint sans revenu', 'Married, spouse with no income'), patch: { maritalStatus: 'married', spouses: 1 } });
  if (s.children < 6) options.push({ key: 'child', label: t('Un enfant à charge de plus', 'One more dependent child'), patch: { children: s.children + 1 } });
  const rows = options.map((o) => ({ ...o, gain: netWith(o.patch) - slip.netPay })).filter((o) => Math.round(o.gain) >= 1);
  if (rows.length === 0) return null;
  return (
    <section className="whatif" aria-labelledby="whatif-title">
      <h2 id="whatif-title">{t('Et si…', 'What if…')}</h2>
      <div className="whatif-list">
        {rows.map((o) => (
          <button key={o.key} type="button" onClick={() => set(o.patch)}>
            <span>{o.label}</span>
            <strong>
              +{fcfa(o.gain)} <small>{t('net par mois', 'net a month')}</small>
            </strong>
          </button>
        ))}
      </div>
    </section>
  );
}
