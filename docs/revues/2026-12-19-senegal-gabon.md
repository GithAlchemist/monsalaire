# Vérification du Sénégal et du Gabon (19 décembre 2026)

Demande de Kévin : confronter chaque paramètre du Sénégal et du Gabon aux sources officielles 2026 et retirer « à
vérifier » là où c'est prouvé. Branche `claude/verif-senegal-gabon`. Deux sites officiels répondaient ce jour-là depuis
le navigateur : le Journal officiel gabonais (journal-officiel.ga) et le portail commun de la CSS et de l'IPRES
(online.secusociale.sn, « NDAMLI »). Leur texte est archivé dans `sources/` (lu dans le navigateur, gardé en texte).

## Gabon

| Paramètre | Avant | Source trouvée | Résultat |
|---|---|---|---|
| CNSS : 5 % salarié, 11 + 5 + 2 % employeur, plafond 1 500 000 F | à vérifier (CLEISS) | Décret n°0487/PR/MASI du 18/12/2025, art. 2 à 4 (Journal officiel) | vérifié, valeurs inchangées |
| Assiette CNSS | vérifiée (loi 037/2023) | même décret, art. 3 | vérifiée, deux textes |
| RMM 150 000 F | à vérifier | Décret n°0127/PR/MTEPS/MBCPFPRE du 22/04/2010, art. 2 et 3 | vérifié ; **corrigé** : le brut comparé exclut les heures supplémentaires et les primes exceptionnelles (art. 3) |
| SMIG 80 000 F | vérifié | aucun décret plus récent au Journal officiel ; presse de janvier 2026 | vérifié |
| CNAMGS, IRPP (barème art. 174 relu), TCTS, FNH, CFP | vérifiés | inchangés | vérifiés |
| Heures supplémentaires | à vérifier | aucun décret trouvé au Journal officiel ; guides contradictoires | à vérifier (non modélisées) |

Point ouvert : le décret CNSS ne fixe pas de date d'effet et le Journal officiel le classe dans un numéro du
29 novembre 2025 ; la presse donne le 1er janvier 2026.

## Sénégal

| Paramètre | Avant | Source trouvée | Résultat |
|---|---|---|---|
| IPRES régime général 5,6 % / 8,4 %, plafond 432 000 F | recoupé | portail CSS-IPRES (Code de 2026, art. 74 : taux fixés par le conseil d'administration) | vérifié, valeurs inchangées |
| CSS 7 % et 1/3/5 %, plafond 63 000 F | recoupé | portail CSS-IPRES | vérifié, valeurs inchangées |
| IPRES complémentaire | à vérifier, tranche 432 000 à 1 296 000 F pour tous | portail : « régime complémentaire cadre », cadres seuls ; cas pratique : un cadre à 450 000 F cotise sur 450 000 F | **corrigé** : cadres seuls, sur toute la rémunération jusqu'à 1 296 000 F, nouveau choix « Cadre / Non cadre » ; reste à vérifier (le Code de 2026, art. 243, parle de salaires au-delà du plafond, pas de cadres) |
| SMIG, 40 h, heures sup., ancienneté, transport, IR (barème art. 173 relu), TRIMF, CFCE | vérifiés | inchangés | vérifiés |

Point ouvert nouveau : le portail affiche un plancher de 57 860 F (l'ancien SMIG). Sans effet dès 63 000 F de salaire.

## Moteur (tous pays)

- `statuses` sur un régime de cotisations (avec `explain_other_status`) : régime réservé à certains statuts. Statut
  `manager` ajouté, `s=cadre` dans le lien de la simulation.
- Le revenu minimum (`income_minimum`) se compare au même brut que le SMIG, sans heures supplémentaires ni versement
  ponctuel (seul le Gabon l'utilise).

## Vérifié

`npm test` : 206 tests (Togo inchangé) ; `npm run build` réussi.
