import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { Counter, Field, Icon, MoneyInput, Seg } from '../components/fields';
import { Amount } from '../components/Payslip';
import { compareCountries, decodeCompare, defaultCompare, encodeCompare, simHash, type CompareState, type CountryResult, type Family } from '../compare';
import { countryOf, LIVE } from '../countries';
import { useFmt } from '../format';
import { Link, pathOf, useRoute } from '../i18n';
import type { Mode } from '../state';

const today = new Date().toISOString().slice(0, 10);
const PRESETS = [150000, 250000, 500000, 1000000, 2000000];

/**
 * Home page: one salary, every live country side by side. The figures come from each country's own engine and rules
 * file; the page states no verdict, the order of the cards does (most of gross kept first).
 */
export function Compare() {
  const { t, lang } = useRoute();
  const { pct } = useFmt();
  const [c, setC] = useState<CompareState>(defaultCompare);
  const [ready, setReady] = useState(false);
  const set = (patch: Partial<CompareState>) => setC((prev) => ({ ...prev, ...patch }));

  // The static HTML shows the defaults; a shared link (#salaire=...) is read before the first paint.
  useLayoutEffect(() => {
    if (window.location.hash.length > 1) setC(decodeCompare(window.location.hash));
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) window.history.replaceState(null, '', `${window.location.pathname}#${encodeCompare(c)}`);
  }, [c, ready]);

  const rows = useMemo(() => compareCountries(c, today, lang), [c, lang]);
  const net = c.mode === 'net';
  const anyToVerify = rows.some((r) => r.toVerify);
  const spread = rows.length > 1 ? rows[0].kept - rows[rows.length - 1].kept : 0;

  return (
    <>
      <section className="hero compact cmp-hero">
        <h1>
          {t('Combien gardez-vous', 'How much of your salary')} <em>{t('de votre salaire ?', 'do you keep?')}</em>
        </h1>
        <p className="hero-sub">
          {t(
            `Un même salaire, ${LIVE.length} pays : le net, la part du brut que vous gardez, les cotisations et l’impôt, calculés avec les textes officiels de chaque pays.`,
            `One salary, ${LIVE.length} countries: net pay, the share of gross you keep, contributions and income tax, worked out from each country’s official texts.`,
          )}
        </p>
      </section>

      <div className="desk cmp" id="comparer">
        <aside className="controls cmp-controls" aria-label={t('Votre salaire', 'Your salary')}>
          <Seg<Mode>
            label={t('Sens du calcul', 'Direction')}
            value={c.mode}
            onChange={(mode) => set({ mode })}
            options={[
              { value: 'gross', label: t('Du brut au net', 'Gross to net') },
              { value: 'net', label: t('Du net au brut', 'Net to gross') },
            ]}
          />
          <Field label={net ? t('Net que vous voulez toucher', 'Net pay you want') : t('Salaire brut mensuel', 'Monthly gross salary')} aside={t('par mois', 'a month')}>
            {(id) => (
              <>
                <MoneyInput id={id} big value={c.amount} onChange={(amount) => set({ amount })} />
                <div className="presets" role="group" aria-label={t('Montants courants', 'Common amounts')}>
                  {PRESETS.map((p) => (
                    <button key={p} type="button" className="chip" aria-pressed={c.amount === p} onClick={() => set({ amount: p })}>
                      {p >= 1000000 ? `${p / 1000000} M` : `${p / 1000} k`}
                    </button>
                  ))}
                </div>
              </>
            )}
          </Field>
          <div className="field">
            <div className="f-label">
              <span>{t('Situation de famille', 'Family situation')}</span>
            </div>
                <Seg<Family>
                  small
                  label={t('Situation de famille', 'Family situation')}
                  value={c.family}
                  onChange={(family) => set({ family })}
                  options={[
                    { value: 'single', label: t('Célibataire', 'Single') },
                    { value: 'married', label: t('Marié(e)', 'Married') },
                  ]}
                />
                <div className="cmp-kids">
                  <Counter label={t('Enfants à charge', 'Dependent children')} value={c.children} max={6} onChange={(children) => set({ children })} />
                </div>
            <div className="f-hint">
              {t('Salarié, sans prime ni heure supplémentaire. Marié(e) : conjoint sans revenu.', 'An employee with no bonus or overtime. Married: spouse without income.')}
            </div>
          </div>
        </aside>

        <div className="cmp-results" aria-live="polite">
          <p className="cmp-lead">
            {net
              ? t('Le brut qu’il faut pour toucher ce net, du pays où l’on garde le plus du brut à celui où l’on en garde le moins.', 'The gross needed to take home this net, from the country where you keep the most of gross to the one where you keep the least.')
              : t('Ce qu’il reste de ce brut, du pays où l’on en garde le plus à celui où l’on en garde le moins.', 'What is left of this gross, from the country where you keep the most to the one where you keep the least.')}
            {spread > 0.0005 && c.amount > 0 && (
              <>
                {' '}
                {t(`Écart entre le premier et le dernier : ${pct(spread, 1)} du brut.`, `Gap between first and last: ${pct(spread, 1)} of gross.`)}
              </>
            )}
          </p>
          <ol className="cmp-list">
            {rows.map((r, i) => (
              <CountryCard key={r.code} r={r} rank={i + 1} net={net} />
            ))}
          </ol>
          <ul className="cmp-notes">
            <li>
              {t(
                'Les francs CFA d’Afrique de l’Ouest (Togo, Bénin, Sénégal, Côte d’Ivoire) et d’Afrique centrale (Gabon) ont la même valeur : les montants se comparent directement.',
                'The West African CFA franc (Togo, Benin, Senegal, Côte d’Ivoire) and the Central African one (Gabon) are worth the same: the amounts compare directly.',
              )}
            </li>
            {anyToVerify && (
              <li>
                {t(
                  '« À vérifier » : un taux de ce pays n’a pas encore été confirmé par un texte officiel. Le détail est sur sa fiche de paie et dans ses textes.',
                  '“To verify”: a rate in this country has not yet been confirmed by an official text. The detail is on its payslip and in its sources.',
                )}
              </li>
            )}
            <li>
              {t(
                'Calcul indicatif, sans le coût de la vie. Chaque pays a ses primes exonérées, ses conventions et ses arrondis : la fiche de paie détaillée en tient compte.',
                'An indicative calculation that leaves out the cost of living. Each country has its own exempt bonuses, agreements and rounding: the detailed payslip takes them into account.',
              )}
            </li>
          </ul>
          <Link to="home" className="next-link">
            <span>
              <strong>{t('Simuler une fiche de paie complète', 'Work out a full payslip')}</strong>
              <span>{t('Primes, heures supplémentaires, ancienneté, coût employeur, ligne par ligne avec ses articles de loi.', 'Bonuses, overtime, seniority and employer cost, line by line with the law behind each one.')}</span>
            </span>
            <Icon.arrow />
          </Link>
        </div>
      </div>
    </>
  );
}

