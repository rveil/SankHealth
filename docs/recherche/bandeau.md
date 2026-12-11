# Bandeau enrichi : textes, sources et graphiques de contexte (lot 6, phase 1)

Note de cadrage, 11 décembre 2026. Documentation seulement : ni code, ni données du site modifiés. Maquette : `docs/recherche/bandeau-maquette.html` ; brief de la phase 2 : `docs/lots/lot-6-bandeau.md`.

Convention : **[source]** chiffre ou fait lu dans le document cité ; **[calcul]** obtenu à partir de sources ; **[hypothèse]** non vérifié. Les montants cités ici servent au contrôle et à la décision. Aucun n’est destiné à être écrit tel quel dans les textes du site : les fenêtres les lisent dans les données (gabarits `{…}`).

## 1. Ce qu’il faut retenir

1. **La DCSi est l’agrégat international.** La DREES la définit comme l’agrégat du *System of Health Accounts* (SHA, Eurostat, OCDE et OMS) ; la CSBM, elle, est une construction française (*Les dépenses de santé en 2025*, édition 2026, annexe 1, p. 210) **[source]**. Les comparaisons internationales de la DREES portent sur la DCSi elle-même (même édition, fiche 29, p. 184 à 188) **[source]**. Deux consignes de départ sont donc à revoir. La première, « ne pas comparer la DCSi elle-même », peut être levée à une condition : prendre une source où la France et les autres pays relèvent du même millésime. La seconde est la raison donnée à l’arbitrage du 8 décembre, « autre concept (DCS au sens du SHA) » (`docs/arbitrages.md`, points reportés) : elle est inexacte et doit être corrigée. Le vrai risque est ailleurs, dans les millésimes. Pour la France en 2024, on trouve 11,7 % du PIB à la DREES (édition 2026, après la refonte des soins de longue durée, annexe 3), 11,5 % dans *Health at a Glance 2025* et 11,3 % dans *Health at a Glance: Europe 2026* **[source, les deux derniers par extraits de recherche]**.
2. **L’ONDAM a presque le même montant que la fonction santé des dépenses publiques, mais pas le même champ.** En 2025, l’ONDAM réalisé est de 265,4 Md€ et la fonction « 07 Santé » de la COFOG de 267,6 Md€ (Insee, tableau 3.301) **[source]**. La COFOG classe les indemnités journalières et, vraisemblablement, le médico-social en protection sociale (10.1) **[source pour les IJ ; hypothèse pour le médico-social]**. Elle compte l’État et les collectivités, et mesure les hôpitaux à leur coût de production. Il ne faut donc pas découper la fonction santé en « ONDAM » et « reste ».
3. **Reste à charge par décile : une seule année publiée, un autre champ.** La source la plus récente est le panorama de la DREES *La complémentaire santé*, édition 2026, fiche 15 (Ines-Omar 2023). Elle ne couvre que les ménages ordinaires de métropole et les dépenses présentées au remboursement, ce qui représente environ la moitié du reste à charge des comptes de la santé **[calcul]**. Le reste à charge après assurance maladie obligatoire n’y est publié qu’en euros, pas en part du revenu. Les éditions antérieures ont d’autres dénominateurs : elles ne se raccordent pas en série.
4. **La pharmacie est excédentaire dans toute la série lue ; les dispositifs médicaux sont déficitaires.** Selon les douanes (*Le chiffre du commerce extérieur, analyse annuelle 2025*), les produits pharmaceutiques dégagent un solde de + 2,6 Md€ en 2025, contre + 2,4 en 2000 et + 4,1 en 2010 **[source]**. L’excédent descend à environ + 0,4 Md€ en 2023 **[calcul]**. Équipements et instruments médicaux affichent un solde d’environ − 5,4 Md€ en 2025 **[calcul]**. L’estimation des importations du site mesure autre chose (part importée de la consommation) : on ne rapproche pas les deux montants, on explique l’écart.
5. **Le schéma d’emboîtement peut être calculé entièrement à partir des données du site** (DREES et vue ONDAM), sans source nouvelle. L’annexe 1 de la DREES (tableau 1 et graphique 1) fournit le cadre et les libellés **[source]**.

## 2. Bandeau

### 2.1 Ligne de contexte sous la CSBM, l’ONDAM et la DCSi

Une quatrième ligne s’ajoute aux tuiles des trois agrégats : « {part_pib} du PIB · {par_habitant} €/hab. ». Les deux valeurs sont calculées avec `ratios()` de `src/perspective.js`, déjà utilisé par les fiches des agrégats. Il rapporte le montant au PIB en euros courants (Insee, comptes nationaux, tableau 1.101) et à la population au 1er janvier (Insee, bilan démographique 2025). Le statut est le moins bon des composantes, et les années provisoires sont signalées : le PIB de 2025 est provisoire, la population de 2024 et 2025 aussi.

Valeurs 2025 **[calcul, maquette]** :

| Agrégat | Part du PIB | Par habitant |
|---|---|---|
| CSBM | 8,6 % | 3 725 € |
| ONDAM | 8,9 % | 3 855 € |
| DCSi | 11,8 % | 5 130 € |

Contrôle : la DREES publie 11,8 % pour la DCSi en 2025 (fiche 29, graphique 3) **[source]**. Le montant par habitant du site et celui de la DREES (5 120 € en parité de pouvoir d’achat santé, même fiche) ne se comparent pas : ce sont deux unités différentes. Le reste à charge et les importations n’ont pas de ligne de contexte (décision du 11 décembre).

