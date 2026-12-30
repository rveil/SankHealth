# Journal des versions

Reconstitué à partir de l'historique git. La version courante est dans `data/site.json` ; la procédure de publication est dans `docs/mise-a-jour.md`. Les versions 0.2.0 ont été numérotées en parallèle par trois branches de travail (lots 1, 2 et 4), puis réunies en 0.3.0 et 0.4.0.

## 0.99.4 — 30 décembre 2026

Nouvelle vidéo de présentation (voix des plans 9 et 10 enregistrée par l’auteur, maquette validée).

- **Vidéo de présentation** : onze plans, deux minutes et quarante secondes, tournés sur le site actuel ; « Démo », « Thèmes » et « Explorer » présentés ensemble, et un plan nouveau sur la cartographie de l’offre.
- **Image de la vidéo** : nette dès le début de chaque vue, sans écran de chargement ; sous-titres calés sur la voix.
- **Légende** : le panneau est un peu plus large, la définition d’« Estimé » tient sur une ligne.
- Aucun montant ne change.
- **Tests** : 1 073.
- **À valider par l’auteur** : rien pour cette version.

## 0.99.3 — 30 décembre 2026

Une page n’affiche plus le mélange de deux versions (défaut signalé par l’auteur).

- **Après une publication** : le navigateur garde les fichiers du site dix minutes ; une page pouvait montrer l’ancienne mise en forme avec le nouveau numéro de version. Chaque page demande maintenant ses fichiers sous son propre numéro, et se recharge d’elle-même, une fois, si une version plus récente est en ligne. Rien n’est stocké dans le navigateur.
- Aucun montant ne change.
- **Tests** : 1 073. Un nouveau rejoue une publication entre deux visites.
- **À valider par l’auteur** : rien pour cette version. Voix des plans 9 et 10 de la vidéo à enregistrer.

## 0.99.2 — 30 décembre 2026

Pages de documentation : pied fixe, et « Versions » en onglets (demandes de l’auteur).

- **Pied des pages** : il reste visible en bas de l’écran au défilement, plus fin, comme celui du diagramme.
- **« Versions », par thème** : « Toutes les versions » garde le journal entier ; « Contenu », « Fonctionnalités », « Affichage » et « Documentation » en trient les lignes, chacune avec le numéro de sa version, qui y mène.
- **« Versions », étapes revues** : toujours huit, mais mieux réparties ; la dernière réunissait 49 versions. Trois étapes anciennes n’en font plus qu’une, et trois nouvelles vont de l’ergonomie aux exports.
- Aucun montant ne change.
- **Tests** : 1 070.
- **À valider par l’auteur** : rien pour cette version. Voix des plans 9 et 10 de la vidéo à enregistrer.

## 0.99.1 — 30 décembre 2026

Boutons du diagramme en haut (demande de l’auteur).

- **Télécharger, Partager, Plein écran, zoom et aide** : en haut à droite du diagramme, et non plus en bas ; les menus s’ouvrent vers le bas. Sur tablette et téléphone, ils restent dans leur bande, sous le dessin. Guide et Démo à jour.
- Aucun montant ne change.
- **Tests** : 1 067.
- **À valider par l’auteur** : rien pour cette version. Voix des plans 9 et 10 de la vidéo à enregistrer.

## 0.99.0 — 30 décembre 2026

Fiches des périmètres et indicateurs clés : tout télécharger, tout imprimer (demande de l’auteur).

- **Fenêtres « i » du bandeau** : à côté de la croix, les deux boutons de la fiche agrandie. « Télécharger » réunit la définition et tous les tableaux en un classeur Excel (un onglet par tableau) ou en JSON ; « Imprimer » met toutes les rubriques à la suite, sur des pages en portrait, avec leurs graphiques, leurs cartes et leurs sources. Pour les neuf entrées, « Pourquoi 3 agrégats ? » comprise.
- **Textes affichés** : des noms de scripts et de fichiers et un numéro de version restaient visibles dans quelques notes ; ils n’apparaissent plus, ni à l’écran ni dans les fichiers téléchargés.
- Aucun montant ne change.
- **Tests** : 1 067.
- **À valider par l’auteur** : rien pour cette version. Voix des plans 9 et 10 de la vidéo à enregistrer.

## 0.98.0 — 30 décembre 2026

Fiche agrandie et données de chaque graphique (demandes de l’auteur).

- **Fiche** : « Agrandir la fiche » remplace l’impression dans la fiche de droite et l’ouvre dans une fenêtre, comme celles des « i ». On y imprime la fiche et on télécharge tous ses tableaux d’un coup, en un classeur Excel (un onglet par tableau) ou en JSON. La fenêtre a son adresse, à partager.
- **Exports** : chaque graphique, courbe, carte et tableau a son bouton « Télécharger », dans les fiches, les fenêtres « i », « Explorer », la cartographie de l’offre et les pages de documentation. Données en Excel, CSV ou JSON ; image PNG ou SVG quand il y a un dessin. Valeurs brutes et non arrondies, unité dans l’en-tête, statut, sources et adresse de la vue.
- **Diagramme** : mêmes formats, dans le même ordre ; les données de la vue existent aussi en JSON. Dans le classeur, l’onglet « Nœuds » s’appelle « Blocs » et les pourcentages sont en points, comme dans le CSV.
- Aucun montant ne change.
- **Tests** : 1 064.
- **À valider par l’auteur** : rien pour cette version. Voix des plans 9 et 10 de la vidéo à enregistrer.

## 0.97.1 — 30 décembre 2026

Revue de cohérence : chaque page et chaque parcours relus face au site actuel (demande de l’auteur).

- **Vues** : le Lisez-moi, le Guide et le Glossaire présentent les six vues, « Professionnels » et « Établissements » comprises.
- **Méthode** : soins de longue durée hospitaliers hors de la CSBM dans le Glossaire, comme partout ailleurs (méthode de la DREES) ; clé des régimes d’assurance maladie décrite telle qu’elle est calculée ; répartition au prorata des financeurs présentée partout comme une convention ; classement d’Asalée signalé partout comme non publié.
- **Fonctions et noms** : fiabilité des années, cinq onglets de la fiche, neuf arbres d’« Explorer », bouton « Sources et méthodes » et page « Contacter l’auteur » décrits sous leur nom actuel.
- **Vocabulaire** : « bloc » et « case », et non plus « nœud » ni « tuile » ; mêmes définitions des trois statuts dans le Glossaire et le classeur exporté.
- **À propos** : conditions de réutilisation des rapports de la Commission des comptes de la sécurité sociale, lues sur son site.
- **Tests** : 1 057. Cinq nouveaux signalent une vue, un onglet ou un arbre oublié, et un nom cité qui n’existe plus.
- Aucun montant ne change.
- **À valider par l’auteur** : rien pour cette version. Voix des plans 9 et 10 de la vidéo à enregistrer.

## 0.97.0 — 30 décembre 2026

Deux postes de la DCSi détaillés dans leur fiche (demandes de l’auteur).

- **Frais de gestion, par type d’organisme** : Sécurité sociale, institutions de prévoyance, mutuelles et entreprises d’assurance, dans un même champ, en part des dépenses que chacun finance ; nature des frais des complémentaires, en part de leurs cotisations. L’avertissement de la DREES accompagne la comparaison. Fiches « Gouvernance du système de santé » (DCSi) et « Organismes complémentaires ».
- **Prévention, par nature** : prévention au travail, vaccination, dépistage, médecine scolaire, addictions… ; tableau complet de la DREES, qui comprend les fonds de l’Assurance Maladie sans les isoler ; un avertissement signale les actions qui passent d’un fonds aux remboursements ordinaires.
- **Explorer** : deux questions nouvelles ; « frais de gestion », « FNPEIS », « FLCA » et « médecine du travail » mènent à ces blocs. FNPEIS et FLCA entrent au glossaire.
- **Explorer, « Arborescences »** : la liste des périmètres comprend « Professionnels », qui y manquait, et suit l’ordre du bandeau ; le texte de sa fiche est rempli.
- Aucun montant du diagramme ne change.
- **Tests** : 1 052.
- **À valider par l’auteur** : rien pour cette version. Voix des plans 9 et 10 de la vidéo à enregistrer.

## 0.96.0 — 29 décembre 2026

Le bouton « Sources » devient « Sources et méthodes » (demandes de l’auteur).

- **Une colonne par étape du diagramme** : une seule ligne d’années au lieu d’une barre par année ; parts des montants officiels, calculés et estimés, dans les mots et les couleurs des fiches ; plus de légende à part.
- **Pourquoi une année est moins sûre** : un astérisque et une note, qui change au survol d’une année (données d’une autre année, compte provisoire).
- **Hypothèses** : celles qui touchent la vue et le bloc choisi, trois au plus par étape, avec le montant qui en dépend ; chacune dit ce qui manque et ce qui le remplace.
- **Fongibilité** : répartir l’argent d’un offreur comme l’ensemble de ses dépenses est une convention, expliquée sur la page « Sources et méthodes », et non plus une hypothèse, sauf pour les pharmacies, l’optique et le matériel médical. Dans « Professionnels », les transports sanitaires redeviennent « Calculé ».
- **Page « Sources et méthodes »** : chaque onglet commence par les mêmes hypothèses, toutes réunies ; liens dans les deux sens.
- **Statuts** : activités des cliniques, publiées par la DREES, et versements d’un financeur choisi à chaque famille d’offreurs, d’« Estimé » à « Calculé » ; emploi de l’argent en 2025, entièrement « Estimé », puisqu’il reprend la structure de 2024. Mêmes définitions des trois statuts dans la légende, le Lisez-moi et la page « Sources et méthodes ».
- Aucun montant ne change.
- **Tests** : 1 046.
- **À valider par l’auteur** : rien pour cette version. Voix des plans 9 et 10 de la vidéo à enregistrer.

## 0.95.1 — 28 décembre 2026

Relecture par l’auteur des derniers textes.

- **Infirmiers** : la question d’Explorer précise que les revenus des libéraux sont pris après charges et avant cotisations, et que les revenus moyens de la fiche sont nets de cotisations.
- **ONDAM** : les méthodes parlent des honoraires des professions médicales (médecins, chirurgiens-dentistes, sages-femmes), et non plus des « honoraires médicaux et dentaires ».
- **Hôpitaux** : le partage entre CHU, centres hospitaliers et ESPIC est expliqué en deux phrases.
- **Méthodes de calcul** : textes raccourcis pour les salaires, les cotisations patronales et les achats des hôpitaux, et pour les salaires par métier.
- **« Sources et méthodes » et fiches** : les repères internes du projet (numéros de version, noms de fichiers et d’outils) ne sont plus affichés.
- Aucun montant ne change.
- **Tests** : 1 044.
- **À valider par l’auteur** : rien pour cette version. Voix des plans 9 et 10 de la vidéo à enregistrer.

## 0.95.0 — 28 décembre 2026

Fin des corrections de la revue générale (accord de l’auteur).

- **Bouton Retour du navigateur** : une fenêtre ouverte (Explorer, « i », aide) se ferme d’abord, et la vue reste en place.
- **Démo** : après l’étape « Pathologies », qui montre 2024, les étapes suivantes retrouvent l’année choisie.
- **Statuts** : dans « Professionnels », tout est « Estimé », y compris les transports et l’optique, car la part des recettes qui rémunère les professionnels est toujours une hypothèse ; le partage d’un bloc au prorata des financeurs passe de « Calculé » à « Estimé ». Pour 2025, les deux étapes de cette vue sont notées comme reprenant les données d’une autre année.
- **Infirmiers** : la fiche explique pourquoi leur montant est plus élevé dans « Pathologies » et dans les honoraires de l’Assurance Maladie : les soins de longue durée ne sont pas dans la CSBM.
- **Fourchettes** : une décimale de plus quand les deux bornes s’écrivaient pareil.
- **Explorer** : l’année d’une pathologie est indiquée quand elle diffère de celle de la vue ; trois questions nouvelles, sur la rémunération des infirmiers, les déserts médicaux et le financement des établissements ; nouveau thème « Métiers et territoires ».
- **Petits écrans d’ordinateur** : en comparaison d’années, les limites se replient derrière « Limites » ; l’indication « Faites glisser… » devient une pastille qui s’efface.
- **Impression d’une comparaison** : une seule échelle de couleurs, légende entière.
- **Tests** : 1 042.
- **À valider par l’auteur** : rien pour cette version. Voix des plans 9 et 10 de la vidéo à enregistrer.

## 0.94.0 — 28 décembre 2026

Corrections issues de la revue générale du site, avant le tournage de la vidéo (accord de l’auteur).

- **Comparaison d’années** : dans « Professionnels », la référence porte le nom des rémunérations, et non plus celui de la CSBM, dont elle n’avait pas la croissance ; dans « Établissements », les flux sont colorés comme dans les autres périmètres. La phrase d’accompagnement suit la source de la vue (ONDAM) et ne parle plus de destinations là où il n’y en a pas (ONDAM, DCSi).
- **ONDAM** : les montants publiés ne sont plus précédés de « ≈ » ; chaque bloc et le financeur affichent leur montant ; le bloc « Soins de ville », partie du sous-objectif du même nom, devient « Honoraires, biologie, transports ».
- **Bouton « Sources »** : à droite de chaque barre, la part la plus grande, publiée ou estimée, dans sa couleur.
- **Couleurs et légende** : « Biens et importations » passe au cyan, pour ne plus se confondre avec « Biens médicaux » ; la légende reprend les noms du diagramme.
- **Explorer** : chercher un métier propose sa rémunération, salariés et libéraux ; un même bloc n’est proposé qu’une fois.
- **Fiche des médecins** : le tableau par secteur conventionnel tient dans la fiche.
- **Textes** : fenêtres « i » de la CSBM, de l’ONDAM et des établissements, et deux consignes de la démo, accordés aux dernières versions.
- **Vidéo** : au plan des statuts, le bloc survolé est de nouveau un bloc hachuré.
- **Tests** : 1 041.
- **À valider par l’auteur** : rien pour cette version. Voix des plans 9 et 10 de la vidéo à enregistrer.

## 0.93.0 — 28 décembre 2026

Chiffres plus fiables, et leur fiabilité dans le bouton « Sources » (demandes de l’auteur).

- **Bouton « Sources »** : la fiabilité des chiffres, en barres, par année et par étape du diagramme ; l’hypothèse principale des estimations de la vue, avec le montant qu’elle porte ; les sources. Elle remplace la carte au survol des années et le « i » placé à côté. Mêmes barres dans la rubrique « Sources » des fenêtres « i ».
- **ONDAM** : les soins de ville prennent les montants publiés chaque année par la Commission des comptes (honoraires, biologie, transports, produits de santé nets des remises, indemnités journalières) ; 2021 est calculé avec les taux d’évolution publiés. La vue d’ensemble est entièrement publiée ou calculée, au lieu d’un quart. Au zoom, le partage des honoraires entre praticiens et celui des établissements entre publics et privés restent estimés. « Soins de ville hors CSBM » réunit désormais les cotisations des praticiens prises en charge et les dépenses de crise.
- **Hôpitaux publics** : cotisations patronales et partage des autres achats lus dans leurs charges réelles (IGAS-IGF), au lieu d’hypothèses. Les cotisations pesaient trop : en 2025, 1,4 Md€ passe des prélèvements obligatoires aux salaires.
- **Établissements non lucratifs aux tarifs publics** : leur part est celle que publient les comptes de la santé, chaque année, au lieu d’une part fixe de 2022 : 12,9 Md€ en 2025, au lieu de 13,9.
- **Professionnels** : le partage des salaires entre métiers suit les effectifs de chaque année, et non plus ceux de 2023.
- **Évolution** : les destinations, les intermédiaires et les métiers ont leur courbe et leur croissance, avec le statut « Estimé » ; la comparaison d’années colore leurs flux, sauf entre 2024 et 2025, qui ont la même structure.
- **Tests** : 1 039.
- **À valider par l’auteur** : rien pour cette version ; les textes nouveaux sont validés. Voix des plans 9 et 10 de la vidéo à enregistrer.

## 0.92.0 — 28 décembre 2026

À quoi sert l’argent : une estimation propre à chaque année (demande de l’auteur).

- **CSBM et « Professionnels »** : la structure des dépenses de chaque offreur (salaires, revenus, achats, charges, impôts) est estimée avec les comptes de chaque année, de 2021 à 2024, et non plus avec ceux de 2023 pour toutes ; 2025, pas encore publiée, reprend 2024. Sources : Ésane de l’Insee (2021 à 2024), comptes de la santé et comptes des cliniques de la DREES, comptes des hôpitaux de l’IGAS et de l’IGF. L’année 2023 ne change pas. La crise sanitaire apparaît : en 2021, les revenus libéraux atteignent 44,9 Md€ au lieu de 39,0, avec les bénéfices des laboratoires et des pharmacies. Le partage des salaires hospitaliers entre métiers reste celui de 2023.
- **Fiabilité des chiffres** : donnée étape par étape, « Financeurs → Offreurs de soins » puis « Offreurs de soins → Destinations », au lieu d’un seul pourcentage qui comptait chaque euro deux fois. Même lecture dans « Professionnels » et « Établissements ».
- **Statuts** : dans « Professionnels », les financeurs et les biens médicaux passent d’« Officiel » à « Estimé » : leur montant est la part qui rémunère les professionnels.
- **Sources et méthodes** : entre « Principes » et « Indicateurs clés », un onglet par périmètre, avec les noms du diagramme. « Établissements et effectifs » devient « Établissements » (financement, nombre, capacités, activité et comptes) ; les effectifs et les densités passent dans « Professionnels ».
- **Tests** : 1 036.
- **À valider par l’auteur** : rien pour cette version ; les textes nouveaux sont validés. Voix des plans 9 et 10 de la vidéo à enregistrer.

## 0.91.0 — 28 décembre 2026

« Modes de financement », filtres des vues « Pathologies » et « Établissements », ventilation des hôpitaux année par année, fiabilité des chiffres (demandes de l’auteur).

- **Un seul nom, « Modes de financement »**, à la place de « Modes de paiement », « Activités » (CSBM zoomée sur les établissements) et « Règles de paiement » (périmètre « Établissements »). Dans la CSBM zoomée sur les établissements, la colonne montre leurs modes regroupés : mêmes noms, mêmes définitions et mêmes montants que dans le périmètre « Établissements », qui garde les activités.
- **Filtres** : « Pathologies » (pathologies, postes) et « Établissements » (financeurs, secteurs tarifaires, activités, modes de financement) ont leurs menus, pour croiser plusieurs blocs, « Cancers » et « Médicaments » par exemple. Les menus ne proposent que les blocs qui ont un montant avec les autres filtres et le zoom ; la fiche rappelle le montant du bloc dans la vue filtrée.
- **Pathologies** : la colonne des groupes détaillée et le zoom sur un bloc ne dépassent plus le bas du cadre.
- **Textes** : une seule définition d’ex-DG et d’ex-OQN, dans le diagramme et dans le schéma de la fenêtre « i » ; note des venues d’un jour réécrite.
- **Filtres, tous périmètres** : les menus n’offrent plus de choix sans résultat ; menu « Métiers » dans « Professionnels » ; bouton « Tout retirer » ; part, statut et rappel dans la fiche identiques partout ; montant voté de l’ONDAM masqué dans une vue filtrée.
- **Hôpitaux publics et privé non lucratif** : l’activité et le mode de financement sont estimés avec les données de chaque année, et non plus avec la structure de 2024 pour toutes : annexes 6 des PLFSS 2025, 2026 et 2027, annexe 3 du PLACSS 2025, rapport IGAS-IGF de 2025 (pour 2021) ; 2022, sans source, est la moyenne de 2021 et de 2023. Correction en même temps : les dotations des cliniques, retirées jusque-là des séjours des hôpitaux, le sont de leurs dotations. En 2024, les tarifs des séjours gagnent 2,9 Md€, surtout aux dépens des produits en sus (−1,1) et des missions d’intérêt général et urgences (−1,3) ; l’écart inexpliqué avec les comptes de la santé passe de 1,9 à 0,5 Md€.
- **Fiabilité des chiffres** : au survol d’une année, part des montants du diagramme publiés ou calculés, estimés avec des données de l’année, estimés avec celles d’une autre année ; toutes les années dans la rubrique « Sources » des fenêtres « i » (bouton « i » à côté des années).
- **Statuts** : en CSBM et en DCSi, les familles « Établissements de santé » et « Soins de ville », sommes de montants publiés, passent d’« Estimé » à « Calculé ».
- **Ruptures de série** : trait vertical sur les courbes des modes de financement et des activités des établissements, et des médecins à expertise particulière ; période grisée sur les séances du secteur ex-OQN ; mot « rupture » sur les courbes de la cartographie.
- **Tests** : 1 030.
- **À valider par l’auteur** : rien pour cette version ; les textes nouveaux sont validés. Voix des plans 9 et 10 de la vidéo à enregistrer.

## 0.90.2 — 28 décembre 2026

Libellés de la CSBM zoomée sur les établissements de santé.

- **Diagramme** : même règle que le périmètre « Établissements » (0.90.1) pour le zoom sur les établissements, les hôpitaux publics, le privé non lucratif et les cliniques : chaque bloc garde la place de son nom et de son montant, sauf dans les colonnes trop fournies pour l’écran.
- **Tests** : 1 017.
- **À valider par l’auteur** : rien pour cette version. Voix des plans 9 et 10 de la vidéo à enregistrer.

## 0.90.1 — 28 décembre 2026

Libellés du périmètre « Établissements ».

- **Diagramme** : chaque bloc garde la place de son nom et de son montant ; ceux des petits blocs (ménages, État et collectivités locales, cures thermales, forfaits de cure) étaient tassés ou masqués.
- **Tests** : 1 016.
- **À valider par l’auteur** : rien pour cette version. Voix des plans 9 et 10 de la vidéo à enregistrer.

## 0.90.0 — 28 décembre 2026

Établissements de santé : comment ils sont payés (demandes de l’auteur).

- **Périmètre « Établissements »** : la case ouvre un diagramme en euros, du financeur au secteur tarifaire (ex-DG, ex-OQN), à l’activité et à la règle de paiement. Mêmes montants que la famille « Établissements de santé » de la CSBM. La structure du secteur ex-DG est estimée : celle des financements de 2024, pour toutes les années.
- **Bandeau** : « Par métier » devient « Par offreurs de soins », avec « Professionnels » et « Établissements » ; la case « Établissements » affiche leur financement et leur nombre.
- **Colonne « Modes de paiement »** : nouveau nom de « Modes de rémunération ». Elle s’ouvre aussi sur les hôpitaux publics et, sous le nom « Activités », sur l’ensemble des établissements.
- **Rubrique « Activité »** de la fenêtre des établissements : deux graphiques (qui fait quoi ; évolution par secteur tarifaire), en journées, séjours, venues d’un jour ou lits et places ; les tableaux restent dessous, repliés. Rupture de déclaration des séances du secteur ex-OQN signalée.
- **Glossaire** : USLD.
- **Tests** : 1 014.
- **À valider par l’auteur** : rien pour cette version ; les textes nouveaux sont validés. Voix des plans 9 et 10 de la vidéo à enregistrer.

## 0.89.0 — 26 décembre 2026

Vue ONDAM sur toute la largeur ; réglages des cartes (premières demandes préparées dans le mode éditeur).

- **ONDAM** : les postes et les sous-objectifs, tassés dans la moitié gauche, occupent toute la largeur du dessin ; les libellés des postes ne sont plus coupés sur grand écran.
- **Cartes** : « Effectifs », premier bouton, est l’indicateur par défaut des professionnels, à la place de la densité. La page rouvre ensuite sur le dernier onglet et les derniers réglages choisis pendant la visite, y compris après « précédent » ou après la démo ; rien n’est gardé d’une visite à l’autre.
- **Vidéo** : textes des plans 9 et 10 revus.
- **Tests** : 996.
- **À valider par l’auteur** : rien pour cette version. Voix des plans 9 et 10 de la vidéo à enregistrer.

## 0.88.1 — 25 décembre 2026

Mode éditeur : mot de passe choisi par l’auteur.

- **Mode éditeur** : l’empreinte du mot de passe de l’auteur remplace celle du mot de passe provisoire.
- **Tests** : 994.
- **À valider par l’auteur** : rien pour cette version. Voix des plans 9 et 10 de la vidéo à enregistrer.

## 0.88.0 — 25 décembre 2026

Correction de la vue « Professionnels » détaillée ; accès au mode éditeur (demandes de l’auteur).

- **Colonne des métiers détaillée** : les accolades « Salaires » et « Revenus libéraux » couvraient chacune toute la colonne, et leurs noms et montants se superposaient. L’accolade réunit désormais un métier, avec son montant total ; dessous, ses blocs s’appellent « Salariés », « Libéraux », « Hospitaliers », « Cliniques » ou « Cabinets ». Plus aucun nom n’est coupé.
- **Mode éditeur** : une icône discrète au pied de chaque page l’ouvre ; un mot de passe est demandé, y compris par l’adresse. Le site n’en garde qu’une empreinte, et le volet permet d’en choisir un autre.
- **Tests** : 994, dont un qui refuse deux libellés superposés dans les colonnes de droite.
- **À valider par l’auteur** : rien pour cette version. Voix des plans 9 et 10 de la vidéo à enregistrer.

## 0.87.0 — 24 décembre 2026

Pyramide des âges des professionnels de santé (demande de l’auteur).

- **Rubrique « Démographie »** de la fenêtre « i » des professionnels : pyramide par âge et par sexe, France entière, pour dix-huit professions, avec le mode d’exercice et, pour les médecins, la spécialité ; année au choix, défilement des années, contour en pointillés de l’année de comparaison ; part des femmes, part des 60 ans ou plus, effectif et âge moyen ; tableau des données ; réglages dans l’adresse.
- **La carte** passe dans une rubrique « Cartographie » ; les anciens liens qui portent un réglage de carte y mènent.
- **Données** : fichiers de la DREES par tranche d’âge et par sexe (RPPS depuis 2012 pour les médecins, chirurgiens-dentistes, pharmaciens et sages-femmes ; années plus courtes pour les autres ; infirmiers et aides-soignants par le SNDS agrégé et la Base Tous salariés). Kinésithérapeutes 2024 écartés, leur répartition par âge étant incomplète ; répertoire ADELI non repris.
- **Tests** : 993.
- **À valider par l’auteur** : rien pour cette version ; les textes nouveaux sont validés. Voix des plans 9 et 10 de la vidéo à enregistrer.

## 0.86.0 — 24 décembre 2026

Pictogrammes sur les onglets, démo élargie et état de la démo visible (demandes de l’auteur).

- **Pictogrammes** : dans les fenêtres « i » et dans la fiche, chaque onglet annonce ce qu’il contient (carte, courbe, graphique, schéma, tableau), avant de l’ouvrir ; les cartes ont pour pictogramme la silhouette de la France ; un test compare l’annonce au contenu dessiné.
- **Démo générale** : treize vues au lieu de huit, textes raccourcis ; elle montre en plus la fiche et ses onglets, la fenêtre d’un indicateur, les métiers, la cartographie de l’offre et la recherche ; barre d’avancement sur la carte de lecture.
- **Démo en cours** : son bouton passe en bleu, avec une croix qui la quitte ; ouvrir « Explorer », « Thèmes », « Cartographie de l’offre » ou la vidéo y met fin, comme la touche « / ».
- **En-tête** : « Thèmes » passe avant « Explorer ».
- **Page des cartes** : « Retour au diagramme » à droite, à la place du bouton qui ouvre la page.
- **Tests** : 989.
- **Relecture** : les quinze textes nouveaux sont validés par l’auteur ; plus aucun texte en attente.
- **À valider par l’auteur** : rien pour cette version. Voix des plans 9 et 10 de la vidéo à enregistrer.

## 0.85.0 — 24 décembre 2026

Mode éditeur pour préparer les demandes d’évolution (demande de l’auteur) ; relecture de la 0.84.

- **Mode éditeur** : `?edition` ajouté à l’adresse d’une page pose un repère sur chaque composant et ouvre un volet ; un clic sur un repère, ou sur un élément visé, ouvre une demande ; la liste se copie avec, pour chaque demande, le repère, l’adresse exacte de la vue, la taille de la fenêtre et la version. Un index de tous les écrans y conduit directement. Il ne modifie pas le site, n’envoie rien et n’écrit rien dans le stockage du navigateur ; il n’est chargé que sur demande.
- **Relecture** : les trois passages de la 0.84 sont validés ; plus aucun texte en attente.
- **Vidéo** : découpage adapté à l’interface actuelle, onze plans dont un nouveau sur la cartographie ; la vidéo publiée reste l’ancienne jusqu’au nouvel enregistrement.
- **Tests** : 986.
- **À valider par l’auteur** : rien pour cette version. Voix des plans 9 et 10 de la vidéo à enregistrer.

## 0.84.0 — 24 décembre 2026

Cartes : une seule liste de types d’établissement, tableau des évolutions en Tendance (demandes de l’auteur).

- **Établissements** : une liste unique « Type d’établissement », rangée par statut juridique avec les tarifs précisés, remplace les filtres « Catégorie » et « Statut juridique », dont la plupart des combinaisons étaient vides ou sans effet ; choisir un type montre ses sous-types en camemberts, courbes et tableau ; « Détailler par » reste possible par activité ; les liens de la 0.83 ouvrent le type équivalent.
- **Professionnels, Tendance** : tableau à droite de la carte, année par année, avec la densité, l’évolution sur un an, l’évolution cumulée depuis le début de la période et la moyenne annuelle ; il suit le territoire choisi.
- **Page des cartes** : un « i » après le titre de chaque onglet ouvre la fenêtre de l’indicateur par-dessus la carte ; Échap la ferme sans quitter la page.
- **En-tête** : « Thématiques » devient « Thèmes » ; « Cartes » passe après et devient « Cartographie de l’offre » (« Cartes » sur un petit écran) ; « Vidéo de présentation » s’écrit « Vidéo » en deçà de 1 600 pixels ; la page prend le titre « Cartographie de l’offre de soins ».
- **Dessin** : les disques d’une seule part ont la même teinte que les secteurs.
- **Tests** : 981.
- **À valider par l’auteur** : notes « types » et « lecture » de la carte des établissements, liste du Guide sur les cartes. Vidéo de présentation à réenregistrer à la fin des chantiers.

## 0.83.1 — 24 décembre 2026

Relecture des textes de la 0.83 par l’auteur : plus aucun passage en attente de validation.

- **Notes des cartes** : lecture et échelle réécrites plus court, pour les professionnels et les établissements ; « Détailler par » est un choix du lecteur, sauf quand un filtre l’impose.
- **Guide** : « Carte de l’offre de soins » en liste.
- **Tests** : 978.
- **À valider par l’auteur** : rien pour cette version. Vidéo de présentation à réenregistrer à la fin des chantiers.

## 0.83.0 — 24 décembre 2026

Cartes de l’offre de soins mises en avant et détaillées ; schéma des statuts et des tarifs ; bandeau (demandes de l’auteur).

- **Page « Carte de l’offre de soins »** : cartes des professionnels et des établissements en pleine largeur, par le bouton « Cartes » de l’en-tête ou « Agrandir » dans les fenêtres « i » ; mêmes composants que les fenêtres ; tous les réglages des cartes passent dans l’adresse.
- **Professionnels** : « Effectifs » au pluriel ; en mode « Ensemble », camemberts et courbes par mode d’exercice (libéral ou mixte, salarié), en effectifs et en densité.
- **Établissements** : courbes par type d’établissement ; réglage « Détailler par » (type d’établissement ou activité : MCO, SMR, psychiatrie, USLD) pour les camemberts, les courbes et le tableau ; le statut juridique « Tous » s’affiche de nouveau.
- **Territoire choisi** : ses propres nombres, sur un axe à sa mesure, pour les effectifs, les établissements et les lits (la base 100 est supprimée) ; axe commun et France entière en pointillé pour les densités.
- **Définition des établissements** : tableau croisé du statut juridique et de l’échelle tarifaire (ex-DG, ex-OQN), les ESPIC à cheval ; définition et nombre au survol, au clavier et au toucher ; nombres recoupés chaque année avec la carte et la SAE.
- **Bandeau** : un « i » après chaque titre, à la place de celui de la bande bleue ; « Établissements » ouvre les autres indicateurs clés.
- **Démo** : la pastille « À essayer » évite les autres commandes sur toute son oscillation.
- **Tests** : 978.
- **À valider par l’auteur** : textes de lecture et de bornes des deux cartes, paragraphe « Carte de l’offre de soins » du Guide. Vidéo de présentation à réenregistrer à la fin des chantiers.

## 0.82.1 — 24 décembre 2026

Relecture des textes de la 0.82 par l’auteur : plus aucun passage en attente de validation.

- **Textes corrigés** : champ de l’ADELI (la limite de 62 ans est celle des tableaux de la DREES, non du répertoire) ; importations (part importée par type de bien : comptes nationaux de l’Insee pour les médicaments, avis du CESE de 2015 pour les dispositifs médicaux et les consommables) ; étape « Les revenus libéraux » de la démo ; note des Professionnels (« Salaires bruts et revenus libéraux avant cotisations ») ; « Ne comprend pas » des Professionnels ; place du bloc des ménages dans la fenêtre Reste à charge.
- **Guide** : « Sélection et zoom » réécrit en deux listes courtes ; mentions des versions passées retirées (elles restent dans ce journal).
- **Relecture** : les 25 passages de la 0.82 et les libellés de champ de l’onglet Effectifs sont validés ; les mentions « texte provisoire » correspondantes disparaissent.
- **Tests** : 964.
- **À valider par l’auteur** : rien pour cette version. Vidéo de présentation à réenregistrer à la fin des chantiers.

## 0.82.0 — 21 décembre 2026

Fenêtre « i » au gabarit commun, documentation en bande collante, champ des répertoires corrigé (demandes de l’auteur).

- **Fenêtre « i »** : rubriques dans un ordre commun (Définition, contexte, chiffres clés, évolution, comparaisons, détail, Sources), aux noms parlants, déclarées une seule fois (src/rubriques-info.js) pour la fenêtre, l’adresse et le Plan du site ; surtitre de la famille du bandeau ; « Pourquoi 3 agrégats ? » en Explication (schéma de recouvrement sous le texte) et Sources ; « Part des complémentaires » pour le reste à charge ; Évolution : courbe et tableau de ses chiffres ; « Méthode et sources » devient « Sources » ; anciennes adresses redirigées. Section « Dans le diagramme » pour cinq indicateurs, montants lus dans les données.
- **Démographie des professionnels** : en Tendance, plus de volet, le territoire choisi est mis en évidence ; en Effectif et Densité, axe vertical identique quel que soit le territoire ; échelle de couleurs commune aux départements et aux régions (aussi pour la densité des établissements).
- **Documentation** : titre et onglets en bande collante sur toute la largeur, sur le fond de la page, sous le bandeau blanc des pages ; menu des chapitres dessous, toujours visible ; arborescence commune page, onglets, chapitres, sections ; Lisez-moi, Limites, Plan du site et Contact en onglets ; menu du Glossaire en liste des sigles et termes (plus de lettres) ; recherche du Glossaire non collée au téléphone.
- **Effectifs** : d’après la note « Lisez-moi » de la DREES (p. 3-4), les professions à ordre (médecins, chirurgiens-dentistes, sages-femmes, pharmaciens, masseurs-kinésithérapeutes, pédicures-podologues) sont comptées en activité, les professions paramédicales sans ordre passées au RPPS en octobre 2024 (orthophonistes, orthoptistes…) en exercice ; libellés de champ et phrases sur les répertoires corrigés en conséquence (la 0.81 étendait à tort « en exercice » aux pédicures-podologues).
- **Revenus avant cotisations** : la tuile Professionnels et le Guide ne rangent plus les cotisations des libéraux dans les prélèvements obligatoires ; l’ancien lien vers « cotisations des libéraux » ouvre les revenus libéraux.
- **Relecture** : la marque « <champ>_a_valider » ne recopie que son champ dans le document de relecture.
- **Tests** : 964.
- **À valider par l’auteur** : 25 passages du document de relecture (dont « Dans le diagramme » et les phrases sur les répertoires) ; libellés de champ « en activité » / « en exercice » écrits dans src/effectifs.js, hors du document de relecture. Vidéo de présentation à réenregistrer à la fin des chantiers.

