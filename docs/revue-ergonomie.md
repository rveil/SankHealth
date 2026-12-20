# Revue d’ergonomie — SankHealth 0.79.0

Revue du 20 décembre 2026 sur la version 0.79.0 (branche `main`, commit `ca6e6f9`), servie en local par `outils/serveur.mjs`. Chromium piloté par Playwright à 1 440 × 900, 1 280 × 720, 1 024 × 768, 390 × 844 (émulation iPhone 13) et 320 × 640 px, dans les quatre styles (Sobre, Éditorial, Contraste élevé, Daltonisme). Contrôles automatiques axe-core 4.10 (règles WCAG 2.0 à 2.2 A et AA, bonnes pratiques) sur la page principale et les neuf pages de documentation ; parcours au clavier (40 tabulations) ; mesures DOM (positions, tailles des cibles, décalages) ; poids et nombre de requêtes au premier chargement. Le code du site n’est pas modifié.

Méthode : heuristiques de Nielsen (H1 à H10), critères WCAG 2.2 AA et RGAA 4.1, règles de design system (hiérarchie, proximité, cohérence, états). Gravité : **bloquant** (l’objectif du parcours échoue), **majeur** (réussi au prix d’un effort ou d’une erreur probable, ou non-conformité AA), **mineur** (gêne ponctuelle), **cosmétique**. Effort : **S** (moins d’une demi-journée), **M** (un à trois jours), **L** (refonte d’un composant ou d’un contenu).

Les captures citées (`xx.png`) sont sur la branche `claude/revue-ergonomie-captures`, dossier `docs/captures/revue-ergonomie/`, non destinée à être fusionnée. Les montants cités sont ceux qu’affiche le site pendant la revue, pas des chiffres de référence.

## Synthèse

La 0.79.0 a nettement progressé depuis la revue de la 0.70 (`docs/ux/revue-0.70.md`) : au téléphone, le fil d’Ariane remplace la ligne de consigne sans décaler le dessin, et le diagramme commence vers 380 px au lieu de 580 ; la comparaison d’années colore par défaut selon l’inflation, avec une bascule explicite ; les fiches sont organisées en onglets conformes au motif ARIA (flèches, Début, Fin) ; la fenêtre « i » est riche et bien structurée ; le focus revient au bouton d’origine à la fermeture des fenêtres ouvertes au clavier ; aucune erreur dans la console ; reflow correct à 320 px et à 200 % de zoom ; règle `prefers-reduced-motion` présente.

Trois problèmes dominent :

1. **Le geste central, « cliquez à nouveau pour zoomer », n’est pas fiable.** À la sélection, une ligne de fil d’Ariane s’insère au-dessus du dessin à l’ordinateur et le décale de 7 à 34 px. À 1 024 px, le second clic au même endroit sélectionne le bloc voisin dans 3 cas sur 3 testés ; à 1 280 et 1 440 px, il tombe sur un flux ou sur le fond. Au téléphone, la feuille basse recouvre le bloc et le second toucher la déplie au lieu de zoomer.
2. **Le vocabulaire n’est pas unifié.** Le bloc « Cliniques et autres privés aux tarifs privés » s’appelle « Hôpitaux privés » dans la légende et « Cliniques privées » dans la fiche, la recherche et les thématiques. La recherche « cliniques privées » ne propose pas le bloc du diagramme.
3. **Les états ne sont pas annoncés ni toujours distingués.** Aucune région `aria-live` : sélection, zoom, filtre, changement d’année et de périmètre passent inaperçus au lecteur d’écran. La sélection et le zoom produisent le même fil d’Ariane.

## Parcours joués

