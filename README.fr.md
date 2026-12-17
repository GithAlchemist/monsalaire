<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/lockup-dark.png">
    <img src="public/brand/lockup.png" alt="monsalaire · Les salaires en perspective" width="520">
  </picture>
</p>

<p align="center"><b>Les salaires en perspective.</b> Votre bulletin de paie au Togo, au Bénin, au Gabon, au Sénégal et en Côte d'Ivoire, calculé sous vos yeux. Par <a href="https://aconta.io">Aconta</a>.</p>

<p align="center">
  <a href="https://monsalaire.aconta.io"><b>Ouvrir le simulateur : monsalaire.aconta.io</b></a><br>
  <a href="README.md">English</a> · <b>Français</b>
</p>

<p align="center">
  <a href="LICENSE"><img alt="Licence MIT" src="https://img.shields.io/badge/licence-MIT-0d4f37?style=flat-square"></a>
  <img alt="119 tests" src="https://img.shields.io/badge/tests-119%20r%C3%A9ussis-0d6b47?style=flat-square">
  <a href="sources/README.md"><img alt="Règles vérifiées le 4 novembre 2026" src="https://img.shields.io/badge/r%C3%A8gles%20v%C3%A9rifi%C3%A9es-2026--11--04-e9b730?style=flat-square"></a>
  <a href="sources/README.md"><img alt="21 textes officiels, 1 166 pages" src="https://img.shields.io/badge/textes%20officiels-21%20%C2%B7%201166%20pages-c8102e?style=flat-square"></a>
  <img alt="Togo, Bénin, Gabon, Sénégal et Côte d'Ivoire" src="https://img.shields.io/badge/pays-Togo%20%C2%B7%20B%C3%A9nin%20%C2%B7%20Gabon%20%C2%B7%20S%C3%A9n%C3%A9gal%20%C2%B7%20C%C3%B4te%20d'Ivoire-209b44?style=flat-square">
  <img alt="Français et anglais" src="https://img.shields.io/badge/langues-FR%20%C2%B7%20EN-14201a?style=flat-square">
</p>

<p align="center">
  <b>Tapez un salaire. Regardez le bulletin se construire.</b><br>
  Cotisations, impôt, net à payer et coût employeur se recalculent à chaque chiffre,<br>
  et chaque ligne renvoie à l'article et à la page du texte de loi d'où elle vient.
</p>

<br>

<p align="center">
  <img src="docs/screenshots/home-fr.png" alt="Le simulateur : les paramètres à gauche, le bulletin en direct à droite" width="100%">
</p>

## Pourquoi

Au Togo, au Bénin, au Gabon, au Sénégal comme en Côte d'Ivoire, la plupart des gens découvrent leur vrai salaire en recevant leur premier bulletin. Les calculateurs en
ligne, quand ils existent, donnent un chiffre sans dire d'où il vient, et appliquent souvent les taux d'un autre pays.

**monsalaire** fait l'inverse : un vrai moteur de paie, construit uniquement à partir des textes de chaque pays,
qui tourne dans votre navigateur et montre son raisonnement. Demandez 400 000 F net, il vous donne le salaire de base à
négocier. Touchez une ligne, il vous dit pourquoi, avec l'article et la page.

## Ce qu'il fait