### 2.2 Bouton « i »

- Un bouton « i » par tuile, à droite du libellé, distinct du bouton de périmètre : on n’imbrique jamais deux boutons. Nom accessible : « À propos : CSBM », etc. Il ouvre la fenêtre par le même mécanisme que « Limites » (`Fenetre`, `S.panneau = 'info-csbm'` …). Le focus revient au bouton à la fermeture : `Fenetre` le gère déjà, à condition de poser un `data-info`.
- Le bouton ne change ni le périmètre ni l’année. La fenêtre suit l’année choisie.
- Une 6e tuile arrive avec l’interface des pathologies (lot 5, 4e périmètre) : bouton de périmètre, montant de la cartographie et bouton « i ». Les années de la cartographie s’arrêtent en 2024. Pour 2025, la tuile affiche « non publié » et reste désactivée.

### 2.3 Place

À 1440 px, sept cases tiennent avec la ligne de contexte (maquette, § 1). À 390 px, les tuiles passent sur deux colonnes et le bandeau gagne environ 15 px par rangée (maquette, § 2). Le point délicat se situe entre 1024 et 1100 px, avec six tuiles plus l’année : la ligne de contexte risque de passer sur deux lignes. Le brief prévoit d’y vérifier l’absence de troncature.

## 3. Textes proposés pour les fenêtres

Structure commune, dans `data/textes.json` (clé `bandeau`) :

- un intitulé de nature ;
- une définition ;
- les usages ;
- ce que l’indicateur comprend et ne comprend pas ;
- le graphique, avec son titre, sa note de lecture et sa source.

Le montant et la ligne de contexte reprennent ceux de la tuile. Aucun chiffre écrit à la main : les gabarits `{montant}`, `{annee}`, `{part_pib}`, `{par_habitant}` et `{rac_part}` sont remplis à l’affichage.

### 3.1 CSBM

- **Nature** : Agrégat · comptes de la santé (DREES).
- **Définition** : Valeur des soins et des biens médicaux consommés en France au cours de l’année pour traiter une perturbation de l’état de santé, quel que soit celui qui les paie : Sécurité sociale, État, organismes complémentaires ou ménages.
- **Usages** : suivre la dépense de soins et sa croissance, en valeur et en volume ; analyser qui la finance (part de la Sécurité sociale, des complémentaires, reste à charge des ménages) ; comparer les grands postes de soins entre eux (hôpital, ville, médicaments, autres biens médicaux).
- **Comprend** :
  - soins hospitaliers, publics et privés ;
  - soins de ville (médecins, sages-femmes, auxiliaires médicaux, dentistes, laboratoires, cures thermales) ;
  - transports de malades ;
  - médicaments et autres biens médicaux (optique, prothèses, dispositifs) ;
  - y compris les dépenses non remboursables par la Sécurité sociale.
- **Ne comprend pas** :
  - soins de longue durée aux personnes âgées et handicapées ;
  - prévention institutionnelle ;
  - gouvernance du système de santé ;
  - indemnités journalières, rentes et pensions ;
  - investissement.
- **Mise en garde** (sous le graphique) : « La CSBM n’est pas la consommation des ménages : la plus grande part est payée par la Sécurité sociale ; seul le reste à charge, {rac_part} en {annee}, est payé directement par les ménages. »
- Sources du texte : DREES, édition 2026, annexe 1, tableau 1 et p. 210 et 213 (champ hors CSBM, dépenses non remboursables comprises).

### 3.2 ONDAM

- **Nature** : Objectif voté en loi de financement · montant réalisé (Commission des comptes de la sécurité sociale).
- **Définition** : Objectif de dépenses des régimes obligatoires de base que le Parlement vote chaque année dans la loi de financement de la sécurité sociale ; le site affiche le montant réalisé, constaté par la Commission des comptes de la sécurité sociale, et non l’objectif voté.
- **Usages** : piloter et réguler la dépense d’assurance maladie (sous-objectifs, mises en réserve, comité d’alerte) ; comparer le réalisé à l’objectif voté ; suivre la dépense du point de vue de la Sécurité sociale (branches maladie, autonomie et accidents du travail).
- **Comprend** :
  - remboursements de soins de ville ;
  - indemnités journalières maladie et accidents du travail ;
  - financement des établissements de santé ;
  - établissements et services médico-sociaux ;
  - fonds d’intervention régional ;
  - autres prises en charge.
- **Ne comprend pas** :
  - ce que paient les organismes complémentaires et les ménages ;
  - les dépenses de l’État et des collectivités ;
  - les dépenses non remboursables ;
  - rentes et pensions d’invalidité ;
  - indemnités journalières maternité et paternité ;
  - prévention institutionnelle, gouvernance.
- **Sources du texte** :
  - DREES, édition 2026, annexe 1, p. 210, note 4 (trois branches, partie de l’AT-MP) et tableau 1 ;
  - CCSS, mai 2026, p. 103 (IJ maternité hors ONDAM, déjà citée par le site).
- **Mention du graphique** : « Montants de champs différents : l’ONDAM chevauche la santé et la protection sociale de la classification des dépenses publiques. »

### 3.3 DCSi

