# Revue générale du site, version 0.93.0

Revue du 28 décembre 2026, avant le tournage de la vidéo. Rien n’a été modifié sur le site.

Les adresses commencent par `https://rveil.github.io/SankHealth/`. Les essais ont été faits sur une copie locale de la même version, avec Chromium. Sauf mention, l’écran mesure 1440 × 900.

## 1. Verdict

1. Le site est solide : l’idée se comprend vite, la navigation est régulière et aucune erreur n’est apparue dans la console.
2. Il n’est pas encore prêt à être filmé : neuf points sont à corriger avant, la plupart petits.
3. Les plus gênants touchent la comparaison d’années : un taux attribué à tort à la CSBM dans « Professionnels », et aucune couleur dans « Établissements ».
4. La vue ONDAM n’a pas suivi le passage aux montants publiés : elle affiche encore « ≈ » et cache les montants des postes.
5. Un plan de la vidéo montre l’inverse de ce que dit la voix : le bloc présenté comme hachuré ne l’est plus.

## 2. Constats

### A. À corriger avant la vidéo

**A1. « Professionnels » : un faux taux de croissance de la CSBM.**
- Ce qu’on voit : « la CSBM (+10,6 %) » et « Total de la CSBM : +10,6 % ». Or +10,6 % est la croissance des rémunérations (101 à 112 Md€). Celle de la CSBM est de +16,0 %, comme l’affiche la vue CSBM.
- Où : `?perimetre=professions&comparer=2021`.
- Pourquoi c’est gênant : c’est un chiffre faux, facile à relever.
- Correction : écrire « les rémunérations » (nom à choisir par l’auteur). Le nom vient de `ARTICLES_PERIMETRES`, dans `src/vue.js`.
- Ampleur : petite.

**A2. « Établissements » : la comparaison d’années n’a aucune couleur.**
- Ce qu’on voit : tous les flux sont gris, « Non comparé », sous une échelle de couleurs complète. Les blocs, eux, affichent bien leur évolution (+18,0 %, +24,8 %…).
- Où : `?perimetre=etablissements&comparer=2021` ; même résultat entre 2023 et 2024.
- Pourquoi c’est gênant : le même geste marche dans les cinq autres périmètres. Le journal n’annonce pas cette exception.
- Correction : ajouter les blocs des établissements à la liste des blocs comparables (`OBSERVES`, dans `src/differentiel.js`), où leur type manque. Prévoir un test par périmètre. Si le gris est voulu, retirer l’échelle et le dire.
- Ampleur : petite.

**A3. ONDAM : des montants publiés présentés comme approximatifs, et des postes sans montant.**
- Ce qu’on voit : « ≈ 114 Md€ », « ≈ 109 Md€ », « ≈ 33 Md€ » pour les sous-objectifs. Les postes « Soins de ville », « Biens médicaux », « Indemnités journalières » et « Établissements de santé » n’ont aucun montant ; « Régimes obligatoires d’assurance maladie » non plus. « Soins de ville » est écrit deux fois côte à côte, pour 61 Md€ (le poste) et 114 Md€ (le sous-objectif).
- Où : `?perimetre=ondam` ; plan 6 de la vidéo, en 1920 × 1080.
- Pourquoi c’est gênant : le panneau « Sources » de la même vue annonce 100 % de montants publiés ou calculés. Le « ≈ » dit le contraire.
- Correction : retirer le « ≈ », écrit en dur dans `src/interface/diagramme.js`, au moins quand le montant est publié ou calculé. Afficher le montant des postes, comme ailleurs (`showVal`, même fichier). Distinguer les deux « Soins de ville », par exemple « Honoraires et autres soins de ville » pour le poste ; libellé à valider.
- Ampleur : moyenne.

