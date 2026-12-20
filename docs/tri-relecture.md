# Tri des passages à valider

Tri des 163 passages de `docs/relecture-a-valider.md` (version 0.80.0), pour que l’auteur ne relise que les passages douteux. Chaque passage figure dans une seule liste. Critères de doute : affirmation factuelle sur le champ des comptes de la santé, de l’ONDAM ou d’une source (vérifiée dans les données et les extraits du dépôt) ; organisme ou dispositif sensible ; terme qui contredit le lexique ou un autre texte ; montant, pourcentage ou année écrit en dur ; ton jugeant ou engageant ; typographie.

Effectifs : A, 34 passages sans doute ; B, 10 groupes couvrant 88 passages ; C, 16 points de doute couvrant 41 passages.

Aucune marque n’est retirée : la validation reste à faire dans `docs/relecture-a-valider.md` (cases et corrections), puis `node outils/appliquer-relecture.mjs`.

## A. Sans doute : à valider en bloc

- n° 1 — Cartes des fenêtres « i » : textes du fichier
- n° 11 — Périmètre CSBM : sous-titre
- n° 12 — Périmètre ONDAM : sous-titre
- n° 13 — Périmètre DCSi : sous-titre
- n° 14 — Périmètre Pathologies : sous-titre
- n° 28 — Fiches, onglet « Effectifs » : etablissements_france
- n° 29 — Fiches, onglet « Effectifs » : clinique
- n° 39 — Fiches, onglet « Effectifs » : encarts.specialite_tous_modes
- n° 40 — Fiches, onglet « Effectifs » : encarts.imagerie
- n° 44 — Fiches, onglet « Effectifs » : encarts.paramed
- n° 45 — Fiches, onglet « Effectifs » : encarts.infirmiers
- n° 46 — Fiches, onglet « Effectifs » : encarts.ipa
- n° 55 — Fiches, onglet « Effectifs » : encarts.usld
- n° 70 — Fiches, onglet « Effectifs » : notes_champ
- n° 71 — Fiches, repères : textes du fichier
- n° 86 — Fiches, onglet « Évolution » : structure du financement
- n° 134 — Démo générale, étape 1 : Vue d’ensemble
- n° 135 — Démo générale, étape 4 : Zoomer sur un bloc
- n° 137 — Démo générale, étape 8 : Partager, vérifier, aller plus loin
- n° 138 — Les dépenses hospitalières, étape 1 : L’hôpital dans la CSBM
- n° 140 — Les fonctionnalités, étape 2 : Zoomer et remonter
- n° 143 — Geste : Survol ou Tab
- n° 144 — Geste : Titre d’une colonne marqué d’un chevron
- n° 146 — Guide d’utilisation : paragraphe n° 1 à valider
- n° 148 — Guide d’utilisation : paragraphe n° 3 à valider
- n° 150 — Guide d’utilisation : paragraphe n° 5 à valider
- n° 151 — Guide d’utilisation : paragraphe n° 6 à valider
- n° 152 — Guide d’utilisation : paragraphe n° 7 à valider
- n° 153 — Guide d’utilisation : paragraphe n° 8 à valider
- n° 154 — Guide d’utilisation : paragraphe n° 9 à valider
- n° 155 — Guide d’utilisation : paragraphe n° 10 à valider
- n° 157 — Guide d’utilisation : paragraphe n° 12 à valider
- n° 160 — Guide d’utilisation : paragraphe n° 15 à valider
- n° 161 — Guide d’utilisation : paragraphe n° 16 à valider

## B. Textes identiques ou de même modèle : une validation par groupe

### B1. Libellés des blocs privés, fixés par le lexique (décision D4)

Texte type : « Privé non lucratif aux tarifs publics (surtout ESPIC, dont CLCC) » / « Non lucratif, tarifs publics » ; « Cliniques et autres privés aux tarifs privés » / « Cliniques, tarifs privés ».

Passages : n° 21, n° 22, n° 23, n° 24.

### B2. Effectifs qui comprennent les unités de soins de longue durée

Texte type : « les effectifs (ou ETP) comprennent les unités (le personnel) de soins de longue durée, hors de l’assiette du bloc » ; variantes : personnel médical, établissements non lucratifs.

Passages : n° 32, n° 60, n° 61, n° 63, n° 64.

### B3. Ésane couvre toute l’activité des entreprises

Texte type : « les entreprises et leurs salariés couvrent toute l’activité de la sous-classe, au-delà de la CSBM » ; variantes : taxis, grossistes, prothèses auditives.

Passages : n° 51, n° 52, n° 53, n° 54, n° 62.

### B4. Activité en clinique comprise dans l’effectif ou les honoraires, non dans le montant

Texte type : « l’effectif (les honoraires) comprend l’activité en clinique, que le montant du bloc ne retient pas » ; variantes : examens de prévention, professions du répertoire, dépassements.

Passages : n° 34, n° 42, n° 47, n° 48, n° 68, n° 78.

### B5. Effectifs comptés pour toute leur activité, y compris hors CSBM

