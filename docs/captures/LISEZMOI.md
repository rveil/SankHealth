# Captures avant/après — lot 0

Écran de 1440 × 900 px, navigateur Chromium.

- `avant/` : prototype d'origine (`index.html` empaqueté, commit `3cdb023`), React et Babel servis depuis une copie locale de leurs paquets npm à la place d'unpkg.com.
- `apres/` : version du lot 0, produite par `node outils/captures.mjs docs/captures/apres`.

| Capture | Ce qu'elle montre |
|---|---|
| `csbm` | Vue par défaut (CSBM 2023, agrégée) : hachures sur les nœuds estimés, nœuds d'écart de répartition, aide sous le diagramme. |
| `ondam`, `ondam-fiche` | Vue ONDAM ; fiche avec le montant et la part de l'ONDAM, statut réel. |
| `dcsi-2021` | Bandeau DCSi suivant l'année ; filtre destination désactivé hors CSBM. |
| `csbm-detaille`, `editorial-detaille` | Vue entièrement détaillée, styles clair et sombre. |
| `fiche-dentistes`, `fiche-non-reparti` | Écart de répartition signalé dans la fiche (après seulement). |
| `fiche-audio` | Texte de la fiche audioprothésistes, provisoire (après seulement). |
| `limites` | Panneau « Limites » (après seulement). |

# Captures avant/après — lot 4 (usage en direct)

Dossier `lot-4/`, produit par `node outils/captures.mjs docs/captures/lot-4/<avant|apres> 1 jpeg [racine]` : `avant/` sert une copie de travail de `main` avant le lot 4, `apres/` la version du lot. Ordinateur 1440 × 900 ; téléphone (iPhone 13, 390 × 844, portrait et paysage) ; tablette (768 × 1024 et 1024 × 768).

| Capture | Ce qu'elle montre |
|---|---|
| `telephone`, `telephone-paysage` | Page entière : avant, en-tête écrasé et diagramme de 900 px qui déborde ; après, en-tête et indicateurs réorganisés, réglages repliés, diagramme réduit à la largeur de l'écran. |
| `telephone-reglages` | Réglages dépliés (après seulement). |
| `telephone-toucher`, `telephone-fiche` | Premier toucher sur « Établissements publics » : avant, la fiche s'ouvre aussitôt, dans une fenêtre réduite ; après, le premier toucher met le nœud en évidence, le second ouvre la fiche en plein écran. |
| `tablette`, `tablette-paysage` | Page entière sur tablette. |
| `csbm`, `csbm-detaille`, `editorial-detaille`, `ondam-fiche`, `limites` | Ordinateur : barre d'outils (tableau des flux, exports, zoom, présentation), légende de la vue, contrastes ajustés, limite « Usage » mise à jour. |
| `tableau-flux`, `presentation`, `clavier-focus` | Tableau des flux, mode présentation, focus clavier sur un nœud (après seulement). |

## Lot 1

`lot-1/avant/` (version 0.1.0, `main` avant les lots 1, 2 et 4) et `lot-1/apres/` (branche du lot 1 réalignée sur les lots 2 et 4, version 0.4.0), produits par `node outils/captures.mjs` : vue CSBM par défaut (2023 avant, 2025 provisoire après), vue ONDAM, vue DCSi 2021, panneau « Limites » ; après seulement : fiche ONDAM, tableau des flux, téléphone.

## Lot 3

`lot-3/` (version 0.5.0), produites par Playwright à 1440 × 900 (ordinateur), 820 × 1180 (tablette) et 390 × 844 (téléphone) ; l'adresse de chaque vue est indiquée entre parenthèses.

