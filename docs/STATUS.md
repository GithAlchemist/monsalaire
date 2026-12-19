# monsalaire: where the project stands

Last update: 19 December 2026 (Senegal and Gabon verified against the CSS-IPRES portal and the Gabonese Journal officiel, branch `claude/verif-senegal-gabon`, report `docs/revues/2026-12-19-senegal-gabon.md`; before that, 17 December 2026: Senegal and Côte d'Ivoire merged and live, PR #6, #7 and #11; full review of the tool
under way, prompt in `docs/PROMPT_REVUE_OUTIL.md`: Côte d'Ivoire merged (#13); Senegal on branch `claude/revue-senegal-k7`,
report `docs/revues/2026-12-17-senegal.md`; Gabon, Benin, Togo and the remaining common parts next). This file is loaded by `CLAUDE.md`, so any Claude session (any account) starts from
it. Keep it current at the end of every session.

## In one paragraph

Free, open-source payslip simulator for Togo, Benin, Gabon, Senegal and Côte d'Ivoire, with a comparison home page across the five, published as "the open-source salary tool by Aconta" on
`monsalaire.aconta.io` (not deployed yet). The user types a salary; the payslip (gross, CNSS, AMU, IRPP, net,
employer cost) updates live, and every line opens its explanation and a link to the article and page of the official
text. Public repo `GithAlchemist/monsalaire` (MIT), owner Kévin. Long-term goal: compare the net of
a similar income across countries (Benin, Senegal, Côte d'Ivoire...), corrected for the cost of living.

## State

- `main` holds everything; no other branch. Rules version `2026.2`, verified on 4 November 2026 against the texts in
  `sources/` (13 official texts, 706 pages, original PDFs and page-by-page transcriptions).
- 32 engine tests pass (`npm test`), including the three IRPP reference cases (150 000, 300 000 and 800 000 F) and the
  English payslip.
- Four pages in French and English (`src/i18n.tsx`): simulator (compact hero, one-line disclaimer that opens, payslip,
  then the site footer), How it works (`src/pages/Understand.tsx`: waterfall, 100 F dots, three amounts,
  contributions table, tax steps and brackets, key rules), Legal texts (library, verification table, limits), Terms.
  Language: `/en/...` addresses, first visit follows the device, choice remembered. The simulation is kept in the
  home page hash and in localStorage, so the other pages use it.
- Bilingual README (`README.md`, `README.fr.md`) with banner (`docs/banner.svg`) and screenshots
  (`docs/screenshots/`, taken with headless Chrome at 2x), `CONTRIBUTING.md`, issue templates (rule error, new
  country, bug), PR template. `vercel.json` serves the prerendered pages without their `.html` extension.
- Logo by Kévin (4 November 2026): Africa with three bars and an arc, wordmark with a gold i-dot, tagline "Les salaires
  en perspective.". Original in `docs/brand/logo-original.png`; PNG cuts in `public/brand/` (symbol, wordmark, lockup,
  each with a `-dark` version) and icons in `public/`. Centred in the header on phones, left on larger screens.
  Headings in Outfit (closest to the logo font). Palette from the logo: #073f2a, #209b44, #f5b102, #e60514.
- UI checked in the browser on desktop, phone width (375 px, no horizontal scroll) and dark theme, in both languages.
- Local preview: `npm run dev`, or the `monsalaire-dev` entry of `~/Codebase/.claude/launch.json` (port 3150).

- 4 November 2026 (later): moved from a Vite single-page app to **Astro** with static output. Each of the 8
  addresses is real HTML at build time (the old SPA served an empty page to AI crawlers and LinkedIn previews), then
  the React app hydrates. Per page: title, description, canonical, hreflang fr/en/x-default, Open Graph and Twitter
  card (`public/og-fr.png`, `og-en.png`), JSON-LD (Organization Aconta, WebSite, WebPage, WebApplication on the home).
  `sitemap.xml` with hreflang, `robots.txt` open to every crawler, `llms.txt` generated from the rules file with the
  key figures and their sources, `404.html`. `vercel.json`: `cleanUrls`, no trailing slash. The first-visit language
  redirect of "/" now runs in an inline head script and skips crawlers and link-preview bots.
- "par Aconta" signature with the Aconta emblem (`public/brand/aconta-emblem.png`) next to the logo on desktop
  (hidden on phones), in the footer bottom line, and an "Autres projets" footer column linking to aconta.io. Every
  Aconta link carries `utm_source=monsalaire` and the place (`header`, `footer`, `footer-bottom`).

