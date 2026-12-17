# Prompt de la session suivante : monsalaire

Tu reprends **monsalaire** (`~/Codebase/monsalaire`, dépôt public `GithAlchemist/monsalaire`, licence MIT), le
simulateur de bulletin de paie de Kévin, au Togo, au Bénin, au Gabon, au Sénégal et en Côte d'Ivoire, avec une page
d'accueil qui compare les cinq pays. Slogan : « Les salaires en perspective. » / « Salaries in
perspective. ». Kévin travaille avec deux comptes Claude sur le même Mac et n'est pas sûr de garder l'abonnement perso :
cette session doit pouvoir être reprise à tout moment, par n'importe lequel des deux.

Lis d'abord, dans cet ordre : `CLAUDE.md`, `docs/STATUS.md` (état, décisions, notes de travail), `sources/README.md`
(chaque règle, son texte, son article et sa page), puis la fiche mémoire
`~/Codebase/General Manual Memory/projets/monsalaire.md` et la dernière note de session qu'elle cite.

## Prochaine session : la revue complète de l'outil

**Prompt prêt à coller : `docs/PROMPT_REVUE_OUTIL.md`**. Revue pays par pays, en commençant par la Côte d'Ivoire,
puis le Sénégal, le Gabon, le Bénin, le Togo et ce qui est commun. Dernière note de session :
`docs/sessions/2026-12-16-senegal-cote-divoire.md`.

**Règle de Kévin (16/12/2026)** : ne jamais lui renvoyer de « à vérifier ». Chercher jusqu'à trouver plusieurs
sources concordantes, les archiver (`"secondary": true`) et les citer (statut `corroborated`, « recoupé ») ; sinon,
le dire clairement sur le site.