**A4. Vidéo, plan 7 : le bloc montré n’est pas hachuré.**
- Ce qu’on voit : la voix dit « Dans ce cas, le bloc est alors hachuré », pendant que le curseur survole « Établissements de santé ». Ce bloc est « Calculé » depuis la 0.91, donc plein.
- Où : vue d’arrivée, 1920 × 1080 ; `docs/video/decoupage.json`, plan « statuts ».
- Pourquoi c’est gênant : l’image contredit la voix, au moment où l’on explique la fiabilité.
- Correction : survoler une destination, par exemple « Charges externes » (`agg_charges`), que le panneau « Légende » ne cache pas et dont les hachures restent visibles au survol (essayé). Mettre `docs/video/script.md` d’accord. La voix ne change pas.
- Ampleur : petite.

**A5. Fiche des médecins : le tableau par secteur est coupé à droite.**
- Ce qu’on voit : la dernière colonne, « Médecins au 31 décembre », sort de la fiche. Il faut faire défiler la fiche sur le côté, sans que rien ne l’indique. Le tableau mesure 402 pixels pour 311 disponibles.
- Où : `?entite=agg_med` ; aussi en 1920 × 1080, et sur les généralistes et les spécialistes. Plans 4, 5 et 9 de la vidéo.
- Pourquoi c’est gênant : le défaut est visible dans trois plans, et une donnée est perdue pour le lecteur.
- Correction : passer l’effectif sous le nom du secteur, ou resserrer les colonnes.
- Ampleur : petite.

**A6. « Explorer » : chercher un métier ne mène pas à sa rémunération.**
- Ce qu’on voit : « infirmier » renvoie trois lignes presque identiques à 5,6 Md€ (« Métiers », « Offreurs de soins », « Modes de financement »). Le bloc « Infirmiers » du périmètre « Professionnels » (17 Md€, salariés et libéraux) n’est jamais proposé. « salaire infirmier » ne donne rien. « kiné », filmé au plan 9, montre 6,7 Md€ trois fois.
- Où : bouton « Explorer », onglet « Rechercher ».
- Pourquoi c’est gênant : à la question « que gagnent les infirmiers, au total ? », la recherche répond par la dépense de soins des libéraux. De plus, « Métiers » y désigne autre chose que la colonne « Métiers » de la vue « Professionnels ».
- Correction : ajouter les métiers du périmètre « Professionnels », avec la mention « rémunération ». Réunir les lignes qui ont le même bloc et le même montant.
- Ampleur : moyenne.

**A7. Légende : quatre noms différents de ceux du diagramme.**
- Ce qu’on voit : « Sécurité sociale et État », « Complémentaires », « Prélèvements » et « Autres ». Le diagramme écrit « Sécurité sociale, État et collectivités », « Organismes complémentaires », « Prélèvements obligatoires » et « Amortissements, résultat ».
- Où : bouton « Légende » de la vue d’arrivée ; plan 7 de la vidéo.
- Pourquoi c’est gênant : « Autres » ne se relie à aucun bloc visible. Le diagramme et sa légende sont filmés ensemble.
- Correction : reprendre les noms du diagramme, au moins pour « Amortissements, résultat ».
- Ampleur : petite.

**A8. Textes en retard sur les dernières versions.**
- Ce qu’on voit et où :
  - `?panneau=info-ondam` : « à l’intérieur d’un sous-objectif, les postes sont mesurés par la CSBM ». Depuis la 0.93, ils viennent de la Commission des comptes.
  - `?perimetre=ondam&comparer=2021` : « série de l’édition 2026 des comptes de la santé (DREES) ». Même remarque.
  - `?panneau=info-etablissements` : le titre, « lits et places », et la définition ne parlent pas des 124 Md€ de la case. Le texte renvoie au zoom sur « Établissements de santé », alors que la case ouvre sa propre vue depuis la 0.90.
  - `?panneau=info-csbm` : les cures thermales sont rangées dans les soins de ville. Le diagramme les compte dans les établissements (370 M€).
  - `?perimetre=dcsi&comparer=2021` : une phrase prévient que « À quoi sert l’argent » est estimé. Cette vue n’a pas de colonne de destinations.