- Deployed on 4 November 2026: Vercel project `monsalaire` (team githalchemist), connected to the GitHub repo, so
  every push to `main` deploys to production. Addresses: https://monsalaire-aconta.vercel.app
  (`monsalaire.vercel.app` belongs to someone else) and https://monsalaire.aconta.io (live: CNAME `monsalaire` ->
  `0b89f626125f4d37.vercel-dns-017.com` on Cloudflare, DNS only, like bookme).
- Footer: "créé par Kévin" links to https://kevin.aconta.io; contact address `monsalaire@aconta.io` (footer and
  Terms). The aconta.io catch-all (ImproveMX) forwards it to Kévin's Gmail; one address per product lets him filter. `vercel.json` declares Astro and `dist`.
- Vercel Web Analytics and Speed Insights injected in production (`src/analytics.ts`), the address hash (the
  user's figures) cut before sending; privacy texts say so.
- Audience counter (19 December 2026, branch `claude/mesure-audience`): Vercel custom events need the Pro plan (the
  project is on Hobby), so actions are counted first-party. `src/measure.ts` lists the events (simulation per country,
  comparison, shared link opened, share by place and channel, install offer, click, choice, installed, app opened);
  `POST /api/event` adds 1 to `monsalaire.daily_events` (day, name, detail), production only, no identifier or amount.
  Read the numbers in Supabase (aconta-preview): views `monsalaire.audience_week` and `monsalaire.audience_daily`.
  Needs `docs/db/004_audience_counter.sql` run once in the SQL editor; until then the endpoint is silent.
- English rewritten on 4 November 2026 (Kévin: the English read as translated French). British English, natural
  phrasing, English typography: `4%` (no space), `250,000 F`, no space before a colon. `pct` in `src/format.ts` and
  the engine handle the space per language. Rule: write the English as an English writer would, never word for word.

- Articles section (branch `claude/admiring-lamport-pdtaas`, PR to `main`): Astro content collections
  (`src/content.config.ts`): `articles` in Markdown or MDX, one file per language (`src/content/articles/fr|en/<slug>.md`)
  linked by `translationKey`, strict schema (title, description, dates, theme from a fixed list of five, tags, author,
  1200 x 630 cover with alt text, featured, draft, at least one source); `authors` (Kévin, `kevin.aconta.io`, bio to
  complete). Pages, static HTML with the site header and footer as React islands: `/articles` (featured article,
  latest, a section per theme), `/articles/theme/<slug>` (filter without JavaScript, empty themes built with noindex),
  `/articles/<slug>` (cover, dates, author, reading time, table of contents from 4 sections, figures and tables,
  sources, related articles, discreet simulator link), same under `/en`. SEO: canonical, hreflang when a translation
  exists, Open Graph article with the cover as JPEG, JSON-LD BlogPosting (author Person, publisher Aconta, dates,
  citations) and BreadcrumbList, sitemap, `llms.txt`, an RSS feed per language. Build-time rules
  (`src/blog/markdown.ts`, `src/blog/data.ts`): cover exactly 1200 x 630, alt text and caption on every image, no em
  or en dash, French non-breaking spaces before `:` `;` `?` `!`. Images through Astro (AVIF and WebP, responsive
  sizes, lazy except the cover). Covers generated by `docs/brand/covers/render.mjs`. Sample article "SMIG au Togo
  en 2026 : ce que dit le texte" / "Togo's minimum wage in 2026: what the law says" (marked as a sample in its front
  matter, can be deleted). Publishing guide for Kévin and any Claude session: `docs/PUBLIER_UN_ARTICLE.md`.
  Header nav has "Articles"; footer has an "Articles" column; the phone sub-navigation fits four items from 360 px.
- Working rule changed (task of 4 November 2026): nothing is pushed to `main` directly any more, since every push
  deploys to production. Work on a branch, open a PR, merge when checked.

- Design pass (4 November 2026, Kévin: "it looks AI-made"): IBM Plex Sans for text and figures (tabular-nums) instead
  of Geist and Geist Mono; Remix Icon everywhere (`Icon` in `src/components/fields.tsx`, paths from the `remixicon`
  package); sentence-case labels instead of tracked capitals; flatter corners; no decorative gradients; the full Aconta
  logo (light and dark PNG in `public/brand/`) in the "par Aconta" signature; footer brand on one row; no hero subtitle
  on phones. Rule: a line only breaks when the screen runs out of room (no max-width on titles or short texts, no
  balanced wrapping), except the reading column of an article body.