- **Nature** : Agrégat · comptes de la santé (DREES), norme internationale (SHA).
- **Définition** : Dépense courante de santé au sens du système international des comptes de la santé (Eurostat, OCDE, OMS) : la CSBM, plus les soins de longue durée, la prévention institutionnelle et la gouvernance du système de santé.
- **Usages** : mesurer l’effort national de santé au sens le plus large ; seul agrégat des comptes français comparable d’un pays à l’autre ; suivre la part de la santé dans le PIB.
- **Comprend** :
  - la CSBM ;
  - les soins de longue durée aux personnes âgées et handicapées, en établissement et à domicile ;
  - la prévention institutionnelle ;
  - la gouvernance (gestion de l’assurance maladie, administration).
- **Ne comprend pas** :
  - indemnités journalières, rentes et pensions ;
  - allocations aux personnes handicapées ;
  - investissement.
- **Mise en garde** (sous le graphique) : « Comparaison établie par la DREES à partir des données de l’OCDE, d’Eurostat et de l’OMS ; les montants des autres pays sont provisoires pour la dernière année, et parfois estimés par l’OCDE. Des écarts de quelques dixièmes de point existent entre éditions et entre organismes. »
- Sources du texte : DREES, édition 2026, annexe 1, p. 210 et tableau 1 ; fiche 29.

### 3.4 Reste à charge

- **Nature** : Part de la CSBM · comptes de la santé (DREES).
- **Définition** : Part de la CSBM que les ménages paient directement, une fois déduits les remboursements de la Sécurité sociale, de l’État et des organismes complémentaires.
- **Usages** : mesurer l’accessibilité financière des soins ; suivre l’effet des réformes de prise en charge ; comparer le partage du financement entre la Sécurité sociale, les complémentaires et les ménages.
- **Comprend** :
  - tickets modérateurs, forfaits et franchises non couverts ;
  - dépassements non couverts ;
  - dépenses non remboursables comprises dans la CSBM.
- **Ne comprend pas** :
  - cotisations et primes des complémentaires ;
  - prélèvements qui financent la Sécurité sociale ;
  - soins de longue durée et hébergement en établissement (hors CSBM).
- **Mise en garde** (sous le graphique) : « Les montants par niveau de vie viennent d’une microsimulation (Ines-Omar) au champ plus étroit : ménages ordinaires de métropole, dépenses présentées au remboursement. Ils ne se raccordent pas au reste à charge de la CSBM. »
- Sources du texte : DREES, édition 2026, tableau 2 de l’annexe 1 (seule la CNS compte le reste à charge) ; DREES, *La complémentaire santé*, édition 2026, encadré 2 (champ d’Ines-Omar).

### 3.5 Importations

- **Nature** : Estimation du site · calculée.
- **Définition** : Estimation de la valeur des biens médicaux consommés en France (médicaments, dispositifs, consommables) fabriqués à l’étranger.
- **Usages** : donner un ordre de grandeur de la part de la dépense de santé qui rémunère une production étrangère ; éclairer les questions de souveraineté et d’approvisionnement.
- **Comprend** : la part importée des médicaments, des dispositifs médicaux et des consommables de la CSBM, calculée par type de bien avec sa fourchette.
- **Ne comprend pas** :
  - les services ;
  - les importations indirectes (principes actifs et composants incorporés dans une production française) ;
  - les marges de distribution, comptées chez les distributeurs.

  Ce n’est pas non plus le montant des importations en douane, qui couvre tous les usages, réexportations comprises.
- **Mise en garde** (sous le graphique) : « Le solde commercial des produits de santé et l’estimation des importations du site ne mesurent pas la même chose : le premier compare des échanges, toutes destinations confondues ; la seconde, la part importée de la consommation française. »

### 3.6 Pathologies (6e tuile, après le lot 5)

Textes à reprendre de `docs/recherche/pathologies.md` (bandeau de champ). Le graphique de contexte est le rapprochement avec l’ONDAM et avec la part Sécurité sociale de la CSBM, déjà calculé par `src/pathologies.js`.

## 4. Schéma commun : CSBM, ONDAM et DCSi

Le même schéma figure dans les trois fenêtres des agrégats (maquette, § 3). Trois barres à la même échelle, alignées sur leur partie commune :

| Barre | Segments | Données |
|---|---|---|
| DCSi | CSBM ; soins de longue durée ; prévention ; gouvernance | `cns_financement`, postes p00000, q10000, q20000, q30000 |
| CSBM | Sécurité sociale dans l’ONDAM ; Sécurité sociale et État hors ONDAM (dont « déficit hospitalier et autres écarts ») ; complémentaires ; ménages | `agregats.financement_csbm` et vue ONDAM |
| ONDAM | postes mesurés par la CSBM ; médico-social ; soins de ville hors CSBM, FIR et autres ; indemnités journalières | vue ONDAM (`buildGraph(annee, { perimetre: 'ondam' })`) |

Valeurs 2025, en Md€ **[calcul]** :

- **Partie commune** : postes de la vue ONDAM mesurés par la CSBM, 200,8.
- **CSBM hors ONDAM** :
  - Sécurité sociale et État, 2,5, dont déficit hospitalier et autres écarts 1,1 ;
  - complémentaires, 33,5 ;
  - ménages, 19,7.
- **ONDAM hors CSBM** :
  - médico-social, 32,9 ;
  - soins de ville hors CSBM, FIR et autres prises en charge, 13,8 ;
  - indemnités journalières, 17,9.
- **DCSi hors CSBM** : soins de longue durée 69,9 ; prévention 9,2 ; gouvernance 17,6.
- **Bouclage** : les segments de chaque barre égalent l’agrégat publié, à l’arrondi près. Le test de la phase 2 le vérifiera chaque année.