Texte type : « l’effectif compte … pour toute leur activité, y compris hors CSBM ; le montant ne retient que … » ; variantes : internes, salariés hors hôpital, kinésithérapeutes salariés, officines, biologistes.

Passages : n° 49, n° 50, n° 56, n° 57, n° 58, n° 66, n° 67, n° 69.

### B6. Libellés des métiers de la vue Professionnels

Texte type : nom du métier et, le cas échéant, son nom court (« Médecins », « Infirmiers libéraux », « Salariés non répartis »…).

Passages : n° 87, n° 88, n° 89, n° 90, n° 91, n° 92, n° 93, n° 94, n° 95, n° 96, n° 97, n° 98, n° 99, n° 100, n° 101, n° 102, n° 103, n° 104, n° 105, n° 106, n° 107, n° 108, n° 109, n° 110, n° 111, n° 112, n° 113, n° 114, n° 115, n° 116, n° 117, n° 118, n° 119, n° 120, n° 121, n° 122, n° 123, n° 124, n° 125, n° 126, n° 127, n° 128, n° 129, n° 130, n° 131, n° 132.

### B7. Pathologies : champ différent de la CSBM et de l’ONDAM (démo et thématiques)

Texte type : « La cartographie de l’Assurance Maladie répartit {patho_total} de dépenses remboursées en {annee_patho} … elle ne se raccorde ni à la CSBM ni à l’ONDAM » ; variantes : financeurs, prestations en espèces, cancers.

Passages : n° 136, n° 139, n° 142.

### B8. Familles d’offreurs (version 0.80.0)

Texte type : « Famille des … : … Son montant est la somme exacte de ces blocs. » ; variantes : note de la nomenclature, transports en ville comme dans l’ONDAM, sous-objectif « Soins de ville ».

Passages : n° 25, n° 26, n° 79, n° 80, n° 81.

### B9. Repères hors champ : ne s’ajoutent pas au montant du bloc

Texte type : « repère (hors champ) : … ; ces résultats ne se rapportent pas au montant du bloc (ne s’ajoutent pas au diagramme) » ; variantes : prescriptions, branche maladie, comptes des hôpitaux et des cliniques.

Passages : n° 72, n° 73, n° 76, n° 77.

### B10. Notes « Ce texte est provisoire » des pages nouvelles

Texte type : note en tête des pages Cartographie des données et Plan du site ; la valider la retire.

Passages : n° 145, n° 163.

## C. À faire valider par l’auteur (doute), par importance

### C1. Revenus libéraux : « avant » ou « après » cotisations personnelles

**Nature du doute.** Contradiction avec un autre texte et exactitude du champ. La fiche de la destination « Revenus libéraux » (data/textes.json, fiches.familles.revenus) dit « après charges professionnelles et cotisations sociales personnelles », et le diagramme range ces cotisations dans « Prélèvements obligatoires » (destination « Cotisations des libéraux »). Les textes ci-dessous disent « avant cotisations personnelles ».

- n° 17, `data/textes.json` › `bandeau.tuiles.professions.definition` :

  > Rémunération des professionnels de la consommation de soins et de biens médicaux (CSBM) : salaires bruts versés aux salariés des offreurs, et revenus que les libéraux tirent de leurs honoraires après charges professionnelles, avant cotisations personnelles, regroupés par métier, quels que soient le statut, le lieu et le mode d’exercice. Ce sont les destinations « Salaires » et « Revenus libéraux » du diagramme.

- n° 17, `data/textes.json` › `bandeau.tuiles.professions.ne_comprend_pas.0` :

  > les cotisations patronales et personnelles, comptées dans « Prélèvements obligatoires »

- n° 133, `data/textes.json` › `professions.exercice.liberal` :

  > Revenus libéraux au titre de la CSBM : recettes moins charges, avant cotisations personnelles, comptées en prélèvements obligatoires.

- n° 15, `data/nomenclature.json` › `perimetres.4.sous_titre` :

  > Salaires et honoraires libéraux nets de charges, tous lieux et modes d’exercice.

- n° 16, `data/nomenclature.json` › `perimetres.4.sous_titre` :

  > Salaires et honoraires libéraux nets de charges, tous lieux et modes d’exercice.

**Proposition.**

- #17 definition : « … et revenus que les libéraux tirent de leurs honoraires après charges professionnelles et cotisations sociales personnelles, regroupés par métier, … »
- #133 exercice.liberal : « Revenus libéraux au titre de la CSBM : recettes moins charges professionnelles et cotisations sociales personnelles, ces dernières comptées en prélèvements obligatoires. »
- #17 ne_comprend_pas.0 : inchangé (cohérent une fois la définition corrigée).
- #15 et #16 sous_titre : « Salaires et revenus libéraux nets de charges et de cotisations, tous lieux et modes d’exercice. »

### C2. « Part estimée des hôpitaux des armées » : dite pour les CHU et le privé non lucratif, pas pour les hôpitaux publics

