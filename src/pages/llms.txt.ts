import { allPosts } from '../blog/data';
import { articlePath, isoDate, rssPath } from '../blog/lib';
import { themeName } from '../blog/themes';
import { COUNTRIES, LIVE } from '../countries';
import { rulesFor, type Ref, type Rules } from '../engine';
import { articleLabel } from '../format';
import { pathOf } from '../i18n';
import { docPath } from '../library';
import { SITE } from '../seo';

/**
 * llms.txt: a plain summary of the site for AI assistants, with the current key figures generated from the rules
 * file (never typed by hand here), each followed by the official text, article and page it comes from.
 */
/** Key figures of one country, generated from its rules file, each followed by its official text, article and page. */
function keyFigures(r: Rules): string {
  const pct = (x: number) => `${+(x * 100).toFixed(2)}%`;
  const f = (n: number) => `${n.toLocaleString('en-GB')} FCFA`;
  const cite = (ref?: Ref) => {
    if (!ref) return '';
    const src = r.sources[ref.source];
    return src ? ` (source: ${src.title_en ?? src.title}, ${articleLabel(ref.article, 'en')}${ref.page ? `, p. ${ref.page}` : ''}: ${SITE}${docPath('en', ref.source)}${ref.page ? `#page-${ref.page}` : ''})` : '';
  };
  const it = r.income_tax;
  const period = it.period === 'annual' ? 'yearly' : 'monthly';
  let low = 0;
  const brackets = it.brackets
    .map((b) => {
      const line = b.up_to === null ? `  - above ${f(low)}: ${pct(b.rate)}` : `  - ${f(low)} to ${f(b.up_to)}: ${pct(b.rate)}`;
      low = b.up_to ?? low;
      return line;
    })
    .join('\n');
  const lines: string[] = [];
  const zone = r.currency === 'XAF' ? 'Central African CFA franc (XAF, BEAC)' : r.currency === 'XOF' ? 'West African CFA franc (XOF, BCEAO)' : r.currency;
  lines.push(`- Currency: ${zone}; amounts below are in that franc.`);
  lines.push(`- Minimum wage (SMIG): ${f(r.minimum_wage.smig_monthly)} a month${r.minimum_wage.smig_hourly ? `, ${r.minimum_wage.smig_hourly} FCFA an hour` : ''}${cite(r.minimum_wage.ref)}.`);
  lines.push(`- Legal working week: ${r.working_time.weekly_hours} hours${cite(r.working_time.ref_hours)}.`);
  for (const sc of r.contributions) {
    const flat = (l: (typeof sc.lines)[number], v: number | undefined) => (v ? `${l.label_en ?? l.label} ${f(v)} a month${l.per_person ? ' per person covered' : ''}` : '');
    const emp = [
      ...sc.lines.filter((l) => l.employee_rate).map((l) => `${l.label_en ?? l.label} ${pct(l.employee_rate!)}`),
      ...sc.lines.map((l) => flat(l, l.employee_flat)).filter(Boolean),
    ];
    const erFlat = sc.lines.map((l) => flat(l, l.employer_flat)).filter(Boolean);
    const er = sc.lines
      .filter((l) => l.employer_rate !== undefined)
      .map((l) => `${l.label_en ?? l.label} ${l.work_risk && r.work_risk?.mode === 'rate' ? `${pct(r.work_risk.options[0].value)} to ${pct(r.work_risk.options[r.work_risk.options.length - 1].value)} depending on the business` : pct(l.employer_rate!)}`);
    const floor = sc.floor === 'minimum_wage' ? ', never below the minimum wage' : '';
    const exempt = sc.exempt_at_or_below === 'minimum_wage' ? ', nothing due on pay at or below the minimum wage' : sc.exempt_at_or_below ? `, nothing due on pay up to ${f(sc.exempt_at_or_below)}` : '';
    const cap = sc.ceiling === null ? (sc.lines.every((l) => !l.employee_rate && !l.employer_rate) ? '' : ', no ceiling') : `, up to ${f(sc.ceiling)} a month`;
    const above = sc.charged_above !== undefined ? `, due only when pay is above ${f(sc.charged_above)} a month` : '';
    const only = sc.statuses ? `, for ${sc.statuses.map((id) => r.statuses.find((st) => st.id === id)?.label.en ?? id).join(', ')} only` : '';
    lines.push(`- ${sc.label_en ?? sc.label}, employee: ${emp.join(', ') || 'none'}. Employer: ${[...er, ...erFlat].join(', ') || 'none'}${floor}${cap}${above}${only}${exempt}${cite(sc.ref)}${sc.status === 'to_verify' ? ' (still to be checked against the decree)' : sc.status === 'corroborated' ? ' (no official text found online; several independent published sources agree)' : ''}.`);
  }
  for (const et of r.employer_taxes)
    lines.push(`- ${et.label_en ?? et.label}: ${et.options.filter((o) => o.rate).map((o) => `${pct(o.rate)} (${o.hint?.en ?? o.label.en})`).join(', ')}, paid by the employer${et.ceiling ? ` on pay up to ${f(et.ceiling)} a month` : ''}${cite(et.ref)}.`);
  for (const wt of it.wage_taxes ?? [])
    lines.push(`- ${wt.label_en ?? wt.label}: ${pct(wt.rate)} of monthly pay after employee contributions, above ${f(wt.allowance_monthly)} a month, withheld from the employee${cite(wt.ref)}.`);
  if (it.exempt_bonuses) lines.push(`- Performance bonuses, gratuities and the 13th month are exempt from the income tax up to ${f(it.exempt_bonuses.annual_cap)} a year${cite(it.exempt_bonuses.ref)}.`);
  const steps = it.steps
    .map((st) => {
      if (st.kind === 'contributions') return 'minus the employee contributions';
      if (st.kind === 'percent') return `minus a ${pct(st.rate)} allowance${st.cap_income ? ` (on the part up to ${f(st.cap_income)})` : ''}${st.cap_amount ? ` (at most ${f(st.cap_amount)})` : ''}`;
      if (st.kind === 'per_dependant') return `minus ${f(st.amount_per_month)} a month per dependant (${st.max} at most)`;
      if (st.kind === 'exempt_bonuses') return 'minus the exempt bonuses';
      if (st.kind === 'wage_tax') return `minus the ${(it.wage_taxes ?? []).find((w) => w.id === st.tax)?.label_en ?? st.tax}`;
      return '';
    })
    .filter(Boolean);
  lines.push(
    `- ${it.label.en}, worked out on a ${period} basis and withheld monthly. Taxable income: ${period} taxable pay${steps.length ? `, ${steps.join(', ')}` : ', with nothing deducted'}${cite(it.ref_deductions ?? it.ref)}. ${it.period === 'annual' ? 'Yearly' : 'Monthly'} brackets${cite(it.ref)}:\n${brackets}`,
  );
  if (it.family.method === 'quotient') {
    const p = it.family.parts;
    lines.push(
      `- Family quotient: taxable income is divided into parts (${p.single} single, ${p.married} married, ${p.per_child} per child${p.max_children ? `, ${p.max_children} children at most` : ''}${p.single_parent_extra ? `, ${p.single_parent_extra} more for a single parent` : ''}), the brackets apply to one part and the tax is multiplied by the parts${cite(it.family.ref)}.`,
    );
  }
  if (it.family.method === 'reduction') {
    const fam = it.family;
    const p = fam.parts;
    const rows = fam.table
      .filter((row) => row.rate || row.amount)
      .map((row) => (row.amount !== undefined ? `${row.parts} parts: ${f(row.amount)} a month` : `${row.parts} parts: ${pct(row.rate ?? 0)}${row.min !== undefined ? `, at least ${f(row.min)}` : ''}${row.max !== undefined ? `, at most ${f(row.max)}` : ''}`))
      .join('; ');
    lines.push(
      `- Family reduction: the tax from the brackets is reduced according to the number of parts (${p.single} single, ${p.married} married, ${p.per_child} per child${p.spouse_without_income ? `, ${p.spouse_without_income} more for a spouse with no income` : ''}, ${p.max} at most): ${rows}${cite(fam.ref)}.`,
    );
  }
  for (const ft of it.flat_taxes)
    lines.push(
      `- ${ft.label_en ?? ft.label}: a fixed ${ft.period === 'annual' ? 'yearly' : 'monthly'} amount by band of gross pay, from ${f(ft.brackets[0].amount)} to ${f(ft.brackets[ft.brackets.length - 1].amount)}${ft.spouse_without_income ? ', also due for a spouse with no income' : ''}${cite(ft.ref)}.`,
    );
  for (const lv of it.levies) lines.push(`- ${lv.label_en ?? lv.label}: ${f(lv.amount)}${cite(lv.ref)}.`);
  return lines.join('\n');
}

