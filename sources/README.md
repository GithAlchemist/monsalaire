# Legal library

Every rule in [`rules/tg/2026.json`](../rules/tg/2026.json) (Togo), [`rules/bj/2026.json`](../rules/bj/2026.json)
(Benin), [`rules/ga/2026.json`](../rules/ga/2026.json) (Gabon) [`rules/sn/2026.json`](../rules/sn/2026.json)
(Senegal) and [`rules/ci/2026.json`](../rules/ci/2026.json) (Côte d'Ivoire) points to a document of this library, with the article and the page of the original. The library holds, for
each text:

- the original in [`originals/`](originals): the PDF, or for an official web page the HTML it served, with its SHA-256
  recorded in [`sources.json`](sources.json);
- a complete, page-by-page Markdown transcription in [`text/`](text), without rewording;
- where it came from, its country and what the simulator uses it for, in [`sources.json`](sources.json).

**Countries.** The files stay in one folder; each entry of `sources.json` has a `country` field (`TG`, `BJ`, `GA`, `SN`, `CI`) and a
`topic` (`tax`, `labour`, `social`). Togo's ids have no prefix (they were there first and the rules cite them); every
other country's ids start with its code (`bj-cgi-2025`). The site shows each country's texts on its own Legal texts
page. Method for a new country: [`docs/AJOUTER_UN_PAYS.md`](../docs/AJOUTER_UN_PAYS.md).

Scanned documents are transcribed by OCR (macOS Vision, see [`tools/ocr.swift`](tools/ocr.swift), or tesseract on
Linux). OCR can misread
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

## Gabon

Amounts are in francs CFA of Central Africa (XAF, BEAC).

### The texts

| Text | Date | Pages | Transcription | Used for |
|---|---|---|---|---|
| [Code général des impôts, 2025 edition](text/ga-cgi-2025.md) (DGI, dgi.ga) | 2025 | 294 | text | IRPP, quotient, TCTS, FNH, CFP |
| [Law 041/2025, 2026 finance law](text/ga-loi-finances-2026.md) (Journal officiel n°96 quater) | 30/12/2025 | 73 | text | Check that 2026 changes nothing on wages |
| [Law 002/2026, 2026 amending finance law](text/ga-lfr-2026.md) (Journal officiel n°123 bis) | 17/07/2026 | 87 | text | FNH raised to 3 % |
| [Laws 036/2023 and 037/2023](text/ga-jo-2023-lois-036-037.md) (Journal officiel n°220, from cnamgs.ga) | 17/07/2023 | 22 | text | CNSS base; rates, base and ceilings set by decree |
| [Decree 578/PR/MDSFPSSN of 2016 on the CNAMGS](text/ga-decret-578-2016-cnamgs.md) (Journal officiel n°331, scan) | 22/12/2016 | 3 | OCR | CNAMGS rates, base, ceiling, exemption at the SMIG |
| [Council of Ministers communiqué](text/ga-conseil-ministres-2025-12-04.md) (press copy) | 04/12/2025 | 15 | text | Adoption of the CNSS rates decree |
| [CLEISS page on contributions in Gabon](text/ga-cleiss-cotisations-2026.md) (French public body, HTML kept as served) | 01/01/2026 | 1 | HTML | CNSS rates and ceiling since 2026 |
| [Labour Code, law 022/2021](text/ga-code-travail-2021.md) (Droit-Afrique copy published by the DGI) | 19/11/2021 | 109 | text | SMIG and RMM by decree, 40 h, overtime |
| [Decree 855/PR/MTE on the SMIG](text/ga-decret-855-2006-smig.md) (copy of Hebdo informations n°528) | 09/11/2006 | 2 | text | SMIG |
| [Decree 0487/PR/MASI on CNSS contributions](text/ga-decret-0487-2025-cnss.md) (Journal officiel website) | 18/12/2025 | 1 | HTML | CNSS rates, base and ceiling since 1 January 2026 |
| [Decree 0127/PR/MTEPS/MBCPFPRE on the RMM](text/ga-decret-0127-2010-rmm.md) (Journal officiel website) | 22/04/2010 | 1 | HTML | RMM of 150 000 F and the pay it is compared with |
| [AfricaPaieRH, Gabon payroll memo](text/ga-africapaierh-memento-2026.md) (guide, secondary) | 13/12/2026 | 1 | HTML | No statutory overtime rate (cross-check) |
| [Labour Rights Index 2024, Gabon](text/ga-clr-labour-index-2024.md) (legal index, secondary) | 2024 | 1 | HTML | No statutory overtime premium (cross-check) |
| [PaieGabon, gross to net](text/ga-paiegabon-brut-net-2026.md) (payroll software, secondary) | 02/12/2026 | 1 | HTML | Published payslips compared with the engine |

The CNSS decree of 18 December 2025 and the RMM decree of 2010 were read on the Journal officiel website on 17
December 2026 (it was failing on 13 December). No decree or order giving national overtime rates was found there:
the Labour Code leaves them to sector agreements, which are not published online. The ILO NATLEX copy of the SMIG decree sits behind
a bot check: the copy used reproduces the decree as published in Hebdo informations.

### What was checked, and where

| Rule | Value | Text | Article | Page | Status |
|---|---|---|---|---|---|
| SMIG | 80 000 F a month, from 1 October 2006, general and farm regimes | Decree 855 | art. 2 and 6 | 1 and 2 | verified |
| Working week | 40 h (6 h 40 a day) | Labour Code; Decree 855 | art. 195; art. 3 | 57; 1 | verified |
| RMM | 150 000 F, owed to any worker whose gross monthly pay is lower; gross = base plus allowances, without overtime or one-off bonuses | Decree 0127 of 2010; Labour Code | art. 2 and 3; art. 180 | 1; 53 | verified |
| Overtime | no national rate: set by each sector agreement (forestry +10 % then +30 %, oil and gas +15 % then +30 %, trade 1983) | Labour Code; AfricaPaieRH; Labour Rights Index | art. 196 and 197 | 58; 1; 1 | corroborated (two guides give +25 %/+50 % without a decree or Code article: not followed) |
| CNSS base | all pay incl. allowances, bonuses and benefits in kind (valued as in the tax code); excludes expense refunds and social benefits; within a ceiling | Law 037/2023 (Social Security Code) | art. 26 | 9 | verified |
| CNSS split | family and work-risk branches paid by the employer alone; employee pension share at most half | Law 037/2023 | art. 27 and 28 | 10 | verified |
| CNSS rates | pension 5 % employee and 11 % employer, family and maternity 5 %, work risks 2 %; ceiling 1 500 000 F a month | Decree 0487/PR/MASI (CLEISS agrees) | art. 2 and 4 | 1 | verified |
| CNSS base (decree) | all pay, bonuses and benefits in kind valued under the tax code; no expense refunds or social benefits | Decree 0487/PR/MASI | art. 3 | 1 | verified |
| CNAMGS | 2 % employee, 4.1 % employer, on pay subject to income tax, ceiling 2 500 000 F; none at or below the SMIG | Decree 578 | art. 2 to 6 | 2 and 3 | verified (OCR checked on the page image) |
| Taxable pay | wages, allowances, benefits in cash and in kind | CGI | art. 90 | 38 | verified |
| Exempt bonuses | performance bonuses, gratuities, 13th month: up to 4 000 000 F a year | CGI | art. 91, 11° | 39 | verified |
| Exempt allowances (not modelled) | transport 2 500 F (two journeys a day) or 5 000 F (four); car 100 000 F; family allowances 20 000 F per child | CGI | art. 91, 1°; art. 91 bis | 39 and 40 | verified, counted in full |
| Contributions deducted | compulsory pension and health contributions | CGI | art. 92 | 41 | verified |
| Benefits in kind | housing 15 %, domestic staff 5 %, water and lighting 5 %, food 25 % (120 000 F at most) | CGI | art. 93 | 41 | verified |
| Work expenses | 20 %, at most 10 000 000 F a year | CGI | art. 94 | 41 and 42 | verified |
| Withholding | by the employer, paid by the 15th of the next month | CGI | art. 95 and 96 | 42 | verified |
| Quotient | income rounded down to the thousand, divided by the parts; 1 single, 2 married, half a part per child, a single parent's first child counts one part, six children at most | CGI | art. 168 to 172 | 60 to 62 | verified |
| Scale | per part, per year: 0 % to 1 500 000; 5 % to 1 920 000; 10 % to 2 700 000; 15 % to 3 600 000; 20 % to 5 160 000; 25 % to 7 500 000; 30 % to 11 000 000; 35 % above | CGI | art. 174 | 62 | verified |
| TCTS | 5 % of the month's net pay (art. 92) above 150 000 F; same bonus exemption; deductible for IRPP | CGI | art. 346 to 351 | 120 | verified |
| FNH | 3 % paid by the employer, on the CNSS family-benefit base within the CNSS ceiling | 2026 amending finance law | CGI art. 401 to 404 | 10 and 11 | verified |
| CFP | 0.5 % paid by companies and businesses taxed on profits, gross pay within the CNSS ceiling | CGI (2017 finance law) | art. 5 to 12 | 260 and 261 | verified |
| 2026 finance laws | the initial law changes only art. 178 bis of the IRPP (rents); the amending law rewrites art. 91 bis paragraph 5 (wording) and art. 401 to 404 bis (FNH) | Laws 041/2025 and 002/2026 | art. 4 | 4; 3 and 10 | verified |

The scale is written in the code as "5 % x Q - 75 000" and so on: each formula was checked to give the same tax as the
bracket rates above at every bracket boundary.

### Open questions

Listed in [`rules/ga/2026.json`](../rules/ga/2026.json) (`open_questions`) and on the site: overtime rates left to
sector agreements (each reading and its sources named); the CNAMGS base for
bonuses exempt from income tax; the yearly bonus exemption spread over twelve months; the 13th month as the extra tax
on the year; widowed taxpayers counted as single; no rounding rule for the tax; monthly versus yearly rounding of the base.

## Senegal

Amounts are in francs CFA of West Africa (XOF, BCEAO). Two new codes came into force in September 2026: the Labour
Code (law 2026-18) and the Social Security Code (law 2026-19). Their implementing decrees and orders were not found;
both codes keep the earlier regulations in force until they are replaced.

### The texts

| Text | Date | Pages | Transcription | Used for |
|---|---|---|---|---|
| [Code général des impôts annoté, January 2025](text/sn-cgi-2025.md) (DGID, dgid.sn) | 23/01/2025 | 340 | text | Income tax on wages, family reduction, CFCE, TRIMF |
| [Law 2025-17 amending the tax code](text/sn-loi-2025-17.md) (Journal officiel n° 7853, from archives.sn) | 02/10/2025 | 16 | text | Check that it leaves wages alone |
| [Law 2025-19, 2026 finance law](text/sn-loi-finances-2026.md) (Journal officiel n° 7873, scan) | 08/01/2026 | 54 | OCR | Check that 2026 changes nothing on wages |
| [2026 amending finance bill](text/sn-plfr-2026.md) (bill n° 40/2026, vie-publique.sn) | 10/2026 | 122 | text | Check that it leaves wages alone |
| [Labour Code, law 2026-18](text/sn-code-travail-2026.md) (Journal officiel n° 7931) | 17/09/2026 | 72 | text | 40 h, overtime by decree, old regulations kept |
| [Social Security Code, law 2026-19](text/sn-code-securite-sociale-2026.md) (Journal officiel n° 7932) | 18/09/2026 | 46 | text | Contribution base and split, complementary pension, IPM |
| [Decree 2023-1710 on the SMIG](text/sn-decret-2023-1710-smig.md) (Journal officiel n° 7653) | 19/08/2023 | 14 | text | SMIG |
| [CLEISS page on contributions in Senegal](text/sn-cleiss-cotisations-2026.md) (French public body, HTML kept as served) | 01/01/2026 | 1 | HTML | IPRES, CSS and IPM rates and ceilings |
| [National interprofessional collective agreement of 2019](text/sn-ccni-2019.md) (Journal officiel n° 7414, with the notice of extension) | 10/04/2021 | 30 | text | Overtime, seniority, transport allowance |
| [2016 transport allowance extension order](text/sn-dgtss-prime-transport-2016.md) (Directorate of Labour, dgtss.gouv.sn, scan) | 13/04/2016 | 2 | OCR | Transport allowance 20 800 F from May 2016 |
| [Joint committee decision n° 792 of 23 June 2023](text/sn-decision-792-2023.md) (Ministry of Labour, DGTSS; scan reproduced in the collection of collective agreements, volume 3, pages 371 and 372) | 23/06/2023 | 2 | OCR | Transport allowance 26 000 F from 1 July 2023 (art. 2, 3); category wages +10, +8, +5 % (art. 1) |
| [2026 amending finance law, committee report on bill n° 40/2026](text/sn-lfr-2026-rapport.md) (put into force by decree 2026-2416) and [2027 finance bill](text/sn-plf-2027.md) (put into force by decree 2026-2809), vie-publique.sn | 10/2026 | 26; 113 | text | Check: neither touches the income tax on wages, the TRIMF or the CFCE |
| Secondary sources, to cross-check rules no official text was found for: [Senego](text/sn-senego-prime-transport-2023.md) and [Sud Quotidien](text/sn-sud-quotidien-salaires-2023.md) (press, 2023), [AfricaPaieRH](text/sn-africapaierh-cotisations.md), [Africarrières](text/sn-africarrieres-securite-sociale.md), [calculmonsalaire.com](text/sn-calculmonsalaire-cotisations.md), [VIF Workforce](text/sn-vifworkforce-cotisations.md), [WageIndicator](text/sn-wageindicator-securite-sociale.md) (payroll guides) | 2023 to 2026 | 1 each | HTML | Transport allowance 26 000 F; IPRES and CSS rates |

Not found online on 16 December 2026: the texts that set the IPRES and CSS rates and ceilings (the ipres.sn and
secusociale.sn names did not resolve), the 1970 decree on overtime pay, the decree that put the 2026 amending finance
law in force (only the bill was found), and the IPM rates (each institution sets its own). The ISSA country profile
sits behind a bot check.

### What was checked, and where

| Rule | Value | Text | Article | Page | Status |
|---|---|---|---|---|---|
| SMIG | 370.526 F an hour for a 40-hour week, so 64 223 F a month (173.33 h) | Decree 2023-1710 | art. 1 | 10 | verified |
| Working week | 40 h | Labour Code 2026 | art. 241 | 37 | verified |
| Overtime | +15 % for the first 8 hours, +40 % beyond, +60 % at night; rest days and holidays +60 % by day, +100 % at night | Collective agreement 2019 | art. 49 | 13 | verified |
| Seniority | 2 % of the category minimum after 2 years, +1 % a year, no cap | Collective agreement 2019 | art. 52 | 14 | verified (no category grid: estimated on base pay) |
| Transport allowance | owed to every worker, set by a joint committee and extended by order; 26 000 F from 1 July 2023 (20 800 F from 2016); a refund of expenses (order 11719 of 2009), so neither taxed nor subject to contributions up to that amount | Decision n° 792; CGI (order 11719); agreement art. 56 | art. 2, 3 | 1; 78; 14 | verified |
| Contribution base | all pay within the regulatory ceilings; family benefits and work accidents paid by the employer alone; employee share of the other branches at most half | Social Security Code 2026 | art. 73 | 14 and 15 | verified |
| Complementary pension | for workers whose pay is above the general scheme's ceiling | Social Security Code 2026 | art. 242, 243 | 35 | verified |
| IPRES rates | general 5.6 % and 8.4 %, ceiling 432 000 F (IPRES board decision of 25 February 2022) | CLEISS page and five payroll guides | page | 1 | corroborated (text not found) |
| IPRES complementary | 2.4 % and 3.6 %, on the part between 432 000 and 1 296 000 F (CLEISS, calculmonsalaire.com); AfricaPaieRH and VIF Workforce charge it on the whole salary, for managers only | CLEISS page and four guides | page | 1 | to_verify (base disputed) |
| CSS rates | family benefits 7 %, work accidents 1, 3 or 5 %, ceiling 63 000 F, base never below the SMIG | CLEISS page and three guides | page | 1 | corroborated (text not found) |
| IPM | compulsory through a provident institution; 2 to 7.5 % each side, ceiling 250 000 F, per the CLEISS | Social Security Code 2026; CLEISS | art. 267, 268 | 38; 1 | not modelled |
| Taxable pay | wages, allowances, bonuses, benefits in cash and in kind | CGI | art. 164, 165 | 76 | verified |
| Benefits in kind | flat monthly values: housing per room, domestic staff, utilities, car | CGI (order 012914 of 31/07/2013) | art. 166 | 76 | verified |
| Exemptions | family allowances, expense refunds, health insurance contributions up to 10 % of gross | CGI | art. 167 | 77 to 79 | verified |
| Allowance | 30 % for pension contributions and work expenses, at most 900 000 F a year | CGI | art. 168, 182 | 79, 85 | verified |
| Scale | per year, income rounded down to the thousand: 0 % to 630 000; 20 % to 1 500 000; 30 % to 4 000 000; 35 % to 8 000 000; 37 % to 13 500 000; 40 % to 50 000 000; 43 % above | CGI | art. 173 | 82 | verified |
| Family reduction | rate of the tax with a floor and a ceiling: 1.5 parts 10 % (100 000 to 300 000) up to 5 parts 45 % (800 000 to 3 180 000); tax at most 43 % of income | CGI | art. 174 | 83 | verified |
| Parts | 1 single, 1.5 married, half a part per child, half a part more when only one spouse has income, widowed with children as married, 5 at most | CGI | art. 174, 177 | 84 | verified |
| Withholding | by the employer, with the TRIMF | CGI | art. 181 to 185 | 85 and 86 | verified |
| CFCE | 3 % of gross pay incl. benefits in kind, excl. expense refunds and family benefits; exemptions for the state and some new businesses | CGI | art. 263 to 267 | 125 and 126 | verified |
| TRIMF | by gross annual pay: 900; 3 600; 4 800; 12 000; 18 000; 36 000 F; for the employee and a spouse with no income | CGI | art. 276, 282 | 129 and 130 | verified |
| 2025 and 2026 laws | law 2025-17 changes art. 212 quater and after, 394, 434, 439, 516 (transfers, gambling, alcohol, tobacco, cars); the 2026 finance law amends no tax code article; the amending bill changes art. 40, 220 ter and stamp duties | Laws 2025-17 and 2025-19; bill 40/2026 | | 14; 6; 21 | verified |

The 2026 finance law is a scan read by tesseract: only its list of articles was used (no figure).

### Open questions

**Statuses.** `verified`: read in an official text. `corroborated`: no official text could be found online, but several
independent published sources (archived here, marked secondary) give the same value; the site shows "recoupé" /
"cross-checked" and cites them all. `to_verify`: the sources found disagree or are too few.

Listed in [`rules/sn/2026.json`](../rules/sn/2026.json) (`open_questions`) and on the site: IPRES and CSS rates and
ceilings taken from the CLEISS and payroll guides; who pays the complementary pension and on what part of the salary;
the 1970 overtime decree not found; one spouse counted; the 13th month as the extra tax on the year; no rounding rule for the tax; the 2026 amending
finance law and the 2027 finance law, rejected by the Assembly and put into force by decree, known as the bills annexed to those decrees (no measure on wages). Review of 17 December 2026: `docs/revues/2026-12-17-senegal.md`.

## Côte d'Ivoire

Amounts are in francs CFA of West Africa (XOF, BCEAO). The tax on salaries was reformed by an ordinance of
13 September 2023, in force on 1 January 2024: one tax on salaries (ITS) replaces the salary tax, the national
contribution and the general income tax, on a monthly scale, with a reduction for family charges (RICF) instead of the
family quotient. None of the official sites (dgi.gouv.ci, cnps.ci, the Journal officiel) could be downloaded from the
build environment on 16 December 2026, so every page below was read in a browser and its main text kept as text
(`originals/<id>.html` holds that text, not the HTML served; `download_note` in `sources.json` says so).

### The texts

| Text | Date | Pages | Transcription | Used for |
|---|---|---|---|---|
| [Council of Ministers notice of 21 December 2022](text/ci-cm-2022-12-21-smig.md) (gouv.ci, page 4 of the PDF) | 21/12/2022 | 1 | text | SMIG 75 000 F from 1 January 2023 |
| [CNPS notice to employers, January 2023](text/ci-cnps-communique-2023.md) (republished on abidjan.net) | 11/01/2023 | 1 | text | Contribution floor, pension ceiling, other branches' ceiling |
| [CMU contributions](text/ci-servicepublic-cmu.md) (servicepublic.gouv.ci) | 08/11/2016 | 1 | text | CMU 1 000 F a person, half each |
| [Ordinance 2023-719 reforming the wage tax](text/ci-ordonnance-2023-719.md) (Presidency text, copy from cotedivoirepaie.ci; OCR typos settled by [Loidici's copy](text/ci-loidici-ordonnance-2023-719.md)) | 13/09/2023 | 5 | text | ITS base, scale, RICF, parts; settles the ordinance's number |
| [CNPS employer page](text/ci-cnps-employeur.md) (cnps.ci, kept as served) | 16/12/2026 | 1 | HTML | CNPS rates, split, base (its floor and ceilings predate the 2023 communiqué) |
| [CNPS communiqué on the 2023 floor and ceilings](text/ci-cnps-plafonds-2023.md) (cnps.ci, the original PDF) | 01/2023 | 1 | text | Floor 75 000 F, ceilings 3 375 000 F and 75 000 F |
| [2025 fiscal annex as adopted](text/ci-lf-2025-annexe-fiscale.md) (the DGI's own booklet, with its note of 7 January 2025 on entry into force; copy posted by Socogec, dgi.gouv.ci having an expired certificate) | 18/12/2024 | 116 | text | Employer payroll taxes 2.8 % and 12 % (art. 16, CGI art. 146, PDF page 63) |
| [2026 fiscal annex](text/ci-lf-2026-annexe-fiscale.md) (finance law 2025-987, dgbf.ci) | 19/12/2025 | 148 | text | Check: no measure on the tax on salaries, the RICF, art. 116 or art. 146 |
| [Decree 2024-898 on working time](text/ci-decret-2024-898.md) (text reproduced by loidici.biz) | 16/10/2024 | 1 | HTML | 40-hour week (art. 2), overtime rates (art. 25); repeals decree 96-203 (art. 36) |
| [2025 fiscal annex bill](text/ci-annexe-fiscale-2025.md) and [2023 fiscal annex bill](text/ci-annexe-fiscale-2023.md) (dgbf.ci) | 2024; 2022 | 150; 46 | text | 2023: exempt transport allowance left to an order, with the amounts by town (art. 1); 2025: replaced by the adopted text |
| [Educarrière, transport allowance 2020](text/ci-educarriere-transport-2020.md) (secondary, press) | 07/02/2020 | 1 | HTML | Order 2020-012/MEPS: 30 000 F Abidjan, 24 000 F Bouaké, 20 000 F elsewhere |
| More secondary sources: [AfricaPaieRH ITS](text/ci-africapaierh-its.md), [contributions](text/ci-africapaierh-cotisations.md) and [working time](text/ci-africapaierh-duree-travail.md), [Africarrières social security](text/ci-africarrieres-securite-sociale.md) and [hours](text/ci-africarrieres-heures.md), [Uptimise overtime](text/ci-uptimise-heures-sup.md), [Ivoire-Juriste hours](text/ci-ivoire-juriste-horaires.md), [Jate ITS](text/ci-jate-its.md) | 2025 to 2026 | 1 each | HTML | Cross-checks; worked examples compared with the engine |
| Secondary sources: [tax code art. 119 bis and 120](text/ci-loidici-cgi-its.md) (loidici.biz), [PwC, personal income tax](text/ci-pwc-its-2026.md), [PwC, deductions](text/ci-pwc-deductions-2026.md), [PwC, other taxes](text/ci-pwc-other-taxes-2026.md), [Deel Local Payroll, ITS reform](text/ci-deel-its-reform-2024.md), [CLEISS page on contributions](text/ci-cleiss-cotisations-2025.md) | 2024 to 2026 | 1 each | text | ITS scale, RICF, parts, CNPS rates |

Not found or not downloadable on 17 December 2026: the DGI's edition of the tax code (dgi.gouv.ci served an expired
TLS certificate; it was not bypassed), the Official Journal issue of the ordinance 2023-719, order 2020-012/MEPS on the
transport allowance and the DGI note of 24 April 2026 cited by Jatè, the decree that sets the CNPS rates, the decree on
the CMU, the 2015 Labour Code, and the interprofessional collective agreement of 1977 (seniority, category grid). The
2027 fiscal annex had been voted in committee on 13 November 2026; its text was not online, and the press reports no
measure on wages.

### What was checked, and where

Review of 17 December 2026 (`docs/revues/2026-12-17-cote-divoire.md`):

| Rule | Value | Text | Article | Page | Status |
|---|---|---|---|---|---|
| SMIG | 75 000 F a month from 1 January 2023 | Council of Ministers notice; CNPS notice; CLEISS | general measures, 4 | 4; 1; 1 | verified |
| Working week | 40 h (173.33 h a month) | decree 2024-898 | art. 2 | 1 | verified |
| Overtime | at least +15 % from the 41st to the 46th hour, +50 % beyond, +75 % at night, +75 % Sunday or holiday by day, +100 % at night | decree 2024-898 | art. 25 | 1 | verified |
| ITS scale | monthly, on gross pay: 0 % to 75 000; 16 % to 240 000; 21 % to 800 000; 24 % to 2 400 000; 28 % to 8 000 000; 32 % above | ordinance 2023-719 | art. 1 (CGI art. 119 bis) | 2 | verified |
| RICF | monthly: 1 part 0; 1.5 5 500; 2 11 000; 2.5 16 500; 3 22 000; 3.5 27 500; 4 33 000; 4.5 38 500; 5 44 000 F. The cotedivoirepaie.ci copy reads 27 600 F (and 196 000 F a year for 2.5 parts): checked on the PDF itself, it is a typo of that retyped copy; Loidici's copy of the ordinance, PwC and the yearly column (330 000 F) give 27 500 F | ordinance 2023-719; Loidici; PwC | art. 1 (CGI art. 120) | 2 | verified |
| Parts | 1 single; 2 married; half a part per child; single parent half a part more; widowed parent as married; 5 at most | ordinance 2023-719 | art. 1 (CGI art. 120, 2°) | 3 | verified |
| CNPS pension | 6.3 % employee, 7.7 % employer, ceiling 3 375 000 F, floor the SMIG | CNPS page and 2023 communiqué | | 1 | verified |
| CNPS other branches | 5 %, 0.75 %, 2 to 5 %, employer only, ceiling 75 000 F (the CNPS Employer page still shows the pre-2023 figures, 70 000 F and a 60 000 F SMIG, which the CLEISS and PwC repeat; AfricaPaieRH's worked example uses 75 000 F) | CNPS 2023 communiqué | | 1 | verified |
| CMU | 1 000 F a month per person, half each; spouse and up to six children under 21 shared, the employee alone beyond | public service portal; CLEISS | | 1 | verified |
| Employer payroll taxes | 2.8 % local (1.2 + 0.4 + 1.2 %), 12 % expatriate, on gross pay | 2025 fiscal annex as adopted | art. 16 (CGI art. 146) | 63 | verified |
| Transport allowance | exempt from ITS and CNPS up to the order's amount: 30 000 F Abidjan, 24 000 F Bouaké, 20 000 F elsewhere (chosen in the simulator) | 2023 annex bill; Educarrière; CNPS page | art. 1 (CGI art. 116, 10°) | 15; 1; 1 | corroborated |

The engine was compared with published worked examples: AfricaPaieRH (150 000 F, single) to the franc, employer
charges included; Jatè's three examples to the franc except the CMU of the family, which Jatè leaves out on purpose.

### Open questions

Listed in [`rules/ci/2026.json`](../rules/ci/2026.json) (`open_questions`) and on the site: the transport allowance
outside Abidjan (amounts by town under the 2020 order, or 30 000 F everywhere under a DGI note of April 2026 known from
one guide); the hourly base of overtime (not defined by the decree); the 70 000 F ceiling still shown by the CNPS
website. Not modelled: special parts (disabled child, 1.5 parts without a child), retirees over 70, the CMU age limit
(21) differing from the ITS one (27 for students), the yearly true-up of the CNPS ceilings, meal and tool allowances,
seniority and the category grid of the collective agreement.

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