| Fichier | Vue |
|---|---|
| `filtre-menages-1440` | Filtre financeur « Ménages » : seuls les flux des ménages, aval au prorata, bandeau du total (`?financeur=menages`). |
| `entite-isolee-1440` | Vue d'entité des médecins généralistes, sous-graphe isolé (`?entite=mg&isoler=1`). |
| `fiche-perspective-1440`, `fiche-390` | Fiche enrichie : rang, évolution 2021-2025, par habitant, par professionnel, financement (`?entite=mg&panneau=fiche`, `?entite=mk&panneau=fiche`). |
| `fiche-dcsi-1440` | Fiche d'un périmètre : DCSi, part du PIB, financement publié. |
| `comparaison-1440`, `entite-comparee-820` | Comparaison avec 2021 : écarts par nœud, bandeau des limites (`?comparer=2021`). |
| `explorer-820`, `explorer-390` | Explorer : index par type, recherche (`?panneau=explorer`). |
| `parcours-decideur-1440`, `parcours-grand-public-390` | Parcours guidés : carte d'étape non modale, montants injectés depuis les données (`?parcours=decideur&etape=4…`). |
| `entite-390` | Lien vers une vue d'entité au téléphone : montant, part et statut dans le bandeau, sans défilement (`?entite=mk`). |

# Captures — version 0.9.0 (niveaux de détail des offreurs)

Dossier `niveaux/`, échelle 2, ordinateur 1512 × 760 et téléphone (iPhone 13, 390 × 844, page entière).

| Capture | Ce qu'elle montre |
|---|---|
| `niveau-1-offreurs` | Niveau 1 complet (« Détails › Offreurs de soins ») : catégories homogènes, l'AP-HP comprise dans « CHU et CHR ». |
| `famille-detaillee-par-type` | Vue isolée de la famille « Hôpitaux du secteur public », détaillée par type. |
| `niveau-2-centres-hospitaliers` | Vue isolée des centres hospitaliers, détaillés par tranche de produits (« Détailler » enfoncé) ; un seul bandeau. |
| `fil-ariane-membre`, `fil-ariane-bandeau` | Une tranche de centres hospitaliers : fil d'Ariane à trois niveaux. |
| `explorer-recherche`, `explorer-index` | « Explorer » : membres de niveau 2 sous leur offreur. |
| `telephone-niveau-2` | Vue isolée et détaillée sur téléphone. |

# Captures — version 0.15.0 (modes de rémunération)

Dossier `remunerations/`, produites par `node outils/captures-remunerations.mjs` (refaites en version 0.22.0) : ordinateur 1440 × 900 (échelle 1), téléphone (iPhone 13, 390 × 844), JPEG.

| Capture | Ce qu'elle montre |
|---|---|
| `mg-par-mode` | Vue isolée des médecins généralistes par mode de rémunération (`?entite=mg&isoler=1&modes=1`) : honoraires, neuf lignes de contrats et assimilés, cotisations ; mise en avant traversant la colonne des modes. |
| `mg-structures-fiche` | Fiche du mode « Structures territoriales de santé (CPTS et MSP) » : description (ACI MSP et CPTS), méthode, page de la source. |
| `ms-par-mode` | Médecins spécialistes, imagerie comprise : douze modes. |
| `cliniques-par-mode` | Cliniques privées : séjours MCO (GHS), SMR, psychiatrie, HAD, dialyse, produits en sus, honoraires ; séjours hachurés (partage complémentaires-ménages estimé). |
| `pharmacies-par-mode` | Famille « Pharmacies » isolée, par mode : médicaments remboursables nets des remises, honoraires de dispensation, forfaits et actes, non remboursables. |
| `mg-fiche` | Fiche des généralistes : rubrique « Modes de rémunération » de l'année ; en-tête « Modes de rémunération » actif en haut du diagramme (version 0.22.0). |
| `chu-par-mode` | CHU et CHR par mode de rémunération (structure ex-DG estimée, hachurée ; version 0.20.0 : MIGAC avec la dotation socle des MERRI des CHU). |
| `chu-migac-fiche` | Fiche du mode « MIGAC » des CHU et CHR : part hors dotation socle, dotation socle des MERRI (Académie nationale de médecine), hypothèses, annexe 6 du PLFSS 2027 non reprise. |
| `ch-fiche` | Fiche des centres hospitaliers : rubrique des modes avec l'écart de champ et son explication (déficit des hôpitaux publics). |
| `autres-ps-fiche-lacune` | Fiche des autres auxiliaires médicaux : lacune documentée (fiche 17, tableaux 1 et 3). |
| `mg-par-mode-telephone` | Vue par mode au téléphone. |