| | |
|---|---|
| **Cinq pays** | Le Togo (`/`, `/en`), le Bénin (`/benin`, `/en/benin`), le Gabon (`/gabon`, `/en/gabon`), le Sénégal (`/senegal`, `/en/senegal`) et la Côte d'Ivoire (`/cote-divoire`, `/en/cote-divoire`), chacun avec ses règles, ses textes et ses pages. Le pays se choisit dans les paramètres du calcul, vos montants suivent. |
| **Bulletin en direct** | Brut, cotisations sociales, impôt, net à payer et coût employeur, recalculés à chaque frappe. Togo : CNSS, AMU et IRPP. Bénin : CNSS, impôt mensuel sur les salaires (ITS), redevance ORTB et versement patronal (VPS). Gabon : CNSS, CNAMGS, taxe complémentaire sur salaires (TCTS), IRPP au quotient familial, prélèvements FNH et CFP de l'employeur. Sénégal : IPRES (régime général et complémentaire), CSS, impôt sur le revenu (IR) avec sa réduction pour charges de famille, TRIMF et contribution forfaitaire de l'employeur (CFCE). Côte d'Ivoire : CNPS, CMU, impôt sur les traitements et salaires (ITS) avec sa réduction pour charges de famille (RICF), et impôts sur salaires de l'employeur. |
| **Du brut au net, du net au brut** | Tapez le net voulu : le moteur trouve le salaire de base à demander, au franc près. |
| **Tout ce qu'il y a sur un vrai bulletin** | Primes et indemnités, avantages en nature, heures sup aux cinq taux, treizième mois imposé selon la loi de chaque pays, prime d'ancienneté, primes de panier et frais de mission (Togo), avances. |
| **La convention collective togolaise de 2026** | Catégories E1 à C4 et leurs minimums, ancienneté sur le minimum de la catégorie, alerte sous le minimum. |
| **Famille et épargne** | Togo : conjoint, enfants et autres personnes à charge (6 au plus), épargne retraite et assurance vie, exonération des apprentis. L'ITS béninois ne tient pas compte des charges de famille. Gabon : quotient familial en parts, six enfants au plus, et primes exonérées jusqu'à 4 000 000 F par an. Sénégal : réduction d'impôt selon les parts (mariage, enfants, conjoint sans revenus), 5 parts au plus. Côte d'Ivoire : réduction d'impôt d'un montant fixe selon les parts (mariage, enfants, parent seul), 5 parts au plus. |
| **Expliqué** | Une page Comprendre : où va chaque franc, l'impôt pas à pas, les cotisations et ce qu'elles financent. |
| **Sourcé** | 82 textes officiels, pages d'organismes publics et publications de recoupement (13 pour le Togo, 8 pour le Bénin, 14 pour le Gabon, 20 pour le Sénégal, 27 pour la Côte d'Ivoire) archivés dans le dépôt, transcrits page par page ; chaque règle cite `{ source, article, page }`, et une règle encore à vérifier le dit. |
| **Confidentiel** | Ni compte, ni serveur, ni cookie. Les montants saisis ne quittent pas le navigateur ; seules les pages vues et leur vitesse sont comptées, de façon anonyme et sans cookie (Vercel Web Analytics et Speed Insights). Un lien partagé contient la simulation. |
| **Articles** | Des articles datés et sourcés sur les salaires au Togo, au Bénin, au Gabon, au Sénégal, en Côte d'Ivoire et en Afrique francophone (SMIG, impôt, comparaisons entre pays), avec un flux RSS par langue. |
| **Bilingue** | Français et anglais, site et bulletin. Thème clair ou sombre, pensé pour le téléphone, prêt à imprimer. |

<p align="center">
  <img src="docs/screenshots/understand-fr.png" alt="La page Comprendre : du coût employeur au net, et où vont 100 F" width="100%">
</p>

## Chaque chiffre a sa source

La loi est une donnée, pas du code. Trois couches séparées, pour qu'une nouvelle loi de finances ne touche jamais au
moteur :

```mermaid
flowchart LR
  A["sources/<br/>21 textes officiels<br/>+ transcriptions page par page"] -->|"cités par<br/>{ source, article, page }"| B["rules/&lt;pays&gt;/2026.json<br/>taux, barèmes, planchers,<br/>grilles, dates d'effet"]
  B -->|"lus par"| C["src/engine/<br/>computePayslip()<br/>baseForTargetNet()"]
  C --> D["Bulletin en direct<br/>FR · EN"]
```

Quelques règles ([tableaux complets](sources/README.md)). Togo, vérifiées le 4 novembre 2026 :

