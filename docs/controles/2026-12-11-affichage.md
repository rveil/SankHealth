# Contrôle de l'affichage et de l'accessibilité — 11 décembre 2026

Version 0.47.0 (`main`). Branche `claude/controle-affichage-0-47`. Audit sans modification du site (`src/`, `assets/`, `data/` inchangés).

## Périmètre et méthode

Playwright et Chromium, serveur local. **340 états** relevés : 26 états de l'outil et 8 pages de documentation, à 1440 × 900, 1280 × 720, 1024 × 768, 768 × 1024 et 390 × 844 (iPhone 13), dans les habillages « Sobre » et « Éditorial ». États de l'outil : arrivée ; CSBM (vue détaillée), ONDAM, DCSi, Pathologies ; zoom sur trois blocs (chirurgiens-dentistes, sous-objectif « établissements publics » de l'ONDAM, centres hospitaliers) ; deux fiches ; comparaison 2025 / 2021 ; filtre « Ménages » ; Explorer ; démo (étape 3) ; six fenêtres « i » du bandeau ; tableau des flux ; Limites ; aide ; fenêtre d'une colonne ; mode intégrable (deux vues). Pour chaque état : défilement horizontal, éléments hors écran, textes tronqués, textes du diagramme superposés ou hors écran, tailles de police, tailles de cibles, console (erreurs et avertissements, requêtes en échec, réponses HTTP ≥ 400), axe-core (WCAG 2.1 A et AA, copie de `tests/outils/axe`). Complété par trois parcours au seul clavier (deux habillages) et par l'impression (vue et fiche, PDF produit par Chromium en média « print » ; l'appel `window.print()` est neutralisé en test, la boîte d'impression du navigateur n'a pas été exercée).