Règles de lecture à afficher :

- la partie de l’ONDAM hors CSBM est placée sous les soins de longue durée et la prévention de la DCSi, avec des hachures. Le rapprochement ligne à ligne n’est pas publié chaque année : la DREES l’a fait pour l’édition 2023 (fiche 26) ;
- les indemnités journalières sortent de la DCSi ;
- la répartition de l’écart de l’ONDAM suit la vue ONDAM du site. Le schéma n’invente aucun écart.

## 5. Graphiques de contexte : sources et données

| Fenêtre | Graphique | Source | Années | Licence |
|---|---|---|---|---|
| CSBM | Barres empilées : Sécurité sociale, État, complémentaires, ménages ; part du reste à charge | DREES, `cns_financement`, édition 2026 (extrait déjà au dépôt) | 2021 à 2025 au dépôt ; 2010 à 2025 dans le même jeu | Licence Ouverte 2.0 |
| ONDAM | Treemap des dépenses publiques par fonction (niveau 1), santé mise en évidence, ONDAM cité à côté | Insee, comptes nationaux base 2020, tableau 3.301, édition du 3 décembre 2026 | 1995 à 2025 (2025 provisoire, 2024 semi-définitif) | Licence Ouverte 2.0 |
| DCSi | Barres horizontales, % du PIB : France, UE, 4 à 6 pays | DREES, édition 2026, fiche 29, graphique 3, lu dans le PDF (extrait au dépôt) ; le tableur « Partie 4 » s’il est obtenu | 2024 et 2025 (provisoire) | Licence Ouverte 2.0 (DREES) ; données d’origine OCDE et Eurostat sous CC BY 4.0 |
| Reste à charge | Barres par décile : primes et reste à charge après AMC, en % du revenu ; dispersion | DREES, *La complémentaire santé*, édition 2026, fiche 15, graphiques 1 et 4 ; fiche 14, graphique 1 (euros) ; valeurs relevées dans le PDF (extrait au dépôt) | 2023 seulement | Licence Ouverte 2.0 |
| Importations | Soldes par catégorie ; solde total à côté | DGDDI : séries annuelles A129 brutes estimées (lekiosque, extrait au dépôt) ; *analyse annuelle 2025* (6 février 2026), tableaux p. 24 à 27, pour 2000 et 2010 | 2011 à 2025, plus 2000 et 2010 | Licence Ouverte (à confirmer pour lekiosque) |

### 5.1 CSBM

Les données sont déjà dans `data/agregats.json` (`financement_csbm`, 2021 à 2025, statut officiel). Le site couvre 2021 à 2025 : rester sur ces années garde la cohérence avec le sélecteur. Pour la série 2010 à 2025, il faut refaire l’extrait du même jeu ; le travail reste léger (choix 6).

### 5.2 ONDAM dans la dépense publique

- **Contenu du tableau 3.301**, 2025 provisoire **[source]**, en Md€ :

  | Fonction | Montant |
  |---|---|
  | Total des dépenses publiques | 1 714,1 |
  | Protection sociale | 715,0 |
  | Santé | 267,6 |
  | Services généraux | 188,0 |
  | Affaires économiques | 168,8 |
  | Enseignement | 149,6 |
  | Défense | 56,7 |
  | Sécurité | 53,1 |
  | Culture et loisirs | 43,6 |
  | Logement | 42,4 |
  | Environnement | 29,4 |

  Le tableau est consolidé, hors dépenses à l’intérieur du sous-secteur. Fichier `T_3301_fr.xlsx`, lu en local. Les années 2021 à 2025 couvrent celles du site.
- **Champs**, d’après l’Insee, fiche méthodologique COFOG « Protection sociale (10) », février 2025 **[source]** :
  - les indemnités journalières maladie et AT-MP, l’invalidité et les aides de la CNSA aux établissements pour personnes handicapées sont en 10.1 ;
  - la perte d’autonomie des personnes âgées est en 10.2 ;
  - pour se rapprocher du périmètre de la Sécurité sociale, il faut regrouper les fonctions 07 et 10.
- **Rapprochement publié** : la DREES compare l’ONDAM, la COFOG « Santé » et « Santé, maladie et invalidité », la CSBM, la DCSi, les comptes de la protection sociale et SOCX pour 2024 (édition 2026, annexe 1, tableau 1 et graphique 1, p. 211 et 212) **[source]**. Elle y donne la COFOG « Santé » à 261 Md€ en 2024, quand l’édition de décembre 2026 de l’Insee donne 258,0 : ce sont deux millésimes différents **[source]**.
- **Variante écartée de la recommandation** : les dépenses des régimes obligatoires de base par branche. Le projet de loi d’approbation des comptes 2025 (n° 2843, article 1er) donne 262,6 Md€ pour la maladie et 665,7 Md€ au total hors transferts entre branches **[source]**. L’ONDAM est à cheval sur les branches maladie, autonomie et AT-MP ; ce cadre ne montre pas « l’ensemble des dépenses publiques » demandé.

### 5.3 DCSi : comparaison internationale

