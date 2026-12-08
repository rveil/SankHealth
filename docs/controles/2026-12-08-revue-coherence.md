# Revue de cohérence d'ensemble — 8 décembre 2026

Branche `claude/revue-coherence`, version en ligne 0.35.1. Regard d'ensemble sur les chiffres, après le contrôle unitaire (912 enregistrements datés sur 913 d'après la page « Sources et méthodes ») : ordres de grandeur, bouclages, périmètres, séries, libellés. Aucune modification du code ni des données ; ce compte rendu seulement.

Méthode : scripts hors du dépôt, qui chargent les données par `tests/aides.mjs` (`chargerTout`) et construisent les graphes avec `buildGraph` (CSBM, DCSi et ONDAM, 2021 à 2025, tous niveaux de détail, niveaux des financeurs, modes de rémunération) ; lecture directe de l'extrait `sources/drees/cns_financement-2021-2025.csv` ; confrontation à l'édition 2025 et à l'édition 2026 du panorama de la DREES (presse et pages de la DREES, consultées le 8 décembre 2026) ; navigation Playwright sur le site servi en local (vue d'ensemble, ONDAM, DCSi, comparaison 2021-2025, fiches, pages « Limites », « Écarts et incohérences », « Sources et méthodes »).

Convention : **[source]** chiffre lu dans une publication ou dans les données ; **[calcul]** chiffre calculé ici ; **[hypothèse]** ce que je suppose sans l'avoir vérifié.

## Ce qui tient

- **Bouclages.** Pour chaque année 2021-2025, la somme des 22 offreurs égale la CSBM publiée, financeur détaillé par financeur détaillé, au millier d'euros près ; offreurs et postes hors CSBM égalent la DCSi, entreprises comprises ; la colonne des destinations égale la CSBM ; les 22 profils d'emploi totalisent 100 % ; les modes de rémunération totalisent leur offreur, sans montant négatif ; les niveaux des financeurs totalisent leur parent **[calcul]**. Les tests le vérifient déjà ; je n'ai trouvé ni trou ni double compte entre colonnes, entre vue agrégée et vue « Détails », ni entre les structures d'exercice coordonné et les offreurs d'origine.
- **Ordres de grandeur.** CSBM 2025 de 256,5 Md€ et DCSi de 353,2 Md€ : conformes au panorama 2026 de la DREES **[source]**. Parts de la CSBM 2024 : Sécurité sociale 78,7 %, complémentaires 12,9 %, ménages 7,7 % **[calcul]**, cohérentes avec l'édition 2025 (78,7 %, 12,8 %, 7,8 %) **[source]**. DCSi / PIB 2025 : 11,8 % **[calcul]**, comme la DREES. Population au 1er janvier : série cohérente avec le bilan démographique 2025 (69,1 millions au 1er janvier 2026, + 0,25 %) **[source]**. Parts des financeurs par poste vraisemblables (optique : complémentaires 68 %, ménages 28 % ; dentistes : complémentaires 47 % ; transports : Sécurité sociale 93 %) ; les quelques bizarreries (ménages négatifs des sages-femmes et des orthophonistes, « autres auxiliaires » à 98 % ménages) sont dans la publication de la DREES et sont reportées comme elle.
- **Hors CSBM.** Les tests et la prévention liés à la crise sanitaire sont dans la prévention institutionnelle (17,6 Md€ en 2021, 8,6 Md€ en 2023) et non dans les laboratoires (4,9 Md€ stables) : c'est le choix de l'édition 2026, correctement repris.
- **Transparence de fond.** Le panneau « Limites » et la page « Écarts et incohérences » sont d'une franchise rare : statuts affichés sur chaque nœud, fourchettes, écarts de champ « affichés, jamais absorbés », écart ONDAM / CSBM et écart hôpitaux / ex-DG chiffrés, profils 2023 appliqués à toutes les années rappelés dans la bannière de comparaison.

## Anomalies

| N° | Gravité | Objet |
|---|---|---|
| 1 | Bloquante | Vue ONDAM : les indemnités journalières affichées ne sont pas le montant publié |
| 2 | Importante | Vue ONDAM : la répartition au prorata absorbe des écarts de 6 à 17 % et mêle deux champs (honoraires en clinique) |
| 3 | Importante | Révisions : l'écart avec l'édition 2025, la plus citée, n'est pas montré |
| 4 | Importante | Fiches des destinations et des intermédiaires : une « évolution » purement mécanique présentée comme une évolution |
| 5 | Mineure | Hôpitaux publics et ESPIC : mêmes parts de financeurs et même croissance, par construction |
| 6 | Mineure | Familles de complémentaires : saut des entreprises d'assurance en 2024 non commenté |
| 7 | Mineure | Indemnités journalières : série 2021 limitée au régime général ; fiche qui cite la maternité |
| 8 | Mineure | Libellés qui affirment un peu plus que les données (officines, grossistes, impôts des hôpitaux) |