| Règle | Valeur | Texte |
|---|---|---|
| CNSS | 4 % salarié, 17,5 % employeur ; sans plafond ; jamais sous le SMIG | Décret 2012-038, art. 1 à 3 · Code de sécurité sociale, art. 12 |
| AMU | 5 % salarié, 5 % employeur | Décret 2023-096, art. 12 et 29 |
| IRPP | abattement de 28 %, 10 000 F par personne à charge et par mois, barème de 0 à 35 % | CGI 2025, art. 26, 72, 73, 74 |
| SMIG | 52 500 F par mois | Arrêté 3790 du 31 décembre 2022 |
| Heures sup | +20 %, +40 %, +65 %, +100 % ; taux horaire = (base + sursalaire) / 173,33 | Convention collective 2026, art. 36 |

Bénin, vérifiées le 13 décembre 2026 :

| Règle | Valeur | Texte |
|---|---|---|
| CNSS | 3,6 % salarié ; employeur 6,4 % pensions, 9 % prestations familiales, 1 à 4 % risques professionnels ; sans plafond | Page des taux de la CNSS · projet de code de 1996, art. 22 · Code de sécurité sociale, art. 22 |
| ITS | barème mensuel : 0 % jusqu'à 60 000 F, puis 10 %, 15 %, 19 %, 30 % au-delà de 500 000 F ; aucune déduction | CGI 2025, art. 122 à 125 et 514 |
| VPS | 4 % (2 % pour l'enseignement privé), même base que l'ITS | CGI 2025, art. 191 à 194 |
| SMIG | 52 000 F par mois | Décret 2022-692 du 7 décembre 2022 |
| Heures sup | au moins +12 %, +35 %, +50 %, +100 % | Code du travail, art. 147 |

Gabon, vérifiées le 17 décembre 2026 (montants en francs CFA d'Afrique centrale, XAF) :

| Règle | Valeur | Texte |
|---|---|---|
| CNSS | 5 % salarié ; employeur 11 % pensions, 5 % prestations familiales, 2 % risques professionnels ; plafond 1 500 000 F par mois | Décret n° 0487/PR/MASI du 18 décembre 2025, art. 2 à 4 |
| CNAMGS | 2 % salarié, 4,1 % employeur ; plafond 2 500 000 F ; rien au niveau du SMIG | Décret 578 de 2016, art. 2 à 6 |
| TCTS | 5 % du salaire du mois, après cotisations, au-delà de 150 000 F | CGI 2025, art. 346 à 351 |
| IRPP | annuel ; moins les cotisations, la TCTS et 20 % (10 000 000 F au plus) ; quotient familial ; barème de 0 à 35 % par part ; primes exonérées jusqu'à 4 000 000 F par an | CGI 2025, art. 91 à 94 et 168 à 174 |
| Prélèvements de l'employeur | FNH 3 % et CFP 0,5 %, dans la limite du plafond CNSS | Loi de finances rectificative 2026 · loi de finances 2017, art. 5 à 12 |
| SMIG | 80 000 F par mois ; revenu minimum mensuel (RMM) 150 000 F, sans heures sup ni primes exceptionnelles | Décret 855 du 9 novembre 2006 · Décret 0127 du 22 avril 2010, art. 2 et 3 |
| Heures sup | aucun taux national, fixé par chaque convention de branche : saisies en montant (recoupé) | Code du travail 2021, art. 196 et 197 · AfricaPaieRH · Labour Rights Index |

Sénégal, vérifiées le 16 décembre 2026 (montants en francs CFA d'Afrique de l'Ouest, XOF) :

| Règle | Valeur | Texte |
|---|---|---|
| IPRES (retraite) | régime général 5,6 % salarié, 8,4 % employeur, plafond 432 000 F ; régime complémentaire 2,4 % et 3,6 % sur le salaire jusqu'à 1 296 000 F quand il dépasse 432 000 F (à vérifier) | CLEISS · Code de la sécurité sociale 2026, art. 73, 243 |
| CSS | à la charge de l'employeur : prestations familiales 7 %, accidents du travail 1 %, 3 % ou 5 % ; plafond 63 000 F par mois (à vérifier) | CLEISS · Code de la sécurité sociale 2026, art. 73 |
| Impôt sur le revenu (IR) | annuel ; moins 30 % (900 000 F au plus) ; barème de 0 à 43 % ; réduction pour charges de famille de 10 % à 45 % de l'impôt selon les parts | CGI 2025, art. 168, 173, 174, 182 |
| TRIMF | de 900 F à 36 000 F par an selon le revenu brut annuel, due aussi pour le conjoint sans revenus | CGI 2025, art. 276, 282 |
| CFCE | 3 % de la rémunération brute, à la charge de l'employeur | CGI 2025, art. 263 à 267 |
| SMIG | 370,526 F de l'heure, 64 223 F par mois | Décret 2023-1710 du 7 août 2023 |
| Heures sup | majorations renvoyées aux conventions collectives et à un décret non trouvé : saisies en montant | Code du travail 2026, art. 244 |
| Assurance maladie (IPM) | taux propre à chaque institution : non comprise | Code de la sécurité sociale 2026, art. 267, 268 |

Côte d'Ivoire, vérifiées le 16 décembre 2026 (montants en francs CFA d'Afrique de l'Ouest, XOF) :

| Règle | Valeur | D'où elle vient |
|---|---|---|
| CNPS (retraite) | 6,3 % salarié, 7,7 % employeur, plafond 3 375 000 F par mois, assiette jamais sous le SMIG | Communiqué CNPS de janvier 2023 · CLEISS · PwC |
| CNPS (autres branches) | employeur seul : prestations familiales 5 %, maternité 0,75 %, accidents du travail 2 à 5 % ; plafond 75 000 F (70 000 F pour le CLEISS et PwC : à vérifier) | Communiqué CNPS de janvier 2023 · CLEISS · PwC |
| CMU (santé) | 1 000 F par mois, moitié chacun ; conjoint et enfants non compris | Service public · CLEISS |
| Impôt sur les salaires (ITS) | mensuel, sur le brut sans abattement ; barème de 0 à 32 % ; réduction fixe selon les parts (RICF), 5 500 F par demi-part | CGI art. 119 bis et 120 (loidici) · PwC · Deel |
| Impôts de l'employeur | 2,8 % pour un salarié local, 12 % pour un expatrié (à vérifier) | PwC |
| SMIG | 75 000 F par mois | Conseil des ministres du 21 décembre 2022 |
| Heures supplémentaires | majorations non trouvées dans une source citable : saisies en montant | |

Quand un texte admet deux lectures, le simulateur le dit et indique son choix. Rien n'est repris du calculateur
d'un autre pays.

## Démarrer

```bash
git clone https://github.com/GithAlchemist/monsalaire.git
cd monsalaire
npm install
npm run dev        # http://localhost:3150
npm test           # 119 tests : cas calculés à partir des textes des trois pays, instantané du Togo, formes du moteur
npm run build      # site statique dans dist/, prêt pour n'importe quel hébergeur
```

Utiliser le moteur seul :

```ts
import { computePayslip, rulesFor, emptyInput } from './src/engine';

const slip = computePayslip(
  { ...emptyInput(), baseSalary: 300000, spouses: 1, children: 2 },
  rulesFor('2026-11-04', 'TG'),
  'fr',
);
slip.netPay;      // 270255
slip.incomeTax;   // 2745

const benin = computePayslip({ ...emptyInput(), baseSalary: 80000 }, rulesFor('2026-12-13', 'BJ'), 'fr');
benin.netPay;     // 75120
benin.incomeTax;  // 2000 (ITS)
```

## Organisation

```
rules/tg/2026.json        la loi en données, Togo : chaque valeur avec sa source, son article et sa page
rules/bj/2026.json        la loi en données, Bénin
sources/                  la bibliothèque : originals/ (PDF), text/ (transcriptions), sources.json, tools/
src/engine/               le moteur de paie en TypeScript pur et ses tests
src/pages/                routes Astro, sitemap.xml, llms.txt et les flux RSS des articles
src/views/                Simulateur, Comprendre, Les textes, Conditions (React)
src/components/           paramètres, bulletin, graphiques, en-tête et pied de page
src/content/articles/     les articles, en Markdown : fr/<slug>.md et en/<slug>.md
src/content/authors/      les auteurs des articles (un fichier JSON chacun)
src/blog/                 la rubrique Articles : thèmes, pages, règles de construction pour les images et le texte
src/assets/articles/      couvertures et images des articles (optimisées à la construction)
```

Le site a cinq rubriques, dans les deux langues : `/` et `/en` (simulateur), `/comprendre` et `/en/understand`,
`/articles` et `/en/articles`, `/textes` et `/en/sources`, `/conditions` et `/en/terms`. Le Bénin, le Gabon, le
Sénégal et la Côte d'Ivoire ont leur simulateur, leur page Comprendre et leurs textes sous `/benin`, `/gabon`, `/senegal`, `/cote-divoire` et `/en/...`. Ajouter un pays :
[`docs/AJOUTER_UN_PAYS.md`](docs/AJOUTER_UN_PAYS.md). Pour publier un article :
[`docs/PUBLIER_UN_ARTICLE.md`](docs/PUBLIER_UN_ARTICLE.md).

## Feuille de route

- [x] Togo, secteur privé, régime général : CNSS, AMU, IRPP, convention collective 2026
- [x] Bibliothèque juridique : 13 textes officiels, transcrits page par page
- [x] **Bénin**, secteur privé, régime général : CNSS, ITS, redevance ORTB, VPS (8 textes), et un moteur qui décrit chaque pays par son fichier de règles
- [x] **Gabon**, secteur privé, régime général : CNSS, CNAMGS, TCTS, IRPP au quotient familial, FNH et CFP (9 textes)
- [x] **Sénégal**, secteur privé, régime général : IPRES, CSS, IR avec la réduction pour charges de famille, TRIMF et CFCE (8 textes)
- [x] **Côte d'Ivoire**, secteur privé, régime général : CNPS, CMU, ITS avec la RICF, impôts de l'employeur (9 textes et publications)
- [x] Français et anglais
- [x] Articles datés et sourcés, classés par thème, avec flux RSS et données structurées pour les moteurs de recherche et les assistants IA
- [ ] Agents publics (CRT, INAM), indépendants et économie informelle
- [ ] Indemnités de fin de contrat (retraite, licenciement)
- [ ] **D'autres pays** : Burkina Faso et Ghana
- [ ] **Comparer les pays** : le même revenu, net d'impôt, corrigé du coût de la vie (parité de pouvoir d'achat)

## Contribuer

La contribution la plus précieuse est une correction appuyée sur un texte. Un taux a changé, une règle est fausse,
un cas manque ? [Signalez une règle](https://github.com/GithAlchemist/monsalaire/issues/new?template=rule-error.yml)
avec le texte (lien, article, date). Les règles sont des données : la plupart des corrections tiennent en une
modification du JSON et un test.

Lisez [CONTRIBUTING.md](CONTRIBUTING.md) pour installer le projet, ajouter un pays ou mettre à jour les règles d'une
nouvelle année.

## Avertissement

monsalaire donne une simulation indicative pour un salarié du secteur privé au régime général. Elle ne remplace ni
le bulletin de votre employeur, ni l'avis d'un professionnel.

## Licence

[MIT](LICENSE). Les textes de loi archivés sont des documents publics de la République togolaise, de la République
du Bénin, de la République gabonaise et de la République du Sénégal ; quelques pages sont gardées telles que leurs sites les publient (la page des
taux de la CNSS du Bénin, la copie de la convention collective béninoise de 2005 publiée par WageIndicator, les pages du
CLEISS sur les cotisations au Gabon et au Sénégal, et les copies de deux textes gabonais signalées dans `sources/sources.json`).

<p align="center"><sub>Pour tous ceux qui se sont un jour demandé où passait leur salaire.</sub></p>
