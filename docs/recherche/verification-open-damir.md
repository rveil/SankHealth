# Vérification des chiffres du modèle avec Open DAMIR (2024)

Note de recherche du 8 décembre 2026, Raphaël Veil. Objet : confronter, pour 2024, les montants d'Open DAMIR aux financements du modèle (`data/consommation.json`), offreur par offreur, et proposer ce qu'il faudrait corriger. Suite de `docs/recherche/exercice-coordonne.md` (§§ 8 et 9). Aucune donnée du SNDS : seuls les agrégats d'Open DAMIR déjà présents dans `sources/open-damir/` sont lus ; rien n'a été retéléchargé. Rien n'est corrigé dans `data/`, `src/`, `tests/` ni `outils/` : les corrections sont seulement proposées (§ 7).

Conventions. Montants en millions d'euros courants (M€). « Officiel » : publié tel quel ; « calculé » : obtenu par une formule explicite à partir de chiffres officiels ou des agrégats ; « estimé » : repose sur une hypothèse. « Modèle » : année 2024 de `data/consommation.json`, soit le financement par la Sécurité sociale (`amo`, poste f110 de la DREES), soit le total des quatre financeurs (`amo`, `etat`, `amc`, `menages`). « Open DAMIR » : remboursements **traités** en 2024 (mois de traitement de janvier à décembre).

## En bref