### 1. Vue ONDAM : indemnités journalières supérieures au montant publié — bloquante

**Constat.** Dans la vue ONDAM, le sous-objectif « soins de ville » est réparti entre ses postes au prorata d'une assiette : financement Sécurité sociale des offreurs de ville (CSBM) plus indemnités journalières (CCSS). L'assiette est inférieure au sous-objectif, si bien que **tous** les postes, indemnités journalières comprises, sont gonflés du même facteur **[calcul]** :

| Année | Soins de ville (CCSS) | Assiette | Facteur | IJ publiées | IJ affichées |
|---|---|---|---|---|---|
| 2021 | 105,2 | 89,6 | 1,174 | 13,8 | 16,3 |
| 2022 | 107,4 | 93,7 | 1,147 | 15,0 | 17,2 |
| 2023 | 105,2 | 97,4 | 1,080 | 15,8 | 17,1 |
| 2024 | 109,9 | 101,4 | 1,084 | 17,1 | 18,5 |
| 2025 | 113,7 | 104,3 | 1,091 | 17,9 | 19,5 |

(Md€ ; sous-objectif et IJ : `data/agregats.json`, CCSS ; assiette et IJ affichées : `buildGraph(annee, { perimetre: 'ondam' })`.)

**Effet pour le lecteur.** La fiche du poste affiche « 16 Md€, 6,8 % de l'ONDAM » en 2021 et « +3,3 Md€ (+20,2 %) » de 2021 à 2025, quand la série publiée donne 13,8 Md€ et + 29 %. La question « Indemnités journalières » d'« Explorer » et l'étape 6 de la démo citent la valeur gonflée (`src/parcours.js`, l. 44 : `noeud(ond, 'ij', …)`), alors que la fiche dit que « son montant (Commission des comptes de la sécurité sociale) sert d'assiette ». Un chiffre officiel, connu et suivi de près, est donc restitué faux de 8 à 17 %.

**Correction proposée.** Fixer les indemnités journalières à leur montant publié (statut « officiel ») et ne répartir le reste du sous-objectif qu'entre les postes de la CSBM ; à défaut, citer dans le parcours la valeur de l'agrégat (`agregats.annees[a].ij`) et non celle du nœud.

### 2. Vue ONDAM : prorata qui absorbe l'écart et mêle deux champs — importante

**Constat.** Le même mécanisme distribue, en silence, 8,5 Md€ de plus sur les postes de ville en 2024 (15,6 Md€ en 2021) et 6,8 Md€ de moins sur les établissements (facteur 0,94) **[calcul]**. Une partie de cet écart vient vraisemblablement d'une différence de champ : dans la CSBM, les honoraires des praticiens libéraux en clinique sont dans les soins hospitaliers privés (mode « honoraires » des cliniques : 6,4 Md€ en 2024, `modes_remuneration`) ; dans l'ONDAM, ils relèvent du sous-objectif « soins de ville » **[hypothèse, forte]** (l'annexe 1 du PLACSS 2025, `sources/plfss/placss-2025-annexe1-repss-maladie-extrait.txt`, l. 273, précise que l'indicateur du REPSS les « exclut des dépenses de soins de ville » pour les « affecter aux dépenses hospitalières », ce qui suppose qu'ils sont en ville par défaut). La vue ONDAM affiche ainsi les établissements privés à 22,3 Md€ en 2024, sans doute plusieurs milliards au-dessus du secteur ex-OQN de l'annexe 6 du PLFSS **[hypothèse : montant ex-OQN non relu]**, et les médecins libéraux en dessous. En 2021 et 2022, les dépenses de crise du sous-objectif de ville (tests notamment) sont réparties sur les médecins, les pharmacies et les indemnités journalières.

**Effet pour le lecteur.** La page « Limites » dit que la répartition est « déduite du financement de la CSBM par la Sécurité sociale », mais pas qu'un écart de 6 à 17 % est réparti au prorata, ce qui contredit la règle affichée partout ailleurs (« l'écart est affiché, jamais absorbé »). Les évolutions 2021-2025 des postes en vue ONDAM mêlent la tendance et la sortie de crise.

