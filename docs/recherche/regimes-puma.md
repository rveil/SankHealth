# Régimes d'assurance maladie : vue financière (charges « PUMa » au régime général)

Note de recherche, phase 1 (décembre 2026), demandée par l'auteur le 9 décembre. Aucun code n'est modifié. Elle prépare le passage du niveau « Sécurité sociale > régimes » d'une lecture par caisse gestionnaire à une lecture par financeur.

## 1. Constat

Aujourd'hui (`data/consommation.json`, groupe `amo`), le financement « Sécurité sociale » de chaque offreur, hors soins AT-MP du régime général, est réparti entre régimes au prorata de leurs charges de droit commun « PUMa » de la branche maladie (CCSS, fiche 4.16, tableau 2). Le régime général reçoit le reste du compte de la CNAM-Maladie (charges nettes de la fiche 4.3 moins les charges « PUMa » des autres régimes). Les MSA reçoivent ainsi près de 10 Md€ de la CSBM, les régimes spéciaux environ 4 Md€.

Or la CCSS dit que ces charges de droit commun sont portées par la CNAM : depuis la LFSS pour 2016, son compte « retrace les prestations de droit commun des autres régimes maladie (hors part spécifique) ainsi que leurs produits de cotisations, de CSG et d'impôts et taxes qui assurent le financement de ces dépenses » (rapport d'octobre 2026, fiche 5.3, encadré 1, p. 227 du PDF). Les autres régimes gèrent ces dépenses ; ils ne les financent pas. La clé actuelle décrit donc qui sert les prestations, pas qui les paie, alors que le point « Limites » et la colonne parlent de financement.

## 2. Périmètre de l'intégration financière, régime par régime

Source principale : CCSS, rapport d'octobre 2026, fiche 5.3 « Les mécanismes d'équilibrage », tableau 1 « L'équilibrage financier des régimes par branche en 2026 », colonne « Branche Maladie/PUMa », et sa note (4) (p. 227 du PDF) ; fiche 4.16, tableaux 1 et 2 (p. 211). Montants 2025 en M€.