# Captures — démo générale, parcours et Explorer en onglets (version 0.56.0)

Dossier `demo/`, produit par `node outils/captures-demo.mjs` (refait en version 0.56.0 : démo générale en huit étapes, choix des parcours, « Explorer » en onglets ; les captures des versions précédentes ont été retirées). Ordinateur 1280 × 720 ; téléphone 390 × 844.

| Capture | Ce qu'elle montre |
|---|---|
| `demo-1-vue-ensemble` à `demo-8-partager` | Les huit étapes de la démo générale : vue d'ensemble, qui paie (zoom sur la Sécurité sociale), qui est payé et où va l'argent, zoom sur les médecins libéraux, l'ONDAM et ses écarts, la vue Pathologies, comparaison d'années, « Partager » et pages de vérification. Halo sur la commande de l'étape. |
| `halo-affichage-editorial` | Halo et flèche « À essayer » sur le bouton « Amont » de la barre des couleurs (volet « Affichage » jusqu'à la version 0.69.0), style éditorial. |
| `halo-mouvement-reduit` | Mouvement réduit : halo fixe, sans animation. |
| `parcours-choix` | Fenêtre « Thématiques » (version 0.69.0) : les six parcours thématiques ; la démo générale a son bouton, « Démo ». |
| `parcours-ondam-etape-3`, `parcours-medecins-secteurs`, `parcours-hopital-modes`, `parcours-pathologies-etape-2`, `parcours-destinations-prelevements`, `parcours-fonctionnalites-evolution` | Une étape de chaque parcours : soins de ville de l'ONDAM, médecins par secteur conventionnel, CHU et CHR par mode de financement, pathologies les plus coûteuses, prélèvements obligatoires détaillés, croissance annuelle moyenne dans la fiche (halo). |
| `explorer-questions`, `explorer-arborescences` | « Explorer » : onglet « Questions » (questions par thème), onglet « Arborescences » (rangée de puces, un arbre à la fois : Financeurs à l’ouverture). |
| `explorer-question-trouvee` | Onglet « Rechercher » : une phrase tapée (« qui finance les hôpitaux publics ? ») retrouve la question, avec sa réponse tirée des données. |
| `explorer-flux-montant` | Filtre par montant : flux d'au moins 10 Md€ de l'année et du périmètre affichés ; chaque extrémité sélectionne son bloc. |
| `fiche-questions`, `fiche-retour` | Fiche des hôpitaux du secteur privé : questions proposées d'après le bloc ; puis, après un zoom, bouton « ← Retour » (cran précédent de la pile de navigation). |
| `telephone-demo-2`, `telephone-demo-ondam`, `telephone-explorer`, `telephone-parcours` | Téléphone : carte en bas, « Explorer » sur l'onglet « Questions », choix des parcours thématiques en plein écran. |

## Navigation par zoom (versions 0.21.0 à 0.23.0)

Dossier `zoom/`, produit par `node outils/captures-zoom.mjs` (échelle 2, mouvement réduit ; refaites en version 0.23.0). Ordinateur 1440 × 900 (démo : 1280 × 720) ; téléphone 390 × 844.

| Fichier | Vue |
|---|---|
| `1-selection-panneau` | Premier clic sur « Hôpitaux publics » : bloc et flux mis en avant, fiche dans le panneau latéral, fil d'Ariane avec montant et statut ; en-têtes « Modes de rémunération » et « Intermédiaires » (vue par défaut). |
| `2-zoom-famille` | Zoom sur la famille, décomposée par type (`?entite=agg_es_pub&isoler=1&detailler=1`). |
| `3-zoom-type-organismes` | Zoom sur « CHU et CHR » et ses organismes, l'AP-HP sélectionnée dans le zoom (`?entite=chu_chr&isoler=1&detailler=1&selection=chu_aphp`). |
| `4a-explorer-recherche`, `4b-explorer-puis-panneau` | « Explorer » (recherche « taxis »), puis l'entité choisie : sélectionnée dans le zoom de son offreur, fiche dans le panneau. |
| `5-demo-fiche-sous-la-carte` | Démo, étape « Qui est payé » : la fiche se range sous la carte de lecture (`?demo=3` ; refait en version 0.45.0). |
| `6a-telephone-fiche-repliee`, `6b-telephone-fiche-depliee` | Téléphone : zoom, fiche repliée en barre au bas de l'écran (titre, montant, statut), puis dépliée en panneau bas. |
| `7-telephone-demo` | Téléphone : démo, fiche en haut et carte en bas, sans recouvrement (refait en version 0.45.0). |
| `8-entetes-actifs-pharmacies` | Zoom sur les pharmacies : en-têtes « Modes de rémunération » et « Intermédiaires » actifs, infobulle de ce dernier (`?entite=agg_pharma&isoler=1`). |
| `9-intermediaires-pharmacies`, `10-intermediaires-hopitaux` | Intermédiaires affichés : grossistes-répartiteurs des pharmacies, achats de biens médicaux des hôpitaux publics (`intermediaires=1`). |
| `11-filtre-fiche` | Filtre « Organismes complémentaires » : le bloc filtré est sélectionné, sa fiche s'affiche (`?financeur=amc`). |
| `12-fiche-tableaux-empiles` | Fiche de la Sécurité sociale : lignes du tableau des organismes empilées, sans défilement horizontal (`?entite=secu`). |
| `13-colonnes-fixes` | Vue d'ensemble (version 0.23.0) : cinq colonnes à égale distance, modes et intermédiaires non affichés sous leur en-tête grisé. |
| `14-entetes-selection` | Pharmacies sélectionnées hors zoom : les deux en-têtes actifs, infobulle « Zoomer sur « Pharmacies / médicaments » avec ses intermédiaires » (`?entite=agg_pharma`). |
| `15-intermediaires-financeur` | Zoom sur la Sécurité sociale avec ses intermédiaires, placés hors des flux directs des offreurs aux destinations. |
| `16-montants-millions` | Filtre des offreurs « Sages-femmes » : montants inférieurs à 1 Md€ en millions d'euros (`?offreur=sage_femmes` ; ancienne adresse `?profession=sages_femmes`). |
| `17-fenetre-offreurs` | Fenêtre du bouton « i » des offreurs de soins (version 0.24.0) : arborescence famille › type › détail, nombre de niveaux, pastilles (`?panneau=colonne-offreurs`). |
| `18-fenetre-modes` | Fenêtre du bouton « i » des modes de rémunération : offreurs qui en ont, nombre de modes (`?panneau=colonne-modes`). |

# Vue détaillée de la vue d'ensemble — version 0.31.2

Dossier `vue-detaillee/`, produit par `node outils/captures-vue-detaillee.mjs` (échelle 2, mouvement réduit). Ordinateur 1440 × 900, 1280 × 800 et 1024 × 800 ; téléphone 390 × 844.

| Fichier | Vue |
|---|---|
| `<largeur>-1-financeurs` | Détail des financeurs : régime général et assurés rattachés, régimes agricoles, régimes spéciaux, État et collectivités, mutuelles, institutions de prévoyance, entreprises d'assurance, ménages (`?detail=fin`). |
| `<largeur>-2-offreurs` | Détail des offreurs : ESPIC hors CLCC et CLCC, ambulances et VSL, taxis conventionnés ; cliniques privées, CHU et CHR, centres hospitaliers en un bloc (`?detail=off`). |
| `<largeur>-3-tout` | Vue entièrement détaillée (`?detail=fin,off,dest`). |
| `1440-4-regime-general-selectionne` | Régime général sélectionné dans la vue d'ensemble, sans zoom : fiche, fil d'Ariane (`?detail=fin&entite=amo_rg`). |
| `1440-5-zoom-regimes-agricoles` | Zoom sur les régimes agricoles depuis la vue détaillée : exploitants et salariés (`?detail=fin&entite=amo_msa&isoler=1`). |
| `1280-6-clcc-selectionne` | CLCC sélectionnés dans la vue d'ensemble (`?detail=off&entite=clcc`). |
| `1440-7-fiche-chu-chr` | Fiche « CHU et CHR » : 31 des 32 CHR sont des CHU, phrase lue dans les données (`?detail=off&entite=chu_chr`). |
| `1440-8-tableau-des-flux` | Tableau des flux de la vue détaillée (`?detail=fin,off&panneau=tableau`). |
| `telephone-1-financeurs`, `telephone-2-offreurs`, `telephone-3-taxis` | Téléphone : vues détaillées, taxis conventionnés sélectionnés. |

# Niveaux de la colonne des financeurs — version 0.26.0

Dossier `financeurs/`, produit par `node outils/captures-financeurs.mjs` (échelle 2, mouvement réduit). Ordinateur 1440 × 900, 1280 × 800 et 1024 × 800 ; téléphone 390 × 844.

| Fichier | Vue |
|---|---|
| `<largeur>-1-securite-sociale` | Zoom sur « Sécurité sociale, État et collectivités » (version 0.29.0, sans le niveau « Sécurité sociale ») : régime général, régimes agricoles (MSA), régimes spéciaux, État et collectivités, en nuances de la couleur du financeur (`?entite=secu&isoler=1`). |
| `<largeur>-2-regimes-speciaux-fiche` | Zoom sur les régimes spéciaux, SNCF sélectionnée : fiche (statut estimé, méthode, lien vers la fiche de l'organisme) (`?entite=amo_rs&isoler=1&selection=amo_rs_sncf`). |
| `<largeur>-3-complementaires` | Zoom sur les organismes complémentaires : mutuelles, institutions de prévoyance, entreprises d'assurance (`?entite=amc&isoler=1`). |
| `1440-4-msa`, `1440-5-etat-ame` | Régimes agricoles (exploitants sélectionnés) ; État et collectivités (AME sélectionnée, reste par différence). |
| `1440-8-regime-general-atmp`, `1024-8-regime-general-atmp`, `telephone-4-regime-general` | Régime général par branche (version 0.27.0) : branche maladie et AT-MP, fiche de l'AT-MP (statut calculé, répartition par bloc) (`?entite=amo_rg&isoler=1&selection=amo_rg_atmp`). |
| `1440-9-institutions-prevoyance`, `1024-9-institutions-prevoyance`, `telephone-5-mutuelles` | Principaux organismes complémentaires (version 0.29.0) : institutions de prévoyance (Malakoff Humanis Prévoyance sélectionnée, fiche avec la clause de reproduction), mutuelles au téléphone. |
| `1440-6-fenetre-financeurs` | Fenêtre du bouton « i » des financeurs : quatre niveaux, montants, niveaux en attente de données (`?panneau=colonne-financeurs`). |
| `1440-7-editorial-regimes-speciaux` | Régimes spéciaux, style éditorial. |
| `telephone-1-securite-sociale`, `telephone-2-regimes-speciaux`, `telephone-3-fiche-ame` | Téléphone : zooms et fiche de l'AME dépliée. |

# Médecins libéraux par secteur conventionnel — version 0.54.0

Dossier `secteurs/`, produit par `node outils/captures-secteurs.mjs` : cinq vues à quatre largeurs (1440, 1024, 768 et 390 px ; suffixe du fichier), échelle 1, Chromium.

| Capture | Ce qu'elle montre |
|---|---|
| `secteur-1-medecins` | Chemin par secteur : zoom sur « Médecins libéraux », case « Par secteur conventionnel » cochée ; trois secteurs à la place des généralistes et des spécialistes. |
| `secteur-2-secteur-2-optam` | Zoom sur « Secteur 2 Optam » : ses généralistes et ses spécialistes ; fil d'Ariane « Médecins libéraux › Secteur 2 Optam ». |
| `secteur-3-specialistes-du-secteur` | Zoom sur les spécialistes du secteur 2 Optam : toutes leurs spécialités dans ce secteur (niveau final). |
| `specialite-1-specialistes` | Chemin par spécialité : zoom sur les spécialistes, case décochée. |
| `specialite-2-ophtalmologie` | Zoom sur l'ophtalmologie : ses trois secteurs, sans case ; le secteur 2 Optam sélectionné, avec sa fiche. |

# Styles de dessin — version 0.72.0

Dossier `styles/`, produit par `node outils/captures-styles.mjs` : ordinateur 1440 × 900, échelle 1, mouvement réduit, Chromium.

| Capture | Ce qu'elle montre |
|---|---|
| `ensemble-sobre-1440`, `ensemble-editorial-1440` | Vue d'ensemble dans les deux styles d'origine (sans changement). |
| `ensemble-contraste-1440` | Contraste élevé : blanc et noir purs, lignes de séparation en gris foncé, contours de 2 px sur les blocs et les boutons, flux plus opaques. |
| `ensemble-daltonisme-1440` | Daltonisme : palette d'Okabe et Ito (bleu, orange, vermillon, bleu ciel pour les financeurs). |
| `comparaison-contraste-1440` | Contraste élevé : comparaison 2021 → 2025, légende ouverte. |
| `comparaison-daltonisme-1440` | Daltonisme : même comparaison (brun-orangé : plus vite que les prix ; bleu : moins vite ; gris : comme les prix). |

# Captures — repère d'inflation (version 0.64.0)

Dossier `inflation/`, produit par `node outils/captures-inflation.mjs` (échelle 2, mouvement réduit). Ordinateur 1440 × 900 ; téléphone 390 × 844.

| Capture | Ce qu'elle montre |
|---|---|
| `fiche-evolution-1440`, `fiche-evolution-390` | Fiche des médecins libéraux, ligne « Évolution » : courbe en euros courants et ligne grise en pointillés « si la dépense avait suivi l'inflation », légende courte sous la courbe. |
| `infobulle-1440` | Infobulle de survol du même bloc : même courbe, même repère. |
| `fenetre-csbm-1440`, `fenetre-ondam-1440`, `fenetre-dcsi-1440` et leurs versions `-390` | Fenêtres « i » de la CSBM, de l’ONDAM et de la DCSi (version 0.66.0) : courbe du total 2021-2025 en euros courants (ONDAM : le réalisé), repère d’inflation et légende, au-dessus du graphique propre à la fenêtre. |
| `comparaison-1440`, `comparaison-390` | Bandeau de la comparaison 2021 → dernière année : dans la légende, croissance du total de la vue et inflation de la période (indice des prix à la consommation, Insee). |

## Maquettes de la version 0.70.0 (`maquettes-0.70/`)

Captures soumises à l'auteur avant la livraison de la refonte des filtres et de l'affichage (échelle 2) :

| Fichier | Contenu |
|---|---|
| `1-ordinateur-1440` | Barre d'outils en trois sections (« Filtrer », « Apparence », « Partager »), deux filtres actifs, bandeau de la vue (fil d'Ariane à gauche, filtres actifs en puces à droite), titre « Financeurs » détaillé (chevron ⌄), groupe de zoom discret avec le bouton de la barre d'outils (`?detail=fin&financeur=amc&destination=agg_salaires&entite=agg_med`). |
| `2-ordinateur-1440-barre-masquee` | Barre d'outils masquée : les filtres actifs restent dans le bandeau (`?financeur=menages&entite=agg_es_pub&isoler=1&detailler=1`). |
| `3-ordinateur-1440-exporter-tableau` | Menu « Exporter » ouvert, avec « Voir le tableau des flux » (`?financeur=menages`). |
| `4-telephone-390`, `5-telephone-390-panneaux` | Téléphone : bandeau de la vue (puces sous le fil d'Ariane), boutons « Filtres », « Apparence », « Exporter », panneaux « Apparence » et « Exporter » ouverts. |

# Documentation — version 0.72

Dossier `documentation-0.72/` : sommaire généré des pages de documentation et page « Versions » regroupée en étapes. Ordinateur 1440 × 900 ; téléphone 390 × 844.

| Capture | Ce qu'elle montre |
|---|---|
| `guide-1440` | Guide d’utilisation : sommaire collant à gauche, section en cours (« Filtres ») surlignée. |
| `guide-390-ferme`, `guide-390-ouvert` | Téléphone : ligne « Sommaire · section en cours » sous le bandeau figé, puis liste déroulée par-dessus le texte. |
| `versions-1440`, `versions-1440-etapes` | Versions : étapes avec période tirée du journal, résumé et détail repliable ; l’étape en cours est ouverte. |
| `versions-390` | Versions au téléphone. |
| `ecarts-1440` | Écarts et incohérences : rubriques et points (sous-sections repliables) dans le sommaire. |

# Documentation — version 0.73

Dossier `documentation-0.73/` : pages en chapitres et sections, sommaire à deux niveaux. Ordinateur 1440 × 900 ; téléphone 390 × 844.

| Capture | Ce qu'elle montre |
|---|---|
| `guide-1440` | Guide d’utilisation : chapitre « Détailler et filtrer » déplié, section « Filtres » en cours. |
| `limites-generales-1440` | Limites générales : quatre chapitres, un titre par point. |
| `sources-et-methodes-1440` | Registre des sources par organisme. |
| `ecarts-1440` | Écarts et incohérences : rubriques en chapitres, points en sections. |
| `lisez-moi-1440` | Lisez-moi en trois chapitres. |
| `guide-390-sommaire-ouvert` | Téléphone : bouton « Sommaire · Chapitre › Section », liste déroulée. |

# Glossaire — version 0.74

Dossier `glossaire-0.74/` : page « Glossaire » et infobulles des sigles. Ordinateur 1440 × 900 ; téléphone 390 × 844.

| Capture | Ce qu'elle montre |
|---|---|
| `glossaire-1440` | Glossaire : sommaire des chapitres et des entrées, entrée « CSBM » avec sa citation. |
| `glossaire-recherche-1440` | Recherche « secteur » en cours : entrées filtrées, nombre de résultats. |
| `fiche-infobulle-1440` | Fiche « Hôpitaux publics » : bulle du sigle CHU au survol. |
| `guide-infobulle-clavier-1440` | Guide d’utilisation : bulle d’un sigle au focus clavier. |
| `glossaire-390`, `glossaire-390-entree` | Téléphone : en-tête et recherche ; une entrée avec le sommaire « Chapitre › Entrée ». |

# Contacter l'auteur — version 0.74

Dossier `contact-0.74/`.

| Capture | Ce qu'elle montre |
|---|---|
| `contacter-1440`, `contacter-390` | Page « Contacter l’auteur » : trois chapitres (signaler un problème, en deux formulaires ; soumettre une idée ; autres demandes), sommaire. |
| `contacter-bug-1440` | « Quelque chose s’affiche mal » : informations techniques montrées avant l’envoi. |
| `fiche-signaler-1440` | Fiche « Hôpitaux publics », onglet « Sources » : lien « Signaler un problème ». |

# Glossaire — version 0.74.2

Dossier `glossaire-0.74/` (ajouts).

| Capture | Ce qu'elle montre |
|---|---|
| `glossaire-sommaire-replie-1440` | Sommaire : trois catégories, la première dépliée en rangée de lettres, aucune lettre ouverte. |
| `glossaire-lettre-c-1440` | Lettre « C » des sigles dépliée. |
| `glossaire-recherche-collee-1440` | Recherche collée sous le bandeau après défilement ; catégorie et lettre de l’entrée en cours dépliées. |
| `glossaire-390-recherche-collee`, `glossaire-390-sommaire` | Téléphone : recherche sous la ligne du sommaire ; sommaire ouvert, lettre en cours dépliée. |

Dossier `ipa-asalee/`, produit par `node outils/captures-ipa.mjs` (décembre 2026) : IPA libérales et repère Asalée, échelle 2, Chromium.

| Fichier | Contenu |
|---|---|
| `1-zoom-infirmiers-1440`, `-1024`, `-768`, `-390` | Zoom sur « Infirmiers (IDE) » : sous-bloc « IPA libérales » et « Autres soins infirmiers », aux quatre largeurs. |
| `2a-fiche-ipa`, `2b-fiche-ipa-evolution`, `2c-fiche-ipa-detail`, `2d-fiche-ipa-390` | Fiche du sous-bloc : texte à valider, série 2021-2025, flux ; téléphone. |
| `3-fiche-infirmiers-renvoi` | Fiche des infirmiers, onglet « Sources » : renvoi vers le point Asalée. |
| `4-ecarts-asalee-1440`, `4-ecarts-asalee-390` | Point Asalée de la page « Écarts et incohérences ». |
