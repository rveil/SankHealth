# Comptes de la santé de la DREES — extrait

`cns_financement-2021-2025.csv` est un extrait, sans modification des valeurs, du jeu de données « Les comptes de la santé - Répartition par financeur » (`cns_financement`) de data.drees :

- adresse : https://data.drees.solidarites-sante.gouv.fr/explore/dataset/cns_financement/information/ ;
- édition : comptes de la santé, édition 2026 (panorama « Les dépenses de santé en 2025 »), données 2010 à 2025 ; jeu mis à jour le 26 novembre 2026 ;
- téléchargé le 6 décembre 2026 par l'export CSV de l'interface de programmation de data.drees (`/api/explore/v2.1/catalog/datasets/cns_financement/exports/csv`), fichier complet de 5 400 lignes, empreinte SHA-256 `ab7e0b5ba7b08ad56b514aba105013a10c4887b42eece62b70eedf7fb2de636d` ;
- extrait : années 2021 à 2025 (2 107 lignes), triées par année, poste et financeur ; colonnes d'origine ; montants en euros. Empreinte SHA-256 de l'extrait : `a1ac91e576c597262981b5b4358814e5a149211b8896546f291738805fb41161` (contrôlée par `tests/drees.test.mjs`).

Colonnes : `annee`, `poste_niv`, `poste`, `poste_lib`, `financeur_niv`, `financeur`, `financeur_lib`, `montant`.

Financeurs : `f000` tous financeurs ; `f100` administrations publiques, dont `f110` Sécurité sociale et `f120` administrations publiques centrales et locales ; `f200` organismes complémentaires (dont `f210` mutuelles, `f220` institutions de prévoyance, `f230` entreprises d'assurance) ; `f300` ménages ; `f200-f300` organismes complémentaires et ménages, pour les postes où la DREES ne les distingue pas ; `f400` entreprises.

Postes : `d00000` DCSi ; `p00000` CSBM et ses postes `p…` ; `q00000` DCSi hors CSBM (`q10000` soins de longue durée, `q20000` prévention institutionnelle, `q30000` gouvernance). Les nomenclatures complètes des postes et des financeurs sont jointes au jeu de données sur data.drees.

Usage : `outils/importer-drees.mjs` dérive de cet extrait le financement de chaque offreur et de chaque poste hors CSBM (`data/consommation.json`) et les agrégats CSBM et DCSi (`data/agregats.json`), selon les règles de correspondance du champ `drees` de chaque offreur. Pour une nouvelle édition : télécharger le jeu, refaire l'extrait, mettre à jour l'empreinte dans le test, la constante d'édition du script et le registre des sources, puis lancer `node outils/importer-drees.mjs` et `node --test`.