| Régime | Branche maladie | Ce qui reste propre au régime | Charges spécifiques 2025 | Dotation d'équilibrage du régime général 2025 |
|---|---|---|---:|---:|
| Salariés agricoles (MSA) | Intégration financière PUMa | rien (charges spécifiques nulles) | 0 | — |
| Exploitants agricoles (MSA) | Intégration financière PUMa « hors IJ » | indemnités journalières (AMEXA), d'après la mention « hors IJ » (lecture à confirmer) | 194 | 12 |
| SNCF (CPRP) | Intégration financière PUMa | prestations spécifiques ; contribution d'équilibre de l'employeur | 192 | 128 |
| RATP | Intégration financière PUMa, sauf l'équilibrage des prestations spécifiques | prestations spécifiques, équilibrées par une contribution de l'entreprise (« à l'exception de la RATP ») | 14 | — |
| Mines (CANSSM) | Intégration financière PUMa | prestations spécifiques et surtout charges de gestion courante de la CANSSM (319 M€ en 2025, fiche 4.16, tableau 1) | 410 | 87 |
| Militaires (CNMSS) | Intégration financière PUMa | prestations spécifiques | 9 | 9 |
| Notaires (CRPCEN) | Intégration financière PUMa | prestations spécifiques | 97 | 74 |
| Marins (ENIM) | Intégration financière PUMa | prestations spécifiques | 21 | 15 |
| Cultes (CAVIMAC) | Intégration financière PUMa | prestations spécifiques | 2 | 2 |
| « Autres régimes spéciaux » | Intégration financière PUMa | (non détaillé) | — | — |
| Assemblée nationale, Sénat | absents du tableau 1 de la fiche 5.3 ; charges « PUMa » nulles, tout est classé « spécifique » dans la fiche 4.16 | régime propre (fonds de sécurité sociale des assemblées) : à documenter | 29 et 16 | — |
| Fonctionnaires, CNRACL, CNIEG, FSPOEIE, Banque de France | branche maladie limitée à l'invalidité ; les assurés sont rattachés à la CNAM pour le risque maladie (note (1) du même tableau) | invalidité servie avant l’âge légal (fiche 4.16, encadré 1 : CNRACL, fonctionnaires, CNIEG, FSPOEIE), hors CSBM | 1 063 (invalidité) | — |

Depuis quand : 1er janvier 2016, article 59 de la LFSS pour 2016, cité par la note (4) du tableau. Les « transferts d'équilibrage entre la CNAM et ces régimes ne concernent plus désormais que le financement des prestations spécifiques de ces derniers, à l'exception de la RATP » (même note). La compensation bilatérale a été supprimée à cette occasion (encadré 1, p. 227).

Ce que recouvrent les charges spécifiques (fiche 4.16, tableau 1, 2025, total 982 M€) : prestations sous ONDAM 268 M€, prestations hors ONDAM 357 M€ (indemnités journalières, invalidité…), charges de gestion courante 357 M€ (dont CANSSM 319 M€), transferts 1 M€. Moins d'un tiers relève donc de soins entrant dans la CSBM. La fiche ne donne pas cette décomposition régime par régime (le graphique 2, « Répartition des charges spécifiques par régime », n'est qu'une image).

## 3. Sources

Consultées et conservées (`sources/ccss/`, extraits page par page, empreintes dans `sources/ccss/LISEZMOI.md`) :

- CCSS, rapport d'octobre 2026 : fiche 4.1 « Vue d'ensemble des régimes de base » (p. 155 du PDF : comptes de la CNAM sur le champ élargi de la PUMa depuis 2016) ; fiche 4.3, tableau 2 (p. 173) ; fiche 4.16, encadré 1 et tableaux 1 et 2 (p. 210 et 211, colonnes 2024 et 2025) ; fiche 5.3, texte, encadré 1 et tableau 1 (p. 226 et 227).
- CCSS, rapport d'octobre 2025 : fiche 4.16, tableaux 1 et 2 (p. 198, colonne 2023).
- CCSS, rapport d'octobre 2024 : fiche 4.16, tableaux 1 et 2 (p. 204, colonne 2022).
- CCSS, rapport de septembre 2023 : fiche 4.16, tableaux 1 et 2 (p. 219, colonne 2021).

Non consultées, à citer après lecture (aucune affirmation de la note n'en dépend ; le 10 décembre, Légifrance a refusé la lecture automatisée, réponse 403, et le site du Journal officiel n'était pas joignable depuis l'environnement de travail) :

- Loi n° 2015-1702 du 21 décembre 2015 de financement de la sécurité sociale pour 2016, article 59 (PUMa), sur Légifrance.
- Décret n° 2016-1212 du 9 septembre 2016, relations financières entre le régime général et les autres régimes dans le cadre de la PUMa (référence relevée par une recherche, texte non lu).
- PLFSS, annexe 1 « Présentation des régimes obligatoires de base » (édition la plus récente), pour le régime des assemblées et les « autres régimes spéciaux ».
- Fonds de sécurité sociale de l'Assemblée nationale et du Sénat : texte de référence de chaque assemblée, pour savoir s'ils servent les prestations de droit commun de leurs affiliés.

Point à corriger quelle que soit la décision : le guide (section « Niveaux de détail des financeurs ») affirme que les assurés de l'Assemblée nationale et du Sénat « relèvent de la Caisse nationale pour leurs soins de droit commun ». La CCSS ne le dit pas : elle classe toutes leurs charges en « spécifique », et les assemblées ont un fonds de sécurité sociale propre. Je n'ai pas trouvé de source qui tranche.

## 4. Montants qui en résultent, 2021 à 2025

Calcul fait sur les données du site (montants de la CSBM, édition 2026 des comptes de la santé ; valeurs CCSS de `outils/importer-organismes.mjs` ; dotations par régime lues dans les extraits ci-dessus). Les soins AT-MP du régime général restent au régime général, comme aujourd'hui. La structure de dépense de chaque régime reste supposée identique à celle de l'ensemble, comme aujourd'hui.

- **Variante A** : le régime général reçoit les charges nettes de la CNAM-Maladie, dotations d'équilibrage déduites ; chaque autre régime reçoit ses charges spécifiques. Même dénominateur que la base de répartition actuelle des parts, hors invalidité spécifique.
- **Variante B** : le régime général reçoit aussi les dotations d'équilibrage qu'il verse (il finance la part des charges spécifiques que les régimes ne couvrent pas) ; chaque autre régime ne reçoit que la part de ses charges spécifiques qu'il finance lui-même. Les dotations par régime publiées, arrondies, totalisent 1 M€ de moins que leur total certaines années : le régime général prend le reste.

**Méthode actuelle (clé « PUMa »)**, Md€

| Régime | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---:|---:|---:|---:|---:|
| Régime général | 160,608 | 167,894 | 176,776 | 183,176 | 187,837 |
| MSA exploitants | 4,823 | 4,949 | 5,119 | 4,757 | 4,456 |
| MSA salariés | 4,039 | 4,247 | 4,480 | 4,586 | 5,153 |
| SNCF | 1,198 | 1,231 | 1,284 | 1,216 | 1,285 |
| Mines (CANSSM) | 0,634 | 0,635 | 0,650 | 0,503 | 0,498 |
| Militaires (CNMSS) | 1,301 | 1,355 | 1,443 | 1,386 | 1,444 |
| Notaires (CRPCEN) | 0,226 | 0,243 | 0,268 | 0,271 | 0,292 |
| Marins (ENIM) | 0,282 | 0,292 | 0,303 | 0,290 | 0,289 |
| RATP | 0,238 | 0,252 | 0,268 | 0,261 | 0,279 |
| Cultes (CAVIMAC) | 0,115 | 0,115 | 0,115 | 0,107 | 0,105 |
| Assemblée nationale | 0,000 | 0,000 | 0,000 | 0,000 | 0,000 |
| Sénat | 0,000 | 0,000 | 0,000 | 0,000 | 0,000 |
| **Total** | 173,465 | 181,212 | 190,704 | 196,554 | 201,638 |

**Variante A (autres régimes : charges spécifiques)**, Md€

| Régime | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---:|---:|---:|---:|---:|
| Régime général | 172,779 | 180,474 | 189,960 | 195,792 | 200,882 |
| MSA exploitants | 0,129 | 0,145 | 0,143 | 0,149 | 0,149 |
| MSA salariés | 0,000 | 0,000 | 0,000 | 0,000 | 0,000 |
| SNCF | 0,122 | 0,135 | 0,138 | 0,146 | 0,147 |
| Mines (CANSSM) | 0,304 | 0,312 | 0,319 | 0,321 | 0,315 |
| Militaires (CNMSS) | 0,007 | 0,007 | 0,007 | 0,007 | 0,007 |
| Notaires (CRPCEN) | 0,067 | 0,073 | 0,076 | 0,078 | 0,074 |
| Marins (ENIM) | 0,016 | 0,022 | 0,016 | 0,016 | 0,016 |
| RATP | 0,010 | 0,010 | 0,011 | 0,012 | 0,011 |
| Cultes (CAVIMAC) | 0,001 | 0,001 | 0,001 | 0,001 | 0,002 |
| Assemblée nationale | 0,021 | 0,022 | 0,022 | 0,022 | 0,022 |
| Sénat | 0,010 | 0,010 | 0,011 | 0,011 | 0,012 |
| **Total** | 173,465 | 181,212 | 190,704 | 196,554 | 201,638 |

**Variante B (autres régimes : charges spécifiques moins la dotation d’équilibrage reçue)**, Md€

| Régime | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---:|---:|---:|---:|---:|
| Régime général | 173,063 | 180,775 | 190,235 | 196,040 | 201,133 |
| MSA exploitants | 0,103 | 0,123 | 0,141 | 0,152 | 0,140 |
| MSA salariés | 0,000 | 0,000 | 0,000 | 0,000 | 0,000 |
| SNCF | 0,035 | 0,047 | 0,041 | 0,047 | 0,049 |
| Mines (CANSSM) | 0,202 | 0,202 | 0,219 | 0,247 | 0,248 |
| Militaires (CNMSS) | 0,000 | 0,000 | 0,000 | 0,000 | 0,000 |
| Notaires (CRPCEN) | 0,016 | 0,016 | 0,014 | 0,017 | 0,018 |
| Marins (ENIM) | 0,005 | 0,005 | 0,009 | 0,007 | 0,005 |
| RATP | 0,010 | 0,010 | 0,011 | 0,012 | 0,011 |
| Cultes (CAVIMAC) | 0,000 | 0,000 | 0,000 | 0,000 | 0,000 |
| Assemblée nationale | 0,021 | 0,022 | 0,022 | 0,022 | 0,022 |
| Sénat | 0,010 | 0,010 | 0,011 | 0,011 | 0,012 |
| **Total** | 173,465 | 181,212 | 190,704 | 196,554 | 201,638 |

**Contrôle** : financement « Sécurité sociale » de la CSBM (DREES, f110, somme des offreurs), Md€ : 2021 : 173,465 ; 2022 : 181,212 ; 2023 : 190,704 ; 2024 : 196,554 ; 2025 : 201,638.

Le total est inchangé dans les trois cas, chaque année, à l'arrondi près : la décision ne déplace que la répartition interne de la Sécurité sociale. L'effet est massif pour les MSA (de 9,6 Md€ à 0,15 Md€ en 2025) et pour les régimes spéciaux (de 4,2 Md€ à 0,6 ou 0,4 Md€). Les salariés agricoles n'ont plus de montant ; l'Assemblée nationale et le Sénat en reçoivent un, alors qu'ils n'en ont pas aujourd'hui.

Limite commune aux deux variantes : la clé « charges spécifiques » mêle soins, indemnités journalières et frais de gestion (CANSSM). Appliquée aux soins de la CSBM, elle surestime les régimes dont la part spécifique est surtout hors soins (mines, exploitants agricoles). Une variante C, limitée aux prestations spécifiques sous ONDAM (268 M€ en 2025), serait plus juste, mais la CCSS ne la publie pas par régime : il faudrait une hypothèse de répartition, ou une autre source.

## 5. Textes et fichiers à reprendre (phase 2)

- `outils/importer-organismes.mjs` : dotations d'équilibrage par régime (fiche 4.16, tableau 1, une édition par année), nouvelle clé des régimes, notes et champs du régime général (« Reste des charges nettes… » devient le compte de la CNAM, assuré de tous les régimes intégrés) et des régimes ; `data/organismes.json` régénéré.
- `data/consommation.json` : groupes `amo`, `amo_msa` et `amo_rs` (clé de mesure, hypothèse, description) ; libellé « Régime général et assurés rattachés » à revoir ; disparition du bloc des salariés agricoles.
- `src/financeurs.js` : aucun changement attendu si la clé reste une mesure d'organisme ; vérifier les groupes sans membre doté (salariés agricoles à zéro).
- Textes : point « Niveaux des financeurs » de la page « Limites » (`data/textes.json`), guide (section « Niveaux de détail des financeurs », phrase sur l'Assemblée nationale et le Sénat), fiches des régimes et du régime général, fiche « Sécurité sociale » (tableau des organismes), `docs/recherche/financeurs.md`.
- Tests : `tests/financeurs.test.mjs` (transcription des clés, conservation, régimes attendus), `tests/organismes.test.mjs` (dotations par régime présentes dans les extraits), `tests/organismes-calcul.test.mjs`, captures des financeurs.

## 6. Questions à trancher par l'auteur

1. Quelle clé pour les autres régimes ? (a) charges spécifiques (variante A) ; (b) charges spécifiques moins la dotation reçue, soit la part financée par le régime lui-même (variante B, recommandée pour une vue de financement) ; (c) prestations spécifiques sous ONDAM seules, avec une hypothèse de répartition entre régimes ; (d) autre.
2. Les frais de gestion de la CANSSM, compris dans les charges spécifiques des mines : (a) les garder (simplicité, même champ que la CCSS) ; (b) les retirer de la clé (ils ne financent pas de soins) ; (c) autre.
3. L'Assemblée nationale et le Sénat : (a) leur donner leur part (charges spécifiques), en corrigeant le guide ; (b) les laisser sans montant jusqu'à une source sur leur fonds de sécurité sociale ; (c) autre.
4. Le libellé du bloc du régime général : (a) « Régime général (CNAM, droit commun de tous les régimes) » ; (b) « Régime général et régimes intégrés » ; (c) garder « Régime général et assurés rattachés » ; (d) autre.
5. Les régimes à montant nul ou quasi nul (salariés agricoles, militaires et cultes dans la variante B) : (a) les retirer de l'arborescence et le dire dans la fiche du groupe ; (b) garder des blocs à zéro dans l'arborescence « i » ; (c) autre.
6. Faut-il garder la lecture par caisse gestionnaire, par exemple dans les fiches des organismes (montants « PUMa + spécifique » des régimes, inchangés), tout en changeant les blocs du diagramme ? (a) oui ; (b) non ; (c) autre.

## 7. Règle retenue (décision de l'auteur, 10 décembre 2026) et mise en œuvre

L'auteur a retenu la variante B, sans frais de gestion : le régime général reçoit la dotation d'équilibrage qu'il verse ; l'Assemblée nationale et le Sénat ont une part, suivant la CCSS ; le bloc du régime général s'appelle « Régime général et régimes intégrés » ; les régimes à montant nul n'ont pas de bloc et sont nommés dans la fiche de leur groupe ; les fiches des organismes gardent la lecture par caisse gestionnaire (charges « PUMa » et spécifiques).

**Règle de calcul** (`cleFinancement`, `outils/importer-organismes.mjs` ; mesure « cle_financement » de chaque régime dans `data/organismes.json`), en M€, année par année :

- autre régime r : charges spécifiques s (fiche 4.16, tableau 2) ; charges de gestion g = celles de la CANSSM pour les mines (fiche 4.16, tableau 1, ligne « Dont CANSSM ») ; pour les autres régimes, charges de gestion des charges spécifiques hors CANSSM (même tableau, ligne « Charges de gestion courante », moins la CANSSM) réparties au prorata de leurs charges spécifiques ; prestations p = s − g ; la dotation d'équilibrage d reçue du régime général (même tableau, ligne du régime sous « Transferts d'équilibrage ») couvre prestations et gestion au prorata : le régime finance p × (1 − d / s) ;
- régime général : prestations sociales nettes de la CNAM-Maladie (fiche 4.3, tableau 2), qui comprennent le droit commun de tous les régimes intégrés, plus la part des dotations qui couvre des prestations, Σ p × d / s ;
- les frais de gestion sont exclus partout, ceux de la CNAM compris ; la clé totale égale donc les prestations de la CNAM plus les charges spécifiques hors gestion. Elle s'applique comme aujourd'hui au financement « Sécurité sociale » de chaque offreur, hors soins AT-MP du régime général : le total de la Sécurité sociale est inchangé chaque année.

**Points qui restent ambigus** (signalés dans la méthode de la mesure et la page « Limites ») :

1. La répartition de la dotation entre prestations et gestion est supposée proportionnelle : la CCSS ne dit pas ce que la dotation finance. Une autre règle (la dotation couvre d'abord la gestion, par exemple) changerait surtout la part des mines.
2. Les charges de gestion hors CANSSM (38 M€ en 2025) ne sont pas publiées par régime : elles sont réparties au prorata des charges spécifiques.
3. La gestion de la CANSSM n'est pas publiée pour 2021 : la valeur de 2022 est reportée (le rapport de septembre 2023 décrit ces charges comme stables de 2020 à 2022) ; les clés de 2021 sont donc estimées.
4. Les charges spécifiques des exploitants agricoles sont sans doute surtout des indemnités journalières (intégration « hors IJ ») et celles des autres régimes comprennent des prestations hors ONDAM : la même structure de dépense reste supposée pour tous, comme avant.
5. Une dotation négative (exploitants agricoles en 2024 : le régime reverse un excédent) augmente la part du régime.

**Montants 2021 à 2025** (Md€, CSBM) : régime général 173,20 / 180,91 / 190,40 / 196,22 / 201,32 ; régimes agricoles 0,105 / 0,126 / 0,142 / 0,153 / 0,140 (exploitants seuls) ; régimes spéciaux 0,157 / 0,173 / 0,166 / 0,179 / 0,176, dont l'Assemblée nationale 0,021 à 0,022 et le Sénat 0,011 à 0,012. Les salariés agricoles, la CNMSS et la CAVIMAC n'ont pas de bloc (charges spécifiques nulles ou entièrement couvertes par la dotation).