## 0.81.0 — 20 décembre 2026

Revenus libéraux avant cotisations, retouches d’ergonomie, documentation en onglets et relecture (demandes de l’auteur).

- **Revenus libéraux avant cotisations** : les cotisations sociales personnelles des libéraux sont rattachées à leurs revenus, comme les salaires bruts le sont pour les salariés ; la destination « cotisations des libéraux » disparaît ; le périmètre « Professionnels » et les prélèvements obligatoires changent en conséquence ; les repères DREES de revenu libéral moyen, nets de cotisations, portent un encart ; sous-titre « Professionnels » raccourci.
- **Ergonomie** : la colonne des offreurs se détaille d’un seul cran (familles ↔ blocs) ; au niveau le plus fin, le second clic ne fait plus rien et « Revenir » disparaît ; « 2025 (prov.) » dans le bouton de l’année, qui ne décale plus la rangée ; le « i » des indicateurs clés suit le nom de la case.
- **Documentation** : Données, Guide, Écarts et Glossaire en onglets, avec recherche sur toutes les entrées du Glossaire ; dates admises dans les textes du bandeau ; colonnes d’activité aux noms courts du lexique.
- **Effectifs** : note « Lisez-moi » de la DREES versée aux sources (extraction du RPPS 2024 au 30 septembre, ADELI limité aux moins de 62 ans, paramédicaux comptés « en exercice » au RPPS) et rappelée dans le champ des blocs de l’onglet Effectifs.
- **Relecture** : document et outil de relecture des textes à valider ; décisions de l’auteur appliquées (159 passages validés).
- **Tests** : 955.
- **À valider par l’auteur** : 19 passages du document de relecture (dont les phrases sur le champ des répertoires) ; libellés de champ « Personnes en activité » des paramédicaux passés au RPPS. Vidéo de présentation à réenregistrer à la fin des chantiers.

## 0.80.0 — 20 décembre 2026

Familles d’offreurs, ergonomie, lexique et documentation réorganisée (demandes de l’auteur, revue d’ergonomie).

- **Familles d’offreurs** : nouveau premier niveau de la colonne des offreurs, « Établissements de santé », « Soins de ville » (transports compris, comme dans l’ONDAM) et « Biens médicaux », sommes exactes des blocs ; toutes les vues commencent au niveau le plus élevé ; le titre de colonne détaille d’un cran (familles, blocs, détail) ; « Postes de dépenses » (ONDAM), « Groupes de pathologies » et « Métiers » deviennent cliquables ; fiches des familles ; blocs hors CSBM laissés à part en DCSi et en ONDAM.
- **Établissements** : le périmètre est supprimé (doublon du zoom) ; une case « Établissements » rejoint les indicateurs clés (nombre d’établissements, lits et places) et ouvre sa fenêtre ; la famille du bandeau redevient « Par métier ».
- **Ergonomie** : le fil d’Ariane remplace la consigne (le dessin ne bouge plus à la sélection) ; pastille d’action au survol (« Voir la fiche », « Zoomer », « Revenir ») ; colonne de la fiche réservée dès 1 024 px, avec un mode d’emploi tiré de l’aide ; filtres résumés dans la barre d’outils avec leur dénominateur ; annonces pour les lecteurs d’écran ; toucher au téléphone ; démo sans chevauchement ; liens du pied de page agrandis ; onglet du périmètre raccordé à la bande sans filet ; bande du périmètre à sa place en plein écran.
- **Fiches** : financement et composition des familles en barre empilée à 100 % ; section « Ce que finance ce bloc » pour les financeurs ; onglet Essentiel : texte replié avec « Lire la suite », puis chiffres ; espacement des sections harmonisé.
- **Lexique unique** (data/lexique.json) : nom long, nom court, formes et synonymes de chaque entité, test qui refuse les variantes ; forme courte dans les questions là où le nom long est lourd (« des cliniques (tarifs privés) ») ; légende « Hospitalisation privée » ; la recherche « cliniques privées » propose le bloc.
- **Documentation** : barre et pied de page réorganisés (Lisez-moi · Guide | Méthodes · Données · Limites · Écarts | Glossaire · Plan du site | Versions · À propos · Contact) ; Sources et méthodes en sous-onglets ; nouvelles pages « Plan du site » et « Cartographie des données » (diagramme de flux, tableau filtrable) ; registre des sources sans source inutilisée ; intitulés exacts des comptes de la CCSS cités entre guillemets, « Assurance Maladie » ailleurs.
- **Tests** : 944.
- **À valider par l’auteur** : textes nouveaux (familles, mode d’emploi, Guide, plan du site, cartographie, définition de la case Établissements) ; formes courtes des questions ; note de la famille « Soins de ville » en ONDAM. Vidéo de présentation à réenregistrer à la fin des chantiers.

## 0.79.0 — 20 décembre 2026

Bandeau et fenêtre « i » refondus ; contenus ajoutés (demandes de l’auteur).

- **Bandeau** : familles en panneaux séparés, intitulés soulignés ; plus de pastilles : libellés en petites capitales, à l’accent pour le périmètre choisi ; la case entière est le bouton, l’état choisi est dit par l’onglet bleu seul ; un seul « i », celui du périmètre choisi, dans la bande du sous-titre, avec le lien « Tout savoir sur ce périmètre » ; le dépliant « En savoir plus » est remplacé par la rubrique Définition. Reste à charge et Importations : la case ouvre leur fenêtre.
- **Fenêtre « i »** : indicateurs en colonne à gauche dès 900 px (onglets en deçà), rubriques en haut (Définition, données propres à chaque indicateur, Méthode et sources) ; l’adresse retient la rubrique ; accès depuis l’onglet Sources des fiches et depuis le Guide.
- **Contenus** :
  - fiches des médecins (onglet Détail) : prescriptions par poste (data.ameli, base de remboursement, repère hors champ) et dépassements d’honoraires par spécialité 2021-2025 ; rapprochement des honoraires des spécialistes (Assurance Maladie / DREES, cabinet et clinique) ; rémunérations perçues en clinique ;
  - fiches des offreurs (onglet Évolution) : structure du financement 2021-2025 ;
  - fiches Sécurité sociale et ONDAM : comptes de la branche maladie (CCSS) ; fiche des complémentaires : taxe de solidarité additionnelle (part affectée à la branche maladie) ;
  - fiches hospitalières : situation financière des hôpitaux publics et des cliniques lucratives (DREES, Les établissements de santé 2026, fiches 25 et 26, résultats publiés) ;
  - fenêtre Reste à charge : reste à charge après complémentaire par poste et dixième de niveau de vie (DREES, fiche 14) ;
  - fenêtre DCSi : comparaisons internationales (DREES, comptes de la santé 2026, fiches 29 et 30 : dépense par habitant en PPA, financement public, ménages, soins de longue durée, reste à charge par habitant) ;
  - fenêtre Établissements : activité hospitalière par catégorie (SAE 2021-2025), recoupée avec la fiche 03 de la DREES.
- **Sources** : part du PIB par pays et reste à charge selon le revenu repris des tableurs officiels de la DREES à la place des lectures de graphiques.
- **Tests** : 900 (rubriques de la fenêtre, clavier, contrastes, règle de champ des nouveaux repères, recoupements).
- **À valider par l’auteur** : textes nouveaux (encarts des repères, notes, libellés des rubriques) ; lisibilité des petites capitales du bandeau ; écart SAE / PMSI des séjours MCO (classement des séjours de 0 jour, hypothèse) ; séances et HAD non recoupées. Vidéo de présentation à réenregistrer.

## 0.78.0 — 20 décembre 2026

Offreurs de soins : professionnels et établissements, effectifs étendus, refonte des rangées du haut (demandes de l’auteur).

- **Bandeau** : famille « Par offreur de soins » avec deux cases, « Professionnels » (rémunération par métier) et « Établissements » (hôpitaux et cliniques) ; huit cases de même largeur ; sous 1 280 px, une seule ligne de détail par case (part du PIB et montant par habitant dans la fenêtre « i »).
- **Rangées du haut** : commandes (bandeau et barre d’outils) sur la teinte, lecture sur blanc ; sous-titre du périmètre sur une ligne entre le bandeau et la barre, avec « En savoir plus » ; case active reliée au sous-titre en onglet ; fil d’Ariane, filtres actifs et comparaison en bandes bleues « état de la vue » ; années en contrôle segmenté à droite de la barre ; commandes à contour contrasté (3:1) ; Couleur des flux, Style, Légende et Sources dans la rangée de lecture ; groupe flottant en trois groupes (Diffuser, Affichage, Naviguer) avec Télécharger, Partager et Plein écran.
- **Vue Professionnels** : terminologie « Professionnels », colonnes « Lieu et mode d’exercice » et « Métiers (tous modes d’exercice) » ; fenêtre « i » en vues liées : filtres (profession, mode d’exercice, effectif, densité ou tendance, période), carte des départements et régions (effectif en cercles proportionnels, densité et tendance en dégradés continus bornés aux centiles, couleurs du mode d’exercice), courbe France entière et territoire cliqué, tableau ; séries de la DREES depuis 2012, situation au 1er janvier.
- **Périmètre Établissements** : soins hospitaliers de la CSBM (mêmes montants que la vue CSBM) ; fenêtre « i » : nombre d’établissements, lits et places, lits et places pour 1 000 habitants, par catégorie, département et année (SAE 2021-2025), catégories alignées sur les blocs, filtre par statut juridique.
- **Blocs privés selon le financement** (étude sur le statut juridique) : « Privé non lucratif aux tarifs publics (surtout ESPIC, dont CLCC) » et « Cliniques et autres privés aux tarifs privés », découpage ex-DG / ex-OQN des comptes de la santé ; effectifs SAE recalculés sur le même découpage ; ligne « dont non lucratifs aux tarifs privés » (DREES, montant publié) dans la fiche des cliniques ; entrées « ex-DG » et « ex-OQN » au glossaire ; clés de répartition des salaires des cliniques par métier recalculées (totaux inchangés).
- **Onglet Effectifs** : étendu aux périmètres ONDAM, DCSi, Professionnels et Établissements et à 66 offreurs (spécialités, auxiliaires, audioprothésistes, IPA, taxis, groupes de cliniques, structures d’exercice coordonné et centres de santé en nombre, soins de longue durée, grossistes) ; source publique la plus proche, avec un encart « Champ différent du bloc » ; règle de champ déclarée et testée pour les onglets Effectifs et Détail ; RPPS au 1er janvier de l’année suivante partout ; unité dans l’en-tête quand elle est unique. Rémunérations perçues en clinique par les médecins dans l’onglet Détail.
- **Tests** : 870 (règle de champ sur tous les périmètres, sous-titres sur une ligne, contrastes, carte, établissements, conservation des totaux).
- **À valider par l’auteur** : textes nouveaux (sous-titres des périmètres, 37 encarts, libellés des blocs privés, fiches, Guide, démo) ; classement des établissements à tarif d’autorité ou « autres » et des lucratifs financés par dotation ; part du personnel médical dans les salaires des cliniques (16,2 % → 8,8 %) ; corps de 10 px des détails du bandeau entre 1 024 et 1 100 px ; « cliniques privées » encore employé dans quelques questions de la démo et de la recherche ; chiffres fragiles (IPA, grossistes, unités de soins de longue durée, groupes de cliniques) ; avis juridique sur les conditions d’utilisation de la FNCS. Vidéo de présentation à réenregistrer.

## 0.77.0 — 20 décembre 2026

Onglet « Effectifs » des fiches des offreurs, revu à la demande de l’auteur.

- **Effectifs du bloc cliqué** : chaque fiche montre l’effectif propre du bloc (médecins libéraux, généralistes, spécialités du RPPS, professions paramédicales ; hôpitaux publics, CHU et CHR, centres hospitaliers, CHU nommés dont l’AP-HP, non lucratifs, CLCC, cliniques), et non plus celui du regroupement.
- **Une seule année, celle de la vue** : situation de fin d’année (RPPS au 1er janvier suivant, SAE en moyenne de l’année, praticiens libéraux de la SAE au 31 décembre, SNDS en décembre) ; l’année publiée la plus proche est signalée quand l’année choisie manque.
- **Libéraux** : libéraux exclusifs, exercice mixte, ensemble et densité quand elle est publiée.
- **Établissements** : nombre d’établissements, salariés par profession en équivalents temps plein, praticiens libéraux (tableau omis quand il n’y en a aucun). Les fiches hospitalières précisent que l’activité libérale des praticiens hospitaliers salariés n’est pas publiée par établissement.
- **Champ** : le bloc « Centres hospitaliers » inclut psychiatrie publique, soins de longue durée et hôpitaux d’instruction des armées ; une phrase signale l’écart de champ entre effectifs et montant du bloc (soins de longue durée hors CSBM, hôpitaux des armées répartis au prorata, non lucratifs ex-OQN comptés avec les cliniques).
- **Pas d’onglet** quand aucune source ne correspond exactement au bloc (IPA, groupes de cliniques, tranches de CH, MEP, taxis, audition, autres professions, orthopédie, radiothérapie, imagerie).
- **Tests** : effectifs par bloc et par année, parties égales au tout, champs, absence d’onglet sans source.
- **À valider par l’auteur** : phrases d’écart de champ, notamment la répartition de la part des hôpitaux des armées ; inclusion ou non des budgets annexes des USLD dans les produits de l’assurance maladie de l’ATIH (sans effet sur le montant affiché).

## 0.76.1 — 19 décembre 2026

- **Bandeau** : les sept cases (CSBM, ONDAM, DCSi, Pathologies, Professions, reste à charge, importations) ont la même largeur ; le bloc « Année » reste plus large (demande de l’auteur). Hauteur inchangée ; entre 1 101 et 1 399 px, le sous-titre des agrégats cède la place à la part du PIB.
- **Tests** : largeurs égales à 1 920, 1 440, 1 280 et 1 024 px, hauteur du bandeau, aucun recouvrement.
- **À valider par l’auteur** : à 1 024 px, « Reste à charge » passe sur deux lignes.

## 0.76.0 — 19 décembre 2026

Périmètre « Professions » et effectifs (demandes de l’auteur).

- **Périmètre « Professions »** : nouvelle case dans un groupe « Par métier » du bandeau. Le diagramme ne montre que la rémunération des professionnels, salaires et revenus libéraux, aux mêmes montants que les destinations « Salaires » et « Revenus libéraux » de la CSBM : à gauche, la part de chaque financeur et de chaque offreur qui y va, au prorata ; à droite, douze groupes de professions. Le zoom distingue salariés et libéraux, puis les sous-professions. Les salaires des cliniques, officines, laboratoires et du personnel médical hospitalier sont répartis par profession par estimation (statut « estimé ») ; les salariés des centres de santé restent « non répartis ».
- **Fiches des professions** : rôle, repères publiés (effectifs RPPS, revenu libéral moyen de la DREES, revenu des médecins de la CARMF, salaire hospitalier moyen), méthode des clés et sources.
- **Carte** : dans la fenêtre « i » des professions, densité de professionnels pour 100 000 habitants par département ou par région, selon la profession, le mode d’exercice et l’année, avec un tableau équivalent ; fond de carte de l’IGN intégré au site.
- **Onglet « Effectifs »** dans les fiches des offreurs (vue CSBM), seulement quand une source publique existe : effectifs RPPS et densités des professionnels de ville, salariés des hôpitaux publics, des ESPIC et des cliniques en équivalents temps plein (SAE 2021-2025), pharmaciens et entreprises des pharmacies, laboratoires, transports et distribution (Ésane). Effectifs seuls, sans ratio.
- **Impression des fiches** : trois pages au plus ; l’onglet « Détail » n’y garde que les principales lignes de chaque tableau, avec un renvoi au site.
- **Bandeau** : cases sans recouvrement de 1 024 à 1 920 px.
- **Tests** : affectation des professions (total égal aux salaires et revenus libéraux chaque année), vue restreinte, fiches, carte, onglet Effectifs, impression des fiches les plus longues, bandeau.
- **À valider par l’auteur** : regroupements de la SAE (cadres infirmiers et IPA avec les infirmiers, auxiliaires de puériculture avec les aides-soignants, « personnel médical » réunissant médecins, pharmaciens et chirurgiens-dentistes salariés, ESPIC = privé non lucratif CLCC compris) ; textes des professions et de la carte ; densité infirmière calculée.

## 0.75.0 — 19 décembre 2026

Infirmiers en pratique avancée et dispositif Asalée (recherche demandée par l’auteur).

- **IPA libérales** : sous-bloc de « Infirmiers (IDE) » au zoom, d’après les natures de pratique avancée d’Open DAMIR (forfaits facturés en cabinet de ville, année de traitement, statut estimé), avec un reste « Autres soins infirmiers ». Les forfaits facturés par les centres de santé et les établissements restent dans leurs blocs ; les IPA salariées ne sont pas publiées. Fiche propre, avec sa série.
- **Asalée** : repère dans « Écarts et incohérences », rubrique « Données non disponibles en ligne » : subvention de l’Assurance Maladie, montants versés selon l’IGAS de 2021 à 2024, classement dans les comptes de la santé et dans l’ONDAM non publié ; aucun bloc dans le diagramme. Renvoi depuis les fiches des généralistes et des infirmiers.
- **Évolution** : l’onglet indique la vraie source de chaque série (Open DAMIR, parts tirées d’autres sources, répartition par secteur) au lieu d’une mention générique ; les séries en année de traitement le signalent.
- **Glossaire** : entrées IPA et Asalée.
- **Tests** : sous-bloc IPA, point Asalée, mentions de source des séries.
- **À valider par l’auteur** : rien de particulier.

## 0.74.3 — 19 décembre 2026

- **Vidéo de présentation** : images refaites sur l’interface de la version 0.74.2 (plus de vignette au survol d’un bloc, bouton « Vidéo de présentation », glossaire), avec la même voix de l’auteur et les mêmes sous-titres.
- **À valider par l’auteur** : rien de particulier.

## 0.74.2 — 19 décembre 2026

Glossaire (demandes de l’auteur).

- **Onglet** : « Glossaire » vient après « Écarts et incohérences ».
- **Recherche** : le champ reste en haut de la page au défilement, sous le bandeau.
- **Sommaire** : les trois catégories restent visibles, repliées sauf celle de l’entrée en cours ; dans chacune, une rangée de lettres donne accès aux entrées, et seule la lettre en cours se déplie. La recherche filtre aussi les lettres.
- **Entrée « amont »**, en pendant d’« aval » : la partie du diagramme qui va des financeurs aux offreurs ; c’est aussi le nom du réglage « Couleur des flux : Amont ».
- **Tests** : ordre des onglets, recherche collante, sommaire regroupé par lettre, entrée « amont » et renvois croisés.
- **À valider par l’auteur** : rien de particulier.

## 0.74.1 — 19 décembre 2026

- **Survol d’un bloc** : la vignette (nom, montant, part, mini-courbe des années, consigne de clic) disparaît, redondante avec la fiche et son onglet « Évolution » (demande de l’auteur). Le survol met toujours en avant les flux du bloc et leurs montants ; le nom accessible des blocs ne change pas.
- **Textes** : guide et limites ne parlent plus de cette vignette.
- **Tests** : aucune vignette au survol ni au focus d’un bloc, en vue d’ensemble, en comparaison et en vue Pathologies.
- **À valider par l’auteur** : rien de particulier.

## 0.74.0 — 19 décembre 2026

Glossaire et contact (demandes de l’auteur).

- **Glossaire** : nouvel onglet entre « Limites générales » et « Écarts et incohérences », en trois chapitres : sigles, termes du financement, vocabulaire de l’outil. Chaque entrée a sa définition courte, parfois développée, ses renvois vers la documentation et, quand elle reprend un document public, sa citation et sa source. Une recherche dans la page filtre les entrées à la frappe. Définitions relues par l’auteur.
- **Sigles expliqués** : dans les fiches, les fenêtres « i », les panneaux et les pages de documentation, la première occurrence d’un sigle donne sa définition au survol et au clavier, avec un lien vers le glossaire.
- **Vocabulaire** : « médecins à expertise particulière », comme la DREES et l’Assurance Maladie ; « assurance maladie » en minuscules quand il s’agit de la branche, tous régimes, et avec majuscules quand il s’agit de l’organisme.
- **Contacter l’auteur** : l’onglet « Retours » devient « Contacter l’auteur », en trois parties : « Signaler un problème » (un chiffre qui semble faux, ou un défaut d’affichage avec les informations techniques jointes), « Soumettre une idée », « Autres demandes ». Chaque formulaire prépare un courriel que la messagerie du lecteur envoie ; le site n’envoie et ne garde rien.
- **Signaler un problème** : un lien dans l’onglet « Sources » de chaque fiche et dans les fenêtres « i » prépare le courriel avec le bloc, l’année, le montant, le statut et le lien exact de la vue.
- **Tests** : glossaire (entrées, citations, renvois, couverture des sigles, recherche, infobulles, accessibilité), contact (libellés, formulaires, courriels préparés, adresse jamais présente dans les pages), liens des fiches.
- **À valider par l’auteur** : lien « Signaler un problème » masqué à l’impression des fiches.

## 0.73.1 — 19 décembre 2026

- **Vidéo de présentation** : en ligne, environ deux minutes et demie, en dix plans, avec la voix de l’auteur et les sous-titres incrustés ; le texte de la voix off reste disponible sous le lecteur. Fichiers servis par le site (WebM et MP4), sans service externe.
- **Bouton « Vidéo de présentation »** : en tête des boutons de l’en-tête, sur fond plein de la couleur d’accent ; forme courte « Vidéo » sous 1 400 px de large, nom accessible complet.
- **Tests** : bouton (contraste dans les quatre styles, libellé selon la largeur, une seule ligne), fenêtre de la vidéo (lecture, absence de sous-titres en double, texte de la voix off).
- **À valider par l’auteur** : rien de particulier.

## 0.73.0 — 19 décembre 2026

Documentation réorganisée en chapitres et sections (plan validé par l’auteur).

- **Guide d’utilisation** : sept chapitres (Lire et naviguer ; Choisir ce qu’on regarde ; Détailler et filtrer ; Trouver et apprendre ; Apparence ; Partager et réutiliser ; Limites), chacun introduit d’une phrase.
- **Limites générales** : quatre chapitres (Nature des chiffres ; Périmètres et agrégats ; Méthodes de répartition ; Évolutions et comparaisons), décrits dans les données et repris par le panneau « Limites » du diagramme ; chaque point a son titre.
- **Sources et méthodes** : registre des sources en sous-sections par organisme, générées depuis le registre (les organismes qui portent le plus de chiffres d’abord, les autres regroupés).
- **Lisez-moi** : trois chapitres ; **Écarts et incohérences** : ses trois catégories deviennent les chapitres du sommaire.
- **Sommaire** : deux niveaux, chapitres et sections ; le chapitre en cours se déplie de lui-même, un chapitre ouvert à la main reste ouvert ; au téléphone, le bouton affiche « Chapitre › Section ». Les ancres existantes restent valides.
- **Textes** : les limites et le guide ne parlent plus d’un filtre par profession, supprimé en 0.70 ; les anciennes adresses restent valides.
- **Tests** : ordre des chapitres, structure à deux niveaux, toutes les ancres citées vers la documentation, regroupement des limites, registre par organisme, sommaire.
- **À valider par l’auteur** : rien de particulier.

## 0.72.2 — 19 décembre 2026

- **Plein écran** : le bouton ☰ du groupe de zoom reste visible. Il affiche au-dessus du dessin les tuiles, l’année, « Comparer à » et la barre d’outils, sans quitter le plein écran, puis les masque de nouveau ; Échap quitte toujours le plein écran (demande de l’auteur).
- **Vidéo** : découpage et script en dix plans, calés sur la voix enregistrée par l’auteur ; bouton toujours masqué.
- **Tests** : commandes en plein écran (affichage, changement de vue, masquage, clavier).
- **À valider par l’auteur** : rien de particulier.

## 0.72.1 — 19 décembre 2026

Vue Pathologies (remarques de l’auteur).

- **Comparaison d’années** : les flux de la vue Pathologies sont désormais colorés selon leur croissance. Ils étaient tous grisés comme « aval », alors qu’ils sont publiés par la cartographie.
- **Année** : la vue s’ouvre sur la dernière année publiée par la cartographie (2024). Les années non publiées sont grisées et non cliquables, dans la barre des années comme dans « Comparer à ». En revenant vers la CSBM, l’ONDAM ou la DCSi, l’année choisie avant revient. Un lien ancien vers une année non publiée s’ouvre sur 2024.
- **Légende** : en vue Pathologies, la rubrique s’intitule « Grands postes », sans mention de la couleur des flux, qui ne vaut pas pendant une comparaison.
- **Tests** : comparaison colorée, année par défaut, années désactivées, retour à l’année d’avant, anciennes adresses.
- **À valider par l’auteur** : rien de particulier.

## 0.72.0 — 19 décembre 2026

En-tête, comparaison d’années, documentation et styles (décisions de l’auteur).

- **Titre** : « Les flux financiers du système de santé français : d’où vient l’argent, et où va-t-il ? » dans l’en-tête ; forme courte « Les flux financiers du système de santé français » dans l’onglet du navigateur, les pages de documentation, les exports et la citation. Nouveau sous-titre sur ordinateur.
- **En-tête** : les tuiles sont rangées en trois groupes, « Par agrégats de dépenses » (CSBM, ONDAM, DCSi, avec le lien « Pourquoi 3 agrégats ? »), « Par finalités » (Pathologies) et « Autres indicateurs clés » (reste à charge, importations).
- **Fenêtres « i »** : une seule fenêtre à onglets, regroupés de la même façon, de « Pourquoi 3 agrégats ? » à « Importations » ; la comparaison des trois agrégats n’apparaît plus que dans son onglet. Les anciennes adresses restent valides.
- **Fiches** : le titre, le montant et les onglets restent figés en haut ; seul le contenu défile.
- **Démo et Thématiques** : la bulle de lecture est ancrée en bas de la colonne, avec « Précédent » et « Suivant » toujours au même endroit ; une fiche ouverte se place au-dessus.
- **Comparaison d’années** :
  - la couleur des flux passe de 3 à 7 classes, selon l’écart de croissance annuelle moyenne à la référence (seuils de 1, 3 et 6 points par an) ;
  - la légende devient une échelle horizontale ;
  - la référence est l’inflation ou l’agrégat sélectionné (« la CSBM »), même après un zoom, et, avec un filtre actif, l’agrégat filtré (« la CSBM filtrée ») ;
  - les exports donnent l’écart sur la période et l’écart annuel moyen.
- **Barre d’outils** : toujours sur une ligne sur ordinateur, avec des libellés courts quand la place manque (nom complet au survol). Le bouton ☰ masque désormais aussi la rangée des tuiles, en rappelant le périmètre et l’année dans le fil d’Ariane ; l’adresse retient ce choix.
- **Styles** : menu « Style » à quatre choix, Sobre, Éditorial, Contraste élevé (contraste renforcé du texte) et Daltonisme (palette d’Okabe et Ito, vérifiée en simulation) ; le style est retenu par l’adresse et repris par les exports en image.
- **Documentation** : « Guide d’utilisation » et « Limites générales » ; sommaire fixe à gauche sur chaque page (sauf Retours), section en cours surlignée, et bouton « Sommaire » au téléphone ; page Versions regroupée en huit étapes, datées d’après ce journal.
- **Vidéo** : découpage et script en neuf plans préparés (bouton toujours masqué).
- **Tests** : fenêtre à onglets, en-tête par groupes, en-tête figé de la fiche, bulle de lecture, classes et référence de la comparaison, barre sur une ligne, commandes masquées, quatre styles, sommaire et étapes des versions.
- **À valider par l’auteur** : libellés courts de la barre entre 1 024 et 1 200 px (« Offreurs », « Couleurs ») ; oranges assombris des styles Contraste élevé et Daltonisme pour tenir le contraste.

## 0.71.1 — 15 décembre 2026

- **Textes** : les fiches « Médecins généralistes » et « Médecins spécialistes » sont validées par l’auteur et ne portent plus la mention « à valider ».
- **À valider par l’auteur** : rien de particulier.

## 0.71.0 — 15 décembre 2026

Revue d’ergonomie de la version 0.70 : téléphone, comparaison, fiches, menus, consigne de lecture (décisions de l’auteur).

- **Téléphone** : le premier toucher sur un bloc ne déplace plus le dessin ; le second, au même endroit, zoome. Le toucher n’ouvre plus d’infobulle : la fiche repliée dit « Touchez à nouveau le bloc pour zoomer ». Le bandeau de la vue et la consigne de lecture partagent une seule bande de hauteur fixe. Les tuiles (périmètres, puis reste à charge et importations) forment un ruban d’une ligne qui défile ; l’année et « Comparer à » deviennent deux listes. Le dessin commence dans la moitié haute de l’écran.
- **Comparaison d’années** : la couleur des flux compare désormais leur croissance à l’inflation de la période (plus vite, moins vite, comme les prix, à un point près). Une bascule « l’inflation | la vue » rétablit la comparaison au total de la vue, que l’adresse retient (« reference=total »). Pendant une comparaison, le menu « Couleur des flux » affiche « Comparaison » ; choisir une autre couleur y met fin. Au téléphone, les limites se replient derrière « Limites ▸ ».
- **Fiches** :
  - quatre onglets : « Essentiel », « Évolution », « Détail », « Sources » ;
  - un onglet vide n’apparaît pas, et l’onglet choisi reste ouvert d’une fiche à l’autre ;
  - l’impression montre tous les onglets, sur trois pages au plus ; une icône à côté de la croix la lance ;
  - les boutons « Zoomer » et « ← Retour » disparaissent : second clic ou double-clic pour zoomer, fil d’Ariane ou précédent du navigateur pour revenir ;
  - textes propres aux médecins libéraux, aux généralistes et aux spécialistes.
- **Menus** : la section « Partager » devient « Diffuser », avec « Télécharger » (images, classeur, CSV, JSON, impression), « Partager » (lien, code d’intégration, tableau des flux) et « Plein écran ». Au téléphone : « Filtres », « Apparence », « Diffuser ».
- **Consigne et légende** : une bande au-dessus du dessin dit le sens de lecture (« qui paie → qui soigne → à quoi sert l’argent », adapté à chaque vue) et porte deux boutons, « Légende » (statuts, écarts, couleurs, référence d’une comparaison) et « Sources » (organismes, note méthodologique). Le bandeau « Légende et sources » du pied disparaît ; le sous-titre de l’en-tête est raccourci.
- **Colonnes optionnelles** : les modes de rémunération et les intermédiaires, avec leur en-tête, sont masqués quand la vue ne s’y prête pas et apparaissent d’eux-mêmes là où ils servent. La place libérée revient aux libellés, et les colonnes détaillées retrouvent la mention « détaillé ».
- **Correctifs** : textes qui débordaient du ruban au téléphone ; défilement parasite créé par le lien d’évitement ; case « Par secteur conventionnel » bloquée entre 768 et 1100 px.
- **Documentation** : guide, architecture, textes de la démo et des parcours, captures.
- **Tests** : onglets de la fiche, premier écran et toucher au téléphone, colonnes optionnelles, référence de la comparaison, bande de consigne, menus « Télécharger » et « Partager ».
- **À valider par l’auteur** : textes des fiches « Médecins généralistes » et « Médecins spécialistes ».

## 0.70.2 — 15 décembre 2026

- **Statuts** : la pastille des valeurs estimées s’écrit « Estimé » (comme « Officiel » et « Calculé ») et prend la même couleur orange que dans le Lisez-moi ; les valeurs calculées gardent le bleu. Avant, les pastilles « Calculé » et « Estimation » avaient la même couleur, celle de l’accent du style. Exports et noms accessibles suivent.
- **À valider par l’auteur** : rien de particulier.

## 0.70.1 — 15 décembre 2026

- **Correctif** : dans la barre d’outils, le libellé des menus de filtres (« Financeurs », « Offreurs de soins », « Destinations ») ne passe plus à la ligne quand on choisit un bloc au nom long ; ce nom est abrégé par des points de suspension, et s’affiche en entier au survol et pour les lecteurs d’écran.
- **À valider par l’auteur** : avec trois noms longs à la fois, la barre passe sur deux lignes à 1440 px (les libellés restent sur une ligne).

## 0.70.0 — 15 décembre 2026

Refonte des filtres et de l’affichage (demande de l’auteur).

- **Titres de colonnes** : le volet « Affichage » disparaît. Le titre de chaque colonne (financeurs, offreurs de soins ou postes, destinations) devient un bouton à chevron qui la détaille d’un niveau par rapport à la vue (vue d’ensemble, vue filtrée ou zoom) ; il redevient un titre simple quand il n’existe pas de niveau plus fin. Les en-têtes « Modes de rémunération » et « Intermédiaires » prennent la même forme.
- **Barre d’outils** en trois sections : « Filtrer » (un menu par colonne, qui présente son arborescence complète : on filtre sur un bloc à n’importe quel niveau, la colonne passe à ce niveau, et les filtres de colonnes différentes se cumulent ; le menu « Professions » disparaît), « Apparence » (menu « Couleur des flux », bouton « Style ») et « Partager » (menu « Exporter », qui ouvre aussi le tableau des flux à la place du dessin, et bouton « Plein écran »).
- **Année** : « Comparer à » passe dans la case « Année ».
- **Bandeau** : le fil d’Ariane et la vue filtrée partagent un bandeau, où chaque filtre actif est une puce que l’on retire d’un clic.
- **Zoom et aide** : un groupe discret dans le cadre du diagramme, avec un bouton qui masque ou affiche la barre d’outils.
- **Téléphone** : « Filtres », « Apparence » et « Exporter » ouvrent chacun leur panneau ; « Plein écran » rejoint le groupe de zoom.
- **Couleurs** : le réglage s’applique désormais toujours ; seul le survol d’un bloc colore ses flux, la sélection et le zoom ne jouent que sur la transparence.
- **Adresses** : celles des versions précédentes restent valides (un filtre par profession ouvre le bloc correspondant).
- **Documentation** : guide, architecture, textes de la démo et des parcours qui citaient les anciennes commandes, captures.
- **Tests** : bascules des colonnes, filtres par nœud et anciennes adresses, barre masquable, contraste des icônes, tableau par le menu « Exporter », accessibilité et quatre largeurs.
- **À valider par l’auteur** : groupe de zoom en bande sous le dessin jusqu’à 1100 px de large ; barre d’outils sur deux lignes à 1024 px.

## 0.69.0 — 14 décembre 2026

Boutons de l’en-tête (demande de l’auteur).

- **« Démo »** lance directement la démo générale ; adresses inchangées (`?demo`, `?demo=N`, `parcours=demo`).
- **« Thématiques »** remplace « Parcours » et ne propose plus que les six parcours thématiques ; `panneau=parcours` l’ouvre toujours (autre nom : `panneau=thematiques`).
- **« Explorer »** prend le même style que les autres boutons.
- **« Vidéo »** (lecteur natif, sous-titres en français, sans lecture automatique, fichiers dans le dépôt) : prêt, affiché dès que la vidéo de présentation sera produite.
- **Téléphone** : boutons sur une ligne, dans les marges ; tablette : boutons resserrés.
- **Arbitrages** : points de la 0.68.0 validés par l’auteur (`docs/arbitrages.md`).
- **Documentation** : guide (démo et parcours), architecture, captures.
- **Tests** : ordre des boutons, démo lancée par « Démo », six parcours sous « Thématiques », retour du focus, adresses ; pas de bouton « Vidéo » sans vidéo.
- **À valider par l’auteur** : en-tête à 768 px quand le bouton « Vidéo » s’ajoutera (titre sur deux lignes, ou boutons sous le titre).