- Pourquoi c’est gênant : la définition contredit l’écran.
- Correction : cinq phrases à revoir (`data/textes.json`, `data/nomenclature.json`, `src/comparaison.js`), à faire valider par l’auteur.
- Ampleur : petite.

**A9. Démo : deux consignes inexactes.**
- Ce qu’on voit : à l’étape 2, « sur « Amont », chaque flux prend la couleur de celui qui paie ». À droite des offreurs, les flux ont la couleur de l’offreur. À l’étape 6, la liste des cases qui changent de périmètre oublie « Établissements ».
- Où : `?parcours=demo&etape=2` (plan 9 de la vidéo) et `?parcours=demo&etape=6`.
- Pourquoi c’est gênant : l’image filmée contredit le texte de la carte.
- Correction : « chaque flux prend la couleur du bloc d’où il part » ; citer les six cases.
- Ampleur : petite.

### B. À corriger ensuite

**B1. Panneau « Sources » de « Professionnels » : 2025 paraît plus fiable qu’elle ne l’est.**
- Ce qu’on voit : la première étape de 2025 est notée « estimés, données de l’année ». Le même panneau écrit « En 2025, comptes de 2024 », et la seconde étape est bien hachurée.
- Où : `?perimetre=professions`, bouton « Sources ».
- Pourquoi c’est gênant : la part qui rémunère les professionnels dépend aussi des comptes de 2024.
- Correction : classer cette étape dans « données d’une autre année » (`autreAnnee`, dans `src/fiabilite.js`, écarte les flux des financeurs).
- Ampleur : petite.

**B2. Transports sanitaires : deux statuts pour la même somme.**
- Ce qu’on voit : 3,3 Md€ « Calculé » dans « Professionnels ». Dans la CSBM, les salaires (2,9 Md€) et les revenus (420 M€) qui forment cette somme sont « Estimé ».
- Où : `?perimetre=professions` et `?entite=agg_transport&isoler=1&detail=dest`.
- Pourquoi c’est gênant : ce bloc explique à lui seul les « 3 % publiés ou calculés » du panneau « Sources ».
- Correction : passer le bloc en « Estimé ».
- Ampleur : petite.

**B3. Infirmiers : trois montants sans explication commune.**
- Ce qu’on voit : 5,6 Md€ dans la CSBM (2025), 9,6 Md€ dans « Pathologies » (2024) et 11 Md€ d’honoraires dans l’onglet « Détail » de la fiche. La fiche n’explique l’écart que par l’activité en clinique. La fiche du métier dit que des soins infirmiers sont comptés en soins de longue durée, hors CSBM : c’est probablement la cause principale.
- Où : `?entite=ide`, `?perimetre=pathologies`, `?perimetre=professions&entite=met_infirmiers`.
- Pourquoi c’est gênant : un infirmier ou un journaliste verra l’écart tout de suite et doutera du reste.
- Correction : une phrase dans la fiche, après vérification auprès de la source. Vérifier aussi les masseurs-kinésithérapeutes. La description de la fiche est commune à toutes les professions ; une phrase propre aux infirmiers aiderait.
- Ampleur : petite pour le texte, moyenne avec la vérification.

**B4. Recherche d’une pathologie : l’année affichée est fausse.**
- Ce qu’on voit : « Diabète, 12 Md€ », sous « Montants de l’année 2025 ». Ce montant est celui de 2024, comme le dit ensuite la fiche.
- Où : « Explorer », recherche « diabète ».
- Pourquoi c’est gênant : le chiffre peut être cité avec la mauvaise année.
- Correction : ajouter « 2024 » sur la ligne.
- Ampleur : petite.

