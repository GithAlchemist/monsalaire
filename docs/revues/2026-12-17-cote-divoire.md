# Revue de la Côte d'Ivoire (17 décembre 2026)

Revue complète des règles `rules/ci/2026.json` (version 2026.1, vérifiée le 17/12/2026), de leurs sources, du moteur
et des pages du pays, suivant `docs/PROMPT_REVUE_OUTIL.md`. Branche `claude/revue-cote-divoire-k7`.

## Corrections

| Constat | Preuve (source, page) | Correction |
|---|---|---|
| La contribution employeur 2,8 % et 12 % reposait sur le projet d'annexe fiscale 2025 (statut « recoupé »). | Annexe fiscale à la loi de finances 2024-1109, texte adopté, livret de la DGI avec sa note n° 0071 du 7 janvier 2025 (JO n° 21 du 26/12/2024, en vigueur le 10/01/2025) : `ci-lf-2025-annexe-fiscale`, art. 16 (CGI art. 146), page 63. | Source remplacée, statut `verified`, détail des taux dans l'explication (1,2 + 0,4 + 1,2 % ; 9,2 % de plus pour un expatrié). |
| Heures supplémentaires et semaine de 40 h « recoupées » sur des guides, qui citent le décret 96-203. Ce décret est **abrogé**. | Décret n° 2024-898 du 16 octobre 2024 (`ci-decret-2024-898`, copie loidici) : art. 2 (40 h), art. 25 (majorations), art. 36 (abroge le décret de 1996). | Source remplacée, statut `verified`. La tranche à +15 % s'arrête bien à la 46e heure (la lecture « 48e heure » d'un guide est écartée). |
| Le libellé « Nuit (22 h à 5 h) » donnait des horaires qu'aucun texte trouvé ne fixe (les guides disent 21 h ou 22 h). | Décret 2024-898, art. 25 : « de nuit », sans horaires. | Libellé « Heures de nuit ». |
| Prime de transport exonérée à 30 000 F partout, alors que le montant dépend de la ville. | Annexe fiscale 2023 (projet), art. 1, page 15 : limite fixée par arrêté, 30 000 F Abidjan, 24 000 F Bouaké, 20 000 F ailleurs ; presse de 2020 sur l'arrêté n° 2020-012/MEPS (`ci-educarriere-transport-2020`) ; la CNPS reprend la limite fiscale (`ci-cnps-employeur`, « Les déductions autorisées »). | Nouveau choix « Lieu de travail » (Abidjan par défaut, Bouaké, Ailleurs) sous la prime de transport ; forme générale `exempt_options` du moteur ; le choix est dans l'adresse (`io.prime_transport`) et dans le lien du PDF. |
| Le texte de la ligne « prestations familiales » disait « plafond à vérifier » ; le tableau mettait 75 000 F contre 70 000 F sans expliquer l'écart. | Communiqué de la CNPS de janvier 2023 : plafond 75 000 F. La page Employeur du site de la CNPS donne 70 000 F **avec un SMIG de 60 000 F et un plafond de retraite de 1 647 315 F** : ce sont les chiffres d'avant 2023, repris par le CLEISS et PwC. L'exemple chiffré d'AfricaPaieRH (charges patronales 22 063 F) suppose 75 000 F. | Texte corrigé ; la question ouverte explique l'origine des 70 000 F. Le plafond reste 75 000 F, `verified`. |
| CMU « recoupée » alors que la source principale est le portail officiel de l'administration. | servicepublic.gouv.ci, page CMU (`ci-servicepublic-cmu`) ; CLEISS 2025. | Statut `verified` ; l'explication précise « enfants de moins de 21 ans ». |
| La RICF de 3,5 parts : la copie de l'ordonnance porte 27 600 F (et 196 000 F par an pour 2,5 parts). | Vérifié sur l'image de la page 2 du PDF : ce n'est pas l'OCR, c'est une coquille de cette copie retapée (elle écrit aussi « Art. 149 bis »). 330 000 F / 12 = 27 500 F ; copie loidici de l'ordonnance, CGI loidici et PwC : 27 500 F. | Valeur 27 500 F gardée ; la coquille est expliquée dans le tableau de vérification. |
| L'avertissement disait que les heures supplémentaires et la CMU de la famille ne sont pas couvertes, alors qu'elles le sont depuis la PR #11. | `rules/ci/2026.json`, `texts.disclaimer_limits`. | Texte réécrit (ce qui n'est vraiment pas couvert). |
| **Moteur, tous pays** : l'alerte SMIG comptait les heures supplémentaires et le treizième mois. Un salaire de 60 000 F avec 15 h supplémentaires ne déclenchait aucune alerte. | Le SMIG paie les heures normales du mois (décret 2024-898, art. 2 ; 173,33 h). | `payroll.ts` : la comparaison retire les heures supplémentaires et le versement exceptionnel. Instantané du Togo inchangé. |
| `notes` du fichier de règles : « le code des impôts et les textes de la CNPS n'ont pas pu être téléchargés ». | Les textes de la CNPS sont dans `sources/`. | Phrase réécrite. |