## 0.68.0 — 14 décembre 2026

Revalorisations tarifaires du règlement arbitral des médecins (2023), de la convention médicale (2024) et de la convention des chirurgiens-dentistes (2023).

- **Sources** : annexes tarifaires publiées en image au Journal officiel, lues dans les extraits authentifiés au format PDF fournis par l’auteur ; couche texte des pages utiles conservée dans `sources/jorf/`, page du PDF citée pour chaque tarif.
- **Médecins** : consultation de référence des généralistes (désormais tirée du texte primaire, concordant avec le rapport de la Commission des comptes), des psychiatres et neurologues, des gynécologues médicaux, des gériatres et des médecins de médecine physique et de réadaptation (calendrier de décembre 2024 et juillet 2025) ; majoration MPC ; avis ponctuel de consultant ; examens obligatoires de l’enfant ; consultation des pédiatres de 0 à 2 ans ; majorations de déplacement de nuit et du dimanche (2026).
- **Chirurgiens-dentistes** : examen de prévention, deux soins conservateurs, honoraires limites de deux couronnes.
- **Tarifs calculés** : un ancien tarif qui ne se lit qu’en somme d’une consultation et d’une majoration intégrée est marqué « calculé ».
- **À valider par l’auteur** : choix des mesures principales ; tarifs calculés (consultation et majoration) ; mesures de 2026 marquées programmées ; consultations longues non retenues faute d’ancien tarif.

## 0.67.2 — 14 décembre 2026

- **Revalorisations tarifaires** : ajout de la valeur des lettres clés des masseurs-kinésithérapeutes (AMK, AMC et AMS, avenant n° 7) et des orthophonistes (AMO, avenant n° 20), effet en février 2024, anciens tarifs lus dans les avenants antérieurs au Journal officiel ; revalorisation du POD des pédicures-podologues écartée (ancien tarif non lu). Les mesures des orthoptistes ne s’affichent plus dans la fiche des orthophonistes.
- **À valider par l’auteur** : retenir l’AMK et l’AMO malgré des textes intermédiaires illisibles ou absents du stock ouvert (avenant n° 5 des kinésithérapeutes en image ; avenants n° 18 et 19 des orthophonistes absents).

## 0.67.1 — 14 décembre 2026

- **Revalorisations tarifaires** : ajout de la revalorisation des actes infirmiers AMI et AMX (avenant n° 11 de la convention des infirmiers, arrêté du 5 mai 2026), effet au plus tôt en novembre 2026, ancien et nouveau tarif lus au Journal officiel ; seconde étape de 2027 non retenue.
- **Arbitrages** : dates calculées, ancien tarif de l’indemnité de déplacement des infirmiers et rubrique non imprimée (0.67.0) ; formulations du taux constaté et du champ des pathologies (0.66.1) validés par l’auteur (`docs/arbitrages.md`).
- **À valider par l’auteur** : date « au plus tôt » (sous réserve de la modification de la nomenclature) ; étape de 2027 non retenue.

## 0.67.0 — 14 décembre 2026

Repères des revalorisations tarifaires (demande de l’auteur).

- **Fiches des offreurs** : rubrique « Revalorisations tarifaires » (date d’effet, acte ou forfait, ancien et nouveau tarif de la métropole, texte qui les fixe) ; petite marque datée sous le point de l’année sur la courbe d’évolution, détaillée au survol ; en comparaison d’années, rappel des revalorisations intervenues entre les deux années.
- **Vingt mesures de 2021 à 2026** : consultation des généralistes, consultation des psychiatres, avis ponctuel de consultant, majoration MCE, actes de kinésithérapie, indemnité de déplacement des infirmiers, consultation de contraception et lettres-clés des sages-femmes, actes d’orthoptie, tarifs des VSL et des ambulances, honoraire de dispensation des pharmaciens programmé en 2026.
- **Sources** : arrêtés d’approbation lus dans le stock ouvert du Journal officiel (DILA), extraits et empreintes dans `sources/jorf/` ; rapport d’octobre 2024 de la Commission des comptes pour la consultation des généralistes. Une mesure dont l’ancien ou le nouveau tarif ne se lit pas dans un document public conservé n’est pas retenue.
- **Garde-fous** : un repère situe une mesure dans le temps, il n’explique pas à lui seul l’évolution d’une courbe annuelle ; tarifs de la métropole ; liste non exhaustive (fiche et Limites).
- **Documentation** : guide, Limites, architecture, procédure de mise à jour, arbitrages.
- **Tests** : chaque tarif retrouvé dans son extrait, empreintes, registre, rattachement aux offreurs, rendu à 1440 et 390 px, accessibilité.
- **À valider par l’auteur** : dates d’effet calculées au mois près selon la règle « six mois après l’approbation » ; ancien tarif de l’indemnité de déplacement des infirmiers déduit de la hausse de 10 % ; rubrique non imprimée (fiche limitée à deux pages) ; liste courte, les annexes des conventions médicale de 2024 et dentaire de 2023 n’étant publiées qu’en image.

## 0.66.1 — 14 décembre 2026

Relecture des textes par l’auteur (dix corrections).

- **Parcours et questions** : étape « Explorer » du parcours des fonctionnalités (onglets actuels) ; cliniques privées (« facturent pour ») ; dépense par patient ; indemnités journalières (champ, puis causes, en deux phrases) ; importations (fourchette et valeur centrale ; solde commercial présenté comme une autre mesure) ; pathologies (champ de la cartographie) ; taux de prise en charge (taux constaté, et non réglementaire) ; accords des maisons de santé et des CPTS (montants versés à côté de la part comptée dans la CSBM, question posée à la DREES).
- **Honoraires par professionnel** : « honoraires perçus, dépassements compris, recensés par l’Assurance Maladie (data.ameli) » au lieu de « versés par l’Assurance Maladie », dans les questions, les parcours, les fiches, « Sources et méthodes », le guide et les Limites. L’Assurance Maladie ne paie pas les dépassements.
- **Fenêtre « i » Pathologies** : « nombre de patients concernés en abscisse ».
- **Arbitrages** : textes des parcours et des questions validés le 14 décembre 2026, sauf ces dix points ; courbe de la fenêtre « i » de l’ONDAM et phrases corrigées de la 0.66.0 validées (`docs/arbitrages.md`).
- **À valider par l’auteur** : formulation retenue pour le taux constaté et pour le champ de la cartographie.

## 0.66.0 — 13 décembre 2026

Repère d’inflation dans les fenêtres « i » (demande de l’auteur).

- **Fenêtres « i » de la CSBM, de l’ONDAM et de la DCSi** : courbe du total 2021-2025 en euros courants (pour l’ONDAM, le réalisé), avec le repère « si la dépense avait suivi l’inflation » : pointillés gris, légende courte, nom accessible, valeur au survol. Elle est placée au-dessus du graphique propre à chaque fenêtre ; dans celle de l’ONDAM, au-dessus du tableau voté, rectifié et réalisé, inchangé.
- **Textes** : la définition de l’ONDAM (fenêtre « i ») et la première étape du parcours « Pilotage de l’ONDAM » ne disent plus que le site n’affiche pas l’objectif voté.
- **Arbitrages** : décisions de l’auteur sur les versions 0.64.0 (indice en ligne dans l’onglet « Séries », champ France hors Mayotte, repère masqué à l’impression, base 2025 en janvier 2027) et 0.65.0 (objectifs lus dans les tableaux de la Commission des comptes, libellé de tuile) inscrites dans `docs/arbitrages.md`.
- **Documentation** : guide (évolution), captures.
- **Tests** : courbe, un point par année et repère dans les trois fenêtres ; aucun débordement à 1440 et 390 px.
- **À valider par l’auteur** : place de la courbe dans la fenêtre ONDAM (au-dessus du tableau, réalisé seul) ; les deux phrases corrigées.

## 0.65.0 — 13 décembre 2026

ONDAM voté en regard du réalisé (demande de l’auteur).

- **Trois montants** : objectif initial (loi de financement de la sécurité sociale de l’année), objectif rectifié (loi de financement suivante) et réalisé (constat de la Commission des comptes), au total et par sous-objectif, de 2021 à 2025, au champ de l’année tel que la Commission des comptes les présente.
- **Où** : fiches de la vue ONDAM (montants, écarts en Md€ et en %) ; tuile ONDAM (« Réalisé · voté … ») et sa fenêtre « i » (série complète) ; ligne « voté … » sous chaque sous-objectif du diagramme, détaillée au survol ; onglet « ONDAM voté » et colonnes du classeur, JSON. Un poste plus fin qu’un sous-objectif renvoie à son sous-objectif, sans montant voté propre.
- **Précautions** : les années 2021 et 2022 (crise sanitaire), 2023 (fin des dépenses de crise) et 2025 (sous-objectifs redistribués) sont signalées ; les objectifs de deux années différentes ne se comparent pas directement.
- **Sources** : tableaux de l’ONDAM des rapports de la Commission des comptes de septembre 2022 à octobre 2026, déjà conservés dans `sources/ccss/`.
- **Documentation** : guide, Limites, procédure de mise à jour, architecture, schéma de l’export, arbitrages.
- **Tests** : transcription (objectifs initial et rectifié côte à côte sur chaque ligne de l’extrait), calculs, rattachement des postes, exports, navigateur à 1440 et 390 px (tuile, fenêtre « i », fiche, ligne « voté », accessibilité).
- **À valider par l’auteur** : objectifs lus dans les tableaux de la Commission des comptes plutôt que dans les articles des LFSS (non ouvrables par automate) ; textes des années délicates ; libellé de la tuile « Réalisé · voté … » (la mention « constat CCSS » passe dans la bulle de survol).

## 0.64.0 — 13 décembre 2026

Repère d’inflation (demande de l’auteur).

- **Repère « si la dépense avait suivi l’inflation »** sur les courbes d’évolution des fiches, de l’infobulle et de la lecture par organisme : ligne grise en pointillés, à la même échelle, égale au montant de la première année multiplié par l’indice des prix de chaque année et divisé par celui de la première année ; légende courte, nom accessible, valeur au survol. La dépense reste en euros courants : le repère ne corrige rien.
- **Comparaison d’années** : la légende du bandeau donne l’inflation de la période à côté de la croissance du total de la vue.
- **Source** : indice des prix à la consommation de l’Insee, ensemble des ménages, France hors Mayotte, moyennes annuelles 2021 à 2025, base 100 en 2015, définitives. Extrait daté dans `sources/insee/`, source `insee_ipc`, `ipc` dans `data/perspective.json`.
- **Exports** : ligne « Indice des prix (IPC) » en fin d’onglet « Séries » du classeur ; indice dans le jeu JSON.
- **Documentation** : guide (évolution, comparaison), Limites (le repère n’est pas une correction ; l’indice mesure les prix de la consommation des ménages, pas ceux des soins), Sources et méthodes, mise à jour annuelle et changement de base dans `docs/mise-a-jour.md`, schéma de l’export JSON, captures.
- **Arbitrages** : forme courte « ← Diagramme » validée (`docs/arbitrages.md`).
- **Tests** : transcription de l’extrait et empreinte ; calcul du repère et de l’inflation de la période ; aucune valeur corrigée ; exports ; rendu à 1440 et 390 px.
- **À valider par l’auteur** :
  1. fenêtres « i » sans repère, faute de série en euros courants (parts, ratios, une seule année, solde commercial) ;
  2. indice en ligne, et non en colonne, dans l’onglet « Séries » ;
  3. champ de l’indice : France hors Mayotte ;
  4. repère masqué à l’impression de la fiche ;
  5. série en base 2015, arrêtée en 2025 : reprendre la base 2025 à la mise à jour de janvier 2027.

## 0.63.0 — 13 décembre 2026

Pages de documentation au téléphone : bandeau figé (demande de l’auteur).

- **Bandeau compact figé** : au téléphone, le bandeau des pages Lisez-moi, Guide, Sources et méthodes, Limites, Écarts, Versions, Retours et À propos reste en haut de l’écran pendant le défilement. Il tient sur une ligne (« ← Diagramme », puis les huit onglets, que l’on fait glisser horizontalement ; l’onglet de la page est amené à l’écran). Sur ordinateur, rien ne change.
- **Arbitrages** : amorces des quatre puces du point « Niveaux des financeurs » validées par l’auteur (`docs/arbitrages.md`).
- **Tests** : à 390 px, bandeau figé et compact après défilement, onglets sur une ligne défilante, onglet de la page visible, aucun défilement horizontal de la page (le test remplace celui qui exigeait les huit onglets visibles à la fois).
- **À valider par l’auteur** : forme courte « ← Diagramme » au téléphone.

## 0.62.1 — 13 décembre 2026

Limites : point « Niveaux des financeurs » découpé (décision de l’auteur).

- **Limites** : le point « Niveaux des financeurs » se lit en une phrase d’introduction et quatre puces (régimes d’assurance maladie, branche AT-MP, État et aide médicale de l’État, organismes complémentaires), sans changement de contenu, dans la page « Limites » comme dans le panneau du site. Un point de Limites peut désormais porter des puces (`puces` dans `data/textes.json`).
- **Arbitrages** : indemnités journalières des exploitants agricoles au statut « estimé » et reprise des chiffres de la MSA avec citation validées ; la MSA rejoint les clauses à soumettre au juriste (`docs/arbitrages.md`).
- **Tests** : forme des puces, rendu de la page et du panneau, accessibilité.
- **À valider par l’auteur** : amorces des quatre puces (« Régimes d’assurance maladie : », « Branche AT-MP : », « État et aide médicale de l’État : », « Organismes complémentaires : »).

## 0.62.0 — 13 décembre 2026

Explorer : arbre des organismes retiré (décision de l’auteur).

- **Onglet « Arborescences »** : la puce « Organismes » est retirée ; huit puces restent (Périmètres, Financeurs, Modes, Offreurs ou Postes, Intermédiaires, Destinations, Pathologies, Professions). Les organismes se trouvent par l’onglet « Rechercher » ; leurs fiches ne changent pas.
- **Données** : le champ `parent` de `data/organismes.json`, qui ne servait qu’à cet arbre, est retiré, avec son calcul dans `outils/importer-organismes.mjs`.
- **Arbitrages** : validés par l’auteur, la puce active avec le message de la fenêtre « i » quand la colonne n’a pas d’arbre, « Postes » hors CSBM, et les trois points de la 0.61.0 (`docs/arbitrages.md`).
- **Documentation** : guide (Explorer), architecture, captures.
- **Tests** : huit puces, pas de puce « Organismes », organismes trouvés par la recherche ; aucun débordement des arbres à 390 px.
- **À valider par l’auteur** : rien de particulier.

## 0.61.0 — 13 décembre 2026

Médecins libéraux : forfaits isolés (décision de l’auteur).

- **Taux de remboursement sur les actes seuls** : le taux de chaque spécialité porte désormais sur ses actes ; ses forfaits et contrats (forfait patientèle médecin traitant, ROSP, forfait structure, permanence et régulation des soins, primes de responsabilité et d’accréditation des spécialistes…), isolés par la nature de prestation dans Open DAMIR, sont comptés entièrement pour la Sécurité sociale. Calage inchangé (la somme retrouve l’ensemble des spécialistes). Effet faible : au plus 2 M€ par spécialité et par an.
- **Sources** : agrégats Open DAMIR par nature de prestation (`sources/open-damir/natures-medecins-AAAA.tsv`, 2021 à 2025) ; note de méthode, § 14.
- **Arbitrages** : décisions de l’auteur sur les points de la 0.60.0 (`docs/arbitrages.md`).
- **À valider par l’auteur** :
  1. liste des natures forfaitaires (majorations soumises au ticket modérateur laissées avec les actes) ;
  2. natures sans libellé dans le lexique de 2021, laissées avec les actes ;
  3. forfaits comptés à l’année de versement (ROSP et forfait structure versés l’année suivant les soins).

## 0.60.2 — 13 décembre 2026

- **Médecins libéraux** : taux de remboursement de 2023 mesurés dans Open DAMIR (ils étaient interpolés) ; toutes les années de 2021 à 2025 sont désormais mesurées. Part des dépassements des spécialistes payée par les complémentaires en ville en 2023 : 50 %.
- **Arbitrages** : cardiologie au taux mesuré, imagerie et pédiatrie 2025 validées par l’auteur ; taux « forfaits compris » encore à trancher.
- **À valider par l’auteur** : rien de nouveau.

## 0.60.1 — 13 décembre 2026

- **Médecins libéraux** : taux de remboursement de 2022 mesurés dans Open DAMIR (ils étaient interpolés) ; part des dépassements des spécialistes payée par les complémentaires en ville recalculée pour 2022 et 2023 (environ 51 % et 49 %). 2023 reste interpolée entre 2022 et 2024 tant que les fichiers mensuels manquants ne sont pas récupérés.
- **À valider par l’auteur** : rien de particulier.

## 0.60.0 — 13 décembre 2026

Médecins libéraux : financement de chaque spécialité mesuré (décisions de l’auteur du 13 décembre 2026).

- **Part de la Sécurité sociale par spécialité** : dans le montant de chaque spécialité hors dépassements, elle suit son taux de remboursement mesuré dans Open DAMIR (cabinets libéraux ; 2021, 2024 et 2025 mesurées, 2022 et 2023 interpolées), calé pour retrouver la Sécurité sociale de l’ensemble des spécialistes. Ophtalmologie et dermatologie sont davantage financées par les complémentaires et les ménages, cardiologie moins. Totaux par financeur des offreurs inchangés.
- **Dépassements des spécialistes** : partagés selon la part payée par les complémentaires en ville (environ la moitié selon l’année, d’après les comptes de la santé 2026, fiches 4, 9 et 12, et la méthode DREES-HCAAM), au lieu du prorata (environ deux tiers).
- **Généralistes** : part du secteur 2 de 2021 à 2023 toujours interpolée (les éditions 2022 à 2025 des comptes de la santé ne publient pas de part annuelle par secteur).
- **Chirurgie orthopédique** : pas de ligne d’honoraires par professionnel (aucune source publique de même définition).
- **Sources** : agrégats Open DAMIR par spécialité (`sources/open-damir/specialites-AAAA.tsv`) ; comptes de la santé 2022 à 2026 ; HCAAM, annexe 4 du rapport d’octobre 2025. Point d’écart « financement de chaque spécialité » mis à jour ; note de méthode, § 13.
- **Tests** : somme des spécialités égale à l’ensemble, financeur par financeur, chaque année ; taux égaux aux agrégats ; base des ménages positive.
- **À valider par l’auteur** :
  1. cardiologie : taux appliqué malgré une dépense Open DAMIR à 71 % de celle de la DREES (médecine vasculaire, consultations en établissement) ;
  2. part des complémentaires appliquée aussi à l’imagerie (aucun partage publié pour l’imagerie) ;
  3. 2022 et 2023 interpolées, à remplacer par la mesure dès que le serveur d’Open DAMIR livre les fichiers ;
  4. taux de remboursement forfaits compris ;
  5. pédiatrie 2025 : hausse du taux et de la part exonérée observée, non expliquée.

## 0.59.0 — 13 décembre 2026

Explorer : un arbre à la fois (décision de l’auteur sur maquettes).

- **Onglet « Arborescences »** : une rangée de neuf puces au-dessus des arbres — Périmètres, Financeurs, Modes, Offreurs (« Postes » hors CSBM, comme les fenêtres « i »), Intermédiaires, Destinations, Pathologies, Professions, Organismes. Un seul arbre est affiché à la fois : Financeurs à l’ouverture, Pathologies dans la vue Pathologies. Le choix tient tant qu’« Explorer » reste ouvert ; rien n’est stocké dans le navigateur.
- **Téléphone** : les puces passent à la ligne (trois lignes) et défilent avec la liste ; 44 px au toucher. Dans les arbres (« Arborescences » et fenêtres « i »), le champ d’un organisme et les repères passent sous le libellé ; le montant reste à droite ; aucun arbre ne déborde à 390 px (test).
- **Accessibilité** : groupe de boutons à bascule (`aria-pressed`), flèches entre les puces ; axe-core sans violation sur chaque arbre.
- **Documentation** : guide (Explorer), architecture, captures.
- **Tests** : neuf puces, une seule enfoncée, un arbre par puce, choix gardé d’un onglet à l’autre, « Postes » en ONDAM, Pathologies par défaut dans cette vue, retour à la ligne et absence de débordement au téléphone ; deux largeurs.
- **À valider par l’auteur** :
  1. pour une colonne sans arbre dans le périmètre affiché, la puce reste active et affiche le message de la fenêtre « i », plutôt que d’être grisée ;
  2. libellé « Postes » aussi en DCSi et en vue Pathologies (même règle que les fenêtres « i »).

## 0.58.1 — 13 décembre 2026

Régimes en vue financière : indemnités journalières des exploitants agricoles (décision de l’auteur).

- **Exploitants agricoles** : leurs indemnités journalières maladie (IJ Amexa, publiées par la MSA), hors CSBM et hors de l’intégration financière au régime général, sont retirées de la part des prestations que le régime finance lui-même. Le bloc des régimes agricoles diminue au profit du régime général ; le total de la Sécurité sociale ne change pas. Le reste de leurs prestations spécifiques garde la structure commune, la MSA ne publiant pas d’autre détail.
- **Sources** : bilans démographiques et financiers 2022, 2024 et 2025 du régime des non-salariés agricoles (MSA), rapport d’octobre 2026 de la Commission des comptes (fiche 4.1) ; extraits dans `sources/msa/` ; conditions de réutilisation restrictives de la MSA signalées dans « À propos » et `LICENCES.md`.
- **ESPIC** : le ratio des hôpitaux publics reste appliqué (décision de l’auteur).
- **Textes** : Limites (« Niveaux des financeurs »), fiche du régime des exploitants agricoles, procédure de mise à jour.
- **Tests** : valeurs égales aux extraits de la MSA, règle de la clé, empreintes.
- **À valider par l’auteur** : inclusion des IJ Amexa dans les charges spécifiques publiées par la Commission des comptes, déduite de sa fiche 4.1 (d’où le statut « estimé ») ; reprise de chiffres de la MSA malgré la réserve de ses mentions légales, comme pour les autres sources restrictives.

## 0.58.0 — 13 décembre 2026

Explorer : organismes rattachés, libellés (décisions de l’auteur du 13 décembre 2026).

- **Organismes rattachés** dans l’onglet « Arborescences » : caisses sous leur régime (caisse nationale de l’Assurance Maladie et branche AT-MP sous le régime général) ; principaux organismes complémentaires sous leur famille ; AP-HP et « Autres CHU et CHR » sous « CHU et CHR », CHU isolés sous « Autres CHU et CHR » ; groupes de cliniques sous « Cliniques privées ». Le rattachement est porté par un champ `parent` de `data/organismes.json`, produit par `outils/importer-organismes.mjs`. Chaque organisme garde le montant de sa source : un enfant peut dépasser son parent (champs différents, nommés sur chaque ligne).
- **Champ de montant d’« Explorer »** : « Lister les flux d’au moins … Md€ », avec l’aide « le diagramme et les montants des nœuds ne changent pas ». Pas d’adresse nouvelle.
- **Recherche** : les nœuds d’écart de la vue ONDAM sont suffixés « (vue ONDAM) » au lieu de « (écart ONDAM) ».
- **Tests** : rattachement cohérent de chaque organisme (type compatible, mêmes nœuds et même composante de financeur, aucun cycle, caisse sous son régime unique) ; libellé et aide du champ de montant.
- **À valider par l’auteur** :
  1. sans parent : la caisse centrale de la MSA (elle gère les deux régimes agricoles), la CNSA et l’État (AME), rangés sous l’intertitre « Caisses et opérateurs » ;
  2. « Autres CHU et CHR » sous « CHU et CHR », et les sept CHU isolés sous « Autres CHU et CHR » ;
  3. montants d’un organisme et de son parent dans des champs différents (caisse nationale, champ PUMa, au-dessus du régime général en 2025).

## 0.57.1 — 13 décembre 2026

Recherches de sources et décisions de l’auteur du 13 décembre 2026. Aucun montant ne change.

- **Rapport « Charges et produits »** : le registre cite la page de publication du rapport, adresse stable, au lieu de l’adresse directe du PDF.
- **ESPIC** : aucune source publique ne donne leurs impôts et taxes rapportés aux charges (fiche ESPIC de la DREES suspendue ; notes de l’ATIH sans les ESPIC à part) ; le ratio des hôpitaux publics reste appliqué, avec les sources à surveiller dans la procédure de mise à jour.
- **Régimes** : la Commission des comptes ne publie la structure de dépense que pour l’ensemble des régimes autres que le régime général ; l’hypothèse commune reste en vigueur, signalée dans « Limites » ; les publications de la MSA restent à lire.
- **Accord des maisons de santé** : l’exercice 2025 reste estimé par la dernière croissance annuelle, à remplacer par le montant réel dès sa publication (rappel dans la procédure de mise à jour).
- **Arbitrages** : décisions de l’auteur du 13 décembre 2026 (`docs/arbitrages.md`).
- **À valider par l’auteur** : rédaction du point « Niveaux des financeurs » des Limites ; lecture des publications de la MSA pour la structure de dépense des exploitants agricoles.

## 0.57.0 — 13 décembre 2026

Médecins par secteur conventionnel : décisions de l’auteur sur les points à valider de la 0.53.0.

- **Financement propre des spécialités** : chaque spécialité, l’imagerie, « Autres » et les deux types de généralistes reçoivent leur propre répartition entre financeurs. Leurs dépassements d’honoraires sont payés par les complémentaires et les ménages ; le reste suit la répartition de l’ensemble hors dépassements. La somme des spécialités retrouve l’ensemble, financeur par financeur. Une spécialité à forts dépassements (ophtalmologie, gynécologie, chirurgie orthopédique) est davantage financée par les complémentaires et les ménages, une spécialité très remboursée (radiothérapie, cardiologie) moins. Le plafonnement des dépassements disparaît ; le point d’écart correspondant devient « financement de chaque spécialité par financeur » (non publié).
- **Cotisations** : vérifié, les médecins de secteur 2 adhérents à l’Optam ne bénéficient pas de la prise en charge des cotisations mais d’une prime d’un montant équivalent, comptée avec les contrats. La prise en charge reste attribuée au seul secteur 1.
- **Généralistes** : la part du secteur 2 de la première année vient des honoraires de l’Assurance Maladie recalés sur le champ de la DREES ; les années suivantes sont interpolées.
- **Ligne « Sources »** : quand la vue montre la ventilation par secteur, celle-ci entre dans le classement des sources.
- **Arbitrages** : `docs/arbitrages.md` (13 décembre 2026).
- **Tests** : somme des spécialités égale à l’ensemble, financeur par financeur, chaque année ; flux du graphe égaux au financement propre ; plus aucun dépassement plafonné ; montants du point d’écart égaux à ceux du modèle ; interpolation des généralistes ; ligne « Sources ».
- **À valider par l’auteur** :
  1. principe du financement propre : la base de chaque spécialité suit la répartition de l’ensemble (ticket modérateur, participations et exonérations supposés de même poids partout) ;
  2. point de départ des généralistes recalé par le rapport de l’année publiée la plus proche, plutôt que par celui de la dernière année ;
  3. part des dépassements payée par les complémentaires : prorata gardé ; chiffre du HCAAM (37 à 40 % pour les spécialistes) non appliqué, faute de rapprochement de champ ville / clinique.

## 0.56.0 — 13 décembre 2026

Parcours et Explorer en onglets (demande de l’auteur).

- **Bouton « Parcours »** (à la place de « Démo ») : il ouvre le choix entre la démo générale, mise en avant, et six parcours thématiques. `?panneau=parcours` l’ouvre. `?demo`, `?demo=N`, `parcours=demo`, les anciens liens par profil et les adresses des parcours existants ouvrent toujours l’équivalent.
- **Démo générale** refaite en huit étapes : qui paie, qui est payé et où va l’argent, zoom, ONDAM, Pathologies, comparaison, partage.
- **Parcours** : « Pilotage de l’ONDAM » (indemnités journalières, taux officiel) et « Les médecins libéraux en négociation » (secteurs, Optam, dépassements, honoraires par spécialité, exercice coordonné) enrichis. Nouveaux : « Les dépenses hospitalières », « Les dépenses par pathologie », « Où va l’argent », « Les fonctionnalités » (avec halo, comme la démo).
- **Explorer en trois onglets** : « Rechercher », « Arborescences » (les arbres des colonnes, produits par le même code que les fenêtres « i », complétés des périmètres, des pathologies, des professions et des organismes ; les listes à plat disparaissent), « Questions » (rangées par thème). Navigation au clavier selon le motif « onglets ».
- **Seize questions nouvelles**, une au moins pour chaque ajout des versions 0.36.0 à 0.54.0 ; montants calculés depuis les données.
- **Documentation** : guide (Explorer ; démo, parcours et questions), architecture, captures de la démo et d’Explorer.
- **Tests** : structure, gabarits pour chaque année, état valide de chaque étape, compatibilité des adresses, onglets au clavier, axe-core sur la fenêtre « Parcours », chaque onglet et chaque étape ; quatre largeurs.
- **À valider par l’auteur** :
  1. textes des 8 étapes de la démo, des 4 parcours nouveaux, des étapes ajoutées aux 2 parcours existants, des 16 questions (titres, formulations, réponses) et des 9 thèmes ;
  2. organismes présentés à plat par sous-type (régimes, caisses, complémentaires, établissements…), sans rattachement régime › caisse ni famille › organisme ;
  3. vue Pathologies : l’onglet « Arborescences » montre l’arbre des pathologies à la place des colonnes ;
  4. liste blanche « secteur 1 », « secteur 2 », « T2A » dans le test « aucun chiffre » ;
  5. en-tête de la fiche non collant pendant une lecture ;
  6. dépense par patient : vue fixée sur le groupe le plus coûteux par patient, nommé d’après les données ;
  7. questions des fenêtres « i » : elles ouvrent la fenêtre par-dessus la carte de la question.

## 0.55.0 — 13 décembre 2026

Cohérence des ajouts des versions 0.36.0 à 0.54.0 (demande de l’auteur).

- **Recherche** : les secteurs conventionnels des médecins libéraux (« secteur 2 », « Optam », « dépassements », « secteur conventionnel ») ouvrent le zoom par secteur, le secteur sélectionné ; les écarts et les postes propres de la vue ONDAM (médico-social, FIR, autres prises en charge) et les entreprises (médecine du travail, DCSi) sont trouvables.
- **Écarts et incohérences** : nouveau point sur les dépassements de la gynécologie et de la chirurgie orthopédique, plafonnés au financement des complémentaires et des ménages.
- **Textes** : Guide (détail et zoom des destinations), Limites (impôts et taxes des hôpitaux publics et des ESPIC), fiche des prélèvements obligatoires (source IGAS-IGF), À propos et `LICENCES.md` (sources restrictives, données de data.ameli).
- **Documentation** : validation par l’auteur des quatre points de la 0.54.0 (`docs/arbitrages.md`) ; procédure de mise à jour et architecture complétées.
- **Tests** : chaque nœud trouvable par la recherche ; chaque outil d’import documenté ; chaque source citée présente au registre ; chaque dossier de sources avec son LISEZMOI ; chaque fichier de l’export JSON décrit.
- **À valider par l’auteur** : libellés de recherche « Secteur 2 Optam (médecins libéraux) » et « … (écart ONDAM) » ; rédaction et rubrique (« à vérifier ») du point sur les dépassements plafonnés ; les points de la 0.53.0 encore ouverts.

## 0.54.0 — 13 décembre 2026

Médecins par secteur conventionnel : un découpage à la fois (demande de l’auteur).

- **Deux chemins** mènent à une spécialité dans un secteur ; la vue ne montre jamais qu’un découpage.
  - Par spécialité : Médecins libéraux › Généralistes ou Spécialistes › spécialité (ou généralistes hors expertise particulière, MEP). Le dernier zoom montre directement les trois secteurs, sans case.
  - Par secteur : la case « Par secteur conventionnel », cochée au zoom des médecins libéraux, remplace les généralistes et les spécialistes par trois secteurs. Le zoom sur un secteur montre ses généralistes et ses spécialistes ; le zoom sur l’un d’eux, leurs spécialités dans ce secteur, niveau final. Cochée au zoom des généralistes ou des spécialistes, la case remplace leurs composantes par leurs trois secteurs.
- **Décocher en chemin** ramène à la vue équivalente sans secteur (« Secteur 2 Optam › Spécialistes » devient « Spécialistes ») ; le bloc sélectionné le reste.
- **Fil d’Ariane** : « Médecins libéraux › Secteur 2 Optam › Médecins spécialistes › Ophtalmologie ». **Adresse** : un niveau du chemin par secteur est un bloc d’un secteur zoomé ; les adresses de la version précédente ouvrent la vue équivalente.
- **Rendu** : plus d’accolade ni de bandes jointives. Les secteurs d’un même bloc portent le nom du secteur et trois nuances de sa couleur ; les blocs d’un même secteur, leur nom et leur couleur habituels.
- **Inchangés** : montants, méthode, fiche « Par secteur conventionnel », exports, comparaison d’années, tableau des flux. Une spécialité dans un secteur a le même montant et les mêmes financeurs par les deux chemins.
- **Documentation** : guide, limites, architecture, note de méthode ; captures des deux chemins (`docs/captures/secteurs/`).
- **Tests** : à chaque niveau des deux chemins, la somme égale le niveau au-dessus, financeur par financeur, chaque année, en CSBM et en DCSi ; mêmes flux pour une spécialité dans un secteur par les deux chemins ; état, adresse (anciennes adresses comprises), navigation, décocher en chemin ; navigateur à quatre largeurs.
- **À valider par l’auteur** :
  1. les MEP restent membres des généralistes : par spécialité, le zoom sur les généralistes montre hors MEP / MEP, et c’est le zoom sur l’un d’eux qui montre les secteurs ;
  2. décocher au milieu du chemin par secteur ramène à la vue équivalente sans secteur ; un membre dans un secteur devient ce membre montré par ses trois secteurs ;
  3. couleurs : nuances pour les secteurs d’un même bloc ; couleurs habituelles dans le zoom sur un secteur ;
  4. libellés longs tronqués dans le zoom sur un secteur sur petit écran : nom complet au survol et dans la fiche.

## 0.53.0 — 13 décembre 2026

Médecins libéraux par secteur conventionnel (demande de l’auteur ; note de méthode validée : `docs/lots/medecins-secteurs.md`).

- **Case « Par secteur conventionnel »**, au bout du fil d’Ariane, dans le zoom sur « Médecins libéraux », les généralistes, les spécialistes ou l’une de leurs spécialités (CSBM et DCSi). Elle est décochée par défaut.
- **Bandes** : cochée, la case subdivise chaque bloc de médecins en trois bandes jointives (secteur 1, secteur 2 Optam, secteur 2 hors Optam), en trois nuances de sa couleur. Une accolade porte le nom du bloc et son montant. Les montants des blocs ne changent pas.
- **Navigation** : la case reste cochée en zoomant jusqu’à la spécialité et en remontant ; elle s’exclut avec les modes de rémunération. Adresse `secteurs=1` ; une bande ouvre le zoom de son bloc.
- **Méthode (estimée)** :
  - dernière année : parts par spécialité publiées par la DREES (fiche 12, cabinets libéraux) ;
  - années précédentes : structure de la dernière année ajustée sur les parts globales de la première année publiées par la DREES, interpolées ;
  - imagerie et partage Optam / hors Optam des généralistes : data.ameli ;
  - dépassements : payés par les complémentaires et les ménages, au prorata de leur financement du bloc ;
  - prise en charge des cotisations : au secteur 1.