**B5. Fourchette vide de sens : « Estimation : 17 à 17 Md€ ».**
- Où : `?perimetre=professions&entite=met_infirmiers`, en tête de la fiche.
- Pourquoi c’est gênant : le lecteur croit à une erreur.
- Correction : ajouter une décimale, ou masquer la fourchette quand les deux bornes s’affichent pareil.
- Ampleur : petite.

**B6. Impression d’une comparaison : légende coupée.**
- Ce qu’on voit : la dernière ligne de la légende est tranchée à mi-hauteur, et les destinations manquent. L’échelle des couleurs est imprimée deux fois.
- Où : `?comparer=2021`, impression ou enregistrement en PDF.
- Pourquoi c’est gênant : c’est un document que l’on distribue.
- Correction : ne garder qu’une échelle et laisser la légende prendre sa hauteur.
- Ampleur : petite.

**B7. Petits écrans d’ordinateur : la comparaison laisse peu de place au diagramme.**
- Ce qu’on voit : en 1280 × 720, le diagramme ne commence qu’à mi-hauteur de l’écran et son bas est hors de vue. En 1024 × 768, la bulle « Faites glisser… » cache le bas du diagramme dès l’arrivée, et « Prélèvements obligatoires » est coupé.
- Où : `?comparer=2021` (1280 × 720 et 1024 × 768) ; vue d’arrivée (1024 × 768).
- Pourquoi c’est gênant : ce sont des tailles courantes sur un portable ou en projection.
- Correction : replier la phrase de limites derrière « Limites », comme au téléphone.
- Ampleur : petite.

**B8. Recherche en langage courant : des impasses.**
- Ce qu’on voit : « déserts médicaux » ne donne rien, et le message renvoie aux arborescences. L’onglet « Questions » n’en pose aucune sur les métiers, sur le périmètre « Établissements » ni sur les cartes.
- Où : « Explorer ».
- Pourquoi c’est gênant : la cartographie répond bien à « où manque-t-on de médecins ? », mais rien n’y conduit. Une fois sur la page, il faut encore choisir « Densité ».
- Correction : deux ou trois questions de plus, et quelques mots courants (« désert médical », « salaire », « densité »).
- Ampleur : moyenne.

### C. À discuter avec l’auteur

**C1. Panneau « Sources » : cinq « 0 % » à côté de barres pleines.**
- Ce qu’on voit : pour « Offreurs de soins → Destinations », la barre est pleine et brune, et le nombre écrit est « 0 % ». L’explication, « À droite : part publiée ou calculée », est en petit, dessous.
- Où : bouton « Sources » de la vue d’arrivée ; plan 8 de la vidéo.
- Pourquoi en parler : à l’image, on lit « fiabilité : 0 % ». La lecture par étapes est un choix de l’auteur (0.92) et n’est pas en cause.
- Proposition : écrire ce que montre la barre, « 100 % estimés », dans sa couleur. À trancher avant la vidéo, car le plan 8 montre ce panneau.
- Ampleur : petite.

**C2. « Calculé » alors que le texte parle d’hypothèse.**
- Ce qu’on voit : « Calculé : au prorata, hypothèse qu’un euro est employé de la même façon quel que soit son financeur ».
- Où : `?perimetre=professions&entite=met_infirmiers`, et la fiche des généralistes avec leurs modes de financement.
- Pourquoi en parler : la vidéo définit « Estimé » par « au moins une hypothèse ».
- Proposition : passer ces partages en « Estimé », ou préciser la définition.
- Ampleur : petite si seul le libellé change ; moyenne si le statut change.

**C3. Bouton Retour du navigateur quand une fenêtre est ouverte.**
- Ce qu’on voit : depuis l’ONDAM, on ouvre « Explorer » ou un « i », puis Retour. La fenêtre se ferme, mais on revient à la CSBM. Si c’était la première page visitée, on quitte le site.
- Pourquoi en parler : au téléphone, Retour est le geste habituel pour fermer une fenêtre. Le comportement actuel est décrit dans `docs/architecture.md` ; je propose de le rouvrir.
- Proposition : que Retour ferme d’abord la fenêtre.
- Ampleur : moyenne.

