# Comptes détaillés des organismes complémentaires santé (DREES) — extrait

`organismes_complementaires_comptes_detailles-2021-2024.csv` est un extrait, sans modification des valeurs, du jeu « Organismes complémentaires santé - Comptes détaillés » (`organismes_complementaires_comptes_detailles`) de data.drees, qui publie les données du rapport annuel de la DREES sur la situation financière des organismes complémentaires assurant une couverture santé :

- adresse : https://data.drees.solidarites-sante.gouv.fr/explore/dataset/organismes_complementaires_comptes_detailles/information/ ;
- édition : rapport 2025, données 2011 à 2024, jeu mis à jour le 16 décembre 2025 ;
- téléchargé le 6 décembre 2026 par l'export CSV de l'interface de programmation de data.drees (`/api/explore/v2.1/catalog/datasets/organismes_complementaires_comptes_detailles/exports/csv`), fichier complet de 1 848 lignes, empreinte SHA-256 `abfaf2db78a10ba1fbf1f41c3f0acc00eea5eb0f798dd6533e01ac1a2812b084` ;
- extrait : années 2021 à 2024 (528 lignes), triées par année, famille, type de contrat et poste ; colonnes d'origine ; montants en millions d'euros. Empreinte SHA-256 de l'extrait : `707bc9d9e1b4acfe7487520493c00a940151cc611d1510d0633d3c2ca91ae6ae` (contrôlée par `tests/organismes.test.mjs`).

Colonnes : `annee`, `type_d_organismes_complementaires` (Mutuelles, Institutions de prévoyance, Entreprises d'assurance, Ensemble), `type_de_contrats` (Individuel, Collectif, Ensemble), `montant`, `code_poste` et les libellés des postes. Postes repris : 1 produits, 1.1 cotisations collectées, 1.2 autres produits, 2 charges, 2.1 prestations, 2.2 frais de gestion des sinistres, 2.3 frais d'acquisition, 2.4 frais d'administration, 2.5 autres charges, 3 résultat technique.

Champ : les comptes des organismes qui couvrent le risque santé, tel que le définit le rapport de la DREES. Les prestations ne sont pas celles de la CSBM des comptes de la santé (champ plus large) : l'écart est affiché dans `data/organismes.json`.