**Correction proposée.** Retirer les honoraires en clinique de l'assiette « Établissements privés » et les ajouter à celle des médecins libéraux (ou aux spécialistes) ; puis afficher le reste de chaque sous-objectif dans un poste « Non rapproché » (comme l'« Écart d'arrondi »), au lieu de le répartir. À défaut, une phrase dans « Limites » et dans la bannière ONDAM, avec le facteur de l'année. Point à confirmer sur le tableau de détail des soins de ville de la CCSS (ligne des honoraires du secteur privé).

### 3. Révisions : l'écart avec l'édition 2025 n'est pas montré — importante

**Constat.** L'édition 2026 révise fortement 2024 : CSBM 249,7 Md€ contre 254,8 Md€ dans l'édition 2025 (− 5,1 Md€, − 2 %), DCSi 342,0 Md€ contre 332,6 Md€ (+ 9,4 Md€), soit une CSBM qui passe de 77 % à 73 % de la DCSi **[source pour les deux éditions ; calcul pour les écarts]**. Le point « Révisions des comptes de la santé d'une édition à l'autre » ne compare que 2023 entre les éditions 2024 et 2026 (et l'édition 2024 y est reprise du prototype, non confrontée) ; la seule comparaison 2025 / 2026 porte sur les généralistes.

**Effet pour le lecteur.** Le chiffre le plus cité aujourd'hui (« 255 Md€ de CSBM en 2024 », « 333 Md€ de DCSi ») ne se retrouve nulle part ; un lecteur qui le connaît croira à une erreur du site. Le sens opposé des deux révisions (CSBM en baisse, DCSi en hausse) suggère un reclassement de la CSBM vers les soins de longue durée, ce que le point d'écart sur les centres de santé laisse entrevoir (soins infirmiers en centre « reclassés en partie en soins de longue durée ») **[hypothèse]**.

**Correction proposée.** Ajouter au point d'écart CSBM et DCSi 2024 des éditions 2025 et 2026, avec les postes p10000, p20000, p30000 et q10000 des deux éditions ; reprendre l'annexe « révisions » du panorama 2026 pour en donner la cause principale en une phrase.

### 4. « Évolution » mécanique dans les fiches de l'aval — importante

**Constat.** Hors mode comparaison, la fiche d'une destination ou d'un intermédiaire affiche une évolution 2021-2025 (« Rev. médecins généralistes : + 610 M€, + 13,7 % » ; « Médecins hospitaliers : + 17,7 % »). Le profil d'emploi étant celui de 2023 pour toutes les années, ce chiffre ne mesure que l'évolution des recettes des offreurs en amont : « Médecins hospitaliers » croît exactement comme les hôpitaux publics (+ 17,7 %) **[calcul]**. La bannière de comparaison le dit ; la fiche, non.

**Effet pour le lecteur.** Lu dans la fiche, « revenus des généralistes + 13,7 % » se comprend comme une évolution observée des revenus.

**Correction proposée.** Pour l'aval, retirer la ligne « Évolution » ou la suffixer : « reflète la seule évolution des recettes des offreurs (profils d'emploi 2023) ».

### 5. Hôpitaux publics et ESPIC : parts et croissance identiques par construction — mineure

CHU et CHR, centres hospitaliers et ESPIC ont la même structure de financement (Sécurité sociale 94,6 %, complémentaires 3,4 %, ménages 1,1 %, État 0,9 % en 2024) et la même croissance 2021-2025 (+ 17,7 %), parce qu'ils sont des parts fixes (ATIH 2022) du poste p11000 **[calcul]**. C'est dit dans « Limites » (§ « Chiffres officiels et estimations ») et dans le point d'écart sur les catégories d'établissements, mais pas dans la bannière de comparaison, où l'égalité des pourcentages saute aux yeux. Proposition : une phrase dans la bannière (« le partage du poste hospitalier public entre CHU, centres hospitaliers et ESPIC est constant : leurs évolutions sont identiques par construction »).

### 6. Complémentaires : saut des entreprises d'assurance en 2024 — mineure