- **Source recommandée** : la fiche 29 de la DREES et son tableur. La France y figure avec la même série que le site, l’édition 2026, ce qui donne 11,8 % du PIB en 2025, exactement la ligne de contexte de la tuile. Les autres pays viennent du SHA (OCDE, Eurostat, OMS). Pour la dernière année, l’OCDE estime elle-même l’évolution des pays qui n’ont pas transmis d’estimation : Belgique, Grèce, Espagne, Finlande, Japon, États-Unis, Norvège, Slovénie, Slovaquie, Lettonie (p. 184) **[source]**.
- **Ce que la fiche ne donne pas** : la moyenne de l’OCDE. Sa moyenne de l’UE est « calculée sur la base des pays pour lesquels les données sont disponibles », Malte absente **[source]**. Ajouter la moyenne de l’OCDE impose de prendre *OECD Health Statistics*, autre millésime, avec une moyenne vraisemblablement non pondérée **[hypothèse]**.
- **Incohérence interne relevée dans la fiche 29** : l’UE est à 10,4 % en 2025 p. 184, à 10,5 % p. 186. Le graphique 3 donne 10,2 en 2024 et 10,5 en 2025, soit la version de la p. 186. À signaler à la DREES si le graphique reprend l’UE.
- **Valeurs obtenues** (11 décembre 2026, PDF complet de l’édition 2026 fourni par l’auteur) : le graphique 3 de la fiche 29 (p. 187) ne porte pas d’étiquettes. Les valeurs ont été lues dans la géométrie du PDF, à 0,02 point près : `sources/drees-etat/cns-2026-fiche29-graphique3.csv`, avec son script et son LISEZMOI. On obtient 34 pays ou ensembles, 2024 et 2025, dont 4 sans 2025. Exemples pour 2025 : France 11,81, Allemagne 12,72, États-Unis 17,59, Royaume-Uni 11,38, Italie 8,42, Espagne 8,86, UE 10,49 **[calcul, lecture d’un graphique publié]**. Contrôles : les valeurs citées dans le texte de la fiche sont toutes retrouvées ; la France 2024 (11,64) égale la DCSi rapportée au PIB par le site (11,65 %). Statut proposé : « calculé ». Le tableur de la fiche reste préférable : l’archive de l’édition 2026 n’est pas encore publiée sur data.drees.
- **Licences** :
  - OCDE : contenus publiés depuis le 1er juillet 2024 sous CC BY 4.0 par défaut, avec attribution, mention de l’adaptation éventuelle et sans logo **[source, extrait de recherche : oecd.org est bloqué depuis cette session]** ;
  - Eurostat : CC BY 4.0, source à mentionner (avis de droit d’auteur, décision 2011/833/UE) **[source, extrait]** ;
  - les deux permettent d’embarquer un extrait dans un site statique. La page des conditions de l’OCDE reste à relire avant la publication.
- **Réseau** : oecd.org et ec.europa.eu sont refusés par le réseau de cette session. La phase 2 n’en a pas besoin : la source retenue est la DREES.

### 5.4 Reste à charge selon le niveau de vie

- **Fiche 15, graphique 1** (p. 112) : effort en % du revenu élargi par décile de niveau de vie, en trois parts (financement de l’AMO, primes d’AMC, reste à charge après AMC), Ines-Omar 2023 **[source]**. Le reste à charge après AMC n’est pas étiqueté : il est lu dans la géométrie du PDF, avec une échelle étalonnée sur les segments étiquetés, retrouvés à 0,03 point près **[calcul]**. Valeurs dans `sources/drees-complementaire/cs26-fiches-14-15-valeurs.csv` (PDF des fiches 14 à 16 fourni par l’auteur le 11 décembre 2026) :

  | Décile | Primes | Reste à charge après AMC | Primes + reste à charge |
  |---|---|---|---|
  | 1er décile | 3,4 % | 1,09 % | 4,5 % |
  | 10e décile | 1,3 % | 0,46 % | 1,8 % |
  | Ensemble | 2,6 % | 0,65 % | 3,3 % |
- **Avant AMC** : le reste à charge après AMO n’est publié qu’en euros par personne et par décile (fiche 14, graphique 1, p. 104 : 502 € au 1er décile, 799 € au 10e, 612 € pour l’ensemble), de même que le reste à charge après AMC (80 €, 248 € et 146 €) **[source, étiquettes]**. Le rapporter au revenu de chaque décile serait un calcul du site, avec des revenus pris dans un autre tableau : non retenu (choix 4).
- **Dispersion** :
  - fiche 15, graphique 4 : effort total par dixième de taux d’effort, et non de niveau de vie, malgré le libellé de l’axe ; il va de 6,4 % (1er dixième) à 29,2 % (1 % le plus exposé) **[source]** ;
  - fiche 14, graphique 7 : reste à charge après AMC de 40 € en moyenne pour 80 % de la population, contre 910 € pour les 10 % les plus exposés **[source]**.
- **Séries** : l’édition 2024 (Ines-Omar 2019) et l’*Études et résultats* n° 1220 (Ines-Omar 2017) ont d’autres dénominateurs et un autre traitement des primes. Pas de série : une seule année, 2023.
- **Insee, Budget de famille 2017** : la santé pèse de 1,7 % à 2,0 % de la dépense des ménages, par quintile. Le champ est différent (consommation déclarée, ni primes, ni reste à charge après AMC), il n’est pas retenu **[source]**.
- **Champ** :
  - Ines-Omar : métropole, ménages ordinaires (hors Ehpad), dépenses présentées au remboursement, dépassements compris, hors non remboursable et hors médico-social ;
  - ordre de grandeur : environ 150 € par personne en 2023, contre environ 276 € par habitant dans les comptes de la santé **[source pour le premier ; calcul pour le second, non relu]**.

