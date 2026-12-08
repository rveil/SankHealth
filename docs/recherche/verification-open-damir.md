# Vérification des chiffres du modèle avec Open DAMIR (2024)

Note de recherche du 8 décembre 2026, Raphaël Veil. Objet : confronter, pour 2024, les montants d'Open DAMIR aux financements du modèle (`data/consommation.json`), offreur par offreur, et proposer ce qu'il faudrait corriger. Suite de `docs/recherche/exercice-coordonne.md` (§§ 8 et 9). Aucune donnée du SNDS. Première version fondée sur `natures-2024.tsv` ; mise à jour le même jour avec un nouvel agrégat (`ventilation-2024.tsv`, douze fichiers mensuels relus en entier) qui ajoute la spécialité du médecin et le type d'établissement exécutant (§ 2.2), puis une troisième lecture avec le mode de fixation des tarifs de l'établissement (`MFT_COD`, § 2.3). Rien n'est corrigé dans `data/`, `src/`, `tests/` ni `outils/` : les corrections sont seulement proposées (§ 7).

Conventions. Montants en millions d'euros courants (M€). « Officiel » : publié tel quel ; « calculé » : obtenu par une formule explicite à partir de chiffres officiels ou des agrégats ; « estimé » : repose sur une hypothèse. « Modèle » : année 2024 de `data/consommation.json`, soit le financement par la Sécurité sociale (`amo`, poste f110 de la DREES), soit le total des quatre financeurs (`amo`, `etat`, `amc`, `menages`). « Open DAMIR » : remboursements **traités** en 2024 (mois de traitement de janvier à décembre).

## En bref