Limites : la taille des textes du diagramme est mesurée telle que rendue (le diagramme est un SVG mis à l'échelle de sa zone) ; le seuil de 24 × 24 px est celui du critère WCAG 2.2 (2.5.8, niveau AA) — WCAG 2.1 AA n'en impose pas ; les 44 px du critère 2.5.5 (AAA) sont cités à titre indicatif ; le contraste des textes du diagramme est déjà couvert par `tests/accessibilite.test.mjs` (non refait). Pas de lecteur d'écran. Impression : pas de test d'une imprimante réelle. `node --test` : voir en fin de document.

## Résultat d'ensemble

- **axe-core : aucune violation** (WCAG 2.1 A et AA) sur les 340 états.
- **Console : aucune erreur ni avertissement**, aucune requête échouée ni réponse ≥ 400.
- **Aucun défilement horizontal de la page** à aucune taille ; aucun libellé du diagramme hors écran ; aucune superposition de textes entre blocs différents du diagramme.
- **Clavier** : parcours conformes (ordre de tabulation logique, évitement « Aller au diagramme », fenêtres « i » : focus dans la fenêtre, piégé, Échap ferme, focus rendu au bouton « i » pour les six). Deux défauts : focus perdu après Échap dans « Partager » ; Échap sans effet dans la démo.
- Les points ci-dessous portent surtout sur la **taille des textes et des cibles** aux petites tailles.

## Constats

Gravité : **A** = à corriger avant diffusion ; **B** = à corriger à la prochaine version ; **C** = amélioration. « Capture » : `docs/captures/controle-0-47/`.

| N° | Gravité | Écran | Constat | Capture | Correction proposée |
|---|---|---|---|---|---|
| 1 | A | Diagramme, 390 px (tous périmètres, tous zooms, les deux habillages) | Le diagramme est réduit à la largeur de l'écran : les textes sont rendus à **4,5 px** (montants) et **5,4 px** (libellés) ; illisibles sans pincer. Mesuré sur 36 états à 390 px. Les cinq colonnes y sont conservées. | `01-ondam-390-textes-minuscules.png` | À 390 px, garder une largeur de dessin minimale (≈ 700 px) dans une zone à défilement horizontal interne au diagramme (le pincement existe déjà), ou ne montrer que les montants des blocs principaux ; à décider avec l'auteur. |
| 2 | B | Diagramme, 1280 et 1024 px | Montants rendus à **8,3 à 8,8 px** à 1280 et 1024 px (94 états) ; à 1440 px, ≥ 9 px. Sous la limite de confort (≈ 11 px). | `02-arrivee-1280-textes-8px.png` | Plancher de taille de police des montants dans le dessin (≥ 10 px), quitte à masquer le montant des petits blocs (déjà fait pour certains). |
| 3 | B | Impression de la vue (A4) | Libellés du diagramme imprimés à environ **5,5 pt** et montants à **4,5 pt** (mesuré dans le PDF). Légende et sources lisibles. | `08-impression-vue.png` | Imprimer le diagramme en paysage pleine largeur avec un plancher de 7 pt, ou n'imprimer que les libellés des blocs ≥ 2 % de la CSBM. |
| 4 | B | Bandeau, boutons « i » des six tuiles, toutes tailles | Cible de **20 × 20 px** (< 24 px). Le texte du bouton est correct (« À propos : CSBM »), la cible est petite, notamment au toucher. | `06-tuiles-i-390-cibles-20px.png` | Zone cliquable de 24 px au moins (marge ou pseudo-élément), 44 px sur écran tactile (`pointer: coarse`). |
| 5 | B | Bandeau, puces CSBM, ONDAM, DCSi, Pathologies (≥ 768 px) et sélecteur d'années | Hauteur de **22 px** (largeur ≥ 50 px) à 1440, 1280, 1024 et 768 px. À 390 px, elles font plus de 24 px. | `02-arrivee-1280-textes-8px.png` | Hauteur minimale de 24 px (voire 32 px au toucher). |
| 6 | B | « Partager », au clavier | Échap ferme le menu mais **le focus tombe sur le corps de la page** : le clavier repart du début. | `05-partager-echap-focus-perdu.png` | Rendre le focus au bouton « Partager » à la fermeture du menu. |
| 7 | B | Démo | Échap n'a **aucun effet** (la démo se quitte par « × » ou « Quitter ») ; l'ouverture au clavier laisse le focus sur le bouton « Démo », sans l'amener dans la carte. Contraire aux autres fenêtres de l'outil, où Échap ferme. | — | Échap quitte la démo et rend le focus à « Démo » ; à l'ouverture, annoncer la carte (`role="region"` + focus sur son titre, ou `aria-live`). |
| 8 | B | Pages de documentation, 390 px | La barre d'onglets de la documentation (Lisez-moi, Guide, Sources et méthodes, Limites…) **déborde sur sa droite** : « Limit… » est coupé et quatre onglets sont hors écran, sans indice de défilement. | `04-doc-onglets-390-tronques.png` | Passage à la ligne des onglets, ou ombre de bord et défilement visible ; ou menu déroulant à 390 px. |
| 9 | C | Tous les écrans, ensemble du texte courant | **10 à 10,5 px** pour les étiquettes (`.libelle`, `.type`, statuts, en-têtes de tableau, légendes) : 52 états au moins. Au-dessus du seuil d'axe, sous le confort. | `02-arrivee-1280-textes-8px.png` | Minimum de 11 px (12 px souhaitable) pour tout texte porteur d'information. |
| 10 | C | Fiche, 1440 px (flux amont / aval) | Libellés **tronqués** : « ← Sécurité sociale, État et collectivités » et « ← Régimes obligatoires d'assurance maladie » (texte plus large de 10 px que son conteneur), « → Hôpitaux du secteur privé (cliniques) » sous filtre. | — | Retour à la ligne ou titre complet (`title`) ; vérifier que `text-overflow` est bien voulu. |
| 11 | C | « Retours » (page), toutes tailles | Cases et boutons radio de **13 × 13 px** (natifs). Atténué par leurs libellés cliquables ; exempté de 2.5.8 s'ils sont associés à un libellé. | — | `accent-color` et taille de 18 px, libellé cliquable sur toute la ligne. |
| 12 | C | Fiche, 390 px | La fiche ouverte recouvre l'essentiel de l'écran sous forme de feuille ; le diagramme n'est plus visible que sur une bande d'une centaine de pixels et la tuile « Reste à charge » est coupée. Voulu (feuille repliable ▴), mais peu lisible à la première ouverture. | `03-fiche-390-feuille.png` | Ouvrir repliée par défaut (titre et montant) et laisser l'utilisateur la déplier. |
| 13 | C | Impression de la fiche | Les questions proposées (cartes) et les sélecteurs de période (« De 2023 à 2025 ») s'impriment comme des commandes. Deux pages A4 : lisible. | `07-impression-fiche.png` | Masquer en impression les commandes sans valeur sur papier. |
| 14 | C | Mode intégrable, 1440 et 1280 px | Nœuds focalisables dont la zone n'a que **13 px de large** (barres de nœuds, 20 par vue) — cibles étroites au clavier comme à la souris. Les nœuds ne s'ouvrent pas en mode intégrable (voulu). | — | Rien si le mode est en lecture seule ; sinon élargir la zone sensible. |
| 15 | C | Navigation clavier, tous écrans | Le contour de focus des puces de périmètre est un liseré intérieur (visible) ; celui des blocs du diagramme est un contour sombre de 3 px, **peu visible sur les blocs de couleur sombre** (financeurs). Mesure d'ordre de tabulation : 45 arrêts, aucun piège, aucun arrêt invisible. | — | Contour double (clair et sombre) sur les nœuds. |
| 16 | C | Pages de documentation | Liens de navigation en ligne de 15 px de haut (≥ 24 px non exigé pour un lien dans un texte) ; liens du sommaire du guide et de « Versions » de 15 px de haut. | — | Espacement de lignes ≥ 24 px dans les listes de liens (sommaires, versions). |

Points vérifiés **sans anomalie** : défilement horizontal (aucun), erreurs de console (aucune), axe-core (aucune violation), échanges réseau (aucun hors origine), tableaux larges (contenus dans un conteneur à défilement, `hf-graphique-tableau` et `defile`), six fenêtres « i » à cinq tailles (aucun débordement, graphique dans la fenêtre), tableau des flux (Échap, retour du focus au bouton), Explorer (focus dans le champ de recherche, Échap rend le focus à « Explorer »), mode intégrable, pages de documentation sans défilement horizontal de page, impression de la vue sur une page et de la fiche sur deux pages sans débordement.

## Parcours au clavier

1. **Arrivée** (45 tabulations) : Aller au diagramme, Comment lire, Explorer, Démo, tuiles et boutons « i » (alternance), années, Affichage, Filtres, Réinitialiser, Tableau des flux, Partager, zoom, aide, puis les blocs du diagramme. Aucun arrêt perdu ; ordre cohérent avec l'ordre visuel.
2. **Fenêtres « i »** (six) : Entrée ouvre, le focus entre sur « Fermer », douze tabulations restent dans la fenêtre, Échap ferme, le focus revient au bouton « i ».
3. **Diagramme, fiche, menus** : Entrée sur un bloc ouvre la fiche, Échap la ferme et le focus reste sur le bloc ; « Partager » (constat 6) ; tableau des flux et Explorer conformes ; démo (constat 7).

Résultats identiques dans les deux habillages.

## Questions pour l'auteur

1. Diagramme à 390 px (constat 1) : défilement horizontal interne avec largeur minimale, ou montants masqués sous un seuil ?
2. Plancher de police du diagramme (constats 2, 3, 9) : 10 px ou 11 px ?
3. Cibles tactiles (constats 4, 5) : 24 px partout, 44 px au toucher ?
4. Échap et focus (constats 6, 7) : à corriger dans la prochaine version ?

## Contrôles du dépôt

`node --test` : 577 tests, 576 réussis, 1 sauté, 0 échec (aucun fichier du site modifié ; seuls ce document et les captures sont ajoutés).