### 5.5 Importations : la santé dans la balance commerciale

- **Nomenclature** : la douane publie en A129, agrégation de la CPF rév. 2.1 **[source, analyse annuelle 2025, p. 33]** :
  - C21Z « Produits pharmaceutiques » (CPF 21 : principes actifs 21.10 et préparations 21.20) ;
  - C26F « Équipements médicaux » (CPF 26.60 : irradiation, électromédical) ;
  - C32B « Instruments à usage médical, optique et dentaire » (CPF 32.50, optique comprise).

  Les principes actifs ne sont isolés qu’au niveau CPF 4 ou 6 des données détaillées.
- **Faits par catégorie**, en Md€, CAF/FAB **[source, p. 24 à 27 ; soldes intermédiaires calculés à partir des variations publiées]** :

  | Catégorie | 2000 | 2010 | 2023 | 2024 | 2025 |
  |---|---|---|---|---|---|
  | Pharmacie (C21Z), solde | + 2,4 | + 4,1 | ≈ + 0,4 | ≈ + 4,1 | + 2,6 |
  | Équipements médicaux (C26F), solde | | | | ≈ − 1,3 | − 1,3 |
  | Instruments médicaux, optique (C32B), solde | | | ≈ − 3,7 | ≈ − 3,8 | − 4,1 |
  | Solde total des biens (CAF/FAB) | | | | − 98,8 | − 88,9 |

  La pharmacie n’est déficitaire sur aucune des années lues. Le Leem (*Bilan économique*, édition 2025, p. 35) confirme la chute de l’excédent en 2023 et son rebond en 2024 **[source]**. Exportations et importations de la pharmacie atteignent 41,0 et 38,4 Md€ en 2025 **[source]**.
- **Santé et solde total** : les produits de santé pèsent environ − 2,7 Md€ en 2025, face à un solde total CAF/FAB de − 88,9 Md€ **[calcul]**. Le solde de référence est le CAF/FAB, et non le FAB/FAB (− 69,2 Md€), car la correction CAF→FAB n’existe qu’au niveau global (p. 33) **[source]**. Le graphique place les deux soldes côte à côte, sans pourcentage (voir la série ci-dessous).
- **Série longue** (11 décembre 2026, après ouverture de lekiosque.finances.gouv.fr) : les tableaux de synthèse ne donnent que 2000, 2010 et les trois dernières années. Deux sources annuelles existent :
  - les bases complètes en open data (data.gouv.fr, douane.gouv.fr), détail NC8 × pays × CPF6, un fichier par an depuis 2004. Leur LISEZ-MOI précise qu’elles sont « brutes de collecte, sans intégration de correction de la non-réponse » et touchées par des ruptures de série depuis janvier 2022, surtout pour les échanges avec l’UE **[source]** ;
  - les séries longues annuelles par A129 de lekiosque, 2011 à 2025, « brutes estimées », c’est-à-dire avec les estimations des déclarations tardives : la base des tableaux de synthèse **[source]**. Les valeurs de 2025 égalent celles de l’analyse annuelle.

  La seconde est retenue (décision de l’auteur du 11 décembre 2026, choix 5) : `sources/douanes/historique-produit-sante-2011-2025.csv`, avec son LISEZMOI. Soldes par catégorie, en Md€ **[calcul, exportations moins importations]** :

  | Année | Pharmacie (C21Z) | Équipements électromédicaux (C26F) | Instruments médicaux, optique (C32B) | Ensemble santé | Solde de toutes les A129 |
  |---|---|---|---|---|---|
  | 2011 | + 1,9 | − 0,1 | − 1,8 | − 0,1 | − 92,2 |
  | 2015 | + 3,5 | − 0,1 | − 2,9 | + 0,4 | − 60,8 |
  | 2019 | + 6,2 | − 0,5 | − 3,2 | + 2,5 | − 78,1 |
  | 2021 | + 2,6 | − 0,9 | − 4,1 | − 2,3 | − 107,1 |
  | 2022 | + 3,0 | − 1,1 | − 4,1 | − 2,1 | − 186,5 |
  | 2023 | + 0,4 | − 1,0 | − 3,6 | − 4,2 | − 120,5 |
  | 2024 | + 4,1 | − 1,3 | − 3,7 | − 0,9 | − 96,4 |
  | 2025 | + 2,6 | − 1,3 | − 4,0 | − 2,7 | − 87,8 |

  La pharmacie est excédentaire chaque année de 2011 à 2025 ; les deux postes de dispositifs sont déficitaires chaque année. L’ensemble santé oscille autour de l’équilibre : de + 2,5 à − 4,2 Md€. Rapporté à un solde total très variable (crise énergétique de 2022), sa « part » n’a pas de sens : le graphique montre les deux soldes côte à côte, pas un pourcentage. Le solde de toutes les A129 s’écarte du solde CAF/FAB publié (− 88,9 Md€ en 2025) de 1,1 à 2,4 Md€, à cause du champ du fichier (hors matériel militaire et hors données sous le seuil).
  Les principes actifs (CPF 21.10) ne sont pas isolés en A129 : seules les bases complètes, brutes de collecte, les distinguent.