- **Concordance d'ensemble là où le champ est le même** (calculé). Remboursé de l'Assurance maladie (AMO) et de la C2S contre `amo` : médecins +3,1 % (+9,8 % hors prise en charge des cotisations, absente d'Open DAMIR), transporteurs −0,5 %, distributeurs de dispositifs médicaux +2,6 %, sages-femmes −4,5 % (−1,8 % hors cotisations) ; dentistes −1,3 % sur les seuls honoraires. Dépense contre total du modèle : médecins +1,0 %, transporteurs −2,5 %, dispositifs médicaux −1,1 %, audioprothésistes −1,7 %. Passé au périmètre de l'ONDAM « soins de ville », Open DAMIR donne 110 025 M€ contre 109 900 M€ publiés (+0,1 %), et les indemnités journalières maladie et accidents du travail 17 100 M€ contre 17 083 M€ (+0,1 %).
- **Les gros écarts viennent du champ, pas d'une erreur du modèle.** Infirmiers (+82 %) et kinésithérapeutes (+21 %) : la CSBM exclut les soins de longue durée fournis par ces professions (bilans de soins infirmiers, patients dépendants à domicile), que les comptes de la santé classent en soins de longue durée (5 257 M€ pour les infirmiers, 1 235 M€ pour les kinésithérapeutes en 2024) ; avec ces montants, la dépense d'Open DAMIR est à −6,5 % et −8,7 % du total. Pharmacies (+22,8 %) : les remises sur les médicaments (5 192 M€) ne sont pas déduites dans Open DAMIR ; après déduction, +2,8 %. Laboratoires (+9,8 %) : les dépistages en laboratoire sont classés en prévention par la DREES (396 M€). Cliniques (+6,8 %) : l'agrégat ne permet pas de séparer les cliniques privées des ESPIC facturant comme elles.
- **La C2S est comptée dans la Sécurité sociale** (`amo`) par les comptes de la santé (officiel : fiche 23, tableau 3, p. 155 du PDF), ce que les agrégats confirment : sur les honoraires des dentistes, AMO seule −18,8 %, AMO + C2S −1,3 % ; pour les centres de santé, 60,8 % de la dépense contre 60,5 % (§ 3). Ce point, laissé ouvert au § 8.4 de la note sur l'exercice coordonné, est donc réglé.
- **Les rémunérations forfaitaires des médecins se retrouvent presque à l'euro** : 2 432 M€ dans Open DAMIR (natures forfaitaires reconnues) contre 2 471 M€ dans le modèle hors cotisations (§ 4) ; permanence des soins 185 contre 184, forfait médecin traitant 952 contre 968, aide à l'assurance en responsabilité civile 36 contre 37.
- **Deux ventilations manquent vraiment** : la spécialité du médecin (généraliste ou spécialiste, ville) et le type d'établissement (privé lucratif, ESPIC, public) ne sont pas dans `natures-2024.tsv`. Les rapprocher exigerait de relire les douze fichiers (environ 12 Go) avec deux variables de plus, `PSE_SPE_SNDS` et `ETE_TYP_SNDS` ; non fait (§ 8). Le rapprochement des médecins se fait donc sur `mg` + `ms`.
- **Anomalies proposées** (§ 7) : notes d'écart de champ à ajouter pour les infirmiers, les kinésithérapeutes, les pharmacies et les laboratoires ; rattachement de la C2S à documenter et à reprendre dans la note sur l'exercice coordonné ; des découpages « estimés » à recaler quand la ventilation par établissement sera disponible ; un écart non expliqué sur les opticiens et audioprothésistes.

## 1. Méthode

### 1.1 Données

- **Open DAMIR** : `sources/open-damir/natures-2024.tsv` (toutes les natures de prestation de 2024, par groupe d'établissement exécutant : `cds` centres de santé, `ville` exécutant sans établissement, `autre` établissements ; par catégorie et statut de l'exécutant ; par année de soins), `centres-2024.tsv` (profession de l'exécutant dans les centres de santé), `lexique-nomenclatures.tsv`. Au total : remboursé de l'Assurance maladie 157 310 M€, dépense 167 785 M€, remboursé de la C2S 3 511 M€ (calculé). Sur ces 3 511 M€, 642 M€ sont l'aide médicale de l'État, codée comme la C2S (natures 2237, 2250, 2253) et financée par l'État : mise à part.
- **Modèle** : financement 2024 de chaque offreur (`offreurs[].financement.par_annee`) et de chaque mode de rémunération (`modes_remuneration`), tels qu'importés des comptes de la santé de la DREES (édition 2026).
- **Autres sources** : DREES, *Les dépenses de santé en 2025* (extraits `sources/drees-fiches/cns-2026-ouvrage-remunerations-extrait.txt`) ; CCSS, rapport de juin 2025 (`sources/ccss/ccss-2025-06-remunerations-forfaitaires-extrait.txt`) ; `data/agregats.json` (ONDAM).

### 1.2 Table de correspondance

`sources/open-damir/correspondance-natures.tsv` (produite par `correspondre.py`) rattache chaque ligne (nature de prestation, groupe d'exécutant, catégorie d'exécutant) à un offreur et à un mode de rémunération du modèle. Elle compte 3 390 lignes pour 1 030 natures, dont 227 sans libellé dans le lexique de 2021 (calculé).

- **Offreur** : par la catégorie de l'exécutant (`PSE_ACT_CAT` : médecin, dentiste, sage-femme, infirmier, masseur, pédicure, orthoptiste ou orthophoniste, laboratoire) ; par la nature quand l'exécutant est un fournisseur (33xx pharmacies, 35xx optique, audioprothèses et autres dispositifs, 42xx transports) ou un établissement (21xx à 23xx séjours et forfaits : cliniques) ; par la profession pour les centres de santé (`centres-2024.tsv`). Les médecins ne sont pas séparés en généralistes et spécialistes (offreur `mg_ms`) sauf par la nature quand elle est propre à l'un des deux (borne basse).
- **Mode** : l'identifiant de `modes_remuneration` quand le rapprochement est possible (`fmt`, `rosp`, `pds`, `assistants`, `structures`, `experimentations`, `rcp`, `garde`, `dispensation`, etc.) ; sinon un libellé propre à cette vérification (`franchises_participations`, `ace`, `indemnites_journalieres`, etc.).
- **Statut** : « lexique » si la nature a un libellé officiel ; « déduit » sinon (profil de la catégorie d'exécutant, des montants et des quantités). 692 lignes sont déduites, soit 5,7 % du remboursé en valeur absolue. Une colonne « confiance » (haute, moyenne, faible) porte un jugement sur le choix de l'offreur et du mode ; 6,2 % du remboursé est de confiance faible (forfaits techniques d'imagerie, actes et consultations externes d'établissements, forfaits sans libellé).
- **Déductions principales** (« déduit ») : natures 3586 à 3589, audioprothèses (dépense de 1 916 M€ et 1,0 million d'appareils, contre 1 950 M€ publiés pour le poste) ; 4231 à 4234, indemnités de garde ambulancière (549 M€ contre 554 M€) ; 1088, aide à l'embauche d'assistants médicaux (135 M€ contre 127 M€) ; 3146 à 3165, actes de kinésithérapie ; 1325, 1353, 1354, 1454, 1455, actes dentaires de la CCAM ; 4230 et 4237, forfaits de transport ; 2110, 2148, 2169, 2192, 2200, forfaits d'établissement.
- Toutes les lignes sont affectées : la somme des montants de la table égale le remboursé total (157 310 M€).

### 1.3 Conventions de calcul

- Les montants sont les remboursements traités en 2024, tous soins confondus. La part des soins de 2024 est de 90 à 98 % selon l'offreur (84,6 % pour l'ensemble, indemnités journalières comprises ; colonne `soins_annee_pct`). Les soins de 2023 traités en 2024 compensent à peu près les soins de 2024 traités en 2025 : l'écart tient à la croissance de la dépense, soit moins de 1 % (estimé).
- « AMO » = `FLT_REM_MNT`, net des franchises et participations forfaitaires (lignes négatives, rattachées à l'offreur concerné) ; « C2S » = remboursement des lignes « ticket modérateur C2S » et « forfait C2S » ; la dépense est `FLT_PAI_MNT` (dépassements compris).
- Centres de santé : catégorie d'établissement 2206 seule ; les dispensaires et centres de PMI (2201, 2202 : 48 M€ remboursés) sont isolés.
- Un écart se lit « Open DAMIR moins modèle ».

### 1.4 Reproduction

```
python3 sources/open-damir/correspondre.py   # produit correspondance-natures.tsv
python3 sources/open-damir/rapprocher.py     # produit rapprochement-2024.tsv, -modes-, -natures-, -ccss-
```

Les deux scripts ne lisent que les agrégats déjà présents et `data/*.json`. Le second produit `rapprochement-2024.tsv` (par offreur), `rapprochement-modes-2024.tsv` (par mode), `rapprochement-natures-2024.tsv` (natures qui composent chaque offreur et mode) et `rapprochement-ccss-2024.tsv`.

## 2. Résultats par offreur

| Offreur | Modèle, Sécurité sociale (`amo`) | Open DAMIR, remboursé AMO | Open DAMIR, AMO + C2S | Écart AMO + C2S | Modèle, total | Open DAMIR, dépense | Écart dépense | Confiance du rattachement |
|---|---|---|---|---|---|---|---|---|
| Médecins (généralistes + spécialistes, imagerie comprise) | 20 909 | 21 130 | 21 548 | +639 (+3,1 %) | 28 175 | 28 460 | +285 (+1,0 %) | moyenne |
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
| Cliniques privées | 23 724 | 25 201 | 25 341 | +1 617 (+6,8 %) | 27 184 | 30 403 | +3 219 (+11,8 %) | faible |
| Cliniques privées + ESPIC | 36 537 | 25 201 | 25 341 | −11 196 (−30,6 %) | 40 722 | 30 403 | −10 319 (−25,3 %) | faible |

Montants en M€, 2024. Écart = Open DAMIR − modèle, pour AMO + C2S (`amo`) et pour la dépense (total des quatre financeurs). Statut : calculé. Le modèle porte sur `mg` + `ms`, `sage_femmes`, `ide`, `mk`, `autres_ps`, `dentistes`, `labos`, `transports`, `pharmacies`, `opticiens`, `audio`, `distrib_dm` et `cliniques` ; « Cliniques privées + ESPIC » additionne `cliniques` et `espic`. Les lignes de généralistes et de spécialistes séparés (bornes basses) figurent dans `rapprochement-2024.tsv`.

### 2.1 Explication des écarts, offreur par offreur

- **Médecins** (+3,1 %, dépense +1,0 %, confiance moyenne). Le modèle comprend 1 281 M€ de prise en charge des cotisations (`mg` 720, `ms` 561), sans nature dans Open DAMIR ; hors cotisations, Open DAMIR dépasse le modèle de 1 920 M€ (+9,8 %). Les forfaits techniques d'imagerie expliquent l'essentiel : 2 705 M€ dans Open DAMIR (versés à des établissements, dont une part revient aux cliniques ou à l'hôpital) contre 1 230 M€ dans le modèle, soit +1 474 M€. Hors cotisations et hors forfaits techniques, l'écart tombe à +445 M€ (+2,4 %), pour des honoraires et actes d'imagerie qui dépassent le modèle de 1 120 M€ avant franchises (17 046 contre 15 926 M€) et des franchises de 640 M€ déduites, des forfaits à −39 M€ (§ 4). Pistes pour le reste, non chiffrables avec l'agrégat : consultations de prévention que la DREES classe hors CSBM (environ 170 M€ : natures 1090 à 1093, 1104, 1140, 1168), honoraires de stomatologues rattachés par la DREES aux dentistes. Les généralistes et les spécialistes ne sont pas séparables (§ 8) : les bornes basses (5 760 et 5 678 M€, natures propres à chaque catégorie) n'ont pas de valeur de rapprochement.
- **Sages-femmes** (−4,5 %, confiance haute). Hors prise en charge des cotisations (16 M€, absente d'Open DAMIR), −1,8 %. Le mode « contrats » du modèle (21 M€) a pour contrepartie 9 M€ de natures reconnues.
- **Infirmiers** (+82 %, dépense +76 %, confiance haute). Écart de champ : la DREES exclut de la CSBM les bilans de soins infirmiers, les actes pour patients dépendants et les actes médico-infirmiers externalisés, classés en soins de longue durée (fiche 15, tableau 1, p. 117 du PDF : 5 257 M€ en 2024, officiel). Open DAMIR contient ces soins : natures 3106, 3107, 3108 et 3120 (bilans de soins infirmiers), 3 686 M€ remboursés. Soins courants de la CSBM + soins de longue durée = 11 201 M€ (calculé) contre 10 474 M€ de dépense dans Open DAMIR (−6,5 %), l'écart tenant surtout aux services de soins infirmiers à domicile, financés par forfait hors Open DAMIR (estimé). Hors bilans de soins, Open DAMIR dépasse `amo` de 17 % (6 061 contre 5 185 M€ hors cotisations) ; le mode « frais de déplacement » (1 086 M€ dans le modèle) a pour contrepartie 2 081 M€ (§ 7).
- **Masseurs-kinésithérapeutes** (+21 %, dépense +8,9 %, confiance haute). Même écart de champ : la DREES exclut de la CSBM la kinésithérapie au domicile du patient (soins de longue durée : 1 235 M€ en 2024, fiche 16, tableau 1, p. 120 du PDF, officiel). Soins courants + soins de longue durée = 7 634 M€ contre 6 969 M€ de dépense (−8,7 %), et les 923 M€ d'AMO + C2S qu'Open DAMIR a en plus de `amo` sont du même ordre que la part de l'Assurance maladie dans ces soins de longue durée, non publiée par financeur (estimé).
- **Autres auxiliaires médicaux** (−10,4 %, dépense −58,4 %, confiance moyenne). Le total du modèle comprend 2 117 M€ de soins « autres auxiliaires » (psychologues hors dispositif remboursé, ergothérapeutes, diététiciens, etc.) financés à 98 % par les ménages et absents d'Open DAMIR, qui ne retrace que les actes remboursés. Les 158 M€ d'écart sur `amo` ne sont pas expliqués : la fiche 17 de la DREES ne publie ni contrats ni prise en charge des cotisations pour ce groupe (`modes_remuneration.lacunes` du modèle).
- **Chirurgiens-dentistes** (−10,4 %, dépense −10,4 %, confiance haute). Sur les honoraires, AMO + C2S (5 517 M€) est à 1,3 % de `amo` (5 588 M€) ; l'écart restant est la prise en charge des cotisations (391 M€) et les contrats (195 M€, 18 M€ reconnus dans Open DAMIR). La dépense est inférieure de 1 073 M€ au total des honoraires du modèle (15 375 M€) : honoraires libres d'actes non présentés au remboursement, estimés par la DREES, et stomatologues (estimé).
- **Laboratoires** (+9,8 %, dépense +7,6 %, confiance haute). La DREES exclut de la CSBM les dépistages en laboratoire, classés en prévention (396 M€ en 2024, fiche 18, tableau 1, p. 130 du PDF) : Open DAMIR n'isole pas ces dépistages ; retranchés de la dépense, l'écart devient −0,4 % (estimé).
- **Transporteurs** (−0,5 %, dépense −2,5 %, confiance haute). Concordance : trajets +0,2 %, garde ambulancière −1,0 % (549 contre 554 M€). L'aide transitoire des ARS et les contrats de bonne pratique (114 M€ dans le modèle) n'ont pas de nature reconnue.
- **Pharmacies** (+22,8 %, dépense +7,9 %, confiance moyenne). Les comptes de la santé nettent les médicaments de 5 192 M€ de remises conventionnelles ou d'accès dérogatoire (fiche 21, tableau 1, p. 144 du PDF, officiel) ; Open DAMIR est brut. Après déduction : 26 260 M€ pour l'AMO seule contre 26 034 M€ (+0,9 %), 26 775 M€ avec la C2S (+2,8 %). La dépense concorde poste par poste : médicaments délivrés en ville 30 263 M€ contre 30 175 M€ (+0,3 %), rétrocession hospitalière 2 242 contre 2 325 M€, honoraires de dispensation 4 432 contre 4 182 M€ (+6,0 %). Le total du modèle comprend 2 760 M€ de médicaments non remboursables, absents d'Open DAMIR.
- **Opticiens** (−31,9 %, rattachement fiable) et **audioprothésistes** (−13,7 %, rattachement moyennement fiable). La dépense concorde (−9,9 % et −1,7 %), pas le remboursé : 233 M€ (AMO 97, C2S 135) contre 342 M€ pour l'optique ; 395 M€ contre 457 M€ pour l'audioprothèse. Écart non expliqué ; Open DAMIR ne retrouve que 135 M€ de C2S sur l'optique en 2024, contre 216 M€ publiés par la DREES pour 2025 (fiche 23, tableau 3, p. 155 du PDF) : l'agrégat sous-estime peut-être la C2S de ce poste. À instruire (§ 7).
- **Distributeurs de dispositifs médicaux** (+2,6 %, dépense −1,1 %, confiance moyenne). Concordance.
- **Cliniques privées** (+6,8 %, dépense +11,8 %, confiance faible). Le groupe « établissements exécutants » comprend les cliniques lucratives et les ESPIC facturant sous l'ancien régime OQN (que le modèle compte dans `espic`), sans variable pour les séparer ; Open DAMIR (25 341 M€) se situe entre `cliniques` seul (23 724 M€) et `cliniques` + `espic` (36 537 M€), à 13 % de l'intervalle. Les actes et consultations externes facturés par des établissements publics, isolés (`hopital_public`, 2 949 M€, confiance faible), ne sont pas dans cette ligne. Détail au § 4.

## 3. Rattachement de la C2S

La note sur l'exercice coordonné (§ 8.4) laissait ce point à valider. **Officiel** : la DREES compte la complémentaire santé solidaire dans le financement de la Sécurité sociale. Fiche 23 (optique médicale), tableau 3 et lecture, p. 155 du PDF : « En 2025, la Sécurité sociale finance 367 millions d'euros des dépenses totales d'optique médicale […]. 216 millions d'euros correspondent à du financement de la Complémentaire santé solidaire ». Les agrégats vont dans le même sens (calculé) :

1. **Dentistes, honoraires** : `amo` 5 588 M€ ; Open DAMIR, AMO seule 4 537 M€ (−18,8 %), AMO + C2S 5 517 M€ (−1,3 %). La C2S dentaire (980 M€) comble l'écart.
2. **Centres de santé** (catégorie 2206) : AMO + C2S + forfaits = 2 142 M€ sur 3 522 M€, soit 60,8 % ; la DREES donne 60,5 % pour la Sécurité sociale (§ 8.2 de la note, cotisations comprises).
3. **Pharmacies, médecins, transports** : la C2S pèse 2 % ou moins du remboursé ; elle ne permet pas de trancher.
4. **CCSS, régime général** : pour la plupart des postes, l'AMO d'Open DAMIR est de 1,02 à 1,12 fois la CCSS (1,08 pour les dentistes) ; avec la C2S, 1,32 pour les dentistes. La CCSS semble donc exclure la C2S là où les comptes de la santé l'incluent (hypothèse).

Conséquence : la part C2S des cinq membres du § 8.3 de la note sur l'exercice coordonné se rattache à la Sécurité sociale (`amo`), non aux organismes complémentaires. Pour les centres dentaires : AMO 33,9 % + C2S 14,8 % = 48,7 % de Sécurité sociale, au lieu de 33,9 %. Réserve : l'agrégat paraît sous-estimer la C2S de l'optique (§ 2.1) ; la part C2S des centres, elle, est cohérente avec la DREES.

## 4. Modes de rémunération

### 4.1 Médecins

| Mode | Modèle, `amo` | Open DAMIR, AMO | Open DAMIR, C2S | Écart (AMO + C2S) |
|---|---|---|---|---|
| Honoraires hors imagerie (`honoraires`) | 13 441 | 12 848 | 351 | −241 |
| Honoraires d'imagerie (`honoraires_imagerie`) | 2 485 | 3 781 | 66 | +1 362 |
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
| **Total** | **20 909** | **21 130** | **417** | **+639** |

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

Cliniques privées (périmètre d'Open DAMIR : établissements exécutants hors centres de santé, § 2.1) :

| Mode | Modèle, `amo` | Open DAMIR, AMO | Open DAMIR, C2S | Écart (AMO + C2S) |
|---|---|---|---|---|
| Séjours et séances MCO, SMR, psychiatrie, HAD (`mco`, `smr`, `psy`, `had`) ; Open DAMIR : frais de séjour, forfaits, suppléments et MIG non ventilés | 15 172 | 17 304 | 132 | +2 264 |
| Dialyse (`dialyse`) | 1 488 | 1 037 | 2 | −449 |
| Médicaments en sus (`medicaments_sus`) | 880 | 1 526 | 0 | +647 |
| Dispositifs médicaux en sus (`dm_sus`) | 972 | 1 088 | 0 | +116 |
| Cures thermales (`cures`) | 243 | 246 | 0 | +4 |
| Honoraires des praticiens (`honoraires`) | 4 645 | 4 066 | 2 | −578 |
| Contrats et assimilés (`contrats`) | 195 | 88 | 0 | −108 |
| Prise en charge des cotisations (`cotisations`) | 129 | 0 | 0 | −129 |
| Expérimentations, franchises et participations (lignes propres à Open DAMIR) | — | −153 | 4 | −150 |
| **Total** | **23 724** | **25 201** | **140** | **+1 617** |

Montants en M€. Statut : calculé. Les écarts de séjours (+14 %), de dialyse (−30 %) et de médicaments en sus (+73 %) tiennent pour partie au champ (ESPIC sous OQN dans Open DAMIR) et pour partie au découpage « estimé » du modèle (mode par mode) : à ne pas interpréter sans la ventilation par type d'établissement.

## 5. ONDAM et CCSS

| Poste de la CCSS (régime général, 2024) | CCSS | Open DAMIR, AMO | Rapport | Open DAMIR, AMO + C2S | Rapport |
|---|---|---|---|---|---|
| Généralistes et spécialistes (honoraires, hors forfaits) | 21 007 | 19 334 | 0,92 | 19 751 | 0,94 |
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

CCSS : rapport de juin 2025, tableau 1 « Évolution des prestations de soins de ville », p. 85 du PDF (régime général y compris anciens affiliés du régime social des indépendants, 2024 ; officiel). Open DAMIR couvre tous les régimes : le rapport attendu est celui de l'ensemble sur le régime général, soit environ 1,05 à 1,12 (hypothèse : le régime général pèse environ 90 % de la dépense). La CCSS n'a pas de ligne « imagerie » ni « honoraires en clinique » : son poste « généralistes + spécialistes » (21 007 M€) est supérieur aux 19 334 M€ d'honoraires de ville d'Open DAMIR (rapport 0,92) ; en ajoutant les 4 066 M€ d'honoraires de praticiens en clinique, le rapport est de 1,11, voisin de celui des autres postes : les honoraires en clinique font partie des soins de ville de la CCSS (estimé). Pour les dentistes, le rapport tombe à 1,08 sans la C2S (§ 3). Les indemnités journalières maladie et accidents du travail seules donnent 1,05 (17 100 contre 16 284 M€), comme les autres postes ; le rapport de 1,29 du tableau vient des indemnités de maternité et de paternité (3 930 M€).

| Ligne | M€ | Statut |
|---|---|---|
| Open DAMIR : remboursé de l'Assurance maladie et de la C2S, offreurs de ville (rétrocession comprise) | 95 987 | calculé |
| + indemnités journalières maladie et accidents du travail (natures 6111 à 6118, 6120, 6131, 6191) | 17 100 | calculé |
| − remises conventionnelles ou d'accès dérogatoire sur les médicaments (comptes de la santé) | −5 192 | officiel |
| + prise en charge des cotisations des professionnels de santé (modes « cotisations » du modèle, hors cliniques) | 2 130 | officiel (DREES) |
| = Open DAMIR rapporté au périmètre de l'ONDAM soins de ville | 110 025 | calculé |
| ONDAM 2024, sous-objectif « soins de ville » (constat d'octobre 2025) | 109 900 | officiel |
| ONDAM 2024, indemnités journalières des soins de ville (hors crise) | 17 083 | officiel |
| Open DAMIR, indemnités journalières maladie et accidents du travail | 17 100 | calculé |
| Open DAMIR, indemnités journalières de maternité, paternité et adoption (natures 6121 à 6126, 62xx) | 3 930 | calculé |

ONDAM : sous-objectif « soins de ville » de 2024, constat d'octobre 2025 (`data/agregats.json`, `ondam_sous_objectifs.so_ville`). La concordance du passage (+0,1 %) est en partie fortuite : la C2S compte pour 2 612 M€ dans la somme, la prise en charge des cotisations est celle des comptes de la santé (2 130 M€) et non celle de la CCSS, et la clause de sauvegarde n'est pas prise en compte ; sans la C2S, l'écart est de −2,3 %. À lire comme une cohérence d'ordre de grandeur (calculé), non comme une preuve. La concordance des indemnités journalières maladie et accidents du travail (17 100 M€ contre 17 083 M€) est en revanche robuste (natures 6111 à 6118, 6120, 6131, 6191) ; les 3 930 M€ d'indemnités de maternité, de paternité et d'adoption n'entrent donc pas dans l'ONDAM « soins de ville » (calculé, d'après cette concordance). Les « rémunérations forfaitaires » de la CCSS (2 248 M€ pour le régime général, 2 432 M€ dans Open DAMIR, rapport 1,08) sont cohérentes avec les 2 471 M€ de forfaits de médecins du modèle.

## 6. Écarts de champ connus : ordres de grandeur

| Cause de l'écart | Effet sur la comparaison | Montant 2024 | Statut |
|---|---|---|---|
| Prise en charge des cotisations (modes « cotisations » du modèle) | Dans le modèle, pas dans Open DAMIR | 2 130 M€ pour les offreurs de ville (mg 720, ms 561, dentistes 391, ide 211, mk 210, sage-femmes 16, labos 21) et 129 M€ pour les cliniques | officiel (DREES) |
| Soins de longue durée fournis par des infirmiers et des kinésithérapeutes | Dans Open DAMIR, hors CSBM | 5 257 et 1 235 M€ (dépense) | officiel (DREES) |
| Remises conventionnelles sur les médicaments | Déduites par la DREES, non par Open DAMIR | 5 192 M€ | officiel (DREES) |
| Dépistages en laboratoire (prévention) | Dans Open DAMIR, hors CSBM | 396 M€ | officiel (DREES) |
| Consultations de prévention des médecins | Dans Open DAMIR, hors CSBM | environ 170 M€ | calculé |
| Soins non remboursables (médicaments, autres auxiliaires, honoraires libres, optique hors panier) | Dans le modèle, pas dans Open DAMIR | 2 760 M€ de médicaments, 2 117 M€ de soins d'autres auxiliaires, 1 073 M€ d'écart sur la dépense des dentistes | calculé |
| Date de remboursement contre date de soins | Open DAMIR : mois de traitement | 2 à 10 % du remboursé porte sur des soins antérieurs ; effet net inférieur à 1 % | estimé |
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
| 9 | `cliniques` : modes `dialyse` (1 488 M€ contre 1 037 M€) et `medicaments_sus` (880 M€ contre 1 526 M€) éloignés d'Open DAMIR ; honoraires 4 645 contre 4 066 M€ ; contrats 195 contre 88 M€. | Ne rien corriger tant que le type d'établissement n'est pas disponible : l'écart peut venir des ESPIC. | moyen |
| 10 | Autres auxiliaires (`autres_ps`) : −158 M€ d'AMO sans explication. | À rapprocher des fiches de la DREES (fiche 17) ; pas d'action sur le modèle. | bas |

Ce qui est confirmé, sans anomalie : forfait médecin traitant, permanence des soins, assistants médicaux, aide à l'assurance en responsabilité civile, transports (trajets et garde), distributeurs de dispositifs médicaux, honoraires des dentistes, médicaments en ville hors remises, indemnités journalières de l'ONDAM.

## 8. Lacunes et suite

- **Spécialité du médecin** (`PSE_SPE_SNDS`) absente de `natures-2024.tsv` pour la ville : impossible de séparer `mg` et `ms`, de repérer les stomatologues (que la DREES range chez les dentistes) ni les radiologues (imagerie). Les centres de santé, eux, sont ventilés par profession.
- **Type d'établissement exécutant** (`ETE_TYP_SNDS`, `ETE_CAT_SNDS`) absent de `natures-2024.tsv` hors centres de santé : impossible de séparer cliniques lucratives, ESPIC et établissements publics.
- **Année de soins** : les soins de 2024 remboursés en 2025 exigeraient les fichiers de 2025.
- **Pour les lever** : relancer `lancer.sh` avec ces deux variables de plus dans l'agrégat de `agreger.awk` (environ 12 Go, une heure de traitement d'après le § 8.4 de la note sur l'exercice coordonné). Non fait, conformément à la consigne.
- **Autres années** : la table de correspondance vaut pour toute année d'Open DAMIR, aux natures nouvelles près ; `rapprocher.py` prend l'année en argument (les agrégats des autres années restent à produire).
- **Lexique** de 2021 : 227 natures sans libellé (12,7 Md€ de dépense ou de remboursé). Un lexique plus récent permettrait de remplacer les déductions.

## 9. Points à valider

1. Rattachement de la C2S à la Sécurité sociale (§ 3) : l'appliquer à la note sur l'exercice coordonné et à « Sources et méthodes » ?
2. Note d'écart de champ pour les infirmiers et les kinésithérapeutes (n° 1) : l'ajouter dans le modèle ?
3. Relance de l'agrégation d'Open DAMIR avec la spécialité du médecin et le type d'établissement (§ 8) : l'engager ?
4. Affectation des natures déduites (3586 à 3589 audioprothèses ; 4231 à 4234 garde ambulancière ; 1088 assistants médicaux) : à confirmer auprès de la Cnam.

## 10. Fichiers produits et empreintes

`sources/open-damir/correspondance-natures.tsv`, `correspondre.py`, `rapprocher.py` et les quatre fichiers `rapprochement-*-2024.tsv`. Empreintes SHA-256 (8 décembre 2026) :

- `correspondre.py` : `2c9640ab037ca3198021b804294027a72ab57e0791fff648aaf383cecfca594a` ;
- `rapprocher.py` : `49e3f722e86b337886efe1a39c4c05ba43048a553d082e64ff1fa542e7e359d2` ;
- `correspondance-natures.tsv` : `9606309e8e0670525025f89b6470157302264222d47142daf111894c67cdf7ef` ;
- `rapprochement-2024.tsv` : `93dc0afd663422e0e86ba49ec5101c2b27c844eb8a03ac272e0f950458bdc0f2` ;
- `rapprochement-modes-2024.tsv` : `eac78e00ff1b5d75228c1d8456cb51982f7d56540a64a3c345a401437da1f627` ;
- `rapprochement-natures-2024.tsv` : `b6574a49ddd10db5d9ba764fcf800ccce9bc52a8e23f41fa64b02c64ac753fb7` ;
- `rapprochement-ccss-2024.tsv` : `de64ce075de786f29cc4e8c639fc357fc0320f214385b4807c305bf6d7e631c9` .
