# Legal library

Every rule in [`rules/tg/2026.json`](../rules/tg/2026.json) (Togo) and [`rules/bj/2026.json`](../rules/bj/2026.json)
(Benin) points to a document of this library, with the article and the page of the original. The library holds, for
each text:

- the original in [`originals/`](originals): the PDF, or for an official web page the HTML it served, with its SHA-256
  recorded in [`sources.json`](sources.json);
- a complete, page-by-page Markdown transcription in [`text/`](text), without rewording;
- where it came from, its country and what the simulator uses it for, in [`sources.json`](sources.json).

**Countries.** The files stay in one folder; each entry of `sources.json` has a `country` field (`TG`, `BJ`) and a
`topic` (`tax`, `labour`, `social`). Togo's ids have no prefix (they were there first and the rules cite them); every
other country's ids start with its code (`bj-cgi-2025`). The site shows each country's texts on its own Legal texts
page. Method for a new country: [`docs/AJOUTER_UN_PAYS.md`](../docs/AJOUTER_UN_PAYS.md).

Scanned documents are transcribed by OCR (macOS Vision, see [`tools/ocr.swift`](tools/ocr.swift)). OCR can misread
a digit: every figure used by the simulator was checked by hand against the page image of the original.

## Togo

### The texts

| Text | Date | Pages | Transcription | Used for |
|---|---|---|---|---|
| [Code général des impôts et Livre des procédures fiscales](text/cgi-lpf-2025.md) (OTR, updated September 2025) | 18/09/2025 | 361 | text | IRPP on wages |
| [Cahier fiscal: main provisions of the 2026 finance law](text/otr-cahier-fiscal-2026.md) (OTR) | 30/10/2026 | 24 | OCR | Check that 2026 changes nothing on wages |
| [Convention collective interprofessionnelle](text/ccit-2026.md), filed on 19 May 2026 | 19/05/2026 | 76 | OCR | Overtime, allowances, seniority, grid |
| [Convention collective interprofessionnelle 2011](text/ccit-2011.md) (replaced) | 12/12/2011 | 63 | text | History |
| [Code de sécurité sociale, law 2011-006](text/code-securite-sociale-2011.md) | 21/02/2011 | 43 | OCR | CNSS base, floor, no ceiling |
| [Decree 2012-038 on CNSS rates](text/decret-2012-038-taux-cnss.md) (Journal officiel) | 27/06/2012 | 1 | text | CNSS rates |
| [Order 003/2012 on work-risk surcharges](text/arrete-2012-003-risques-professionnels.md) | 19/01/2012 | 2 | text | Employer surcharge |
| [Order 002/2012 applying the Social Security Code](text/arrete-2012-002-application-css.md) | 2012 | 43 | text | Late payment, other regimes |
| [Law 2021-022 on universal health insurance (AMU)](text/loi-2021-022-amu.md) | 18/10/2021 | 25 | text | AMU legal basis |
| [Decree 2023-096 on AMU contributions](text/decret-2023-096-taux-amu.md) (Journal officiel) | 04/10/2023 | 6 | text | AMU base and rates |
| [Decree 2023-097 on AMU management](text/decret-2023-097-gestion-amu.md) | 04/10/2023 | 3 | OCR | Who collects AMU |
| [Labour Code, law 2021-012](text/code-travail-2021.md) (Journal officiel) | 18/06/2021 | 58 | text | Wage, SMIG, deductions, 40 h |
| [Order 3790 on the SMIG](text/arrete-3790-smig-2022.md) | 31/12/2022 | 1 | text | SMIG |

Download addresses, official pages and hashes are in [`sources.json`](sources.json). The OTR site moved in 2026 and
its former download links no longer work: the 2025 tax code comes from a byte-identical copy, noted as such.

### What was checked, and where

Pages are pages of the PDF (the `## Page N` headings of the transcriptions), not the printed page numbers.

