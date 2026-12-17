# Ajouter un pays à monsalaire

Méthode suivie pour le Bénin, le Gabon (13/12/2026) et le Sénégal (16/12/2026), à reprendre telle quelle pour la Côte
d'Ivoire.
Un pays ouvre quand son cœur repose sur des textes officiels : cotisations salarié et employeur, assiette et barème
de l'impôt sur salaire, SMIG, durée du travail. Le reste peut être publié avec `status: "to_verify"`, affiché comme
tel, avec sa question ouverte. Un taux trouvé dans un seul guide non sourcé n'est jamais une règle.

Code du pays : ISO à deux lettres (`GA`, `SN`, `CI`). Adresse : `/gabon`, `/senegal`, `/cote-divoire` et `/en/...`.

## 1. Les textes (`sources/`)

1. Chercher les textes officiels en vigueur à la date du jour : code général des impôts et loi de finances de l'année
   (impôt sur salaire, taxes patronales), code de sécurité sociale et décret des taux (plafonds, risques
   professionnels), assurance maladie, décret du SMIG, code du travail (durée, heures supplémentaires), convention
   collective si elle fixe une grille ou l'ancienneté. Préférer, dans l'ordre : le site du gouvernement (secrétariat
   général du gouvernement, Journal officiel), le ministère ou l'administration concernée, puis une copie identique.
   Une édition consolidée officielle du CGI (ministère des Finances) vaut mieux que la loi d'origine scannée.
2. Pièges vus au Bénin : un hôte officiel qui ne répond pas (`api.impots.bj`), un site qui renvoie une page HTML au
   lieu du PDF (vérifier avec `file`), des pages dont le contenu se charge en JavaScript (garder alors le HTML servi,
   méthode `html`). Les téléchargements et l'OCR se lancent hors du bac à sable.
3. Ajouter chaque texte à `sources/sources.json` : `id` préfixé du code pays en minuscules (`ga-cgi-2026`),
   `country` (`"GA"`), `topic` (`tax`, `labour` ou `social`, pour la couleur sur la page Les textes), titre, éditeur,
   date, `download_url`, `downloaded_on`, `method` (`text`, `ocr` ou `html`), `used_for`, et les libellés courts
   `short_fr`, `use_fr`, `short_en`, `use_en`. Une note `download_note` dit d'où vient une copie et pourquoi.
4. Lancer `python3 sources/tools/build_library.py <ids>` hors du bac à sable : il télécharge ce qui manque, note
   l'empreinte SHA-256 et écrit la transcription page par page dans `sources/text/<id>.md`.
5. Lire les articles utiles dans la transcription, relever la page (`## Page N`), et **vérifier chaque chiffre lu par
   OCR sur l'image de la page** (`pdftoppm -r 200 -png -f N -l N`, puis regarder l'image).
6. Vérifier la loi de finances de l'année : quels articles du CGI elle modifie (au Bénin, aucun article de l'ITS).
7. Mettre à jour `sources/README.md` : la liste des textes du pays et le tableau « ce qui a été vérifié, et où ».
8. Rien d'autre à faire pour le site : chaque texte de `sources.json` a sa page (`/textes/<id>`, `/en/sources/<id>`)
   avec sa transcription, et son PDF est servi à `/sources/originals/<id>.pdf`. Dans le fichier de règles, l'`url`
   d'une source est `https://monsalaire.aconta.io/textes/<id>` (jamais un lien GitHub : les citations du simulateur
   mènent à la page du texte sur le site).

## 2. Les règles (`rules/<cc>/<année>.json`)