État au 17/12/2026 : Sénégal (#6) et Côte d'Ivoire (#7, complétée par #11) fusionnés et en ligne ; sources
consultables sur le site (#8) ; accueil comparatif des cinq pays (#9, #10). En session cloud, choisir l'environnement
`monsalaire` (accès aux sites officiels).

Revue en cours (17/12/2026) : Côte d'Ivoire (#13), Sénégal (#14), défauts communs (#15, #16) fusionnés. **Gabon**
revu (PR #17, non fusionnée, rapport `docs/revues/2026-12-17-gabon.md`) : décrets CNSS 0487/PR/MASI de 2025 et RMM
0127 de 2010 trouvés au Journal officiel (sa recherche marche : POST `/recherche`, champ `smallSearch`), heures
supplémentaires recoupées (aucun taux national). Restent : Bénin, Togo, puis la partie commune.

## Où on en est (historique, fin du 04/11/2026)

- Tout est sur `main` et poussé. Pas de déploiement : **ne pas déployer sur Vercel sans que Kévin le demande**
  (`vercel.json` est prêt : toutes les adresses renvoient vers `index.html`).
- Moteur TypeScript pur (`src/engine/`), règles en données (`rules/tg/2026.json`, version 2026.2, vérifiées le
  04/11/2026 sur 13 textes officiels archivés dans `sources/`), 32 tests verts.
- Site bilingue (`src/i18n.tsx`) : `/`, `/comprendre`, `/textes`, `/conditions` en français ; `/en`, `/en/understand`,
  `/en/sources`, `/en/terms` en anglais. L'accueil est compact et s'arrête au bulletin (avertissement d'une ligne qui se
  déroule), puis le footer de projet libre.
- **Logo** (dernier travail de la session) : celui de Kévin, l'Afrique avec trois barres et un arc, le logotype
  « monsalaire » au point du i doré, le slogan et un filet vert, or, rouge. Original : `docs/brand/logo-original.png`.
  Découpes : `public/brand/` (`symbol`, `wordmark`, `lockup`, chacun avec une version `-dark` où le vert foncé devient
  crème), icônes `public/favicon-64.png`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`. Le logo est centré dans
  l'en-tête sur téléphone, à gauche sur ordinateur. Police des titres : Outfit (la plus proche de celle du logo),
  corps en Geist, chiffres en Geist Mono. Couleurs reprises du logo : vert foncé `#073f2a`, vert `#209b44`, or
  `#f5b102`, rouge `#e60514`.
- README bilingue (`README.md` en anglais, `README.fr.md`) avec le logo, des captures (`docs/screenshots/`), le schéma
  des trois couches et la feuille de route ; `CONTRIBUTING.md` ; modèles de tickets (règle fausse, nouveau pays, bug).

- **Passage à Astro** (même jour, plus tard) : chaque adresse est une vraie page HTML construite à l'avance, puis
  l'application React prend le relais. Métadonnées par page, hreflang, aperçus LinkedIn (`public/og-fr.png`,
  `og-en.png`, générés par `docs/brand/og/render.sh`), données structurées, `sitemap.xml`, `robots.txt`, `llms.txt`
  généré depuis les règles, page 404. Domaine prévu : `monsalaire.aconta.io`.
- **Signature « par Aconta »** à côté du logo (ordinateur), en bas du pied de page et une colonne « Autres projets »
  vers aconta.io, liens marqués `utm_source=monsalaire`. Aconta ne fait pas de paie : ne jamais le laisser entendre,
  pas d'argumentaire (Kévin, 04/11).

- **Rubrique Articles** (04/11, branche `claude/admiring-lamport-pdtaas`, PR vers `main`) : articles en Markdown dans
  `src/content/articles/fr|en/`, pages `/articles`, thèmes, flux RSS, données structurées, règles d'images vérifiées à
  la construction, article d'exemple sur le SMIG. **Pour publier un article : `docs/PUBLIER_UN_ARTICLE.md`.** On ne
  pousse plus sur `main` directement (chaque push part en production) : branche, PR, puis fusion.

- **Bénin et moteur multi-pays** (13/12/2026, branche `claude/pays-benin-177b2e`, PR vers `main` fusionnée par la
  session maîtresse) : chaque pays est décrit par son fichier de règles (`rules/<cc>/<année>.json`, forme dans
  `src/engine/types.ts`), le moteur ne contient plus aucune constante de pays. Le Togo est identique au franc
  (instantané `src/engine/togo-snapshot.test.ts`, à ne jamais mettre à jour pour faire passer un test). Bénin :
  CNSS, ITS mensuel, redevance ORTB, VPS, SMIG 52 000 F, 8 textes dans `sources/` (identifiants `bj-...`). Pages
  `/benin` et `/en/benin`, sélecteur de pays dans les paramètres du calcul. **Pour ajouter un pays :
  `docs/AJOUTER_UN_PAYS.md`, pas à pas.**

- **Gabon** (13/12/2026, branche `claude/pays-gabon-25628c`, PR vers `main` fusionnée par la session maîtresse) :
  CNSS 5 % et 11 + 5 + 2 % plafonnés à 1 500 000 F (**à vérifier** : taux publiés par le CLEISS, décret de décembre 2025
  introuvable), CNAMGS 2 % et 4,1 % plafonnés à 2 500 000 F et rien au SMIG, TCTS 5 % au-delà de 150 000 F, IRPP annuel
  au quotient familial avec primes exonérées jusqu'à 4 000 000 F par an, FNH 3 % et CFP 0,5 % (employeur), SMIG
  80 000 F, alerte RMM 150 000 F (à vérifier). Monnaie XAF. Pas de majoration d'heures supplémentaires trouvée : la
  section est masquée, les heures se saisissent comme une prime. 9 textes (606 pages), identifiants `ga-...`.

- **Sénégal** (16/12/2026, branche `claude/hopeful-mayer-3soo8v`, PR vers `main` **non fusionnée** : Kévin veut voir
  l'aperçu Vercel, les taux et les points à vérifier avant d'accepter). IR annuel (abattement 30 % plafonné à
  900 000 F, barème 0 à 43 %, réduction pour charges de famille par parts), TRIMF, CFCE 3 %, SMIG 64 223 F, nouveaux
  Code du travail et Code de la sécurité sociale de septembre 2026. IPRES (5,6 % et 8,4 % jusqu'à 432 000 F,
  complémentaire 2,4 % et 3,6 % entre 432 000 et 1 296 000 F) et CSS (7 % et 1, 3 ou 5 % jusqu'à 63 000 F) **à
  vérifier** (CLEISS, textes introuvables). IPM non modélisée. 8 textes, identifiants `sn-...`.

## À faire ensuite, par ordre de valeur

00. **Pays suivant : Côte d'Ivoire**, en suivant `docs/AJOUTER_UN_PAYS.md` (sections « Ce que le Gabon a appris » et
   « Ce que le Sénégal a appris »). Sénégal, à compléter : textes des taux IPRES et CSS, régime complémentaire, décret
   de 1970 sur les heures supplémentaires, limite de l'indemnité de transport. Gabon (décrets CNSS et RMM trouvés le 17/12/2026, PR #17), à compléter : conventions de branche ; ancienne note : décret CNSS de décembre 2025
   (annoncé comme n°0487/PR/MASI) et décret RMM de 2010 sur journal-officiel.ga (en panne le 13/12/2026), majorations
   d'heures supplémentaires. Bénin, à compléter : décret des taux CNSS (Code de sécurité sociale art. 24), copie
   officielle de la convention collective de 2005, cotisation santé (ARCH) éventuelle, édition 2026 du CGI de la DGI.

0. **En ligne depuis le 04/11** : projet Vercel `monsalaire`, branché sur GitHub (chaque push sur `main` part en
   production), https://monsalaire-aconta.vercel.app. `monsalaire.aconta.io` attend l'enregistrement CNAME chez
   Cloudflare (voir `docs/STATUS.md`). Ensuite : Search Console, Bing Webmaster Tools, aperçu LinkedIn, puis le
   sélecteur de pays dans les paramètres du calcul, le blog et les pages de données.
   Anglais réécrit le 04/11 : de l'anglais britannique naturel, jamais du mot à mot (Kévin y tient).

1. **Vectoriser le logo.** Les découpes sont des PNG (nets jusqu'à environ 2x la taille d'affichage). Un SVG fidèle du
   symbole et du logotype rendrait le favicon et le README plus nets. Demander à Kévin s'il a le fichier source
   vectoriel avant de redessiner.
2. **Trancher l'article 40 de la convention 2026** (prime d'ancienneté) avec un juriste ou un cabinet de paie
   togolais : « 1 % par année de présence à partir de la quatrième année » se lit « +1 point par an » (choix actuel,
   3 % à 4 ans) ou « taux = nombre d'années » (4 % à 4 ans).
3. **Autres régimes** : agents publics (retraite CRT, santé INAM, AMU 5 % et 5 % aussi), indépendants (CNSS 21,5 %),
   économie informelle (19,5 %). Chercher les textes officiels d'abord (même méthode que `sources/`).
4. **Indemnités de fin de contrat** : départ à la retraite imposé pour moitié (CGI art. 21), licenciement imposé en
   partie (art. 22).
5. **Comparer les pays**, le but de long terme de Kévin : un fichier de règles par pays (`rules/<cc>/<année>.json`,
   le moteur clé déjà les règles par pays), en commençant par le Bénin ou le Sénégal, puis une correction par le coût
   de la vie (facteurs de parité de pouvoir d'achat de la Banque mondiale). Présenter un plan à Kévin avant de coder.
6. **Chaque janvier** : nouvelle loi de finances et Cahier fiscal de l'OTR, vérifier CGI art. 17 à 26 et 72 à 74, SMIG,
   décrets CNSS et AMU ; nouveau `rules/tg/<année>.json` si quelque chose change, avec un test.
7. (Le déploiement est passé en tête de liste, point 0.)

## Règles de travail (Kévin)

- Bilingue toujours : chaque texte d'interface en paire `t('Français', 'English')`, chaque libellé de règle avec son
  `label_en`, les deux README tenus ensemble.
- La loi vit dans `rules/`, jamais dans le moteur ; chaque valeur cite `{ source, article, page }` ; chaque changement
  de règle vient avec un test calculé à la main. Une valeur trouvée dans un seul guide non sourcé est une question
  ouverte, pas une règle.
- Code, commentaires et commits en anglais ; échanges avec Kévin en français. Jamais de tiret cadratin ni
  demi-cadratin. Dire explicitement ce qui n'a pas été vérifié.
- Vérifier chaque changement visible dans le navigateur intégré (bureau, téléphone 375 px, thème sombre, les deux
  langues) avant de dire que c'est fait. Serveur : configuration `monsalaire-dev` de `~/Codebase/.claude/launch.json`
  (port 3150).
- En fin de travail : `docs/STATUS.md` et ce fichier à jour, commit et push d'une branche, PR vers `main` (chaque
  push sur `main` part en production), fiche mémoire à jour.

## Outils et pièges

- Téléchargements de textes, OCR (`sources/tools/ocr.swift`, macOS Vision), Chrome sans écran (captures, découpe du
  logo) : à lancer hors du bac à sable.
- Captures pour le README : Chrome sans écran avec `--lang=fr-FR` ou `--lang=en-US` (l'accueil suit la langue de
  l'appareil à la première visite), `--force-device-scale-factor=2`, serveur de développement lancé.
- Le site de l'OTR a migré : ses PDF se listent par `https://www.otr.tg/wp-json/wp/v2/media?mime_type=application/pdf`.
- GitHub : `gh` est connecté au compte `GithAlchemist` sur ce Mac.