## Ce qui a changé depuis la dernière session

- Annexe fiscale 2026 (loi de finances 2025-987, `ci-lf-2026-annexe-fiscale`) : aucune mesure sur l'ITS, la RICF,
  l'article 116 ou l'article 146.
- Annexe fiscale 2027 : votée en commission le 13 novembre 2026, texte non publié ; la presse (AIP, Connection
  Ivoirienne, Koaci) ne cite aucune mesure sur les salaires. À reprendre en janvier 2027.
- SMIG : toujours 75 000 F (aucun nouveau décret trouvé).

## Bulletins recalculés à la main (tous dans `src/engine/cote-divoire.test.ts`)

| Cas | Net à la main | Moteur |
|---|---|---|
| SMIG 75 000 F, célibataire (coût employeur 89 188 F) | 69 775 F | identique |
| 120 000 F + transport 30 000 F à Abidjan | 134 740 F | identique |
| Même cas à Bouaké / ailleurs | 133 402 F / 132 510 F | identique |
| 300 000 F, célibataire | 241 600 F | identique |
| 4 000 000 F (au-dessus du plafond de retraite) | 2 810 875 F | identique |
| 10 000 000 F (tranche à 32 %) | 7 050 875 F | identique |
| 400 000 F, marié, conjoint sans revenus, 3 enfants (3,5 parts, CMU de 5 personnes) | 339 800 F | identique |
| 250 000 F, parent seul, 1 enfant (2 parts) | 215 750 F | identique |
| 300 000 F + treizième mois de 300 000 F | 459 700 F | identique |
| 200 000 F + logement fourni 50 000 F + 6 h à +15 % | 161 038 F | identique |
| Net au brut : 241 600 F voulus | brut 300 000 F | identique |

Comparaison avec des exemples publiés :

- AfricaPaieRH, 150 000 F, célibataire : net 128 050 F et charges patronales 22 063 F, **au franc près**.
- Jatè, trois exemples (250 000, 600 000 et 1 500 000 F avec 30 000 F de transport) : ITS identique au franc ; le net
  diffère de 500 F par enfant, parce que Jatè compte « la CMU du seul salarié » par hypothèse, alors que la CMU est due
  pour chaque enfant (portail de l'administration, CLEISS). Le moteur a raison.

## Vérifié dans le navigateur

- Ordinateur 1440 px, téléphone 375 px en thème sombre, français et anglais : aucune page plus large que l'écran ;
  le choix de la ville s'affiche sous la prime de transport ; montants égaux aux calculs à la main.
- Pages `/cote-divoire`, `/comprendre`, `/textes` et leurs versions anglaises ; pages des quatre nouvelles sources
  (`/textes/<id>`, `/en/sources/<id>`) : 200, aucun libellé d'un autre pays.
- Page de comparaison : ligne de la Côte d'Ivoire égale au simulateur (241 600 F à 300 000 F, 387 000 F à 500 000 F).
- Export PDF (Playwright, 1440 px) : en-tête `%PDF`, lien vers la simulation, choix de la ville compris.
- `npm test` : 184 tests ; `npm run build` : réussi.

## Ce qui reste ouvert (et comment le site le présente)

- **Prime de transport hors d'Abidjan** : statut « recoupé », question ouverte. Un guide (Jatè) cite une note de la DGI
  du 24 avril 2026 qui retiendrait 30 000 F partout ; ni cette note ni l'arrêté de 2020 n'ont été trouvés en ligne. Le
  simulateur applique le montant de la ville choisie, ce qui permet aussi de choisir 30 000 F.
- **Taux horaire des heures supplémentaires** : le décret ne le définit pas ; question ouverte (salaire de base sur
  173,33 h, comme les guides).
- **Plafond des autres branches** : 75 000 F appliqué ; question ouverte qui explique les 70 000 F encore affichés sur
  le site de la CNPS.
- Non modélisé, listé sur le site : parts particulières, abattement des retraités de plus de 70 ans, âge limite des
  enfants pour la CMU (21 ans) différent de l'ITS (27 ans), régularisation annuelle des plafonds de la CNPS, primes de
  panier et d'outillage, ancienneté et grille de la convention collective de 1977.
- Introuvables : CGI de la DGI (certificat expiré, non contourné), Journal officiel de l'ordonnance 2023-719, décret
  des taux de la CNPS, décret CMU, Code du travail de 2015, convention collective interprofessionnelle.