La forme est celle du type `Rules` de `src/engine/types.ts`, commentée champ par champ. Partir de
`rules/bj/2026.json` (plus simple) ou de `rules/tg/2026.json` (étapes d'impôt, catégories, indemnités).

- **Tout est une donnée** : taux, plafonds, barèmes, ordre des étapes de l'impôt, et chaque phrase qui nomme une loi,
  une institution ou un chiffre du pays (`texts`, `explain`, `label`, `hint`), en paires `{ "fr", "en" }`. Le moteur
  ne doit jamais contenir une constante de pays. Anglais britannique naturel, jamais traduit mot à mot.
- Chaque bloc cite `ref: { source, article, page }` et porte `status` (`verified` ou `to_verify`). Chaque libellé a
  son `label_en`. Les questions ouvertes vont dans `open_questions` et `open_questions_en`, ce qui n'est pas
  modélisé dans `not_modeled` et `not_modeled_en`.
- `checks` : les lignes du tableau de vérification de la page Les textes ; `facts` : les chiffres clés de la page
  Comprendre (le SMIG, les heures, les heures supplémentaires et l'ancienneté sont construits par le moteur).

Formes que le moteur sait déjà calculer (testées dans `src/engine/shapes.test.ts` sur des règles fictives) :

| Besoin | Où l'écrire |
|---|---|
| Plusieurs caisses (CNSS, IPRES, CSS, CNPS, CNAMGS...) | `contributions[]`, une par caisse, avec `base`, `floor`, `ceiling` |
| Un plafond différent pour une branche (prestations familiales plafonnées plus bas) | `ceiling` sur la ligne |
| Un montant fixe par mois | `employee_flat`, `employer_flat` sur la ligne |
| Un taux de risque professionnel à choisir | `work_risk` (`mode: "rate"` pour des classes, `"surcharge"` pour une majoration) et `"work_risk": true` sur la ligne |
| Une taxe patronale (VPS, CFCE, FDFP, taxe d'apprentissage...) | `employer_taxes[]`, avec ses options de taux |
| Barème mensuel ou annuel | `income_tax.period` |
| Abattement en pourcentage, plafonné en revenu ou en montant | étape `percent` avec `cap_income` ou `cap_amount` |
| Déduction des cotisations, éventuellement plafonnée | étape `contributions` |
| Charges de famille par personne (Togo) | `family: { method: "deduction" }` et étape `per_dependant` |
| Quotient familial en parts (Sénégal, Gabon) | `family: { method: "quotient", parts, cap_per_half_part }` |
| Réduction d'impôt par nombre de parts (Côte d'Ivoire, Sénégal) | `family: { method: "reduction", parts, table }` |
| Impôt forfaitaire par tranche de revenu (TRIMF...) | `income_tax.flat_taxes[]` |
| Redevance d'un mois donné (ORTB au Bénin) | `income_tax.levies[]` |
| Arrondis de la base et de l'impôt | `income_tax.rounding` |
| Treizième mois | `exceptional.method` : `annual_marginal` (Togo, Gabon) ou `average_rate` (Bénin) |
| Autre impôt sur salaire retenu au salarié, au-delà d'une franchise mensuelle, déductible de l'impôt (TCTS du Gabon) | `income_tax.wage_taxes[]` et l'étape `wage_tax` à sa place dans `steps` |
| Primes exonérées dans une limite annuelle (Gabon : 4 000 000 F) | `income_tax.exempt_bonuses` et l'étape `exempt_bonuses` |
| Enfants comptés au plus (quotient du Gabon : six) | `parts.max_children` |
| Caisse qui ne prélève rien au SMIG ou en dessous (CNAMGS) | `exempt_at_or_below` sur le régime, avec `explain_exempt` |
| Taxe patronale plafonnée (FNH, CFP du Gabon) | `ceiling` sur la taxe ; une taxe à un seul taux n'est pas proposée dans les réglages |
| Revenu minimum distinct du SMIG (RMM du Gabon) | `minimum_wage.income_minimum` (une alerte) |
| Pas de majoration d'heures supplémentaires dans les textes | `overtime.rates: []` : la section est masquée, les heures se saisissent en prime |
| Régime perçu seulement sur la part du salaire au-delà d'un seuil (retraite complémentaire IPRES du Sénégal) | `charged_above` sur le régime, avec `explain_not_charged` |
| Demi-part du conjoint sans revenus (Sénégal) | `parts.spouse_without_income` ; le champ « Conjoint sans revenus » s'affiche pour un marié |
| Veuf avec enfants compté comme un marié (Sénégal) | `parts.widowed_with_children` |
| Taxe forfaitaire due aussi pour le conjoint sans revenus (TRIMF) | `spouse_without_income: true` sur la taxe de `flat_taxes` |
| Prime hors cotisations mais imposable, avec sa propre explication (indemnité de transport) | `subject: ["tax"]` et `explain` sur l'élément de paie |
| Indemnité exonérée jusqu'à un montant mensuel, le surplus étant du salaire (transport au Sénégal) | `exempt_monthly`, `explain_exempt`, `status` et `ref` sur l'élément de paie |
| Montant exonéré qui dépend d'un lieu (prime de transport de Côte d'Ivoire : Abidjan, Bouaké, ailleurs) | `exempt_options` (le premier est le choix par défaut) et `exempt_options_label` sur l'élément de paie ; `{option}` dans `explain_exempt` |
| Règle sans texte officiel trouvé mais recoupée par plusieurs sources | `status: "corroborated"` et `also: [refs]` dans `checks` ; sources marquées `"secondary": true` dans `sources.json` |
| SMIG comparé à une partie seulement de la paie (sans heures sup ni frais) | une base dédiée (`smig`) dans le `subject` des éléments qui comptent, et `minimum_wage.compare_base: "smig"` |

Si un pays demande une forme nouvelle, l'ajouter au moteur de façon générale (jamais `if (country === ...)`), avec
un test dans `shapes.test.ts`, et relancer l'instantané du Togo : il ne doit jamais changer.

### Ce que le Gabon a appris, pour le Sénégal

- **Monnaie** : `currency` du fichier de règles (`XOF` en UEMOA, `XAF` en CEMAC) passe dans le JSON-LD et `llms.txt`.
  Le Sénégal est en `XOF`.
- **Quotient familial** : le barème s'applique à une part ; le tableau de Comprendre montre une part et ajoute la
  ligne « × parts ». Vérifier dans le CGI s'il y a un plafond par demi-part (`cap_per_half_part`, prévu et testé
  dans `shapes.test.ts`) et la règle des enfants (nombre maximum, demi-part du parent seul, veufs).
