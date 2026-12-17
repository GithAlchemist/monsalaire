<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/lockup-dark.png">
    <img src="public/brand/lockup.png" alt="monsalaire · Salaries in perspective" width="520">
  </picture>
</p>

<p align="center"><b>Salaries in perspective.</b> Your payslip in Togo, Benin, Gabon, Senegal and Côte d'Ivoire, worked out as you type. By <a href="https://aconta.io">Aconta</a>.</p>

<p align="center">
  <a href="https://monsalaire.aconta.io/en"><b>Open the simulator: monsalaire.aconta.io</b></a><br>
  <b>English</b> · <a href="README.fr.md">Français</a>
</p>

<p align="center">
  <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-0d4f37?style=flat-square"></a>
  <img alt="119 tests passing" src="https://img.shields.io/badge/tests-119%20passing-0d6b47?style=flat-square">
  <a href="sources/README.md"><img alt="Rules checked on 4 November 2026" src="https://img.shields.io/badge/rules%20checked-2026--11--04-e9b730?style=flat-square"></a>
  <a href="sources/README.md"><img alt="21 official texts, 1,166 pages" src="https://img.shields.io/badge/official%20texts-21%20%C2%B7%201166%20pages-c8102e?style=flat-square"></a>
  <img alt="Togo, Benin, Gabon, Senegal and Côte d'Ivoire" src="https://img.shields.io/badge/countries-Togo%20%C2%B7%20Benin%20%C2%B7%20Gabon%20%C2%B7%20Senegal%20%C2%B7%20C%C3%B4te%20d'Ivoire-209b44?style=flat-square">
  <img alt="French and English" src="https://img.shields.io/badge/languages-FR%20%C2%B7%20EN-14201a?style=flat-square">
</p>

<p align="center">
  <b>Enter a salary. Watch the payslip build itself.</b><br>
  Contributions, income tax, net pay and employer cost update as you type,<br>
  and every line links to the article and page of the law behind it.
</p>

<br>

<p align="center">
  <img src="docs/screenshots/home-en.png" alt="The simulator: controls on the left, a live payslip on the right" width="100%">
</p>

## Why

In Togo, Benin, Gabon, Senegal and Côte d'Ivoire, most people only find out what their salary is really worth when their first payslip arrives. Online calculators,
where they exist, give a number without saying where it comes from, and often use another country's rates.

**monsalaire** does the opposite: it is a complete payroll engine built solely from each country's own law, it runs
in your browser, and it shows its working. Ask for 400,000 F net and it tells you the base salary to negotiate. Tap any line
and it tells you why, with the article and the page.

## What it does