- **Rapprochement avec l’estimation du site** (26,9 Md€ en 2025, fourchette de 19 à 39) **[calcul]**. Trois concepts différents :
  1. importations en douane : valeur CAF, tous usages (vétérinaire, intrants industriels, produits réexportés) ;
  2. importations du TES de l’Insee : ressources du produit, à l’origine de la part de 53 % retenue par le site ;
  3. part importée de la consommation française : ce que mesure le site.

  La phase 2 ne doit afficher aucun rapprochement en montant. La fenêtre explique la différence ; la méthode du site reste celle de `data/emploi.json`.
- **Autre repère** : la commission d’enquête du Sénat sur les pénuries de médicaments (rapport n° 828, juillet 2023) écrit que la production nationale ne dépasse pas un tiers de la consommation **[source par recherche, non lue]**.
- **Effets de la crise sanitaire** : les vaccins contre la Covid en 2021 et 2022 ne sont pas isolés dans les publications françaises lues.

## 6. Risques de lecture

- **Part du PIB d’agrégats de champs différents** : la CSBM, l’ONDAM et la DCSi n’additionnent pas leurs parts du PIB. Une info-bulle sur la ligne de contexte renvoie au schéma d’emboîtement.
- **ONDAM au-dessus de la CSBM** : un lecteur peut croire que l’ONDAM contient la CSBM. Le schéma montre le contraire : environ un cinquième de la CSBM est hors ONDAM, et l’ONDAM a ses propres parties hors CSBM.
- **Comparaison internationale** :
  - les années provisoires et les estimations de l’OCDE pour certains pays ;
  - l’écart entre le chiffre de la France à la DREES et à l’OCDE (refonte des soins de longue durée) ;
  - la part du PIB, qui dépend aussi du PIB (crise sanitaire de 2020 et 2021).

  À afficher : année, statut, source unique.
- **Reste à charge par décile** : une seule année, au champ plus étroit que la CSBM. Elle ne doit pas changer quand on change d’année dans le bandeau : la fenêtre dit « données 2023 » et ne suit pas le sélecteur.
- **Balance commerciale** :
  - « excédent pharmaceutique » ne veut pas dire « médicaments consommés produits en France » ;
  - « déficit » ne veut pas dire « dépendance » ;
  - les soldes par produit sont en CAF/FAB, le solde global le plus cité est en FAB/FAB.
- **Treemap** : la santé de la COFOG compte les hôpitaux à leur coût de production et l’ONDAM par les financements versés. Le même ordre de grandeur des deux montants est en partie une coïncidence.
- **Millésimes** : le site affiche l’édition 2026 des comptes de la santé. Les graphiques importés (Insee, douanes, DREES, panorama de la complémentaire santé) ont leur propre date, à afficher sous chacun.

## 7. Choix tranchés par l’auteur

Décisions de l’auteur du 11 décembre 2026, transmises par la session principale : option (a) pour les six choix. Pour le choix 2, la raison du report est corrigée dans `docs/arbitrages.md` (« Points reportés »). Les options écartées sont gardées ci-dessous pour mémoire.

1. **Comparaison internationale de la DCSi**
   - (a) **retenu** : tableur de la fiche 29 de la DREES, France et pays du même millésime, moyenne de l’UE, sans moyenne de l’OCDE ;
   - (b) même source, plus la moyenne de l’OCDE prise dans *OECD Health Statistics*, avec une note de millésime ;
   - (c) *OECD Health Statistics* pour tous les pays, France comprise, ce qui donne un chiffre de la France différent de la tuile.
2. **Arbitrage du 8 décembre**
   - (a) **retenu** : corriger la raison écrite dans `docs/arbitrages.md` (la DCSi est l’agrégat du SHA) et lever le report pour ce seul usage, un graphique dans la fenêtre de la DCSi, sans vue ni comparaison dans le diagramme ;
   - (b) garder la raison et ajouter une exception datée du 11 décembre.
3. **Treemap de l’ONDAM**
   - (a) **retenu** : dépenses publiques par fonction (Insee, COFOG, niveau 1), santé entière, ONDAM cité à côté avec la mention de champ ;
   - (b) dépenses des régimes obligatoires de base par branche, ONDAM à cheval sur trois branches ;
   - (c) les deux, en deux onglets.
4. **Reste à charge par décile**
   - (a) **retenu** : primes et reste à charge après AMC en % du revenu (fiche 15, graphique 1), plus le reste à charge avant et après AMC en euros par personne (fiche 14), sans calcul du site ;
   - (b) même chose, plus le reste à charge avant AMC rapporté au revenu par le site (statut « calculé ») ;
   - (c) le seul graphique en % du revenu.

   Dans les trois cas, la dispersion (fiche 15, graphique 4) vient en second graphique.
5. **Série de la balance commerciale**
   - (a) **retenu** : série annuelle depuis 2015, tirée des données détaillées des douanes (CPF), avec les points de 2000 et 2010 de l’analyse annuelle ;

     **Remplacée le 11 décembre 2026 (décision de l’auteur, « Q5 bis »)** par la série A129 « brute estimée » de lekiosque, de 2011 à 2025, avec les points de 2000 et 2010. C’est la même base que les tableaux de synthèse ; les données détaillées sont, elles, brutes de collecte et présentent des ruptures de série depuis 2022 (§ 5.5). Les principes actifs ne sont plus isolés. Le solde santé est montré à côté du solde total des biens, sans pourcentage, avec le détail entre pharmacie et dispositifs médicaux ;
   - (b) les seules années publiées dans l’analyse annuelle (2000, 2010, 2023 à 2025) ;
   - (c) série depuis 2000 tirée de lekiosque, ce qui demande d’ouvrir ce domaine dans l’environnement.
