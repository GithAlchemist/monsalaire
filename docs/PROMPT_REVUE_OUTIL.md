# Prompt : revue complète de monsalaire, en commençant par la Côte d'Ivoire

À coller tel quel dans une nouvelle session Claude Code, sur le dépôt `GithAlchemist/monsalaire`. En session cloud,
choisir l'environnement **`monsalaire`** : c'est lui qui ouvre l'accès aux sites officiels et aux sources de
recoupement.

---

Tu fais la **revue complète de monsalaire**, le simulateur libre de bulletin de paie de Kévin, publié par Aconta sur
https://monsalaire.aconta.io. Il couvre le Togo, le Bénin, le Gabon, le Sénégal et la Côte d'Ivoire, avec une page
d'accueil qui compare les cinq pays. L'outil va être ouvert au public et cité comme référence : chaque chiffre doit
être juste, sourcé, et dire honnêtement d'où il vient. **Commence par la Côte d'Ivoire**, le pays le plus récent et le
moins vérifié, puis le Sénégal, le Gabon, le Bénin, le Togo, et enfin ce qui est commun à tous les pays.

## Lis d'abord

Dans cet ordre :
1. `CLAUDE.md` ;
2. `docs/STATUS.md` (état, décisions de Kévin à ne pas rouvrir sans lui, notes de travail) ;
3. `docs/sessions/2026-12-16-senegal-cote-divoire.md` (dernière note de session) ;
4. `docs/AJOUTER_UN_PAYS.md` (méthode et formes du moteur, avec « Ce que le Gabon a appris » et « Ce que le Sénégal a
   appris ») ;
5. `sources/README.md` (chaque règle, son texte, son article, sa page et son statut) ;
6. pour chaque pays, `rules/<cc>/2026.json` et `src/engine/<pays>.test.ts`.

## Règles de Kévin, non négociables

- **Ne jamais renvoyer de « à vérifier » à Kévin.** Il n'est pas dans ces pays et ne peut rien vérifier. Quand un
  texte officiel est introuvable, cherche sur le web jusqu'à trouver plusieurs sources publiées et indépendantes
  (organisme public, presse, cabinets, guides de paie), archive-les dans `sources/` avec `"secondary": true` et
  cite-les dans le `also` des lignes de `checks`. Si elles concordent, le statut est `corroborated` (« recoupé »).
  Si elles se contredisent ou sont trop peu nombreuses, le statut reste `to_verify`, avec une question ouverte qui
  nomme chaque lecture et ses sources. Une valeur trouvée dans un seul guide non sourcé n'est jamais une règle.
- **Statuts** :
  - `verified` : lu dans un texte officiel ou sur le site de l'organisme lui-même ;
  - `corroborated` : au moins deux sources indépendantes concordantes, trois de préférence ;
  - `to_verify` : le reste.
- **Rien n'est inventé.** Chaque valeur cite `{ source, article, page }`. Chaque changement de règle vient avec un test
  calculé à la main, le calcul écrit en commentaire. Le moteur ne contient aucune constante de pays.
- **L'instantané du Togo** (`src/engine/togo-snapshot.test.ts`) n'est jamais mis à jour pour faire passer un test.
- **Bilingue** : chaque texte d'interface en paire `t('Français', 'English')`, en anglais britannique naturel, jamais
  traduit mot à mot. Typographie : `4 %` et `250 000 F` en français, `4%` et `250,000 F` en anglais. Aucun tiret
  cadratin ni demi-cadratin.
- **Aconta ne fait pas de paie** : ne jamais le laisser entendre.
- **Production** : chaque push sur `main` part en production. Travaille sur une branche, ouvre une PR, et **ne fusionne
  rien sans l'accord explicite de Kévin**.
- Code, commentaires et commits en anglais ; réponses à Kévin en français, concises.

## Méthode, pour chaque pays

1. **Relire chaque règle contre sa source.** Pour chaque bloc du fichier de règles (cotisations, impôt, taxes
   patronales, SMIG, durée du travail, heures supplémentaires, ancienneté, éléments de paie, `checks`, `facts`,
   `open_questions`) :
   - ouvre la transcription `sources/text/<id>.md` à la page citée ;
   - vérifie la valeur, l'article et la page ;
   - vérifie que le statut est le bon ;
   - pour un chiffre lu par OCR, regarde l'image de la page (`pdftoppm -r 200 -png -f N -l N`).
   Note chaque écart.
