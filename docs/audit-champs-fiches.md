# Audit de cohérence de champ entre les onglets des fiches

Audit en lecture seule, branche `claude/audit-champs-fiches`, sur l'état du dépôt à la version 0.77.0 (commit `816d796`). Aucun fichier de code ni de données n'est modifié ; ce document est le seul ajout.

Question posée : dans la fiche d'un bloc, chaque onglet (Essentiel, Évolution, Détail, Effectifs, Sources : `ONGLETS`, `src/interface/fiche.js`, l. 497-503) porte-t-il sur le même champ que le montant affiché en tête de fiche, pour le périmètre et l'année de la vue ?

## 1. Synthèse

### 1.1 Décompte des cases bloc × onglet

Une case est un onglet présent dans la fiche d'un bloc. Les fiches ont été ouvertes une à une dans le navigateur (relevé automatique, année par défaut 2025, ou 2024 pour la vue Pathologies), puis classées d'après leur texte, le code qui les produit et les sources du dépôt.

| Périmètre | Fiches relevées | Cases | Identique | Écart signalé (visible) | Écart signalé mais noyé ou incomplet | Écart non signalé |
|---|---:|---:|---:|---:|---:|---:|
| CSBM (lecture par organisme comprise) | 313 | 1 144 | 885 | 164 | 54 | 41 |
| DCSi | 188 | 746 | 634 | 61 | 51 | 0 |
| ONDAM | 16 | 63 | 46 | 10 | 3 | 4 |
| Pathologies | 100 | 400 | 400 | 0 | 0 | 0 |
| Professions | 265 | 1 059 | 839 | 144 | 64 | 12 |
| **Total** | **882** | **3 412** | **2 804** | **379** | **172** | **57** |

Les cinq fiches de périmètre sont comptées une seule fois (en CSBM). Aucune case n'est classée « indéterminé » en entier ; les points qui restent indéterminés à l'intérieur d'une case sont listés au § 3.3.

Les 41 écarts non signalés de la CSBM sont tous dans l'onglet Effectifs : sur ses 61 cases, 2 sont identiques au montant, 14 signalent l'écart de façon visible, 4 le signalent incomplètement et 41 ne le signalent pas. Les autres onglets sont, pour l'essentiel, cohérents : les écarts y sont dits, parfois en fin de paragraphe.

### 1.2 Écarts les plus importants

1. **Médecins libéraux, généralistes, spécialistes et spécialités : effectifs du RPPS contre montant hors clinique (onglet Effectifs, non signalé).** Le montant exclut les honoraires perçus en clinique, que les comptes de la santé rangent dans les soins hospitaliers privés (DREES, *Les dépenses de santé en 2025*, édition 2026, fiche 09, tableau 2 : rémunérations des praticiens en clinique par catégorie, extrait `sources/drees-fiches/cns-2026-fiche09-extrait.txt`). L'effectif compte tous les libéraux et mixtes du RPPS. Le cas extrême est l'anesthésie-réanimation : en 2025, le bloc vaut 330 M€ (soins en cabinet) et l'onglet Effectifs affiche 5 208 libéraux ou mixtes, alors que l'onglet Détail affiche 1,9 Md€ d'honoraires (cabinet et clinique) pour 4 004 praticiens. L'onglet Détail signale cet écart ; l'onglet Effectifs, non.
2. **Trois effectifs différents pour le même bloc, dans trois onglets.** Pour « Médecins libéraux » en 2025 : 113 351 médecins ayant perçu des honoraires au 31 décembre 2025 (data.ameli : Essentiel, somme des quatre lignes du tableau par secteur, et Détail, honoraires par praticien) ; 130 498 au 1er janvier 2025 (Détail, ratio par professionnel, RPPS) ; 133 177 au 1er janvier 2026 (Effectifs, RPPS). Chacun est juste dans son champ, mais l'onglet Détail et l'onglet Effectifs lisent la même série du RPPS à deux dates différentes (1er janvier N contre 1er janvier N+1, `src/perspective.js`, `effectif`, et `src/effectifs.js`, `DATES.rpps`).
3. **Vue Professions : effectifs salariés de tous les secteurs contre salaires des seuls établissements de santé (Essentiel, « Repères publiés », non signalé).** Infirmiers : 508 790 salariées en 2023, tous secteurs, dont 378 157 à l'hôpital public ou privé (extrait `sources/drees-professions/demographie-infirmieres-salariees-2021-2023.csv`, lignes « 1-Hôpital public » et « 2-Hôpital privé ») ; le montant ne compte que les salaires des hôpitaux et des cliniques et le texte de la fiche le dit. Médecins : 109 008 salariés au 1er janvier 2026, dont 73 887 salariés hospitaliers et 35 121 autres salariés (extrait `demographie-medecins-2021-2026.csv`). Masseurs-kinésithérapeutes : 18 487 salariés comptés alors que le bloc ne retient que les libéraux. L'alignement est possible avec des données déjà présentes dans le dépôt (§ 3.1).
4. **Fiches d'organisme des CHU nommés : encart de champ inadapté (Effectifs).** La fiche de l'organisme « AP-HP » affiche en tête les produits totaux du compte financier, toutes activités ; son onglet Effectifs reprend l'encart écrit pour le bloc de la CSBM (« les effectifs comprennent le personnel des unités de soins de longue durée, dont les soins sont comptés hors de la CSBM »), qui ne s'applique pas à ce montant. Même cas pour les HCL, l'AP-HM et les CHU de Lille, Bordeaux, Montpellier, Nice et Dijon.
5. **ONDAM : mention de source erronée dans l'onglet Évolution.** Pour les indemnités journalières, le médico-social, le FIR et les autres prises en charge, le montant vient de la Commission des comptes de la sécurité sociale (`data/agregats.json`, `ondam_sous_objectifs` et `ij`), mais l'onglet Évolution indique « Série de l'édition 2026 des comptes de la santé (DREES) » (`mentionDREES`, `src/evolution.js`). Pour les indemnités journalières, la rupture de 2021 (régime général seul) n'est dite que dans l'onglet Essentiel.
6. **Commerces, laboratoires et pharmacies : entreprises Ésane contre consommation (Effectifs, non signalé).** Les entreprises et salariés d'une sous-classe Ésane couvrent toute l'activité des entreprises, au-delà de la CSBM ; la page « Limites » le dit pour les profils d'emploi, pas pour les effectifs. S'y ajoutent : les médecins biologistes, absents de l'effectif des laboratoires ; les audioprothésistes, absents de l'effectif de « Optique et dispositifs médicaux ».