6. **Série du graphique de la CSBM**
   - (a) **retenu** : 2021 à 2025, les années du site ;
   - (b) 2010 à 2025, par un nouvel extrait du même jeu de la DREES.

## 8. Sources à ajouter au registre (`data/sources.json`)

| Identifiant proposé | Document |
|---|---|
| `drees_cns2026_annexe1` | *Les dépenses de santé en 2025*, édition 2026, annexe 1, « Comparaison des différents agrégats macroéconomiques de dépenses de santé », p. 210 à 216 |
| `drees_cns2026_fiche29` | Même édition, fiche 29, « Comparaisons internationales de la dépense courante de santé en 2024 et 2025 », p. 184 à 188, graphique 3 (p. 187) |
| `insee_cofog_3301_2026` | Insee, « Dépenses des administrations publiques ventilées par fonction en 2025 », Insee Résultats, 3 décembre 2026, tableau 3.301 |
| `drees_complementaire_2026` | DREES, *La complémentaire santé*, panorama, édition 2026 (5 novembre 2026), fiche 14, graphique 1 (p. 104), fiche 15, graphiques 1 et 4 (p. 112 et 116) |
| `dgddi_comex_2025` | DGDDI, *Le chiffre du commerce extérieur, analyse annuelle 2025*, 6 février 2026, tableaux p. 24 à 27, méthode p. 33 |
| `dgddi_historique_a129` | DGDDI, *Le chiffre du commerce extérieur*, séries longues annuelles brutes estimées par A129, 2011 à 2025, résultats d’octobre 2026 (`Historique_produit.zip`) |

Adresses relevées :

- annexe 1 et fiche 29 : page du panorama 2026, `drees.solidarites-sante.gouv.fr/…/261001-les-dépenses-de-santé-en-2025-edition-2026-panorama-de-la-drees` ;
- tableau 3.301 : `insee.fr/fr/statistiques/8988847` ;
- panorama de la complémentaire santé : `drees.solidarites-sante.gouv.fr/…/261105_complementaire-sante` ;
- analyse annuelle : `douane.gouv.fr/sites/default/files/2026-02/09/chiffre-comex-Analyse-Annuelle-2025.pdf`.

## 9. Ce qui n’a pas été vérifié

- Page des conditions de l’OCDE et dates de l’édition 2026 d’*OECD Health Statistics* : hôte refusé.
- Tableur de la fiche 29 et fichiers XLSX des fiches 14 et 15 : non obtenus. Les valeurs sont lues dans les PDF fournis par l’auteur, par leurs étiquettes ou par la géométrie des graphiques (`sources/drees-etat/`, `sources/drees-complementaire/`).
- Code d’Ines-Omar 2023 (git.drees.fr, licence EUPL 1.2) : programmes R qui s’exécutent sur l’appariement SRCV-SNDS, non accessible ; il documente les définitions, il ne permet pas de recalculer les valeurs.
- Classement COFOG des forfaits de soins des Ehpad (07 ou 10.2) : aucun texte trouvé.
- Licence des fichiers de lekiosque : le jeu de data.gouv.fr est sous Licence Ouverte 2.0, mais aucune mention propre n’a été relevée sur la page de téléchargement de lekiosque.

## 10. Mise en œuvre (phase 2, version 0.47.0)

Faite selon `docs/lots/lot-6-bandeau.md` et les choix du § 7. Écarts et précisions par rapport à cette note :

- **Ligne de contexte.** Elle est sur une ligne au-delà de 1 400 px, sur deux lignes courtes (« … % du PIB », puis « … €/hab. ») de 561 à 1 399 px. Sur téléphone, elle remplace le sous-titre de l’agrégat (« Soins & biens médicaux »…), que la fenêtre « i » reprend. Ainsi le bandeau garde sa hauteur sur téléphone ; sinon, la barre repliée de la fiche recouvre le bloc touché. À 1 440 px, il gagne une ligne (82 → 97 px).
- **Données de la DREES.** Le tableur de la fiche 29 et les fichiers XLSX des fiches 14 et 15 n’ont pas été obtenus. Les valeurs sont lues dans les PDF fournis par l’auteur : par les étiquettes, ou par la géométrie des graphiques quand elles manquent. Elles portent le statut « calculé », sauf les valeurs étiquetées, « officielles ». Les scripts de lecture sont versés à côté des extraits.
- **Douanes.** Séries A129 « brutes estimées » de lekiosque, 2011 à 2025 (choix 5 bis). La somme des postes a le champ du total CAF/FAB hors matériel militaire et sous le seuil ; son écart au total publié en février 2026 tient au millésime (§ 5.5 corrigé dans `sources/douanes/LISEZMOI.md`).
- **Schéma d’emboîtement.** La partie commune est la part de l’ONDAM versée aux postes de la vue ONDAM mesurés par la CSBM, qui sont plafonnés au sous-objectif. Le dépassement de la CSBM sur le sous-objectif des établissements (« déficit hospitalier et autres écarts ») est compté dans « Sécurité sociale et État, hors ONDAM », avec un « dont ». Chaque barre égale son agrégat publié, chaque année (test).
- **Graphiques.** Dessinés à la largeur mesurée de la fenêtre ; légende en texte et tableau des données sous chacun. Le reste à charge par décile ne suit pas le choix de l’année (données 2023).