2. **Monter d'un cran tout ce qui n'est pas `verified`.** Cherche le texte officiel (Journal officiel, site du
   ministère, de la caisse, de la direction des impôts, loi de finances de l'année), puis des copies fidèles. Archive
   ce que tu trouves avec `python3 sources/tools/build_library.py <ids>`. Sinon, renforce le recoupement. Pense aussi
   à chercher ce qui a pu changer depuis la dernière session : loi de finances 2027, nouveau SMIG, nouveaux taux.
3. **Recalculer à la main au moins huit bulletins par pays** et les comparer au moteur :
   - au SMIG ;
   - bas salaire ;
   - salaire moyen ;
   - salaire au-dessus de chaque plafond ;
   - marié avec enfants (et conjoint sans revenus là où ça compte) ;
   - parent seul ;
   - treizième mois ;
   - avantages en nature, prime de transport et heures supplémentaires.
   Fais aussi un calcul du net au brut. Compare ensuite au moins trois cas à des exemples chiffrés publiés par des
   tiers (guides de paie, simulateurs, cabinets) : explique chaque différence, et corrige si c'est le moteur qui a
   tort. Ajoute les cas utiles aux tests.
4. **Relire les textes du pays**, en français et en anglais : explications des lignes du bulletin, page Comprendre,
   page Les textes, questions ouvertes, limites, titres SEO (`src/seo.ts`), chiffres de `llms.txt`. Aucun libellé
   d'un autre pays. Phrases justes et compréhensibles par un salarié qui n'est pas juriste.
5. **Vérifier dans le navigateur** (Playwright, voir plus bas) :
   - ordinateur 1440 px, téléphone 375 px, thème sombre, français et anglais ;
   - aucune page plus large que l'écran ;
   - montants affichés égaux au calcul à la main ;
   - export PDF (en-tête `%PDF`, lien vers la simulation) ;
   - calcul du net au brut ;
   - la ligne du pays dans la page de comparaison ;
   - les pages des sources du pays (`/textes/<id>`, `/en/sources/<id>`).
6. **Livrer.** Une branche par pays (`claude/revue-<pays>-<suffixe>`) contenant :
   - les corrections ;
   - les tests ;
   - un rapport `docs/revues/2026-12-<jj>-<pays>.md`, avec un tableau constat, preuve (source, page), correction ;
   - `docs/STATUS.md` à jour.
   Ouvre une PR, lance la revue de code (`/code-review high`) sur la PR et corrige ce qu'elle confirme.

## Côte d'Ivoire : points faibles connus, à traiter en premier

Fichiers : `rules/ci/2026.json`, `src/engine/cote-divoire.test.ts`, sources `ci-...`. Deux sessions y ont travaillé
(PR #7 et #11) : vérifie la cohérence de l'ensemble.

- **ITS** (ordonnance 2023-719) : le texte vient d'une copie de cotedivoirepaie.ci, avec des coquilles d'OCR (27 600
  au lieu de 27 500, 196 000 au lieu de 198 000). Cherche le Journal officiel (numéro spécial du 17 octobre 2023) ou
  le CGI 2026 de la DGI (dgi.gouv.ci avait un certificat expiré le 16/12 : réessaie, ne contourne jamais la
  vérification TLS). Vérifie qu'aucune annexe fiscale 2025, 2026 ou 2027 n'a changé le barème, la réduction pour
  charges de famille (RICF) ou les parts.
- **Article 116 du CGI** : exonérations non modélisées (cantine, logement plafonné...) et montant de la prime de
  transport exonérée. Aujourd'hui 30 000 F partout. Selon l'annexe 2023, c'est 30 000 F à Abidjan, 24 000 F à Bouaké
  et 20 000 F ailleurs ; une note de la DGI d'avril 2026 étendrait 30 000 F à tout le pays (citée par un seul guide).
  Tranche, ou propose une option par ville.
- **Contribution employeur** 2,8 % et 12 % : la source est le projet d'annexe fiscale 2025. Cherche le texte adopté.
- **CNPS** :
  - plafond des autres branches : 75 000 F selon le communiqué de la CNPS de 2023, 70 000 F selon le CLEISS et PwC ;
  - décret des taux ;
  - les accidents du travail sont-ils plafonnés ?
- **CMU** : décret 2014-26. Vérifie la règle du conjoint et des six enfants de moins de 21 ans. Aujourd'hui le moteur
  compte tous les enfants à charge déclarés, sans limite d'âge propre à la CMU.
- **Heures supplémentaires** : décret 96-203 et Code du travail de 2015 introuvables (droit-afrique.com ne répondait
  pas). La tranche à 15 % s'arrête-t-elle à la 46e ou à la 48e heure ? Quelle est la base du taux horaire (salaire de
  base ou salaire réel avec primes) ?
- **Treizième mois et arrondis** : aucune règle trouvée. Cherche la pratique de la DGI.
- **Non modélisés** : ancienneté et grille de la convention collective interprofessionnelle de 1977 (et ses
  avenants), avantages en nature et leurs barèmes, abattement des retraités de plus de 70 ans, parts particulières.
  Ajoute ce qui repose sur des sources suffisantes.

## Ensuite, les autres pays

- **Sénégal** :
  - taux IPRES et CSS, et assiette du régime complémentaire (tranche entre 432 000 et 1 296 000 F, ou salaire entier
    pour les seuls cadres ? les sources se partagent) ;
  - IPM (aujourd'hui non calculée ; une option de taux ?) ;
  - décret de 1970 sur les heures supplémentaires ;
  - décision de 2023 sur la prime de transport (26 000 F, connue par la presse) ;
  - grille des catégories de la convention de 2019 (l'ancienneté est estimée sur le salaire de base) ;
  - texte final de la loi de finances rectificative 2026.
- **Gabon** :
  - décret CNSS de décembre 2025 (annoncé comme n° 0487/PR/MASI) ;
  - décret du revenu minimum mensuel (RMM) de 2010 ;
  - heures supplémentaires et conventions de branche ;
  - les règles encore `to_verify` sont à monter d'un cran selon la nouvelle règle de recoupement.
- **Bénin** :
  - décret des taux CNSS ;
  - copie officielle de la convention collective de 2005 ;
  - cotisation santé éventuelle ;
  - CGI 2026 de la DGI.
- **Togo** :
  - lecture de l'article 40 de la convention collective 2026 (ancienneté) ;
  - loi de finances 2027 si elle est publiée ;
  - le Togo est la référence : rien ne change sans source.

## Commun à tous les pays

- **Page d'accueil comparative** (#9, #10) : mêmes entrées que le simulateur de chaque pays, mêmes résultats au franc
  près, ordre par part du brut conservée, aucun verdict écrit, bascule du net au brut.
- **Pages des sources** (#8) : chaque citation mène à la bonne page du bon texte ; statuts affichés justes (vérifié,
  recoupé, à vérifier) ; les sources secondaires sont marquées.
- **Fichiers générés** : `llms.txt`, `sitemap.xml`, données structurées, hreflang et canonical de chaque page.
- **Défauts connus** :
  - PDF coupé à droite sous environ 1000 px ;
  - « 173,33 h » non localisé en français ;
  - tableau du bulletin plus large que l'écran à 320 px (Gabon, Sénégal) ;
  - listes encore natives dans les contrôles (catégorie, échelon, « ajouter une prime ») alors que Kévin veut des
    listes dessinées par la page.
- **Moteur** : relis `src/engine/payroll.ts` et `tax.ts` pour les cas limites. Exemples : SMIG comparé avec les heures
  supplémentaires, TRIMF hors treizième mois, CMU quand le salaire est nul, recherche du net au brut quand le net
  n'est pas monotone.

## Outils et pièges (session cloud)

- **Réseau** : l'environnement `monsalaire` autorise notamment :
  - Sénégal : dgid.sn, vie-publique.sn, archives.sn, dgtss.gouv.sn, travail.gouv.sn ;
  - Côte d'Ivoire : cnps.ci, dgbf.ci, budget.gouv.ci, cotedivoirepaie.ci, loidici.biz ;
  - recoupement : cleiss.fr, faolex.fao.org, et des guides de paie (africapaierh.com, africarrieres.com,
    wageindicator.org, jate.ci...).
  Pour un autre site, demande à l'ajouter avec l'outil d'environnement, après `get_environment`. Ne teste pas les
  hôtes un par un. Ne désactive jamais la vérification TLS.
- **Bibliothèque** : pour un nouveau texte, ajoute une entrée dans `sources/sources.json` (`id` préfixé du code pays,
  `country`, `topic`, `method` `text`, `ocr` ou `html`, `secondary` si besoin, `download_note`, libellés courts). Si
  le fichier est déjà téléchargé, copie-le dans `sources/originals/<id>.<ext>`. Lance ensuite
  `python3 sources/tools/build_library.py <ids>`. L'OCR passe par tesseract sous Linux (`apt-get install -y
  tesseract-ocr tesseract-ocr-fra`). Un PDF à la couche texte brouillée se lit par OCR.
- **Commandes** : `npm ci`, `npm test`, `ASTRO_TELEMETRY_DISABLED=1 npm run build`, `npx astro dev --port 3151`.
  Playwright et Chromium sont installés (`require('playwright')`). Pour le PDF, intercepte `URL.createObjectURL` et
  neutralise `HTMLAnchorElement.prototype.click` et `dispatchEvent` dans la page.
- **GitHub** : seul `gh api` (REST) fonctionne. La suppression de branches est refusée par le proxy : signale-les à
  Kévin. Aperçus Vercel : outils Vercel (`list_deployments`, `web_fetch_vercel_url`), projet `monsalaire`, équipe
  `githalchemist`.
- **Mises en page de PDF** : beaucoup de sites officiels mettent leurs textes en deux colonnes. Utilise `pdftotext`
  sans `-layout` pour lire un article d'un seul tenant.

## À rendre à Kévin, pour chaque pays, avant toute fusion

- Le lien de la PR et le lien de l'aperçu Vercel.
- La liste des corrections faites, avec leur source.
- Ce qui reste ouvert, et comment c'est présenté sur le site (statut et question ouverte).
- Une question à la fin, sur sa propre ligne : fusionner ou non.

En fin de session :
- `docs/STATUS.md` et `docs/PROMPT_SESSION_SUIVANTE.md` à jour ;
- une note de session dans `docs/sessions/` ;
- tout poussé sur la branche.