- **Fiche** : tableau « Par secteur conventionnel » (montant, part, dépassements, effectifs au 31 décembre, secteur 3 en effectif seulement) et écarts avec les sources. Fiche propre à chaque bande.
- **Exports** : l’adresse, la comparaison d’années, le tableau des flux, le CSV, le classeur et la légende de l’image exportée suivent la case.
- **Sources** : extraits des fiches 11 et 12 de la DREES complétés des pages utiles (même PDF ; données existantes inchangées) ; nouvelle source data.ameli « secteurs conventionnels » ; `data/secteurs.json` écrit par `outils/importer-secteurs.mjs`.
- **Documentation** : guide, limites, architecture, mise à jour, schéma de l’export JSON.
- **Tests** : valeurs relevées présentes sur leur page de l’extrait ; somme des bandes égale au bloc, financeur par financeur, chaque année ; aucun flux négatif ; parts de la première année retrouvées ; état et navigation ; export ; rendu dans le navigateur à quatre largeurs.
- **À valider par l’auteur** :
  1. trois nuances de couleur au lieu de trois motifs (les hachures signalent déjà le statut « estimé ») ;
  2. plafonnement des dépassements de la gynécologie et de la chirurgie orthopédique au montant payé par les complémentaires et les ménages, l’écart étant affiché dans la fiche ;
  3. cotisations du secteur 1 : part des centres de santé retirée au poids de la dernière année ; imagerie : aucune cotisation attribuée ; dépassements du secteur 1 au taux de l’ensemble des spécialistes ;
  4. part du secteur 2 des généralistes tirée de pourcentages arrondis et reconduite pour les premières années ;
  5. case aussi proposée en DCSi ;
  6. ventilation hors du classement des sources de la ligne « Sources » du diagramme.

## 0.52.1 — 12 décembre 2026

- **Montants des destinations au zoom** : zoomée, une famille de destinations affiche le montant de chacune de ses destinations à côté de son libellé, quand la place le permet, sans empiéter sur l’accolade de la famille. Test navigateur sur quatre largeurs d’écran.
- **Source** : comptes des hôpitaux publics (IGAS-IGF, 2025) relus le 12 décembre 2026 ; aucune valeur ne change.
- **À valider par l’auteur** : rien de particulier.

## 0.52.0 — 12 décembre 2026

Taxe sur les salaires des hôpitaux et zoom sur les destinations (demandes de l’auteur).

- **Impôts et taxes du secteur public hospitalier** (hôpitaux publics et ESPIC), que les comptes de la santé publient avec d’autres charges : désormais estimés d’après les comptes 2023 des hôpitaux publics (taxe sur les salaires et autres impôts, environ 4 % des charges ; IGAS-IGF, 2025, annexe I, tableau 9). Environ 3,8 Md€ en 2025 passent de « Amortissements, résultat » aux prélèvements obligatoires, sans changer le total de l’emploi ; fourchette jusqu’à 5,7 % des charges en comptant les autres versements sur rémunération.
- **Zoom sur une famille de destinations** (Salaires, Revenus libéraux, Charges externes, Biens et importations, Prélèvements obligatoires, Amortissements et résultat) : il la décompose en ses destinations, comme pour une famille d’offreurs ; fil d’Ariane, clic dans le vide, adresse, comparaison d’années et exports suivent.
- **Tests** : conservation du poste hospitalier, somme des destinations égale à la famille pour chaque année.
- **À valider par l’auteur** : autres versements sur rémunération (formation continue, mobilité ; 1,7 Md€) laissés dans la seule borne haute ; ratio des hôpitaux publics appliqué aux ESPIC.

## 0.51.1 — 12 décembre 2026

- **Arbitrages** (documentation seulement ; site inchangé) : validation par l’auteur des libellés des prélèvements obligatoires, du rangement des impôts sur les bénéfices des cliniques et, en bloc, des réglages d’interface laissés « à valider » de la 0.38.0 à la 0.50.0 (`docs/arbitrages.md`).

## 0.51.0 — 12 décembre 2026

Prélèvements obligatoires détaillés (demande de l’auteur).

- **Trois destinations** remplacent la destination unique, dans le regroupement « Prélèvements obligatoires », visibles en vue Détails et au zoom : cotisations patronales, cotisations des libéraux, impôts et taxes. Les montants ne changent pas : chaque composante des profils d’emploi est réaffectée telle quelle, et un test vérifie que le total est identique pour chaque profil et chaque année.
- **Fiche** : les salaires restent bruts (cotisations salariales et CSG comprises) ; les impôts sur les bénéfices des cliniques sont rangés avec les impôts et taxes ; pour les hôpitaux publics et les ESPIC, les impôts et taxes ne sont publiés qu’avec les autres charges et restent dans « Amortissements, résultat ».
- **Anciens liens** vers la destination unique : ils ouvrent le regroupement.
- **À valider par l’auteur** : libellés « Cotisations patronales », « Cotisations des libéraux », « Impôts et taxes » ; impôts sur les bénéfices des cliniques rangés avec les impôts et taxes.

## 0.50.1 — 12 décembre 2026

- **Fenêtre Pathologies** : une couleur par groupe identifié (dix teintes vérifiées pour le daltonisme, dégradé hospitalisations, soins de ville, prestations en espèces dans chaque tuile ; hachures pour les traitements chroniques et épisodes de soins, dans la teinte d’une pathologie apparentée) ; gris pour les groupes indéterminés (hospitalisations ponctuelles, sans pathologie repérée, soins courants, autres ALD, petits groupes regroupés) ; pathologies du message signalées par un contour épais et un libellé gras ; mêmes couleurs dans le graphique en bulles. Hospitalisation pour la Covid classée parmi les épisodes de soins (validé).
- **Libellé** : « Optique et dispositifs médicaux » (validé) ; test contre l’esperluette dans les libellés.

## 0.50.0 — 12 décembre 2026

Découpage de l’interface et corrections reportées.

- **Code** : `src/interface/app.js` découpé en modules (en-tête et bandeau, volets, barre d’outils, « Partager », zone du diagramme, pied, adresse et historique, pile de navigation, transitions), sans changement visible (rendu comparé sur 144 états) ; mesure de la zone du diagramme fiabilisée.
- **ONDAM** : taux officiel de la Commission des comptes, à périmètre constant, dans la fiche du périmètre et dans le bandeau de comparaison, à côté de l’évolution entre constats.
- **Libellés sans sigle** : puces « Sécurité sociale, État et collectivités », « Organismes complémentaires », « Ménages » ; « Biens et importations » ; formes courtes « Sécurité sociale et État » et « Complémentaires » ; en vue ONDAM, « Régimes obligatoires ».
- **Téléphone et clavier** : blocs du diagramme et liens du fil d’Ariane cliquables sur 24 px (44 px au toucher) ; contour de focus double sur les blocs.
- **Tests** : sept tests nouveaux.
- **À valider par l’auteur** : libellés retenus ; hauteur minimale de la scène abaissée de 380 à 345 px ; bandeau du fil d’Ariane plus haut au toucher ; « Optique & dispositifs médicaux » à écrire « Optique et dispositifs médicaux ».

## 0.49.0 — 12 décembre 2026

Fenêtres « i » du bandeau : reprise graphique (décisions de l’auteur du 12 décembre 2026 ; captures dans `docs/captures/dataviz-bandeau/`).

- **Un message par graphique** : chaque graphique porte un titre qui énonce son message clé, calculé à partir des données ; étiquettes directes, élément du message en couleur et reste en gris, aucune case muette (petites valeurs regroupées, barres au téléphone).
- **CSBM** : part de chaque financeur par année, l’année choisie mise en avant.
- **ONDAM** : dépenses publiques par fonction à deux niveaux (Insee, COFOG), la santé mise en valeur ; encadré « Santé ou protection sociale ? » (dans cette classification, la santé et la protection sociale sont distinctes ; les indemnités journalières maladie relèvent de la protection sociale) et champ de l’ONDAM.
- **Schéma d’emboîtement** : partie commune de la CSBM et de l’ONDAM mise en valeur, légende allégée.
- **DCSi** : rang de la France parmi les pays présentés et moyenne de l’Union européenne.
- **Pathologies** : treemap des groupes découpés par grand poste, les trois pathologies les plus coûteuses mises en avant (groupes non pathologiques en gris, nature de chaque groupe ajoutée aux données) ; graphique en bulles (patients, dépense par patient) avec la pathologie la plus coûteuse par patient rapportée à la dépense moyenne par personne ; rapprochement avec l’ONDAM et la CSBM.
- **Reste à charge** : effort selon le niveau de vie, effet de la complémentaire, ménages les plus exposés.
- **Importations** : le déficit des dispositifs médicaux mis en valeur face à l’excédent de la pharmacie, à côté du solde total.
- **Tests** : messages calculés, aucune tuile sans libellé, quatre tailles, axe-core dans les deux habillages.
- **À valider par l’auteur** : classement de l’hospitalisation pour Covid-19 parmi les épisodes de soins.

## 0.48.0 — 11 décembre 2026

Lisibilité au téléphone et accessibilité (suites du contrôle d’affichage du 11 décembre 2026, `docs/controles/2026-12-11-corrections-affichage.md`).

- **Diagramme au téléphone** : dessin à largeur utile minimale d’environ 700 px, déplacé au doigt (le geste existant ; clic dans le vide, pincement et zoom inchangés), avec l’indication « Faites glisser… » tant que la vue n’a pas bougé ; l’image exportée reste complète.
- **Plancher de police** : 10 px dans le dessin, 11 px dans les pages ; impression de la vue lisible (environ 8 pt au lieu de 4,5).
- **Cibles** : 24 px au moins, 44 px au toucher (boutons « i », puces, en-têtes de colonnes).
- **Clavier** : Échap dans « Partager » rend le focus au bouton ; Échap quitte la démo et rend le focus à « Démo ».
- **Documentation à 390 px** : onglets sur plusieurs lignes, en-tête non collant.
- **Tests** : lisibilité (aucun texte de moins de 9 px sur 25 vues, 5 tailles, 2 habillages), gestes ajustés.
- **À valider par l’auteur** : à 390 px, les destinations ne se voient qu’en faisant glisser le diagramme ; tuiles du bandeau un peu plus hautes au toucher.

## 0.47.5 — 11 décembre 2026

Corrections de données après le contrôle indépendant des chiffres (`docs/controles/2026-12-11-controle-chiffres.md`).

- **Traçabilité** : extraits des rapports de la CCSS (ONDAM et sous-objectifs 2021 à 2025, indemnités journalières 2021 à 2024) et de l’Insee (PIB, population) versés dans `sources/`, avec test de transcription.
- **ONDAM** : taux d’évolution officiel de la Commission des comptes (à périmètre constant) affiché dans la fenêtre « i » à côté de l’évolution entre constats.
- **Schéma d’emboîtement** : la partie commune de la CSBM et de l’ONDAM ne compte plus les accords des maisons de santé et des CPTS hors CSBM.
- **Statuts** : valeurs lues sur des graphiques de la DREES (comparaison internationale, reste à charge en part du revenu) passées au statut « estimé », précision de lecture indiquée.
- **Registre** : édition des comptes nationaux, adresse du rapport « Charges et produits », empreintes des douanes, CHU de `LICENCES.md`, écart ATIH 2023 arrondi à la précision de sa source ; la population 2023 est bien définitive (lecture du tableau de l’Insee précisée).
- **Outils** : `importer-drees.mjs` n’écrit qu’avec `--ecrire`.
- **À valider par l’auteur** : adresse du rapport « Charges et produits » (non ouvrable par automate) ; précision de lecture décrite dans la méthode pour la comparaison internationale.

## 0.47.4 — 11 décembre 2026

Corrections des textes (suites de la relecture du 11 décembre 2026).

- **Quatre périmètres** dans le Lisez-moi, le Guide et la démo, la vue Pathologies définie ; contradiction du Lisez-moi levée (« ni les patients »).
- **Guide** : mentions historiques « depuis la version 0.x » retirées.
- **Limites** : nouveau point « Vue Pathologies et bandeau ».
- **Aucun montant écrit à la main** dans `data/textes.json` (test étendu à ce fichier).
- **Exactitude** : fiches des audioprothèses et du reste à charge corrigées ; date de lecture des conditions de réutilisation ; total de l’exercice coordonné « calculé » (répartition estimée) ; proportion non sourcée retirée ; sigle AMO retiré des fiches.
- **À valider par l’auteur** : formulation du point « Vue Pathologies et bandeau » ; puces de filtre « AMO + État » et « AMC », encore à développer (lot de découpage de l’interface).

## 0.47.3 — 11 décembre 2026

Corrections des parcours et d’Explorer (suites du contrôle du 11 décembre 2026).

- **Année de départ** : en 2021, la démo, le parcours ONDAM et la question sur l’évolution affichent un texte de repli au lieu d’une évolution « entre 2021 et 2021 ».
- **Textes** : démo (totaux de la CSBM, « quatre cases » avec la vue Pathologies), parcours ONDAM (« Les écarts avec la CSBM »), réponse « au-delà des soins » complétée de la gouvernance (la DCSi se reconstitue chaque année).
- **Fil d’Ariane** : libellés lisibles, y compris pour les écarts de la vue ONDAM.
- **Recherche par phrase** plus tolérante (singulier et pluriel, nombres ignorés, deux tiers des mots suffisent).
- **Quatre questions nouvelles** : taux de prise en charge par offreur, reste à charge par habitant, poids dans le PIB, indemnités journalières (hors dépenses de crise).
- **À valider par l’auteur** : textes de repli de l’année de départ ; phrase de la démo sur le quatrième périmètre.

## 0.47.2 — 11 décembre 2026

Corrections du code (suites de la revue du 11 décembre 2026).

- **Formats** : plus de « NaN % » (une part indéfinie s’affiche « — »), ni « -< 1 M€ », ni « 10,0 Md€ » pour 9,96 Md€ (affiché « 10 Md€ »), ni « +0,0 % ».
- **Page d’accueil** : description sans année ; préchargement des modules (liste vérifiée par un test).
- **Code** : cinq exports inutiles retirés ; reprise des anciens identifiants d’adresse fiabilisée.
- **Tests** : invariants (aucune vue sans valeur numérique, adresse idempotente) et exports jusque-là sans test.
- **À valider par l’auteur** : « — » affiché à la place d’une part indéfinie.

## 0.47.1 — 11 décembre 2026

Vérification d’ensemble de la version 0.47.0 par six sessions de contrôle (rapports dans `docs/controles/2026-12-11-*.md`).

- **Chiffres** : aucune valeur fausse ; agrégats, pathologies, contexte, PIB et population conformes ; tous les bouclages de 2021 à 2025 tiennent ; les scripts d’import reproduisent les données à l’identique.
- **Sources** : 213 empreintes conformes ; deux éditions plus récentes repérées (comptes détaillés des organismes complémentaires avec 2025, Insee Ésane 2024).
- **Affichage et accessibilité** : 340 états, aucune violation axe-core, aucune erreur de console, aucun défilement horizontal ; 16 constats, surtout tailles de texte et de cibles au téléphone.
- **Parcours et Explorer** : réponses égales au recalcul pour 2021 à 2025, 145 liens partagés rouverts à l’identique ; cinq défauts de rédaction ou d’affichage relevés.
- **Corrections appliquées** : comparaison d’années refusée en vue Pathologies quand elle égale l’année affichée ; treemap sans tuile vide en cas de fonction nulle ; dépendance circulaire du code retirée (avec tests) ; typographie (espaces insécables, apostrophes, guillemets) et majuscule de la note du périmètre Pathologies.
- **À valider par l’auteur** : décisions proposées par les six rapports (questions posées le 11 décembre 2026).

## 0.47.0 — 11 décembre 2026

Bandeau enrichi (lot 6, `docs/lots/lot-6-bandeau.md`).

- **Ratios** : sous la CSBM, l’ONDAM et la DCSi, part du PIB et montant par habitant (statut « calculé »).
- **Fenêtres « i »** sur les six tuiles : définition, usages, champ (ce qui est compris ou non), graphique de contexte et sources ; schéma de l’emboîtement de la CSBM, de l’ONDAM et de la DCSi (chaque barre égale son agrégat publié, aucun écart réparti).
- **Graphiques de contexte** : financement de la CSBM ; dépenses publiques par fonction (Insee), l’ONDAM cité à côté avec la mention de champ ; dépense courante de santé en part du PIB, France, Union européenne et six pays (DREES, d’après l’OCDE, Eurostat et l’OMS) ; primes et reste à charge selon le niveau de vie (DREES, Ines-Omar 2023) ; solde des échanges de produits de santé (pharmacie, dispositifs) à côté du solde total, 2000, 2010 et 2011 à 2025 (douanes) ; rapprochement de la cartographie des pathologies. Chaque graphique a sa description et son tableau de données.
- **Données** : `data/contexte.json` et extraits dans `sources/` ; raison du report de la comparaison internationale corrigée dans `docs/arbitrages.md`.
- **Tests** : bouclage du schéma, transcription des extraits, textes sans chiffre, fenêtres à quatre tailles, clavier, Échap et retour du focus, axe-core dans les deux habillages.
- **À valider par l’auteur** : au téléphone, la ligne de ratios remplace le sous-titre des agrégats (repris dans la fenêtre) ; plafond de commandes visibles à l’arrivée relevé de 22 à 28 (les six « i ») ; valeurs de la DREES lues sur les graphiques des PDF (fiche 29, reste à charge en part du revenu), statut « calculé », à remplacer par les tableurs dès leur publication.

## 0.46.0 — 11 décembre 2026

Vue « Pathologies », quatrième périmètre (lot 5, `docs/recherche/pathologies.md`).

- **Dépenses remboursées par pathologie** (cartographie des pathologies et des dépenses de l’Assurance Maladie, 2021 à 2024) : sixième tuile du bandeau du haut ; bandeau de champ permanent avec l’année affichée (2025 non publiée : la vue montre 2024) et le rapprochement avec l’ONDAM réalisé et avec la CSBM financée par la Sécurité sociale ; diagramme groupes › grands postes › postes, prestations en espèces comprises, flux colorés par grand poste ; zoom sur les sous-groupes (niveaux 2 et 3) et sur les postes.
- **Fiches** : dépense affectée par patient (pas la dépense totale des patients), répartition, principaux postes, évolution ; rattachement à l’ONDAM et mode d’affectation des postes ; mise en garde sur les montants estimés de la psychiatrie et du SMR ; fiche du périmètre avec le rapprochement.
- **Navigation, exports, tableau des flux, légende, comparaison d’années et Explorer** gèrent ce périmètre ; mention ODbL de data.ameli dans les exports.
- **Diagramme, toutes vues** : un montant n’est plus jamais affiché sans son libellé (libellé seul s’il tient sur une ligne, montant au survol).
- **Tests** : vue à quatre tailles d’écran, navigation, exports, couleurs, aucun montant orphelin.
- **À valider par l’auteur** : rien de nouveau (couleurs par grand poste et formes abrégées validées le 11 décembre 2026).

## 0.45.2 — 11 décembre 2026

- **Navigation** : le bouton « ← Retour » de la fiche n’apparaît plus quand le cran précédent est la vue d’ensemble, où il doublait la croix (décision de l’auteur). Échap vaut un clic dans le vide (validé) ; questions proposées dans les fiches validées en l’état.

## 0.45.1 — 11 décembre 2026

Licences : compatibilité avec les conditions des sources et rédaction des mentions (vérification demandée par l’auteur).

- **Périmètre précisé** (nouveau fichier `LICENCES.md`, page « À propos », README) : le dossier `sources/` (documents et extraits des organismes) et les chiffres publiés par les organismes ne sont pas couverts par les licences du site ; l’ODbL porte sur la base de données du site (sélection, structure, calculs, estimations), non sur ces contenus.
- **Sources aux conditions restrictives** nommées (ATIH, comptes financiers de certains CHU, rapports de solvabilité de Malakoff Humanis, document de méthode de la cartographie) : la réutilisation, notamment commerciale, des chiffres qui en proviennent relève des conditions de leur source.
- **Mention d’attribution exigée par l’ODbL** des données de data.ameli.fr ajoutée à « À propos », à l’onglet Lisez-moi du classeur et au JSON.
- **À valider par l’auteur** : portée, face au régime des informations publiques, des clauses non commerciales ou de réserve des droits d’organismes publics (ATIH, CHU), traitées par prudence comme opposables.

## 0.45.0 — 11 décembre 2026

Navigation, Explorer, démo et parcours guidés (lot 3, `docs/lots/lot-3-explorer.md`) ; cadrage du bandeau enrichi (lot 6, documentation). Totaux et montants inchangés.

- **Navigation** : le fil d’Ariane est une pile, chaque zoom et chaque sélection y ajoutent un cran. La croix de la fiche revient toujours à la vue d’ensemble ; le bouton « ← Retour » de la fiche revient au cran précédent (zoom et fiche compris ; année, périmètre et filtres inchangés). Un clic sur un autre bloc bascule la sélection ; un clic dans le vide du diagramme, comme Échap, remonte d’un cran. Un libellé de bloc se clique comme son bloc.
- **Explorer** : filtre par montant (flux d’au moins X Md€ de l’année et du périmètre affichés) ; quinze questions avec formulations et réponse directe tirée des données, retrouvées par une phrase tapée dans la recherche ; deux à quatre questions proposées par la fiche de chaque bloc, d’après sa nature et ses voisins.
- **Démo et parcours** : démo ramenée à six étapes (l’ONDAM et ses écarts en quatrième, renvois vers « Écarts et incohérences », « Sources et méthodes » et le Guide) ; explications d’interface passées dans le Guide ; nouveau type « parcours » avec « Pilotage de l’ONDAM » et « Les médecins libéraux en négociation », proposés dans Explorer. Captures de la démo régénérées.
- **Données** : `parcours.json` (formulations, réponses, liens, parcours), `recherche.json` (`noms_questions`) ; treize gabarits ajoutés ; les nœuds d’écart de l’ONDAM sont conservés par l’adresse.
- **Bandeau enrichi (lot 6, phase 1)** : note `docs/recherche/bandeau.md`, maquette et brief de la phase 2 ; choix de l’auteur inscrits ; raison du report de la comparaison internationale corrigée dans `docs/arbitrages.md` (la DCSi est l’agrégat international du SHA).
- **Tests** : règles de la pile, chaque geste dans le navigateur (souris, clavier, doigt), seuil exact, montant de chaque question égal au graphe, deux à quatre questions par bloc, parcours, accessibilité des nouveaux écrans.
- **À valider par l’auteur** : au sommet d’un zoom, le clic dans le vide et Échap reviennent à la vue d’ensemble ; « ← Retour » affiché même quand le cran précédent est la vue d’ensemble (doublon de la croix) ; filtre « au moins X » ; textes des quinze questions, de leurs formulations et des deux parcours (surtout les phrases sur les médecins généralistes et sur le « reste » des soins de ville).

## 0.44.0 — 11 décembre 2026

Licences du site (décision de l’auteur du 11 décembre 2026).

- **Trois licences libres, à partage dans les mêmes conditions** : code sous EUPL 1.2 (fichier `LICENSE`) ; textes, schémas, diagrammes et images exportées sous CC BY-SA 4.0 ; données mises en forme et exportées sous ODbL 1.0, déjà imposée par la cartographie des pathologies (dossier `LICENSES`). Réutilisation libre, y compris commerciale, en citant l’auteur et en diffusant les œuvres et bases dérivées sous la même licence. Les chiffres des organismes sources restent soumis à leurs propres conditions.
- **À propos** : rubrique « Conditions de réutilisation du site » rédigée (elle indiquait « à préciser ») ; README et `CITATION.cff` (champ `license`) mis à jour.
- **Exports** : « © » et licence dans la signature des images ; ligne « Licence » dans l’onglet Lisez-moi du classeur ; champs `licence`, `licences` et `mention` dans le JSON.
- **À valider par l’auteur** : avis d’un juriste sur la titularité des droits (création personnelle, sujet proche des fonctions de l’auteur), sur la compatibilité de ces licences avec les conditions des sources, et sur la rédaction des mentions.

## 0.43.0 — 11 décembre 2026

Évolution des montants (lot 2 de la feuille de route, `docs/lots/lot-2-evolution.md`) ; méthode d’affectation de la cartographie des pathologies (lot 5). Totaux et montants inchangés.

- **Courbes** : série complète des financeurs, modes de rémunération, offreurs et agrégats dans la fiche et l’infobulle de survol ; dernière année provisoire distinguée (point creux, pointillés), statut visible. Jamais en aval (intermédiaires, destinations), où le profil d’emploi d’une seule année rend toute évolution mécanique.
- **Croissance annuelle moyenne** : rubrique de la fiche, période réglable (de 2023 à la dernière année par défaut, portée par l’adresse), avec ses limites (euros courants, année provisoire, révision des éditions, crise de 2021-2022).
- **Comparaison d’années** : flux colorés selon que leur croissance est plus rapide, plus lente ou comparable (à moins d’un point près) à celle du total de la vue ; aval et écarts de répartition grisés avec mention ; légende dans le bandeau, colonne « Sens » dans le tableau des flux ; palette brun-orangé et bleu, contraste vérifié.
- **Prix et volume** : partage de la DREES (jeu « Partage volume/prix », édition 2026) dans la fiche de 13 postes, médicaments compris ; taux annuels repris tels que publiés, taux de période calculés ; pour un poste plus large que le nœud, mention « taux du poste, non du nœud » ; rien d’estimé ailleurs.
- **Images exportées** : la version ne figure plus qu’une fois, dans la signature.
- **Pathologies (données, pas encore affichées)** : règle d’affectation confirmée par le document de méthode de l’Assurance Maladie (avril 2026, fourni par l’auteur, conservé dans `sources/ameli-cartographie/`) : affectation directe des séjours et des indemnités journalières maternité, forfait de soins courants, proratisation des autres postes. Mode d’affectation par poste et mises en garde (psychiatrie et SMR valorisés à partir des dotations) ajoutés à `data/pathologies.json`.
- **Données** : clé `volume_prix` de `consommation.json`, extrait `sources/drees/cns_partage_volume_prix-2021-2025.csv`, `outils/importer-volume-prix.mjs` ; source `ameli_cartographie_methode`.
- **Tests** : aval sans évolution, taux recalculé, classe de couleur selon l’écart de croissance, contrastes et axe-core, décomposition égale à la source ; mode d’affectation par poste et empreinte du document de méthode.
- **À valider par l’auteur** : année de départ par défaut (2023) et années de crise (2021-2022) retenues pour la croissance annuelle moyenne.

## 0.42.0 — 11 décembre 2026

Honoraires par professionnel libéral (lot 4 de la feuille de route ; note de faisabilité `docs/recherche/specialites.md`).

- **Fiches** des spécialités et des professions libérales (21 fiches) : honoraires versés par l’Assurance Maladie (data.ameli, dépassements compris, perçus en cabinet et en clinique) divisés par l’effectif des libéraux exclusifs et mixtes de la même source, au 31 décembre, de 2021 à 2025, statut « calculé ». Les infirmiers ont désormais un ratio ; les chirurgiens-dentistes en ont deux (omnipraticiens, orthodontie).
- **Fiche « Médecins spécialistes »** : tableau de 23 spécialités (honoraires, effectif libéral, honoraires par praticien), dans l’ordre alphabétique.
- **Mentions** : « honoraires, pas un revenu ; champ différent du montant du bloc » ; « plateau technique » pour la radiothérapie, la radiologie, la médecine nucléaire, l’anatomopathologie et l’orthodontie. Pédicures-podologues exclus (rupture de série en 2025, non expliquée).
- **Ratio par professionnel existant** des spécialistes et de l’ensemble des médecins : conservé, avec une note sur les honoraires perçus en clinique, qu’il ne comprend pas (comptés avec les cliniques dans la CSBM) ; même précision dans « Sources et méthodes ».
- **Sources** : nouvelle source `ameli_demographie_liberaux` ; consultation du 8 décembre 2026 ajoutée à `ameli_honoraires`.
- **Tests** : valeurs égales aux extraits de data.ameli, calcul, regroupements, mentions, tableau réservé aux spécialistes, fiches à quatre tailles d’écran.
- **À valider par l’auteur** : mention « plateau technique » étendue à la médecine nucléaire et à l’anatomopathologie ; note « clinique » aussi sous le ratio de l’ensemble des médecins ; aucune ligne pour la chirurgie orthopédique (la source ne donne que l’ensemble des chirurgiens).

## 0.41.1 — 11 décembre 2026

Dépenses par pathologie, lot 5, phase 2 : données et calcul seulement (site inchangé : le fichier n’est pas encore chargé).

- **Données** : extrait complet de 2021 à 2024 de la cartographie des pathologies et des dépenses de l’Assurance Maladie (data.ameli.fr, jeu « depenses », version du 6 juillet 2026, licence ODbL), importé dans `data/pathologies.json` : 79 groupes et le total, 27 postes de l’Assurance Maladie regroupés en 18 postes, effectifs de patients ; source `ameli_cartographie`.
- **Calcul** : module `src/pathologies.js` (graphe groupes › grands postes › postes, fiche d’un groupe avec dépense affectée par patient, rapprochement avec l’ONDAM réalisé et avec la part Sécurité sociale de la CSBM) ; 20 tests (additivité des montants à tous les niveaux, non-additivité des patients, rapprochement de 2021 à 2024).
- **Correction** : `docs/recherche/data-ameli.md` § 3.10, les montants sont exclusifs entre les groupes, les patients non.
- **À valider par l’auteur** : document de méthode d’affectation des dépenses de l’Assurance Maladie à fournir (règle de répartition des dépenses non spécifiques marquée « supposée ») ; clause de partage de la licence ODbL à soumettre au juriste ; rattachement de l’invalidité, des rentes AT-MP et des indemnités journalières maternité au hors-champ de l’ONDAM.

## 0.41.0 — 11 décembre 2026

Exports (lot 1 de la feuille de route, `docs/lots/lot-1-exports.md`).

- **Classeur Excel de la vue** : six onglets (Lisez-moi, Flux, Nœuds, Séries 2021 à la dernière année avec statut, Sources, Écarts), totaux égaux au diagramme.
- **Jeu de données complet en JSON**, avec ses métadonnées (statut, source, date de contrôle) ; schéma documenté dans `docs/schema-export-json.md`.
- **Impression** de la vue (une page A4 paysage) et de la fiche d’un nœud (portrait) ; « Enregistrer en PDF » passe par l’impression du navigateur.
- **Mode intégrable** (`?integre=1`) : le seul diagramme, avec le lien vers le site et la citation ; code `<iframe>` dans « Partager ». Survol seul, sans fiche ni zoom.
- **Images PNG et SVG** recadrées sur le dessin : marge régulière, titre (vue, périmètre, année, filtres, comparaison), pied renvoyé à la ligne dans la largeur.
- **Bibliothèque embarquée** : SheetJS 0.18.5 dans `vendor/xlsx/`, chargée au clic seulement ; le site n’appelle toujours aucun service extérieur. Sa faille connue (CVE-2023-30533) touche la lecture de fichiers, que le site ne fait pas. Le test des domaines tiers admet, pour ce seul fichier, une liste figée d’identifiants d’espaces de noms XML jamais chargés (autorisation de l’auteur du 10 décembre 2026).
- **Tests** : onglets et totaux pour chaque périmètre et année, relecture du fichier produit, JSON complet, impression, mode intégrable et menu « Partager » à quatre tailles, images cadrées sur neuf cas, empreinte de la bibliothèque.
- **À valider par l’auteur** : contenu des onglets du classeur (colonnes de « Séries », onglet « Écarts » en texte brut).

## 0.40.0 — 10 décembre 2026

Régimes d’assurance maladie en vue financière, à la demande de l’auteur (`docs/recherche/regimes-puma.md`). Total de la Sécurité sociale inchangé chaque année.

- **Qui paie** : depuis la LFSS pour 2016 (protection universelle maladie), la branche maladie du régime général finance les prestations de droit commun des régimes agricoles et de la plupart des régimes spéciaux, qui les gèrent. Le bloc « Régime général et régimes intégrés » (ancien « Régime général et assurés rattachés ») les porte. Chaque autre régime ne garde que la part de ses prestations spécifiques qu’il finance lui-même : charges spécifiques hors frais de gestion, moins la part couverte par la dotation d’équilibrage du régime général (CCSS, fiche 4.16, tableaux 1 et 2 ; fiche 4.3). La clé remplace les charges de droit commun « PUMa », qui décrivaient la caisse gestionnaire.
- **Effet** : les régimes agricoles passent d’environ 10 Md€ à moins de 0,2 Md€ de la CSBM, les régimes spéciaux d’environ 4 Md€ à moins de 0,2 Md€. Les salariés agricoles, la CNMSS et la CAVIMAC n’ont plus de bloc (rien de financé par eux-mêmes) ; la fiche de leur groupe les nomme. L’Assemblée nationale et le Sénat, dont la CCSS classe toutes les charges en « spécifique », ont désormais une part ; la phrase du guide qui les disait rattachés à la Caisse nationale est corrigée.
- **Fiches des organismes** : la lecture par caisse gestionnaire (charges « PUMa » et spécifiques) reste la mesure principale ; la clé de financement du bloc s’y ajoute, avec sa méthode.
- **Données** : dotations d’équilibrage par régime et charges de gestion des charges spécifiques, dont celles de la CANSSM, transcrites des rapports de la CCSS de 2023 à 2026. La gestion de la CANSSM n’est pas publiée pour 2021 : la valeur de 2022 est reportée, et la clé de 2021 est estimée.
- **Textes** : point « Niveaux des financeurs » de la page « Limites », guide, notes de `outils/importer-organismes.mjs`.
- **Tests** : transcription des dotations et de la gestion, règle de la clé et sa conservation, régimes sans bloc nommés dans la fiche, total inchangé.
- **À valider par l’auteur** :
  - dotation d’équilibrage supposée couvrir prestations et gestion au prorata, et gestion hors CANSSM répartie entre régimes au prorata, faute de détail publié ;
  - report de la gestion de la CANSSM de 2022 sur 2021 ;
  - même structure de dépense supposée pour tous les régimes, alors que les charges spécifiques des exploitants agricoles sont sans doute surtout des indemnités journalières.

## 0.39.1 — 10 décembre 2026

- **Prise en main et usages** (lot D, documentation seulement) : note `docs/prise-en-main.md`, avec la critique de la démo, trois parcours ciblés pour un public interne, le script et le storyboard d’une vidéo de 2 min 30, les publics et les limites, les conditions d’une diffusion interne, les pistes de valorisation et les questions au déontologue.
- **À propos** : la rubrique « Contact » renvoie désormais à la page « Retours » (correction de la 0.39.0, qui l’annonçait sans l’avoir faite).
- **À valider par l’auteur** : forme de la démo, forme et priorité des parcours, production de la vidéo, canal des retours internes, date du choix de la licence (questions posées le 10 décembre 2026).

## 0.39.0 — 9 décembre 2026

Retours des utilisateurs (demande de l’auteur du 9 décembre 2026).

