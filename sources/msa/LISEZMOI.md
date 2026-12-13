# Mutualité sociale agricole (MSA) — bilans du régime des non-salariés agricoles

Extraits des bilans démographiques et financiers du régime des non-salariés agricoles publiés par la Caisse centrale de la MSA sur https://statistiques.msa.fr/ (synthèse en PDF et classeur de données). Téléchargés le 13 décembre 2026.

| Bilan | Page de publication | Classeur : SHA-256 | Synthèse PDF : SHA-256 | Extrait : SHA-256 |
|---|---|---|---|---|
| 2022 (octobre 2023) | https://statistiques.msa.fr/publication/le-bilan-demographique-et-financier-du-regime-des-non-salaries-agricoles-en-2022-synthese/ | `Bilan-NSA-2022-1.xlsx` : `e1858db8b725e076ab65348c3b30352804ea2d622f47a50d4305e0e0e1f843e5` | `Bilan-financier-NSA-2022-1.pdf` : `1b45e59d9a23b6e7bdcf3b339997f25c7017de36e7217e47203fce4cd956287f` | `bilan-nsa-2022-nsa1-tableau4.csv` : `d501e4eda40c87d04f92b3258af6d4388e9449a61d22afa2f00106e69f566f16` |
| 2024 (septembre 2025) | https://statistiques.msa.fr/publication/bilan-demographique-et-financier-en-2024-regime-des-non-salaries-agricoles-2/ | `Bilan-financement-NSA-2024-1.xlsx` : `d96d662adcc5c65320a8d2adc7246175ed1035ab06f98e35b90cf32c5bfa9147` | `Bilan-demographique-et-financier-NSA-2024.pdf` : `53c111b57796f83c44e79d462d782d7841dca2f4867e53d7acf0333e350d3037` | `bilan-nsa-2024-nsa1-tableau4.csv` : `f0e276421e9bba382cf96e65583f51f97bbec2c7923ecf24c02f1d331af2a78f` |
| 2025 (juillet 2026) | https://statistiques.msa.fr/publication/bilan-demographique-et-financier-en-2025-regime-des-non-salaries-agricoles/ | `Bilan-NSA-2025.xlsx` : `e345a5d85e773207818b8764b8cb802722ef77ebe0fbf0070ee0d77e9386732a` | `Bilan-demographique-et-financier-NSA-2025.pdf` : `b09ec631dcd8a592f68e360e2f2ea054c65db9412310a61f42cb7c2322f46022` | `bilan-nsa-2025-nsa1-tableau4.csv` : `aa4014ee746c145e43855e7e73ce45673fc812c7fdf09e754bada0d84c78aa2a` |

Chaque extrait reprend les dix premières lignes de la feuille « NSA1 » du classeur (tableau 4 « Charges » : prestations légales par branche, en millions d'euros, deux années), valeurs telles quelles, cellules vides retirées en fin de ligne.

## Ce qui est lu

- **Indemnités journalières maladie des exploitants (IJ Amexa)**, ligne « IJ AMEXA » du tableau 4 : 2021 et 2022 (bilan 2022), 2023 et 2024 (bilan 2024), 2025 (bilan 2025). Repris dans `outils/importer-organismes.mjs` (`IJ_HORS_INTEGRATION`) et dans `data/organismes.json` (mesure `ij_hors_integration` du régime des exploitants agricoles) ; `tests/organismes-calcul.test.mjs` vérifie que les valeurs du site sont celles des extraits.
- Ces indemnités sont retirées des prestations spécifiques du régime dans la clé de financement du bloc « Exploitants agricoles » : elles sont hors CSBM et hors de l'intégration financière de la branche maladie au régime général (Commission des comptes de la sécurité sociale, rapport d'octobre 2026, fiche 4.1, p. 158 du PDF, extrait `sources/ccss/ccss-2026-10-p158-amexa-extrait.txt`).

## Ce qui n'est pas publié

Les bilans donnent les prestations légales de la branche maladie-maternité-invalidité dans leur ensemble (droit commun et prestations spécifiques confondus) et les IJ Amexa à part. Ils ne séparent pas les prestations spécifiques (hors protection universelle maladie) des prestations de droit commun, ni la gestion des prestations spécifiques : le reste des prestations spécifiques des exploitants garde la structure commune supposée pour tous les régimes.

## Conditions de réutilisation

Mentions légales de statistiques.msa.fr (https://statistiques.msa.fr/mentions-legales/, lues le 13 décembre 2026), rubrique « Droits d'auteur » : « Toute reproduction ou distribution non autorisée des informations de ce site est interdite. » Comme pour les autres sources aux mentions restrictives (`LICENCES.md`), les extraits conservés ici servent la traçabilité ; les montants repris sont cités avec leur source, ne sont pas couverts par les licences du site, et leur réutilisation relève des conditions de la MSA.