export async function GET() {
  const today = new Date().toISOString().slice(0, 10);
  const all = LIVE.map((c) => ({ c, r: rulesFor(today, c.code) }));
  const live = LIVE.map((c) => c.name.en);
  const soon = COUNTRIES.filter((c) => !c.live).map((c) => c.name.en);
  const names = live.length < 2 ? live.join('') : `${live.slice(0, -1).join(', ')} and ${live[live.length - 1]}`;

  // Every published article, English first, with its date, theme and summary.
  const posts = (await allPosts()).sort((a, b) => (a.lang === b.lang ? 0 : a.lang === 'en' ? -1 : 1));
  const articles = posts.length
    ? `
## Articles

${posts
  .map((p) => {
    const d = p.entry.data;
    const dates = `${isoDate(d.date)}${d.updated ? `, updated ${isoDate(d.updated)}` : ''}`;
    return `- [${d.title}](${SITE}${articlePath(p.lang, p.slug)}) (${p.lang === 'en' ? 'English' : 'French'}, ${themeName(p.theme, 'en')}, ${dates}): ${d.description}`;
  })
  .join('\n')}
`
    : '';

  const countryPages = all
    .map(({ c }) => {
      const home = SITE + pathOf('fr', 'home', c.code);
      return `- ${c.name.en}: [simulator, French](${home}), [English](${SITE}${pathOf('en', 'home', c.code)}), [how it is computed](${SITE}${pathOf('en', 'understand', c.code)}), [official texts](${SITE}${pathOf('en', 'sources', c.code)}).`;
    })
    .join('\n');
  const figures = all
    .map(({ c, r: cr }) => `## Key figures for ${c.name.en} (${cr.valid_from.slice(0, 4)}, rules ${cr.version}, checked ${cr.verified_on})\n\n${keyFigures(cr)}`)
    .join('\n\n');

  const body = `# monsalaire

> Free, open-source payslip simulator for ${names}, published by Aconta (https://aconta.io). It computes gross to net pay, income tax, social contributions and the employer cost, and cites the article and page of the official text behind every line. The home page (${SITE}, English at ${SITE}/en) compares one salary across every country: net pay, the share of gross kept, contributions, income tax and employer cost, gross to net or net to gross.${soon.length ? ` Coming next: ${soon.join(', ')}.` : ''}

Indicative simulation: it does not replace an employer's payslip. Each country's rules file carries its own version and checking date, given below.

## Pages

${countryPages}
- [Articles (French)](${SITE}/articles) and [articles (English)](${SITE}/en/articles): dated, sourced articles on pay in Togo and French-speaking Africa. RSS: ${SITE}${rssPath('fr')} and ${SITE}${rssPath('en')}.
- [Source code and rules files](https://github.com/GithAlchemist/monsalaire): MIT licence; the legal parameters live in rules/<country>/<year>.json (${all.map(({ c, r: cr }) => `rules/${c.code.toLowerCase()}/${cr.valid_from.slice(0, 4)}.json`).join(', ')}).

${figures}
${articles}`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