| Parcours | Largeur | Résultat | Captures |
|---|---|---|---|
| Premier visiteur, 30 s | 1 440 | Titre, consigne et bandeau lisibles. Flux gris : on voit les masses, pas « qui paie qui » sans survol. La barre d’outils flottante (8 icônes) ne se comprend qu’au survol. | `01-accueil-1440-sobre.png` |
| Premier visiteur, téléphone | 390 | Diagramme dès 380 px ; la colonne des destinations est hors écran, avec la consigne « Faites glisser » posée sur le bas du dessin. | `02-accueil-390-sobre.png` |
| Journaliste : qui paie les médecins libéraux ? | 1 440 | Un clic : trois flux étiquetés (21, 4,8 et 2,6 Md€). Dans la fiche, la rubrique « Financement » est sous la ligne de flottaison, après une définition de 120 mots. | `05-fiche-1440.png` |
| Étudiant : zoomer sur les médecins | 1 024 | **Échec** : le second clic sélectionne « Cliniques et autres privés aux tarifs privés ». | `06-1024-fiche.png`, `07-1024-second-clic.png` |
| Étudiant : zoomer, au téléphone | 390 | **Échec** : le second toucher déplie la feuille basse, qui couvre le bloc ; aucun bouton « Zoomer » dans la feuille. | `03-tel-toucher-1.png`, `04-tel-second-toucher.png` |
| Professionnel : 2021 contre 2025, au-delà de l’inflation | 1 440 | Réussi en un geste : bascule « l’inflation (+13,6 %) / la CSBM (+16,0 %) », échelle en points par an, aval grisé. Le bandeau de comparaison (125 px) réduit le dessin à environ 450 px de haut. | `09-comparaison.png` |
| Recherche « cliniques privées » | 1 440 | Un résultat « Cliniques privées · Organismes » et une question ; le bloc du diagramme n’apparaît pas. « secteur 2 » et « kiné » donnent de bons résultats. | `10-recherche-cliniques.png` |
| Démo générale | 1 440, 390 | À l’ordinateur : carte en bas à droite, 220 px vides au-dessus ; la pastille « À essayer » chevauche « Couleur des flux ». Au téléphone : la carte couvre tout le diagramme qu’elle commente. | `11-demo-1440.png`, `12-demo-tel.png` |
| Fenêtre « i » | 1 440, 390 | Très bonne à l’ordinateur. Au téléphone : deux rangées d’onglets défilants imbriquées, « Méthode et sources » tronqué. | `13-fenetre-i.png`, `14-fenetre-i-tel.png` |
| Commandes masquées, plein écran | 1 440 | Fonctionne ; l’icône ☰ (convention « menu ») sert à masquer les commandes. | `15-commandes-masquees.png` |
| Quatre styles | 1 440, 1 024 | Contraste élevé et Daltonisme cohérents. En Éditorial, la barre d’outils flottante reste blanche. | `16-editorial.png`, `17-contraste-1024.png` |
| Documentation | 1 440 | Navigation commune, sommaire, retour au diagramme : bon. « Sources et méthodes » fait 542 000 px de haut (141 700 mots, 21 700 éléments). | — |

## Constats

### Bloquants

| N° | Où | Constat | Règle | Recommandation | Effort |
|---|---|---|---|---|---|
| B1 | Diagramme, ordinateur (mesuré à 1 024, 1 280 et 1 440 px) | À la sélection, la ligne du fil d’Ariane s’insère au-dessus du dessin et le décale (+33 px à 1 024, +25 à 29 px à 1 280, +7 à 17 px à 1 440). Second clic au même pixel : à 1 024 px, autre bloc sélectionné (médecins → cliniques ; transports → structures d’exercice coordonné ; pharmacies → transports) ; à 1 280 et 1 440 px, clic sur un flux ou sur le fond, donc pas de zoom, voire retour à la vue d’ensemble. Au zoom, la case « Par secteur conventionnel » ajoute 6 px. | H1 (état visible), H5 (prévention des erreurs) ; WCAG 3.2.2 (esprit) ; stabilité de mise en page (CLS) | Faire comme au téléphone : le fil d’Ariane **remplace** la ligne « Lire de gauche à droite… », à hauteur fixe ; la case « Par secteur conventionnel » va dans cette même ligne. Test de non-régression : position du nœud sélectionné inchangée à ±1 px après le premier clic, aux trois largeurs. | S |
| B2 | Diagramme, téléphone (390 px) | La feuille basse ouverte au premier toucher couvre le bas du dessin ; pour un bloc de la moitié basse, le second toucher la déplie au lieu de zoomer. La feuille n’offre que « imprimer », « ▾ » et « × ». | H6 (reconnaître plutôt que se souvenir), H7 (souplesse) ; WCAG 2.5.1 (alternative à un geste) | Bouton « Zoomer » (puis « Sortir du zoom ») visible dans la feuille repliée ; défiler le dessin pour garder le bloc sélectionné au-dessus de la feuille. | S |