- **Réduction par parts** (Sénégal, Côte d'Ivoire) : forme `family.method: "reduction"` déjà prévue, jamais encore
  utilisée par un vrai pays ; relire son calcul sur le texte avant de s'y fier.
- **Taxes forfaitaires par tranche** (TRIMF au Sénégal) : `flat_taxes[]`, testée sur des règles fictives seulement.
- **Plafonds** : un régime plafonné (CNSS, IPRES) est déduit de l'impôt dans la limite de son plafond depuis le Gabon
  (avant, la déduction prenait toute la paie). Écrire un cas au-dessus du plafond.
- **Sites qui aident** : le site de la DGI gabonaise liste ses PDF par `/wp-json/wp/v2/media?per_page=100`
  (WordPress), comme l'OTR ; essayer la même adresse sur les sites officiels du Sénégal. Le CLEISS (cleiss.fr,
  établissement public français) publie les taux de cotisation de chaque pays au 1er janvier : bonne source de
  recoupement quand un décret manque, à marquer `to_verify`. Le Journal officiel gabonais était en panne : ne pas y
  passer trop de temps.
- **Pièges** : un PDF « introuvable » qui renvoie une page HTML (vérifier avec `file`), le site de l'OIT (NATLEX) et
  certains sites derrière une protection anti-robots (ne pas la contourner : chercher une autre copie).
- **Vérification au navigateur** : le panneau du navigateur masqué fige le rendu des onglets ; un bulletin qui
  semble ne pas suivre l'adresse doit être relu avec l'onglet affiché avant de conclure à un bogue.
- **PDF** : intercepter le téléchargement en remplaçant `HTMLAnchorElement.prototype.dispatchEvent` et
  `URL.createObjectURL` dans la page, puis lire le blob (`%PDF`, taille, lien `/URI`). Le tester avec une fenêtre de
  1440 px : plus étroite, la capture coupe la colonne Employeur (défaut connu, commun à tous les pays).

### Ce que le Sénégal a appris, pour la Côte d'Ivoire

- **Nouveaux codes** : le Sénégal a remplacé son Code du travail et son Code de la sécurité sociale en septembre 2026
  (lois 2026-18 et 2026-19). Chercher d'abord au Journal officiel de l'année en cours avant de citer un vieux code.
- **Sites** : vie-publique.sn sert les Journaux officiels en PDF (`/docs/<uuid>/JO-....pdf`, lien dans la page
  `/documents/<n>/...`), archives.sn aussi (`/api/fichiers/<uuid>?download=1`) ; la DGID publie le CGI annoté
  (`dgid.sn/storage/docs/CGI-2025.pdf`). Les noms ipres.sn et secusociale.sn ne se résolvaient pas.
- **OCR hors macOS** : `build_library.py` passe par tesseract (français) quand swiftc manque. Sur Linux :
  `apt-get install tesseract-ocr tesseract-ocr-fra`.
- **Réduction par parts** : utilisée pour la première fois par un vrai pays (CGI sénégalais art. 174), calcul relu sur
  le texte : taux appliqué à l'impôt du barème, borné par un minimum et un maximum, jamais plus que l'impôt.