| Rule | Value | Text | Article | Page |
|---|---|---|---|---|
| SMIG | 52 500 F a month, 302.89 F an hour, from 1 January 2023 | Order 3790 | art. 1 | 1 |
| Legal working week | 40 h (2 400 h a year in agriculture) | Labour Code | art. 180 | 29 |
| CNSS rates | 3 % family, 2 % work risk, 16.5 % pension: 17.5 % employer, 4 % employee | Decree 2012-038 | art. 1 to 3 | 1 |
| CNSS base | all pay incl. bonuses, commissions, benefits in kind; excludes expense refunds and family benefits; never below the SMIG; **no ceiling** | Social Security Code | art. 12 | 4 |
| Work-risk rate | single rate, +50 % then +100 % for employers who ignore prevention orders | Order 003/2012 | art. 1, 4, 5 | 1 |
| AMU base | base salary and all taxable bonuses and allowances; excludes expense refunds and family benefits; never below the SMIG | Decree 2023-096 | art. 9 and 10 | 3 |
| AMU rate | 10 %: 5 % employer, 5 % employee, due from 1 January 2024 | Decree 2023-096 | art. 12, 29, 47 | 3 to 6 |
| Taxable wages | wages, allowances, bonuses (seniority, overtime...), benefits in kind | CGI | art. 17, 19, 25 | 22 to 25 |
| Benefits in kind | real value; housing at rent; car at one third of its costs | CGI | art. 20 | 23 |
| Exemptions | expense allowances actually used as intended; family benefits; apprentices' wages | CGI | art. 23 | 24 |
| Deductions | compulsory pension (within 6 %), social and health contributions; 28 % flat deduction on the part up to 10 M; voluntary pension (within 6 %); life insurance (200 000 F + 30 000 F per child, 6 children at most) | CGI | art. 26 | 25 and 26 |
| Dependents | spouse without income, children under 21 (25 if studying), children taken in, dependent relatives under the same roof; 6 at most; 10 000 F per person per month, off the taxable income | CGI | art. 72 and 73 | 40 and 41 |
| Scale | 0 % to 900 000; 3 %; 10 % from 3 M; 15 % from 6 M; 20 % from 9 M; 25 % from 12 M; 30 % from 15 M; 35 % above 20 M; income rounded down to the thousand, tax to the ten | CGI | art. 74 | 41 |
| Withholding | by the employer at each payment, paid to the OTR by the 15th of the next month | LPF | art. 26 and 27 | 223 |
| 2026 finance law | no change to the wage tax articles | Cahier fiscal 2026 | overview | 5 |
| Overtime | +20 % (41st to 48th hour), +40 % (beyond), +65 % (Sunday, rest day, holiday), night +65 % and +100 %; hourly rate = (base + sursalaire) / 173.33 | CCIT 2026 | art. 36 | 35 and 36 |
| Mission costs | 3, 5 or 10 times the category hourly base rate | CCIT 2026 | art. 38 | 37 |
| Meal allowance | 3 times the hourly wage of the company's ordinary labourer | CCIT 2026 | art. 39 | 37 and 38 |
| Seniority | 2 % after 2 years; 1 % per year from the 4th year; 35 % at most; on the category minimum | CCIT 2026 | art. 40 | 39 |
| 13th month | may be granted, not compulsory | CCIT 2026 | art. 42 | 39 |
| Grid | E1 52 500 to C4 246 500 F, three echelons per category from E2 | CCIT 2026 | annex II | 72 to 74 |
| In force | from the day after filing: 20 May 2026 | CCIT 2026 | art. 3 | 7 |

### Open questions

These are listed in the rules file (`open_questions`) and shown on the site.

