# Journal des versions

Reconstitué à partir de l'historique git. La version courante est dans `data/site.json` ; la procédure de publication est dans `docs/mise-a-jour.md`. Les versions 0.2.0 ont été numérotées en parallèle par trois branches de travail (lots 1, 2 et 4), puis réunies en 0.3.0 et 0.4.0.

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
