# Note de session : Sénégal et Côte d'Ivoire (16 et 17 décembre 2026)

Session cloud (Claude Code sur claude.ai, compte de Kévin), lancée depuis l'application mobile. Une autre session
(« duet ») a travaillé en parallèle sur la Côte d'Ivoire, les sources sur le site et la page de comparaison.

## Ce qui a été fait

- **Sénégal**, PR #6, fusionnée le 16/12. Règles `rules/sn/2026.json` :
  - impôt sur le revenu annuel (abattement de 30 % plafonné à 900 000 F, barème de 0 à 43 %, réduction pour charges de
    famille par parts), TRIMF, CFCE 3 % ;
  - SMIG 64 223 F, durée de 40 h ;
  - heures supplémentaires et ancienneté tirées de la convention collective nationale interprofessionnelle de 2019,
    publiée au Journal officiel n° 7414 du 10 avril 2021 ;
  - prime de transport de 26 000 F exonérée ;
  - IPRES et CSS au statut « recoupé ».
  18 sources, dont 7 secondaires.
- **Nouveau statut de règle `corroborated`** (« recoupé » / « cross-checked ») : aucun texte officiel trouvé en ligne,
  mais plusieurs sources publiées et indépendantes concordent. Elles sont archivées (`"secondary": true` dans
  `sources/sources.json`) et citées dans le `also` des lignes du tableau de vérification. Origine : la règle de Kévin
  ci-dessous.
- **Côte d'Ivoire**. La version de l'autre session a été fusionnée (#7). Cette session l'a complétée par la PR #11,
  fusionnée le 17/12, avec :
  - le texte de l'ordonnance 2023-719 (ITS « vérifié ») ;
  - la page et le communiqué de la CNPS (taux « vérifiés ») ;
  - la CMU par personne couverte ;
  - les heures supplémentaires, la semaine de 40 h, la contribution employeur et la prime de transport exonérée
    jusqu'à 30 000 F (statut « recoupé »).
  Les identifiants de lignes ont été gardés, pour que les liens déjà partagés marchent toujours.
- **Formes ajoutées au moteur, générales** :
  - `charged_above` (régime perçu sur une tranche) ;
  - `parts.spouse_without_income` et `parts.widowed_with_children` ;
  - `spouse_without_income` sur une taxe forfaitaire ;
  - `explain` et `exempt_monthly` sur un élément de paie ;
  - une base `smig` ;
  - `per_person` sur une ligne de cotisation (avec `employee_flat_alone`).
  Toutes sont documentées dans `docs/AJOUTER_UN_PAYS.md`. L'instantané du Togo n'a pas bougé. 172 tests.
- `sources/tools/build_library.py` passe par tesseract quand swiftc manque (sessions cloud sous Linux).

## Règle posée par Kévin (16/12/2026)

> Kévin ne peut rien vérifier lui-même dans ces pays. Ne jamais lui renvoyer de « à vérifier » : chercher sur le web
> jusqu'à trouver assez de sources concordantes, les archiver et les citer. Si on ne trouve pas assez, le dire
> clairement sur le site, pour que les contributeurs corrigent par PR une fois l'outil ouvert.

## Environnement cloud

- Les sites officiels sont bloqués par défaut. Un environnement personnel **`monsalaire`** a été créé ; il autorise
  les sites officiels du Sénégal et de la Côte d'Ivoire, le CLEISS, FAOLEX, plusieurs guides de paie et la presse
  sénégalaise. Une session cloud sur ce dépôt doit le choisir.
- Ce qui reste injoignable :
  - certificat TLS expiré : dgi.gouv.ci et sgg.gouv.ci (ne jamais désactiver la vérification) ;
  - nom qui ne se résout pas : ipres.sn et secusociale.sn ;
  - erreurs d'accès : droit-afrique.com et agp.africanlii.org (502 le 16/12) ;
  - le proxy refuse les suppressions de branches.

## Ce qui reste ouvert

- Sénégal :
  - textes des taux IPRES et CSS (le nouveau Code de la sécurité sociale les renvoie à des arrêtés) ;
  - assiette du régime complémentaire (tranche ou salaire entier, cadres seulement ?) ;
  - décret de 1970 sur les heures supplémentaires ;
  - décision de 2023 sur la prime de transport ;
  - IPM non calculée ;
  - grille des catégories (l'ancienneté est estimée sur le salaire de base).
- Côte d'Ivoire :
  - CGI 2026 officiel (exonérations de l'art. 116, art. 146) ;
  - Code du travail de 2015 et décret 96-203 ;
  - décret CMU ;
  - convention collective interprofessionnelle (ancienneté, grille) ;
  - plafond des autres branches de la CNPS (75 000 F selon la CNPS, 70 000 F selon le CLEISS et PwC).
- Revue de code non lancée sur la PR #11 (limite d'usage atteinte).
- Branches à supprimer à la main sur GitHub : `claude/pays-cote-divoire-3soo8v` et `claude/pays-cote-divoire`, toutes
  deux fusionnées ou remplacées.

## Suite

Revue complète de l'outil, pays par pays, en commençant par la Côte d'Ivoire : `docs/PROMPT_REVUE_OUTIL.md`.