- **Page « Retours »** dans la documentation (onglet entre « Versions » et « À propos », lien dans le pied du diagramme) : formulaire avec type de retour (erreur ou problème de données, bug, demande d’évolution, question, remarque), importance, profil, message et vue d’origine, remplie depuis le diagramme. Il prépare un courriel que la messagerie de l’utilisateur envoie ; rien n’est envoyé ni stocké par le site. Texte de repli à copier si la messagerie ne s’ouvre pas.
- **Traitement** décrit sur la page : relevé hebdomadaire, synthèse anonymisée dans `docs/retours.md` (dépôt public), courriel supprimé ensuite ; ni information confidentielle ni donnée de patient.
- **Adresse** : alias dédié de la boîte de l’auteur, assemblé au clic (exception à la règle « aucune adresse électronique dans le dépôt », `docs/arbitrages.md`).
- **À propos** : rubriques « Contact » et « Vie privée » mises à jour. Onglet « Guide d’utilisation » renommé « Guide » pour que les huit onglets tiennent sur une ligne.
- **Tests** : composition du courriel, vue d’origine, contrôle des champs, aucune requête externe, messagerie ouverte une fois, page dans la navigation commune.
- **À valider par l’auteur** :
  - libellés des choix du formulaire (types, importance, profils) ;
  - texte « Ce que deviennent les retours ».

## 0.38.2 — 8 décembre 2026

Feuille de route (documentation seulement ; site inchangé) : le lot 1 (exports) reprend le cadrage des images PNG et SVG, mal cadrées (ligne de sources coupée à droite, largeur de la fenêtre au lieu de celle du dessin, ni marge ni titre).

## 0.38.1 — 8 décembre 2026

Feuille de route des fonctionnalités (documentation seulement ; site inchangé).

- **Lots de travail** décidés avec l’auteur, briefs dans `docs/lots/` : exports (Excel multi-onglets, JSON complet, impression, mode intégrable), évolution des montants (sparklines, taux de croissance annuel moyen, différentiel, prix et volume), Explorer (filtre par montant, questions selon le nœud), montants par spécialité et dépenses par pathologie (notes de faisabilité d’abord), prise en main et usages.
- **Propositions écartées ou reportées**, avec leur raison : `docs/arbitrages.md`, « Points reportés ».

## 0.38.0 — 8 décembre 2026

Vue ONDAM : honoraires en clinique et écarts nommés d’après leur contenu ; transfert de portefeuille des complémentaires (suites de la revue de cohérence, arbitrages de l’auteur du 8 décembre 2026). CSBM et totaux par financeur inchangés.

- **Honoraires des praticiens libéraux en clinique** : comptés avec les cliniques dans la CSBM, ils sont rangés avec les médecins libéraux en soins de ville dans la vue ONDAM, comme l’ONDAM le fait vraisemblablement (estimation sur indices : tableaux 3 et 4 du rapport de mai 2026 de la Commission des comptes de la sécurité sociale ; indicateur du REPSS « Maladie », annexe 1 du PLACSS 2025).
- **Écarts de la vue ONDAM nommés d’après leur contenu**, sourcé par la DREES (édition 2026, annexes 1 et 2) : « Soins de ville hors CSBM » (soins infirmiers et de kinésithérapie aux personnes dépendantes, actes de prévention, nets d’éléments en sens inverse) ; « Déficit hospitalier et autres écarts » (la CSBM compte les soins financés par le déficit des hôpitaux publics, l’ONDAM les seuls versements de l’Assurance Maladie) ; « Établissements hors CSBM » en 2021 et 2022, quand l’écart change de sens. Les fiches donnent les montants sourcés en « dont », sans décomposer l’écart.
- **Organismes complémentaires** : le saut des entreprises d’assurance en 2024 tient en partie au transfert du portefeuille santé de La Mutuelle Générale vers LMG Assurances (DREES, rapport 2025 sur les organismes complémentaires, fiche 2.1) ; point d’écart réécrit (part du transfert dans la CSBM non publiée), fiches des familles complétées.
- **Diagramme** : libellés des nœuds d’écart ajustés à la place disponible, avec des formes courtes.
- **Textes** : Lisez-moi (resserré pour tenir en deux pages imprimées), Limites, point d’écart ONDAM-CSBM et fiches mis à jour.
- **À valider par l’auteur** :
  - formes courtes affichées quand la place manque : « Hors CSBM » et « Déficit et autres » ;
  - statut « estimé » des postes « Médecins libéraux » et « Établissements privés » de la vue ONDAM.

## 0.37.0 — 8 décembre 2026

Accords des maisons de santé et des CPTS au titre de l’exercice (session de recherche dédiée, note `docs/recherche/aci-structures.md` ; arbitrages de l’auteur du 8 décembre 2026). CSBM et totaux par financeur inchangés.

- **Base de l’exercice pour les deux accords** : l’accord des maisons de santé reprend la série de l’Assurance Maladie (2021 à 2023) et la Cour des comptes (2024) ; son exercice 2025, non publié, est estimé par sa dernière croissance annuelle, la croissance ralentissant chaque année. L’accord des CPTS est lu dans Open DAMIR par année de soins, exercice de rattachement des paiements (nouveau tableau `sources/open-damir/cpts-annee-soins.tsv`) ; son exercice 2025 est estimé à un an de recul.
- **Consommation de soins inchangée** : maisons de santé et CPTS gardent la part des accords comptée par la DREES, partagée au prorata des montants dus de l’année (exercices 2025 estimés compris).
- **Vue ONDAM** : le poste « Structures d’exercice coordonné » prend les montants dus des deux accords au lieu de leur part de la CSBM ; l’écart est pris sur le reste non rapproché des soins de ville, les autres postes sont inchangés et le sous-objectif reste égal au montant publié.
- **Fiches** : série de l’IGAS (rapport n° 2026-037R) et crédits du fonds d’intervention régional attribués par les agences régionales de santé, en repères « FIR (ARS), hors ACI » (le FIR est un sous-objectif de l’ONDAM).
- **Point d’écart « aci-msp-cpts »** : la part rattachée aux médecins est stable (de 42 à 45 % des montants dus de 2021 à 2024) ; question à la DREES reformulée, exercice 2025 de l’accord des maisons de santé demandé à l’Assurance Maladie.
- **Tests** : assiette exacte du poste dans la vue ONDAM, autres postes inchangés, somme égale au sous-objectif publié, exercices 2025 estimés, absence du libellé « hors Assurance Maladie ».
- **À valider par l’auteur** :
  - méthode d’estimation de l’exercice 2025 de l’accord des maisons de santé : dernière croissance annuelle (213,4 M€) plutôt que la moyenne de 2022 à 2024 (217,5 M€).

## 0.36.0 — 8 décembre 2026

Revue de cohérence d’ensemble (`docs/controles/2026-12-08-revue-coherence.md`) et ses suites (arbitrages de l’auteur du 8 décembre 2026). CSBM et totaux par financeur inchangés.

- **Vue ONDAM, écart affiché et non absorbé** : les indemnités journalières prennent leur montant publié par la Commission des comptes de la sécurité sociale (elles étaient gonflées par la répartition au prorata : 18,5 Md€ affichés en 2024 pour 17,1 publiés). Les postes mesurés par la CSBM prennent leur assiette ; le reste du sous-objectif n’est plus réparti : « Soins de ville non rapprochés » (de 7,8 à 15,6 Md€ selon l’année) et « Écart des établissements » (dépassement du sous-objectif par la CSBM, de 0,9 à 6,8 Md€), affichés à part.
- **Démo** (étape 6) et question « Indemnités journalières » d’Explorer : montant publié.
- **Écarts et incohérences** : CSBM et DCSi 2024 des éditions 2025 et 2026 des comptes de la santé ; nouveau point sur le saut des entreprises d’assurance dans le financement de la CSBM en 2024 ; hypothèse sur le classement des honoraires des praticiens en clinique dans l’ONDAM (non confirmée par les rapports de la CCSS de mai et d’octobre 2026 : rien n’est basculé).
- **Registre** : ouvrage 2025 des comptes de la santé (copie de vie-publique.fr) ; jeu `cns_financement` retéléchargé le 8 décembre (identique).
- **Fiches de l’aval** (destinations, intermédiaires) et des nœuds d’écart : plus de ligne « Évolution », qui ne reflétait que les recettes des offreurs (profils d’emploi 2023).
- **Textes** : ce que « contrôlé » veut dire pour une estimation (Lisez-moi, Sources et méthodes) ; fiches des indemnités journalières (maternité hors ONDAM, 2021 au régime général seul), des pharmacies (rétrocession, achats directs), des familles « Prélèvements obligatoires » et « Amortissements, résultat » (impôts des hôpitaux) ; Limites et bandeau de la vue ONDAM.
- **Tests** : indemnités journalières égales au montant publié ; reste ou dépassement égal au sous-objectif moins les assiettes ; colonne des postes égale à l’ONDAM. La non-régression « avec écarts » ne porte plus que sur la CSBM ; la variante sans écarts reste identique à l’original.
- **À valider par l’auteur** :
  - libellés des nœuds d’écart : « Soins de ville non rapprochés », « Écart des établissements » (court, pour tenir à 768 px de large) ;
  - statut « calculé » des nœuds d’écart ONDAM (différence de montants publiés) et statut « estimé » des postes mesurés par la CSBM ;
  - honoraires des praticiens libéraux en clinique laissés dans l’assiette des établissements privés de la vue ONDAM, faute de texte de la CCSS ; à basculer en soins de ville si une source le confirme ;
  - rédaction des hypothèses du point sur les entreprises d’assurance (rupture de champ ou évolution du marché).

## 0.35.1 — 8 décembre 2026

Structures d’exercice coordonné : arbitrages de l’auteur sur la 0.35.0 (`docs/arbitrages.md`, points 22 à 24). CSBM et totaux par financeur inchangés.

- **« Autres contrats » des médecins non prise pour les accords** (montants plats, alors que les accords doublent) : le complément se limite à l’écart positif de « ROSP et contrats » face à Open DAMIR hors centres, nul de 2021 à 2024 et de 11 M€ en 2025. Maisons de santé et CPTS réunies : 57, 98, 124, 164 et 133 M€ de 2021 à 2025 (la ligne « Structures territoriales » de la DREES, plus 11 M€ en 2025). « Autres contrats » des généralistes et des spécialistes revient au montant publié. Déduction des forfaits des centres avant comparaison et partage au prorata des montants versés : validés.
- **Fiches** de la famille, des maisons de santé et des CPTS validées par l’auteur, phrase sur l’écart adaptée ; marques « à valider » retirées. Limites, guide, architecture, point d’écart et note de recherche mis à jour.
- **Total de la famille** au statut « calculé » (poste p21400 et montants publiés) ; les membres restent estimés. 4,19 Md€ en 2025.
- **Diagramme** : un flux d’emploi de moins de 1 M€ est désormais tracé s’il porte au moins 5 % de son nœud. Sans cela, les CPTS de 2021 (12 M€) auraient montré 2 M€ « non répartis » (cotisations et revenus des autres professionnels, moins de 1 M€ chacun). Les autres nœuds ne changent pas.
- **Tests** : complément limité à « ROSP et contrats », « Autres contrats » égal au montant publié, total calculé, fiches validées ; conservation et non-négativité inchangées.

## 0.35.0 — 8 décembre 2026

Structures d’exercice coordonné : version prudente des accords des maisons de santé et des CPTS (arbitrages de l’auteur, `docs/arbitrages.md`, points 20 et 21). CSBM et totaux par financeur inchangés.

- **Maisons de santé et CPTS dans la CSBM** : ligne « Structures territoriales de santé » des généralistes et des spécialistes, plus au plus l’écart que les lignes « ROSP et contrats » et « Autres contrats » des médecins laissent inexpliqué face à Open DAMIR, plafonné aux montants versés. Analyse refaite pour chaque année (note de recherche, § 11) : une fois déduits les forfaits des centres que le modèle range dans « ROSP et contrats » (rémunération spécifique des centres médicaux et polyvalents surtout, arbitrage 0.32.0), Open DAMIR verse aux médecins hors centres plus que ce qui reste de la ligne de 2021 à 2024 (écart nul) ; 11 M€ en 2025. « Autres contrats », de contenu non publié, est retenue entière. Complément : 37, 29, 28, 28 et 39 M€ de 2021 à 2025. Maisons de santé et CPTS réunies : 94, 127, 152, 192 et 161 M€ (au lieu des montants versés, 115 à 396 M€).
- **Surplus des versions 0.33.0 et 0.34.0 annulé** : rien n’est pris sur la permanence des soins, le forfait médecin traitant, le SAS, les assistants, l’article 51, les honoraires ni sur les autres professions de ville ; leurs modes reviennent aux lignes publiées (moins les centres de santé). « Autres contrats » des généralistes tombe à zéro (retenue entière pour les accords).
- **Partage** entre maisons de santé et CPTS au prorata des montants versés de l’année (en 2024 : 95 et 97 M€).
- **Montants versés en repères hors champ** : les fiches des maisons de santé et des CPTS comparent le montant versé au nœud (en 2024, 181 contre 95 M€ et 183 contre 97 M€) et expliquent l’écart (part de l’accord vraisemblablement hors des soins de la CSBM : coordination, projets ; trésorerie des CPTS). Les CPTS sont comparées au versement d’Open DAMIR. Le point d’écart des accords pose la question à la DREES (soins de la CSBM, prévention ou gouvernance).
- **Total de la famille** : poste p21400 plus la part comptée des accords ; 4,22 Md€ en 2025 (au lieu de 4,46), statut estimé.
- **Fiches** : famille, maisons de santé et CPTS réécrites (CPTS : financement de projets pour les professionnels, non de soins) ; limites, guide, architecture et note de recherche mis à jour.
- **Tests** : complément recalculé depuis Open DAMIR et plafonné, modes touchés limités à « ROSP et contrats » et « Autres contrats » des médecins, autres modes égaux aux lignes publiées, partage au prorata, écart au montant versé, non-négativité de tous les modes et offreurs. Import des modes : plus de « -0 » dans les montants recalculés.
- **À valider par l’auteur** :
  - méthode de l’écart : déduire les forfaits des centres rangés dans « ROSP et contrats » avant de comparer à Open DAMIR hors centres (sans cette déduction, l’écart brut serait de 17 à 100 M€ selon l’année, 51 M€ en 2024) ;
  - « Autres contrats » retenue entière (au plus), ce qui vide ce mode chez les généralistes ;
  - partage au prorata des montants versés (proposition ; l’autre option était d’attribuer la ligne à l’un des deux) ;
  - textes des fiches de la famille, des maisons de santé et des CPTS ;
  - statut du total de la famille : laissé « estimé », à réinstruire une fois la ventilation finalisée (arbitrage du 8 décembre 2026).

## 0.34.0 — 8 décembre 2026

Structures d’exercice coordonné : surplus des accords pris sur toutes les professions de ville, CPTS aux versements d’Open DAMIR (arbitrages de l’auteur, `docs/arbitrages.md`, points 17 à 19). CSBM et totaux par financeur inchangés.

- **Surplus des accords** (montants versés moins ligne « Structures territoriales » de la DREES) : retiré au prorata des contrats et assimilés de toutes les professions de ville, médecins compris (généralistes, spécialistes, infirmiers, kinésithérapeutes, sages-femmes, chirurgiens-dentistes), après retrait des centres et de la ligne de la DREES, au lieu des seules autres professions. Dans chaque offreur, la part retirée est répartie entre ses modes de contrats au prorata. Surplus : 58 M€ en 2021, 116 M€ en 2022, 159 M€ en 2023, 200 M€ en 2024, 274 M€ en 2025 ; en 2025, 210 M€ sont pris sur les généralistes, 32 M€ sur les spécialistes, 14 M€ sur les infirmiers, 11 M€ sur les chirurgiens-dentistes, 7 M€ sur les kinésithérapeutes et moins de 1 M€ sur les sages-femmes. Aucun mode ni offreur négatif, chaque année, financeur par financeur.
- **CPTS aux versements d’Open DAMIR** (nature 1927) de 2021 à 2025 : 25, 88, 130, 183 et 215 M€. Les montants de la Cour des comptes (2022) et du Sénat (2023) deviennent des repères de la fiche. Maisons de santé inchangées. Le partage de la ligne de la DREES suit (part des maisons de santé en 2023 : 54 % au lieu de 56 %).
- **Trésorerie des CPTS** (IGAS, rapport n° 2026-037R, p. 34) citée dans la fiche des CPTS et dans le point d’écart des accords, comme indice qu’une partie de l’accord ne finance pas encore de soins ; le classement de la DREES ne change pas.
- **Fiches** : textes de la famille, des maisons de santé et des CPTS réécrits (à valider). Limites, guide et architecture mis à jour ; la limite et le guide précisent que l’emploi de l’accord des CPTS suit l’enquête de l’IGAS (version 0.32.2).
- **Tests** : versements des CPTS, prorata du surplus par profession, contrats des généralistes après retraits, non-négativité de tous les modes et offreurs.
- **À valider par l’auteur** :
  - en 2025, les modes de contrats des généralistes portent 210 M€ du surplus (permanence des soins : 170 M€ au lieu de 190 M€ publiés, par le prorata) ;
  - réduction des contrats répartie entre les modes au prorata, faute de savoir sur quelle ligne la DREES compte l’accord ;
  - textes des fiches de la famille, des maisons de santé et des CPTS.

## 0.33.1 — 8 décembre 2026

Contrôle des chiffres de la 0.33.0 (détail : `docs/controles/2026-12-08.md`, onzième lot). Seules des dates de contrôle changent.

- **Conformes** : part de la ligne « Structures territoriales » rattachée aux médecins (2021 à 2025) ; modes de rémunération des trois types de centres de santé (somme des modes égale au centre) ; montants versés des accords des maisons de santé et des CPTS, relus à leurs sources (Assurance Maladie, Cour des comptes, Sénat, Open DAMIR) ; surplus retiré des autres professions de ville, vérifié offreur par offreur.
- **Reste non contrôlé** : le profil d'emploi des maisons de santé (convention, faute de source).

## 0.33.0 — 8 décembre 2026

Structures d’exercice coordonné : maisons de santé et CPTS aux montants versés, modes de rémunération des centres de santé (décisions de l’auteur transmises par la session principale). CSBM et totaux par financeur inchangés.

- **Maisons de santé et CPTS aux montants versés** au lieu de la part de la ligne « Structures territoriales » de la DREES. Maisons de santé, au titre de l’exercice : 90 M€ en 2021, 125 M€ en 2022, 154 M€ en 2023 (série de l’Assurance Maladie présentée aux partenaires conventionnels), 181 M€ en 2024 (Cour des comptes), 181 M€ en 2025 (2024 reconduit, estimation). CPTS : 25 M€ en 2021, 183 M€ en 2024 et 215 M€ en 2025 (Open DAMIR, versements de l’année), 106 M€ en 2022 (Cour des comptes), 121 M€ en 2023 (Sénat, d’après l’Assurance Maladie). Bases différentes (exercice ou versement) précisées dans les fiches.
- **Retraits** : la ligne de la DREES reste retirée des généralistes et des spécialistes, partagée entre maisons de santé et CPTS au prorata des montants versés de l’année ; le surplus (58 M€ en 2021, 200 M€ en 2024, 274 M€ en 2025) est retiré des contrats et assimilés des infirmiers, kinésithérapeutes, sages-femmes et chirurgiens-dentistes, au prorata de leurs contrats après retrait des centres, financé par la Sécurité sociale (hypothèse : la société interprofessionnelle reverse l’accord aux professionnels membres et la DREES le compte dans leurs contrats ; statut estimé). Les contrats suffisent chaque année (en 2025, il en reste 28 M€ au total) : aucun recours aux honoraires. Les autres auxiliaires n’ont pas de contrats publiés.
- **Total de la famille** : poste p21400 plus montants versés ; statut estimé (accord des maisons de santé de 2025 reconduit ; retrait du surplus par hypothèse). En 2025 : 4,46 Md€ (au lieu de 4,18).
- **Modes de rémunération des centres de santé** : actes des praticiens salariés ; forfait médecin traitant, ROSP et aide à l’installation ; rémunération spécifique de l’accord national ; expérimentations de l’article 51 ; prise en charge des cotisations (DREES, édition 2025, fiche 10 ; 2025 : part de 2024 reconduite) ; montants d’Open DAMIR portés au champ des comptes de la santé ; leur somme égale le centre, financeur par financeur. En-tête « Modes de rémunération » actif pour les trois types de centres ; maisons de santé et CPTS : pas de modes (lacune motivée).
- **Écarts et incohérences** : le point des accords des maisons de santé et des CPTS passe en « Écarts à vérifier » (le reste non rattaché est réparti par hypothèse). **Fiches** : textes de la famille, des maisons de santé et des CPTS réécrits (à valider) ; repère « Part rattachée aux médecins par la DREES » ajouté. Limites, guide et architecture mis à jour.
- **Captures** : vues par mode des centres (1 440, 1 024 px, téléphone) et contrats des infirmiers ajoutées à `docs/captures/exercice-coordonne/`.
- **Tests** : montants versés, ligne de la DREES et surplus (contrats suffisants, Sécurité sociale seule), modes des centres (somme égale au centre, cotisations 2024 de la DREES), total estimé ; conservation et non-négativité par financeur et par mode, chaque année.
- **À valider par l’auteur** :
  - hypothèse du surplus dans les contrats des autres professions : en 2025, il absorbe presque tous leurs contrats (ceux des kinésithérapeutes et des sages-femmes tombent à 6 M€ et moins de 1 M€) ;
  - accord des maisons de santé de 2025 reconduit ; CPTS aux versements d’Open DAMIR, de base différente de la Cour et du Sénat ;
  - textes des fiches de la famille, des maisons de santé et des CPTS ;
  - total de la famille au statut estimé.
## 0.32.2 — 8 décembre 2026

Contrôle des chiffres, dixième lot, à la demande de l'auteur (détail : `docs/controles/2026-12-08.md`).

- **Emploi des ressources des CPTS** sourcé par le rapport de l'IGAS sur les CPTS (novembre 2026) : une part des dépenses va aux indemnisations et rémunérations des professionnels (partagées entre médecins généralistes et autres professions de ville, avec les cotisations correspondantes) ; le reste, que l'IGAS ne ventile pas (salariés, fonctionnement, trésorerie), demeure dans « Autres ». Statut estimé, contrôlé.
- **Maisons de santé** : aucune source chiffrée sur l'usage de l'ACI (Sénat, Cour des comptes, IRDES) ; la convention (« Autres ») est gardée et reste le seul chiffre non contrôlé.
- **Archive des poids du prototype** supprimée des données, du script d'import et des tests (conservée dans l'historique du dépôt).

## 0.32.1 — 8 décembre 2026

Arbitrages de l'auteur (détail : `docs/arbitrages.md`). Données inchangées.

- **0.32.0 validée telle quelle** : cotisations des centres de 2025 reprises de 2024 ; rémunération spécifique des centres et aide à l'installation rangées dans « ROSP et contrats » des généralistes ; part de l'État prise sur les seuls actes.
- **Chiffres non contrôlés** : les profils d'emploi des maisons de santé et des CPTS (convention, faute de source) et l'archive des poids du prototype restent signalés « non contrôlés », avec leur motif.

## 0.32.0 — 8 décembre 2026

Structures d’exercice coordonné : mise en œuvre des arbitrages de l’auteur sur la 0.31.0 (`docs/arbitrages.md`, liste « À faire », points 11 à 15). CSBM, totaux par financeur, totaux des cinq membres des centres et total de la famille inchangés.

- **Modes de rémunération** (point 11) : les montants des centres sont retirés, mode par mode, des offreurs d’origine. Forfaits de leur mode : rémunération spécifique et aide à l’installation de « ROSP et contrats » des généralistes, forfait patientèle de « Forfaits médecin traitant », ROSP de « ROSP et contrats », expérimentations de « Article 51 » ; rémunération spécifique et expérimentations des centres infirmiers et dentaires de « Contrats » des infirmiers et des chirurgiens-dentistes. Prise en charge des cotisations des centres (DREES, édition 2025, fiche 10 : de 2021 à 2024 ; 2025, même part qu’en 2024) retirée des modes « cotisations », au prorata des actes. Les honoraires ne perdent plus que les actes. Forfait patientèle et ROSP sont distingués d’après les natures d’Open DAMIR. Les modes diminués passent au statut estimé ; l’import s’arrête si un mode devient négatif.
- **Maisons de santé et CPTS** (point 12) : partage selon les montants versés de chaque année : 54,2 % pour les maisons de santé en 2022, 55,9 % en 2023 (bases différentes : exercice pour les maisons de santé, versements pour les CPTS), 49,7 % en 2024 ; 2021 reprend la part de 2022, 2025 celle de 2024. En 2023, maisons de santé 69 M€ (au lieu de 67), CPTS 55 M€ (au lieu de 57).
- **État** (point 13) : part publiée par la DREES pour l’ensemble des centres en 2024 (35 M€ sur 3 842, soit 0,9 %), reconduite chaque année et appliquée à chacun des trois types de centres, sur leurs actes ; retirée de l’État des offreurs d’origine. Maisons de santé et CPTS : État nul.
- **Autres actes des centres** (point 14 ; biologie, non renseigné, 16 M€ en 2025) : retirés des laboratoires au lieu des généralistes (laboratoires au statut estimé ; méthode de la fiche des centres médicaux et polyvalents mise à jour).
- **Captures** (point 15) : `docs/captures/exercice-coordonne/` régénérées (libellé court « Centres médicaux et polyv. »).
- **Textes** : limites (point « Structures d’exercice coordonné », point « Modes de rémunération »), guide, architecture.
- **Dates de contrôle** : celles de la 0.31.4 (financement des membres, total de la famille) sont gardées ; les nouvelles valeurs d’entrée (part de l’État et prise en charge des cotisations des centres, fiche 10 de l’édition 2025 ; montants versés de 2023 ; forfait patientèle et ROSP d’Open DAMIR) sont lues dans les extraits déjà contrôlés, sans nouvelle relecture des sources.
- **À valider par l’auteur** : 2025 sans prise en charge des cotisations publiée (part de 2024 reconduite) ; aide à l’installation et rémunération spécifique des centres médicaux et polyvalents retirées du mode « ROSP et contrats » des généralistes (pas de mode propre) ; part de l’État prise sur les seuls actes des centres.
- **Tests** : `tests/exercice-coordonne.test.mjs` (part de l’État des centres, partage annuel des maisons de santé et des CPTS, forfaits et cotisations retirés de leur mode, morceaux répartis sans reste entre les modes, retraits des laboratoires) ; conservation et retraits non négatifs par financeur et par mode, chaque année de 2021 à 2025.
## 0.31.5 — 8 décembre 2026

Arbitrages de l'auteur sur la vue « Détails » (0.31.2 ; détail : `docs/arbitrages.md`). Données inchangées.

- **Validés tels quels** : généralistes, spécialistes et autres auxiliaires au niveau du type dans la vue détaillée ; petits blocs sans libellé quand la place manque (libellé au survol, dans la fiche et le tableau des flux).
- **Méthode des fiches des régimes** : l'assiette de leur part est nommée « Sécurité sociale (hors État et collectivités) », le niveau « Sécurité sociale (assurance maladie) » n'étant plus affiché ; calcul inchangé.

## 0.31.4 — 8 décembre 2026

Contrôle des chiffres de la 0.31.0, structures d'exercice coordonné (détail : `docs/controles/2026-12-08.md`, huitième lot). Seules des dates de contrôle changent.

- **Conformes** : trente-huit chiffres sur quarante — repères des fiches (ACI des maisons de santé 2018 à 2024, Cour des comptes, Sénat, rapport « Charges et produits », Open DAMIR), financement des cinq membres et total de la catégorie, profils d'emploi des centres, montants du point « centres de santé » de la page des écarts.
- **Open DAMIR, par sondage** : un mois retéléchargé (même empreinte), recalculé de façon indépendante au centime près ; synthèses annuelles reproduites à l'identique ; retraits chez les généralistes et les chirurgiens-dentistes conformes, financeur par financeur.
- **Restent non contrôlés** : profils d'emploi des maisons de santé et des CPTS (convention, faute de source) et archive des poids du prototype.

## 0.31.3 — 8 décembre 2026

Arbitrages de l'auteur sur les points « à valider » de la 0.31.0, structures d'exercice coordonné (détail : `docs/arbitrages.md`). Données inchangées.

- **Validés** : emplois des centres et des structures ; libellés des cinq membres ; « Médecins libéraux » et professions libérales du filtre.
- **Changements de texte** : fiches de la famille et des membres validées (fiche des maisons de santé précisée, définition des centres médicaux corrigée) ; libellé court « Centres médicaux et polyv. ».
- **Décidés, à mettre en œuvre** : forfaits, contrats et cotisations des centres retirés de leur mode de rémunération chez l'offreur d'origine ; partage entre maisons de santé et CPTS année par année ; part de l'État (0,9 % publiée pour l'ensemble des centres) appliquée aux trois types de centres ; « autres actes » des centres retirés des laboratoires plutôt que des généralistes.

## 0.31.2 — 8 décembre 2026

Réglage « Affichage > Détails » de la vue d'ensemble, à la demande de l'auteur : il montre les mêmes niveaux que les zooms. Totaux inchangés.