**Nature du doute.** Contradiction entre textes, champ vérifié : le poste p11000 de la DREES (secteur public hospitalier, dont les hôpitaux du service de santé des armées) est réparti à poids fixes (ATIH, comptes financiers 2022) entre CHU et CHR, centres hospitaliers et privé non lucratif aux tarifs publics (data/consommation.json, offreurs chu_chr, ch, espic : champ « drees »). Les trois blocs, donc aussi les hôpitaux publics, reçoivent une part du financement de l’État lié aux armées. #31 et #33 le disent ; #30 (hôpitaux publics), non. Pour le privé non lucratif, c’est un effet de la répartition, qu’il vaut mieux dire comme tel.

- n° 31, `data/effectifs.json` › `encarts.hopitaux_chu.textes.defaut` :

  > les effectifs comprennent les unités de soins de longue durée, dont les soins sont comptés hors de la CSBM ; le montant comprend en outre une part estimée des hôpitaux des armées, que ces effectifs ne comptent pas.

- n° 33, `data/effectifs.json` › `encarts.non_lucratifs.textes.defaut` :

  > les effectifs comprennent les unités de soins de longue durée, comptées hors de la CSBM ; le montant comprend en outre une part estimée des hôpitaux des armées, que ces effectifs ne comptent pas.

- n° 30, `data/effectifs.json` › `encarts.hopitaux_publics.textes.defaut` :

  > les effectifs comprennent les unités de soins de longue durée, dont les soins sont comptés hors de la CSBM.

**Proposition.**

- #30 defaut : « les effectifs comprennent les unités de soins de longue durée, dont les soins sont comptés hors de la CSBM ; le montant comprend en outre une part estimée des hôpitaux des armées, que ces effectifs ne comptent pas. » (même ajout pour les variantes dcsi et professions).
- #33 defaut : « … ; le montant, réparti au prorata à partir du secteur public hospitalier de la DREES, comprend en outre une part estimée des hôpitaux des armées, que ces effectifs ne comptent pas. »
- Source à corriger : outils/importer-effectifs.mjs (encarts hopitaux_publics et non_lucratifs).

### C3. « Comptés avec les cliniques privées » : vocabulaire non aligné sur le lexique

**Nature du doute.** Terme qui contredit le lexique (« Cliniques privées » est un ancien nom ; le bloc s’appelle « Cliniques et autres privés aux tarifs privés »). Les textes « professions » de #37 et #38 disent déjà « rattachés au bloc des cliniques ».

- n° 37, `data/effectifs.json` › `encarts.medecins_cliniques.textes.defaut` :

  > l’effectif compte tous les libéraux, y compris pour leur activité en clinique, dont les honoraires sont comptés avec les cliniques privées.

- n° 38, `data/effectifs.json` › `encarts.medecins_cliniques_detail.textes.defaut` :

  > l’effectif compte tous les libéraux, y compris pour leur activité en clinique, dont les honoraires sont comptés avec les cliniques privées (voir l’onglet Détail).

- n° 41, `data/effectifs.json` › `encarts.kines.textes.defaut` :

  > l’effectif comprend l’activité en clinique, comptée avec les cliniques privées, et la kinésithérapie à domicile classée hors CSBM.

- n° 41, `data/effectifs.json` › `encarts.kines.textes.dcsi` :

  > l’effectif comprend l’activité en clinique, comptée avec les cliniques privées, et la kinésithérapie à domicile classée en soins de longue durée.

- n° 43, `data/effectifs.json` › `encarts.paramed_clinique.textes.defaut` :

  > l’effectif comprend l’activité en clinique, comptée avec les cliniques privées.

- n° 65, `data/effectifs.json` › `encarts.clinique_detail.textes.defaut` :

  > rémunérations perçues en clinique par les praticiens de la catégorie de la DREES qui comprend ce bloc, comptées avec les cliniques privées et non dans ce montant.

**Proposition.**

- Remplacer « comptés (ou comptée) avec les cliniques privées » par « rattachés (ou rattachée) au bloc des cliniques et autres privés aux tarifs privés ».
- Exemple, #37 defaut : « l’effectif compte tous les libéraux, y compris pour leur activité en clinique, dont les honoraires sont rattachés au bloc des cliniques et autres privés aux tarifs privés. »
- Source à corriger : outils/importer-effectifs.mjs (qui écrit data/effectifs.json).

### C4. Noms courts des catégories d’établissements de la carte

**Nature du doute.** Vocabulaire non aligné sur le lexique : noms courts différents de ceux des blocs (« Non lucratif, tarifs publics », « Cliniques, tarifs privés »).

- n° 2, `data/carte.json` › `etablissements.categories.4.court` :

  > Privé non lucratif aux tarifs publics

- n° 2, `data/carte.json` › `etablissements.categories.7.court` :

  > Privés aux tarifs privés

**Proposition.**

- categories.4.court : « Non lucratif, tarifs publics ».
- categories.7.court : « Cliniques, tarifs privés ».
- Source : outils/importer-carte.mjs.

### C5. Non lucratifs aux tarifs privés : la liste des activités varie d’un texte à l’autre