**C4. La Démo se termine en 2024.**
- Ce qu’on voit : elle commence à 256 Md€ (2025) et finit à 250 Md€ (2024), sans le dire. Le changement vient de l’étape « Pathologies ». Le visiteur reste ensuite en 2024.
- Où : `?parcours=demo`, à partir de l’étape 8.
- Proposition : revenir en 2025 dès l’étape 9, ou l’annoncer.
- Ampleur : petite.

**C5. Même orange pour « Biens médicaux » et « Biens et importations ».**
- Ce qu’on voit : un offreur et une destination ont la même couleur, dans la vue d’arrivée.
- Pourquoi en parler : on peut croire à un même bloc de 57 puis 50 Md€.
- Proposition : décaler l’une des deux teintes. Après la vidéo, les images seraient à refaire : à trancher maintenant.
- Ampleur : petite pour le code, moyenne avec la vérification des quatre styles.

## 3. Ce qui marche bien, à ne pas toucher

- **La première impression.** Le titre pose la question, le diagramme y répond de gauche à droite. Douze blocs suffisent.
- **Les totaux.** Dans les vues d’ensemble des six périmètres, les colonnes et les parts retombent sur le total affiché, aux arrondis près (en ONDAM, l’écart de 1,1 Md€ est dessiné à part et expliqué). « Établissements » (124 Md€) est identique dans la CSBM, la DCSi et sa propre vue.
- **Le clic puis le second clic.** Le geste est le même partout, à la souris, au clavier et au toucher. Échap et Retour remontent bien d’un cran entre deux vues.
- **« Combien coûte l’hôpital, et qui paie ? »** Un clic donne la réponse : 124 Md€, dont 93,8 % de Sécurité sociale, État et collectivités.
- **La comparaison d’années dans la CSBM.** Les couleurs se lisent vite, et les destinations y ont maintenant leur évolution.
- **La cartographie de l’offre.** Carte, courbe et tableau se répondent ; la densité est claire.
- **Les fenêtres « i ».** « Comprend », « Ne comprend pas », « À quoi sert-il » : un modèle simple et constant.
- **Les quatre styles.** Chacun reste lisible, y compris le sombre.
- **Le téléphone.** La fiche repliée en bas et les commandes larges conviennent bien.
- **Le clavier.** L’ordre est logique, un lien mène directement au diagramme, et chaque bloc annonce son nom, son montant, sa part et son statut.
- **Les liens.** Une adresse erronée ouvre une vue correcte au lieu d’une erreur.

**Pour la vidéo, les écrans les plus parlants :** la vue d’arrivée, le survol de « Établissements de santé », la comparaison 2021-2025 de la CSBM, « Pathologies » et la carte des densités. Le plan 10 ouvre la carte sur les effectifs : la densité répondrait mieux à « où manque-t-on de médecins ? ».

## 4. Ce qui n’a pas été vérifié

- Les chiffres face à leurs sources : seule la cohérence entre écrans a été contrôlée.
- Firefox et Safari, ainsi qu’un vrai téléphone ou une vraie tablette : tout a été vu dans Chromium, avec des tailles simulées.
- Un vrai lecteur d’écran : seuls les noms annoncés et l’ordre au clavier ont été lus. Les contrastes ont été jugés à l’œil, sans mesure.
- Le contenu des fichiers téléchargés (image, classeur, données).
- L’enregistrement complet de la vidéo : les écrans des plans 2 à 10 ont été rejoués à la main, sans la voix ni le minutage.
- Tous les zooms, filtres et parcours de « Thèmes » : les principaux seulement. Les pages de documentation ont été ouvertes sans être relues mot à mot.
- Le temps de chargement réel. Mesure unique du site en ligne, à travers un réseau filtré : premier affichage en moins d’une seconde, page prête en 4,5 secondes, 154 fichiers, environ 1 Mo.