### Majeurs

| N° | Où | Constat | Règle | Recommandation | Effort |
|---|---|---|---|---|---|
| M1 | Légende, fiche, recherche, thématiques, libellés | Un même bloc, plusieurs noms : « Cliniques et autres privés aux tarifs privés » (nœud) ; « Hôpitaux privés » (légende, qui couvre aussi le privé non lucratif) ; « Cliniques privées » (fiche « Médecins libéraux », onglet Détail : « offreur « Cliniques privées » » ; recherche ; thématique « Que représentent les cliniques privées ? » ; `data/recherche.json`, `agg_es_priv`). Même chose, à un moindre degré, pour « Sécurité sociale, État et collectivités » / « Sécurité sociale et État » et « Organismes complémentaires » / « Complémentaires ». | H4 (cohérence) ; RGAA 9 (structuration de l’information) | Lexique unique par bloc dans la nomenclature : nom long, nom court (place limitée), formes « de / le » et synonymes de recherche ; légende, fiches, démo et thématiques lisent ce lexique ; test qui interdit un ancien nom hors des synonymes. | M |
| M2 | Explorer, onglet Rechercher | « cliniques privées » ne propose pas le bloc du diagramme, seulement l’organisme « Cliniques privées » (catégorie « Organismes (régimes, caisses, complémentaires, établissements) ») et une question. | H2 (langage de l’utilisateur), H6 | Ajouter les synonymes courants au bloc (« cliniques », « cliniques privées », « hospitalisation privée », « ex-OQN ») ; classer le bloc du diagramme avant les organismes. | S |
| M3 | Toute l’application | Aucune région `aria-live` : sélection, zoom, filtre, année, périmètre et comparaison ne sont pas annoncés. Le focus reste sur le nœud (bon), mais rien ne dit qu’une fiche s’est ouverte. | WCAG 4.1.3 ; RGAA 7.5 | Une région `role="status"` unique, qui annonce « Médecins libéraux sélectionné, fiche ouverte », « Zoom sur … », « Filtre : complémentaires », « Année 2023 ». | S |
| M4 | Fil d’Ariane | Sélection et zoom affichent le même fil (« Vue d’ensemble › Médecins libéraux : 28 Md€ ») ; seule la case « Par secteur conventionnel » trahit le zoom (constat G5 de la 0.70, ouvert). | H1 | Pastille « Zoom » dans le fil et bouton « Sortir du zoom (Échap) » ; dans la fiche, bouton « Zoomer » / « Sortir du zoom ». | S |
| M5 | Fiche, onglet Essentiel | La définition (environ 120 mots) précède « Financement », sous la ligne de flottaison à 1 440 × 900 ; au téléphone, il faut déplier la feuille puis défiler. | H8 (aller à l’essentiel) ; pyramide inversée | Ordre : montant, part, **qui finance** (barres), secteurs le cas échéant, puis définition repliée après deux lignes (« Lire la suite »). | S |
| M6 | Démo, téléphone et ordinateur | Au téléphone, la carte couvre tout le diagramme qu’elle commente et la pastille « À essayer » masque « Filtres ». À l’ordinateur, carte collée en bas, 220 px vides au-dessus, pastille sur « Couleur des flux ». | H1, H8 ; proximité | Téléphone : carte réduite à trois lignes et dépliable, dessin cadré au-dessus. Ordinateur : carte en haut du panneau latéral. Pastille placée sous la commande désignée, jamais sur une autre. | M |
| M7 | 1 024 px (tablette en paysage, petit portable) | La fiche devient une feuille basse de 80 px qui recouvre le bas du diagramme ; le dessin utile tombe à environ 300 px de haut. | H8 ; adaptation responsive | Panneau latéral dès 1 024 px, avec un dessin plus étroit ; ou feuille basse qui réduit la zone du dessin au lieu de la recouvrir. | M |
| M8 | Pied de page, toutes les pages | Liens de 12 px de haut, serrés (axe `target-size` : 3 cibles à 1 024 px, 8 à 390 px, 1 à 5 par page de documentation). | WCAG 2.5.8 (AA) | `padding-block` de 6 px sur les liens du pied, ou espacement de 24 px entre cibles. | S |
| M9 | Fermeture de la fiche | Après « × », le focus tombe sur un `div` et non sur le nœud d’origine ; après un changement de rubrique dans la fenêtre « i », Échap rend le focus à `body` (observé une fois, à la souris). | WCAG 2.4.3 ; RGAA 12.8 | Rendre le focus au nœud sélectionné (fiche) ou au déclencheur mémorisé (fenêtre), quelle que soit la rubrique affichée. | S |
| M10 | Sources et méthodes | Une seule page de 542 000 px de haut (141 700 mots, 21 700 éléments, rendu en 0,6 s en local) : utilisable seulement par la recherche du navigateur, impossible à imprimer, lourde au téléphone. | H8 ; RGAA 12.1 (systèmes de navigation) | Une page par périmètre ou par producteur de données, registre des sources en tableau filtrable, chiffres détaillés repliés ; ancres stables pour les liens « Méthode et sources » des fiches. | L |
| M11 | Premier écran, couleurs des flux | Flux gris par défaut (« Neutre ») : on ne suit pas l’argent d’un financeur sans survol, et le survol n’existe pas au toucher (constat G1 de la 0.70, ouvert). | H6 ; lisibilité de la dataviz | « Amont » par défaut, « Neutre » reste un choix (décision D2). | S |