| | |
|---|---|
| **Five countries** | Togo (`/`, `/en`), Benin (`/benin`, `/en/benin`), Gabon (`/gabon`, `/en/gabon`), Senegal (`/senegal`, `/en/senegal`) and Côte d'Ivoire (`/cote-divoire`, `/en/cote-divoire`), each with its own rules, texts and pages. Pick the country in the calculation settings: your figures follow. |
| **Live payslip** | Gross, social contributions, income tax, net pay and employer cost, recalculated as you type. Togo: CNSS, AMU and IRPP. Benin: CNSS, the monthly wage tax (ITS), the ORTB levy and the employer payroll tax (VPS). Gabon: CNSS, CNAMGS, the supplementary wage tax (TCTS), IRPP with the family quotient, and the FNH and CFP employer levies. Senegal: IPRES (general and complementary pension schemes), CSS, income tax (IR) with its reduction for family charges, the TRIMF and the employer's flat-rate contribution (CFCE). Côte d'Ivoire: CNPS, CMU, the tax on salaries (ITS) with its reduction for family charges (RICF), and the employer payroll taxes. |
| **Gross to net, net to gross** | Enter the net pay you want and the engine finds the base salary to ask for, to the franc. |
| **Everything on a real payslip** | Bonuses and allowances, benefits in kind, overtime at the five legal rates, 13th month taxed as each country's law says, seniority bonus, meal and travel allowances (Togo), advances. |
| **Togo's 2026 collective agreement** | Categories E1 to C4 with their minimum wages, seniority bonus based on the category minimum, a warning when pay falls below it. |
| **Family and savings** | Togo: spouse, children and other dependants (up to 6), voluntary pension and life insurance deductions, apprentice exemption. Benin's wage tax has no allowance for dependants. Gabon: family quotient in parts, six children at most, and bonuses exempt up to 4,000,000 F a year. Senegal: tax reduction by parts (married, children, a spouse with no income), 5 parts at most. Côte d'Ivoire: a fixed tax reduction by parts (married, children, single parent), 5 parts at most. |
| **Explained** | A How it works page: where every franc goes, the tax step by step, and what contributions pay for. |
| **Sourced** | 82 official texts, public-body pages and cross-checking publications (13 for Togo, 8 for Benin, 14 for Gabon, 20 for Senegal, 27 for Côte d'Ivoire) archived in the repo with page-by-page transcriptions; every rule cites `{ source, article, page }`, and a rule still to be checked says so. |
| **Private by design** | No sign-up, no server, no cookies. The figures you type never leave the browser; only anonymous, cookie-free page views and load times are counted (Vercel Web Analytics and Speed Insights). Shareable links carry the simulation in the URL. |
| **Articles** | Dated, sourced articles on pay in Togo, Benin, Gabon, Senegal, Côte d'Ivoire and French-speaking Africa (minimum wage, tax, country comparisons), with an RSS feed per language. |
| **Bilingual** | French and English, site and payslip alike. Light and dark themes, built for phones first, print-ready. |

<p align="center">
  <img src="docs/screenshots/understand-en.png" alt="The How it works page: from employer cost to net pay, and where 100 F go" width="100%">
</p>

## Every number has a source

The law is data, not code. Three layers, kept apart so that a new finance law never touches the engine:

```mermaid
flowchart LR
  A["sources/<br/>21 official texts<br/>+ page-by-page transcriptions"] -->|"cited by<br/>{ source, article, page }"| B["rules/&lt;country&gt;/2026.json<br/>rates, brackets, floors,<br/>grids, validity dates"]
  B -->|"read by"| C["src/engine/<br/>computePayslip()<br/>baseForTargetNet()"]
  C --> D["Live payslip<br/>FR · EN"]
```

A few of the rules ([full tables](sources/README.md)). Togo, checked on 4 November 2026:

| Rule | Value | Where it comes from |
|---|---|---|
| CNSS | 4% employee, 17.5% employer; no cap; never below the minimum wage | Decree 2012-038, art. 1 to 3 · Social Security Code, art. 12 |
| AMU (health) | 5% employee, 5% employer | Decree 2023-096, art. 12 and 29 |
| Income tax | 28% standard deduction, 10,000 F per dependant a month, brackets from 0 to 35% | Tax code 2025, art. 26, 72, 73, 74 |
| Minimum wage | 52,500 F a month | Order 3790 of 31 December 2022 |
| Overtime | +20%, +40%, +65%, +100%; hourly rate = (base + salary supplement) / 173.33 | Collective agreement 2026, art. 36 |

Benin, checked on 13 December 2026:

| Rule | Value | Where it comes from |
|---|---|---|
| CNSS | 3.6% employee; employer 6.4% pension, 9% family benefits, 1% to 4% occupational risks; no cap | CNSS rates page · 1996 draft code, art. 22 · Social Security Code, art. 22 |
| Wage tax (ITS) | monthly bands: 0% up to 60,000 F, then 10%, 15%, 19%, 30% above 500,000 F; nothing deducted | Tax code 2025, art. 122 to 125 and 514 |
| Employer payroll tax (VPS) | 4% (2% for private schools), same base as the ITS | Tax code 2025, art. 191 to 194 |
| Minimum wage | 52,000 F a month | Decree 2022-692 of 7 December 2022 |
| Overtime | at least +12%, +35%, +50%, +100% | Labour Code, art. 147 |

Gabon, checked on 17 December 2026 (amounts in Central African CFA francs, XAF):

| Rule | Value | Where it comes from |
|---|---|---|
| CNSS | 5% employee; employer 11% pension, 5% family benefits, 2% occupational risks; capped at 1,500,000 F a month | Decree 0487/PR/MASI of 18 December 2025, art. 2 to 4 |
| CNAMGS (health) | 2% employee, 4.1% employer; capped at 2,500,000 F; nothing at or below the minimum wage | Decree 578 of 2016, art. 2 to 6 |
| Supplementary wage tax (TCTS) | 5% of monthly pay after contributions above 150,000 F | Tax code 2025, art. 346 to 351 |
| Income tax (IRPP) | yearly; minus contributions, the TCTS and 20% (10,000,000 F at most); family quotient; brackets from 0 to 35% per part; bonuses exempt up to 4,000,000 F a year | Tax code 2025, art. 91 to 94 and 168 to 174 |
| Employer levies | FNH 3% and CFP 0.5%, within the CNSS ceiling | 2026 amending finance law · 2017 finance law, art. 5 to 12 |
| Minimum wage | 80,000 F a month; minimum monthly income (RMM) 150,000 F, without overtime or one-off bonuses | Decree 855 of 9 November 2006 · Decree 0127 of 22 April 2010, art. 2 and 3 |
| Overtime | no national rate, set by each sector's collective agreement: entered as an amount (cross-checked) | Labour Code 2021, art. 196 and 197 · AfricaPaieRH · Labour Rights Index |

Senegal, checked on 16 December 2026 (amounts in West African CFA francs, XOF):

| Rule | Value | Where it comes from |
|---|---|---|
| IPRES (pensions) | general scheme 5.6% employee, 8.4% employer, capped at 432,000 F; complementary scheme 2.4% and 3.6% on pay up to 1,296,000 F when pay is above 432,000 F (to be checked) | CLEISS · Social Security Code 2026, art. 73, 243 |
| CSS | employer only: family benefits 7%, work accidents 1%, 3% or 5%; capped at 63,000 F a month (to be checked) | CLEISS · Social Security Code 2026, art. 73 |
| Income tax (IR) | yearly; minus 30% (900,000 F at most); brackets from 0 to 43%; reduction for family charges from 10% to 45% of the tax, by parts | Tax code 2025, art. 168, 173, 174, 182 |
| TRIMF | 900 F to 36,000 F a year by gross annual pay, also for a spouse with no income | Tax code 2025, art. 276, 282 |
| Employer's flat-rate contribution (CFCE) | 3% of gross pay | Tax code 2025, art. 263 to 267 |
| Minimum wage | 370.526 F an hour, 64,223 F a month | Decree 2023-1710 of 7 August 2023 |
| Overtime | rates left to collective agreements and a decree not found: entered as an amount | Labour Code 2026, art. 244 |
| Health insurance (IPM) | rate set by each institution: not included | Social Security Code 2026, art. 267, 268 |

Côte d'Ivoire, checked on 16 December 2026 (amounts in West African CFA francs, XOF):

| Rule | Value | Where it comes from |
|---|---|---|
| CNPS (pension) | 6.3% employee, 7.7% employer, capped at 3,375,000 F a month, base never below the minimum wage | CNPS notice of January 2023 · CLEISS · PwC |
| CNPS (other branches) | employer only: family benefits 5%, maternity 0.75%, work accidents 2% to 5%; capped at 75,000 F (70,000 F for the CLEISS and PwC: to be checked) | CNPS notice of January 2023 · CLEISS · PwC |
| CMU (health) | 1,000 F a month, half each; spouse and children not included | Public service portal · CLEISS |
| Tax on salaries (ITS) | monthly, on gross pay with no allowance; brackets from 0 to 32%; fixed reduction by parts (RICF), 5,500 F per half part | Tax code art. 119 bis and 120 (loidici) · PwC · Deel |
| Employer payroll taxes | 2.8% for a local employee, 12% for an expatriate (to be checked) | PwC |
| Minimum wage | 75,000 F a month | Council of Ministers, 21 December 2022 |
| Overtime | rates not found in a source that can be cited: entered as an amount | |

Where the law is open to interpretation, the simulator says so and states its reading. Nothing is borrowed from
another country's calculator.

## Quick start

```bash
git clone https://github.com/GithAlchemist/monsalaire.git
cd monsalaire
npm install
npm run dev        # http://localhost:3150
npm test           # 119 tests: cases worked out from the law in all three countries, a Togo snapshot, the engine's shapes
npm run build      # static site in dist/, ready for any host
```

Use the engine on its own:

```ts
import { computePayslip, rulesFor, emptyInput } from './src/engine';

const slip = computePayslip(
  { ...emptyInput(), baseSalary: 300000, spouses: 1, children: 2 },
  rulesFor('2026-11-04', 'TG'),
  'en',
);
slip.netPay;      // 270255
slip.incomeTax;   // 2745

const benin = computePayslip({ ...emptyInput(), baseSalary: 80000 }, rulesFor('2026-12-13', 'BJ'), 'en');
benin.netPay;     // 75120
benin.incomeTax;  // 2000 (ITS)
```

## Project structure

```
rules/tg/2026.json        the law as data, Togo: every value with its source, article and page
rules/bj/2026.json        the law as data, Benin
sources/                  the legal library: originals/ (PDF), text/ (transcriptions), sources.json, tools/
src/engine/               pure TypeScript payroll engine and its tests
src/pages/                Astro routes, sitemap.xml, llms.txt and the articles' RSS feeds
src/views/                Simulator, How it works, Sources, Terms (React)
src/components/           controls, payslip, charts, header and footer
src/content/articles/     the articles, in Markdown: fr/<slug>.md and en/<slug>.md
src/content/authors/      article authors (one JSON file each)
src/blog/                 articles section: themes, pages, build rules for images and text
src/assets/articles/      article covers and images (optimised at build time)
```

The site has five sections, in both languages: `/` and `/en` (simulator), `/comprendre` and `/en/understand`,
`/articles` and `/en/articles`, `/textes` and `/en/sources`, `/conditions` and `/en/terms`. Benin, Gabon, Senegal and Côte d'Ivoire
have their own simulator, How it works and Sources pages under `/benin`, `/gabon`, `/senegal`, `/cote-divoire` and `/en/...`. Adding a country (in French):
[`docs/AJOUTER_UN_PAYS.md`](docs/AJOUTER_UN_PAYS.md). How to publish an
article (in French): [`docs/PUBLIER_UN_ARTICLE.md`](docs/PUBLIER_UN_ARTICLE.md).

## Roadmap

- [x] Togo, private sector, general regime: CNSS, AMU, IRPP, collective agreement 2026
- [x] Legal library: 13 official texts, transcribed page by page
- [x] **Benin**, private sector, general regime: CNSS, ITS, ORTB levy, VPS (8 texts), and an engine that describes each country by its rules file
- [x] **Gabon**, private sector, general regime: CNSS, CNAMGS, TCTS, IRPP with the family quotient, FNH and CFP (9 texts)
- [x] **Senegal**, private sector, general regime: IPRES, CSS, IR with the family reduction, TRIMF and CFCE (8 texts)
- [x] **Côte d'Ivoire**, private sector, general regime: CNPS, CMU, ITS with the RICF, employer payroll taxes (9 texts and publications)
- [x] French and English
- [x] Articles: dated and sourced, with themes, RSS feeds and structured data for search engines and AI assistants
- [ ] Civil servants (CRT pension, INAM health), the self-employed and informal workers
- [ ] End-of-contract payments (retirement payments and severance pay)
- [ ] **Other countries**: Burkina Faso and Ghana
- [ ] **Compare countries**: the same income after tax, adjusted for the cost of living (purchasing power parity)

## Contributing

The most valuable contribution is a correction backed by a text. Spotted a rate that has changed, a rule that is wrong
or a case that isn't covered? [Report a rule](https://github.com/GithAlchemist/monsalaire/issues/new?template=rule-error.yml)
with the legal text (link, article, date). Rules are data: most fixes are a JSON change and a test.

Read [CONTRIBUTING.md](CONTRIBUTING.md) to set up the project, add a country or update the rules for a new year.

## Disclaimer

monsalaire gives an indicative estimate for private-sector employees under the general regime. It is no substitute
for your employer's payslip or professional advice.

## Licence

[MIT](LICENSE). The archived legal texts are public documents of the Togolese Republic, the Republic of Benin, the
Gabonese Republic and the Republic of Senegal; a few pages are kept as published by their sites (Benin's CNSS rates page, WageIndicator's copy of
Benin's 2005 collective agreement, the CLEISS pages on contributions in Gabon and Senegal, and copies of two Gabonese texts noted in
`sources/sources.json`).

<p align="center"><sub>For everyone who has ever wondered where their pay went.</sub></p>