- **Détail des financeurs** : régime général et assurés rattachés, régimes agricoles (MSA), régimes spéciaux, État et collectivités, et organismes complémentaires par famille (mutuelles, institutions de prévoyance, entreprises d'assurance), au lieu de « Sécurité sociale (assurance maladie) », « État et collectivités » et « Organismes complémentaires » ; ménages inchangés. Le niveau « Sécurité sociale (assurance maladie) » n'est plus affiché nulle part : ses anciens liens, et le lien de rattachement des fiches des régimes et des caisses, ouvrent « Sécurité sociale, État et collectivités ». Le zoom sur l'un de ces blocs montre son niveau suivant (branches du régime général, exploitants et salariés agricoles, régimes spéciaux, État en AME et autres, principaux organismes de chaque famille).
- **Détail des offreurs** : une famille d'un seul type détaillé en catégories montre ces catégories : ESPIC hors CLCC et CLCC, ambulances et VSL et taxis conventionnés. Les types détaillés en organismes restent un bloc (cliniques privées, CHU et CHR, centres hospitaliers). La règle tient à une donnée, « nature » (« categories » ou « organismes ») de chaque groupe de niveau 2 de `data/consommation.json`, reprise par `outils/importer-organismes.mjs`, et non à une liste écrite dans le code.
- **Sélection, adresse, filtres** : un bloc de la vue détaillée se sélectionne sans zoom (adresse sans « isoler ») et détaille d'office sa colonne ; le filtre « Transporteurs sanitaires » garde ambulances et taxis ; tableau des flux, export CSV, légende (une nuance par bloc) et fiches suivent la vue.
- **CHU et CHR** : libellé inchangé ; la fiche du type précise que presque tous les CHR sont des CHU (« 31 des 32 CHR sont des CHU », DREES, Les établissements de santé, édition 2026, annexe 2). Phrase lue dans un champ « composition » de l'organisme « Autres CHU et CHR » (`data/organismes.json`), contrôlé contre l'extrait conservé de l'annexe, sans chiffre écrit à la main dans la fiche.
- **Captures** : `docs/captures/vue-detaillee/` (`node outils/captures-vue-detaillee.mjs`), à 1440, 1280 et 1024 px et au téléphone.
- **Tests** : `tests/vue-detaillee.test.mjs` (blocs des deux colonnes chaque année, « nature » portée par les données, conservation des montants par financeur et par offreur, filtres, adresse, zoom et Échap, export CSV, légende, fiche « CHU et CHR ») ; suites adaptées (anciens liens de « amo » et des CLCC).
- **À valider par l'auteur** : la fiche d'un régime cite encore, dans sa méthode, « Sécurité sociale (assurance maladie) » comme assiette de la part (exact, ce niveau restant celui du calcul) ; les médecins généralistes et spécialistes, les autres auxiliaires médicaux, détaillés en catégories mais dans une famille de plusieurs types, restent au niveau du type dans la vue détaillée ; les petits blocs (État et collectivités, taxis conventionnés) n'ont pas toujours la place de leur libellé, comme les autres petits blocs.
## 0.31.1 — 8 décembre 2026

Contrôle des chiffres, septième et huitième lots, et décision de l'auteur sur les consommables (détail : `docs/controles/2026-12-08.md`).

- **Part importée des dispositifs médicaux** sourcée par l'avis du CESE de 2015 (d'après l'étude PIPAME de 2011), déposé par l'auteur : valeur inchangée, statut estimé, contrôlée.
- **Consommables médicaux** : la même part importée leur est appliquée, faute de source propre (décision de l'auteur), au lieu de l'hypothèse du prototype. Effet : importations estimées 2023 de 24,9 à 25,5 Md€ (2021 : 23,6 Md€ ; 2025 : 27,0 Md€), fourchettes ajustées ; aucun flux ni total du diagramme ne change.
- **Restant non contrôlé** : un seul chiffre, l'archive des poids du prototype. Les nouveaux chiffres de la 0.31.0 (structures d'exercice coordonné) sont en cours de contrôle.

## 0.31.0 — 8 décembre 2026

Structures d’exercice coordonné, selon l’arbitrage de l’auteur (`docs/arbitrages.md`, point 5 de la liste « À faire » ; note de recherche `docs/recherche/exercice-coordonne.md`, § 8.3, 8.5, 9.4 et 10). CSBM, totaux par financeur et ONDAM inchangés.

- **Nouvelle famille d’offreurs de soins de ville**, entre « Autres professionnels de ville » et « Laboratoires de biologie » : « Structures d’exercice coordonné », cinq membres au statut estimé — maisons de santé pluriprofessionnelles (ACI MSP), CPTS (ACI CPTS), centres de santé infirmiers, dentaires, médicaux et polyvalents. Deux totaux publiés au niveau de la famille (statut calculé, sans fourchette) : soins en centre de santé (poste p21400 du jeu « Partage volume/prix » de la DREES, édition 2026) et lignes « Structures territoriales de santé (CPTS et MSP) » des contrats des généralistes et des spécialistes. En 2025 : centres médicaux et polyvalents 1,66 Md€, dentaires 2,22 Md€, infirmiers 0,19 Md€, maisons de santé et CPTS 61 M€ chacune ; 4,18 Md€ au total.
- **Répartition** : tableau final de la note (variante « parts de 2023 » retenue par l’auteur : rémunération spécifique des centres répartie selon le rapport « Charges et produits » pour 2025, tableau 22 ; clé de l’IGAS, 39 % des actes aux centres médicaux et polyvalents ; montants Open DAMIR portés au champ des comptes de la santé), recalculé par `outils/exercice-coordonne.mjs` à partir des synthèses d’Open DAMIR et retrouvé au dixième de million d’euros près. Maisons de santé et CPTS : lignes de la DREES partagées au prorata des montants versés (2022 pour 2021 à 2023, 2024 pour 2024 et 2025). Fourchette des trois types de centres : écart avec la variante de la consigne initiale (Cour des comptes).
- **Financement propre à chaque membre** : Assurance maladie et complémentaire santé solidaire d’après Open DAMIR, profession par profession, comptées en Sécurité sociale (classement de la DREES, fiche 23 de l’édition 2026) ; reste partagé entre complémentaires et ménages comme pour l’ensemble des centres en 2024 ; État nul. Les centres dentaires sont financés à moitié par la Sécurité sociale, les centres infirmiers à plus de 90 %.
- **Retraits à CSBM constante**, financeur par financeur, des offreurs où la DREES range ces montants : en 2025, chirurgiens-dentistes 2,51 Md€, généralistes 0,77 Md€ (dont les autres actes des centres, biologie et non renseigné, faute de poste propre dans p21400, et la part des lignes « Structures territoriales »), spécialistes 0,57 Md€, infirmiers 0,21 Md€, autres auxiliaires 98 M€ (retirés de leurs membres orthoptistes, orthophonistes et podologues), sages-femmes 19 M€, kinésithérapeutes 10 M€. L’import s’arrête si un montant devient négatif ; aucun ne l’est, chaque année de 2021 à 2025, y compris pour les familles de complémentaires (composition reprise des offreurs d’origine) et les modes de rémunération. Ces offreurs passent au statut estimé ; « Médecins (libéral et centres de santé) » devient « Médecins libéraux ».
- **Modes de rémunération** : les lignes « Structures territoriales de santé (CPTS et MSP) » quittent les modes des généralistes et des spécialistes (leurs anciens liens ouvrent la nouvelle famille) ; la part des centres est retirée des honoraires (modes calculés par différence, désormais estimés). Les cinq membres n’ont pas de modes (lacune motivée).
- **Emplois** : centres de santé d’après la part des charges de personnel des centres pluriprofessionnels publiée par l’IGAS (médiane, fourchette du premier décile au troisième quartile), le reste comme les charges du secteur libéral correspondant (Ésane) ; maisons de santé et CPTS vers « Autres », l’emploi des accords n’étant pas publié.
- **Fiches** : textes des six nœuds (à valider) ; rubrique « Totaux publiés » de la famille ; « Repères hors champ » des membres (montants versés : ACI MSP 2018 à 2024, présentations de l’Assurance Maladie aux partenaires conventionnels et Cour des comptes ; ACI CPTS, Cour des comptes, Sénat et Open DAMIR ; rémunération spécifique des centres, rapport « Charges et produits » et Open DAMIR), avec l’écart de champ de l’année affichée pour les maisons de santé et les CPTS. Six sources ajoutées au registre (Open DAMIR, IGAS, rapport « Charges et produits » pour 2025, présentation ACI MSP, Cour des comptes 2026, Sénat 2025).
- **Professions, recherche, Explorer** : filtre « Profession » avec « Exercice coordonné » ; les professions libérales sont nommées comme telles (un dentiste en centre n’est plus dans « Chirurgiens-dentistes libéraux ») ; la recherche connaît MSP, maison de santé, CPTS, centres de santé, CDS, centre dentaire, centre infirmier, ACI, exercice coordonné. Poste ONDAM « Structures d’exercice coordonné » dans les soins de ville.
- **Écarts et incohérences** : point des accords des maisons de santé et des CPTS mis à jour (le reste non rattaché est un repère hors champ) ; nouveau point « Centres de santé : montants par type de centre et par financeur non publiés ». Limites : nouveau point « Structures d’exercice coordonné ». Guide : nouvelle rubrique ; lisez-moi et architecture mis à jour.
- **Sources** : extraits de la branche de recherche rapatriés avec leurs LISEZMOI (Open DAMIR, Assurance Maladie, Cour des comptes, Sénat, IGAS, FNCS, PLFSS, CCSS, data.ameli…) et les notes `exercice-coordonne.md`, `verification-open-damir.md`, `data-ameli.md`.
- **Interface** : libellé court des offreurs (« Maisons de santé », « CPTS »…) ; liste « Profession » contenue dans la largeur du téléphone.
- **Tests** : `tests/exercice-coordonne.test.mjs` (conservation par année et financeur, retraits non négatifs, montants des membres et retraits de la note, totaux publiés, repères et transcription des extraits, professions et recherche) ; suites adaptées (statuts des offreurs diminués, spécialités et médecins à expertise particulière appliqués à l’offreur diminué, modes des médecins, ancien mode « Structures territoriales »).
- **À valider par l’auteur** :
  - textes des fiches de la famille et des cinq membres ; libellés courts ; nom « Médecins libéraux » et professions « libérales » du filtre ;
  - « autres actes » des centres (biologie, non renseigné) retirés des généralistes plutôt que des laboratoires ;
  - part des forfaits, contrats et cotisations versés aux centres laissée dans les modes des offreurs d’origine (seuls les honoraires sont diminués) ;
  - emplois : charges de personnel des centres pluriprofessionnels appliquées aux trois types de centres ; maisons de santé et CPTS vers « Autres » (« Amortissements, résultat » en vue regroupée) ;
  - État nul dans le financement des membres (la DREES publiait 0,9 % pour l’ensemble des centres en 2024) ;
  - partage des maisons de santé et des CPTS sur deux années de montants versés.

## 0.30.3 — 8 décembre 2026

Contrôle des chiffres, sixième lot, à la demande de l'auteur (détail : `docs/controles/2026-12-08.md`).

- **CSBM et DCSi 2023 du prototype** : ce sont les montants de l'édition 2024 des comptes de la santé ; officiels et contrôlés, sans changement de valeur ; constat de la page des écarts ajusté.
- **Achats de biens médicaux des établissements** : partage entre médicaments, dispositifs médicaux et consommables tiré des comptes 2023 des hôpitaux publics et de la ventilation des dispositifs (rapports IGAS-IGF de septembre 2025 et de mars 2024) au lieu des parts du prototype ; statut estimé, contrôlé. Effet : importations estimées 2023 de 24,89 à 24,94 Md€ ; totaux inchangés.
- **Restent non contrôlés** : parts importées des dispositifs médicaux et des consommables, poids antérieurs (archive).

## 0.30.2 — 8 décembre 2026

Navigation dans la documentation, à la demande de l'auteur. Données inchangées.

- **Bandeau toujours visible** : dans les pages de documentation (Lisez-moi, Guide, Sources et méthodes, Limites, Écarts et incohérences, Versions, À propos), le bandeau et ses onglets restent en haut de l'écran quand la page défile ; les liens vers une section s'arrêtent sous lui. Au téléphone, le bandeau est compact et les onglets tiennent sur une ligne qui défile horizontalement, l'onglet de la page affiché. À l'impression, le bandeau reste en tête de la première page seulement.

## 0.30.1 — 8 décembre 2026

Contrôle des chiffres, cinquième lot (détail : `docs/controles/2026-12-08.md`). Aucune valeur ne change.

- **Publications de la DREES** déposées par l'auteur (le site refuse les téléchargements automatisés) : les dix chiffres qui en dépendaient sont contrôlés et conformes (salaires médicaux des établissements de santé, profils d'emploi des hôpitaux publics et des cliniques, part des structures territoriales rattachée aux médecins, centres de santé de l'édition 2025). Extraits et empreintes dans `sources/drees-fiches/`.
- **Restent non contrôlés** : six valeurs du prototype d'origine, sans source publique isolable (parts importées des dispositifs médicaux et des consommables, partage des achats hospitaliers, poids antérieurs, CSBM et DCSi du prototype gardées pour comparaison).

## 0.30.0 — 8 décembre 2026

Mise en œuvre des arbitrages de l'auteur (`docs/arbitrages.md`, liste « À faire », points 1, 2, 3, 4, 6, 7, 9 et 10). Montants inchangés.

- **Notes validées** (point 1) : « À valider par l'auteur : » retiré des notes du reste du régime général et de la base de répartition des régimes (`outils/importer-organismes.mjs`, `data/organismes.json` régénéré) ; dans les fiches, la note d'un organisme s'annonce « À noter » et celle d'un ensemble n'est plus présentée comme un point à valider.
- **Fiches des financeurs** : AT-MP du régime général, le montant de 2025 repose sur la seule édition d'octobre 2026 des comptes de la sécurité sociale, à revoir avec l'édition suivante (point 2) ; AME, part appliquée uniformément à tous les offreurs, faute de ventilation publiée par poste, alors que l'AME finance surtout des soins hospitaliers (point 3) ; « Hôpitaux militaires, invalides de guerre et autres », pic de 2021 en partie non documenté, en plus des masques payés par les collectivités, avec renvoi aux « Écarts signalés » : le point « État et collectivités : pic de 2021 » de la page « Écarts et incohérences » est désormais rattaché à ce bloc, qui l'affiche (point 4 ; aucun montant écrit à la main dans la fiche, ceux du point d'écart étant lus dans les données) ; familles des mutuelles et des entreprises d'assurance, rangs 2 à 5 non vérifiés (point 10, Klesia Prévoyance l'étant déjà).
- **Bouton « ? »** (point 6) : à droite des titres « Modes de rémunération » et « Intermédiaires », il remplace le « i », qui reste pour les colonnes à arborescence (financeurs, offreurs de soins ou postes de dépenses, destinations). Noms accessibles « Comment afficher les modes de rémunération » et « Comment afficher les intermédiaires », distincts du bouton « ? » de l'aide des gestes ; guide mis à jour.
- **Limites** (point 7) : nouveau point « Niveaux des financeurs » (clé « PUMa » plus large que la CSBM ; branche AT-MP du régime général seule, 2025 tirée d'une seule édition ; AME aux crédits exécutés, clé uniforme ; reste de l'État par différence, pic de 2021 en partie non documenté ; complémentaires par famille et principaux organismes estimés, rangs non tous vérifiés) ; le bloc des limites n'est plus marqué à valider.
- **Démo** (point 9) : l'étape « Zoomer sur un bloc » mentionne le « ? » des en-têtes ; captures de la démo régénérées.
- **Captures** : fenêtres des titres (`docs/captures/zoom/17-fenetre-offreurs`, `18-fenetre-modes`) et niveaux des financeurs (« Autres inst. de prévoyance ») régénérées.
- **Tests** : signes « i » et « ? » des boutons et noms accessibles distincts de l'aide ; limites validées et point « Niveaux des financeurs » ; restes des financeurs reconnus comme blocs des écarts ; suites adaptées.
- **Restent ouverts** (liste « À faire », points 5 et 8) : structures d'exercice coordonné (recherche en cours) ; marge des grossistes-répartiteurs.

## 0.29.4 — 8 décembre 2026

Contrôle des chiffres, sondage des rapports SFCR et fiche des grossistes-répartiteurs (détail : `docs/controles/2026-12-08.md`, quatrième lot).

- **Sondage des rapports SFCR** des six organismes complémentaires nommés : deux années par organisme (2022 et 2024) relues à la page citée, dénominateurs de la DREES et parts recalculées : tout est conforme, aucune date changée.
- **Fiche des grossistes-répartiteurs** validée par l'auteur, sa marge étant désormais sourcée (rapport IGAS-IGF de janvier 2026, ajouté à ses sources).
- **Publications de la DREES** : dix chiffres restent non contrôlés, le site opposant une vérification anti-robot à la lecture automatique de ses PDF ; l'auteur déposera les fiches concernées.

## 0.29.3 — 8 décembre 2026

Contrôle des chiffres, deuxième lot, selon les décisions de l'auteur (détail : `docs/controles/2026-12-08.md`, troisième lot).

- **Consultations multiples d'une source** : le registre accepte la liste des dates de consultation (`consultations`) ; un chiffre est daté du jour où il a été relu, si la source a été consultée ce jour-là ; la page « Sources et méthodes » affiche toutes les dates. Montant facturé de l'AME 2023 contrôlé.
- **Estimations contrôlées** : une estimation dont les entrées sont relues à la source et le calcul reproduit porte une date de contrôle (statut inchangé) ; poids ATIH des catégories d'établissements contrôlés.
- **Valeurs du prototype remplacées par des sources publiques** : part importée des médicaments, 53,2 % au lieu de 55 % (Insee, tableau entrées-sorties 2023) ; marge des grossistes-répartiteurs, 6,48 % du chiffre d'affaires au lieu de 7 %, fourchette de 5 à 7 % (rapport IGAS-IGF de janvier 2026). Effet : importations estimées en baisse d'environ 0,4 Md€ par an (2023 : 25,3 → 24,9 Md€) ; flux total des grossistes et totaux du diagramme inchangés. Dispositifs médicaux et consommables : hypothèses du prototype gardées, faute de produit isolé dans le tableau entrées-sorties.
- **Restent non contrôlés** : seize chiffres, dix tirés de publications de la DREES (contrôle en cours), six du prototype.

## 0.29.2 — 8 décembre 2026

Arbitrages de l'auteur sur les points « à valider » des versions 0.14.0 à 0.29.0, tranchés en séance (détail : `docs/arbitrages.md`). Données inchangées.

- **Validés tels quels** : clé « PUMa » des régimes et lecture de son champ ; répartition des soins AT-MP par bloc ; hypothèse de l'AME aux crédits exécutés, clé uniforme ; libellés des financeurs ; intermédiaires masqués hors des zooms qui les proposent ; montants en M€ ; recherche des mutuelles, de la MSA et de l'AME ; journal publié en entier ; page « Écarts et incohérences » ; noms harmonisés des sources ; vue détaillée des financeurs ; survol suspendu au clavier ; principaux organismes complémentaires (rangs non vérifiés à signaler) ; textes de la démo (étapes 1 et 3 à 12).
- **Changements de texte** : phrase « à valider » retirée du point « Lecture par organisme » des limites ; fiches des audioprothésistes et des centrales d'achat validées ; étape « Qui paie » de la démo complétée par les niveaux de financeurs ; libellé court « Autres inst. de prévoyance ».
- **Décidés, à mettre en œuvre** : bouton « ? » pour les colonnes optionnelles (« i » pour les colonnes à arborescence) ; point « Niveaux des financeurs » dans les limites ; mentions dans les fiches AT-MP (2025 tirée d'une seule édition), AME (clé uniforme) et « Hôpitaux militaires, invalides de guerre et autres » (0,2 Md€ non documenté en 2021) ; structures d'exercice coordonné en cinq membres estimés, quand la recherche sera close.
- **Restent ouverts** : marge des grossistes-répartiteurs (source en cours de contrôle) ; avis d'un juriste sur les clauses de reproduction (ATIH, CHU, SFCR).

## 0.29.1 — 8 décembre 2026

Contrôle des chiffres « non contrôlés », à la demande de l'auteur (compte rendu détaillé : `docs/controles/2026-12-08.md`). Aucune valeur ni aucun total ne change.

- **Profils d'emploi (INSEE, Ésane)** : trente estimations contrôlées (cent trente valeurs d'entrée relues, calcul reproduit à l'identique) ; le script `outils/profils-emploi.mjs` date désormais le contrôle par source.
- **Page des écarts** : cinq montants conformes (accords des maisons de santé et des CPTS, reste non rattaché, centres de santé 2024 et 2025) ; référence de la fiche 10 de l'édition 2025 corrigée ; montant facturé de l'AME 2023 retrouvé (note d'exécution budgétaire de la Cour des comptes), extrait ajouté.
- **Extraits** : sources de la page des écarts reprises de la branche de recherche sur l'exercice coordonné, avec leurs LISEZMOI ; extraits INSEE (Ésane, tableau entrées-sorties 2023).
- **Restent non contrôlés** : chiffres tirés des fiches PDF de la DREES (site inaccessible aux contrôles automatiques), estimations ATIH et valeurs dont la source a été consultée un autre jour (règle de datation), valeurs du prototype d'origine.
- **À valider par l'auteur** :
  - datation d'un contrôle fait un autre jour que la consultation enregistrée de la source ; datation des estimations dont les entrées et le calcul sont vérifiés ;
  - remplacement de valeurs du prototype par des sources publiques proposées (part importée des médicaments, marge des grossistes-répartiteurs).

## 0.29.0 — 8 décembre 2026

Trois demandes de l'auteur : un niveau de financeurs en moins, un survol qui ne masque plus l'effet d'un zoom, et les principaux organismes complémentaires (note de recherche, `docs/recherche/financeurs.md`, § 1, 5, 6 et 7). Totaux par offreur et par financeur inchangés.

- **« Sécurité sociale (assurance maladie) » n'est plus un niveau** du zoom : quasi égale à « Sécurité sociale, État et collectivités » (la Sécurité sociale représente environ 99 % du financeur en CSBM), elle n'apportait qu'un clic de plus. Le zoom sur « Sécurité sociale, État et collectivités » montre directement le régime général et les assurés rattachés, les régimes agricoles (MSA), les régimes spéciaux et l'État et les collectivités ; sous-niveaux inchangés (régime général › branche maladie, AT-MP ; MSA › exploitants, salariés ; régimes spéciaux › SNCF, militaires…). Conservation inchangée : le financement « Sécurité sociale » reste la base des clés. Données : `masquer_parent` sur le groupe `amo` de `detail_financeurs` ; code : parent visible (`parentDe`) distinct du parent des données (`parentDonnees`).
- **Fil d'Ariane, adresse, « Explorer », fenêtre « i »** : `Sécurité sociale, État et collectivités › Régimes agricoles (MSA) › Exploitants agricoles` ; fenêtre des financeurs en trois niveaux (financeur › groupe de régimes, État et collectivités locales ou famille de complémentaires › branche, régime ou dispositif) ; « Explorer » range les groupes de régimes au premier niveau sous le financeur. Anciens liens : `entite=amo&isoler=1` ouvre le zoom de « Sécurité sociale, État et collectivités » (sélection gardée) ; `selection=amo` est ignorée ; `entite=amo` sans zoom reste valide (vue détaillée des financeurs, réglage « Détails », inchangée).
- **Survol après un zoom** : après tout changement de niveau de zoom (entrée, zoom plus fin, remontée, fil d'Ariane, Échap, en-têtes, fenêtres « i », historique), le survol est suspendu tant que la souris reste sur le bloc où elle a atterri (celui sous le pointeur après le nouveau dessin ; position inconnue : celui où arrive le premier mouvement) ; il reprend dès qu'elle en sort, y compris pour ce bloc. Pointeur sur le fond : survol normal. Clavier et toucher inchangés.
- **Principaux organismes complémentaires** : mutuelles › Harmonie Mutuelle, Autres ; institutions de prévoyance › BTP-Prévoyance, Malakoff Humanis Prévoyance, AG2R Prévoyance, Klesia Prévoyance, Autres ; entreprises d'assurance › AXA France Vie, Autres. Clé : charge des sinistres frais médicaux en assurance directe de chaque rapport SFCR (état S.05.01, colonne C0010, ligne R0310) ÷ prestations de la famille (poste 2.1 des comptes détaillés de la DREES), 2021 à 2024 ; 2025 : part de 2024 reconduite. Appliquée au montant CSBM de la famille offreur par offreur (estimé : champ Solvabilité II plus large que la CSBM, même structure de dépense supposée). En 2024, par exemple : Harmonie Mutuelle 14,5 %, BTP-Prévoyance 21,6 %, Malakoff Humanis Prévoyance 19,3 %, AG2R Prévoyance 16,8 %, Klesia Prévoyance 5,0 %, AXA France Vie 19,4 % de leur famille. Klesia Prévoyance n'a pas de montant en 2021 (tableau en image) : comptée cette année-là dans « Autres institutions de prévoyance », ce que disent les fiches. MGEN et AÉSIO mutuelle (2024 seulement) : pas de bloc, mention dans la fiche des mutuelles. Harmonie Mutuelle 2021 : cellule R0310 vide, valeur calculée (total C0200 moins C0020).
- **Données** : six organismes de type `organisme_complementaire` dans `data/organismes.json` (`outils/importer-organismes.mjs`, constante `SFCR`, extraits `sources/oc-organismes/`, transcription vérifiée par les tests), rattachés à leur famille par `detail_de` (dans « Lecture par organisme », leur part s'applique au montant de la famille et leur ligne n'entre pas dans la somme) ; six sources ajoutées au registre ; groupes `amc_mutuelles`, `amc_ip`, `amc_ea` de `detail_financeurs` alimentés (plus aucun niveau en attente). Malakoff Humanis : la clause de ses rapports (« Toute reproduction, même partielle, est strictement interdite sans autorisation écrite de Malakoff Humanis ») est recopiée dans la fiche de l'organisme, du bloc et dans le registre, avec la mention « à faire valider par un juriste ».
- **Tests** : zoom de `secu` (composantes, montants égaux au financeur), fil d'Ariane, Échap, anciens liens, fenêtre « i » à trois niveaux, « Explorer » ; au navigateur, zoom par clics sans niveau « amo », survol suspendu puis rétabli (le test échoue sans la correction), pointeur sur le fond après une remontée ; suites adaptées (synonyme « sécu » rattaché à « secu » seul, lien « Essayer » du guide).
- **À valider par l'auteur** :
  - la vue détaillée des financeurs (réglage « Détails » de la vue d'ensemble) garde « Sécurité sociale » et « État et collectivités » ; zoomer sur « Sécurité sociale » ouvre le zoom du financeur entier, État compris ;
  - libellé du premier niveau dans la fenêtre « i » (« groupe de régimes, État et collectivités locales ou famille de complémentaires ») ;
  - survol suspendu aussi quand le niveau change par le clavier si la souris est restée sur un bloc.
  - organismes complémentaires : clé R0310 / prestations DREES (champs différents), part 2024 reconduite en 2025 ; un seul organisme nommé pour les mutuelles et les entreprises d'assurance (rangs 2 à 5 non vérifiés) ; rang de Klesia Prévoyance non vérifié (Apicil Prévoyance non lue) ; libellés courts « Malakoff Humanis », « Autres IP », « Autres assurances » ;
  - clause de reproduction des rapports de Malakoff Humanis : à faire valider par un juriste (articulation avec le code des relations entre le public et l'administration, art. L321-1 et suivants).

## 0.28.0 — 8 décembre 2026

Sources mises à jour partout, sources de vérification et page « Écarts et incohérences », à la demande de l'auteur (constat : le registre compte une centaine de sources de plus de trente organismes, mais le diagramme et la documentation ne citent souvent que la DREES et la Commission des comptes ; les écarts non expliqués sont dispersés entre le journal, les notes des données et les notes de recherche). Valeurs du diagramme inchangées.

- **Registre harmonisé** : un seul nom par organisme (« INSEE » et « Insee », deux graphies de l'ATIH, deux de la Caisse nationale de l'Assurance Maladie… réunies), déclaré dans l'objet `organismes` de `data/sources.json` avec sa forme courte ; identifiants inchangés. Trois sources ajoutées pour les écarts (fiche 10 de l'édition 2025 des comptes de la santé, jeu « Partage volume/prix » de l'édition 2026, rapport de la Cour des comptes sur les soins de premier recours) : montants non contrôlés.
- **Ligne « Sources »** du diagramme et légende des images exportées produites à partir du registre : les six organismes dont viennent le plus de chiffres, le nombre des autres, puis un renvoi à « Sources et méthodes ». Lisez-moi et « À propos » : nombre de sources et d'organismes et principales sources lus dans le registre ; « À propos » nomme les organismes dont les conditions de réutilisation n'ont pas été examinées ; README mis à jour.
- **Source initiale et sources de vérification** : champ facultatif `verifications` des enregistrements (`[{ source, controle }]`), renseigné seulement là où les données décrivent un rapprochement ou un contrôle : ONDAM 2021 à 2023 (série révisée du rapport de mai 2026) ; indemnités journalières 2025 (révision d'octobre 2026) ; régimes, complémentaires, hôpitaux publics (ATIH, 2021 à 2023), spécialistes, généralistes, cliniques et AME rapprochés des comptes de la santé ; honoraires de l'Assurance Maladie rapprochés des fiches 9, 11 et 12 ; écart de champ des hôpitaux (annexe 6 du PLFSS) ; modes de rémunération (contrôles de l'import). Écrites par les scripts d'import pour `organismes.json` et les modes. « Sources et méthodes » : nouvelle section « Source initiale et sources de vérification » ; dans le registre, nombre de chiffres dont chaque source est la source initiale, de chiffres qu'elle vérifie et de points d'écart qui la citent. Fiches : « Vérifié avec », avec la nature du contrôle.
- **Page « Écarts et incohérences »** (`ecarts.html`, après « Limites » dans la navigation des pages et dans le pied du diagramme), lue dans `data/ecarts.json` : douze points en trois rubriques.
  - Écarts inexpliqués : reste des accords des maisons de santé et des CPTS non rattaché par la DREES (2022) ; hôpitaux publics et ESPIC, écart entre financements de l'ONDAM et comptes de la santé au-delà du déficit des hôpitaux publics (2024) ; pic de 2021 du financement de l'État et des collectivités hors AME.
  - À vérifier : révisions d'une édition à l'autre (CSBM et DCSi 2023 du prototype, généralistes 2024) ; ONDAM réalisé et part de la Sécurité sociale dans la CSBM (2024) ; rupture des centres de santé entre les éditions 2025 et 2026 ; AME aux crédits exécutés.
  - Données non disponibles en ligne : produits des établissements par catégorie après 2022 ; parts de 2024 reportées en 2025 (AP-HP, cliniques) ; médecins à expertise particulière avant 2024 ; comptes des complémentaires de 2025 ; prestations en nature par régime.
  - Chaque point : constat et montants (enregistrements ; les valeurs reprises d'autres fichiers sont contrôlées par les tests), hypothèses, vérification nécessaire et interlocuteur, sources, blocs concernés, date. La fiche d'un bloc concerné, et celle de la CSBM, de la DCSi ou de l'ONDAM, liste ses « Écarts signalés » avec un lien vers le point.
- **Limites** : les montants de la révision de la CSBM passent dans la page des écarts (panneau « Limites » et note méthodologique de la légende) ; les points « Années et révisions » et « Modes de rémunération » y renvoient, comme le panneau et la page « Limites ».
- **Documentation** : guide (fiche, légende, panneau « Limites »), architecture (§ 3.1 à 3.3, 3.5, 5.2, tests), procédure de mise à jour (§ 3 ter).
- **Relecture** : les sept onglets de la documentation tiennent sur une ligne à partir de 1 280 px de large (la liste des onglets n'est plus limitée à la largeur des paragraphes).
- **Tests** : `tests/ecarts.test.mjs` (registre, ligne « Sources », vérifications, écarts, navigateur : page, ancres, fiches, axe-core à l'ordinateur et au téléphone) ; documentation (sept pages, navigation, aucun montant écrit à la main dans le texte fixe de la nouvelle page) ; 382 tests.
- **À valider par l'auteur** :
  - noms harmonisés et formes courtes, notamment « Assurance Maladie » pour la Caisse nationale, « CCSS » pour la Commission des comptes et « PLFSS (DSS, DGOS) » pour les annexes du PLFSS ; six organismes nommés dans la ligne « Sources » du diagramme, quatre dans la légende des images exportées ;
  - choix et rubrique de chaque point d'écart, formulation des hypothèses, en particulier celles reprises des deux notes de recherche (branches non fusionnées : exercice coordonné ; financeurs, en partie reprise par la 0.27.0) ;
  - montants non contrôlés des trois sources ajoutées (extraits restés dans la branche de recherche sur l'exercice coordonné) et montant facturé de l'AME 2023, cité sans extrait de la page ;
  - CSBM et DCSi 2023 du prototype (« éd. 2024 » selon son en-tête) gardées comme point de comparaison, au statut « estimation », faute de valeur publiée retrouvée ;
  - un rapprochement avec un montant d'un autre champ (écart affiché, non réparti) compte comme vérification, au même titre qu'un contrôle d'égalité ;
  - interlocuteurs proposés (DREES, direction de la sécurité sociale, ATIH, Assurance Maladie) : à confirmer avant toute demande.

## 0.27.0 — 8 décembre 2026

Niveaux des financeurs complétés d'après la note de recherche (`docs/recherche/financeurs.md`, § 2 à 5 et 7) et les décisions de l'auteur. Totaux par offreur et par financeur toujours inchangés.

- **Régime général › branche maladie, branche AT-MP** (décision 1) : soins de la branche AT-MP du régime général, compte de la branche AT-MP de la caisse nationale (CCSS, fiche 4.4, tableau 1 : prestations en nature en ville + prestations exécutées en établissements, 915, 958, 979, 1 051 et 923 M€ de 2021 à 2025 ; statut calculé), nouvel organisme `cnam_atmp` de `data/organismes.json` (extraits `sources/ccss-atmp/`, transcription vérifiée par les tests). Répartition entre offreurs par bloc : les soins en établissements vont aux hôpitaux publics, aux ESPIC et aux cliniques, ceux de ville aux autres offreurs, au prorata de leur financement « Sécurité sociale » dans chaque bloc (estimé ; la ventilation par poste n'est publiée que pour 2020, sur un autre champ). Ces soins sont pris avant la clé des régimes et versés entièrement au régime général ; l'AT-MP agricole reste dans la MSA. Branche maladie : par différence.
- **Clé des régimes : colonne « PUMa »** (décision 2) de la fiche 4.16 de la CCSS (charges de droit commun), régime général par soustraction comme avant, appliquée au financement « Sécurité sociale » hors AT-MP du régime général. En 2025 : régime général 187,8 Md€ (dont AT-MP 0,9), MSA 9,6, régimes spéciaux 4,2 (contre 187,1, 9,8 et 4,8 avec le total PUMa + spécifique). L'Assemblée nationale et le Sénat, sans charges de droit commun (assurés rattachés au régime général), n'ont plus de part : leurs nœuds disparaissent. Les parts « Lecture par organisme » de `organismes.json` restent celles du total (autre usage : décomposer le nœud par organisme dans son champ).
- **État et collectivités** (décision 3) : AME aux crédits exécutés du programme 183, « Total AME » (droit commun, soins urgents et « autres AME ») au lieu de la somme droit commun + soins urgents ; reste par différence renommé « Hôpitaux militaires, invalides de guerre et autres », fiche décrivant sa composition selon la DREES (hôpitaux militaires du service de santé des armées, soins des invalides de guerre, masques payés par les collectivités en 2021 ; panorama 2024, nouvelle source `drees_cns2024_panorama`). Note de `etat_ame` corrigée : le FIVA n'entre pas dans le « Total AME », seulement dans le total du programme (champ et écart de champ aussi).
- **Organismes complémentaires** (décision 4) : principaux organismes toujours en attente (accès aux SFCR), niveaux prêts.
- **Moteur** (`src/financeurs.js`) : clé lue dans une mesure (`cle_mesure`), montant pris avant la clé et versé à un membre (`hors`), montant réparti par blocs d'offreurs (`blocs`), nœud ancré sur le montant lu (`ancre`), reste calculé offreur par offreur dès qu'une composante n'est pas uniforme ; une composante sans valeur l'année n'est pas affichée.
- **Recherche** : AT-MP, accidents du travail, hôpitaux militaires, invalides de guerre, service de santé des armées.
- **Tests** : `tests/financeurs.test.mjs` (AT-MP : valeurs lues dans l'extrait à la page citée, total égal au montant publié, établissements aux établissements, clé PUMa appliquée hors AT-MP, maladie = régime général − AT-MP offreur par offreur ; conservation chaque année, offreur par offreur et flux par flux, sur six nœuds décomposés ; statuts ; zoom, adresse, fenêtre « i ») ; captures `docs/captures/financeurs/` régénérées, dont le zoom sur le régime général.
- **Relecture** : fusion avec la 0.26.1 (page « Versions » statique) ; la page « Versions » rend désormais les sous-listes du journal (points « à valider » détaillés), au lieu de les mettre bout à bout.
- **À valider par l'auteur** :
  - répartition des soins AT-MP par bloc (établissements de santé : hôpitaux publics, ESPIC, cliniques ; ville : tous les autres offreurs, médicaments et biens médicaux compris) ; baisse de 2025 (−9,6 % en ville, −15,2 % en établissements) tirée de la seule édition d'octobre 2026 ;
  - clé « PUMa » : toujours plus large que la CSBM (indemnités journalières, invalidité et médico-social de droit commun) ; disparition de l'Assemblée nationale et du Sénat ;
  - AME : crédits exécutés supposés comptés en f120, la part avancée par l’assurance maladie en f110 (hypothèse déduite des montants, aucun texte de la DREES) ; clé uniforme sur tous les offreurs ;
  - « Hôpitaux militaires, invalides de guerre et autres » : environ 0,2 Md€ du pic de 2021 reste non documenté ; libellé court « Hôp. militaires et autres » ;
  - point 2 de la note de recherche (source DILA des SFCR) : non traité ici ; point 6 (noms retirés des extraits du Sénat) : rétablis par la branche de recherche, fusionnée.

## 0.26.1 — 8 décembre 2026

Correction de la page « Versions », signalée par l'auteur (constat : chargement lent, la page attendait toutes les données du site avant d'afficher le journal). Données inchangées.

- **Page « Versions » en HTML statique** : régénérée à partir de `JOURNAL.md` à chaque version par `outils/generer-versions.mjs` ; elle s'affiche sans attendre les données ni JavaScript. Un test refuse une page qui ne correspond pas au journal ; la procédure de publication (`docs/mise-a-jour.md`) inclut l'étape.

## 0.26.0 — 8 décembre 2026

Niveaux de la colonne des financeurs, à la demande de l'auteur (constat : la colonne s'arrête à « Sécurité sociale » et « État et collectivités », sans les régimes, l'AME ni les types de complémentaires). À CSBM constante : chaque niveau répartit son parent offreur par offreur ; totaux par offreur et par financeur inchangés.

- **Arborescence** (CSBM seulement ; en DCSi et en ONDAM, pas de détail des financeurs, comme avant) : Sécurité sociale › régime général et assurés rattachés, régimes agricoles (MSA), régimes spéciaux ; MSA › exploitants, salariés ; régimes spéciaux › SNCF, militaires (CNMSS), mines, notaires (CRPCEN), marins (ENIM), RATP, cultes (CAVIMAC), Assemblée nationale, Sénat ; État et collectivités › AME (droit commun et soins urgents), autres financements (par différence) ; organismes complémentaires › mutuelles, institutions de prévoyance, entreprises d'assurance. Quatre niveaux pour la Sécurité sociale, deux pour les complémentaires.
- **Données** : `consommation.json`, `detail_financeurs` (groupes décrits par les données, règles `postes`, `parts`, `montant`) ; aucun chiffre écrit à la main pour les régimes et l'AME, tout vient de `organismes.json`. Familles de complémentaires : jeu `cns_financement` de la DREES (f210, f220, f230), poste par poste, montant par offreur écrit par `outils/importer-drees.mjs` (même méthode que le financement des offreurs : postes partagés au poids, p22200 par différence, report du reste à charge négatif des sages-femmes avec la composition de l'offreur qui le reporte) ; totaux égaux aux montants publiés (statut officiel). Régimes : parts des charges de la branche maladie (CCSS, `regimes_maladie`), invalidités spécifiques (CNRACL, fonctionnaires de l'État, IEG, FSPOEIE) écartées du dénominateur, appliquées uniformément au financement « Sécurité sociale » de chaque offreur (estimé). AME : crédits exécutés du programme 183 (droit commun + soins urgents ; autres dispositifs et FIVA exclus) rapportés au financement de la CSBM par l'État et les collectivités, appliqués à chaque offreur (estimé) ; en 2025, 1,21 Md€ sur 1,66 Md€ (73 %), en 2021, 0,99 Md€ sur 1,89 Md€ (52,5 %).
- **Niveaux en attente** (déclarés dans les données, non affichés, sans erreur) : branches maladie et AT-MP du régime général ; principaux organismes de chaque famille de complémentaires et « Autres ». Ils s'afficheront dès que leurs données (parts par organisme, ou montant par offreur) seront ajoutées au groupe correspondant ; le test « un niveau s'ajoute par les données seules » l'exerce sur un jeu fictif.
- **Navigation** (mêmes règles que les offreurs depuis 0.21.0) : zoomer sur un financeur décomposable montre ses composantes à la place du parent ; sélection, zoom, fil d'Ariane (`secu › amo › amo_msa › amo_msa_exploitants`), Échap ; une composante n'existe que dans un zoom (`entite=amo_rs_sncf` implique `isoler`) ; hors CSBM, l'adresse ouvre son financeur du diagramme ; anciens liens valides (`entite=amc&isoler=1` décompose désormais les complémentaires). Le filtre « financeur » couvre les composantes.
- **Interface** : couleurs en nuances du financeur parent ; légende ; fenêtre du bouton « i » des financeurs (niveaux nommés, montants, niveaux en attente) ; « Explorer » (composantes sous leur financeur, recherche : MSA, AME, régime général, régimes spéciaux, prévoyance, assureurs ; « mutuelles » ouvre désormais le bloc « Mutuelles ») ; fiche de chaque bloc (montant, part, statut, méthode, sources, lien vers la fiche de l'organisme, et retour de la fiche de l'organisme au bloc) ; tableau des flux et export CSV.
- **Vérification visuelle** : captures à 1 440, 1 280 et 1 024 px et au téléphone (`docs/captures/financeurs/`), contrôle automatique des chevauchements de libellés ; axe-core (WCAG 2.1 AA) sur le zoom et la fiche, dans les deux styles.
- **Relecture** : dans le zoom sur un financeur, ses composantes portent leur montant sous leur libellé, comme les offreurs dans un zoom (il n'apparaissait qu'au survol).
- **Tests** : `tests/financeurs.test.mjs` (conservation chaque année 2021-2025, offreur par offreur, au total et flux par flux ; statuts ; zoom sur chaque niveau ; adresse ; arborescence ; « Explorer » ; fiche ; export ; ajout par les données ; navigateur) ; suites adaptées (fenêtre des financeurs, recherche « mutuelles », détail de `amo`).
- **À valider par l'auteur** :
  - clé des régimes : part dans les charges de la branche maladie (PUMa + spécifique, champ plus large que la CSBM, prestations en espèces comprises) appliquée uniformément à tous les offreurs ; le « régime général » est obtenu par soustraction (charges de la caisse nationale moins les charges PUMa des autres régimes) et comprend les assurés rattachés, les transferts aux fonds et la gestion ; la colonne « spécifique » des régimes spéciaux (mines notamment) est gardée ; la recherche en cours sur les financeurs doit proposer une meilleure clé ;
  - AT-MP : les dépenses AT-MP de la CSBM sont aujourd'hui réparties entre régimes comme les dépenses maladie, alors qu'elles relèvent surtout du régime général ;
  - AME : clé uniforme sur tous les offreurs alors que l'AME est surtout hospitalière ; « Total AME » de la Cour des comptes non repris (autres dispositifs, FIVA) ; écart de champ crédits exécutés / dépense facturée ;
  - libellés : « Régime général et assurés rattachés », « Autres financements de l'État et des collectivités » (court « Autres (État) »), « Inst. de prévoyance », « Assurances » ;
  - recherche : « mutuelles » et « MSA » ouvrent désormais le bloc du diagramme avant l'organisme ; « AME » ouvre le bloc AME (et non plus « État et collectivités ») ;
  - organismes : le lien de la fiche de la MSA renvoie à la caisse centrale (CCMSA), celui des régimes spéciaux à chacun des neuf régimes.

## 0.25.0 — 8 décembre 2026

Documentation réorganisée, à la demande de l'auteur. Données inchangées.

- **Page « Limites »** : les limites connues de la version forment une page de la documentation, après « Sources et méthodes » (qui ne les reprend plus) ; le texte reste lu dans `data/textes.json`.
- **Page « Versions »** : le journal des versions (`JOURNAL.md`) lu tel quel et mis en forme, de la plus récente à la plus ancienne, avec un sommaire et la version en ligne signalée ; aucune copie du journal dans la page.
- **Navigation** : « Lisez-moi, Guide d'utilisation, Sources et méthodes, Limites, Versions, À propos », dans les pages de documentation et le pied du diagramme. Dans le pied, la mention « Prototype : chiffres en cours de fiabilisation » ouvre le panneau des limites, à la place du bouton « Limites ».
- **Tests** : six pages de documentation contrôlées (liens, titres, axe-core, téléphone) ; analyse du journal.
- **À valider par l'auteur** : le journal est publié en entier, y compris ses rubriques techniques (tests, documentation) et les points « à valider ».

## 0.24.0 — 7 décembre 2026

Fenêtres des titres de colonnes, à la demande de l'auteur (constat : la profondeur de zoom de chaque colonne ne se voit pas, ni ce qui active les colonnes optionnelles). Données inchangées.

- **Bouton « i »** à droite du titre de chaque colonne (financeurs, modes de rémunération, offreurs de soins ou postes de dépenses, intermédiaires, destinations) : il ouvre la fenêtre de la colonne, dans l'adresse (`panneau=colonne-offreurs`…). Accessible au clavier (Tab, Entrée ou Espace ; Échap rend le focus au bouton) ; absent de l'image exportée.
- **Arborescences** des financeurs (financeur › composante), des offreurs (famille › type d'offreur › détail du type : catégories d'établissements, spécialités, professions, groupes de cliniques ; en pastilles) et des destinations (famille › destination), avec le nombre de niveaux de chaque famille et les montants de l'année. En DCSi, postes hors CSBM à part ; en ONDAM, postes par sous-objectif.
- **Un clic sur un bloc** l'ouvre dans le diagramme, sa fiche ouverte : zoomé s'il est au premier niveau, sinon sélectionné dans le zoom du niveau au-dessus (une destination, qui n'apparaît pas dans le zoom de sa famille, est zoomée). Les filtres sont retirés.
- **Colonnes optionnelles** : la fenêtre des modes liste les offreurs qui en ont (avec leur nombre de modes), celle des intermédiaires les blocs dont les flux passent par eux (intermédiaires, financeurs, offreurs, destinations) ; un clic ouvre le zoom du bloc avec la colonne.
- **Petits écrans** : faute de place avant le titre suivant, « OFFREURS DE SOINS » et « POSTES DE DÉPENSES » s'abrègent en « OFFREURS » et « POSTES ».
- **Documentation** : guide (sélection et zoom), aide, architecture ; captures `17-fenetre-offreurs` et `18-fenetre-modes`.
- **Tests** : `tests/arborescences.test.mjs` (contenu pour chaque année et périmètre, montants des enfants égaux au parent, chaque bloc présent dans la vue qu'il ouvre, modes et intermédiaires affichés ; au navigateur, boutons, clavier, adresse, focus) ; fenêtres contrôlées par axe-core.
- **À valider par l'auteur** : clic sur un bloc profond (sélection dans le zoom du parent plutôt que zoom sur le bloc) ; libellé « i » plutôt que « ? » ; dans la fenêtre des intermédiaires, détail des types d'offreurs non listé (il suit son type).
- **Inchangé, à décider** : « Autres professionnels de ville » garde son nom (dentistes et sages-femmes n'étant pas des auxiliaires médicaux) ; la catégorie « Structures d'exercice coordonné » attend l'inventaire des sources en cours.

## 0.23.0 — 7 décembre 2026

Mise en page et en-têtes du diagramme, à la demande de l'auteur (constat : en-têtes « Modes de rémunération » et « Intermédiaires » au fonctionnement différent ; colonnes qui se déplacent d'une vue à l'autre ; intermédiaires centrés sur les flux directs ; petits montants peu lisibles en Md€). Données inchangées.

- **En-têtes harmonisés** : « Modes de rémunération » et « Intermédiaires » suivent la même logique, actifs dès qu'un bloc concerné est sélectionné, zoomé ou non (le bloc zoomé d'abord, sinon le bloc sélectionné). Sur le bloc zoomé, la colonne s'ajoute ou se retire sur place ; sur un bloc sélectionné, l'en-tête zoome sur lui avec la colonne. « Intermédiaires » vaut pour tout bloc dont le zoom passe par eux : pharmacies, établissements de santé, médicaments, financeurs. Infobulles : « Zoomer sur « … » avec ses intermédiaires », « Afficher les modes de rémunération de « … » », « Masquer… ».
- **Transitions** : l'animation de zoom (agrandissement depuis le bloc, réduction en remontant) est réservée aux changements de niveau de zoom ; ajouter ou retirer une colonne sans changer de niveau donne un fondu enchaîné d'environ 0,25 s. Aucune animation avec `prefers-reduced-motion`.
- **Colonnes à place fixe** : en CSBM, financeurs, modes de rémunération, offreurs de soins, intermédiaires et destinations sont à égale distance, affichés ou non, dans toutes les vues ; la marge droite ne dépend plus du détail des destinations. DCSi : financeurs, modes et postes à égale distance ; ONDAM : postes au tiers, comme avant (place des sous-objectifs).
- **Intermédiaires hors des flux directs** : chaque intermédiaire est placé à la hauteur où il recouvre le moins les flux qui vont directement des offreurs aux destinations, au plus près de ses propres flux (recouvrement ramené par exemple de 100 % à 23 % pour les achats de biens médicaux dans le zoom sur les hôpitaux publics, à 0 % pour les grossistes-répartiteurs dans celui sur les pharmacies).
- **Montants en millions d'euros sous 1 Md€** : « 810 M€ » (deux chiffres significatifs) au lieu de « 0,8 Md€ », dans le diagramme, la fiche, les bandeaux et les tableaux ; au million près pour les écarts et les montants par organisme ; l'export CSV reste en Md€.
- **Vérification visuelle** (captures de 19 vues à 1 440, 1 280 et 1 024 px et au téléphone, contrôle automatique des chevauchements de textes) : deux corrections. Un petit nœud serré entre ses voisins ne porte son montant que s'il reste de la place jusqu'au libellé suivant (membres des CHU) ; un libellé qui en chevaucherait un autre, d'un nœud plus important, n'est plus dessiné (détail des destinations), il reste au survol, dans l'infobulle, la fiche et le tableau des flux.
- **Documentation** : guide (sélection et zoom, modes de rémunération ; insécables dans les guillemets), démo (étape « Zoomer sur un bloc »), architecture ; captures régénérées.
- **Tests** : `tests/mise-en-page.test.mjs` (formats en M€, colonnes fixes et équidistantes, recouvrement des intermédiaires réduit dans cinq zooms) ; cible et action de l'en-tête « Intermédiaires » ; fondu enchaîné au navigateur ; suites adaptées (336 tests).
- **À valider par l'auteur** : en DCSi, trois colonnes à égale distance (postes au bord droit) et, en ONDAM, postes au tiers ; marge droite fixe, qui laisse de la place libre à droite quand les destinations sont agrégées ; à 1 440 px avec la fiche ouverte, l'en-tête des modes s'abrège en « RÉMUNÉRATION » ; arrondi des montants en M€ à deux chiffres significatifs ; libellés de petits nœuds masqués quand ils se chevauchent. Inchangé : au téléphone, le diagramme reste réduit à la largeur de l'écran (900 unités au minimum), donc peu lisible sans agrandir.

## 0.22.0 — 7 décembre 2026

Interface allégée, à la demande de l'auteur (constat : bandeau et fiche trop chargés, tableaux de la fiche à faire défiler). Données inchangées.

- **Fiche liée à la sélection** : tout bloc sélectionné, y compris par un filtre, affiche sa fiche ; sa croix la ferme et quitte la sélection (dans un zoom, la sélection intérieure, sinon le zoom ; pour le bloc d'un filtre, le filtre). Les boutons « Fiche » et « Désélectionner » sont supprimés ; `panneau=fiche` des anciens liens est ignoré.
- **Filtres** : le financeur filtré, la famille de destinations ou l'offreur de la profession (la famille pour les médecins) devient le bloc sélectionné, faute d'autre bloc choisi ; avec plusieurs filtres, le dernier choisi l'emporte (arbitrage de l'auteur).
- **Tablette et téléphone** (moins de 1 100 px) : fiche repliée en barre au bas de l'écran (titre, montant, statut), dépliée par ▴ ou un toucher sur sa tête (arbitrage de l'auteur).
- **Tableaux de la fiche sans défilement horizontal** : dans une fiche étroite (requête de conteneur), chaque ligne s'empile, ses valeurs nommées.
- **Fil d'Ariane allégé** : le chemin du bloc, puis son montant et son statut seulement ; la part du périmètre est dans la fiche.
- **Zoom toujours décomposé** : le sélecteur « Décomposer » est supprimé ; un zoom montre les composantes du bloc qui en a, y compris depuis un ancien lien `isoler=1`.
- **En-têtes « Modes de rémunération » et « Intermédiaires »** dans le diagramme, entre financeurs et offreurs et entre offreurs et destinations : grisés tant que la vue ne s'y prête pas, avec une infobulle qui dit ce qui les active ; un clic ajoute la colonne, un second la retire. Modes : offreur qui en a, sélectionné ou zoomé (remplace le bouton « Par mode de rémunération »). Intermédiaires : masqués par défaut, leurs flux reportés au prorata sur les blocs qu'ils relient (montants des offreurs et des destinations inchangés) ; en-tête actif dans un zoom dont les flux passent par eux (grossistes-répartiteurs des pharmacies, achats de biens médicaux des établissements de santé) ; nouveau paramètre d'adresse `intermediaires`.
- **Échap** : fenêtre, menu « Partager », sélection faite dans un zoom, niveau de zoom, sélection, présentation.
- **Démo** : étapes « Qui est payé », « Filtrer », « La fiche d'un nœud » et « Zoomer sur un bloc » (en-tête « Intermédiaires », zoom sur les hôpitaux publics et leurs centrales d'achat) revues ; la fiche est dépliée au téléphone quand la commande désignée s'y trouve.
- **Documentation** : guide (fiche, sélection et zoom, niveaux, modes, téléphone ; typographie corrigée), aide, architecture ; captures régénérées.
- **Tests** : en-têtes grisés, actifs et enfoncés, à la souris et au clavier ; intermédiaires masqués, montants conservés chaque année ; bloc des filtres et croix de la fiche selon le cas ; fiche repliée puis dépliée au téléphone ; anciens liens ; suites navigateur adaptées.
- **À valider par l'auteur** : intermédiaires masqués partout hors des zooms qui les proposent, vue d'ensemble comprise (l'espace de leur colonne reste réservé sous l'en-tête) ; en-tête « Modes de rémunération » actif dès la sélection d'un offreur (le clic zoome sur lui) ; dans un zoom, pas de bandeau « Vue filtrée » (les étiquettes de la barre d'outils rappellent les filtres) ; Échap retire d'abord la sélection faite dans un zoom ; sur téléphone, un lien vers un bloc ouvre sa fiche repliée.
- **Arbitrages de l'auteur** (après publication) : zoom toujours décomposé, y compris depuis un ancien lien ; Échap qui retire d'abord la sélection faite dans un zoom ; pas de bandeau « Vue filtrée » dans un zoom ; fiche repliée au téléphone : validés. En-têtes des colonnes optionnelles : à harmoniser (version 0.23.0).

## 0.21.0 — 7 décembre 2026

Navigation par zoom et fiche en panneau latéral, à la demande de l'auteur (constat : fiche modale qui réinitialisait la vue à sa fermeture ; navigation en trois commandes par niveau). Données inchangées.

- **Sélection, puis zoom** : un premier clic (toucher, Entrée) sélectionne un bloc (bloc et flux mis en avant ; fiche dans le panneau au-delà de 1 100 px) ; un second clic sur le bloc sélectionné, un double-clic ou « Zoomer » (bandeau ou fiche) zoome : flux du bloc seuls et, d'office, ses composantes quand il en a. Dans un zoom, un clic sélectionne sans quitter le zoom, un second zoome : « Hôpitaux publics » → « CHU et CHR » et « Centres hospitaliers » → AP-HP, HCL, AP-HM… Un bloc sans décomposition (financeur simple, destination, membre de niveau 2, mode) ne garde que ses flux ; « Sécurité sociale, État et collectivités » se décompose en ses deux financeurs (CSBM). « Zoomer » n'est pas proposé quand le zoom n'apporte rien. Infobulle et aide : « cliquez à nouveau pour zoomer ».
- **Fiche en panneau, non modale** (`src/interface/panneau.js`) : à droite du diagramme sur écran large (le diagramme se redessine dans la place restante et reste manipulable), panneau bas sur tablette et téléphone ; région nommée, focus porté dans le panneau quand le lecteur l'ouvre (« Fiche », « Explorer »), laissé sur le bloc quand il le sélectionne, rendu au bloc à la fermeture ; pas de piège de focus. Fermer le panneau garde la vue.
- **Bandeau allégé** : fil d'Ariane « Vue d'ensemble › … », sélecteur « Décomposer » (aucune, composantes : pour un bloc qui a des composantes), « Par mode de rémunération » (offreur qui a des modes), « Zoomer », « Fiche », « Désélectionner ». Il remplace « N'afficher que ses flux », « Détailler », « Quitter la vue » et, dans la fiche, « Voir dans le diagramme ».
- **Modes de rémunération, sur demande seulement** (arbitrage de l'auteur, même jour) : jamais appliqués d'office au zoom ; le bouton « Par mode de rémunération » (bandeau, fiche) zoome sur l'offreur avec la colonne de ses modes, y compris pour un offreur sans composantes (pharmacies) ; un second clic revient à sa décomposition par défaut.
- **Remonter** : un niveau du fil d'Ariane zoome sur ce niveau, le niveau quitté restant sélectionné parmi ses voisins ; Échap ferme le panneau, puis le menu « Partager », puis remonte d'un niveau de zoom, puis quitte la sélection, puis la présentation.
- **« Explorer »** : choisir une entité ferme « Explorer », la sélectionne (un membre ou un mode : dans le zoom de son offreur) et ouvre sa fiche dans le panneau.
- **Adresse** : paramètres inchangés (`entite`, `isoler`, `detailler`, `modes`, `panneau`), anciens liens valides ; nouveau paramètre `selection` (bloc sélectionné dans un zoom). Sélection et zoom ont chacun leur adresse ; ouvrir ou fermer un panneau remplace l'entrée d'historique au lieu d'en ajouter une : précédent et suivant parcourent les niveaux.
- **Transition de zoom** : environ 300 ms depuis le bloc (copie décorative du dessin précédent agrandie ou réduite en fondu, nouveau dessin en fondu) ; aucune avec `prefers-reduced-motion`.
- **Démo** : étapes « Qui est payé », « Explorer », « La fiche d'un nœud », « Zoomer sur un bloc » et « Zoomer encore, puis remonter » réécrites (gabarits, sans chiffre) ; commandes désignées : `fiche-zoomer`, `decomposer`, `ariane`. La fiche se range sous la carte (au téléphone, au-dessus de la carte).
- **Documentation** : guide (sections « Fiche d'un nœud », « Sélection et zoom », niveaux, modes, « Explorer », liens, raccourcis), aide, architecture. Captures dans `docs/captures/zoom/` (`node outils/captures-zoom.mjs`).
- **Tests** : `tests/zoom.test.mjs` (décompositions, sélection, zoom, remontée, ouverture, zoom utile, financeur composé conservé chaque année, adresse, transition et mouvement réduit) ; parcours navigateur (premier et second clic, double-clic, clavier, Échap par niveaux, fil d'Ariane, sélecteur, fermeture du panneau sans réinitialisation, « Explorer » puis fermeture, précédent et suivant, téléphone, démo) ; axe-core dans les deux styles.
- **À valider par l'auteur** : au doigt et en deçà de 1 100 px, la fiche ne s'ouvre pas d'office (par « Fiche »), pour laisser le bloc à toucher de nouveau ; à l'ouverture du panneau, le diagramme se redessine plus étroit et le bloc se déplace (le double-clic reste sur le bloc choisi) ; « Vue d'ensemble » garde filtres, année et périmètre ; zoomer sur un bloc d'une autre colonne depuis un zoom ouvre son propre zoom (le fil d'Ariane repart de lui).
- **Arbitrages de l'auteur** (après publication) : modes de rémunération sur demande seulement (bouton « Par mode de rémunération », même pour un offreur sans composantes) ; second clic et double-clic gardés tels quels ; fiche non ouverte d'office au doigt et en deçà de 1 100 px (bouton « Fiche ») ; focus laissé sur le bloc après Entrée, sélection annoncée aux lecteurs d'écran ; « Vue d'ensemble » qui garde filtres, année et périmètre ; zoom sur un bloc d'une autre colonne depuis un zoom : validés.

## 0.20.0 — 7 décembre 2026

Dotation socle des MERRI répartie entre CHU, centres hospitaliers et ESPIC, à la demande de l'auteur (accès au site de l'Académie nationale de médecine ouvert, puis répartition appliquée).

- **MIGAC des hôpitaux publics et des ESPIC** : la dotation socle des MERRI (2 016,7 M€ en 2024, feuille « Détail des MIG » du classeur de l'annexe 6 du PLFSS 2027, source HAPI) n'est plus répartie au prorata du financement de chaque offreur, mais selon la part de chaque catégorie d'établissement dans la dotation socle de 2023 (Académie nationale de médecine, *Bull Acad Natl Med* 2024, tableau 1, p. 3 du PDF, d'après la première circulaire budgétaire) : CHR/U 81,1 % aux CHU et CHR ; CLCC 8,1 % et autres établissements non lucratifs 3,3 % aux ESPIC ; CH 2,5 %, GCS 2,3 %, GHT 1,4 % et CHS 0,4 % aux centres hospitaliers ; service de santé des armées (0,8 %) exclu, parts normalisées. Les autres compartiments gardent la structure commune, calculée hors dotation socle.
- **Effet en 2024** : part des MIGAC dans le financement Sécurité sociale de 13,7 % pour les CHU et CHR (4,37 Md€, contre 3,48 Md€ en version 0.19.0), 9,0 % pour les centres hospitaliers (3,97 Md€, contre 4,80) et 10,5 % pour les ESPIC (1,34 Md€, contre 1,40) ; les autres modes des CHU baissent d'autant, ceux des centres hospitaliers augmentent. Les totaux de chaque offreur, et la somme de la dotation socle des trois, sont inchangés.
- **Hypothèses à valider** : parts de 2023 appliquées à toutes les années ; GCS et GHT rattachés aux centres hospitaliers (une partie relève vraisemblablement des CHU) ; seule la dotation socle est répartie (part variable, enseignement hors socle et autres MIG restent dans la structure commune) ; rattachement de la colonne « CH » malgré une note du tableau qui la définit comme « centre hospitalier spécialisé ».
- **Sources** : extrait des pages 2 et 3 du complément de rapport de l'Académie (`sources/academie-medecine/`), extrait de la feuille « Détail des MIG » (`sources/plfss/`), source `anm_2024_merri` au registre. Hôte de l'Académie nationale de médecine ajouté au réseau de l'environnement de travail, avec l'accord de l'auteur. La part de 73 % des MERRI versée aux CHU en 2016 (Cour des comptes) reste citée pour mémoire.
- **Tests** : transcription des parts et du total de 2023, de la dotation socle de 2024, rattachement exhaustif des catégories, part hors dotation socle commune aux trois offreurs, conservation de la dotation socle, MIGAC plus lourdes pour les CHU.
- **Arbitrages de l'auteur** (après publication) : hypothèses validées telles quelles (parts de 2023 appliquées de 2021 à 2025, GCS et GHT rattachés aux centres hospitaliers, seule la dotation socle répartie, colonne « CH » lue comme les centres hospitaliers, service de santé des armées exclu).

## 0.19.0 — 7 décembre 2026

Suites des modes de rémunération, à la demande de l'auteur (préconisations du 7 décembre 2026 : MERRI des CHU, annexe 6 du PLFSS 2027, écart de champ, autres auxiliaires médicaux, biens médicaux). Aucun montant ne change ; les fiches et les méthodes s'enrichissent.

- **Écart de champ des hôpitaux publics et des ESPIC, expliqué** : la fiche ajoute que les comptes de la santé estiment les soins hospitaliers publics par leurs coûts de production et comptent le déficit des hôpitaux dans la part de la Sécurité sociale, alors que l'ONDAM retrace les versements de l'Assurance maladie (ouvrage des comptes de la santé 2026, p. 218 et 227 du PDF). Le déficit global des hôpitaux publics (ESPIC non compris), 2,9 Md€ en 2024 (p. 87), représente 61 % des 4,8 Md€ d'écart ; le reste, 1,9 Md€ (déficit des ESPIC non publié, écarts de valorisation), n'est pas expliqué ni réparti.
- **MERRI des CHU** : aucune ventilation récente par catégorie d'établissement n'est publiée. Le seul ordre de grandeur trouvé, 73 % des 3,5 Md€ de MERRI de 2016 versés aux CHU (Cour des comptes, *Le rôle des CHU dans l'enseignement supérieur et la recherche médicale*, décembre 2017, p. 9 du PDF), est cité dans la méthode du mode MIGAC, non appliqué (choix de l'auteur : même structure pour les trois offreurs). Le complément de rapport de l'Académie nationale de médecine (2024), qui donnerait la répartition de la dotation socle en 2023, n'est pas joignable depuis l'environnement de travail.
- **Annexe 6 du PLFSS 2027 (financements 2025) : consultée, non reprise** (choix de l'auteur). Publiée sur le site de la Sécurité sociale (non trouvée sur ceux de l'Assemblée nationale et du Sénat), ses tableaux régionaux sont des images, lues et conservées (`sources/plfss/`). D'une année à l'autre, les dotations progressent d'environ 3 %, mais les séjours MCO baissent de 16 % (42,9 contre 51,1 Md€), les produits en sus de 17 % et les séjours SMR de 19 %, sans changement de champ décrit ; le classeur de données publié avec l'annexe reprend les tableaux de 2024. La structure 2024 reste appliquée à toutes les années. L'annexe confirme que, depuis 2025, les objectifs de santé publique et les missions spécifiques remplacent les MIGAC en MCO (p. 11 du PDF).
- **Lacunes précisées** : autres auxiliaires médicaux (fiche 17 : soins payés à l'acte, ventilés par profession et, pour 2025, par financeur ; ni contrats ni cotisations publiés) ; biens médicaux (fiches 23 à 25 : ventilation par panier 100 % Santé, par catégorie et par lieu de dispensation, qui relèverait de « Détailler », non de « Par mode »). Les motifs citent les tableaux et leurs pages.
- **Lacune maintenue** : la note de l'ATIH sur les comptes financiers 2024 n'est pas en ligne.
- **Sources** : pages 87, 123, 126, 154, 155, 158, 159, 161, 164, 218 et 227 ajoutées à l'extrait de l'ouvrage des comptes de la santé (PDF identique, même empreinte) ; extrait et pages de l'annexe 6 du PLFSS 2027 ; extrait du rapport de la Cour des comptes ; deux sources au registre (`plfss_2027_annexe6`, `ccomptes_2017_chu`).
- **Tests** : empreintes des nouveaux extraits et images, transcription du déficit et des phrases de méthode, cohérence de l'explication de l'écart, citation des MERRI et de l'annexe 2027 dans les méthodes, pages citées par les lacunes présentes dans l'extrait.
- **Arbitrages de l'auteur** (après publication) : explication de l'écart de champ validée telle quelle (déficit des hôpitaux publics rapporté à l'écart, reste non expliqué affiché, non réparti) ; annexe 6 du PLFSS 2027 non reprise ; lacunes des autres auxiliaires médicaux et des biens médicaux maintenues.

## 0.18.0 — 7 décembre 2026

Retrait de la vidéo de présentation, à la demande de l'auteur : attendre que le produit soit finalisé, puis produire une vidéo avec voix, décrivant la navigation sans lire les textes de la démo.

- **Retiré** : bouton « Vidéo », fenêtre du lecteur et adresse `?panneau=video`, fichiers de `assets/video/`, `data/video.json`, `outils/video-demo.mjs`, `tests/video.test.mjs`, lecture par morceaux du serveur local, captures de la fenêtre, paragraphes du guide, de l'architecture et de la procédure de mise à jour. Les fichiers restent dans l'historique git (version 0.17.0).
- **Conservé** : la démo en douze étapes, le halo sur chaque commande, le zoom sur « Explorer » et les fenêtres flottantes de la version 0.17.0.

## 0.17.0 — 7 décembre 2026

Démo enrichie et animée, et vidéo de présentation, à la demande de l'auteur (« montrer plus de fonctionnalités, animer les boutons à cliquer à chaque étape, faire un zoom sur « Explorer », voire une vidéo de présentation, accessible à côté du bouton « Démo » »).

- **Démo en douze étapes** (sept auparavant) : aux sept vues existantes s'ajoutent « Explorer » (recherche et questions), la fiche d'un nœud, la vue isolée (« N'afficher que ses flux »), « Détailler » avec le fil d'Ariane (niveau 2 des CHU et CHR), la comparaison d'années et « Partager ». L'ancienne étape finale « À vous » devient celle du partage. Textes à gabarits, sans chiffre écrit en dur ; nouvelles variables `{mk}`, `{chu_chr}`, `{aphp}`.
- **Commande mise en évidence à chaque étape** : un halo animé entoure la commande qui produit la vue, une flèche « À essayer » la désigne, la commande reste utilisable (le calque ne capte aucun clic). La démo ouvre au besoin le volet « Affichage » ou « Filtres » et le referme à l'étape suivante ; le menu « Partager » n'est pas ouvert (il recouvrirait la carte) : son bouton est désigné. Mouvement réduit : anneau fixe, sans animation. La commande est aussi nommée dans le texte de la carte (« À essayer : … »), annoncé aux lecteurs d'écran ; le halo est masqué aux lecteurs d'écran. Les étapes désignent leur commande par un identifiant (`cible`, registre `src/interface/reperes.js`).
- **Zoom sur « Explorer »** : une étape ouvre la fenêtre, met en évidence le champ de recherche, y saisit « kiné » lettre à lettre, puis l'efface et met en évidence la rubrique « Questions ». Pendant la démo, « Explorer » et la fiche s'ouvrent en fenêtre flottante (sans voile ni piège à focus) : la carte, « Suivant » et les flèches du clavier restent utilisables ; Échap ferme la fenêtre.
- **Vidéo de présentation** (retirée en version 0.18.0) : bouton « Vidéo » à côté de « Démo » (adresse `?panneau=video`), fenêtre avec lecteur, sous-titres WebVTT (textes des étapes), lien de téléchargement, sans lecture automatique ; fichiers dans `assets/video/`, servis par le site. Produite par `node outils/video-demo.mjs` (Playwright, `recordVideo`, 1280 × 720, ffmpeg VP9), procédure dans `docs/mise-a-jour.md` § 6. Vidéo livrée : 4 min 19 s, 3,6 Mo (WebM, VP9, 1280 × 720, 12 images par seconde), sous-titres de 12 étapes, montants 2025 de la version 0.17.0.
- **Technique** : étape de la démo qui peut ouvrir une fenêtre (`etat.panneau`) ; serveur local avec lecture par morceaux (vidéo) ; `data/video.json` ; `outils/captures-demo.mjs`.
- **Tests** : commande désignée connue et nommée pour chaque étape ; halo autour de la commande, atteignable, dans la hauteur de l'écran, à l'ordinateur et au téléphone ; mouvement réduit ; saisie progressive et rubrique « Questions » ; fenêtres flottantes ; axe-core de chaque étape dans les deux styles et de la fenêtre de la vidéo ; fichiers de la vidéo (poids, en-tête, sous-titres fidèles aux textes sans leurs chiffres).
- **À valider par l'auteur** : les textes des cinq nouvelles étapes et les formulations « À essayer » de chaque étape ; le choix des CHU et CHR pour montrer le niveau 2 ; le rythme et la durée de la vidéo.


## 0.16.0 — 7 décembre 2026

Modes de rémunération des hôpitaux publics et des ESPIC, à la suite de la validation de la version 0.15.0 par l'auteur et de son arbitrage sur la méthode (secteur ex-DG par différence).

- **CHU et CHR, centres hospitaliers, ESPIC** : onze modes chacun, dans la vue isolée (« Par mode de rémunération ») : séjours et séances MCO, HAD et dialyse (GHS, GHT), actes et consultations externes, médicaments et dispositifs en sus nets des remises, MIGAC dont MERRI, dotations des urgences, forfaits annuels et autres dotations MCO, IFAQ, SMR (séjours et dotations), psychiatrie (dotations) ; à part, les financements de l'État et des collectivités, et les paiements des patients et des complémentaires (ticket modérateur, forfait journalier…). Parts dans le financement Sécurité sociale (identiques pour les trois offreurs, toutes années) : séjours 46 %, psychiatrie 14 %, MIGAC 11 %, SMR 10 %, produits en sus 8 %, consultations externes 6 %, urgences 4 %.
- **Méthode** (estimation, hachurée) : les comptes de la santé valorisent les soins hospitaliers publics au coût de production, sans ventilation par mode. La structure vient des financements de l'Assurance maladie aux établissements en 2024, par compartiment, publiés tous secteurs confondus par l'annexe 6 du PLFSS 2026 (tableaux « Financements 2024 » par région, ligne « Total ») ; la part des cliniques privées (comptes de la santé, financement Sécurité sociale de leurs séjours MCO, HAD, dialyse, SMR, psychiatrie et produits en sus) en est retirée, et les remises du secteur public (fiche 8 des comptes de la santé) sont déduites des produits en sus. Total ex-DG reconstitué : 83,7 Md€ en 2024, contre 88,5 Md€ de financement Sécurité sociale des trois offreurs dans les comptes de la santé (écart de champ de −4,8 Md€, affiché dans la fiche, non réparti). Les parts sont appliquées au financement Sécurité sociale de chaque offreur, chaque année.
- **Hypothèses à valider** : MIGAC, dotations des urgences, forfaits annuels, IFAQ et actes et consultations externes comptés entièrement dans le secteur ex-DG (la part des cliniques n'est pas publiée : majoration) ; structure 2024 appliquée de 2021 à 2025 (l'annexe 6 du PLFSS 2027 n'est pas en ligne) ; même structure pour les CHU (où pèsent davantage les MERRI) que pour les centres hospitaliers et les ESPIC ; produits en sus des cliniques comptés nets des remises (l'annexe les donne bruts) ; ESPIC du secteur ex-OQN non distingués ; unités de soins de longue durée hors CSBM, exclues.
- **Sources** : annexe 6 du PLFSS 2026 (Assemblée nationale ; extrait, adresse et empreintes dans `sources/plfss/LISEZMOI.md`) ; consultées et non reprises : annexe 5 du PLFSS 2026 (pas de montant par compartiment), annexe 6 du PLFSS 2024 (psychiatrie et USLD 2022 seulement), annexes 5 et 6 du PLACSS 2025. Page 70 (fiche 8) ajoutée à l'extrait de l'ouvrage des comptes de la santé. Hôtes de l'Assemblée nationale, du Sénat et de sante.gouv.fr ajoutés au réseau de l'environnement de travail, avec l'accord de l'auteur.
- **Lacunes restantes** : autres auxiliaires médicaux (fiche 17, par profession) et biens médicaux (fiches 23 à 25).
- **Tests** : transcription des lignes de l'annexe 6 et des remises, structure ex-DG (mêmes parts pour les trois offreurs, part de la structure 2024 chaque année, statut estimé), écart de champ, vues isolées des hôpitaux et des ESPIC, navigateur (colonne, fiche, accessibilité).
- **Arbitrages de l'auteur** (après publication) : hypothèses validées (dotations et consultations externes comptées dans le secteur ex-DG, structure 2024 pour toutes les années, même structure pour les CHU, les centres hospitaliers et les ESPIC, produits en sus des cliniques nets des remises) ; reprise de l'annexe 6 avec citation de la source.

## 0.15.0 — 7 décembre 2026

Modes de rémunération des offreurs de soins, à la demande de l'auteur (GHS, actes, forfaits, incitatifs, exercice coordonné), réservés au zoom sur un type d'offreur.

- **Vue par mode de rémunération** : dans la vue isolée d'un type d'offreur (ou d'une famille d'un seul offreur), « Par mode de rémunération » insère une colonne entre les financeurs et l'offreur ; chaque flux de financement passe par les modes qui le composent. Adresse : `modes=1` ; chaque mode est adressable (`entite=mode.mg.structures`) et a sa fiche (description, méthode, page de la source). La fiche d'un offreur liste ses modes de l'année. Rien ne change dans la vue par défaut ni en ONDAM. « Par mode » et « Détailler » s'excluent : combinés, le prorata faisait passer des honoraires d'imagerie vers l'ophtalmologie (mode et composante qui se recouvrent) ; les modes ne sont donc pas proposés au niveau 2 (écart à la piste initiale, à valider).
- **Dix offreurs décomposés, 2021 à 2025** (60 modes, douze au plus par offreur), d'après l'ouvrage complet des comptes de la santé, édition 2026 (DREES, Licence Ouverte 2.0), même champ que le montant de chaque offreur : médecins généralistes (honoraires, cotisations et neuf lignes de contrats : forfaits médecin traitant dont FPMT, ROSP et contrats, permanence des soins, assistants médicaux, structures territoriales CPTS et MSP, article 51, protocoles de coopération, SAS, autres), spécialistes (honoraires, honoraires et forfaits techniques d'imagerie, contrats détaillés), sages-femmes, chirurgiens-dentistes, infirmiers (soins et frais de déplacement), masseurs-kinésithérapeutes, laboratoires, transports (trajets, garde ambulancière, aide des ARS, contrats de bonne pratique), pharmacies (médicaments remboursables nets des remises, honoraires de dispensation, forfaits et actes, non remboursables), cliniques privées (séjours MCO par GHS, SMR, psychiatrie, HAD, dialyse, médicaments et dispositifs en sus, cures thermales, honoraires, contrats et cotisations des praticiens).
- **Financement des modes** (reconstitution, méthode dans chaque fiche) : contrats et cotisations versés par l'Assurance maladie (les fiches le disent) ; sous-postes du jeu cns_financement pour les cliniques et les médicaments non remboursables (financement publié ; total « complémentaires et ménages » partagé selon l'offreur : estimé) ; honoraires et autres modes par différence, au prorata de leurs montants publiés quand ils sont plusieurs (estimé). La somme des modes égale l'offreur, financeur par financeur ; les écarts d'arrondi des tableaux (au plus 2 M€) sont absorbés par le mode calculé par différence, contrôlé.
- **Exercice coordonné et dispositifs** : rattachés aux modes « contrats et assimilés » où la DREES les place. ACI des MSP et des CPTS : « Structures territoriales de santé (CPTS et MSP) » des généralistes et des spécialistes, pour la part que les comptes de la santé leur rattachent (le total des accords, toutes professions, n'est pas publié) ; Asalée : rattaché aux « Protocoles de coopération entre professionnels » (la fiche ne le nomme pas : à valider) ; article 51, PDSA, SAS, assistants médicaux : lignes propres. L'accord national des centres de santé n'est pas isolé (soins des centres comptés avec les cabinets). FIR : canal de financement, non un mode ; non affiché.
- **Lacunes** : hôpitaux publics et ESPIC (comptes de la santé au coût de production ; rapport au Parlement sur le financement des établissements et annexes du PLFSS inaccessibles depuis l'environnement de travail, note ATIH 2023 limitée au titre 1 : comblé en version 0.16.0), autres auxiliaires médicaux (fiche 17 par profession), biens médicaux (fiches 23 à 25). Incohérence relevée dans la fiche 21 (forfaits et actes des pharmaciens en 2021 : 23 + 1 ≠ 224) : ligne agrégée retenue.
- **Accès à la source** : le site de la DREES refusait ce jour-là les requêtes directes (vérification anti-robot) ; l'ouvrage a été obtenu par l'outil de lecture de pages de l'environnement. Empreintes du PDF et de l'extrait dans `sources/drees-fiches/LISEZMOI.md`.
- **Code** : `src/remunerations.js` (colonne 0,5, insertion conservatrice), mise en page à cinq positions quand les modes sont affichés, mise en avant de l'offreur traversant les modes, rubrique « Modes de rémunération » d'« Explorer », synonymes (ACI, MSP, CPTS, Asalée, ROSP, FPMT, PDSA, GHS…), export CSV, légende, page « Sources et méthodes ».
- **Tests** (`tests/remunerations.test.mjs`) : transcription de chaque valeur sur sa ligne et à sa page, données identiques à l'import, sommes conservées (toutes années, CSBM et DCSi, financeurs détaillés ou non, offreur détaillé ou non), adresse et valeurs invalides, recherche, navigateur (commande, fiches, WCAG 2.1 AA dans les deux styles, téléphone 390 × 844). Captures dans `docs/captures/remunerations/`.
- **Arbitrages de l'auteur** (après publication) : rattachements validés (ACI MSP et CPTS dans « Structures territoriales de santé », Asalée dans les protocoles de coopération, accord national des centres de santé non isolé, FIR non affiché), financement des contrats et cotisations par l'Assurance maladie, exclusion de « Par mode » et « Détailler ».

## 0.14.0 — 7 décembre 2026

ESPIC isolés dans la vue par défaut, à la demande de l'auteur (options A et B de sa question sur les ESPIC et les CLCC).

- **Famille « ESPIC, privé non lucratif (dont CLCC) »** (`agg_espic`) : les ESPIC quittent la famille des hôpitaux publics, renommée « Hôpitaux publics » (CHU et CHR, centres hospitaliers). En 2024 : 80,0 Md€ pour les hôpitaux publics, 13,5 Md€ pour les ESPIC (dont CLCC 22,5 %), 27,2 Md€ pour les cliniques. Le poste « soins hospitaliers publics » de la DREES (p11000) couvre les deux familles et ne publie que leur somme : chacune est désormais estimée (hachurée), leur somme reste le poste publié. Le niveau 2 (CLCC et autres ESPIC) s'ouvre par « Détailler » sur la famille.
- **ONDAM inchangé** : le poste « Établissements publics et ESPIC » (renommé, ESPIC déjà compris) réunit les deux familles (`regroupements`) ; montants et statuts identiques à la version 0.13.0.
- **Fiche « Hôpitaux publics »** : la décomposition par organisme ne compte plus les CLCC ni les autres ESPIC ; son montant est la somme estimée des CHU-CHR et des centres hospitaliers. L'écart de champ des produits ATIH est comparé au poste p11000 entier, et la fiche le dit (« pour le poste « Soins hospitaliers publics » de la CSBM (hôpitaux publics et ESPIC) ») au lieu de « pour le nœud ».
- **Parts annuelles de l'ATIH (option A) : lacune**. La note de l'ATIH sur l'exercice 2023 (publiée le 15 janvier 2026) a changé de format : elle ne publie plus le tableau « Champ complet » par catégorie d'établissement ni le partage entre public et privé non lucratif. La note sur 2024 n'est pas en ligne. Les parts de 2022 restent appliquées à toutes les années. Unicancer ne publie pas non plus de montant financier agrégé des CLCC (rapports d'activité 2023 à 2025 consultés ; seul le volume d'achats mutualisés de sa centrale y figure) : la part des CLCC reste celle de 2022. Seul le total 2023 des produits versés par l'assurance maladie (86,0 Md€, 1 209 établissements) est repris : il prolonge jusqu'en 2023 l'écart de champ avec le financement par la Sécurité sociale du poste p11000 (86,0 Md€ également, écart de −0,01 Md€).
- **Réutilisation** : mentions légales de l'ATIH recopiées dans `sources/atih/LISEZMOI.md` (téléchargement gratuit sous réserve de mentionner l'origine, de ne pas modifier, de ne pas faire d'usage commercial) ; extraits conservés sans modification ; articulation avec le CRPA à faire valider par un juriste.
- **Textes** : visite guidée (hôpitaux publics et ESPIC cités séparément), guide (exemples de familles et fil d'Ariane), panneau « Limites », documentation de l'architecture.
- **Tests** : familles du niveau 0, statut estimé des deux familles et somme égale au poste, fiche des hôpitaux publics sans ESPIC, famille ESPIC renvoyant à son offreur, transcription du total ATIH 2023.

## 0.13.0 — 7 décembre 2026

CHU et CHR : deux CHU de plus, et les lacunes des grands CHU documentées, à la suite de la demande de l'auteur de collecter les plus gros CHU manquants.

- **CHU de Bordeaux** (2021 à 2025) : total des produits toutes activités confondues de ses comptes financiers 2022, 2023 et 2025 (ligne « 5- TOTAL DES PRODUITS ( I+III+V ) » de l'état CR) ; chaque exercice de 2021 à 2024 figure dans deux comptes, avec le même montant au centime ; la page de 2023, numérisée, est lue sur son image, conservée. Part dans les recettes des hôpitaux publics : 1,47 % en 2024.
- **CHU de Montpellier** (2021 à 2024) : son compte financier n'est plus en ligne après 2019 ; total des recettes d'exploitation imprimé par sa plaquette « chiffres clés » (1 074 à 1 267,5 M€), égal à la somme de ses trois titres, présentation du compte de résultat principal (budgets annexes vraisemblablement exclus : part un peu minorée, signalée). Part : 1,18 % en 2024.
- Avec l'AP-HP et sept CHU isolés, « Autres CHU et CHR » représente 51 % de l'offreur en 2024, contre 58 % en version 0.12.0.
- **Lacunes** : Toulouse, Strasbourg, Nantes, Rennes, Nancy, Rouen, Grenoble et Tours ne publient ni compte ni rapport financier sur leur site (Rennes : site non joignable, constat par recherche web). Les plaquettes de Strasbourg (2021 et 2022) et de Nancy (2025) ne sont pas reprises (trop peu d'années, choix de l'auteur). Les 16 autres CHR ne sont pas recherchés.
- **Réutilisation** (choix de l'auteur) : les mentions légales de Bordeaux réservent les droits de reproduction, y compris des documents téléchargeables ; celles de Montpellier n'autorisent qu'une réutilisation non commerciale, avec l'origine et la date. Les montants sont repris avec citation de la source ; les clauses sont recopiées dans `sources/chu/LISEZMOI.md`, et leur articulation avec le régime de réutilisation des informations publiques (CRPA, art. L321-1 et suivants) reste à faire valider par un juriste.
- **Code et tests** : une plaquette peut porter son total imprimé (`total`), contrôlé contre la somme de ses titres ; libellés des mesures des plaquettes génériques ; synonymes de recherche des deux CHU.

## 0.12.0 — 7 décembre 2026

Niveau fin de l'offre de soins : CHU isolés et quatrième groupe de cliniques, à la suite des arbitrages de l'auteur sur la version 0.11.0 (rupture de série des MEP en 2024 acceptée, chiffre d'affaires des cliniques de la DREES comme dénominateur, exercice de Ramsay Santé non recalé).

- **CHU et CHR** : cinq CHU sont isolés d'après leurs propres publications, en plus de l'AP-HP. AP-HM (2021 à 2025), CHU de Lille et de Nice (2021 à 2024), CHU Dijon Bourgogne (2022 à 2024) : total des produits toutes activités confondues (ligne « 5- TOTAL DES PRODUITS ( I+III+V ) » de l'état CR du compte financier, ou du compte de résultat reproduit par le rapport financier pour Dijon). Hospices civils de Lyon (2021 à 2025) : leur compte financier n'est pas publié ; somme des catégories du graphique « Recettes » de leur plaquette annuelle « chiffres clés », arrondies au million d'euros, de périmètre non précisé. Chaque montant est rapporté aux recettes totales de l'ensemble des hôpitaux publics publiées par la DREES dans la même fiche que les poids de l'AP-HP et des autres CHR (94,1 Md€ en 2021, 98,0 en 2022, 103,6 en 2023, 107,1 en 2024) : en 2024, HCL 2,25 %, AP-HM 1,68 %, Lille 1,65 %, Nice 0,81 %, Dijon 0,79 %. Cette part est rapportée, comme celle de l'AP-HP, à la somme des poids de l'AP-HP et des autres CHR ; le reste forme « Autres CHU et CHR » (58 % de l'offreur en 2024). Contrôle sur l'AP-HP : la même méthode donne 9,3 % en 2022 et 9,2 % en 2023, contre 9,2 % et 9,1 % publiés ; le total des produits d'un compte financier est un peu plus large que les recettes au sens de la DREES. Parts estimées (autre champ que la CSBM), parts 2024 reportées en 2025 ; les montants dans le champ de chaque source sont affichés. Deux pages numérisées (Lille 2022, Dijon 2024) sont lues sur leur image, conservée. Les 26 autres CHR, Dijon en 2021 et Lille, Nice et Dijon en 2025 restent des lacunes.
- **Cliniques privées** : **Almaviva Santé** est ajouté pour 2023 et 2024, d'après ses déclarations de performance extra-financière (558 et 603 M€ de chiffre d'affaires). Le montant comprend les établissements du Canada, dont la part n'est pas publiée : la part (3,1 % et 3,3 % du chiffre d'affaires des cliniques) est un majorant, signalé, et la mesure est libellée « chiffre d'affaires du groupe (Canada compris) ». Pas de document pour 2021 et 2022 ; le rapport de durabilité 2025 décrit le groupe après ses acquisitions de 2026 : non repris.
- **Code** : un groupe de niveau 2 peut nommer son reste (`libelle_autres`, `court_autres`) ; type d'organisme `etablissement` pour les CHU isolés, rattachés aux autres CHR par `detail_de` (hors de la somme du nœud) ; synonymes de recherche des cinq CHU.
- **Sources** : quinze documents des CHU (comptes et rapports financiers, plaquettes des HCL ; extraits, images, adresses et empreintes dans `sources/chu/LISEZMOI.md`) et deux d'Almaviva Santé (`sources/groupes-cliniques/LISEZMOI.md`) ; documents publics sans licence, repris avec citation de la source ; recettes des hôpitaux publics ajoutées aux extraits des fiches de la DREES ; registre `data/sources.json` complété.
- **Tests** : transcription de chaque montant des CHU sur la ligne du total des produits, dans la colonne de l'exercice ; montants de la plaquette des HCL ; empreintes des images ; parts recalculées et inférieures au poids des autres CHR.
- **Arbitrages de l'auteur** (après publication) : recettes de la plaquette des HCL retenues en l'absence de compte financier publié ; valeurs lues sur l'image des pages numérisées (Lille 2022, Dijon 2024) acceptées ; Almaviva Santé conservé avec son périmètre de groupe, Canada compris, sa part restant un majorant.

## 0.11.0 — 7 décembre 2026

Niveau fin de l'offre de soins : séries 2021 à 2025 pour les médecins et premiers groupes de cliniques, à la suite des arbitrages de l'auteur sur la version 0.10.0.

- **Médecins spécialistes** : les dix spécialités sont renseignées de **2021 à 2025**. Pour 2021 à 2023, tableau 3 de la fiche 5 des comptes de la santé (édition 2024) ; pour 2024, tableau 2 de la fiche 5 (édition 2025). La structure de chaque édition est calculée dans son total, diminué des lignes que l'édition 2026 ne compte pas parmi les soins des spécialistes (imagerie, anatomo-cytopathologie, stomatologie, spécialités non classées), puis appliquée au total de l'édition 2026 : le total comparable 2024 égale celui de l'édition 2026 (11 255 M€) ; ceux de 2021 à 2023 le dépassent de 2,0 à 2,6 % (révisions et dépenses de prévention, détaillées dans `raccord_editions`). La chirurgie orthopédique n'est pas isolée dans l'édition 2025 : sa part 2023 est reportée en 2024 (signalé). Nomenclature propre à chaque édition, rappelée dans la note de chaque montant.
- **Médecins généralistes** : médecins à expertise particulière (MEP) et autres de **2021 à 2023**, d'après les honoraires des médecins libéraux de l'Assurance Maladie (data.ameli.fr, licence ODbL), dépassements compris : MEP 8,1 %, 7,5 % et 7,0 % des honoraires des deux types. Autre champ que les comptes de la santé : montants rapportés estimés (`meme_champ: false` sur la part) et rupture de série en 2024 (5,4 % des soins dans les comptes de la santé, contre 6,5 % des honoraires la même année), signalée dans la méthode.
- **Rapprochement des honoraires de l'Assurance Maladie et des comptes de la santé** (écarts affichés, jamais répartis) : pour les généralistes en 2025, les soins en cabinet libéral des comptes de la santé (11 445 M€) moins la prise en charge des cotisations (722 M€) donnent 10 723 M€, contre 10 558 M€ d'honoraires (écart de 1,5 %) ; à l'échelle du nœud, qui compte aussi les contrats et forfaits, les cotisations et les centres de santé, les honoraires sont inférieurs de 0,5 à 1,5 Md€ selon l'année. Pour les spécialistes, les honoraires dépassent le nœud de 3,3 à 4,0 Md€ selon l'année, l'activité en clinique étant comptée par les comptes de la santé dans les soins hospitaliers privés. En 2025, une fois retirés les radiologues, médecins nucléaires, pathologistes et stomatologues, il reste 16,9 Md€ d'honoraires contre 17,4 Md€ de soins de spécialistes en ville et de rémunérations en clinique (fiches 9 et 12), écart de 2,6 %. Les spécialités ne sont pas reprises de ce jeu (répartition trop différente : anesthésistes-réanimateurs, 8,9 % des honoraires contre 2,9 % des soins de ville).
- **Cliniques privées** : trois groupes, **Ramsay Santé, Elsan et Vivalto Santé**, mesurés par le chiffre d'affaires France qu'ils publient (documents d'enregistrement universel, déclarations de performance extra-financière, rapports de durabilité), rapporté au chiffre d'affaires de l'ensemble des cliniques à but lucratif (DREES, *Les établissements de santé*, édition 2026, fiche 26 : recettes × part du chiffre d'affaires) : en 2024, Ramsay Santé 18,5 %, Elsan 17,4 %, Vivalto Santé 8,2 %. Ramsay Santé clôt son exercice au 30 juin ; Elsan et Vivalto Santé publient des montants arrondis à 0,1 Md€ ; Vivalto Santé n'est renseigné qu'en 2023 et 2024. Parts 2024 reportées en 2025, faute de chiffre d'affaires des cliniques publié pour 2025. Le chiffre d'affaires des cliniques est inférieur de 8,3 à 8,8 Md€ aux soins hospitaliers privés de la CSBM, qui comprennent les honoraires des praticiens libéraux (7,1 Md€ de rémunérations en 2025, fiche 9) : écart de champ affiché. Almaviva Santé reste une lacune (aucun document lu).
- **CHU et CHR** : contenu de « Autres CHR » vérifié. La fiche 25 compte 1 établissement pour l'AP-HP et 31 autres CHR ; l'annexe 2 de la même édition indique que « 31 des 32 CHR sont des CHU ». Les Hospices civils de Lyon et l'AP-HM sont donc dans cette catégorie ; aucune liste nominative n'a été consultée.
- **Règle de réutilisation** (arbitrage de l'auteur) : un document public sans licence est repris avec la citation de sa source. Elle s'applique au compte financier de l'AP-HP et aux documents des groupes de cliniques (`sources/aphp/LISEZMOI.md`, `sources/groupes-cliniques/LISEZMOI.md`).
- **Code** : type d'organisme `groupe_etablissements` (rubrique « Groupes de cliniques privées » d'« Explorer ») ; une part peut porter `meme_champ: false` et `champ_court` (autre source que les autres années : hypothèse de champ rétablie pour cette année) ; écart de champ `ecart_champ_assurance_maladie`.
- **Sources** : fiches 5 des comptes de la santé 2024 et 2025, fiche 9 de l'édition 2026, fiche 26 et annexe 2 de l'édition 2026 des *Établissements de santé* (Licence Ouverte 2.0) ; onze documents des groupes de cliniques (extraits, adresses, empreintes dans `sources/groupes-cliniques/LISEZMOI.md`) ; registre `data/sources.json` complété.
- **Tests** : transcription de chaque valeur dans son extrait, à la page citée (éditions des comptes de la santé, honoraires de l'Assurance Maladie à 2 € près, chiffres d'affaires des groupes et fiche 26), raccord des éditions, parts des membres et écarts de champ.

## 0.10.0 — 7 décembre 2026

Niveau fin de l'offre de soins : première série de composantes sourcées (sources publiques de la DREES).

- **CHU et CHR** se détaillent en **AP-HP** et **autres CHU et CHR** (31 centres hospitaliers régionaux hors AP-HP) : poids dans les recettes de l'ensemble des hôpitaux publics, publiés par la DREES (*Les établissements de santé*, éditions 2023 à 2026, tableau « Excédent ou déficit des hôpitaux publics ») pour 2021 à 2024 (9,2 % et 29,5 % en 2021 et 2022 ; 9,1 % et 29,7 % en 2023 ; 9,2 % et 29,8 % en 2024), rapportés à leur somme puis appliqués au montant de l'offreur. Poids 2024 reporté en 2025 (signalé), montants estimés (autre champ que la CSBM). Pour l'AP-HP, le compte financier 2023 (aphp.fr, page 10 du PDF) donne en outre une mesure dans son champ : total des produits toutes activités confondues, 9,084 Md€ en 2022 et 9,527 Md€ en 2023 (statut officiel, non rapporté au nœud : champ plus large que les produits d'assurance maladie). Les Hospices civils de Lyon, l'AP-HM et les autres CHU restent dans « Autres CHU et CHR » : lacune documentée.
- **Médecins spécialistes** : dix spécialités (ophtalmologie, cardiologie et médecine vasculaire, radiothérapie, gynécologie, psychiatrie, ORL, pédiatrie, dermatologie, chirurgie orthopédique, anesthésie-réanimation) pour **2025**, d'après le tableau 2 de la fiche 12 des comptes de la santé (édition 2026), et imagerie pour 2021 à 2025 (poste p22200). Le montant est observé dans le champ de l'offreur (statut calculé) ; la répartition de ses financements reste celle de l'offreur (flux estimés). Avant 2025, seule l'imagerie est isolée. Le détail par spécialité de l'édition 2025 (données 2024) n'est pas repris : champ et nomenclature différents (11 830 M€ contre 11 255 M€ pour 2024 dans l'édition 2026, écart expliqué par l'anatomo-cytopathologie, la stomatologie et les spécialités non classées, 575 M€ au total).
- **Médecins généralistes** : hors MEP et médecins à expertise particulière (MEP, 5,5 % des soins en 2025) pour **2024** (édition 2025) et **2025** (édition 2026), tableau 4 des fiches des comptes de la santé. Le total 2024 de l'édition 2025 (11 283 M€) diffère de celui de l'édition 2026 (11 391 M€) : écart de champ affiché, part appliquée au montant de l'édition 2026.
- **Cliniques privées** : toujours sans composantes. Aucune publication des groupes (Ramsay Santé, Elsan, Vivalto Santé, Almaviva Santé) n'a pu être consultée sur les hôtes accessibles depuis l'environnement de travail ; les chiffres rencontrés par recherche ne sont ni cités dans leur document d'origine ni dans un champ comparable. Lacune documentée (`cliniques_groupes`).
- **Honoraires de l'Assurance Maladie** (`data.ameli.fr`, licence ODbL), consultés le 7 décembre 2026 mais **non repris** : leur champ (honoraires totaux des libéraux, dépassements compris) diffère de celui du nœud (21,5 Md€ pour l'ensemble des spécialistes en 2025, contre 11,8 Md€ de soins hors imagerie dans les comptes de la santé), et leur répartition aussi (anesthésistes-réanimateurs : 8,9 % contre 2,9 %). Les mêler à la série 2025 de la DREES créerait une rupture entre 2024 et 2025 ; les retenir seuls ferait perdre la mesure observée dans le champ du nœud. Extrait, empreintes et conditions de réutilisation dans `sources/assurance-maladie-honoraires/LISEZMOI.md`. Lacunes `ms_specialites_2021_2024` et `mg_mep_avant_2024` maintenues, motif réécrit ; arbitrage laissé à l'auteur.
- **Code** : type d'organisme `specialite` ; `meme_champ` sur l'organisme et sur le groupe (montant observé sans hypothèse de champ, flux estimés) ; `detail_de` (une ligne qui détaille une catégorie déjà comptée n'entre pas dans la somme du nœud) ; groupes de niveau 2 écrits par `outils/importer-organismes.mjs --ecrire` (`groupesFins`). L'ancien lien `entite=aphp` ouvre la composante « AP-HP » de « CHU et CHR ».
- **Sources** : sept fiches de la DREES (extraits de pages, adresses, dates et empreintes dans `sources/drees-fiches/LISEZMOI.md`), publiées sous Licence Ouverte 2.0 (Etalab) ; compte financier 2023 de l'AP-HP (`sources/aphp/LISEZMOI.md`) : aucune licence relevée dans les pages lues, conditions de réutilisation à faire valider ; registre `data/sources.json` complété.
- **Tests** : transcription de chaque valeur dans l'extrait à la bonne page, parts qui redonnent les montants des fiches, écarts de champ, groupes de `consommation.json` identiques à ceux de l'import, absence de montant inventé pour les poids publiés seuls.

## 0.9.0 — 7 décembre 2026

Offre de soins : trois niveaux de détail cohérents.

- **Niveau 1 homogène** : la colonne détaillée des offreurs ne mêle plus un organisme (l'AP-HP) et des types d'établissements. L'AP-HP rejoint « CHU et CHR », et « Autres établissements publics », catégorie que l'ATIH ne distingue pas, rejoint « Centres hospitaliers ». Le poids de chacun des trois groupes hospitaliers publics (CHU et CHR, centres hospitaliers, ESPIC) est la part de son groupe dans les produits d'assurance maladie de l'ATIH (2022) : le partage interne sans source du prototype disparaît. Les montants des deux nœuds réunis égalent la somme des anciens (par exemple, en 2025, CHU et CHR : 34,5 Md€ ; centres hospitaliers : 47,7 Md€) ; les totaux par poste et par financeur ne changent pas.
- **Niveau 2** (`detail_offreurs` de `data/consommation.json`, `src/niveaux.js`) : dans la vue isolée d'un offreur, « Détailler » le remplace par ses composantes, et un nœud « Autres » porte le reste éventuel (au plus douze nœuds). Composantes disponibles : centres hospitaliers par tranche de produits et ESPIC (CLCC, autres), d'après les parts de l'ATIH appliquées à la CSBM (estimation) ; médecins spécialistes (imagerie, autres soins), autres auxiliaires médicaux (orthophonistes, orthoptistes, pédicures-podologues, autres) et transports (ambulances et VSL, taxis), d'après les sous-postes des comptes de la santé de la DREES (montants publiés, sommés ou ajustés ; partage complémentaires et ménages des transports estimé). Les emplois d'une composante reprennent le profil de son offreur (hypothèse signalée). Groupes prévus, en attente de données : AP-HP et grands CHU, groupes de cliniques, généralistes à exercice particulier, spécialités médicales (lacunes de `data/organismes.json`).
- **Navigation** : fil d'Ariane dans le bandeau de l'entité (famille › type › composante) pour remonter d'un niveau ; dans la vue isolée, la colonne des offreurs est au niveau de l'entité (une famille reste un seul nœud, sauf si elle est détaillée) ; un seul bandeau en vue isolée, au lieu des bandeaux « Vue filtrée » et « Vue centrée » superposés ; paramètre d'adresse `detailler=1`. « Explorer » liste les composantes sous leur offreur ; leur ligne ouvre la vue isolée et détaillée de l'offreur. Fiche d'une composante : méthode du montant, organisme de rattachement, hypothèse sur les emplois.
- **Liens** : les adresses de la version 0.8.0 restent valides ; `entite=aphp` ouvre « CHU et CHR », `entite=autres_pub` « Centres hospitaliers » (`anciens_offreurs`).
- **Correction** : une famille isolée alors que les offreurs étaient détaillés dans les réglages affichait tout le diagramme ; elle est désormais représentée par ses types.
- **Tests** : sommes conservées à chaque niveau (toutes années, CSBM et DCSi, financeurs détaillés ou non), « Autres » égal au reste et plafond de nœuds (jeux fictifs), adresse, navigation dans le navigateur, accessibilité (WCAG 2.1 AA) et absence de défilement de la vue détaillée.

## 0.8.0 — 7 décembre 2026

Page d'accueil repensée et démo, à la suite de la relecture du site par l'auteur.

- **Trois niveaux de commandes**, une vingtaine visibles à l'arrivée au lieu d'une quarantaine. Toujours visibles : le périmètre (les cases CSBM, ONDAM et DCSi, qui portent leur montant, sont le sélecteur), l'année, « Explorer » et « Démo ». Dans deux volets repliés à l'arrivée, qui s'ouvrent séparément : « Affichage » (détail, couleurs, comparaison, style) et « Filtres » (financeur, destination, profession) ; chaque bouton compte ses réglages modifiés. Dans le menu « Partager » : copie du lien, exports SVG, PNG et CSV, mode présentation.
- **Étiquettes des filtres actifs** dans la barre d'outils, volet ouvert ou replié : un clic retire le filtre ou la comparaison.
- **Un seul écran** : le diagramme occupe la hauteur restante de la fenêtre ; sur un écran d'ordinateur portable, titre, indicateurs, diagramme, légende et pied tiennent sans défilement. La légende est repliée sur une ligne (symbole des estimations et sources toujours visibles) et se déplie avec la note méthodologique ; l'aide des gestes passe dans une fenêtre « ? ».
- **Alignements** : le diagramme part de la marge de la page, y compris quand il est réduit (volet déplié, tablette, téléphone) ; chaque titre de colonne part du bord de ses nœuds ; les cases de la bande des indicateurs ont les mêmes lignes ; la note méthodologique est alignée à gauche.
- **Démo** : une lecture unique de sept vues commentées (qui paie, qui est payé, où va l'argent, filtres, périmètres), lancée par le bouton « Démo » ou par l'adresse terminée par `?demo`, avec les flèches du clavier. La carte de lecture se range à côté du diagramme sans le recouvrir.
- **Questions** : les parcours par profil de lecteur (décideur public, professionnel de santé, grand public averti) sont remplacés par huit questions proposées en tête d'« Explorer », qui ouvrent chacune la vue qui y répond. Les liens des anciens parcours ouvrent la démo.
- **Sans changement** : les données, les montants et l'adresse des vues (les liens déjà partagés restent valides).
- **Tests** : l'instabilité des tests dans un navigateur est expliquée et corrigée. Après un changement de mise en page (mode présentation, volet), la zone du diagramme change d'abord et le dessin suit à l'image suivante ; le test du mode présentation mesurait parfois la taille des textes entre les deux. Les tests attendent désormais le redessin (`dessinAJour`, `tests/navigateur.mjs`) ; le test du zoom à la molette attend la borne au lieu d'un délai fixe.

## 0.7.0 — 6 décembre 2026

Lot 5, organismes.

- **Lecture par organisme** : fiches des nœuds (Sécurité sociale, organismes complémentaires, offreurs hospitaliers) avec une rubrique « Par organisme » (montant dans le champ de la source, part, montant rapporté, statut, sources) ; fiche d'organisme adressable (`entite=org.<identifiant>`) ; rubrique « Organismes » de l'index « Explorer » et synonymes de recherche (CPAM, MSA, mutuelle, prévoyance, CLCC, AP-HP, CHU, AME…).
- **Écart de champ** : l'écart entre le total de la source et le montant du nœud est affiché sous chaque décomposition, jamais réparti ; un organisme sans montant porte la mention « non publié à cette maille » ou « source non consultée ».
- **Données** (`data/organismes.json`, produit par `outils/importer-organismes.mjs`) : charges de la branche maladie par régime et reste du régime général (CCSS, 2021 à 2025), caisses (assurance maladie et réseau des CPAM, mutualité sociale agricole, CNSA, AME), familles d'organismes complémentaires (DREES, comptes de la santé et comptes détaillés), produits d'assurance maladie par catégorie d'établissements (ATIH, 2020 à 2022).
- **Poids des hôpitaux publics** : les montants du prototype d'origine sont remplacés par les parts des produits d'assurance maladie de l'ATIH (2022) ; le partage à l'intérieur des CHU et des centres hospitaliers reste estimé. Les totaux par poste et par financeur ne changent pas.
- **Documentation** : section « Lecture par organisme » du guide, entrée du panneau « Limites ».

## 0.6.0 — 6 décembre 2026

Lot 6, documentation.

- **Pages de documentation** : Lisez-moi (note de lecture), Guide d'utilisation par fonctionnalité, Sources et méthodes (construite à partir des données : registre, décompte par statut, valeurs calculées et estimées, valeurs non contrôlées, limites) et À propos. Liens depuis l'en-tête, le pied et le panneau « Limites » de l'application.
- **Signature** : « Raphaël Veil » dans le pied de l'application et dans le pied des images exportées (SVG et PNG, avec la version et la date) ; la mention d'absence d'engagement figure sur la page « À propos ».
- **Autres documents** : README, procédure de mise à jour (`docs/mise-a-jour.md`), journal des versions, `CITATION.cff`.
- **Correction** : « rapport d’octobre » (élision) dans le registre des sources.
- **Suivi** : la page « Sources et méthodes » couvre aussi les données de mise en perspective (`data/perspective.json`) et décrit les ratios calculés à l'affichage.

## 0.5.0 — 6 décembre 2026

Lot 3, navigation (commits `a965239` à `4788550`).

- **Liens partageables** : l'état de l'outil (année, périmètre, détail, couleurs, style, filtres, entité, panneau, comparaison) est porté par l'adresse ; « Copier le lien » ; historique du navigateur.
- **Vue d'entité** et « N'afficher que ses flux ». **Filtres corrigés** : flux filtrés avec leur total, montants en aval d'un financeur calculés au prorata.
- **Fiches mises en perspective** : rang, financeurs, évolution, montant par habitant et par professionnel, part du PIB (données de contexte INSEE et DREES).
- **Explorer et recherche** (touche /), avec synonymes.
- **Comparaison d'années**.
- Retouches des notes du lot 1 réunies.

## 0.4.0 — 6 décembre 2026

Réunion des lots 1, 2 et 4 (commit `4ed9d5a`, relecture appliquée en `990948b`).

- **Données** : CSBM, DCSi et leur financement viennent de la DREES (comptes de la santé, édition 2026), ONDAM réalisé et sous-objectifs de la Commission des comptes de la sécurité sociale, pour 2021 à 2025 ; 2025 est provisoire. Chaque chiffre porte son statut, sa source, sa référence et sa date de contrôle.
- **Emploi des ressources** : profils d'emploi des offreurs re-sourcés (Insee, DREES) ou bornés par des fourchettes, affichées dans les fiches.
- **Usage** : téléphone et tablette, clavier, tableau des flux, exports SVG, PNG et CSV, mode présentation, légende de la vue.
- **Corrections** : pied de page qui recouvrait la légende ; libellés qui chevauchaient la colonne suivante ; précisions sur les notes de l'ONDAM et des indemnités journalières, la révision de la CSBM et la convention de pagination.

## 0.3.0 — 6 décembre 2026

Réunion des lots 2 et 4 (commit `91600f7`).

- **Lot 2 — emploi des ressources** : profils d'emploi re-sourcés, importations, conservation vérifiée (demande de fusion n° 3).
- **Lot 4 — usage en direct** : tablette et téléphone, clavier et accessibilité (contrôles automatisés), exports, mode présentation.

## 0.2.0 — 6 décembre 2026

Version portée en parallèle par trois branches (commits `1555e7f`, `882e29c`, `81b7e52`).

- **Lot 1 — agrégats officiels** : extrait DREES (édition 2026) et script d'import ; agrégats par année et ONDAM réalisé ; copie de référence migrée au schéma du lot 1 sans changer ses valeurs ; statut des financeurs et des regroupements ancré sur les agrégats ; schéma documenté.
- **Lot 2** : profils d'emploi re-sourcés, fourchettes des estimations, sources ajoutées aux fiches.
- **Lot 4** : voir 0.3.0.

## 0.1.0 — 6 décembre 2026

Lot 0, socle technique (demande de fusion n° 1, commit `81ded48`).

- Site statique sans dépendance externe : Preact, htm et polices embarqués ; aucune ressource de domaine tiers.
- Données séparées du code (`data/*.json`) avec leur schéma ; modèle porté à résultats constants.
- Tests de non-régression, de conservation des flux, de totaux, de validité des données, d'autonomie du site et de fumée.
- Documents de cadrage : inventaire de l'existant, feuille de route, architecture. Signature du pied de page réduite au nom de l'auteur.

## Avant 0.1.0 — 15 juin 2026

Prototype d'origine : un fichier `index.html` empaqueté (React et Babel chargés depuis un domaine tiers), versé au dépôt en trois commits (`4793776`, `b12126f`, `3cdb023`). Les valeurs et la logique de calcul de ce prototype servent de référence aux tests de non-régression.