### Mineurs

| N° | Où | Constat | Règle | Recommandation | Effort |
|---|---|---|---|---|---|
| m1 | Libellés de nœuds | Le libellé change selon l’état : « Privé non lucratif aux tarifs publics (surtout ESPIC, dont CLCC) » en vue d’ensemble, « Non lucratif, tarifs publics » à la sélection et au téléphone. | H4 | Nom court du lexique (M1) partout où la place manque, nom long au survol et dans le nom accessible. | S |
| m2 | Année | Puces à 1 440 px sans mention de l’année provisoire ; liste « 2025 (prov.) » à 1 024 et 390 px, et à toutes les largeurs en comparaison : le type de commande change avec l’état. | H4 | Marque « prov. » sur la puce 2025 ; garder les puces en comparaison quand la place le permet. | S |
| m3 | Comparaison | Deux commandes pour la même chose : la bascule « croissance comparée à » et le menu « Couleur des flux : Comparaison ». | H4, H8 | Le menu affiche « Comparaison » sans choix concurrent ; ou la bascule entre dans le menu. | S |
| m4 | Barre d’outils flottante | Huit icônes sans libellé visible ; ☰ masque les commandes (convention « menu ») ; à 1 440 px, la barre recouvre le bord droit du dessin. Noms accessibles et infobulles présents. | H6 ; conventions | Libellés au survol déjà présents : ajouter un libellé visible pour « Masquer » ou une autre icône (œil barré) ; décaler la barre hors du dessin à 1 440 px. | S |
| m5 | Fenêtre « i », téléphone | Deux rangées d’onglets défilants imbriquées (périmètres, puis rubriques) ; la troisième rubrique est tronquée. | H8 ; proximité | Périmètres dans une liste déroulante en tête, rubriques en onglets. | S |
| m6 | Fenêtre « i » | La navigation verticale fait lire un autre périmètre (ONDAM) sans changer la vue (CSBM) : sans repère, on peut croire avoir changé de périmètre. | H1 | Mention « Le diagramme affiche : CSBM » et lien « Afficher ce périmètre ». | S |
| m7 | Explorer | Le réglage « Lister les flux d’au moins 10 Md€ » s’intercale entre la recherche et ses résultats ; les catégories sont des libellés longs en capitales grises. | Proximité ; H8 | Réglage déplacé dans l’onglet Arborescences ; catégories courtes (« Organisme », « Poste »). | S |
| m8 | Filtres | Liste plate d’une quarantaine de lignes ; la hiérarchie est dite en texte (« , dans « Régimes spéciaux » ») ; pas de recherche (constat G7 de la 0.70, en partie traité). | H7 | Premier niveau seul, chevrons de dépliage, champ de recherche en tête. | M |
| m9 | En-tête, ordinateur | Deux consignes à deux endroits : « Survolez un bloc… » sous le titre et « Lire de gauche à droite… » au-dessus du dessin. | Une idée à un seul endroit | Une seule ligne au-dessus du dessin (qui deviendra le fil d’Ariane, B1). | S |
| m10 | Aide « ? » | Treize gestes dans un seul paragraphe (constat C7 de la 0.70, ouvert). | H10 | Tableau court « geste → effet », trois gestes essentiels d’abord. | S |
| m11 | Téléphone | Fil d’Ariane tronqué (« Médecins libér… ») sous « Légende » ; consigne « Faites glisser » posée sur le bas du dessin. | Proximité | Fil sur sa propre ligne ; consigne au-dessus du dessin, effacée au premier glissement. | S |
| m12 | Style Éditorial | Barre d’outils flottante blanche sur fond sombre. | Cohérence des thèmes | Jetons de couleur du style pour le fond et les icônes de la barre. | S |
| m13 | Structure | Titre en `h1` puis un `h2` masqué identique. | RGAA 9.1 | Supprimer le `h2` redondant ou lui donner un intitulé propre (« Diagramme »). | S |
| m14 | Performance perçue | 136 requêtes et 4,5 Mo non compressés au premier chargement (environ 1,3 Mo compressés) ; `carte.json` (1,1 Mo, 324 Ko compressés), `organismes.json` (750 Ko) et `pathologies.json` (490 Ko) sont lus même si la vue ne les utilise pas. Premier dessin en 0,8 à 1,0 s en local. | Performance perçue | Charger ces trois fichiers à la demande (vue Établissements, Explorer, vue Pathologies) ; garder l’écran « Chargement… » actuel. | M |
| m15 | Guide d’utilisation | 13 900 mots sur une page (28 800 px). | H10 | Découper par tâche (lire, comparer, exporter, partager) ; un encadré « En 1 minute » en tête. | M |