### 1.3 Ce qui est déjà cohérent

Les séries d'évolution, les financements, les modes de rémunération, les flux, les fiches de la vue Pathologies (montants, patients et dépense par patient tirés de la même version de la cartographie) et l'onglet Sources sont dans le champ du montant. Les écarts connus y sont dits de façon visible : partage prix-volume au champ du poste de la DREES (« Champ du poste… Les taux ci-dessous sont ceux du poste, non ceux du nœud »), honoraires par professionnel (« Champ différent du montant de ce bloc »), ratio par médecin (note sur les honoraires en clinique), séries Open DAMIR en année de traitement (IPA, « Autres soins infirmiers », centres de santé), écart entre ONDAM et comptes de la santé dans les modes des hôpitaux, repères hors champ des structures d'exercice coordonné.

## 2. Tableau bloc × onglet

### 2.1 Conventions

- **I** : identique au montant du bloc.
- **S** : écart signalé de façon visible dans l'onglet (encart, note « Champ différent », « Écart de champ »).
- **Sn** : écart signalé mais noyé (fin de paragraphe, autre onglet, page « Limites ») ou signalé incomplètement (un écart dit, un autre non).
- **N** : écart non signalé.
- **—** : onglet absent de la fiche.

Champ du montant de référence : sauf mention, poste ou part de poste des comptes de la santé de la DREES, édition 2026, France entière, année de soins (pour les soins de ville, SNDS France entière calé sur les comptes des régimes : DREES, *Les dépenses de santé en 2024*, édition 2025, annexe 2, p. 195 du PDF, extrait `sources/drees-methodo/cns-2025-panorama-extraits.txt`). Le secteur hospitalier public y comprend les hôpitaux publics, les hôpitaux militaires et les établissements non lucratifs ex-DG ; le secteur privé, les cliniques à but lucratif et les non lucratifs ex-OQN ; les soins en unité de soins de longue durée sont exclus de la CSBM (même page).

### 2.2 Vue CSBM : financeurs, modes, aval

| Blocs | Ess. | Évol. | Dét. | Eff. | Src. | Champ réel des onglets et constat |
|---|---|---|---|---|---|---|
| Sécurité sociale, organismes complémentaires, État (`secu`, `amc`, `etat`) | I | I | S | — | I | Détail : « Par organisme » dans le champ de chaque source, écart affiché sous le tableau. |
| Ménages (`menages`) | I | I | I | — | I | — |
| Familles de complémentaires (`amc_mutuelles`, `amc_ip`, `amc_ea`) | I | I | I | — | I | — |
| Composantes réparties selon d'autres sources (24 blocs : régimes `amo_*`, `etat_ame`, `etat_autres`, organismes `amc_*_…`, restes) | I | S | I | — | I | Évolution : « Série du financeur… répartie selon d'autres sources ». Essentiel renvoie à la fiche de l'organisme, dans le champ de sa source. |
| Modes de rémunération (101 blocs `mode.*`) | I | I | I | — | I | Même champ que l'offreur (page « Limites », point « Modes de rémunération »). |
| Intermédiaires (`centrales`, `grossistes`) et destinations (38 blocs) | I | — | I | — | I | Pas d'évolution par construction (profil d'emploi d'une seule année). Par habitant : population au 1er janvier, France y compris Mayotte (INSEE, bilan démographique 2025), même territoire que le montant. |
| Fiches de périmètre CSBM, DCSi, Professions | I | I | I | — | I | — |
| Fiche du périmètre ONDAM | I | S | I | — | I | ONDAM voté, rectifié et réalisé « au champ de l'année » : dit. |
| Fiche du périmètre Pathologies | S | — | I | — | I | Dernière année publiée (2024) signalée dans le libellé du montant. |

