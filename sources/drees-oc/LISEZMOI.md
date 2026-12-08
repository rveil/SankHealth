# Comptes détaillés des organismes complémentaires santé (DREES) — extrait

`organismes_complementaires_comptes_detailles-2021-2024.csv` est un extrait, sans modification des valeurs, du jeu « Organismes complémentaires santé - Comptes détaillés » (`organismes_complementaires_comptes_detailles`) de data.drees, qui publie les données du rapport annuel de la DREES sur la situation financière des organismes complémentaires assurant une couverture santé :

- adresse : https://data.drees.solidarites-sante.gouv.fr/explore/dataset/organismes_complementaires_comptes_detailles/information/ ;
- édition : rapport 2025, données 2011 à 2024, jeu mis à jour le 16 décembre 2025 ;
- téléchargé le 6 décembre 2026 par l'export CSV de l'interface de programmation de data.drees (`/api/explore/v2.1/catalog/datasets/organismes_complementaires_comptes_detailles/exports/csv`), fichier complet de 1 848 lignes, empreinte SHA-256 `abfaf2db78a10ba1fbf1f41c3f0acc00eea5eb0f798dd6533e01ac1a2812b084` ;
- extrait : années 2021 à 2024 (528 lignes), triées par année, famille, type de contrat et poste ; colonnes d'origine ; montants en millions d'euros. Empreinte SHA-256 de l'extrait : `707bc9d9e1b4acfe7487520493c00a940151cc611d1510d0633d3c2ca91ae6ae` (contrôlée par `tests/organismes.test.mjs`).

Colonnes : `annee`, `type_d_organismes_complementaires` (Mutuelles, Institutions de prévoyance, Entreprises d'assurance, Ensemble), `type_de_contrats` (Individuel, Collectif, Ensemble), `montant`, `code_poste` et les libellés des postes. Postes repris : 1 produits, 1.1 cotisations collectées, 1.2 autres produits, 2 charges, 2.1 prestations, 2.2 frais de gestion des sinistres, 2.3 frais d'acquisition, 2.4 frais d'administration, 2.5 autres charges, 3 résultat technique.

Champ : les comptes des organismes qui couvrent le risque santé, tel que le définit le rapport de la DREES. Les prestations ne sont pas celles de la CSBM des comptes de la santé (champ plus large) : l'écart est affiché dans `data/organismes.json`.

## `rapport-2025-fiche21-extrait.txt` (8 décembre 2026)

- publication : DREES, « Rapport 2025 sur la situation financière des organismes complémentaires assurant une couverture santé » (données 2024, décembre 2025), fiche 2.1 « Les cotisations en santé ont été très dynamiques en 2024 », publiée en PDF séparé ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2025-12/2.1%20Les%20cotisations%20en%20sant%C3%A9%20ont%20%C3%A9t%C3%A9%20tr%C3%A8s%20dynamiques%20en%202024.pdf ;
- obtenu le 8 décembre 2026 par l'outil de lecture de pages web de l'environnement de travail (les requêtes HTTPS directes vers le site de la DREES étaient interrompues) ; PDF de 2 pages, empreinte SHA-256 `ef37f501de881eae56269b22a318245ab3e81d878719b28e05cbe708588b6c1c` ;
- extrait : les deux pages (p. 28 et 29 du rapport), texte `pdftotext -layout`, sans modification ; empreinte SHA-256 `0853bee7e35c198ac32408145f810760122db70236af2707f3597b06eab434a9`.

Passages utiles (p. 1 du PDF) : cotisations santé de 2024 en hausse de 15,9 % pour les entreprises d'assurance, de 4,1 % pour les institutions de prévoyance et de 3,5 % pour les mutuelles ; hausse des entreprises d'assurance « en partie » due au « transfert de portefeuille de la mutuelle La Mutuelle Générale vers l'entreprise d'assurance LMG Assurances » ; sans ce transfert, + 12,3 % pour les entreprises d'assurance et + 6,4 % pour les mutuelles ; parts de marché 2024 : mutuelles 44 %, entreprises d'assurance 39 %, institutions de prévoyance 17 % ; sur les 2,0 points gagnés par les entreprises d'assurance, 1,1 point vient du transfert. P. 2 : aucun autre mouvement entre types d'organismes en 2024 ; transfert sans effet sur la répartition entre contrats individuels et collectifs (note 18).

Usage : point « Organismes complémentaires : transfert de portefeuille de 2024 » de la page « Écarts et incohérences » (`data/ecarts.json`) et fiche de la famille « Entreprises d'assurance ».