### Cosmétiques

| N° | Où | Constat | Recommandation |
|---|---|---|---|
| c1 | Diagramme | Les libellés des nœuds estompés chevauchent les flux mis en avant (« Cliniques et autres privés aux tarifs privés » sur le flux des médecins). | Masquer les libellés estompés qui croisent un flux actif. |
| c2 | Diagramme | Montants des flux avec halo blanc épais, effet « embossé » en Sobre et en Éditorial. | Halo d’1 px, ou pastille de fond. |
| c3 | En-tête | « Vidéo de présentation » devient « Vidéo » sous 1 280 px : acceptable, mais l’accent visuel (bouton plein) est plus fort que « Démo » et « Explorer », alors que la vidéo est longue. | Décision D7. |

### Points forts à conserver

Noms accessibles complets des nœuds (montant, part, statut) ; onglets des fiches conformes au motif ARIA ; focus rendu au déclencheur à la fermeture des fenêtres ouvertes au clavier ; lien d’évitement ; tableau des flux comme alternative textuelle ; comparaison d’années rapportée à l’inflation, aval grisé et expliqué ; statuts « officiel / calculé / estimé » partout ; encarts « Champ différent du bloc » dans Détail et Effectifs ; adresses qui reflètent l’état ; exports complets ; menu « Télécharger » et menu « Partager » séparés (constat C1 de la 0.70, traité) ; aucune erreur dans la console ; aucun constat axe-core en Sobre ni en Contraste élevé à 1 440 px ; reflow à 320 px et zoom 200 % sans défilement horizontal.

## Vocabulaire : points à harmoniser

