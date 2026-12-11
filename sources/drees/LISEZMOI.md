# Comptes de la santé de la DREES — extrait

`cns_financement-2021-2025.csv` est un extrait, sans modification des valeurs, du jeu de données « Les comptes de la santé - Répartition par financeur » (`cns_financement`) de data.drees :

- adresse : https://data.drees.solidarites-sante.gouv.fr/explore/dataset/cns_financement/information/ ;
- édition : comptes de la santé, édition 2026 (panorama « Les dépenses de santé en 2025 »), données 2010 à 2025 ; jeu mis à jour le 26 novembre 2026 ;
- téléchargé le 6 décembre 2026 par l'export CSV de l'interface de programmation de data.drees (`/api/explore/v2.1/catalog/datasets/cns_financement/exports/csv`), fichier complet de 5 400 lignes, empreinte SHA-256 `ab7e0b5ba7b08ad56b514aba105013a10c4887b42eece62b70eedf7fb2de636d` ; téléchargé de nouveau le 8 décembre 2026 : même empreinte ;
- extrait : années 2021 à 2025 (2 107 lignes), triées par année, poste et financeur ; colonnes d'origine ; montants en euros. Empreinte SHA-256 de l'extrait : `a1ac91e576c597262981b5b4358814e5a149211b8896546f291738805fb41161` (contrôlée par `tests/drees.test.mjs`).

Colonnes : `annee`, `poste_niv`, `poste`, `poste_lib`, `financeur_niv`, `financeur`, `financeur_lib`, `montant`.