Dans le jeu de la DREES, le financement de la CSBM par les entreprises d'assurance (f230) passe de 10,6 à 12,4 Md€ de 2023 à 2024 (+ 16,4 %), celui des mutuelles (f210) reste stable (13,8 Md€), celui des institutions de prévoyance progresse de 2,4 % **[source ; calcul]**. Rupture de champ (transferts de portefeuilles, changement de statut d'un organisme, protection sociale complémentaire des agents publics) ou évolution réelle ? Le site reprend la série sans commentaire ; la part de la famille « Mutuelles » baisse de 45 % à 43 % en un an et le membre « AXA France Vie » en hérite. Proposition : point « à vérifier » auprès de la DREES, ou phrase dans la fiche de la famille.

### 7. Indemnités journalières : série et définition — mineure

La valeur 2021 (13,8 Md€) porte sur le seul régime général (dit dans « Limites ») : l'évolution 2021-2025, publiée ou affichée, est donc surestimée de la part des autres régimes. La fiche du poste cite « maladie, maternité/paternité, accidents du travail » : les indemnités de maternité et de paternité ne relèvent pas de l'ONDAM **[hypothèse, à confirmer sur l'intitulé de la ligne de la CCSS]**. Proposition : corriger la définition et ne pas afficher d'évolution depuis 2021 pour ce poste (ou partir de 2022).

### 8. Libellés trop affirmatifs — mineure

- **Officines.** Le poste p31000 comprend les médicaments rétrocédés par les pharmacies hospitalières (dit dans la description du mode « Médicaments remboursables »), mais le nœud s'appelle « Pharmacies d'officine » et son emploi suit le compte des officines. Proposition : « Pharmacies d'officine (rétrocession hospitalière comprise) » dans la fiche, montant de la rétrocession si la DREES le publie.
- **Grossistes.** La fiche « Grossistes-répartiteurs » dit bien qu'ils reçoivent aussi les achats directs aux laboratoires ; la fiche des pharmacies et la question « Pharmacies » d'« Explorer » disent sans réserve que les médicaments sont achetés « par l'intermédiaire des grossistes-répartiteurs » (59 % des recettes des officines, 20,5 Md€ en 2024). Proposition : « par les grossistes-répartiteurs ou en direct (non distingués) ».
- **Impôts des hôpitaux.** La famille « Prélèvements obligatoires » se définit avec « impôts et taxes nets de subventions », mais le profil des hôpitaux publics range ces impôts (taxe sur les salaires comprise) dans « Résultat et autres charges » (6,3 % des recettes, avec les autres charges). Proposition : isoler les impôts dans le profil, ou préciser la définition de la famille.
- **Fiche « Hôpitaux publics ».** Texte du prototype (« les achats … passent largement par les centrales d'achat », « masse salariale statutaire ≈ 60-68 % des charges ») : la fourchette n'est pas sourcée alors que le profil donne 61,8 % (DREES, fiche 24) ; la fiche « Achats de biens médicaux des établissements » est plus prudente. Proposition : aligner la fiche sur le profil.

## Transparence

**Ce qui est bien signalé.** Statut et date de contrôle de chaque chiffre ; fourchettes sur les estimations ; hachures ; données provisoires 2025 partout ; profils d'emploi 2023 (note méthodologique, « Limites », bannière de comparaison) ; parts hospitalières ATIH 2022 reportées ; écarts de champ des organismes affichés sous chaque tableau ; douze points d'écart chiffrés et datés, avec la personne à interroger ; ONDAM réalisé et non voté, séries révisées de 2021 à 2023 citées ; écart d'arrondi ONDAM 2024 visible.

**Ce qui manque ou porte à confusion, et où l'ajouter.**

1. *Le prorata de la vue ONDAM* (anomalies 1 et 2) : « Limites », § « ONDAM et DCSi », et la bannière de la vue ONDAM, avec le facteur de l'année ; ou mieux, un poste « Non rapproché ».
2. *Le sens de « contrôlé »* : la page « Sources et méthodes » annonce 912 chiffres datés sur 913, dont 148 estimations. Pour une estimation, « contrôlé » veut dire « valeurs d'entrée relues et calcul refait », pas « hypothèse validée » (`docs/controles/2026-12-08.md`, § « Ce que contrôlé veut dire »). Le lecteur ne l'apprend nulle part : le Lisez-moi dit seulement qu'un chiffre « non confronté à sa source » est « non contrôlé ». À ajouter dans le Lisez-moi (définition des statuts) et en tête de « Sources et méthodes ».
3. *L'écart avec l'édition 2025* (anomalie 3) : page « Écarts et incohérences », point « révisions ».
4. *Ce que mesure l'aval* : la bannière « Prototype : chiffres en cours de fiabilisation » est discrète au regard du poids des estimations dans l'aval (toute la colonne des destinations est estimée : 250 Md€ en 2024). Une phrase dans l'en-tête de la colonne « Destinations » (« i ») : « répartition estimée à partir des comptes 2023 des offreurs ; ordres de grandeur ».
5. *L'évolution dans les fiches de l'aval* (anomalie 4) : dans la fiche elle-même.
6. *Le pic de l'ONDAM 2021-2022* : la vue ONDAM 2021 répartit les dépenses de crise sur les postes de ville ; une note de bannière pour ces deux années (« dépenses de crise réparties au prorata »).

## Décisions à prendre par l'auteur

1. Vue ONDAM, indemnités journalières : (a) montant publié fixe et reste réparti sur les seuls postes de la CSBM ; (b) montant publié fixe et reste affiché en poste « Non rapproché » ; (c) statu quo avec une phrase dans « Limites ».
2. Vue ONDAM, honoraires en clinique : (a) les déplacer de l'assiette des établissements privés vers celle des médecins libéraux, après vérification sur la CCSS ; (b) les laisser et le signaler ; (c) attendre une source qui les isole par année.
3. Révisions des comptes de la santé : (a) ajouter CSBM et DCSi 2024 des éditions 2025 et 2026 au point d'écart, avec la décomposition par grand poste ; (b) ajouter seulement les deux totaux ; (c) statu quo.
4. Évolution dans les fiches de l'aval : (a) la retirer ; (b) la garder avec une mention ; (c) statu quo.
5. Sens de « contrôlé » pour une estimation : (a) phrase dans le Lisez-moi et « Sources et méthodes » ; (b) pastille distincte (« entrées contrôlées ») ; (c) statu quo.

## Suite donnée (arbitrages de l'auteur, 8 décembre 2026)

Arbitrages transmis par la session principale : Q1 (b), Q2 sous condition de vérification dans la CCSS, Q3 (b), Q4 (a), Q5 (a), plus le paquet mineur. Mis en œuvre sur cette branche ; `node --test` : 405 tests, tous verts (dont les tests Playwright et axe-core) ; vérification visuelle de la vue ONDAM (2021 et 2025) à 1440 × 900, 1024 × 768, 768 × 1024 et sur téléphone (iPhone 13), sans erreur en console.

### 1. Vue ONDAM : écart affiché, jamais absorbé

- `src/modele.js` (`buildOndam`, `ondamAvecEcarts`) : dans un sous-objectif de plusieurs postes, les indemnités journalières prennent leur montant publié (statut de l'agrégat : officiel, estimé en 2021) et les postes mesurés par la CSBM leur assiette. Le reste n'est pas réparti :
  - soins de ville : nœud « Soins de ville non rapprochés » (colonne des postes, statut « calculé ») : 15,6, 13,8, 7,8, 8,5 et 9,4 Md€ de 2021 à 2025 **[calcul]** ;
  - établissements de santé : les assiettes dépassent le sous-objectif chaque année ; les postes en reçoivent leur part au prorata et le dépassement vient d'un nœud « Écart des établissements » de la colonne des financeurs, compté dans la hauteur des postes et non dans leur montant (mécanisme de l'« Excédent de répartition ») : 0,9, 4,1, 6,1, 6,8 et 5,9 Md€ **[calcul]**.
  - L'option `ecarts: false` garde la répartition au prorata de l'original (non-régression).
- Nomenclature et fiches des quatre nœuds possibles (`data/nomenclature.json`, `data/textes.json`) ; nature « Écart non rapproché · ONDAM et comptes de la santé » dans la fiche, sans rang, évolution ni ratio ; flux d'écart dessinés en vue ONDAM (`src/interface/diagramme.js`) ; légende « écart non réparti » en vue ONDAM.
- Parcours : `{ij}` et `{ij_part}` lus dans l'agrégat publié (`src/parcours.js`), pour l'étape 6 de la démo et la question « Indemnités journalières » d'Explorer.
- Textes : bandeau de la vue ONDAM (`nomenclature.json`), point « ONDAM et DCSi » de « Limites », Lisez-moi (§ « Écarts affichés »), description de `consommation.ondam`, `docs/architecture.md` (§ 4.1).
- Tests : `tests/totaux.test.mjs` (indemnités journalières égales au montant publié, avec leur statut ; postes à leur assiette, reste ou dépassement égal au sous-objectif moins les assiettes ; colonne des postes égale à l'ONDAM ; les deux cas présents dans les données ; aucune trace d'écart sans les écarts), `tests/parcours.test.mjs` (indemnités journalières de chaque année), `tests/exports.test.mjs` (légende ONDAM), `tests/perspective.test.mjs`. `tests/non-regression.test.mjs` : la comparaison « avec écarts » ne porte plus que sur la CSBM (changement volontaire, documenté en tête du test) ; celle « sans écarts » reste sur CSBM et ONDAM.

### 2. Honoraires en clinique : non confirmé dans la CCSS, rien n'est basculé

Rapports lus : CCSS mai 2026 (PDF du registre, même empreinte `b7f578c5…`) et octobre 2026 (`96a55402…`), texte intégral. Aucun passage n'énonce où l'ONDAM compte les honoraires des praticiens libéraux en clinique. Deux indices concordants, mais indirects, dans le rapport de mai 2026 :

- tableau 4 « Détail sur les dépenses des établissements de santé en 2025 » (p. 85 du PDF) : l'activité ex-OQN ne comprend que la part tarifs, la liste en sus et le SMR, sans ligne d'honoraires ;
- tableau 3 « Détail sur les dépenses de soins de ville en 2025 » (p. 83 du PDF) : honoraires des spécialistes de 16,1 Md€ **[source]**, que le financement par la Sécurité sociale des spécialistes en ville dans la CSBM n'approche qu'en y ajoutant la part Sécurité sociale des honoraires en clinique (4,8 Md€ en 2025) **[calcul, ordre de grandeur]**.

Une recherche en ligne cite un chapitre ancien de la Cour des comptes sur l'ONDAM : je n'y ai pas trouvé la phrase. Conformément à la consigne, la vue ONDAM laisse donc ces honoraires dans l'assiette des établissements privés ; l'hypothèse est écrite, sans montant, dans le point « ONDAM réalisé et part de la Sécurité sociale dans la CSBM » de la page des écarts, et dans les fiches des deux nœuds d'écart. Si la bascule était faite, le reste des soins de ville tomberait à 3 à 5 Md€ de 2023 à 2025, et l’écart des établissements à 1,1 à 2,2 Md€ **[calcul]**.

### 3. Révisions

Point « Révisions des comptes de la santé d'une édition à l'autre » : CSBM et DCSi 2024 des éditions 2025 (254,796 et 332,64 Md€, tableau 1, p. 10 du PDF de l'ouvrage, copie de vie-publique.fr) et 2026 (reprises des agrégats). Source ajoutée au registre (`drees_cns2025_panorama`) ; extrait `sources/drees-etat/cns-2025-panorama-csbm-dcsi-extrait.txt` (pages 9 et 10), décrit dans le LISEZMOI de ce dossier.

### 4. Paquet mineur

- **Évolution des fiches de l'aval** : retirée pour les destinations et les intermédiaires (`evolutionMontree`, `src/perspective.js`) ; la comparaison d'années garde ses écarts.
- **Sens de « contrôlé »** : une phrase dans le Lisez-moi (§ « Statuts ») et en tête de « Sources et méthodes », sans chiffre.
- **Libellés** : fiche des pharmacies (rétrocession hospitalière comprise ; achats aux grossistes ou en direct, non distingués) ; question « Pharmacies » d'Explorer ; familles « Prélèvements obligatoires » et « Amortissements, résultat » (impôts et taxes des hôpitaux publics et des ESPIC comptés avec les autres charges, faute de détail).
- **Entreprises d'assurance** : nouveau point « à vérifier » `complementaires-familles-2024`, montants des trois familles en 2023 et 2024 (jeu `cns_financement`). Aucune source lue ne donne la cause. Le jeu a été retéléchargé le 8 décembre 2026 : fichier identique (même empreinte) ; `drees_cns` porte désormais les consultations du 6 et du 8 décembre.
- **Indemnités journalières** : fiche corrigée (maladie et AT-MP ; maternité et paternité hors ONDAM, d'après la CCSS de mai 2026, p. 97 du PDF, décomposition des IJ du sous-objectif en arrêts de moins et de plus de trois mois et AT-MP, et p. 103, IJ maternité et paternité au risque maternité) ; 2021 signalée comme borne basse (régime général seul) dans la fiche et dans « Limites ». La valeur 2021 n'est pas modifiée.

Non traités, faute d'arbitrage : la phrase de la bannière de comparaison sur les hôpitaux (anomalie 5) et le texte de la fiche « Hôpitaux publics » (anomalie 8, dernier tiret).

### Proposition d'entrée du journal

Le numéro de version est à fixer par la session principale. Les commentaires de code, `docs/architecture.md` et les tests citent « 0.36.0 » : à remplacer si un autre numéro est retenu.

```markdown
## 0.36.0 — 8 décembre 2026

Revue de cohérence d'ensemble (docs/controles/2026-12-08-revue-coherence.md) et suites données.

### Données et méthodes
- Vue ONDAM : les indemnités journalières prennent leur montant publié par la Commission des comptes de la sécurité sociale (elles étaient gonflées par la répartition au prorata : 18,5 Md€ affichés en 2024 pour 17,1 publiés). Les postes mesurés par la CSBM prennent leur assiette ; le reste du sous-objectif n'est plus réparti : « Soins de ville non rapprochés » (de 7,8 à 15,6 Md€ selon l'année) et « Écart des établissements » (dépassement du sous-objectif par la CSBM, de 0,9 à 6,8 Md€), affichés à part.
- Démo (étape 6) et question « Indemnités journalières » d'Explorer : montant publié.
- Page « Écarts et incohérences » : CSBM et DCSi 2024 des éditions 2025 et 2026 des comptes de la santé ; nouveau point sur le saut des entreprises d'assurance dans le financement de la CSBM en 2024 ; hypothèse sur les honoraires des praticiens en clinique dans l'ONDAM.
- Registre : ouvrage 2025 des comptes de la santé (copie de vie-publique.fr) ; jeu cns_financement retéléchargé le 8 décembre (identique).

### Interface et textes
- Fiches de l'aval (destinations, intermédiaires) et des nœuds d'écart : plus de ligne « Évolution », qui ne reflétait que les recettes des offreurs.
- Lisez-moi et « Sources et méthodes » : ce que « contrôlé » veut dire pour une estimation.
- Fiches : indemnités journalières (maternité hors ONDAM, 2021 au régime général seul), pharmacies (rétrocession, achats directs), familles « Prélèvements obligatoires » et « Amortissements, résultat » (impôts des hôpitaux) ; « Limites » et bandeau de la vue ONDAM.

### À valider par l'auteur
- Libellés des nœuds d'écart : « Soins de ville non rapprochés », « Écart des établissements » (court, pour tenir à 768 px de large).
- Statut « calculé » des nœuds d'écart ONDAM (différence de montants publiés) et statut « estimé » des postes mesurés par la CSBM.
- Honoraires des praticiens libéraux en clinique : laissés dans l'assiette des établissements privés de la vue ONDAM, faute de texte de la CCSS qui en fixe le classement (indices concordants : tableaux 3 et 4 du rapport de mai 2026). Les basculer en soins de ville si une source le confirme.
- Rédaction des hypothèses du nouveau point sur les entreprises d'assurance (rupture de champ ou évolution du marché).
```

## Seconde suite (arbitrages du 8 décembre 2026, après la 0.37.0)

Branche repartie de `main` (0.37.0, accords des maisons de santé et des CPTS). `node --test` : 408 tests, tous verts ; vue ONDAM vérifiée en 2021 et 2025 à 1440 × 900, 1024 × 768, 768 × 1024 et sur iPhone 13, sans erreur en console.

### Honoraires des praticiens libéraux en clinique

- `data/consommation.json`, `ondam.postes` : le poste « Médecins libéraux » porte un `transferts` (de « Établissements privés », mode « honoraires » des cliniques). `src/modele.js` (`buildOndam`, vue avec écarts seulement) retire la part Sécurité sociale de ce mode de l'assiette des établissements privés et l'ajoute à celle des médecins libéraux ; statut « estimé » (date de contrôle du mode) ; méthode affichée dans les fiches des deux postes, avec les deux indices : CCSS de mai 2026, tableaux 3 et 4 (p. 83 et 85 du PDF), et PLACSS 2025, annexe 1, REPSS « Maladie » (p. 63 du PDF ; source ajoutée au registre, `placss_2025_repss_maladie`). La CSBM ne change pas.
- Montants transférés : 4,3 à 4,8 Md€ selon l'année **[calcul]**. Établissements privés de la vue ONDAM : 19,3 Md€ en 2025, à rapprocher de l'activité ex-OQN de la CCSS (15,3 Md€, hors dotations) **[source]**.

### Écarts après la bascule **[calcul]**

| Année | Soins de ville hors CSBM | Établissements hors CSBM | Déficit hospitalier et autres écarts |
|---|---|---|---|
| 2021 | 11,2 | 3,4 | — |
| 2022 | 9,3 | 0,2 | — |
| 2023 | 3,0 | — | 1,5 |
| 2024 | 3,6 | — | 2,2 |
| 2025 | 4,4 | — | 1,1 |

Contenu sourcé (fiches des nœuds, `data/textes.json`) : DREES, Les dépenses de santé en 2025, édition 2026, annexe 2 (p. 227 du PDF : soins infirmiers et de kinésithérapie aux personnes dépendantes et actes de prévention hors CSBM), fiches 15, 16 et 18 (montants en « dont »), annexe 1 (p. 218 : déficit hospitalier compris dans la CSBM, versements dans l'ONDAM), déficit de 2,9 Md€ en 2024 (p. 87). La prise en charge des cotisations des professionnels est dans la CSBM de l'édition 2026 : elle n'explique pas l'écart de ville.

Libellés (`data/nomenclature.json`) : « Soins de ville hors CSBM » et « Établissements hors CSBM » (forme courte « Hors CSBM » dans le diagramme), « Déficit hospitalier et autres écarts » (forme courte « Déficit et autres écarts »), « Soins de ville : CSBM au-delà de l'ONDAM » (jamais atteint). Le diagramme ajuste désormais les libellés des nœuds d'écart à la place disponible (`src/interface/diagramme.js`). Fiche : nature « Écart de champ · ONDAM et comptes de la santé ».

### Assureurs

Point « Organismes complémentaires : transfert de portefeuille de 2024 entre familles » (rubrique « non disponible ») ; source séparée pour la fiche 2.1 du rapport de la DREES (`drees_oc_2025_f21`), le rapport complet restant non consulté (`drees_oc_2025`, lacunes inchangées) ; fiches des familles des mutuelles et des entreprises d'assurance.

### Autres

Lisez-moi raccourci (la note de lecture doit tenir sur deux pages imprimées) ; « Limites » (ONDAM et DCSi) et point « ONDAM réalisé et part de la Sécurité sociale dans la CSBM » mis à jour ; `docs/architecture.md` (`transferts`, libellés) ; `outils/importer-drees.mjs` (méthode des accords : nouveau libellé). Tests : bascule et libellés (`tests/totaux.test.mjs`), accords en tenant compte de la bascule (`tests/exercice-coordonne.test.mjs`).

### Proposition d'entrée du journal

```markdown
## 0.38.0 — 8 décembre 2026

### Données et méthodes
- Vue ONDAM : les honoraires des praticiens libéraux exerçant en clinique, comptés avec les cliniques dans la CSBM, sont rangés avec les médecins libéraux en soins de ville, comme l'ONDAM le fait vraisemblablement (estimation : tableaux 3 et 4 du rapport de mai 2026 de la Commission des comptes ; indicateur du REPSS « Maladie », annexe 1 du PLACSS 2025). La CSBM ne change pas.
- Écarts de la vue ONDAM renommés d'après leur contenu, sourcé par la DREES (édition 2026, annexes 1 et 2) : « Soins de ville hors CSBM » (soins infirmiers et de kinésithérapie aux personnes dépendantes, actes de prévention, nets d'éléments en sens inverse ; 3,0 à 4,4 Md€ de 2023 à 2025) ; « Déficit hospitalier et autres écarts » (la CSBM compte les soins financés par le déficit des hôpitaux publics, l'ONDAM les seuls versements ; 1,1 à 2,2 Md€ de 2023 à 2025) ; « Établissements hors CSBM » en 2021 et 2022.
- Organismes complémentaires : le saut des entreprises d'assurance en 2024 tient en partie au transfert du portefeuille santé de La Mutuelle Générale vers LMG Assurances (DREES, rapport 2025, fiche 2.1) ; point d'écart réécrit, fiches des familles complétées.

### Interface et textes
- Libellés des nœuds d'écart ajustés à la place disponible (formes courtes).
- Lisez-moi, « Limites » et fiches mis à jour.

### À valider par l'auteur
- Formes courtes « Hors CSBM » et « Déficit et autres écarts », affichées quand la place manque.
- Libellés « Établissements hors CSBM » (2021 et 2022) et « Soins de ville : CSBM au-delà de l'ONDAM » (jamais atteint).
- Statut « estimé » des postes « Médecins libéraux » et « Établissements privés » de la vue ONDAM (date de contrôle du mode des cliniques).
```