| Notion | Formes relevées | Où |
|---|---|---|
| Bloc `agg_es_priv` | « Cliniques et autres privés aux tarifs privés », « Hôpitaux privés », « Cliniques privées », « des cliniques privées » | nœud, légende, fiche Détail, `data/recherche.json`, `data/parcours.json` (thématique 19, parcours 14) |
| Bloc `agg_espic` | « Privé non lucratif aux tarifs publics (surtout ESPIC, dont CLCC) », « Non lucratif, tarifs publics », « établissements privés non lucratifs (ESPIC) » | nœud, nœud sélectionné et téléphone, `data/recherche.json` |
| Financeur public | « Sécurité sociale, État et collectivités », « Sécurité sociale et État » | nœud, légende, en-tête du tableau « Structure du financement » |
| Complémentaires | « Organismes complémentaires », « Complémentaires » | nœud, légende |
| Caisse nationale | l’acronyme de la caisse nationale apparaît 175 fois dans « Sources et méthodes », 2 fois dans « Écarts », 1 fois dans « Limites » et dans l’onglet Sources des fiches (« … — Rapports « Charges et produits » ») ; la règle du projet demande « Assurance Maladie » | `data/sources.json`, `data/consommation.json`, `data/ecarts.json` (citations de tableaux « … -Maladie » de la Commission des comptes) — décision D8 |

## Plan priorisé

**Gains rapides (S, une à deux versions)** : B1 (fil d’Ariane à la place de la consigne, hauteur fixe), B2 (bouton « Zoomer » dans la feuille basse), M2 (synonymes de recherche), M3 (région `status`), M4 (pastille « Zoom »), M5 (ordre de l’onglet Essentiel), M8 (cibles du pied), M9 (retour du focus), M11 (si D2 retient « Amont »), m2, m3, m9, m10, m12, m13.

**Chantiers moyens (M)** : M1 (lexique unique et test), M6 (démo au téléphone et placement de la carte), M7 (mise en page à 1 024 px), m8 (filtres en arborescence avec recherche), m14 (chargement à la demande), m15 (guide découpé).

**Refontes (L)** : M10 (« Sources et méthodes » découpée et filtrable).

## Décisions pour l’auteur

1. **D1 — Fil d’Ariane à l’ordinateur** : le fil remplace la ligne « Lire de gauche à droite… » (recommandé, comme au téléphone) ; ou il garde sa ligne propre, réservée dès la vue d’ensemble (plus de hauteur perdue).
2. **D2 — Couleur des flux par défaut** : « Amont » (recommandé) ou « Neutre » (statu quo).
3. **D3 — Zoom au toucher et à la souris** : bouton explicite « Zoomer » dans la fiche et la feuille, en plus du second clic (recommandé) ; ou second clic seul, une fois B1 corrigé.
4. **D4 — Nom du bloc `agg_es_priv`** : garder le nom long et faire de « Cliniques privées » un nom court et un synonyme (recommandé) ; ou revenir à « Cliniques privées » partout avec une note de champ.
5. **D5 — Onglet Essentiel** : « qui finance » avant la définition (recommandé) ; ou statu quo.
6. **D6 — « Sources et méthodes »** : découpage par périmètre (recommandé) ; ou une page unique avec repli de toutes les sections et recherche intégrée.
7. **D7 — Accent de l’en-tête** : bouton plein pour « Démo » (courte, interactive) et bouton simple pour la vidéo (recommandé) ; ou statu quo.
8. **D8 — Acronyme de la caisse nationale dans les citations** : le garder quand il fait partie de l’intitulé exact d’un tableau cité (« … -Maladie »), « Assurance Maladie » partout ailleurs (recommandé) ; ou « Assurance Maladie » partout, l’intitulé exact en note.
9. **D9 — 1 024 px** : panneau latéral avec un dessin plus étroit (recommandé) ; ou feuille basse qui réduit le dessin.
10. **D10 — Chargement des données** : à la demande pour la carte, les organismes et les pathologies (recommandé) ; ou statu quo, jugé acceptable (1,3 Mo compressés).

## Limites de la revue

Pas de test avec un lecteur d’écran réel (NVDA, VoiceOver) : les constats ARIA viennent du DOM et d’axe-core. Pas de mesure en réseau ralenti. L’impression des fiches et l’export n’ont été vérifiés qu’en surface (menu, présence des formats). Les contrastes des libellés posés sur les flux (halo) ne sont pas calculables par axe-core et ont été jugés à l’œil.
