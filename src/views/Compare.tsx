import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { Field, Icon, MoneyInput, Seg } from "../components/fields";
import { Flag } from "../components/Flag";
import { Amount } from "../components/Payslip";
import {
  compareCountries,
  decodeCompare,
  defaultCompare,
  encodeCompare,
  simHash,
  type CompareState,
  type CountryResult,
  type DetailLine,
  type Family,
} from "../compare";
import { countryOf, LIVE } from "../countries";
import { useFmt } from "../format";
import { Link, pathOf, useRoute } from "../i18n";
import type { Mode } from "../state";

const today = new Date().toISOString().slice(0, 10);
const PRESETS = [150000, 250000, 500000, 1000000, 2000000];
const MAX_CHILDREN = 6;

/**
 * Home page: one salary, every live country side by side. The figures come from each country's own engine and rules
 * file; the page states no verdict, the order of the columns does (most of gross kept first). On a computer every
 * country fits in one view; the lines behind each total open on demand.
 */
export function Compare() {
  const { t, lang } = useRoute();
  const { pct } = useFmt();
  const [c, setC] = useState<CompareState>(defaultCompare);
  const [ready, setReady] = useState(false);
  const set = (patch: Partial<CompareState>) =>
    setC((prev) => ({ ...prev, ...patch }));

  // The static HTML shows the defaults; a shared link (#salaire=...) is read before the first paint.
  useLayoutEffect(() => {
    if (window.location.hash.length > 1)
      setC(decodeCompare(window.location.hash));
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready)
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}#${encodeCompare(c)}`,
      );
  }, [c, ready]);

  const rows = useMemo(() => compareCountries(c, today, lang), [c, lang]);
  const net = c.mode === "net";
  const anyToVerify = rows.some((r) => r.toVerify);
  const spread =
    rows.length > 1 ? rows[0].kept - rows[rows.length - 1].kept : 0;

  const [moreOpen, setMoreOpen] = useState(false);
  const [open, setOpen] = useState<Record<Detail, boolean>>({
    contributions: false,
    taxes: false,
    employer: false,
  });
  const toggle = (d: Detail) => setOpen((o) => ({ ...o, [d]: !o[d] }));
  const anyWarning = rows.some((r) => r.warnings.length > 0);
  const best = rows[0]?.gross > 0 ? rows[0].code : "";
  const cls = (r: CountryResult) => (r.code === best ? "first" : undefined);

  return (
    <>
      <section className="hero compact cmp-hero">
        <h1>
          {t("Combien gardez-vous", "How much of your salary")}{" "}
          <em>{t("de votre salaire ?", "do you keep?")}</em>
        </h1>
        <p className="hero-sub">
          {t(
            `Un même salaire, ${LIVE.length} pays : le net, la part du brut que vous gardez, les cotisations et l’impôt, calculés avec les textes officiels de chaque pays.`,
            `One salary, ${LIVE.length} countries: net pay, the share of gross you keep, contributions and income tax, worked out from each country’s official texts.`,
          )}
        </p>
      </section>

      <div className="cmp" id="comparer">
        <section
          className="controls cmp-controls"
          aria-label={t("Votre salaire", "Your salary")}
        >
          <Field
            label={
              net
                ? t("Net mensuel souhaité", "Monthly net you want")
                : t("Salaire brut mensuel", "Monthly gross salary")
            }
          >
            {(id) => (
              <div className="cmp-amount">
                <MoneyInput
                  id={id}
                  big
                  value={c.amount}
                  onChange={(amount) => set({ amount })}
                />
                <div
                  className="cmp-presets"
                  role="group"
                  aria-label={t("Montants courants", "Common amounts")}
                >
                  {PRESETS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      aria-pressed={c.amount === p}
                      onClick={() => set({ amount: p })}
                    >
                      {p >= 1000000 ? `${p / 1000000} M` : `${p / 1000} k`}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </Field>
          <button
            type="button"
            className="cmp-more-toggle"
            aria-expanded={moreOpen}
            aria-controls="cmp-more"
            onClick={() => setMoreOpen((o) => !o)}
          >
            <span>
              {[
                net
                  ? t("Net vers brut", "Net to gross")
                  : t("Brut vers net", "Gross to net"),
                c.family === "married"
                  ? t("Marié(e)", "Married")
                  : t("Célibataire", "Single"),
                c.children === 1
                  ? t("1 enfant", "1 child")
                  : t(`${c.children} enfants`, `${c.children} children`),
              ].join(" · ")}
            </span>
            <Icon.chevron />
          </button>
          <div className={`cmp-more${moreOpen ? " open" : ""}`} id="cmp-more">
            <div className="field">
              <div className="f-label">
                <span>{t("Sens du calcul", "Direction")}</span>
              </div>
              <Seg<Mode>
                small
                label={t("Sens du calcul", "Direction")}
                value={c.mode}
                onChange={(mode) => set({ mode })}
                options={[
                  { value: "gross", label: t("Brut vers net", "Gross to net") },
                  { value: "net", label: t("Net vers brut", "Net to gross") },
                ]}
              />
            </div>
            <div className="field">
              <div className="f-label">
                <span>{t("Situation de famille", "Family situation")}</span>
              </div>
              <Seg<Family>
                small
                label={t("Situation de famille", "Family situation")}
                value={c.family}
                onChange={(family) => set({ family })}
                options={[
                  { value: "single", label: t("Célibataire", "Single") },
                  { value: "married", label: t("Marié(e)", "Married") },
                ]}
              />
            </div>
            <div className="field">
              <div className="f-label">
                <span>{t("Enfants à charge", "Dependent children")}</span>
              </div>
              <div
                className="cmp-stepper"
                role="group"
                aria-label={t("Enfants à charge", "Dependent children")}
              >
                <button
                  type="button"
                  aria-label={t("Un enfant de moins", "One child fewer")}
                  disabled={c.children <= 0}
                  onClick={() => set({ children: Math.max(0, c.children - 1) })}
                >
                  −
                </button>
                <output aria-live="polite">{c.children}</output>
                <button
                  type="button"
                  aria-label={t("Un enfant de plus", "One child more")}
                  disabled={c.children >= MAX_CHILDREN}
                  onClick={() =>
                    set({ children: Math.min(MAX_CHILDREN, c.children + 1) })
                  }
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </section>

        <div className="cmp-scroll" aria-live="polite">
          <table
            className="cmp-table"
            style={{ ["--cols" as string]: rows.length }}
          >
            <caption className="sr-only">
              {net
                ? t(
                    "Brut nécessaire pour toucher ce net, pays par pays",
                    "Gross needed to take home this net, country by country",
                  )
                : t(
                    "Ce qu’il reste de ce brut, pays par pays",
                    "What is left of this gross, country by country",
                  )}
            </caption>
            <thead>
              <tr>
                <td className="cmp-corner">
                  {spread > 0.0005 && c.amount > 0 && (
                    <>
                      {t("Écart du 1er au dernier", "Gap, first to last")}
                      <strong>
                        {t(
                          `${pct(spread, 1)} du brut`,
                          `${pct(spread, 1)} of gross`,
                        )}
                      </strong>
                    </>
                  )}
                </td>
                {rows.map((r, i) => (
                  <th key={r.code} scope="col" className={cls(r)}>
                    <span className="cmp-country">
                      <span className="cmp-rank" aria-hidden="true">
                        {i + 1}
                      </span>
                      <Flag code={r.code} />
                      <span className="cmp-name">
                        {countryOf(r.code).name[lang]}
                      </span>
                    </span>
                    {r.toVerify && (
                      <span className="pill verify">
                        {t("à vérifier", "to verify")}
                      </span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="cmp-kept-row">
                <th scope="row">
                  {t("Part du brut gardée", "Share of gross kept")}
                </th>
                {rows.map((r) => (
                  <td key={r.code} className={cls(r)}>
                    <strong className="cmp-kept">{pct(r.kept, 1)}</strong>
                    <Bar r={r} />
                  </td>
                ))}
              </tr>
              <tr className="cmp-main-row">
                <th scope="row">
                  {net
                    ? t("Brut nécessaire", "Gross needed")
                    : t("Net à payer", "Net pay")}
                </th>
                {rows.map((r) => (
                  <td key={r.code} className={cls(r)}>
                    <Money v={net ? r.gross : r.net} />
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">
                  {net
                    ? t("Net à payer", "Net pay")
                    : t("Salaire brut", "Gross salary")}
                </th>
                {rows.map((r) => (
                  <td key={r.code} className={cls(r)}>
                    <Money v={net ? r.net : r.gross} />
                  </td>
                ))}
              </tr>
              <Expandable
                id="contributions"
                open={open.contributions}
                onToggle={() => toggle("contributions")}
                label={t("Cotisations", "Contributions")}
                swatch="b-contrib"
                rows={rows}
                cls={cls}
                total={(r) => r.contributions}
                lines={(r) => r.contributionLines}
                share
              />
              <Expandable
                id="taxes"
                open={open.taxes}
                onToggle={() => toggle("taxes")}
                label={t("Impôts", "Tax")}
                swatch="b-tax"
                rows={rows}
                cls={cls}
                total={(r) => r.taxes}
                lines={(r) => r.taxLines}
                share
              />
              <Expandable
                id="employer"
                open={open.employer}
                onToggle={() => toggle("employer")}
                label={t("Coût employeur", "Employer cost")}
                rows={rows}
                cls={cls}
                total={(r) => r.employerCost}
                lines={(r) => r.employerLines}
                linesTitle={t("Charges patronales", "Employer charges")}
              />
              {anyWarning && (
                <tr className="cmp-warn-row">
                  <th scope="row">{t("Attention", "Note")}</th>
                  {rows.map((r) => (
                    <td key={r.code} className={cls(r)}>
                      {r.warnings.length > 0 && (
                        <p className="cmp-warn">
                          <Icon.alert /> <span>{r.warnings[0]}</span>
                        </p>
                      )}
                    </td>
                  ))}
                </tr>
              )}
              <tr className="cmp-go-row">
                <th scope="row">
                  <span className="sr-only">
                    {t("Fiche de paie", "Payslip")}
                  </span>
                </th>
                {rows.map((r) => (
                  <td key={r.code} className={cls(r)}>
                    <a
                      className="cmp-go"
                      href={`${pathOf(lang, "home", r.code)}#${simHash(r)}`}
                    >
                      {t("Fiche de paie", "Payslip")}
                      <span className="sr-only">
                        {" "}
                        {countryOf(r.code).name[lang]}
                      </span>{" "}
                      <Icon.arrow />
                    </a>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        <div className="cmp-after">
          <ul className="cmp-notes">
            <li>
              {t(
                "Les francs CFA d’Afrique de l’Ouest (Togo, Bénin, Sénégal, Côte d’Ivoire) et d’Afrique centrale (Gabon) ont la même valeur : les montants se comparent directement.",
                "The West African CFA franc (Togo, Benin, Senegal, Côte d’Ivoire) and the Central African one (Gabon) are worth the same: the amounts compare directly.",
              )}
            </li>
            {anyToVerify && (
              <li>
                {t(
                  "« À vérifier » : un taux de ce pays n’a pas encore été confirmé par un texte officiel. Le détail est sur sa fiche de paie et dans ses textes.",
                  "“To verify”: a rate in this country has not yet been confirmed by an official text. The detail is on its payslip and in its sources.",
                )}
              </li>
            )}
            <li>
              {t(
                "Salarié, sans prime ni heure supplémentaire ; marié(e) : conjoint sans revenu. Calcul indicatif, sans le coût de la vie : la fiche de paie détaillée tient compte des primes, conventions et arrondis de chaque pays.",
                "An employee with no bonus or overtime; married: spouse without income. An indicative calculation that leaves out the cost of living: the detailed payslip takes each country’s bonuses, agreements and rounding into account.",
              )}
            </li>
          </ul>
          <Link to="home" className="next-link">
            <span>
              <strong>
                {t(
                  "Simuler une fiche de paie complète",
                  "Work out a full payslip",
                )}
              </strong>
              <span>
                {t(
                  "Primes, heures supplémentaires, ancienneté, coût employeur, ligne par ligne avec ses articles de loi.",
                  "Bonuses, overtime, seniority and employer cost, line by line with the law behind each one.",
                )}
              </span>
            </span>
            <Icon.arrow />
          </Link>
        </div>
      </div>
    </>
  );
}

type Detail = "contributions" | "taxes" | "employer";

function Money({ v }: { v: number }) {
  return (
    <span className="cmp-money">
      <Amount value={v} />
      <small>F</small>
    </span>
  );
}

function Bar({ r }: { r: CountryResult }) {
  const { t } = useRoute();
  const { pct } = useFmt();
  const share = (n: number) =>
    r.gross > 0 ? Math.max(0, Math.min(1, n / r.gross)) : 0;
  return (
    <div
      className="cmp-bar"
      role="img"
      aria-label={t(
        `Net ${pct(share(r.gross - r.contributions - r.taxes), 1)}, cotisations ${pct(share(r.contributions), 1)}, impôts ${pct(share(r.taxes), 1)} du brut`,
        `Net ${pct(share(r.gross - r.contributions - r.taxes), 1)}, contributions ${pct(share(r.contributions), 1)}, tax ${pct(share(r.taxes), 1)} of gross`,
      )}
    >
      <i
        className="b-net"
        style={{
          width: `${share(r.gross - r.contributions - r.taxes) * 100}%`,
        }}
      />
      <i
        className="b-contrib"
        style={{ width: `${share(r.contributions) * 100}%` }}
      />
      <i className="b-tax" style={{ width: `${share(r.taxes) * 100}%` }} />
    </div>
  );
}

/** A total row that opens, under it, the lines it is made of in every country at once. */
function Expandable({
  id,
  open,
  onToggle,
  label,
  swatch,
  rows,
  cls,
  total,
  lines,
  share,
  linesTitle,
}: {
  id: Detail;
  open: boolean;
  onToggle: () => void;
  label: string;
  swatch?: string;
  rows: CountryResult[];
  cls: (r: CountryResult) => string | undefined;
  total: (r: CountryResult) => number;
  lines: (r: CountryResult) => DetailLine[];
  share?: boolean;
  linesTitle?: string;
}) {
  const { t } = useRoute();
  const { fcfa, pct } = useFmt();
  const detailId = `cmp-detail-${id}`;
  return (
    <>
      <tr className={`cmp-exp${open ? " open" : ""}`}>
        <th scope="row">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={detailId}
            onClick={onToggle}
          >
            <Icon.chevron />
            {swatch && (
              <i className={`cmp-swatch ${swatch}`} aria-hidden="true" />
            )}
            <span>{label}</span>
          </button>
        </th>
        {rows.map((r) => (
          <td key={r.code} className={cls(r)}>
            <Money v={total(r)} />
            {share && r.gross > 0 && (
              <span className="cmp-share">{pct(total(r) / r.gross, 1)}</span>
            )}
          </td>
        ))}
      </tr>
      <tr className="cmp-detail" id={detailId} hidden={!open}>
        <th scope="row">{linesTitle ?? t("Dont", "Made up of")}</th>
        {rows.map((r) => (
          <td key={r.code} className={cls(r)}>
            {lines(r).length === 0 ? (
              <span className="cmp-none">{t("Rien", "Nothing")}</span>
            ) : (
              <ul>
                {lines(r).map((l, i) => (
                  <li key={i}>
                    <span>
                      {l.label}
                      {l.status === "to_verify" && (
                        <span className="pill verify">
                          {t("à vérifier", "to verify")}
                        </span>
                      )}
                    </span>
                    <span className="cmp-line-amount">{fcfa(l.amount)}</span>
                  </li>
                ))}
              </ul>
            )}
          </td>
        ))}
      </tr>
    </>
  );
}