### 2.3 Vue CSBM : établissements de santé

| Blocs | Ess. | Évol. | Dét. | Eff. | Src. | Champ réel des onglets et constat |
|---|---|---|---|---|---|---|
| CHU et CHR (`chu_chr`) | I | S | S | Sn | I | Effectifs : SAE 2025, catégorie PUB1, France entière, toutes activités. USLD signalées ; non dit : le montant comprend une part des hôpitaux des armées (répartie au prorata entre CHU, CH et ESPIC), que l'effectif des CHU ne compte pas. Évolution : prix-volume au champ du poste, dit. Détail : écart ONDAM / comptes de la santé, dit. |
| Centres hospitaliers (`ch`), Hôpitaux publics (`agg_es_pub`) | I | S | S | S | I | Effectifs : USLD et hôpitaux des armées signalés dans l'encart. |
| CHU nommés et « Autres CHU et CHR » (9 blocs) | I | S | I | S | I | Effectifs : SAE de l'entité juridique, tous sites ; USLD signalées. Évolution : « répartie selon des parts tirées d'autres sources », dit. |
| Centres hospitaliers par tranche (4 blocs) | I | S | I | — | I | Pas de SAE par tranche : pas d'onglet. |
| ESPIC (`agg_espic`) ; ESPIC hors CLCC (`espic_hors_clcc`) | I | S | S / I | Sn | I | Effectifs : SAE, statut privé non lucratif, ex-OQN compris : signalé. Non dit : les USLD des ESPIC ex-DG, exclues de la CSBM comme celles des hôpitaux publics (annexe 2 citée ci-dessus), sont dans l'effectif. |
| Centres de lutte contre le cancer (`clcc`) | I | S | I | I | I | CLCC tous ex-DG, sans USLD : même champ. |
| Cliniques privées (`cliniques`, `agg_es_priv`) | I | S | S | S | I | Effectifs : SAE, statut lucratif seul ; encart : « le montant comprend les établissements non lucratifs ex-OQN et les honoraires des praticiens libéraux ». |
| Groupes de cliniques et « Autres » (5 blocs) | I | S | I | — | I | Évolution : série de l'offreur répartie selon des parts d'autres sources, dit. |

### 2.4 Vue CSBM : soins de ville