- **Concordance d'ensemble là où le champ est le même** (calculé). Remboursé de l'Assurance maladie (AMO) et de la C2S contre `amo` : médecins +0,0 % avec la ventilation par spécialité (§ 2.2 ; +1,3 % sans elle), +6,6 % hors prise en charge des cotisations (absente d'Open DAMIR) ; transporteurs −0,5 % ; distributeurs de dispositifs médicaux +2,6 % ; sages-femmes −4,5 % (−1,8 % hors cotisations) ; dentistes −1,3 % sur les seuls honoraires (+0,1 % avec les stomatologues) ; établissements facturant à l'activité (cliniques privées + ESPIC ex-OQN) +2,7 %. Dépense contre total du modèle : médecins −1,9 %, transporteurs −2,5 %, dispositifs médicaux −1,1 %, audioprothésistes −1,7 %. Passé au périmètre de l'ONDAM « soins de ville », Open DAMIR donne 109 662 M€ contre 109 900 M€ publiés (−0,2 %), et les indemnités journalières maladie et accidents du travail 17 100 M€ contre 17 083 M€ (+0,1 %).
- **Les gros écarts viennent du champ, pas d'une erreur du modèle.** Infirmiers (+82 %) et kinésithérapeutes (+21 %) : la CSBM exclut les soins de longue durée fournis par ces professions (bilans de soins infirmiers, patients dépendants à domicile), que les comptes de la santé classent en soins de longue durée (5 257 M€ pour les infirmiers, 1 235 M€ pour les kinésithérapeutes en 2024) ; avec ces montants, la dépense d'Open DAMIR est à −6,5 % et −8,7 % du total. Pharmacies (+22,8 %) : les remises sur les médicaments (5 192 M€) ne sont pas déduites dans Open DAMIR ; après déduction, +2,8 %. Laboratoires (+9,8 %) : les dépistages en laboratoire sont classés en prévention par la DREES (396 M€). Cliniques : le modèle suit le champ des établissements tarifés par contrat avec l'ARH (ex-OQN), ESPIC facturant à l'activité compris, et les établissements thermaux ; avec le mode de fixation des tarifs, le rapprochement tombe à +0,1 % (§ 2.3).
- **La C2S est comptée dans la Sécurité sociale** (`amo`) par les comptes de la santé (officiel : fiche 23, tableau 3, p. 155 du PDF), ce que les agrégats confirment : sur les honoraires des dentistes, AMO seule −18,8 %, AMO + C2S −1,3 % ; pour les centres de santé, 60,8 % de la dépense contre 60,5 % (§ 3). Ce point, laissé ouvert au § 8.4 de la note sur l'exercice coordonné, est donc réglé.
- **Les rémunérations forfaitaires des médecins se retrouvent presque à l'euro** : 2 432 M€ dans Open DAMIR (natures forfaitaires reconnues) contre 2 471 M€ dans le modèle hors cotisations (§ 4) ; permanence des soins 185 contre 184, forfait médecin traitant 952 contre 968, aide à l'assurance en responsabilité civile 36 contre 37.
- **Trois ventilations, lues dans de nouveaux agrégats.** Spécialité du médecin (`PSE_SPE_SNDS`) : généralistes 8 551 M€ contre `amo` 8 901 M€ (−3,9 % ; +4,5 % hors cotisations), spécialistes 11 943 M€ contre 12 008 M€ (−0,5 % ; +4,3 % hors cotisations). Type d'établissement (`ETE_TYP_SNDS`) : privés lucratifs 21 607 M€ contre 23 724 M€ pour `cliniques` (−8,9 %). Mode de fixation des tarifs (`MFT_COD`) : établissements tarifés par contrat avec l'ARH (code 7, privés lucratifs et ESPIC) + établissements thermaux (code 14) 23 753 M€ contre 23 724 M€ (+0,1 %) ; les dotations globales (hôpitaux publics, ESPIC ex-DG) sont hors Open DAMIR, sauf leurs actes et consultations externes.
- **Anomalies proposées** (§ 7) : notes d'écart de champ à ajouter pour les infirmiers, les kinésithérapeutes, les pharmacies et les laboratoires ; rattachement de la C2S à documenter et à reprendre dans la note sur l'exercice coordonné ; des découpages « estimés » à recaler quand la ventilation par établissement sera disponible ; un écart non expliqué sur les opticiens et audioprothésistes.

## 1. Méthode

### 1.1 Données

- **Open DAMIR** : `sources/open-damir/natures-2024.tsv` (toutes les natures de prestation de 2024, par groupe d'établissement exécutant : `cds` centres de santé, `ville` exécutant sans établissement, `autre` établissements ; par catégorie et statut de l'exécutant ; par année de soins), `centres-2024.tsv` (profession de l'exécutant dans les centres de santé), `lexique-nomenclatures.tsv`, et `ventilation-2024.tsv` (nouvel agrégat des mêmes douze fichiers mensuels, relus en entier : 442 809 171 lignes, mêmes tailles et empreintes que la première lecture ; ajoute la spécialité du médecin `PSE_SPE_SNDS`, le type `ETE_TYP_SNDS` et la catégorie `ETE_CAT_SNDS` de l'établissement exécutant ; mêmes totaux que `natures-2024.tsv` au centime) ; `mft-2024.tsv` (troisième lecture, établissements exécutants hors centres de santé : ajoute le mode de fixation des tarifs `MFT_COD`, dont les libellés officiels sont repris dans `lexique-mft.tsv` ; même total). Au total : remboursé de l'Assurance maladie 157 310 M€, dépense 167 785 M€, remboursé de la C2S 3 511 M€ (calculé). Sur ces 3 511 M€, 642 M€ sont l'aide médicale de l'État, codée comme la C2S (natures 2237, 2250, 2253) et financée par l'État : mise à part.
- **Modèle** : financement 2024 de chaque offreur (`offreurs[].financement.par_annee`) et de chaque mode de rémunération (`modes_remuneration`), tels qu'importés des comptes de la santé de la DREES (édition 2026).
- **Autres sources** : DREES, *Les dépenses de santé en 2025* (extraits `sources/drees-fiches/cns-2026-ouvrage-remunerations-extrait.txt`) ; CCSS, rapport de juin 2025 (`sources/ccss/ccss-2025-06-remunerations-forfaitaires-extrait.txt`) ; `data/agregats.json` (ONDAM).

### 1.2 Table de correspondance

`sources/open-damir/correspondance-natures.tsv` (produite par `correspondre.py`) rattache chaque ligne (nature de prestation, groupe d'exécutant, catégorie d'exécutant) à un offreur et à un mode de rémunération du modèle. Elle compte 3 390 lignes pour 1 030 natures, dont 227 sans libellé dans le lexique de 2021 (calculé).

- **Offreur** : par la catégorie de l'exécutant (`PSE_ACT_CAT` : médecin, dentiste, sage-femme, infirmier, masseur, pédicure, orthoptiste ou orthophoniste, laboratoire) ; par la nature quand l'exécutant est un fournisseur (33xx pharmacies, 35xx optique, audioprothèses et autres dispositifs, 42xx transports) ou un établissement (21xx à 23xx séjours et forfaits : cliniques) ; par la profession pour les centres de santé (`centres-2024.tsv`). Dans `rapprocher.py`, les médecins ne sont pas séparés en généralistes et spécialistes (offreur `mg_ms`, sauf nature propre à l'un des deux : borne basse) ; `ventiler.py` les sépare par la spécialité (§ 2.2).
- **Mode** : l'identifiant de `modes_remuneration` quand le rapprochement est possible (`fmt`, `rosp`, `pds`, `assistants`, `structures`, `experimentations`, `rcp`, `garde`, `dispensation`, etc.) ; sinon un libellé propre à cette vérification (`franchises_participations`, `ace`, `indemnites_journalieres`, etc.).
- **Statut** : « lexique » si la nature a un libellé officiel ; « déduit » sinon (profil de la catégorie d'exécutant, des montants et des quantités). 692 lignes sont déduites, soit 5,7 % du remboursé en valeur absolue. Une colonne « confiance » (haute, moyenne, faible) porte un jugement sur le choix de l'offreur et du mode ; 6,2 % du remboursé est de confiance faible (forfaits techniques d'imagerie, actes et consultations externes d'établissements, forfaits sans libellé).
- **Déductions principales** (« déduit ») : natures 3586 à 3589, audioprothèses (dépense de 1 916 M€ et 1,0 million d'appareils, contre 1 950 M€ publiés pour le poste) ; 4231 à 4234, indemnités de garde ambulancière (549 M€ contre 554 M€) ; 1088, aide à l'embauche d'assistants médicaux (135 M€ contre 127 M€) ; 3146 à 3165, actes de kinésithérapie ; 1325, 1353, 1354, 1454, 1455, actes dentaires de la CCAM ; 4230 et 4237, forfaits de transport ; 2110, 2148, 2169, 2192, 2200, forfaits d'établissement.
- Toutes les lignes sont affectées : la somme des montants de la table égale le remboursé total (157 310 M€).

### 1.3 Conventions de calcul

- Les montants sont les remboursements traités en 2024, tous soins confondus. La part des soins de 2024 est de 90 à 98 % selon l'offreur (84,6 % pour l'ensemble, indemnités journalières comprises ; colonne `soins_annee_pct`). Le § 2.4 passe aux soins de 2024 avec les fichiers de 2025 : l'effet net va de −1,6 % à +1,5 % selon l'offreur (calculé).
- « AMO » = `FLT_REM_MNT`, net des franchises et participations forfaitaires (lignes négatives, rattachées à l'offreur concerné) ; « C2S » = remboursement des lignes « ticket modérateur C2S » et « forfait C2S » ; la dépense est `FLT_PAI_MNT` (dépassements compris).
- Centres de santé : catégorie d'établissement 2206 seule ; les dispensaires et centres de PMI (2201, 2202 : 48 M€ remboursés) sont isolés.
- Un écart se lit « Open DAMIR moins modèle ».

### 1.4 Reproduction

```
python3 sources/open-damir/correspondre.py   # produit correspondance-natures.tsv
python3 sources/open-damir/rapprocher.py     # produit rapprochement-2024.tsv, -modes-, -natures-, -ccss-
python3 sources/open-damir/ventiler.py       # produit ventilation-rapprochement-2024.tsv et ventilation-modes-2024.tsv
python3 sources/open-damir/ventiler-mft.py   # produit mft-detail-2024.tsv et mft-rapprochement-2024.tsv
```

`ventilation-2024.tsv` vient de `agreger-ventilation.awk` (lancé par `lancer.sh` avec `AWKSCRIPT=…/agreger-ventilation.awk`, qui n'écrit pas dans `centres-` ni `natures-` mais réutilise leurs noms de fichiers mensuels) puis de `consolider-ventilation.py` ; `mft-2024.tsv` vient de même de `agreger-mft.awk` et de `consolider-mft.py`.

Les deux premiers scripts ne lisent que les agrégats et `data/*.json`. Le second produit `rapprochement-2024.tsv` (par offreur), `rapprochement-modes-2024.tsv` (par mode), `rapprochement-natures-2024.tsv` (natures qui composent chaque offreur et mode) et `rapprochement-ccss-2024.tsv`.

## 2. Résultats par offreur

| Offreur | Modèle, Sécurité sociale (`amo`) | Open DAMIR, remboursé AMO | Open DAMIR, AMO + C2S | Écart AMO + C2S | Modèle, total | Open DAMIR, dépense | Écart dépense | Confiance du rattachement |
|---|---|---|---|---|---|---|---|---|
| Médecins (généralistes + spécialistes, imagerie comprise) | 20 909 | 20 768 | 21 184 | +275 (+1,3 %) | 28 175 | 28 068 | −107 (−0,4 %) | moyenne |
| Sages-femmes | 576 | 542 | 550 | −26 (−4,5 %) | 652 | 624 | −28 (−4,3 %) | haute |
| Infirmiers | 5 396 | 9 747 | 9 820 | +4 424 (+82,0 %) | 5 944 | 10 474 | +4 530 (+76,2 %) | haute |
| Masseurs-kinésithérapeutes | 4 363 | 5 170 | 5 286 | +922 (+21,1 %) | 6 399 | 6 969 | +571 (+8,9 %) | haute |
| Autres auxiliaires médicaux | 1 526 | 1 276 | 1 368 | −158 (−10,4 %) | 4 223 | 1 756 | −2 467 (−58,4 %) | moyenne |
| Chirurgiens-dentistes | 6 174 | 4 555 | 5 535 | −639 (−10,4 %) | 15 961 | 14 302 | −1 659 (−10,4 %) | haute |
| Laboratoires de biologie | 3 459 | 3 692 | 3 798 | +339 (+9,8 %) | 4 959 | 5 336 | +377 (+7,6 %) | haute |
| Transporteurs sanitaires | 6 400 | 6 325 | 6 366 | −34 (−0,5 %) | 6 872 | 6 699 | −172 (−2,5 %) | haute |
| Pharmacies d'officine | 26 034 | 31 452 | 31 967 | +5 933 (+22,8 %) | 34 494 | 37 212 | +2 718 (+7,9 %) | moyenne |
| Opticiens | 342 | 97 | 233 | −109 (−31,9 %) | 8 255 | 7 436 | −820 (−9,9 %) | haute |
| Audioprothésistes | 457 | 389 | 395 | −63 (−13,7 %) | 1 950 | 1 916 | −33 (−1,7 %) | moyenne |
| Distributeurs de dispositifs médicaux | 8 707 | 8 809 | 8 930 | +223 (+2,6 %) | 11 139 | 11 018 | −121 (−1,1 %) | moyenne |
| Établissements exécutants hors centres de santé (sans ventilation : cliniques, ESPIC ex-OQN, lignes d'établissements publics) | 23 724 | 25 563 | 25 704 | +1 980 (+8,3 %) | 27 184 | 30 795 | +3 610 (+13,3 %) | faible |

Montants en M€, 2024. Écart = Open DAMIR − modèle, pour AMO + C2S (`amo`) et pour la dépense (total des quatre financeurs). Statut : calculé. Le modèle porte sur `mg` + `ms`, `sage_femmes`, `ide`, `mk`, `autres_ps`, `dentistes`, `labos`, `transports`, `pharmacies`, `opticiens`, `audio`, `distrib_dm` et `cliniques`. Les lignes de généralistes et de spécialistes séparés (bornes basses) figurent dans `rapprochement-2024.tsv` ; la ligne « Cliniques privées » regroupe tous les établissements exécutants hors centres de santé, sans distinguer le type d'établissement (voir le § 2.2, qui le fait).

### 2.1 Explication des écarts, offreur par offreur

- **Médecins** (sans ventilation : +1,3 %, dépense −0,4 % ; avec la ventilation du § 2.2 : +0,0 %, dépense −1,9 % ; confiance moyenne). Le modèle comprend 1 281 M€ de prise en charge des cotisations (`mg` 720, `ms` 561), sans nature dans Open DAMIR ; hors cotisations, Open DAMIR dépasse le modèle de 1 287 M€ (+6,6 %). Les forfaits techniques d'imagerie versés aux établissements expliquent +1 474 M€ : 2 705 M€ dans Open DAMIR (1 867 aux cliniques lucratives, 197 aux ESPIC, 640 aux établissements publics) contre 1 230 M€ dans le modèle. Hors cotisations et hors forfaits techniques, Open DAMIR est à −188 M€ (−1,0 %). Les forfaits concordent (§ 4). Piste pour le reste : consultations de prévention que la DREES classe hors CSBM (environ 170 M€ : natures 1090 à 1093, 1104, 1140, 1168). Le partage entre généralistes et spécialistes, lui, n'est pas reproduit à mieux de 10 % (§ 2.2).
- **Sages-femmes** (−4,5 %, confiance haute). Hors prise en charge des cotisations (16 M€, absente d'Open DAMIR), −1,8 %. Le mode « contrats » du modèle (21 M€) a pour contrepartie 9 M€ de natures reconnues.
- **Infirmiers** (+82 %, dépense +76 %, confiance haute). Écart de champ : la DREES exclut de la CSBM les bilans de soins infirmiers, les actes pour patients dépendants et les actes médico-infirmiers externalisés, classés en soins de longue durée (fiche 15, tableau 1, p. 117 du PDF : 5 257 M€ en 2024, officiel). Open DAMIR contient ces soins : natures 3106, 3107, 3108 et 3120 (bilans de soins infirmiers), 3 686 M€ remboursés. Soins courants de la CSBM + soins de longue durée = 11 201 M€ (calculé) contre 10 474 M€ de dépense dans Open DAMIR (−6,5 %), l'écart tenant surtout aux services de soins infirmiers à domicile, financés par forfait hors Open DAMIR (estimé). Hors bilans de soins, Open DAMIR dépasse `amo` de 17 % (6 061 contre 5 185 M€ hors cotisations) ; le mode « frais de déplacement » (1 086 M€ dans le modèle) a pour contrepartie 2 081 M€ (§ 7).
- **Masseurs-kinésithérapeutes** (+21 %, dépense +8,9 %, confiance haute). Même écart de champ : la DREES exclut de la CSBM la kinésithérapie au domicile du patient (soins de longue durée : 1 235 M€ en 2024, fiche 16, tableau 1, p. 120 du PDF, officiel). Soins courants + soins de longue durée = 7 634 M€ contre 6 969 M€ de dépense (−8,7 %), et les 923 M€ d'AMO + C2S qu'Open DAMIR a en plus de `amo` sont du même ordre que la part de l'Assurance maladie dans ces soins de longue durée, non publiée par financeur (estimé).
- **Autres auxiliaires médicaux** (−10,4 %, dépense −58,4 %, confiance moyenne). Le total du modèle comprend 2 117 M€ de soins « autres auxiliaires » (psychologues hors dispositif remboursé, ergothérapeutes, diététiciens, etc.) financés à 98 % par les ménages et absents d'Open DAMIR, qui ne retrace que les actes remboursés. Les 158 M€ d'écart sur `amo` ne sont pas expliqués : la fiche 17 de la DREES ne publie ni contrats ni prise en charge des cotisations pour ce groupe (`modes_remuneration.lacunes` du modèle).
- **Chirurgiens-dentistes** (−10,4 %, dépense −10,4 %, confiance haute). Sur les honoraires, AMO + C2S (5 517 M€) est à 1,3 % de `amo` (5 588 M€) ; l'écart restant est la prise en charge des cotisations (391 M€) et les contrats (195 M€, 18 M€ reconnus dans Open DAMIR). La dépense est inférieure de 1 073 M€ au total des honoraires du modèle (15 375 M€) : honoraires libres d'actes non présentés au remboursement, estimés par la DREES, et stomatologues (estimé).
- **Laboratoires** (+9,8 % ; +15,3 % avec les anatomo-cytopathologistes, que la DREES compte avec les laboratoires : 190 M€ pour les spécialités 37 et 38 ; dépense +13,0 % ; confiance haute). La DREES exclut de la CSBM les dépistages en laboratoire, classés en prévention (396 M€ en 2024, fiche 18, tableau 1, p. 130 du PDF) : Open DAMIR n'isole pas ces dépistages ; retranchés de la dépense (5 603 M€ avec les anatomo-cytopathologistes), l'écart devient +5,0 % (estimé).
- **Transporteurs** (−0,5 %, dépense −2,5 %, confiance haute). Concordance : trajets +0,2 %, garde ambulancière −1,0 % (549 contre 554 M€). L'aide transitoire des ARS et les contrats de bonne pratique (114 M€ dans le modèle) n'ont pas de nature reconnue.
- **Pharmacies** (+22,8 %, dépense +7,9 %, confiance moyenne). Les comptes de la santé nettent les médicaments de 5 192 M€ de remises conventionnelles ou d'accès dérogatoire (fiche 21, tableau 1, p. 144 du PDF, officiel) ; Open DAMIR est brut. Après déduction : 26 260 M€ pour l'AMO seule contre 26 034 M€ (+0,9 %), 26 775 M€ avec la C2S (+2,8 %). La dépense concorde poste par poste : médicaments délivrés en ville 30 263 M€ contre 30 175 M€ (+0,3 %), rétrocession hospitalière 2 242 contre 2 325 M€, honoraires de dispensation 4 432 contre 4 182 M€ (+6,0 %). Le total du modèle comprend 2 760 M€ de médicaments non remboursables, absents d'Open DAMIR.
- **Opticiens** (−31,9 %, rattachement fiable) et **audioprothésistes** (−13,7 %, rattachement moyennement fiable). La dépense concorde (−9,9 % et −1,7 %), pas le remboursé : 233 M€ (AMO 97, C2S 135) contre 342 M€ pour l'optique ; 395 M€ contre 457 M€ pour l'audioprothèse. Écart non expliqué ; Open DAMIR ne retrouve que 135 M€ de C2S sur l'optique en 2024, contre 216 M€ publiés par la DREES pour 2025 (fiche 23, tableau 3, p. 155 du PDF) : l'agrégat sous-estime peut-être la C2S de ce poste. À instruire (§ 7).
- **Distributeurs de dispositifs médicaux** (+2,6 %, dépense −1,1 %, confiance moyenne). Concordance.
- **Cliniques privées** (sans ventilation : +8,3 % ; privés lucratifs seuls −8,9 % ; avec le mode de fixation des tarifs du § 2.3 : +0,1 %, dépense +3,5 % ; confiance haute). Les comptes de la santé placent dans `cliniques` (poste p12000) les établissements « marchands » : tarifs par contrat avec l'ARH (code 7 : privés lucratifs, 21 251 M€, et privés non lucratifs facturant comme eux, 2 258 M€) et établissements thermaux (code 14 : 244 M€). Total 23 753 M€ contre 23 724 M€ pour `cliniques`. Les ESPIC sous dotation globale et les hôpitaux publics sont dans `chu_chr`, `ch` et `espic` du modèle, hors Open DAMIR sauf leurs actes et consultations externes (2 949 M€ repérés dans `hopital_public`).

### 2.2 Ventilation par spécialité du médecin et par type d'établissement

| Offreur ou poste | Modèle, `amo` | Open DAMIR, AMO + C2S | Écart | Modèle, total | Open DAMIR, dépense | Écart dépense |
|---|---|---|---|---|---|---|
| Médecins généralistes (spécialité 1), centres de santé compris | 8 901 | 8 551 | −350 (−3,9 %) | 11 391 | 10 604 | −787 (−6,9 %) |
| Médecins spécialistes, forfaits techniques d'imagerie compris | 12 008 | 11 943 | −65 (−0,5 %) | 16 783 | 16 571 | −212 (−1,3 %) |
| Généralistes, spécialistes et lignes non attribuées | 20 909 | 20 915 | +7 (0,0 %) | 28 175 | 27 633 | −541 (−1,9 %) |
| Chirurgiens-dentistes, stomatologues compris | 6 174 | 5 614 | −561 (−9,1 %) | 15 961 | 14 470 | −1 491 (−9,3 %) |
| Laboratoires, anatomo-cytopathologistes compris | 3 459 | 3 988 | +529 (+15,3 %) | 4 959 | 5 603 | +644 (+13,0 %) |
| Cliniques privées lucratives (type d'établissement 4) | 23 724 | 21 607 | −2 117 (−8,9 %) | 27 184 | 25 834 | −1 350 (−5,0 %) |
| Établissements facturant à l'activité (ex-OQN) : privés lucratifs + ESPIC (types 4, 6, 2 et 3) | 23 724 | 24 375 | +651 (+2,7 %) | 27 184 | 28 914 | +1 730 (+6,4 %) |
| Établissements publics (type 1) : actes et consultations externes, autres lignes | — | 3 562 | | — | 4 438 | |

Montants en M€, 2024 ; calculé (`ventilation-rapprochement-2024.tsv`). Règles : spécialité 1 = généralistes ; 18 et 36 (stomatologie, orthodontie) = dentistes, 79 M€ ; 37 et 38 (anatomo-cytopathologie, biologie) = laboratoires, 190 M€ ; autres spécialités, radiologie comprise = spécialistes ; 421 M€ non attribués (rémunération des CPTS 181, remplacements de praticiens territoriaux 90, orthoptistes facturant sous un médecin 68, expérimentations 30). Établissements : type 4 = privé lucratif ; 6, 2 et 3 = privé non lucratif, PSPH, ex-PJP ; 1 = public.

- **Généralistes et spécialistes** : la somme concorde (+0,0 %), pas le partage. Hors cotisations, Open DAMIR dépasse `amo` de 4,5 % pour `mg` (8 551 contre 8 181 M€) et de 4,3 % pour `ms` (11 943 contre 11 447 M€, forfaits techniques compris). Dans le détail, les honoraires de généralistes sont à +11 % (6 787 M€ contre 6 103 M€, nets de 326 M€ de franchises et avec 318 M€ d'imagerie : +11 %) et ceux des spécialistes, imagerie comprise, à −9 % (8 931 contre 9 824 M€ nets de franchises) : la spécialité administrative du médecin ne coïncide pas avec le rattachement de la DREES, qui part vraisemblablement de l'activité effective (estimé). Il vaut mieux ne comparer que `mg` + `ms`.
- **Forfaits** : permanence des soins 182 M€ pour les généralistes (modèle 184), assistants médicaux 94 contre 91, forfait médecin traitant 915 contre 958 ; ROSP, structure et contrats 566 contre 679 (le modèle y range les protocoles de coopération et le SAS) ; la rémunération des CPTS (181) n'est attribuée à personne.
- **Établissements** : les établissements privés lucratifs seuls sont à −8,9 % de `cliniques` ; avec les ESPIC dont l'ensemble des lignes est classé par type (types 6, 2 et 3), +2,7 %. Le type d'établissement ne dit pas le régime tarifaire, que `MFT_COD` donne (§ 2.3) : l'écart de 2,7 % vient de lignes d'ESPIC sous dotation globale ou médico-sociales.

### 2.3 Mode de fixation des tarifs de l'établissement

| Lignes d'établissement | Type d'établissement | AMO + C2S | Dépense |
|---|---|---|---|
| Séjours, forfaits et honoraires en établissement, tarifs par contrat avec l'ARH (code 7) | privé lucratif 21 251 ; privé non lucratif 2 258 | 23 509 | 27 761 |
| Cures : établissements thermaux (code 14) | privé lucratif 200 ; public 41 ; privé non lucratif 3 | 244 | 376 |
| Dotations globales (codes 2, 3, 4 et 15) | public 1 152 ; PSPH 113 ; privé lucratif 66 ; ex-PJP 18 ; privé non lucratif 3 | 1 351 | 1 995 |
| Médico-social et divers (codes 5, 9 à 11, 16 à 25, 40 à 51) | privé non lucratif 249 ; public 128 ; privé lucratif 10 | 387 | 360 |
| Mode de fixation des tarifs inconnu ou libre (codes 99, 1, 36) | privé non lucratif 119 ; privé lucratif 79 ; public 1 | 200 | 276 |
| Actes et consultations externes : dotations globales | public 2 235 ; PSPH 323 ; ex-PJP 25 ; privé lucratif 17 | 2 599 | 2 977 |
| Actes et consultations externes : autres régimes | privé lucratif 235 ; privé non lucratif 109 ; public 2 | 346 | 354 |
| Forfaits techniques d'imagerie : dotations globales (code 2, 3, 4) | privé lucratif 1 618 ; public 640 ; PSPH 149 ; privé non lucratif 18 ; ex-PJP 3 | 2 427 | 2 427 |
| Forfaits techniques d'imagerie : tarifs par contrat avec l'ARH (code 7) et autres | privé lucratif 249 ; privé non lucratif 27 | 276 | 276 |

Montants en M€, 2024 ; calculé (`mft-detail-2024.tsv`). Libellés officiels (lexique de 2021, onglet `MFT_COD`, repris dans `lexique-mft.tsv`) : 7 « tarifs par contrat avec ARH pour établissements privés » ; 14 « organismes nationaux de sécurité sociale et établissements thermaux » ; 2 « dotation globale fixée par autorité ministérielle » ; 3 et 4 « dotation globale fixée par ARH » pour les établissements publics et pour les établissements privés PSPH ; 15 « dotation pour établissements privés hors PSPH ». L'aide médicale de l'État est écartée.

- **`cliniques` se retrouve** : codes 7 et 14, 23 753 M€ contre 23 724 M€ (+0,1 %), et 28 138 M€ de dépense contre 27 184 M€ (+3,5 %). Les cures thermales concordent (242 M€ contre 243 M€) ; les dispositifs médicaux en sus sont à +11 % et les séjours à +3,7 %.
- **Le type d'établissement ne suffit pas** : parmi les lignes d'établissements « privés non lucratifs » (type 6), 2 258 M€ sont tarifés par contrat avec l'ARH (donc dans `cliniques`) et le reste relève du médico-social (249 M€) ou d'un régime tarifaire inconnu ou libre (119 M€). Les établissements de type « public » portent 1 089 M€ remboursés de lignes d'établissement sous dotation globale, absentes du champ de `cliniques`.
- **Forfaits techniques d'imagerie** : seuls 268 M€ sont facturés par des établissements tarifés par contrat avec l'ARH ; 2 428 M€ le sont par des établissements sous dotation globale (privés lucratifs 1 618 M€, publics 640 M€, PSPH 149 M€, autres 21 M€). Les forfaits techniques ne relèvent donc pas des cliniques du modèle ; l'écart de +1 474 M€ avec les 1 230 M€ de `ms` n'est pas expliqué par un double compte avec `cliniques`.

### 2.4 Soins de 2024 (fichiers de 2025)

| Offreur | Modèle, `amo` | Traité en 2024 | Soins de 2024 traités en 2024 | Soins de 2024 traités en 2025 | Soins de 2024 | Écart traité | Écart soins | Écart dépense, soins |
|---|---|---|---|---|---|---|---|---|
| mg+ms | 20 909 | 20 915 | 19 214 | 1 621 | 20 835 | 0,0 % | −0,4 % | −2,3 % |
| mg | 8 901 | 8 551 | 7 505 | 969 | 8 473 | −3,9 % | −4,8 % | −7,6 % |
| ms | 12 008 | 11 943 | 11 364 | 576 | 11 939 | −0,5 % | −0,6 % | −1,4 % |
| sage_femmes | 576 | 550 | 533 | 24 | 558 | −4,5 % | −3,1 % | −3,1 % |
| ide | 5 396 | 9 820 | 8 837 | 890 | 9 727 | +82,0 % | +80,3 % | +74,6 % |
| mk | 4 363 | 5 286 | 4 774 | 499 | 5 274 | +21,1 % | +20,9 % | +8,8 % |
| autres_ps | 1 526 | 1 368 | 1 296 | 85 | 1 381 | −10,4 % | −9,5 % | −58,0 % |
| dentistes | 6 174 | 5 614 | 5 457 | 144 | 5 601 | −9,1 % | −9,3 % | −9,6 % |
| labos | 3 459 | 3 988 | 3 791 | 146 | 3 937 | +15,3 % | +13,8 % | +11,8 % |
| transports | 6 400 | 6 366 | 5 745 | 522 | 6 267 | −0,5 % | −2,1 % | −4,0 % |
| pharmacies | 26 034 | 31 967 | 31 165 | 681 | 31 846 | +22,8 % | +22,3 % | +7,5 % |
| opticiens | 342 | 233 | 226 | 5 | 231 | −31,9 % | −32,4 % | −10,7 % |
| audio | 457 | 395 | 382 | 12 | 394 | −13,7 % | −13,8 % | −1,8 % |
| distrib_dm | 8 707 | 8 930 | 8 220 | 720 | 8 940 | +2,6 % | +2,7 % | −1,0 % |
| cliniques | 23 724 | 23 762 | 21 735 | 1 960 | 23 695 | +0,2 % | −0,1 % | +2,9 % |
| ij | — | 21 030 | 19 486 | 1 470 | 20 955 | | | |

Montants en M€ (AMO + C2S, offreurs ventilés comme aux § 2.2 et 2.3, cliniques = codes 7 et 14) ; calculé (`soins-2024.tsv`). Les soins de 2024 sont la somme des remboursements de 2024 dont l'année de soins est 2024 et de ceux de 2025 dont l'année de soins est 2024 (`tardifs-2025.tsv`, 41,2 millions de lignes retenues sur les douze fichiers de 2025) ; les remboursements de 2026 pour des soins de 2024, encore à venir, sont négligeables.

- **Le passage aux soins de 2024 change peu** : pour la plupart des offreurs, l'écart avec le modèle bouge de moins de 2 points (médecins +0,0 % → −0,4 % ; cliniques +0,2 % → −0,1 % (+0,2 % ici contre +0,1 % au § 2.3, qui écarte les lignes de moins de 0,5 M€) ; pharmacies +22,8 % → +22,3 % ; infirmiers +82,0 % → +80,3 %). Les plus forts effets : transports −0,5 % → −2,1 %, sages-femmes −4,5 % → −3,1 %, laboratoires +15,3 % → +13,8 %. Les conclusions des § 2.1 à 2.3 tiennent donc en année de soins.
- **Part des soins de 2024 remboursés en 2025** : 8 % pour les médecins (spécialistes 5 %, généralistes 11 %), 9 % pour les infirmiers, 8 % pour les cliniques, 2 % pour les pharmacies, 3 % pour les dentistes ; ce sont les ordres de grandeur du décalage de trésorerie entre soins et remboursement.
- 132 combinaisons de nature et de catégorie d'exécutant de 2025 n'existaient pas dans la table de 2024 ; elles sont classées à la volée avec les règles de `correspondre.py` (montants faibles).

## 3. Rattachement de la C2S

La note sur l'exercice coordonné (§ 8.4) laissait ce point à valider. **Officiel** : la DREES compte la complémentaire santé solidaire dans le financement de la Sécurité sociale. Fiche 23 (optique médicale), tableau 3 et lecture, p. 155 du PDF : « En 2025, la Sécurité sociale finance 367 millions d'euros des dépenses totales d'optique médicale […]. 216 millions d'euros correspondent à du financement de la Complémentaire santé solidaire ». Les agrégats vont dans le même sens (calculé) :

1. **Dentistes, honoraires** : `amo` 5 588 M€ ; Open DAMIR, AMO seule 4 537 M€ (−18,8 %), AMO + C2S 5 517 M€ (−1,3 %), 5 596 M€ avec les stomatologues (+0,1 %). La C2S dentaire (980 M€) comble l'écart.
2. **Centres de santé** (catégorie 2206) : AMO + C2S + forfaits = 2 142 M€ sur 3 522 M€, soit 60,8 % ; la DREES donne 60,5 % pour la Sécurité sociale (§ 8.2 de la note, cotisations comprises).
3. **Pharmacies, médecins, transports** : la C2S pèse 2 % ou moins du remboursé ; elle ne permet pas de trancher.
4. **CCSS, régime général** : pour la plupart des postes, l'AMO d'Open DAMIR est de 1,02 à 1,12 fois la CCSS (1,08 pour les dentistes) ; avec la C2S, 1,32 pour les dentistes. La CCSS semble donc exclure la C2S là où les comptes de la santé l'incluent (hypothèse).

Conséquence : la part C2S des cinq membres du § 8.3 de la note sur l'exercice coordonné se rattache à la Sécurité sociale (`amo`), non aux organismes complémentaires. Pour les centres dentaires : AMO 33,9 % + C2S 14,8 % = 48,7 % de Sécurité sociale, au lieu de 33,9 %. Réserve : l'agrégat paraît sous-estimer la C2S de l'optique (§ 2.1) ; la part C2S des centres, elle, est cohérente avec la DREES.

## 4. Modes de rémunération

### 4.1 Médecins

| Mode | Modèle, `amo` | Open DAMIR, AMO | Open DAMIR, C2S | Écart (AMO + C2S) |
|---|---|---|---|---|
| Honoraires hors imagerie (`honoraires`) | 13 441 | 12 848 | 351 | −241 |
| Honoraires d'imagerie (`honoraires_imagerie`) | 2 485 | 3 418 | 65 | +998 |
| Forfaits techniques d'imagerie (`forfaits_techniques`) | 1 230 | 2 705 | 0 | +1 474 |
| Forfait médecin traitant (`fmt`) | 968 | 952 | 0 | −16 |
| ROSP, forfait structure, OPTAM, contrats démographiques (`rosp`) + protocoles de coopération, SAS, contrats d'imagerie | 911 | 887 | 0 | −24 |
| Permanence des soins (`pds`) | 184 | 185 | 0 | +1 |
| Assistants médicaux (`assistants`) | 127 | 135 | 0 | +8 |
| Structures territoriales : CPTS et MSP (`structures`) | 164 | 183 | 0 | +19 |
| Expérimentations, article 51 (`experimentations`) | 52 | 37 | 0 | −15 |
| Aide à l'assurance en responsabilité civile (`rcp`) | 37 | 36 | 0 | −1 |
| Autres contrats (`autres_contrats`) | 28 | 16 | 0 | −12 |
| Prise en charge des cotisations (`cotisations`) | 1 281 | 0 | 0 | −1 281 |
| Franchises et participations forfaitaires, IVG en ville (lignes propres à Open DAMIR) | — | −636 | 0 | −636 |
| **Total** | **20 909** | **20 768** | **416** | **+275** |

Montants en M€. Statut : calculé. Open DAMIR range ses forfaits sous un code propre à chacun, sans distinguer généralistes et spécialistes ; le tableau réunit donc `mg` et `ms`. Les modes `rosp`, `protocoles`, `sas` et `contrats_imagerie` du modèle sont comparés ensemble : les natures reconnues (forfait structure 1178 et 1179, ROSP 1145, 1146, 1148, 1180, 1181, OPTAM 1182, aides à l'installation et contrats démographiques 1640 à 1652) couvrent 886 M€, contre 911 M€ pour les quatre modes du modèle.

Constats :
- Forfaits concordants à moins de 7 % : médecin traitant (1173) 952 M€ contre 968 M€ ; permanence des soins (1990 à 1999) 185 contre 184 ; assistants médicaux (1088, déduit) 135 contre 127 ; aide à l'assurance en responsabilité civile (4396) 36 contre 37.
- **Structures territoriales** : 183 M€ dans Open DAMIR (nature 1927, ACI CPTS) contre 164 M€ dans le modèle (+11,6 %) ; l'ACI MSP n'a pas de nature (§ 9.3 de la note) et la DREES n'en rattache qu'une partie aux médecins (§ 8.2 de la note).
- **Expérimentations** (article 51) : 37 M€ rattachés à des médecins contre 52 M€ ; 20 M€ sont versés à des centres de santé et 39 M€ à des établissements (nature 1195), que la DREES peut rattacher aux médecins.
- Honoraires, imagerie et forfaits techniques : voir § 2.1.

### 4.2 Autres offreurs

Infirmiers :

| Mode | Modèle, `amo` | Open DAMIR, AMO | Open DAMIR, C2S | Écart (AMO + C2S) |
|---|---|---|---|---|
| Soins infirmiers (`soins`) : actes en AMI, bilans de soins infirmiers (PEC lourde, intermédiaire, légère), majorations | 3 984 | 7 693 | 59 | +3 769 |
| Frais de déplacement (`deplacements`) : IFD et IK | 1 086 | 2 081 | 14 | +1 009 |
| Contrats et assimilés (`contrats`) | 116 | 53 | 0 | −63 |
| Prise en charge des cotisations (`cotisations`) | 211 | 0 | 0 | −211 |
| Franchises (lignes propres à Open DAMIR) | — | −80 | 0 | −80 |
| **Total** | **5 396** | **9 747** | **74** | **+4 424** |

Chirurgiens-dentistes :

| Mode | Modèle, `amo` | Open DAMIR, AMO | Open DAMIR, C2S | Écart (AMO + C2S) |
|---|---|---|---|---|
| Honoraires (`honoraires`) | 5 588 | 4 537 | 980 | −71 |
| Contrats et assimilés (`contrats`) | 195 | 18 | 0 | −177 |
| Prise en charge des cotisations (`cotisations`) | 391 | 0 | 0 | −391 |
| **Total** | **6 174** | **4 555** | **980** | **−639** |

Transporteurs sanitaires :

| Mode | Modèle, `amo` | Open DAMIR, AMO | Open DAMIR, C2S | Écart (AMO + C2S) |
|---|---|---|---|---|
| Trajets (`trajets`) | 5 732 | 5 746 | 41 | +55 |
| Indemnités de garde ambulancière (`garde`) | 554 | 549 | 0 | −5 |
| Aide transitoire des ARS, contrats de bonne pratique, autres contrats | 115 | 67 | 0 | −48 |
| Franchises (lignes propres à Open DAMIR) | — | −36 | 0 | −36 |
| **Total** | **6 400** | **6 325** | **41** | **−35** |

Pharmacies :

| Mode | Modèle, `amo` | Open DAMIR, AMO | Open DAMIR, C2S | Écart (AMO + C2S) |
|---|---|---|---|---|
| Médicaments remboursables, rétrocession comprise (`medicaments`), avant remises | 22 402 | 28 854 | 391 | +6 843 |
| Honoraires de dispensation (`dispensation`) | 3 431 | 3 262 | 124 | −45 |
| Rémunérations forfaitaires et actes des pharmaciens (`forfaits`) | 201 | 264 | 0 | +63 |
| Franchises (lignes propres à Open DAMIR) | — | −927 | 0 | −927 |
| **Total** | **26 034** | **31 452** | **515** | **+5 933** |

Cliniques privées (établissements tarifés par contrat avec l'ARH et établissements thermaux, codes 7 et 14 de `MFT_COD` ; § 2.3) :

| Mode | Modèle, `amo` | Open DAMIR, AMO | Open DAMIR, C2S | Écart (AMO + C2S) |
|---|---|---|---|---|
| Séjours et séances MCO, SMR, psychiatrie, HAD (`mco`, `smr`, `psy`, `had`) ; Open DAMIR : frais de séjour, forfaits, suppléments et MIG non ventilés | 15 172 | 15 676 | 57 | +561 |
| Dialyse (`dialyse`) | 1 488 | 1 029 | 2 | −457 |
| Médicaments en sus (`medicaments_sus`) | 880 | 1 493 | 0 | +613 |
| Dispositifs médicaux en sus (`dm_sus`) | 972 | 1 079 | 0 | +107 |
| Cures thermales (`cures`) | 243 | 242 | 0 | −1 |
| Honoraires des praticiens (`honoraires`) | 4 645 | 4 190 | 2 | −453 |
| Contrats et assimilés (`contrats`) | 195 | 87 | 0 | −108 |
| Prise en charge des cotisations (`cotisations`) | 129 | 0 | 0 | −129 |
| Expérimentations, franchises et participations (lignes propres à Open DAMIR) | — | −104 | 0 | −104 |
| **Total** | **23 724** | **23 692** | **62** | **+30** |

Montants en M€. Statut : calculé (`mft-rapprochement-2024.tsv`). Total à +0,1 %. Par mode : séjours +3,7 % ; dialyse −31 % (centres de dialyse associatifs ou hospitaliers hors de ce régime tarifaire : à vérifier) ; médicaments en sus +70 % (hypothèse non vérifiée : le modèle les compte nets de remises, comme les autres médicaments) ; dispositifs médicaux en sus +11 % ; cures thermales −0,3 % ; honoraires des praticiens −10 % ; contrats −55 %. Le découpage par mode du modèle est « estimé » : ces écarts ne prouvent pas d'erreur.

## 5. ONDAM et CCSS

| Poste de la CCSS (régime général, 2024) | CCSS | Open DAMIR, AMO | Rapport | Open DAMIR, AMO + C2S | Rapport |
|---|---|---|---|---|---|
| Généralistes et spécialistes (honoraires, hors forfaits) | 21 007 | 18 972 | 0,90 | 19 388 | 0,92 |
| Rémunérations forfaitaires (médecins) | 2 248 | 2 432 | 1,08 | 2 432 | 1,08 |
| Sages-femmes | 516 | 542 | 1,05 | 550 | 1,07 |
| Dentistes | 4 207 | 4 555 | 1,08 | 5 535 | 1,32 |
| Infirmiers | 8 868 | 9 747 | 1,10 | 9 820 | 1,11 |
| Masseurs-kinésithérapeutes | 4 876 | 5 170 | 1,06 | 5 286 | 1,08 |
| Orthophonistes et orthoptistes | 1 140 | 1 276 | 1,12 | 1 368 | 1,20 |
| Laboratoires | 3 623 | 3 692 | 1,02 | 3 798 | 1,05 |
| Transports de malades | 5 773 | 6 325 | 1,10 | 6 366 | 1,10 |
| Médicaments | 29 938 | 31 452 | 1,05 | 31 967 | 1,07 |
| Dispositifs médicaux | 8 435 | 9 296 | 1,10 | 9 557 | 1,13 |
| Indemnités journalières | 16 284 | 21 030 | 1,29 | 21 030 | 1,29 |

CCSS : rapport de juin 2025, tableau 1 « Évolution des prestations de soins de ville », p. 85 du PDF (régime général y compris anciens affiliés du régime social des indépendants, 2024 ; officiel). Open DAMIR couvre tous les régimes : le rapport attendu est celui de l'ensemble sur le régime général, soit environ 1,05 à 1,12 (hypothèse : le régime général pèse environ 90 % de la dépense). La CCSS n'a pas de ligne « imagerie » ni « honoraires en clinique » : son poste « généralistes + spécialistes » (21 007 M€) est supérieur aux 18 972 M€ d'honoraires de ville d'Open DAMIR (rapport 0,90) ; en ajoutant les 4 428 M€ d'honoraires de praticiens en établissement privé, le rapport est de 1,11, voisin de celui des autres postes : les honoraires en clinique font partie des soins de ville de la CCSS (estimé). Pour les dentistes, le rapport tombe à 1,08 sans la C2S (§ 3). Les indemnités journalières maladie et accidents du travail seules donnent 1,05 (17 100 contre 16 284 M€), comme les autres postes ; le rapport de 1,29 du tableau vient des indemnités de maternité et de paternité (3 930 M€).

| Ligne | M€ | Statut |
|---|---|---|
| Open DAMIR : remboursé de l'Assurance maladie et de la C2S, offreurs de ville (rétrocession comprise) | 95 624 | calculé |
| + indemnités journalières maladie et accidents du travail (natures 6111 à 6118, 6120, 6131, 6191) | 17 100 | calculé |
| − remises conventionnelles ou d'accès dérogatoire sur les médicaments (comptes de la santé) | −5 192 | officiel |
| + prise en charge des cotisations des professionnels de santé (modes « cotisations » du modèle, hors cliniques) | 2 130 | officiel (DREES) |
| = Open DAMIR rapporté au périmètre de l'ONDAM soins de ville | 109 662 | calculé |
| ONDAM 2024, sous-objectif « soins de ville » (constat d'octobre 2025) | 109 900 | officiel |
| ONDAM 2024, indemnités journalières des soins de ville (hors crise) | 17 083 | officiel |
| Open DAMIR, indemnités journalières maladie et accidents du travail | 17 100 | calculé |
| Open DAMIR, indemnités journalières de maternité, paternité et adoption (natures 6121 à 6126, 62xx) | 3 930 | calculé |

ONDAM : sous-objectif « soins de ville » de 2024, constat d'octobre 2025 (`data/agregats.json`, `ondam_sous_objectifs.so_ville`). La concordance du passage (−0,2 %) est en partie fortuite : la C2S compte pour 2 611 M€ dans la somme, la prise en charge des cotisations est celle des comptes de la santé (2 130 M€) et non celle de la CCSS, et la clause de sauvegarde n'est pas prise en compte ; sans la C2S, l'écart est de −2,6 %. À lire comme une cohérence d'ordre de grandeur (calculé), non comme une preuve. La concordance des indemnités journalières maladie et accidents du travail (17 100 M€ contre 17 083 M€) est en revanche robuste (natures 6111 à 6118, 6120, 6131, 6191) ; les 3 930 M€ d'indemnités de maternité, de paternité et d'adoption n'entrent donc pas dans l'ONDAM « soins de ville » (calculé, d'après cette concordance). Les « rémunérations forfaitaires » de la CCSS (2 248 M€ pour le régime général, 2 432 M€ dans Open DAMIR, rapport 1,08) sont cohérentes avec les 2 471 M€ de forfaits de médecins du modèle.

## 6. Écarts de champ connus : ordres de grandeur

| Cause de l'écart | Effet sur la comparaison | Montant 2024 | Statut |
|---|---|---|---|
| Prise en charge des cotisations (modes « cotisations » du modèle) | Dans le modèle, pas dans Open DAMIR | 2 130 M€ pour les offreurs de ville (mg 720, ms 561, dentistes 391, ide 211, mk 210, sage-femmes 16, labos 21) et 129 M€ pour les cliniques | officiel (DREES) |
| Soins de longue durée fournis par des infirmiers et des kinésithérapeutes | Dans Open DAMIR, hors CSBM | 5 257 et 1 235 M€ (dépense) | officiel (DREES) |
| Remises conventionnelles sur les médicaments | Déduites par la DREES, non par Open DAMIR | 5 192 M€ | officiel (DREES) |
| Dépistages en laboratoire (prévention) | Dans Open DAMIR, hors CSBM | 396 M€ | officiel (DREES) |
| Consultations de prévention des médecins | Dans Open DAMIR, hors CSBM | environ 170 M€ | calculé |
| Soins non remboursables (médicaments, autres auxiliaires, honoraires libres, optique hors panier) | Dans le modèle, pas dans Open DAMIR | 2 760 M€ de médicaments, 2 117 M€ de soins d'autres auxiliaires, 1 073 M€ d'écart sur la dépense des dentistes | calculé |
| Date de remboursement contre date de soins | Open DAMIR : mois de traitement | 2 à 10 % du remboursé porte sur des soins antérieurs ; effet net de −1,6 % à +1,5 % selon l'offreur (§ 2.4) | calculé |
| ACI MSP | Pas de nature dans Open DAMIR | 181 M€ (Cour des comptes) | officiel |
| C2S | Dans `amo` (fiche 23, p. 155) ; absente de la CCSS (hypothèse) | 2 868 M€ | calculé |
| Aide médicale de l'État | Codée comme la C2S dans Open DAMIR, financée par l'État | 642 M€ | calculé |
| Contrats sans nature reconnue | Aide transitoire des ARS et contrats de bonne pratique des transports : dans le modèle, pas dans Open DAMIR. Protocoles de coopération, SAS et contrats d'imagerie des médecins (166 M€) : à comparer avec `rosp` | 114 M€ (transports) | calculé |
| Forfaits des services de soins infirmiers à domicile, des EHPAD, MIGAC et dotations des établissements publics | Hors Open DAMIR | non mesuré | |
| Établissements publics (ex-DG) et ESPIC sous dotation | Hors Open DAMIR, sauf actes et consultations externes facturés | 2 949 M€ de consultations et actes externes repérés | calculé |

## 7. Anomalies du modèle repérées et corrections proposées

Aucune valeur de `data/` n'est modifiée. Les corrections concernent des notes d'écart de champ et des découpages « estimés » ; aucune ne porte sur un total officiel de la DREES, que le modèle reprend tel quel.

| N° | Constat | Proposition | Niveau |
|---|---|---|---|
| 1 | Le modèle ne dit pas que `ide` (5 944 M€) et `mk` (6 399 M€) sont les seuls soins courants de la CSBM : une lecture par l'ONDAM ou par Open DAMIR en donne 9,8 et 5,3 Md€ remboursés (AMO + C2S). | Ajouter à la fiche et à « Sources et méthodes » un écart de champ nommé : soins de longue durée des infirmiers (5 257 M€) et des kinésithérapeutes (1 235 M€), à lire dans le poste `sld` ; ne pas confronter `ide` ou `mk` aux données de la Cnam sans cette note. | haut |
| 2 | La C2S est dans `amo` (fiche 23, p. 155) ; le modèle ne le dit pas. | L'écrire dans « Sources et méthodes » et rattacher la part C2S des centres de santé à la Sécurité sociale (§ 3). | haut |
| 3 | Les médicaments du modèle sont nets de remises (5 192 M€) ; les statistiques de la Cnam et la CCSS sont brutes. | Ajouter un écart de champ à la fiche des pharmacies (le libellé du mode « nets des remises » le dit déjà). | moyen |
| 4 | Laboratoires : le modèle exclut 396 M€ de dépistages (prévention). | Idem, à la fiche des laboratoires. | bas |
| 5 | Mode `deplacements` des infirmiers (1 086 M€, « estimé ») : Open DAMIR donne 2 081 M€ (IFD 1 834 M€, IK 247 M€). Part des déplacements : 21 % dans le modèle, 34 % dans Open DAMIR (hors bilans de soins). | Recaler le découpage `soins` / `deplacements` à l'aide d'Open DAMIR une fois la nature 1842 « IFD des auxiliaires » vérifiée (risque de double compte avec 1848). | moyen |
| 6 | Modes `protocoles` (83 M€), `sas` (36 M€) et `contrats_imagerie` (47 M€) sans nature reconnue ; leur somme avec `rosp` correspond à Open DAMIR (911 contre 887 M€). | Ne pas recouper ces modes séparément ; les signaler comme regroupés avec `rosp` dans la vue comparative. | bas |
| 7 | Transports : `aide_ars` (88 M€) et `bonne_pratique` (26 M€) sans nature reconnue ; 67 M€ de natures de contrats d'affectation incertaine. | Laisser tel quel ; à confirmer avec la Cnam. | bas |
| 8 | Opticiens (342 M€) et audioprothésistes (457 M€) : Open DAMIR donne 233 et 395 M€ (AMO + C2S). La dépense est proche (−9,9 % et −1,7 %). | Vérifier le contenu de `amo` du poste (paniers 100 % santé, C2S : Open DAMIR n'en retrouve que 135 M€ pour l'optique contre 216 M€ publiés en 2025). Pour l'audioprothèse, les natures 3586 à 3589 sont déduites. | moyen |
| 9 | `cliniques`, selon le mode de fixation des tarifs : total à +0,1 %, mais modes `dialyse` (1 488 contre 1 031 M€), `medicaments_sus` (880 contre 1 493 M€), honoraires (4 645 contre 4 192 M€), contrats (195 contre 87 M€) éloignés. | Ne rien corriger : le découpage du modèle est « estimé ». Interroger la DREES sur le champ de la dialyse et sur le traitement des remises des médicaments en sus. | moyen |
| 11 | Partage `mg` / `ms` : à partir de la spécialité administrative, les honoraires de généralistes sont à +11 % et ceux des spécialistes à −9 % ; la somme concorde. | Ne pas présenter `mg` et `ms` séparément comme vérifiés par Open DAMIR ; vérifier la règle de rattachement de la DREES. | moyen |
| 10 | Autres auxiliaires (`autres_ps`) : −158 M€ d'AMO sans explication. | À rapprocher des fiches de la DREES (fiche 17) ; pas d'action sur le modèle. | bas |

Ce qui est confirmé, sans anomalie : forfait médecin traitant, permanence des soins, assistants médicaux, aide à l'assurance en responsabilité civile, transports (trajets et garde), distributeurs de dispositifs médicaux, honoraires des dentistes, médicaments en ville hors remises, indemnités journalières de l'ONDAM.

## 8. Lacunes et suite

- **Levées par les nouveaux agrégats** : spécialité du médecin (séparation de `mg` et `ms`, stomatologues, anatomo-cytopathologistes), type d'établissement exécutant (cliniques lucratives, ESPIC, public) et mode de fixation des tarifs (ex-OQN contre dotation globale). Chaque lecture des douze fichiers de 2024 (11,6 Go compressés) a pris une heure en quatre flux parallèles ; les transferts coupés par le serveur ont été repris, et les tailles et empreintes reçues sont toujours celles de `fichiers-2024.tsv`.
- **Reste hors de portée** : (1) les établissements sous dotation globale (hôpitaux publics, ESPIC ex-DG), absents d'Open DAMIR hors actes et consultations externes ; (2) la règle de rattachement des médecins de la DREES, que la spécialité administrative ne reproduit pas à mieux de 10 % entre `mg` et `ms`. L'année de soins est levée par la lecture des fichiers de 2025 (§ 2.4).
- **Autres années** : la table de correspondance vaut pour toute année d'Open DAMIR, aux natures nouvelles près ; les trois scripts prennent l'année en argument (les agrégats des autres années restent à produire).
- **Lexique** de 2021 : 227 natures sans libellé (12,7 Md€ de dépense ou de remboursé). Un lexique plus récent permettrait de remplacer les déductions.
- **Erreur corrigée le 8 décembre** : la première version de `correspondre.py` rangeait chez les médecins de ville 362 M€ d'actes d'imagerie de médecins exerçant en établissement ; ils sont maintenant dans `cliniques` (honoraires). Les montants de ce rapport sont ceux de la version corrigée.

## 9. Points à valider

1. Rattachement de la C2S à la Sécurité sociale (§ 3) : l'appliquer à la note sur l'exercice coordonné et à « Sources et méthodes » ?
2. Note d'écart de champ pour les infirmiers et les kinésithérapeutes (n° 1) : l'ajouter dans le modèle ?
3. Affectation des natures déduites (3586 à 3589 audioprothèses ; 4231 à 4234 garde ambulancière ; 1088 assistants médicaux) : à confirmer auprès de la Cnam.
4. Partage `mg` / `ms` du modèle (n° 11) : à faire vérifier par la DREES.

## 10. Fichiers produits et empreintes

`sources/open-damir/` : `correspondance-natures.tsv`, `correspondre.py`, `rapprocher.py`, les quatre fichiers `rapprochement-*-2024.tsv`, `agreger-ventilation.awk`, `consolider-ventilation.py`, `ventilation-2024.tsv`, `ventiler.py`, `ventilation-rapprochement-2024.tsv` `ventilation-modes-2024.tsv`, `agreger-mft.awk`, `consolider-mft.py`, `mft-2024.tsv`, `lexique-mft.tsv`, `ventiler-mft.py`, `mft-detail-2024.tsv`, `mft-rapprochement-2024.tsv`, `agreger-tardifs.awk`, `consolider-tardifs.py`, `tardifs-2025.tsv`, `soins-annee.py` et `soins-2024.tsv`. Les douze fichiers de 2025 sont ceux de `fichiers-2025.tsv` (mêmes tailles et empreintes reçues). Les douze fichiers mensuels lus pour `ventilation-2024.tsv` et `mft-2024.tsv` sont ceux de `fichiers-2024.tsv` (mêmes tailles et empreintes SHA-256 reçues). Empreintes SHA-256 (8 décembre 2026) :

- `correspondre.py` : `03a15941223cff33f59fccf1833ed5fef858ba080044004233627150a6e87019` ;
- `rapprocher.py` : `49e3f722e86b337886efe1a39c4c05ba43048a553d082e64ff1fa542e7e359d2` ;
- `correspondance-natures.tsv` : `b4618154575a4937115af48aa76211840919144995d24e86909c40c32de1d4c2` ;
- `rapprochement-2024.tsv` : `2969c15355105f0644d43ee2f68ce2ab985867a718591b70a76eaa9f17964f56` ;
- `rapprochement-modes-2024.tsv` : `4bd92e48b941364805e935e1a818e39ab369fc31961db0d6f08263343f9dc021` ;
- `rapprochement-natures-2024.tsv` : `72df26e27bb3b8a27b571422addfb5ae38494e68da7d58e91641b48c8236efac` ;
- `rapprochement-ccss-2024.tsv` : `9f3d82da5b247d2366c06bd5f9ee079ead7278b2506bd9bb8c0d346d9f1b2c73` ;
- `agreger-ventilation.awk` : `a5db5d9beab84680464fd1f380359d8c538f42bcfbd1214da30248aefd5c43a4` ;
- `consolider-ventilation.py` : `008751b62bef411b8392e3a886936022750e1ec39e228f73b2bc149c5d2ed2ee` ;
- `ventilation-2024.tsv` : `55b3c83de037df72541fe331ae29c9fb1cb682cfaccfa51af99e4ff791070145` ;
- `ventiler.py` : `72d7c3f180594a212e43c8cdf11df0404f978e14b5acd696bd31ea28ca3b274a` ;
- `ventilation-rapprochement-2024.tsv` : `3074d01ab74860c8432f381ea955a1a684e5a0dbf06683e0a43360f4146c72f5` ;
- `ventilation-modes-2024.tsv` : `7aa34058c310eb20e776af743bb2d16d12d9266ebb821b4de84f740d0e1d80f9` ;
- `agreger-mft.awk` : `ab1d8bfb2362c87b91e38949b63b6b7b828f58a300fd3496be78e88e86506f80` ;
- `consolider-mft.py` : `9e4472ed88a34b4988d80888669d4030bc10ed72a676f01d3859f52e21b09ccf` ;
- `mft-2024.tsv` : `4409e7dab9f66bb348140adf0d7547d4c101d13d61371fad7f4f87670d171cc9` ;
- `lexique-mft.tsv` : `3d900cb5f90bf434066e98748d889fc44047172f39be6495cdaea129ff800088` ;
- `ventiler-mft.py` : `4df7a73281f49e4524db16052cd5579724550d9b5757227b423e991d29f0b5b6` ;
- `mft-detail-2024.tsv` : `27aa98677be4fa2263c1f120e149c31d07e2765d048b6cdb9fb64127fae6b816` ;
- `mft-rapprochement-2024.tsv` : `25e8154ce350fce33a13567084911ec7effe1b84ef97ddcd2c2744f2c2086e79` ;
- `agreger-tardifs.awk` : `f1cee637a24a0e5f03c02ddb43cc16db0ac4b64ff58721e4454c909101cadbc4` ;
- `consolider-tardifs.py` : `17a1ec973ad84f4717677236e508cb2afd98e7ed7c096e400764fe379d6794f4` ;
- `tardifs-2025.tsv` : `1ea05655a4d3e3bfda454b28c611ddf6477a617d6fd9606e88ec0cc6e6168243` ;
- `soins-annee.py` : `4f7e150f64ca0f8cfe307e9795ae42cdd7c8cde0a586606dfd9c8906d919eb57` ;
- `soins-2024.tsv` : `93517e287ee0cb98c3e18b514997df5eba03314383b4be8d252f37a7621a0774` .