**Nature du doute.** Contradiction entre textes : « surtout dialyse et hospitalisation à domicile » (#82, #84), « dialyse, hospitalisation à domicile et soins médicaux et de réadaptation » (#83, #85), « dialyse, hospitalisation à domicile, soins de réadaptation » (#20).

- n° 82, `data/textes.json` › `fiches.noeuds.agg_espic.texte` :

  > Établissements de santé privés à but non lucratif financés comme le secteur public : dotation globale puis tarification à l’activité de l’échelle publique (secteur dit « ex-DG », pour ex-dotation globale). Ce sont surtout des ESPIC (établissements de santé privés d’intérêt collectif), dont les centres de lutte contre le cancer. Le découpage est celui des comptes de la santé et de l’ONDAM, par mode de financement, et non par statut juridique : les non lucratifs financés comme les cliniques (secteur « ex-OQN », surtout dialyse et hospitalisation à domicile), même ESPIC, sont comptés avec les cliniques.

- n° 83, `data/textes.json` › `fiches.noeuds.agg_es_priv.texte` :

  > Établissements privés financés sur l’échelle tarifaire du privé (secteur dit « ex-OQN », pour ex-objectif quantifié national) : cliniques à but lucratif, et établissements privés à but non lucratif sur cette grille, surtout de dialyse, d’hospitalisation à domicile et de soins médicaux et de réadaptation, dont des ESPIC. Le découpage est celui des comptes de la santé et de l’ONDAM, par mode de financement. Le montant comprend les honoraires des médecins libéraux qui y exercent, facturés en sus. La part des non lucratifs, publiée par la DREES, figure dans l’onglet Détail.

- n° 20, `data/textes.json` › `bandeau.tuiles.etablissements.carte.categories` :

  > Les catégories sont celles des blocs du diagramme, par secteur de financement des comptes de la santé : établissements publics ; privés non lucratifs aux tarifs publics (dotation, ex-DG), surtout des ESPIC, dont les centres de lutte contre le cancer ; cliniques et autres privés aux tarifs privés (ex-OQN), y compris les non lucratifs qui en relèvent (dialyse, hospitalisation à domicile, soins de réadaptation) et les rares lucratifs sous dotation. Le filtre « Statut juridique » découpe ces catégories en public, privé non lucratif et privé lucratif.

**Proposition.**

- Une seule liste partout : « surtout de dialyse, d’hospitalisation à domicile et de soins médicaux et de réadaptation ».
- #82 et #84 : « … les non lucratifs financés comme les cliniques (secteur « ex-OQN », surtout de dialyse, d’hospitalisation à domicile et de soins médicaux et de réadaptation), même ESPIC, sont comptés avec le bloc des cliniques et autres privés aux tarifs privés. »
- #20 categories : « … y compris les non lucratifs qui en relèvent (dialyse, hospitalisation à domicile, soins médicaux et de réadaptation) … »

### C6. « Les rares lucratifs sous dotation » rangés avec les cliniques

**Nature du doute.** Exactitude d’un champ : le découpage suit le mode de financement ; un établissement lucratif sous dotation (ex-DG) relèverait du bloc aux tarifs publics, pas de celui des cliniques. À confirmer dans la table de correspondance de la SAE (outils/importer-carte.mjs, catégories).

- n° 20, `data/textes.json` › `bandeau.tuiles.etablissements.carte.categories` :

  > Les catégories sont celles des blocs du diagramme, par secteur de financement des comptes de la santé : établissements publics ; privés non lucratifs aux tarifs publics (dotation, ex-DG), surtout des ESPIC, dont les centres de lutte contre le cancer ; cliniques et autres privés aux tarifs privés (ex-OQN), y compris les non lucratifs qui en relèvent (dialyse, hospitalisation à domicile, soins de réadaptation) et les rares lucratifs sous dotation. Le filtre « Statut juridique » découpe ces catégories en public, privé non lucratif et privé lucratif.

**Proposition.**

- Si la SAE les classe bien avec les cliniques (catégorie juridique, et non financement) : « … et les rares établissements lucratifs financés par dotation, que la SAE ne distingue pas ».
- Sinon : retirer « et les rares lucratifs sous dotation ».

### C7. RPPS 2024 « extrait au 30 septembre » : fait non retrouvé dans les extraits du dépôt

**Nature du doute.** Exactitude d’un fait sur une source : la phrase (outils/importer-carte.mjs, RUPTURE_2024) ne figure dans aucun extrait de sources/drees-professions.

- n° 3, `data/carte.json` › `professions.0.ruptures.0.texte` :

  > En 2024, le RPPS a été extrait au 30 septembre ; la DREES a reconstitué l’activité au 1er janvier.

**Proposition.**

- Retrouver la note de la DREES et conserver l’extrait dans sources/drees-professions (LISEZMOI), puis valider tel quel.
- À défaut : « En 2024, la date d’extraction du RPPS a changé ; la DREES a reconstitué l’activité au 1er janvier. »
- Passages concernés : #3 à #9 (même phrase ; #9 a deux ruptures de plus, sans doute).

### C8. Démo : « un effort plus lourd pour les ménages modestes »

**Nature du doute.** Affirmation factuelle ambiguë : le taux d’effort total (data/contexte.json, deciles.effort_total) croît avec les dixièmes de taux d’effort, et n’est pas classé par revenu ; c’est le reste à charge après complémentaire rapporté au revenu (deciles.rac_amc_revenu) qui pèse plus sur les ménages modestes.

- n° 141, `data/parcours.json` › `parcours.6.etapes.6.texte` :

  > Chaque indicateur a sa fenêtre, rangée en rubriques : la CSBM pèse {csbm_pib} du PIB ; le reste à charge, après remboursements, atteint en moyenne {rac_apres_amc} par personne selon la DREES ({annee_deciles}), avec un effort plus lourd pour les ménages modestes ; les importations de produits de santé sont estimées à {imports}.

**Proposition.**

- « … le reste à charge, après remboursements, atteint en moyenne {rac_apres_amc} par personne selon la DREES ({annee_deciles}) et pèse davantage, rapporté au revenu, pour les ménages les plus modestes ; … »

### C9. Guide, Pathologies : « soins de suite et de réadaptation » et « dix-huit postes »

**Nature du doute.** Vocabulaire et chiffre écrit en dur : ailleurs, « soins médicaux et de réadaptation » (nom en vigueur depuis 2023) ; le nombre de postes est écrit en lettres, alors qu’il dépend de data/pathologies.json.

- n° 156, `guide.html` (élément `data-a-valider`) :

  > <strong>Pathologies.</strong> La case « Pathologies » ouvre la vue des dépenses remboursées par pathologie (cartographie de l’Assurance Maladie) : groupes de pathologies, puis soins de ville, hospitalisations et prestations en espèces, puis dix-huit postes. La ligne du périmètre reste affichée ; la rubrique « Définition » de sa fenêtre dit ce que la vue couvre, l’année montrée et le rapprochement avec l’ONDAM et la CSBM. Zoomer sur un groupe montre ses sous-groupes (par exemple les cancers, puis le cancer du sein actif ou sous surveillance) ; sur un grand poste ou un poste, les groupes qui y contribuent. La fiche d’un groupe donne ses patients et la dépense affectée par patient (dépense affectée au groupe, et non dépense totale de ses patients) ; celle d’un poste, son mode d’affectation et, pour la psychiatrie et les soins de suite et de réadaptation, la mise en garde sur leurs montants estimés. Par défaut, chaque flux y prend la couleur de son grand poste (soins de ville, hospitalisations, prestations en espèces) ; le réglage « Couleurs » propose aussi l’amont et l’aval. Les filtres, le détail et les colonnes optionnelles n’ont pas d’objet dans cette vue ; la comparaison d’années, le tableau des flux et les exports la suivent. L’année y est une année publiée par la cartographie : en passant à cette vue, l’année devient la dernière publiée si celle choisie ne l’est pas encore, et les années non publiées sont grisées ; en revenant à la CSBM, à l’ONDAM ou à la DCSi, l’année choisie avant revient. En comparaison, ses flux, publiés par la cartographie, sont colorés selon leur croissance.

**Proposition.**

- « … pour la psychiatrie et les soins médicaux et de réadaptation (soins de suite et de réadaptation dans la cartographie), la mise en garde sur leurs montants estimés. »
- Garder « dix-huit postes » si l’auteur accepte un nombre fixe ; sinon « puis les postes détaillés ».

### C10. Fenêtre « i » Établissements : nombres écrits en lettres, « bloc » pour une famille

**Nature du doute.** Typographie et vocabulaire : « au trente et un décembre », « base de l’année deux mille vingt-trois » (ailleurs : « 31 décembre », « 2023 ») ; « Établissements de santé » est une famille d’offreurs, plus un bloc, depuis la version 0.80.0.

- n° 19, `data/textes.json` › `bandeau.tuiles.etablissements.definition` :

  > Établissements de santé de France entière, au sens de la statistique annuelle des établissements de santé (SAE) de la DREES : chaque site géographique compte pour un. La case donne leur nombre et leurs lits et places au trente et un décembre de l’année : lits d’hospitalisation complète et places d’hospitalisation partielle en médecine, chirurgie et obstétrique, en soins médicaux et de réadaptation et en psychiatrie, lits de soins de longue durée. Les catégories suivent les trois blocs hospitaliers du diagramme : hôpitaux publics (CHU et CHR, centres hospitaliers) ; privé non lucratif aux tarifs publics, surtout des ESPIC, dont les centres de lutte contre le cancer ; cliniques et autres privés aux tarifs privés. Leurs dépenses se lisent dans le diagramme, en zoomant sur « Établissements de santé ».

- n° 19, `data/textes.json` › `bandeau.tuiles.etablissements.usages` :

  > Situer les établissements sur le territoire ; comparer leurs capacités et leur activité par catégorie ; rapprocher ces volumes des montants du bloc « Établissements de santé » du diagramme.

- n° 19, `data/textes.json` › `bandeau.tuiles.etablissements.ne_comprend_pas.0` :

  > les capacités d’hospitalisation à domicile, publiées par la SAE seulement depuis la base de l’année deux mille vingt-trois

- n° 20, `data/textes.json` › `bandeau.tuiles.etablissements.carte.capacites` :

  > Lits et places au trente et un décembre, par activité : médecine, chirurgie et obstétrique, lits d’hospitalisation complète et places d’hospitalisation partielle ; soins médicaux et de réadaptation, lits et places de l’ensemble de l’établissement ; psychiatrie, toutes disciplines, lits d’hospitalisation à temps plein et places d’hospitalisation de jour et de nuit ; soins de longue durée, lits. L’hospitalisation à domicile n’est pas comptée : sa table n’est publiée qu’à partir de la base de l’année deux mille vingt-trois. La table des soins de suite et de réadaptation a pris le nom de soins médicaux et de réadaptation dans la dernière base, sans changement des variables reprises (tables et variables : page Sources et méthodes et dossier des sources).

**Proposition.**

- « au 31 décembre de l’année » ; « publiées par la SAE seulement depuis la base 2023 » ; « sa table n’est publiée qu’à partir de la base 2023 ».
- #19 usages : « … rapprocher ces volumes des montants de la famille « Établissements de santé » du diagramme. »

### C11. Guide : mentions « Version 0.80.0 » dans le texte

**Nature du doute.** Formulation datée : le guide décrit l’état du site ; l’historique des versions relève de la page « Versions ».

- n° 147, `guide.html` (élément `data-a-valider`) :

  > <strong>Version 0.80.0 : ce que fera le clic.</strong> Au survol d’un bloc, ou quand il a le focus, une petite étiquette dit ce que fera le clic : « Voir la fiche » sur un bloc non sélectionné, « Zoomer » sur le bloc sélectionné qui a une décomposition, « Revenir » sur le bloc déjà zoomé. Dans un zoom, une pastille « Zoom » précède le fil d’Ariane. Le fil d’Ariane prend la place de la consigne de lecture, dans une bande de hauteur fixe : sélectionner un bloc ne déplace pas le dessin, et le second clic, au même endroit, zoome. Au téléphone, la page défile pour que le bloc touché reste visible au-dessus de la fiche repliée. Les lecteurs d’écran entendent une annonce courte à chaque changement : bloc sélectionné et son montant, zoom, filtre, année, périmètre, comparaison (par exemple « Comparaison 2021 → 2025 : », suivi de la croissance du total et de la référence choisie).

- n° 149, `guide.html` (élément `data-a-valider`) :

  > <strong>Version 0.80.0 : colonne réservée et onglet « Essentiel ».</strong> Sans fiche ouverte, la colonne réservée rappelle le périmètre, l’année et le montant, puis le mode d’emploi : les gestes essentiels, tirés de la même liste que l’aide du diagramme (« ? »), et le lien « Tous les raccourcis », qui ouvre cette aide. Dans l’onglet « Essentiel », le texte de la fiche est replié sur deux lignes (« Lire la suite » le déplie) ; le financement du bloc est une barre unique, à 100 %, dont chaque segment a la couleur d’un financeur, sa part inscrite quand la place le permet, et une légende dessous (part et montant de chaque financeur). Pour un financeur, la section « Ce que finance ce bloc » donne, sous la même forme, sa répartition entre les offreurs du niveau affiché dans le diagramme (familles, ou blocs selon le niveau de détail de la colonne), avec un lien pour zoomer sur ses flux. Les sections de tous les onglets sont séparées par un même espace.

- n° 159, `guide.html` (élément `data-a-valider`) :

  > <strong>Trois crans pour les offreurs.</strong> Depuis la version 0.80.0, chaque vue (CSBM, DCSi, ONDAM, Professionnels) s’ouvre au niveau le plus élevé de chaque colonne, et changer de vue y revient. La colonne des offreurs part de trois familles : établissements de santé, soins de ville, biens médicaux ; en DCSi et en ONDAM, les postes hors CSBM (soins de longue durée, prévention, gouvernance ; indemnités journalières, médico-social, fonds d’intervention régional, autres prises en charge) restent des blocs propres. Le titre « Offreurs de soins » (« Postes de dépenses » en DCSi et en ONDAM) a trois crans : un clic affiche les dix blocs, un deuxième leur détail (types d’offreurs), un troisième revient aux familles ; le chevron reste « › » tant qu’un niveau plus fin existe et devient « ⌄ » au dernier cran. En ONDAM, les postes ne se décomposent pas : deux crans seulement, et les accolades des sous-objectifs se recalculent à chaque cran. L’adresse le retient : « detail=off » pour les dix blocs, « detail=off2 » pour leur détail. Un lien partagé avant la version 0.80.0 avec « detail=off » ouvre désormais les dix blocs, un niveau plus haut qu’alors. Les autres titres suivent la même règle : « Groupes de pathologies » affiche les sous-groupes en vue Pathologies, « Métiers (tous modes d’exercice) » sépare chaque métier par mode d’exercice en vue Professionnels ; un titre sans niveau plus fin (« Financeurs » en ONDAM, « Sous-objectifs ONDAM », « Grands postes », « Postes ») reste un simple titre, sans chevron.

- n° 162, `guide.html` (élément `data-a-valider`) :

  > <strong>Version 0.80.0.</strong> L’étiquette « À essayer » se place là où elle ne recouvre aucune autre commande : de l’autre côté de la commande désignée, décalée sur le côté, ou un peu plus loin, toujours reliée à elle par sa pointe ; elle se replace si la page change autour d’elle. Au téléphone, la carte de lecture occupe au plus le tiers de l’écran.

- n° 158, `guide.html` (élément `data-a-valider`) :

  > <strong>Établissements.</strong> La case « Établissements », dans « Autres indicateurs clés », donne le nombre d’établissements de santé et leurs lits et places de l’année (statistique annuelle des établissements de santé de la DREES, France entière ; à défaut, la dernière année publiée). Elle ouvre sa fenêtre sans changer le diagramme : « Définition », « Établissements et capacités », « Activité », « Méthode et sources ». Dans « Établissements et capacités », choisir une catégorie (celles des blocs du diagramme, par secteur de financement : publics, privé non lucratif aux tarifs publics, cliniques et autres privés aux tarifs privés), au besoin un statut juridique (public, privé non lucratif, privé lucratif), l’indicateur (nombre d’établissements, lits et places, ou lits et places pour mille habitants), l’activité pour les lits et places (médecine, chirurgie et obstétrique, soins médicaux et de réadaptation, psychiatrie, soins de longue durée) et une période ; la carte montre des cercles proportionnels (partagés entre les trois blocs quand toutes les catégories sont affichées) ou un dégradé ; cliquer un territoire affiche sa courbe et son tableau par catégorie. Les dépenses des établissements se lisent dans le diagramme, en zoomant sur la famille « Établissements de santé » ; sa fiche et celles des trois blocs hospitaliers renvoient à cette fenêtre (« Établissements, lits et activité »). La vue « Établissements » des versions 0.78.0 et 0.79.0, doublon de ce zoom, est supprimée : ses anciens liens ouvrent la vue CSBM avec cette fenêtre.

**Proposition.**

- Retirer les préfixes « Version 0.80.0 : » (#147, #149) et « Version 0.80.0. » (#162) ; dans #159, « Depuis la version 0.80.0, chaque vue… » devient « Chaque vue… ».
- Garder, si l’auteur y tient, la phrase sur les anciens liens (#158 : vue « Établissements » des versions 0.78.0 et 0.79.0 ; #159 : liens « detail=off ») : elle sert à qui arrive par un ancien lien ; remplacer « doublon de ce zoom » par « remplacée par ce zoom ».

### C12. Vue Professionnels : « C’est l’écart restant de la répartition. »

**Nature du doute.** Formulation obscure.

- n° 133, `data/textes.json` › `professions.roles.non_repartis` :

  > Salariés des centres de santé (dentaires, médicaux, infirmiers) : les sources publiques ne répartissent pas leurs salaires par profession. C’est l’écart restant de la répartition.

**Proposition.**

- « Salariés des centres de santé (dentaires, médicaux, infirmiers) : les sources publiques ne répartissent pas leurs salaires par profession ; ils forment le reste, non attribué à une profession. »

### C13. Repère « reste à charge par poste » : année écrite en dur

**Nature du doute.** Chiffre écrit en dur : « en 2023 » double l’année des données (data/reperes.json, rac_par_poste, annee 2023) et ne suivra pas une mise à jour.

- n° 74, `data/reperes.json` › `encarts.rac_par_poste.textes.defaut` :

  > repère : reste à charge moyen par personne en 2023, estimé par microsimulation sur les ménages ordinaires de métropole et la seule dépense individualisable présentée au remboursement ; il ne se rapporte pas au montant de l’année affichée.

**Proposition.**

- Lire l’année dans les données : « repère : reste à charge moyen par personne en {annee}, … » (si l’encart accepte la variable ; sinon valider tel quel et le signaler à la mise à jour).

### C14. Infirmiers ou infirmières : genre non harmonisé

**Nature du doute.** Vocabulaire : le site écrit « infirmiers » (métier, blocs), mais ces textes passent au féminin (« libérales actives », « une infirmière », « les salariées »).

- n° 10, `data/carte.json` › `professions.7.ruptures.0.texte` :

  > Deux sources, sans mode « ensemble » : libérales actives dans l’année (SNDS agrégé, situation de décembre, depuis 2012) et salariées (Base Tous salariés, hors Mayotte, depuis 2013), jusqu’en 2023. Une infirmière à la fois libérale et salariée compte dans les deux.

- n° 18, `data/textes.json` › `bandeau.tuiles.professions.carte.lecture` :

  > Effectif et densité : professionnels en activité, au premier janvier (RPPS) ou en fin d’année (infirmières), selon le lieu de leur activité la plus récente. L’effectif se lit en cercles de surface proportionnelle au nombre de professionnels ; la densité, pour cent mille habitants, en dégradé continu du plus clair au plus foncé : bleu pour l’exercice salarié, vert pour l’exercice libéral ou mixte, bleu-vert pour l’ensemble.

- n° 59, `data/effectifs.json` › `encarts.metier_infirmiers.textes.defaut` :

  > le bloc réunit les infirmiers libéraux et les salariés des établissements de santé ; chaque tableau n’en compte qu’une partie : les libéraux pour toute leur activité, y compris auprès des personnes dépendantes hors CSBM, et les salariées des hôpitaux publics et privés, en France hors Mayotte, unités de soins de longue durée comprises.

**Proposition.**

- #10 : « Deux sources, sans mode « ensemble » : libéraux actifs dans l’année (…) et salariés (…), jusqu’en 2023. Un infirmier à la fois libéral et salarié compte dans les deux. »
- #18 lecture : « … au premier janvier (RPPS) ou en fin d’année (infirmiers) … »
- #59 : « … et les salariés des hôpitaux publics … »

### C15. Groupes de cliniques nommés, avec leurs chiffres et leur périmètre

**Nature du doute.** Mention d’organismes sensibles : quatre groupes privés nommés (Ramsay Santé, Elsan, Vivalto Santé, Almaviva Santé), avec le détail de leur périmètre (« hors Canada, Guadeloupe, Lyon et Gap »).

- n° 27, `data/effectifs.json` › `groupes.ramsay_sante.titre` :

  > Ramsay Santé (France)

- n° 27, `data/effectifs.json` › `groupes.ramsay_sante.libelle_salaries` :

  > Collaborateurs (salariés)

- n° 27, `data/effectifs.json` › `groupes.ramsay_sante.champ` :

  > Effectifs publiés par le groupe pour la France, au 30 juin (fin de son exercice, rattaché à l’année de sa clôture), en personnes ; praticiens libéraux exerçant dans ses établissements de France métropolitaine, nombre arrondi, à la date du document.

- n° 27, `data/effectifs.json` › `groupes.elsan.titre` :

  > Elsan

- n° 27, `data/effectifs.json` › `groupes.elsan.champ` :

  > Chiffres clés publiés par le groupe pour l’année, arrondis (« près de », « plus de ») ; établissements : établissements de santé, puis, à partir de 2023, « établissements de santé et centres dédiés à la prise en charge des patients ».

- n° 27, `data/effectifs.json` › `groupes.vivalto_sante.titre` :

  > Vivalto Santé (France)

- n° 27, `data/effectifs.json` › `groupes.vivalto_sante.champ` :

  > Chiffres publiés par le groupe pour ses sites français : salariés en personnes (2023, nombre arrondi), puis en équivalent temps plein (2024) ; établissements : sites en France. Les praticiens ne sont publiés que pour le groupe européen.

- n° 27, `data/effectifs.json` › `groupes.almaviva_sante.titre` :

  > Almaviva Santé

- n° 27, `data/effectifs.json` › `groupes.almaviva_sante.champ` :

  > Chiffres publiés par le groupe : en 2023, groupe entier, Canada compris, nombres arrondis ; en 2024, périmètre de la déclaration de performance extra-financière (établissements acquis avant 2024, hors Canada, Guadeloupe, Lyon et Gap).

- n° 35, `data/effectifs.json` › `encarts.groupes_cliniques.textes.defaut` :

  > chiffres publiés par le groupe pour toutes ses activités ; le montant du bloc est une part estimée des soins hospitaliers privés.

- n° 36, `data/effectifs.json` › `encarts.groupe_almaviva.textes.defaut` :

  > chiffres publiés par le groupe pour toutes ses activités, Canada compris certaines années et non d’autres, alors que le montant du bloc rapporte au groupe entier une part estimée des soins hospitaliers privés.

**Proposition.**

- Confirmer que l’auteur accepte de nommer les groupes (chiffres publiés par eux-mêmes, sources citées).
- Alléger le champ d’Almaviva : « … en 2024, périmètre de sa déclaration de performance extra-financière, plus restreint que le groupe. »

### C16. Taxe de solidarité additionnelle « versée à l’assurance maladie »

**Nature du doute.** Dispositif sensible et vocabulaire : ailleurs, la taxe est dite « affectée à l’Assurance Maladie » ou à la branche maladie (data/organismes.json).

- n° 75, `data/reperes.json` › `encarts.tsa.textes.defaut` :

  > repère hors champ : taxe sur les cotisations des contrats de complémentaire santé, versée à l’assurance maladie ; ce n’est pas une dépense de soins et elle ne s’ajoute pas au montant.

**Proposition.**

- « repère hors champ : taxe sur les cotisations des contrats de complémentaire santé, affectée à la branche maladie ; ce n’est pas une dépense de soins et elle ne s’ajoute pas au montant. »