Financeurs : `f000` tous financeurs ; `f100` administrations publiques, dont `f110` Sécurité sociale et `f120` administrations publiques centrales et locales ; `f200` organismes complémentaires (dont `f210` mutuelles, `f220` institutions de prévoyance, `f230` entreprises d'assurance) ; `f300` ménages ; `f200-f300` organismes complémentaires et ménages, pour les postes où la DREES ne les distingue pas ; `f400` entreprises.

Postes : `d00000` DCSi ; `p00000` CSBM et ses postes `p…` ; `q00000` DCSi hors CSBM (`q10000` soins de longue durée, `q20000` prévention institutionnelle, `q30000` gouvernance). Les nomenclatures complètes des postes et des financeurs sont jointes au jeu de données sur data.drees.

Usage : `outils/importer-drees.mjs` dérive de cet extrait le financement de chaque offreur et de chaque poste hors CSBM (`data/consommation.json`) et les agrégats CSBM et DCSi (`data/agregats.json`), selon les règles de correspondance du champ `drees` de chaque offreur. Pour une nouvelle édition : télécharger le jeu, refaire l'extrait, mettre à jour l'empreinte dans le test, la constante d'édition du script et le registre des sources, puis lancer `node outils/importer-drees.mjs` et `node --test`.

## Extraits relevés pour la recherche sur l'exercice coordonné (décembre 2026)

Ces deux fichiers servent à `docs/recherche/exercice-coordonne.md`. Depuis la version 0.31.0, l’extrait « Partage volume/prix » (poste p21400) est lu par `outils/exercice-coordonne.mjs` (total des centres de santé) et par `tests/exercice-coordonne.test.mjs` ; l’extrait SHA n’est lu par aucun outil.

`cns_partage_volume_prix-centres-sante-2021-2025.csv` : extrait, sans modification des valeurs, du jeu « Les comptes de la santé - Partage volume/prix » (`comptes_de_la_sante_partage_volume_prix`) de data.drees :

- adresse : https://data.drees.solidarites-sante.gouv.fr/explore/dataset/comptes_de_la_sante_partage_volume_prix/information/ ;
- édition 2026 des comptes de la santé ; jeu modifié le 1er octobre 2026 (métadonnée `modified` du catalogue) ;
- téléchargé le 7 décembre 2026 par l'export CSV de l'interface de programmation (`/api/explore/v2.1/catalog/datasets/comptes_de_la_sante_partage_volume_prix/exports/csv`), fichier complet de 7 739 lignes, empreinte SHA-256 `27cb2fef55dfcf039374fc0ad192dbe353b1698a2d3ded51af36e0c83d6da079` ;
- extrait : lignes de type `valeur` (montants en euros courants), années 2021 à 2025, postes `p21000` (soins courants en ville), `p21400` (« Centres de santé ») et postes `p214xx_p21xx0` (« … en centre de santé et libéral ») ; 85 lignes ; empreinte SHA-256 `0ebbcbbca3fd4e008efa43b2067e6ea95d03200aeef0497d49754bc23a2cc515`.

Le poste `p21400` est un « dont » : les postes par profession (`p21411_p21110`, etc.) totalisent `p21000` sans lui. Le jeu `cns_financement` ne le contient pas.

`cns_sha-hp34-2021-2025.csv` : extrait du jeu « Les comptes de la santé - Système international des comptes de la santé » (`cns_sha`) :

- adresse : https://data.drees.solidarites-sante.gouv.fr/explore/dataset/cns_sha/information/ ;
- jeu modifié le 1er décembre 2026 ; téléchargé le 7 décembre 2026 par l'export CSV de l'interface de programmation, fichier complet de 13 393 lignes, empreinte SHA-256 `e0daeb8473ed5a40d42812730e1666d3fc6d4ad805bd0b808d0ddc998dfe6be6` ;
- extrait : prestataire `HP_34` (« Ambulatory health care centres »), années 2021 à 2025, toutes fonctions (`hc`) et tous financeurs (`hf`) ; 144 lignes ; empreinte SHA-256 `7a330186734f361ab6628ce93e8d05dee2e3b025290a84f0b73645bf4d4710fa`.

Le prestataire HP.3.4 est plus large que les centres de santé : il comprend aussi les séances de dialyse du secteur privé (`HC_12`, égal au poste `p12230`) et des dépenses de prévention (`HC_6`, centres de PMI notamment). Le financement n'y est publié que pour l'ensemble des fonctions (`HC_0`).

## Partage volume/prix, tous postes (évolution des montants, décembre 2026)

`cns_partage_volume_prix-2021-2025.csv` : extrait, sans modification des valeurs, du jeu « Les comptes de la santé - Partage volume/prix » (`comptes_de_la_sante_partage_volume_prix`), le même que celui des centres de santé ci-dessus :

- adresse : https://data.drees.solidarites-sante.gouv.fr/explore/dataset/comptes_de_la_sante_partage_volume_prix/information/ ;
- édition 2026 des comptes de la santé ; jeu modifié le 1er octobre 2026 ; téléchargé le 10 décembre 2026 par l'export CSV de l'interface de programmation, fichier complet de 7 739 lignes, même empreinte SHA-256 que le 7 décembre (`27cb2fef55dfcf039374fc0ad192dbe353b1698a2d3ded51af36e0c83d6da079`) ;
- extrait : années 2021 à 2025, tous postes et les sept types (2 485 lignes) ; colonnes d'origine (`annee`, `poste_niv`, `poste`, `poste_lib`, `type`, `montant`), triées par année, poste et type ; empreinte SHA-256 de l'extrait : `02b39564ccd843553f4a831ef1a3224b3d44c6ee47c95cb32e15519c89ef4149` (contrôlée par `tests/volume-prix.test.mjs`) ;
- types : `valeur` (euros courants), `tc_val`, `tc_vol` et `tc_prix` (taux de croissance de la valeur, du volume et du prix, en %), `vol_pap` (volume aux prix de l'année précédente), `vol_ch` (volumes chaînés depuis 2010), `i_prix` (indice de prix chaîné, base 100 en 2010) ;
- le jeu ne couvre qu'une partie des postes (de la CSBM à quelques postes de niveau 5) ; un poste absent n'a pas de décomposition publiée.

Usage : `outils/importer-volume-prix.mjs` reprend, pour les postes qui correspondent à un nœud du diagramme, la valeur, les trois taux et les deux indices (`volume_prix` de `data/consommation.json`).