function CountryCard({ r, rank, net }: { r: CountryResult; rank: number; net: boolean }) {
  const { t, lang } = useRoute();
  const { fcfa, pct } = useFmt();
  const country = countryOf(r.code);
  const name = country.name[lang];
  const share = (n: number) => (r.gross > 0 ? Math.max(0, Math.min(1, n / r.gross)) : 0);
  const href = `${pathOf(lang, 'home', r.code)}#${simHash(r)}`;
  return (
    <li className={`cmp-card${rank === 1 && r.gross > 0 ? ' first' : ''}`}>
      <div className="cmp-head">
        <span className="cmp-rank" aria-hidden="true">
          {rank}
        </span>
        <h2>{name}</h2>
        {r.toVerify && <span className="pill verify">{t('à vérifier', 'to verify')}</span>}
        <span className="cmp-kept">
          <strong>{pct(r.kept, 1)}</strong> {t('du brut gardé', 'of gross kept')}
        </span>
      </div>

      <div className="cmp-figures">
        <div>
          <div className="k-label">{net ? t('Brut nécessaire', 'Gross needed') : t('Net à payer', 'Net pay')}</div>
          <div className="k-value cmp-main">
            <Amount value={net ? r.gross : r.net} />
            <small>F</small>
          </div>
        </div>
        <div>
          <div className="k-label">{net ? t('Net à payer', 'Net pay') : t('Brut', 'Gross')}</div>
          <div className="k-value">
            <Amount value={net ? r.net : r.gross} />
            <small>F</small>
          </div>
        </div>
        <div>
          <div className="k-label">{t('Coût employeur', 'Employer cost')}</div>
          <div className="k-value">
            <Amount value={r.employerCost} />
            <small>F</small>
          </div>
        </div>
      </div>

      <div className="cmp-bar" role="img" aria-label={t(`Net ${pct(share(r.net), 1)}, cotisations ${pct(share(r.contributions), 1)}, impôts ${pct(share(r.taxes), 1)} du brut`, `Net ${pct(share(r.net), 1)}, contributions ${pct(share(r.contributions), 1)}, tax ${pct(share(r.taxes), 1)} of gross`)}>
        <i className="b-net" style={{ width: `${share(r.gross - r.contributions - r.taxes) * 100}%` }} />
        <i className="b-contrib" style={{ width: `${share(r.contributions) * 100}%` }} />
        <i className="b-tax" style={{ width: `${share(r.taxes) * 100}%` }} />
      </div>
      <div className="cmp-legend">
        <span>
          <i className="b-contrib" /> {t('Cotisations', 'Contributions')} {fcfa(r.contributions)}
        </span>
        <span>
          <i className="b-tax" /> {t('Impôts', 'Tax')} {fcfa(r.taxes)}
        </span>
      </div>

      {r.warnings.length > 0 && (
        <p className="cmp-warn">
          <Icon.alert /> <span>{r.warnings[0]}</span>
        </p>
      )}

      <a className="btn cmp-go" href={href}>
        {t('Voir la fiche de paie', 'See the payslip')} <Icon.arrow />
      </a>
    </li>
  );
}