- Accounts and contact form (4 November 2026, PR #2, live since the merge `7ea1f80`): `@astrojs/vercel` adapter, pages stay static and
  only `/api/account/[action]` and `/api/contact` run as functions. Data in the `monsalaire` schema of the
  aconta-preview Supabase project (Kévin's choice: no new database), reached only as the role `monsalaire_app`, which
  can touch that schema and nothing else (`docs/db/001_monsalaire_schema.sql`). Email and password (scrypt), email
  confirmed by a six-digit code, reset by code, 60-day session cookie, rate limits, honeypot, no account enumeration,
  account deletion in one click. Offer shown under the payslip; contact page `/contact` and `/en/contact` (stored and
  forwarded to monsalaire@aconta.io). Both switch themselves off without the variables. Variables on the Vercel project:
  `MONSALAIRE_DATABASE_URL`, `MONSALAIRE_SECRET`, `MAILGUN_SMTP_USER`, `MAILGUN_SMTP_PASSWORD` (Aconta's Mailgun, sender
  noreply@aconta.io). Both SQL files were run by Kévin; Mailgun is a monsalaire SMTP of its own. Not yet verified: a full Google sign-in
  (needs Kévin's Google account) and a full email signup with the code typed in. `MONSALAIRE_*` exist for Production and
  for the old `design-pass` preview only: add them for future preview branches if accounts must work there. Google sign-in: verified by monsalaire itself (`jose`, Google keys, `GOOGLE_CLIENT_ID`), stored in
  `monsalaire.accounts.google_sub` (`docs/db/002_google_sign_in.sql`), never in Supabase Auth, so monsalaire accounts can
  never log into Aconta. Contact form also at the end of Legal texts (`#ecrire`) with a creator line linking to
  kevin.aconta.io; email address in the footer; no kicker above page titles; header menu moves to the second line
  below 980 px. Checked: no page wider than the screen on 11 pages at 320 to 1180 px. Open Graph image now country-neutral: change it only for a major product change.

- PR #3 live (`3627ac3`): "Se connecter" in the header (dialog; on phones the language moves into the account menu), avatar
  menu once signed in, per-member visits and Google photo (`docs/db/003_profile_and_visits.sql`, code tolerant until it
  runs), "Partager" menu (link, print with the link back, PDF via `src/pdf.ts`: jsPDF + html2canvas-pro loaded on
  demand, one A4 page with a clickable link to the simulation). Contact form and creator card same default height.
  Note: polling production too often from one address triggers Vercel's automatic challenge (403, `x-vercel-mitigated:
  challenge`) for that address only; other clients are not affected.

- Benin and the multi-country engine (13 December 2026, branch `claude/pays-benin-177b2e`, PR to `main`, merged by
  the master session). Engine: every country is described by its rules file (`src/engine/types.ts`, `Rules`):
  contribution schemes as a list (base, floor, ceiling, lines with employee and employer rates or flat amounts,
  work-risk options), employer payroll taxes, an income tax made of typed steps, family charges by deduction,
  quotient or reduction by parts, flat taxes by bracket, levies of given months, monthly or annual scale, rounding,
  two methods for one-off payments; every country sentence is a bilingual template in the rules file. Togo was
  converted with the same values: `src/engine/togo-snapshot.test.ts` (15 payslips, 4 net-to-gross searches,
  recorded before the change) and the 32 older tests pass unchanged; the built Togo pages show the same text as
  `main` apart from the country picker, the footer and the Terms. 95 tests in all.
  Benin (`rules/bj/2026.json`, version 2026.1): CNSS 3.6 % employee, 6.4 % + 9 % + 1 to 4 % employer, no floor or
  ceiling; ITS monthly scale (0, 10, 15, 19, 30 %) on gross with nothing deducted, base rounded to the thousand,
  tax to the nearest ten; ORTB levy in March and June; 13th month at the average rate (CGI art. 126); VPS 4 % (2 %,
  exempt); SMIG 52 000 F; overtime +12/35/50/100 %; seniority from the 2005 agreement (to_verify). Library: 8 texts,
  460 pages (`sources/`, ids `bj-...`, field `country`). Pages `/benin`, `/benin/comprendre`, `/benin/textes` and
  `/en/benin...`; country picker (drawn list) in the calculation settings; the country is in the hash (`pays=benin`)
  and localStorage. Method for the next countries: `docs/AJOUTER_UN_PAYS.md`.
  Open on Benin: the CNSS rates decree (Social Security Code art. 24) was not found online, the rates come from the
  CNSS's own page and the 1996 draft code; the 2005 collective agreement was found only in WageIndicator's copy; no
  official text found for a health contribution on private payslips; the DGI's 2026 CGI edition could not be
  downloaded (host does not resolve), the 2025 edition plus the 2026 finance law are used.

- Gabon (13 December 2026, branch `claude/pays-gabon-25628c`, PR to `main`, merged by the master session). Rules
  `rules/ga/2026.json`, version 2026.1, currency XAF (francs CFA of Central Africa; the JSON-LD `priceCurrency` now
  comes from the rules file). CNSS 5 % employee, 11 + 5 + 2 % employer, ceiling 1 500 000 F (to_verify: rates and
  ceiling from the CLEISS, the decree of December 2025 was not found); CNAMGS 2 % and 4.1 %, ceiling 2 500 000 F,
  nothing at or below the SMIG (Decree 578 of 2016); TCTS 5 % above 150 000 F a month, deductible for IRPP; IRPP
  yearly: minus bonuses exempt up to 4 000 000 F a year (CGI art. 91, 11°), CNSS and CNAMGS, TCTS, 20 % for expenses
  (10 M at most), family quotient (half a part per child, six children at most, no cap per half-part), scale 0 to
  35 % per part; employer levies FNH 3 % (raised from 2 % by the July 2026 amending law) and CFP 0.5 %, both within
  the CNSS ceiling; SMIG 80 000 F (Decree 855 of 2006); RMM 150 000 F as a warning (to_verify). No overtime rates
  in any text found: the overtime section is hidden for Gabon and overtime is entered as a bonus. Library: 9 texts,
  606 pages (ids `ga-...`). New engine shapes, general and unused by Togo and Benin: `wage_taxes` (+ step
  `wage_tax`), `exempt_bonuses` (+ step `exempt_bonuses`), `Parts.max_children`, `exempt_at_or_below` on a scheme,
  `ceiling` on an employer tax, `income_minimum` on the minimum wage; employee contributions are now deducted for the
  tax within their ceilings (they used to be taken on the whole pay, which only mattered for capped schemes). The
  bracket table of How it works shows one part for a quotient country. Togo and Benin pages: identical text to
  `main` apart from Gabon now "live" in the footer and the Terms sentence. 119 tests.

- Senegal (16 December 2026, branch `claude/hopeful-mayer-3soo8v`, PR to `main`; Kévin asked to see the preview,
  the rates and the open points before any merge). Rules `rules/sn/2026.json`, version 2026.1, currency XOF. Tax from
  the DGID's annotated tax code of January 2025, checked against law 2025-17, the 2026 finance law (scan, read with
  tesseract) and the 2026 amending finance bill: none touches wages. IR yearly: 30 % allowance capped at 900 000 F,
  base rounded down to the thousand, scale 0 to 43 %, then a reduction by parts (10 % to 45 % of the tax between a floor
  and a ceiling, CGI art. 174): first real use of `family.method: "reduction"`. Parts: 1 single, 1.5 married, half a
  part per child, half a part for a spouse with no income (new field in the controls), widowed with children as
  married, 5 at most. TRIMF by band of gross annual pay, twice for a spouse with no income. CFCE 3 % (employer,
  with an "exempt" option). SMIG 370.526 F an hour, 64 223 F a month (decree 2023-1710). New Labour Code (law
  2026-18, 40 h, overtime rates left to a decree not found: section hidden) and new Social Security Code (law
  2026-19). IPRES 5.6 % and 8.4 % up to 432 000 F, complementary 2.4 % and 3.6 % on the part between 432 000 and
  1 296 000 F, CSS 7 % and 1/3/5 % up to 63 000 F with a SMIG floor: all `to_verify` (CLEISS; ipres.sn and
  secusociale.sn do not resolve; the rate texts were not found). IPM (health) not modelled: each institution sets
  its rate. Transport allowance outside contributions and the SMIG (order 11719 of 2009), taxed in full. New engine
  shapes, general: `charged_above` on a scheme, `parts.spouse_without_income`, `parts.widowed_with_children`, flat tax
  `spouse_without_income`, `explain` on a pay item, a `smig` base. Library: 8 texts (ids `sn-...`). Togo, Benin and
  Gabon pages: identical text to `main` apart from Senegal "live" in the footer and the Terms sentence. 142 tests.
  `build_library.py` falls back on tesseract where swiftc is missing (cloud sessions). This cloud session's network
  needed a personal environment `monsalaire` allowing the official Senegalese and Ivorian sites.
  Second pass the same day (Kévin: "don't ask me to verify, search until enough sources back it, else be
  transparent"): a third rule status `corroborated` ("recoupé" / "cross-checked"): no official text found online,
  several independent published sources agree, all archived (`"secondary": true` in `sources.json`) and cited in a
  check's `also`. The 2019 national interprofessional collective agreement, found in the Journal officiel n° 7414
  (2021), now gives overtime (+15/40/60 %, rest days 60/100 %) and seniority (2 % at two years, +1 % a year, estimated
  on base pay without the category grid). Transport allowance 26 000 F a month since July 2023 (press; the 2016 order
  at 20 800 F is on dgtss.gouv.sn), exempt up to that amount (new pay item field `exempt_monthly`). IPRES and CSS
  rates `corroborated` (CLEISS and five guides); the complementary scheme stays `to_verify` (sources split between
  "slice above 432 000 F" and "whole salary, managers only").

- Sources on the site, no GitHub (16 December 2026, branch `claude/sources-sur-le-site`, PR to `main`, waits for
  Kévin's yes). Kévin: visitors who want to check a source should not land on GitHub's developer interface. Every
  text of `sources/sources.json` now has its own static page, `/textes/<id>` and `/en/sources/<id>`
  (`src/views/DocPage.astro`): title, publisher, date, what it is used for, the rules that cite it with their status
  (checked / to check / cross-checked) and a link to their page, the original, then the transcription page by page,
  each page anchored `#page-N` with a link to the same page of the PDF. Original PDFs are served by the site at
  `/sources/originals/<id>.pdf` (prerendered endpoint, no copy in `public/`); archived web pages are not served (they
  would run another site's HTML on this domain): their page links to the address they were read at. Every citation
  (payslip, How it works, Legal texts, articles, `llms.txt`) goes to these pages (`refUrl` in `src/format.ts`,
  `docPath` in `src/library.ts`); the `url` of each source in the rules files is its page on the site. "Report an
  incorrect rule" and "Suggest a country" go to the contact form. GitHub stays only where it is about the code: the
  header icon, the footer "Open source" column, a one-line note for developers under Legal texts, and the Terms.

- Front-end audit (19 December 2026, Kévin chose all eight adjustments; branch `claude/audit-front-ux`): score 79 %
  against PayFit, AfroTools and macalculatriceenligne. Home: one answer sentence above the figures (where the most of
  the gross is kept and by how much more than the last country; least gross needed in net-to-gross), replacing the
  "gap, first to last" corner; WhatsApp and copy/share buttons beside it; on phones (640 px and below) the table gives
  way to one card per country in rank order. Simulator: a net / contributions / tax bar under the net, an "Et si…"
  block (10 % rise, married, one more child, each with its net gain, a tap applies it; gross-to-net only, only the
  changes that move the net), WhatsApp in the Share menu. Both pages end with five common questions
  (`src/components/Faq.tsx`) written as FAQPage JSON-LD. Empty payslip and How it works cells are blank instead of a
  dot. Footer: each country shows the date its rules were checked; the meta line names the country (or says the
  rules are checked country by country on the comparison and articles). Kevin App conventions not checked
  (unreachable from the cloud session).
- 19 December 2026: installable as an app (PWA, branch `claude/install-web-app`). `public/manifest.webmanifest`,
  maskable icons, `public/sw.js` (network first, pages already opened readable offline, never `/api/` or `/_vercel/`).
  Invitation `src/components/InstallPrompt.tsx` (rules in `src/install.ts`, tested), mounted on every page by
  `Base.astro`, whose head script holds back the browser's install offer. Phones: a sheet from the bottom at every
  visit (once per session) until installed: one-click button on Android when the browser offers it (none on Android
  Chrome without the offer, which usually means already installed), Share steps on iPhone and iPad, menu steps on
  Firefox Android, open-in-browser steps in social apps' browsers. Computers: a corner card (Chromium, or Safari's
  Add to Dock), again 14 days after "later". Preview deployments show any variant with `?install-preview=ios`
  (android, android-manual, in-app, desktop, desktop-safari).

- 19 December 2026: Senegal and Gabon verified (branch `claude/verif-senegal-gabon`, PR to `main`, waits for Kévin;
  report `docs/revues/2026-12-19-senegal-gabon.md`). Gabon: CNSS rates, base and ceiling now `verified` on decree
  0487/PR/MASI of 18 December 2025 and the RMM on decree 0127 of 2010, both read on journal-officiel.ga (which answered
  again); the RMM warning now leaves out overtime and one-off payments (art. 3). Senegal: IPRES general scheme and CSS
  `verified` on the funds' own portal (online.secusociale.sn); the complementary scheme is the managers' scheme,
  charged on all pay up to 1 296 000 F (the portal's worked example), with a new Cadre / Non cadre choice; still
  `to_verify` because the 2026 Code (art. 243) speaks of pay above the general ceiling. New general engine shape
  `statuses` on a contribution scheme; status `manager` (`s=cadre` in the hash). 206 tests.

## Decisions taken with Kévin (do not reopen without asking him)

- Name `monsalaire` (not "Togolet"): the tool will compare countries.
- Engine in TypeScript in the browser (not Python): the payslip must change at every keystroke without a server; the
  site stays static. Legal parameters are data in `rules/`, never constants in the engine.
- Look: Kévin's logo and its colours (dark green, green, gold, red) on the structure of the Aconta design system
  (Geist body, mono figures, Outfit headings, documents on paper). No separate design system.
- Bilingual from the start (Kévin, 4 November 2026): site, payslip and README in French and English.
- Home page compact: it stops at the payslip; explanations live on How it works, sources on Legal texts.
- Home page = comparison of every live country (Kévin, 16 December 2026): one salary, gross to net or net to gross,
  the share of gross kept, contributions, tax and employer cost, ordered by the share kept with no verdict written.
  The simulator moved to `/togo` (`/en/togo`); old `/#b=...` links are redirected there.
- Seniority bonus (CCIT 2026 art. 40) read as "2 % at 2 and 3 years, then one more point a year" (3 % at 4 years);
  the other reading is shown on the site as an open question.
- AMU base excludes benefits in kind (decree 2023-096 art. 9 does not list them); CNSS includes them (code art. 12).
- Published by Aconta on `monsalaire.aconta.io`; logo and colours of monsalaire kept. Links to aconta.io only in
  obvious places (header signature, footer), no pitch, and never imply Aconta does payroll: it does not (Aconta is a
  money tracker for very small businesses that replaces the notebook and the Excel file).
- Blog later on this site (not on aconta.io): every LinkedIn post of Kévin (minimum wage compared across West
  African countries, minimum wage corrected for the cost of living...) gets a durable, sourced data page and a dated
  article here. Aim: become the reference source on salaries, cited by search engines and AI assistants.
- Home: no "laws in force" badge above the title (the date is in the disclaimer); title on one line at every width,
  subtitle on one line from 700 px. A country selector inside the calculation controls (Kévin; built 13/12/2026).
- Senegal merged on 16 December 2026 (PR #6, squash `c121bcf`), production deploy checked: `/senegal` answers, the
  Togo, Benin and Gabon pages unchanged.
- Côte d'Ivoire (16 December 2026, branch `claude/pays-cote-divoire`, PR #7, merged). Rules
  `rules/ci/2026.json`, version 2026.1, XOF. No official site could be downloaded from the cloud session (dgi.gouv.ci
  timed out, the proxy refused the rest): 9 pages read in the remote browser and archived as text (`download_note`
  says so). ITS (reform of 13 September 2023, in force 1 January 2024): monthly scale on gross pay, no allowance, no
  contribution deduction, 0/16/21/24/28/32 %, then a fixed RICF by parts (5 500 F per half part, 44 000 F at 5 parts);
  corroborated by the CGI text on loidici, PwC and Deel (the ordinance's number differs: 2023-719/718/179). Parts: 1
  single, 2 married, +0.5 per child, +0.5 single parent, widowed parent as married, 5 at most. Engine fix: a widowed
  parent counted on `widowed_with_children` gets no `single_parent_extra` on top (test in `shapes.test.ts`). CNPS
  pension 6.3/7.7 % up to 3 375 000 F, floor SMIG: corroborated. Other branches (PF 5 %, maternity 0.75 %, AT 2 to
  5 %) capped at 75 000 F per the CNPS notice of January 2023, 70 000 F per CLEISS and PwC: `to_verify` with an open
  question. CMU 500 + 500 F (spouse and children not modelled). Employer payroll taxes 2.8 % local / 12 % expatriate
  (PwC alone): `to_verify`. SMIG 75 000 F (Council of Ministers notice of 21 December 2022). Overtime rates, seniority,
  transport allowance (DGI note of April 2026, not consulted) and benefits in kind not modelled. 162 tests.
- Côte d'Ivoire, second pass (17 December 2026, branch `claude/ci-complement-3soo8v`, PR #11, merged): from a session
  whose network reached cnps.ci, dgbf.ci and cotedivoirepaie.ci, added the ordinance 2023-719 text (settles the
  number), the CNPS's own rates page and its 2023 communiqué PDF, the 2025 and 2023 fiscal annex bills and eight
  guides. ITS and CNPS now `verified`; CMU per person covered (new contribution line field `per_person`, with
  `employee_flat_alone` for the employee line), overtime rates, 40 h, employer taxes and the transport allowance
  exempt up to 30 000 F (`exempt_monthly`) `corroborated`; benefits in kind items. Line ids kept, so shared links
  still work. 172 tests.
- Côte d'Ivoire, review (17 December 2026, branch `claude/revue-cote-divoire-k7`, PR to `main`, not merged; report
  `docs/revues/2026-12-17-cote-divoire.md`). Employer taxes now on the 2025 fiscal annex as adopted (the DGI's booklet,
  CGI art. 146) and working time and overtime on decree 2024-898 (which repealed decree 96-203): all `verified`, as is
  the CMU (public service portal). Transport allowance exempt up to the amount of the town, chosen under the allowance
  (Abidjan 30 000 F, Bouaké 24 000 F, elsewhere 20 000 F; new general shape `exempt_options` on a pay item, choice in
  the hash as `io.<item>`). The 70 000 F ceiling of the CNPS website is explained (pre-2023 page). Engine, every
  country: the minimum-wage warning no longer counts overtime or a one-off payment (Togo snapshot unchanged). 2026
  fiscal annex checked: nothing on wages; 2027 annex not yet published. 184 tests.
- Senegal, review (17 December 2026, branch `claude/revue-senegal-k7`, PR to `main`; report
  `docs/revues/2026-12-17-senegal.md`). Transport allowance 26 000 F now `verified` on joint committee decision n° 792
  of 23 June 2023 (scan in the collection of collective agreements) and order 11719 of 2009. The 2026 amending and 2027
  finance laws, put into force by decree, touch nothing on wages. The IPRES complementary base stays `to_verify`, its
  question names both readings and their sources. Common to every country: payslip labels wrap on phones (no table
  wider than 320 px any more); numbers such as 173,33 h localised (the overtime explanation too, with the Togo snapshot
  updated for that text only, with Kévin's approval); the page menu on tablets and phones is now a drawer from the left, half the screen
  wide (Kévin, 17 December 2026). 194 tests.
- Common defects (17 December 2026, branch `claude/defauts-communs-k7`, PR to `main`): the PDF is always laid out as
  on a desktop (`.pdf-capture` rules), so it is no longer cut on narrow screens; the category, step and "add a bonus"
  lists are drawn by the page (`src/components/ListPicker.tsx`, same keys as the country picker): no native select
  is left; Gabon's minimum-wage warning no longer counts the "overtime" pay item (base `smig`). 195 tests.
- Home on phones and tablets (17 December 2026, rebased on 19 December after #19 to #24, branch
  `claude/accueil-mobile-k7`; Kévin: overlapping, unreadable text on an iPhone). The sticky header is opaque (the
  see-through header showed the scrolling text through the logo); from 641 to 1020 px, where the table shows, detail
  rows stack label, flag and amount (amounts used to run over the next country), country names wrap ("Côte d'Ivoire"
  ran over the next rank) and a swipe stops on a whole country column; the family choice and children counter stack
  below 480 px. Phones below 640 px get the cards of #19, and #24 already wraps the home subtitle, so those parts of the
  first version were dropped. `docs/tools/check-layout.cjs` passes 90 cases out of 90 in WebKit and Chromium (iPhone SE,
  16, 16 Pro Max, Galaxy S24, S24 Ultra, A55, 320 px, iPad mini, iPad Air both ways, Galaxy Tab S9, 1440 px; light,
  dark, both languages); main without this branch failed 28. Rule for UI checks: WebKit first, not only Chrome.
- Sources (Kévin, 16 December 2026): a visitor never needs GitHub to read a source; citations link to the text's
  page on the site, GitHub links are for the code only.
- Countries (Kévin, 13 December 2026): order Benin, Gabon, Senegal, Côte d'Ivoire, one session each, merged by a
  master session. One page per country: Togo stays on `/` and `/en`, the others on `/<country>` and `/en/<country>`
  (real prerendered pages with their own title, description, canonical, hreflang, JSON-LD, sitemap entry and
  llms.txt figures). A country opens when its core rests on official texts (social contributions, wage tax base and
  scale, SMIG, working time); anything else may be published as `to_verify`, shown as such with its open question;
  a rate found in a single unsourced guide is never a rule.

## Next steps

1. Have a Togolese labour lawyer or payroll firm settle the reading of CCIT art. 40 (seniority).
2. Other regimes: civil servants (CRT pension, INAM health), self-employed (21.5 % CNSS), informal economy (19.5 %).
3. End-of-contract payments (CGI art. 21 and 22), mortgage interest deduction (art. 26-5).
4. **Full review of the tool, country by country** (Kévin, 17 December 2026), starting with Côte d'Ivoire, then
   Senegal, Gabon, Benin, Togo, the comparison home and the sources pages: prompt in `docs/PROMPT_REVUE_OUTIL.md`.
   Côte d'Ivoire reviewed (see above). Still to find there: the DGI's CGI edition (dgi.gouv.ci had an expired
   certificate), order 2020-012/MEPS and the DGI note of 24 April 2026 on the transport allowance, the Journal officiel
   text of ordinance 2023-719, the CMU decree, the interprofessional collective agreement of 1977 (seniority, grid);
   in January 2027, the 2027 fiscal annex. Then the country comparison with a purchasing-power
   correction (World Bank PPP conversion factors).
4b. Benin: find the CNSS rates decree (Social Security Code art. 24) and an official copy of the 2005 collective
   agreement; check whether a health contribution (ARCH) applies to private payslips; replace `bj-cgi-2025` by the
   DGI's 2026 edition when api.impots.bj answers. Each January: the new finance law (sgg.gouv.bj, budgetbenin.bj).
4b2. Gabon: CNSS and RMM decrees found and verified (19 December 2026). Look for a decree on overtime rates and the main sector
   collective agreements (seniority, grid). Each January: the finance law (dgi.ga lists its PDFs in
   `/wp-json/wp/v2/media`).
4b2b. Senegal: IPRES and CSS verified on the funds' portal (19 December 2026). Ask the IPRES whether the 2026 Code
   (art. 243) extends the complementary scheme to non-managers above 432 000 F; check the contribution floor (portal
   shows 57 860 F, the former SMIG); the 1970 overtime decree, the transport allowance's
   tax limit, the final text of the 2026 amending finance law; consider modelling the IPM with a rate to choose.
4b3. Done (17 December 2026): "173,33 h" in the French overtime explanation too. Kévin allowed this one update of
   the Togo snapshot: five explanation texts changed, no amount.
4c. Done (17 December 2026): every list of the controls is drawn by the page.
5. Every January: fetch the new finance law and the OTR "Cahier fiscal", check CGI art. 17 to 26 and 72 to 74, add
   `rules/tg/<year>.json` with its `valid_from` if anything changed, and a test.
6. After the Cloudflare CNAME is in place: check https://monsalaire.aconta.io, then Google Search Console (a domain property on aconta.io covers the subdomains) and
   Bing Webmaster Tools (ChatGPT search leans on Bing), submit `sitemap.xml`. Check a LinkedIn preview with the
   LinkedIn Post Inspector.
7. Articles: the section is built (see above). Next: Kévin's first LinkedIn posts as articles (minimum wage compared
   across West African countries, minimum wage corrected for the cost of living), each with its sources; one page per
   real question ("SMIG Togo 2026", "taux CNSS Togo", "barème IRPP Togo"), answer in the first sentence. Complete
   Kévin's bio (`src/content/authors/kevin.json`) and add an avatar and `sameAs` (LinkedIn) if he wants.
8. Later, not built on purpose: several authors (the `authors` collection is ready, add a JSON file each); an optional
   account (email) offered after a salary calculation to receive salary analyses, which needs a backend, consent and a
   privacy text update; a newsletter; a CMS (for now Kévin sends the content and Claude publishes it through a PR).
   Possible improvements: pagination of the articles index past about 30 articles, an article-specific cover template
   per theme.

## Working notes

- The OTR site moved to WordPress in 2026: old download links return the home page. Its PDFs are listed by
  `https://www.otr.tg/wp-json/wp/v2/media?mime_type=application/pdf`.
- Downloads and OCR must run outside the command sandbox (proxy certificate; macOS Vision returns empty pages inside
  it). `sources/tools/build_library.py` compiles `sources/tools/ocr.swift` on first use. Always check an OCR figure
  against the page image.
- Verify UI changes in the browser pane before saying they work; `html { scroll-behavior: smooth }` delays scripted
  scrolls, use `behavior: 'instant'` when taking screenshots.
- Pushing: Kévin wants every piece of work ready to be picked up by his other Claude account at any time. Commit and
  push a branch at the end of each piece of work, with this file updated, and open a PR to `main` (a merge deploys).
- Screenshots for the README: headless Chrome with `--lang=fr-FR` or `en-US` (the home page follows the device
  language on a first visit), `--force-device-scale-factor=2`, dev server running.

## Where else to look

- Session notes kept in the repository, readable by every session, cloud ones included: `docs/sessions/`.
- Shared memory on Kévin's Mac (both Claude accounts see it): `~/Codebase/General Manual Memory/projets/monsalaire.md`
  and the session notes it lists; `memoire-auto/ocr-vision-sans-tesseract.md`.
- `sources/README.md`: every rule, the text, article and page it comes from, and the open questions.
