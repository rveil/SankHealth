# Lot 5 — Dépenses par pathologie (note de faisabilité, puis implémentation)

Objectif : une vue à part, « dépenses par pathologie », à partir de la cartographie des pathologies et des dépenses de l'Assurance Maladie (données publiques, data.ameli.fr), pour des questions du type « combien coûte le diabète, et en quoi ? ».

Contrainte de champ : la cartographie ne couvre que les dépenses remboursées par l'Assurance Maladie (régime général ou tous régimes selon l'édition), par pathologie et par grand poste (soins de ville, hospitalisation, prestations en espèces…). Elle ne se raccorde pas aux financeurs du Sankey : pas de filtre du Sankey principal par pathologie, mais une vue distincte, au champ clairement annoncé, avec son rapprochement global (total de la cartographie face à l'ONDAM ou à la part Sécurité sociale de la CSBM) et l'écart affiché.

Phase 1, note de faisabilité seulement (`docs/recherche/pathologies.md`), sans toucher au code : jeux de données exacts, années, champ, nomenclature des pathologies et des postes, effectifs de patients (coût moyen par patient), règles d'attribution des dépenses de la cartographie (dépenses affectées, pathologies multiples), rapprochement avec l'ONDAM, maquette de la vue (Sankey pathologies › postes, ou autre). Rendre compte et attendre le feu vert de la session principale.

Phase 2, après feu vert : implémentation, avec tests et vérification à 4 tailles d'écran.