| Blocs | Ess. | Évol. | Dét. | Eff. | Src. | Champ réel des onglets et constat |
|---|---|---|---|---|---|---|
| Médecins libéraux (`agg_med`), généralistes (`mg`), spécialistes (`ms`) | Sn | Sn | S | N | I | Essentiel, tableau par secteur : effectifs data.ameli au 31 décembre (libéraux ayant perçu des honoraires, en cabinet ou en clinique) face à des montants de cabinet ; la note dit « Cabinets libéraux ; effectifs : médecins libéraux ayant perçu des honoraires » sans dire que les deux champs diffèrent ; l'écart avec le total des cabinets de la DREES est, lui, dit. Évolution : revalorisations aux tarifs de la métropole, dit en dernière phrase de la rubrique. Effectifs : RPPS, tous libéraux et mixtes, au 1er janvier N+1 ; écart non dit (honoraires en clinique ; date différente de celle du ratio de l'onglet Détail). |
| Spécialités avec onglet Effectifs (ophtalmologie, cardiologie, gynécologie, psychiatrie, ORL, pédiatrie, dermatologie, anesthésie : 8 blocs) | Sn | Sn | S | N | I | Comme ci-dessus ; l'écart est le plus net pour l'anesthésie-réanimation (§ 1.2) et, hors onglet Effectifs, pour la chirurgie orthopédique. Évolution : la liste des revalorisations est celle de tous les médecins, chaque mesure nommant sa spécialité. |
| Radiothérapie, imagerie, généralistes MEP et hors MEP (4 blocs) | Sn | Sn | S | — | I | Pas d'effectif RPPS à leur mesure : pas d'onglet. |
| Chirurgie orthopédique, « Autres » spécialistes (2 blocs) | Sn | Sn | I | — | I | — |
| Infirmiers (`ide`) | I | Sn | S | N | I | Effectifs : SNDS agrégé, infirmiers libéraux actifs en décembre 2023 (année décalée, dite). Non dit : les soins infirmiers aux personnes dépendantes, faits par ces mêmes libéraux, sont comptés en soins de longue durée, hors CSBM (DREES, édition 2026, fiche 15, p. 117, citée dans `data/textes.json`). |
| Masseurs-kinésithérapeutes, sages-femmes, chirurgiens-dentistes (3 blocs) | I | Sn | Sn | N | I | Détail : ratio par professionnel sans note de champ (seuls les médecins en ont une) ; honoraires signalés. Effectifs : RPPS, tous libéraux et mixtes. Non dit : activité en clinique (kinésithérapeutes : 164 M€ en 2025 ; autres professions regroupées : 54 M€, fiche 09, tableau 2) ; kinésithérapie à domicile comptée hors CSBM (fiche 16, p. 120) ; examens bucco-dentaires de prévention hors CSBM (annexe 2, p. 227 du PDF, citée dans `data/textes.json`). |
| Autres auxiliaires médicaux (`autres_ps`) | I | Sn | I | — | I | — |
| Orthophonistes ; pédicures-podologues ; orthoptistes ; autres auxiliaires (4 blocs) | I | Sn / I | S / I | N / — | I | Orthophonistes et podologues : effectifs RPPS, écart en clinique non dit (montant faible). |
| Autres professionnels de ville (`agg_paramed`) | I | Sn | I | Sn | I | Effectifs : professions publiées seulement, ce qui est dit ; non dit : clinique, domicile et soins de longue durée, comme ci-dessus. |
| IPA libérales (`ipa`) | I | I | I | — | I | Montant et série dans le même champ (Open DAMIR, natures PAI et MIP, cabinets de ville, année de traitement), dit dans l'Évolution (« Année de traitement : les montants d'une année comprennent des soins des années précédentes ») et dans la méthode (onglet Sources). Pas d'onglet Effectifs : l'effectif propre des IPA libérales n'est pas publié, ce que l'onglet Effectifs du bloc « Infirmiers » dit. |
| Autres soins infirmiers (`autres.ide`) | I | S | I | — | I | Série DREES moins série Open DAMIR, champs mêlés : dit. |
| Centres de santé (3 blocs) | I | S | I | — | I | Série DREES répartie d'après Open DAMIR, année de traitement : dit. |
| Maisons de santé, CPTS, structures d'exercice coordonné (3 blocs) | I | I | S | — | I | Détail : repères hors champ, avec « Écart de champ » chiffré. |
| Laboratoires (`labos`, `agg_biologie`) | I | I | I | N | I | Effectifs : pharmaciens de laboratoire (RPPS) et entreprises de la sous-classe 8690B (Ésane 2023, année décalée, dite). Non dit : médecins biologistes absents ; Ésane couvre toute l'activité, y compris les analyses facturées par les laboratoires en clinique, comptées avec les cliniques (335 M€ en 2025, fiche 09, tableau 2), et les dépistages comptés en prévention. |
| Pharmacies (`pharmacies`, `agg_pharma`) | I | Sn | I | N | I | Montant : médicaments en ambulatoire (poste p31000). Effectifs : pharmaciens d'officine (RPPS) et entreprises 4773Z (Ésane) : toute l'activité de l'officine (dispositifs médicaux, produits non remboursables hors CSBM). Non dit. |
| Opticiens, distributeurs de dispositifs (`opticiens`, `distrib_dm`) | I | I | I | N | I | Effectifs : entreprises 4778A ou 4774Z (Ésane), toute leur activité. Non dit. |
| Optique et dispositifs médicaux (`agg_biens`) | I | I | I | N | I | En plus : les audioprothésistes, dans le montant, n'ont pas de ligne d'effectif. Non dit. |
| Audioprothésistes (`audio`) | I | I | I | — | I | — |
| Ambulances, VSL (`ambulances_vsl`) | I | Sn | I | N | I | Effectifs : entreprises 8690A (Ésane), toute leur activité. Non dit (écart probablement faible). |
| Taxis, transports (`taxis`, `agg_transport`, `transports`) | I | Sn | I | — | I | — |

### 2.5 Lecture par organisme (vue CSBM)