- **Rien n'est renvoyé à Kévin pour vérification** (Kévin, 16/12/2026) : il n'est pas dans ces pays. Quand le texte
  officiel est introuvable, chercher jusqu'à trouver plusieurs sources publiées et indépendantes (CLEISS, presse,
  guides de paie, cabinets), les archiver dans `sources/` avec `"secondary": true`, les citer dans `also` des
  `checks`, et donner à la règle le statut `corroborated` (« recoupé » sur le site). Si elles se contredisent ou
  sont trop peu nombreuses : `to_verify`, avec la question ouverte qui nomme chaque lecture et ses sources.
- **Conventions collectives** : la convention nationale interprofessionnelle de 2019 est au Journal officiel
  n° 7414 (heures supplémentaires, ancienneté, transport). Chercher la convention de chaque pays au Journal officiel
  avant les guides.
- **Revue de code** : elle a trouvé quatre écarts avec les textes cités (assiette du régime complémentaire, plancher
  SMIG de la CSS, indemnité de transport hors cotisations, base du SMIG). Relire chaque note de bas de page de la
  source, pas seulement le tableau des taux.

## 3. Le moteur et les tests

1. Déclarer le fichier dans `RULESETS` (`src/engine/index.ts`).
2. Écrire `src/engine/<pays>.test.ts` : au moins trois bulletins calculés à la main depuis les textes (salaire bas,
   moyen, haut ; avec et sans charges de famille), le calcul détaillé en commentaire, puis les cas particuliers
   (arrondis, plafonds, treizième mois, options), un test « aucun libellé d'un autre pays » et un test du fichier de
   règles (source, article, page, statut pour chaque bloc).
3. `npm test` : les tests du Togo, dont l'instantané `togo-snapshot.test.ts`, doivent rester verts sans qu'aucune
   valeur attendue change. Ne jamais mettre à jour le fichier d'instantané pour faire passer un test.

## 4. Les pages

1. `src/countries.ts` : passer le pays à `live: true` (son `slug` et ses noms existent déjà). Les pages
   `/<slug>`, `/<slug>/comprendre`, `/<slug>/textes` et leurs versions anglaises se construisent seules, avec leur
   canonical, leur hreflang, leur JSON-LD, leur entrée dans `sitemap.xml` et leurs chiffres clés dans `llms.txt`.
2. `src/seo.ts` : ajouter le titre et la description des trois pages du pays dans `COUNTRY_META`, en français et en
   anglais (sinon la page reprend ceux du Togo).
3. Les champs de saisie s'affichent selon les règles : personnes à charge si étape `per_dependant`, situation de
   famille si quotient ou réduction, statut s'il y en a plusieurs, catégories si `categories`, épargne si les étapes
   existent, mois du bulletin s'il y a des redevances. Rien à toucher dans `Controls.tsx` pour une forme connue.
4. Mettre à jour les README (`README.md` et `README.fr.md`, ensemble), la page Conditions se met à jour seule.

## 5. Vérifier avant la PR

1. `npm test`, puis `ASTRO_TELEMETRY_DISABLED=1 npm run build`.
2. Navigateur intégré, serveur lancé depuis le worktree sur un port libre (`npx astro dev --port 3151`, via un
   `.claude/launch.json` local non commité) : bureau, téléphone 375 px, thème sombre, français et anglais. Aucune page
   plus large que l'écran, aucun libellé d'un autre pays sur les pages du pays, sélecteur de pays au clavier.
3. Togo inchangé : construire `main` à part et comparer le texte des pages togolaises construites.
4. Revue de code (`code-review` au niveau high) sur le diff, corriger ce qu'elle confirme.
5. PR vers `main` qui dit explicitement ce qui a été vérifié et ce qui ne l'a pas été. Ne pas fusionner soi-même si
   une session maîtresse s'en charge.

### Ce que la revue de la Côte d'Ivoire a appris (17/12/2026)

- **Un décret cité partout peut être abrogé** : les guides citaient encore le décret 96-203 sur la durée du travail,
  remplacé par le décret 2024-898 (son art. 36). Chercher « abrogé » et le texte le plus récent avant de citer.
- **Un projet n'est pas un texte adopté** : chercher le livret de la DGI (note de service d'entrée en vigueur, numéro
  du Journal officiel) ; des cabinets en publient des copies fidèles quand le site officiel est inaccessible.
- **Une copie retapée a ses propres coquilles** : comparer le montant mensuel et le montant annuel d'un barème, et
  chercher une deuxième copie avant de conclure.
- **Une page officielle peut être périmée** : la page Employeur de la CNPS affichait les plafonds d'avant 2023 ; une
  valeur qui contredit un communiqué plus récent se date avant de se compter comme une source qui contredit.
- **Exemples publiés** : relire leurs hypothèses (Jatè ne compte que la CMU du salarié) avant de conclure à un écart.
