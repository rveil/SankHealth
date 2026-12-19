# DREES : Statistique annuelle des établissements de santé (SAE), personnels en ETP

Extrait pour l'onglet « Effectifs » des fiches des hôpitaux publics, des établissements privés à but non lucratif (dont ESPIC) et des cliniques privées (version 0.75.0). Seules des statistiques publiques ont été lues.

- jeu source : « Bases statistiques SAE », data.drees.solidarites-sante.gouv.fr (identifiant `708_bases-statistiques-sae`, modifié le 18 décembre 2026), licence Ouverte v2.0 (Etalab) ; https://data.drees.solidarites-sante.gouv.fr/explore/dataset/708_bases-statistiques-sae/information/ ;
- fichiers téléchargés le 19 décembre 2026 (pièces jointes du jeu) :

| Année | Pièce jointe | SHA-256 |
|---|---|---|
| 2021 | `SAE 2021 Bases statistiques - formats SAS-CSV.7z` | `85908591e9ef3e7c031fa633bb0b99b0f2c6826d13e893e76b3a64eb06393cde` |
| 2022 | `SAE 2022 Bases statistiques - formats SAS-CSV.7z` | `bd3b19bd3d94f17637fd75885713c6ab23dbfc3a3884acd2fa143fd5ea678582` |
| 2023 | `SAE 2023 Bases statistiques - formats SAS-CSV.7z` | `56f2f2891c4cf3015f255c39f5924f0dc0e13ee83727773ab05491228af67998` |
| 2024 | `SAE 2024 Bases statistiques - formats SAS-CSV.7z` | `933409cd72d16b3b940dd6dbd1cbf41e2fe3e7698bab6b9deb8b5c398c71df6e` |
| 2025 | `SAE 2025 Bases statistiques - formats SAS-CSV.7z` | `b86f407093e35a23baaee786ba1ad1278b523ec7c549a88169b794a75f89128f` |

- tables lues : ID (statut juridique regroupé `stjr` : 1 public, 2 privé à but lucratif, 3 privé à but non lucratif), Q20 (personnel médical salarié, ligne M9999, ETP moyens annuels rémunérés `ETPSAL` ; praticiens libéraux, effectif au 31 décembre `EFFLIB`), Q21 (internes, discipline 9999, `ETP_INT`), Q23 (sages-femmes et personnel non médical, `ETPPNM`, par code métier) ; nomenclatures du « Dictionnaire des variables par bordereaux » SAE 2024 (jeu `707_bases-administratives-sae`) ;
- le CSV de la table Q23 de 2022 est tronqué dans l'archive (dernière ligne incomplète, environ la moitié des établissements) : pour 2022, les quatre tables sont lues au format SAS de la même archive ;
- extraction : `outils/extraire-sae.py` (SHA-256 `8dca08a37a81f8b3a7cdbae5afc971c1b46d427f79fda96a24c35fed33407331`), regroupements décrits en tête du script ; la somme des catégories est contrôlée contre le total de la SAE (N9999 + M9999 + internes), à un ETP près ;
- extrait : `sae-personnel-etp-2021-2025.csv` (année, statut, catégorie, valeur ; SHA-256 `d0c8f41b025d12181deef3e8f772e52d2a41999453df5f3a3b47aec33ed733af`), lu par `outils/importer-professions.mjs`.

Champ : établissements de santé répondant à la SAE (entités géographiques), France entière, y compris le service de santé des armées ; ETP moyens annuels rémunérés des salariés. Les praticiens libéraux des cliniques ne sont pas salariés : leur effectif au 31 décembre est donné à part.