| Blocs | Ess. | Évol. | Dét. | Eff. | Src. | Champ réel des onglets et constat |
|---|---|---|---|---|---|---|
| Régimes, caisses, familles et organismes complémentaires, catégories et groupes d'établissements, spécialités sans effectif (46 fiches) | S | — | — | — | I | Le montant de tête est dans le champ de la source (« Montant · produits d'assurance maladie (ATIH, titre 1) »…) ; l'Essentiel donne la part et le montant rapporté au nœud, écart affiché. |
| AP-HP, HCL, AP-HM, CHU de Lille, Bordeaux, Montpellier, Nice, Dijon (8 fiches) | S | — | — | N | I | Montant : produits totaux ou recettes de l'entité, toutes activités. Effectifs : SAE de l'entité juridique, toutes activités : champ proche du montant, mais l'encart repris du bloc de la CSBM (USLD hors CSBM) ne s'applique pas. Année : montant 2025 non publié (« — ») face à des effectifs 2025. |
| ESPIC hors CLCC (`org.espic_hors_clcc`) | S | — | — | S | I | Encart ex-DG / ex-OQN pertinent (produits d'assurance maladie ATIH). |
| CLCC (`org.clcc`) | S | — | — | I | I | — |
| Spécialités avec effectif (8 fiches `org.spec_*`) | S | — | — | N | I | Montant : soins courants en ville, cabinets et centres de santé. Effectifs : RPPS libéraux et mixtes. Non dit (clinique, centres). |

### 2.6 Vue DCSi

Mêmes blocs, mêmes verdicts que la CSBM pour Essentiel, Évolution, Détail et Sources ; pas d'onglet Effectifs (`S.perimetre === 'csbm'`, `src/interface/fiche.js`, l. 145) ni de lecture par organisme. Les blocs propres à la DCSi (`entreprises`, `sld`, `prevention`, `gestion`) sont identiques dans tous leurs onglets (série DREES, édition 2026).

### 2.7 Vue ONDAM

| Blocs | Ess. | Évol. | Dét. | Eff. | Src. | Champ réel des onglets et constat |
|---|---|---|---|---|---|---|
| Régimes obligatoires (`secu`) | I | I | I | — | I | — |
| Indemnités journalières (`ij`) | S | N | I | — | I | Montant : CCSS, constat comptable, tous régimes, 2021 régime général seul (dit dans l'Essentiel). Évolution : mention « comptes de la santé (DREES) » erronée ; rupture de 2021 non rappelée sous la courbe. |
| Médico-social, FIR, autres prises en charge (3 blocs) | I | N | I | — | I | Montant : sous-objectif de la CCSS ; Évolution : mention DREES erronée. |
| Médecins libéraux (`agg_med`) | I | S | S | — | I | ONDAM voté : « Ce poste n'a pas de montant voté propre : il relève du sous-objectif ». Détail : ratio par médecin avec note de champ. |
| Établissements publics et ESPIC (`agg_es_pub`) | I | Sn | Sn | — | I | Prix-volume : écart dit, mais motif inexact en ONDAM (« ce nœud n'en est qu'une part, dont le partage est estimé » : la différence tient ici au financeur, le poste de la DREES étant tous financeurs). Détail « Par organisme » : montants rapportés au nœud de la CSBM, non au montant ONDAM de tête ; l'en-tête du tableau dit « établie sur le champ de la CSBM ». |
| Établissements privés (`agg_es_priv`) | I | S | Sn | — | I | Même remarque sur « Par organisme ». |
| Autres postes de soins de ville (6 blocs) | I | S | I | — | I | ONDAM voté du sous-objectif, renvoi dit. |
| Nœuds d'écart (2 blocs) | I | I / — | I | — | I | — |

### 2.8 Vue Pathologies

Les 100 fiches (groupes, grands postes, postes, soins courants) sont identiques dans tous leurs onglets : montant, série (« série d'une même version de la cartographie »), patients et dépense par patient viennent de la même cartographie, du même champ (dépenses remboursées individualisables, tous régimes) et de la même année.

### 2.9 Vue Professions

Les financeurs, offreurs et membres reprennent les verdicts de la DCSi (pas d'onglet Effectifs). Blocs propres à la vue :

| Blocs | Ess. | Évol. | Dét. | Eff. | Src. | Champ réel des onglets et constat |
|---|---|---|---|---|---|---|
| Médecins, chirurgiens-dentistes, pharmaciens et biologistes, sages-femmes, infirmiers, masseurs-kinésithérapeutes (6 blocs) | N | S | I | — | I | Montant : revenus libéraux au titre de la CSBM et salaires des hôpitaux et des cliniques. Repères « Effectifs » : RPPS tous modes, au 1er janvier 2026, quelle que soit l'année de la vue ; salariés de tous les secteurs (centres de santé, PMI, industrie, médico-social…). Infirmiers : libéraux SNDS 2023 et salariées de la base Tous salariés 2023, tous secteurs, « France hors Mayotte », ce que la note n'affiche pas (elle ne reprend que la référence de la première source, `src/professions-vue.js`, l. 93). Kinésithérapeutes : 18 487 salariés comptés, alors que le bloc ne retient que les libéraux (les salariés sont dans « Autres professions de santé », `data/textes.json`, `professions.roles.kines`). Évolution : « Les parts par profession sont celles de 2023 » : dit. |
| Les mêmes, salariés (`@salarie`, 5 blocs) | N | S | I | — | I | Effectif de tous les salariés, hospitaliers et autres. |
| Infirmiers libéraux (`met_infirmiers@liberal`) | N | S | I | — | I | Effectif SNDS 2023, soins de longue durée compris ; montant « au titre de la CSBM ». |
| Médecins, chirurgiens-dentistes, sages-femmes libéraux (`@liberal`, 3 blocs) | Sn | S | I | — | I | Effectif RPPS libéraux et mixtes, cohérent avec un montant qui comprend la clinique. Revenu libéral moyen : DREES, conventionnés de 70 ans ou moins, 2021 : champ et année dits dans la note, sans dire qu'ils diffèrent du montant. |
| Aides-soignants et sous-blocs à repère de revenu ou de salaire (11 blocs) | Sn | S | I | — | I | Salaire hospitalier moyen 2023, ensemble des établissements, ou revenu libéral moyen 2021 : champ dit, année différente de la vue. |
| Autres blocs de la vue (35 blocs relevés ; `met_ph_biologistes_liberaux` non relevé) | I | S | I | — | I | Pas de repère publié. |

## 3. Propositions

### 3.1 Alignements possibles avec des données publiques

| Écart | Alignement proposé | Données |
|---|---|---|
| RPPS à deux dates entre Détail (1er janvier N) et Effectifs (1er janvier N+1) | Une seule convention pour les deux onglets (celle de l'onglet Effectifs, décision de l'auteur de la version 0.76.1). | Même jeu DREES, déjà dans `data/perspective.json` et `data/professions.json`. |
| Vue Professions, salariés tous secteurs | Ne retenir que les lignes « 3-Salarié hospitalier » du RPPS (médecins, dentistes, sages-femmes, kinésithérapeutes, pharmaciens) et « 1-Hôpital public » + « 2-Hôpital privé » de la base Tous salariés (infirmières). | Déjà dans `sources/drees-professions/` (extraits RPPS et BTS). |
| Masseurs-kinésithérapeutes (vue Professions) | N'afficher que l'effectif libéral ou mixte. | Déjà dans les données. |
| Infirmiers salariés, territoire | Écrire « France hors Mayotte » dans la note (afficher la référence de chaque source, non la seule première). | Déjà dans les données. |
| Fiches d'organisme des CHU nommés | Ne pas reprendre l'encart du bloc de la CSBM : le champ de l'organisme (entité, toutes activités) est celui de la SAE de l'entité. | Aucune donnée nouvelle. |
| ONDAM, mention de série | Mention « Série de la Commission des comptes de la sécurité sociale (constat) » pour les postes repris tels quels (`ij`, `mediso`, `fir`, `autres_ondam`) ; rappeler sous la courbe des indemnités journalières que 2021 ne couvre que le régime général. | Aucune donnée nouvelle (`source` des enregistrements de `agregats.json`). |
| ONDAM, « Par organisme » | Rapporter les parts au montant ONDAM du nœud, ou masquer la rubrique en ONDAM. | Aucune donnée nouvelle. |
| Laboratoires, médecins biologistes | Ajouter une ligne « médecins biologistes libéraux ou mixtes » : la spécialité est publiée dans les fichiers détaillés du RPPS de la DREES, mais l'extrait conservé ne l'isole pas (elle est dans « Plateaux techniques »). | RPPS détaillé, DREES (à extraire). |
| Optique et dispositifs, audioprothésistes | Vérifier dans la NAF si les audioprothésistes relèvent de la sous-classe 4774Z ; sinon, ajouter leur sous-classe ; dans les deux cas, le dire dans le champ. | Ésane, Insee. |
| Médecins et spécialités, clinique | Pas d'effectif public « en cabinet seulement » : encart. Option : afficher en regard, dans l'onglet Effectifs, la part des rémunérations des praticiens en clinique de la catégorie (fiche 09, tableau 2), sans ratio. | DREES, fiche 09. |
| Hôpitaux, soins de longue durée | La SAE publie les capacités et l'activité des USLD ; la ventilation du personnel par activité n'est pas dans l'extrait conservé : à vérifier dans les bases statistiques avant de promettre un alignement. Sinon, encart (existant). | SAE, DREES. |

### 3.2 Textes d'encart proposés

Une phrase, à placer en tête du tableau concerné, dans un élément distinct (par exemple `p.hf-ecart-champ`). Aucun montant ni pourcentage.

- **Médecins libéraux, généralistes, spécialistes et spécialités (Effectifs)** : « Champ différent du montant du bloc : l'effectif compte tous les libéraux, y compris pour leur activité en clinique, dont les honoraires sont comptés avec les cliniques privées. »
- **Même blocs, tableau par secteur (Essentiel)** : « Effectifs : médecins ayant perçu des honoraires en cabinet ou en clinique ; montants : activité en cabinet seulement. »
- **Fiches d'organisme des spécialités (Effectifs)** : « Champ différent du montant : l'effectif compte les libéraux, y compris pour leur activité en clinique ; le montant retient les soins en cabinet et en centre de santé. »
- **Infirmiers (Effectifs)** : « Champ différent du montant du bloc : l'effectif comprend l'activité de ces infirmiers auprès des personnes dépendantes, que les comptes de la santé classent en soins de longue durée, hors CSBM. »
- **Masseurs-kinésithérapeutes (Effectifs)** : « Champ différent du montant du bloc : l'effectif comprend l'activité en clinique, comptée avec les cliniques privées, et la kinésithérapie à domicile classée hors CSBM. »
- **Sages-femmes, orthophonistes, pédicures-podologues (Effectifs)** : « Champ différent du montant du bloc : l'effectif comprend l'activité en clinique, comptée avec les cliniques privées. »
- **Chirurgiens-dentistes (Effectifs)** : « Champ différent du montant du bloc : l'effectif comprend l'activité en clinique et les examens de prévention, comptés hors de ce bloc. »
- **Autres professionnels de ville (Effectifs)** : ajouter à l'encart existant « Les effectifs comprennent aussi l'activité en clinique et les soins classés hors CSBM. »
- **Ratio par professionnel des kinésithérapeutes, sages-femmes et dentistes (Détail)** : « Le montant du bloc ne comprend pas l'activité de ces professionnels en clinique, comptée avec les cliniques privées. »
- **Laboratoires (Effectifs)** : « Champ différent du montant du bloc : les médecins biologistes ne sont pas comptés, et les entreprises comptent toute leur activité, y compris les analyses facturées en clinique et les dépistages, comptés hors de ce bloc. »
- **Pharmacies (Effectifs)** : « Champ différent du montant du bloc : les officines et leurs salariés vendent aussi des dispositifs médicaux et des produits hors CSBM ; le montant ne retient que les médicaments. »
- **Opticiens, distributeurs de dispositifs, ambulances (Effectifs)** : « Champ différent du montant du bloc : les entreprises et leurs salariés couvrent toute l'activité de la sous-classe, au-delà de la consommation de soins et de biens médicaux. »
- **Optique et dispositifs médicaux (Effectifs)** : la phrase précédente, suivie de « Les audioprothésistes, compris dans le montant, n'ont pas de ligne. »
- **CHU et CHR (Effectifs)** : compléter l'encart : « … ; le montant comprend en outre une part estimée des hôpitaux des armées, que ces effectifs ne comptent pas. »
- **ESPIC (Effectifs)** : compléter l'encart : « … ; les effectifs comprennent aussi les unités de soins de longue durée, comptées hors de la CSBM. »
- **Fiches d'organisme des CHU nommés (Effectifs)** : remplacer l'encart par « Même entité juridique que le montant de cette fiche, toutes activités comprises. »
- **Vue Professions, repères « Effectifs » des blocs à salariés** : « Effectif de tous les salariés de la profession, y compris hors des hôpitaux et des cliniques, dont les salaires ne sont pas dans ce montant. »
- **Vue Professions, masseurs-kinésithérapeutes** : « Les kinésithérapeutes salariés, comptés dans cet effectif, figurent dans « Autres professions de santé ». »
- **Vue Professions, revenus et salaires moyens** : « Repère d'une autre année et d'un autre champ que le montant : il ne s'en déduit pas. »
- **ONDAM, Établissements publics et ESPIC, prix et volume** : « Le poste de la DREES compte tous les financeurs ; ce nœud n'en retient que la part des régimes obligatoires. »
- **ONDAM, « Par organisme »** : « Parts rapportées au montant du nœud dans la vue CSBM, non au montant de l'ONDAM affiché en tête. »
- **Revalorisations (Évolution)** : remonter « Tarifs de la métropole. » sous le titre de la rubrique (déjà dit en fin de rubrique).

### 3.3 Points restés indéterminés

- **Activités non sanitaires des hôpitaux.** La CSBM se restreint à l'activité sanitaire et exclut formation et recherche (annexe 2, édition 2025, p. 195) ; la SAE compte-t-elle dans ses ETP le personnel affecté à ces activités ? Le dépôt ne le documente pas (`sources/drees-sae/LISEZMOI.md`). À vérifier dans la documentation des bases statistiques de la SAE.
- **Hôpitaux des armées dans la SAE.** L'encart des centres hospitaliers dit que la catégorie comprend les hôpitaux d'instruction des armées (`src/effectifs.js`, `ETAB.ch`) ; le dépôt ne cite pas la nomenclature qui l'établit.
- **Champ géographique des comptes hospitaliers.** L'annexe 2 citée établit « France entière » pour les soins de ville (SNDS) ; elle ne le dit pas pour le secteur hospitalier public dans l'extrait conservé.
- **Dispositifs médicaux.** Part du poste p32300 distribuée par les officines et par les prestataires à domicile, hors sous-classe 4774Z : non documentée dans le dépôt ; l'ampleur de l'écart de l'onglet Effectifs de `distrib_dm` reste à établir.
- **IPA, revalorisations.** La fiche « IPA libérales » affiche les revalorisations des infirmiers (indemnité de déplacement) ; leur application aux forfaits de pratique avancée n'est pas établie dans le dépôt.

### 3.4 Règle testable

**Règle.** Tout élément d'onglet qui affiche un chiffre d'une autre source que le montant du bloc déclare son champ ; si ce champ diffère de celui du montant sur une dimension, l'onglet affiche un encart de champ qui nomme cette dimension ; s'il ne diffère sur aucune, l'onglet n'en affiche pas.

**Déclaration dans les données.** Un champ décrit selon cinq dimensions, dans un vocabulaire fermé :

```json
"champ": {
  "population": "liberaux_tous_lieux",
  "activite": "csbm_et_hors_csbm",
  "etablissements": null,
  "territoire": "france_entiere",
  "temps": "1er_janvier_N+1"
}
```

- `population` : `liberaux_cabinet`, `liberaux_tous_lieux`, `salaries_etablissements_sante`, `salaries_tous_secteurs`, `entreprises_sous_classe`, `patients`… ;
- `activite` : `csbm`, `csbm_et_hors_csbm`, `toutes_activites` ;
- `etablissements` : liste parmi `ex_dg`, `ex_oqn`, `lucratif`, `armees`, `usld` ;
- `territoire` : `france_entiere`, `france_hors_mayotte`, `metropole` ;
- `temps` : `annee_soins`, `annee_traitement`, `1er_janvier_N`, `1er_janvier_N+1`, `31_decembre_N`, `moyenne_N`, `derniere_publiee`.

Où la déclarer : sur le montant de chaque bloc (`consommation.json` : offreurs, membres de `detail_offreurs` ; `organismes.json` : chaque organisme ; `agregats.json` : postes ONDAM) ; sur chaque enregistrement affiché dans un onglet (`perspective.json` : `effectifs`, `honoraires_liberaux`, `effectifs_liberaux` ; `professions.json` : `reperes`, `reperes_offreurs` ; `secteurs.json` ; `revalorisations.json`) ; l'encart de champ devient une donnée, `ecart_champ`, à côté de la déclaration, avec la liste des dimensions qu'il couvre.

**Calcul.** Une fonction pure, par exemple `ecartDeChamp(champMontant, champElement)` dans un module `src/champs.js`, rend la liste des dimensions qui diffèrent. Les fonctions qui produisent le contenu des onglets (`effectifsOffreur`, `ratios`, `honorairesParProfessionnel`, `ficheMetier`, `secteursDuNoeud`, `mentionSerie`) reçoivent le champ du montant de la fiche où elles s'affichent (bloc de la CSBM, organisme, vue ONDAM), ce qui règle le cas des fiches d'organisme.

**Tests.**

1. Données (`node --test`, sans navigateur) : pour chaque périmètre, chaque bloc et chaque élément d'onglet produit par ces fonctions, si `ecartDeChamp` n'est pas vide, l'élément porte un `ecart_champ` qui couvre chacune des dimensions ; s'il est vide, l'élément n'en porte pas. Les encarts ne contiennent ni montant ni pourcentage (`/\d[\d\s ]*(,\d+)?\s*(%|€|M€|Md€)/` interdit).
2. Rendu : `contenusOnglets` place l'encart dans un élément `[data-ecart-champ="population temps…"]` ; un test sur un échantillon de fiches (médecins libéraux, anesthésie, infirmiers, pharmacies, AP-HP en bloc et en organisme, indemnités journalières en ONDAM, infirmiers en vue Professions) vérifie la présence ou l'absence de cet attribut et ses dimensions.
3. Non-régression du relevé : le script de relevé utilisé pour cet audit (ouverture de chaque fiche de chaque périmètre, texte de chaque onglet) peut devenir un test lent, qui échoue si un onglet affiche un effectif sans `data-ecart-champ` alors que la déclaration le demande.

## 4. Méthode de l'audit

- Relevé : chaque bloc connu (`identifiantsConnus`, `src/etat.js`) et chaque organisme ouverts par l'adresse `?perimetre=…&entite=…` (vue Professions : `&isoler=1` pour les sous-blocs), dans Chromium, sur le serveur local du dépôt (`outils/serveur.mjs`) ; texte de chaque panneau d'onglet relevé. Fiches non ouvertes : blocs absents de la vue par défaut d'un périmètre (offreurs détaillés en ONDAM, nœuds d'écart non affichés, quelques restes et composantes) et `met_ph_biologistes_liberaux`.
- Année : 2025 (2024 pour la vue Pathologies). Les verdicts portent sur le champ, non sur l'année ; une année décalée est relevée quand elle n'est pas dite.
- Sources de champ : extraits conservés dans `sources/` (DREES, panorama 2025, annexe 2, p. 195 ; édition 2026, fiche 09, tableaux 2 et 3 ; fichiers RPPS et base Tous salariés de la démographie des professionnels de santé ; SAE ; Ésane) et textes du dépôt qui citent les fiches 15, 16 et 18 de l'édition 2026 (`data/textes.json`). Les définitions des comptes de la santé n'ont pas été reprises de mémoire.
- Limite : la classification d'une case porte sur l'écart de champ le plus important ; une case « S » peut contenir un écart secondaire signalé ailleurs.