1. **Seniority, CCIT art. 40.** "1 % par année de présence à partir de la quatrième année" can be read as one more
   point per year (3 % at 4 years, the simulator's choice, which matches published worked examples) or as a rate
   equal to the years of presence (4 % at 4 years).
2. **AMU and benefits in kind.** Decree 2023-096 lists base salary and taxable bonuses and allowances, without
   benefits in kind, which the Social Security Code includes for the CNSS. The simulator leaves them out of the AMU.
3. **Apprentices.** The CGI exempts their wages from IRPP; no text found removes their social contributions, so
   the simulator keeps them.

## Benin

### The texts

| Text | Date | Pages | Transcription | Used for |
|---|---|---|---|---|
| [Code général des impôts, official 2025 edition](text/bj-cgi-2025.md) (Ministry of Finance) | 2025 | 291 | text | ITS, VPS, rounding |
| [Law 2025-22, 2026 finance law](text/bj-loi-finances-2026.md) | 08/12/2025 | 15 | OCR | Check that 2026 changes no wage tax article |
| [Social Security Code, law 98-019](text/bj-code-securite-sociale-2003.md) (SGG) | 21/03/2003 | 44 | OCR | CNSS base, rates set by decree |
| [CNSS rates page](text/bj-cnss-taux.md) (cnss.bj, HTML kept as served) | 13/12/2026 | 1 | HTML | CNSS rates |
| [Decree 96-488, draft Social Security Code](text/bj-projet-code-securite-sociale-1996.md) (SGG) | 30/10/1996 | 45 | OCR | The same rates, in a text |
| [Decree 2022-692 on the SMIG](text/bj-decret-2022-692-smig.md) (SGG) | 07/12/2022 | 2 | OCR | SMIG |
| [Labour Code, law 98-004](text/bj-code-travail-1998.md) (SGG) | 27/01/1998 | 61 | OCR | 40 h, overtime, SMIG, deductions |
| [General collective agreement of 2005](text/bj-ccgt-2005.md) (WageIndicator copy, HTML) | 30/12/2005 | 1 | HTML | Seniority, hourly divisor |

The DGI's 2026 edition of the tax code (api.impots.bj) could not be downloaded on 13 December 2026: its host does not
resolve. The 2025 official edition from the Ministry of Finance is used, together with the 2026 finance law, which
amends only CGI art. 64, 156, 247 and 254. No official PDF of the 2005 collective agreement was found online.

### What was checked, and where

| Rule | Value | Text | Article | Page | Status |
|---|---|---|---|---|---|
| SMIG | 52 000 F a month from 1 January 2023 | Decree 2022-692 | art. 1 | 1 | verified |
| Legal working week | 40 h (2 400 h a year in agriculture) | Labour Code | art. 142 | 27 | verified |
| Overtime | at least +12 % (41st to 48th hour), +35 % (beyond), +50 % (Sunday, holiday), night +50 % and +100 % (9 pm to 5 am) | Labour Code | art. 147 | 28 | verified |
| No wage below the SMIG | | Labour Code | art. 210 | 41 | verified |
| CNSS base | all pay incl. allowances, bonuses and benefits in kind (valued as in the tax code); excludes expense refunds and social benefits; no floor or ceiling in the code | Social Security Code | art. 22 | 9 and 10 | verified |
| CNSS rates | pension 10 % (3.6 % employee, 6.4 % employer), family benefits 9 %, occupational risks 1 to 4 % by activity | CNSS page; draft code | page; art. 22 | 1; 13 | verified (decree not found, see open questions) |
| ITS base | gross pay of the month incl. overtime, allowances of any kind (transport too) and benefits in kind; nothing deducted | CGI 2025 | art. 122 to 124 | 61 and 62 | verified |
| Benefits in kind | real value, or flat rates: housing 15 % of base, electricity 50 000 / 20 000 F, food 50 000 / 30 000 F... | CGI 2025 | art. 123 | 61 and 62 | verified |
| ITS scale | monthly: 0 % to 60 000; 10 % to 150 000; 15 % to 250 000; 19 % to 500 000; 30 % above | CGI 2025 | art. 125 | 62 and 63 | verified |
| ORTB levy | 1 000 F in March; 3 000 F in June unless pay stays in the first band | CGI 2025 | art. 125-2 | 63 | verified |
| 13th month | tax on the average pay of the last twelve months, times the ratio of this month's pay to that average | CGI 2025 | art. 126 | 63 | verified (average taken as this month's pay) |
| Withholding | paid by the 10th of the next month | CGI 2025 | art. 127 to 129 | 63 and 64 | verified |
| VPS | 4 % (2 % private schools) on the ITS base; exemptions (first job of a Beninese employee for two years, new companies...) | CGI 2025 | art. 191 to 194 | 89 | verified |
| Rounding | base down to the thousand, tax to the nearest ten | CGI 2025 | art. 514 | 226 | verified (applied per payslip) |
| 2026 finance law | no change to articles 119 to 129 or 191 to 195 | Law 2025-22 | art. 14 to 17 | 4 and 5 | verified |
| Seniority | 3 % after 3 years, 5 % after 5, +1 % a year from the 7th to the 20th year, on the base salary | Collective agreement 2005 | art. 65 | 1 | to_verify (unofficial copy) |

### Open questions

Listed in [`rules/bj/2026.json`](../rules/bj/2026.json) (`open_questions`) and on the site: the CNSS rates decree
(Social Security Code art. 24) not found; the seniority rule found only in an unofficial copy; rounding applied per
payslip; the 13th month's average; the March ORTB levy applied to all pay; no health contribution found in an official
text.

## Updating the library

```bash
python3 sources/tools/build_library.py            # download what is missing, transcribe what changed
python3 sources/tools/build_library.py --force cgi-lpf-2026   # redo one text
```

To add a text: add an entry to `sources.json` (id, country, topic, title, publisher, date, download_url, method
`text`, `ocr` or `html`, used_for), run the script, read the transcription, then cite it from the rules with
`{ source, article, page }`.
Each January: fetch the new finance law and the OTR "Cahier fiscal", check articles 17 to 26 and 72 to 74, and copy
`rules/tg/<year>.json` with its new `valid_from` if anything changed.
