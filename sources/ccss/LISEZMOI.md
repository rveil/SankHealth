# Rapports de la Commission des comptes de la sécurité sociale — extraits

Extraits de pages des rapports de la Commission des comptes de la sécurité sociale (CCSS, direction de la sécurité sociale), publiés sur securite-sociale.fr. Chaque fichier `*-extraits.txt` contient, page du PDF par page du PDF, le texte (`pdftotext -layout`) des pages citées par `data/organismes.json`, sans modification. La couche texte de certains PDF espace les caractères de lignes en gras (« 235 41 6 » pour 235 416) : les valeurs retenues sont celles qui s'affichent à l'écran dans le PDF.

Les numéros de page sont ceux du PDF (premier feuillet = page 1), pas ceux imprimés en pied de page. Les documents ont été téléchargés le 6 décembre 2026.

| Rapport | Adresse | PDF complet : SHA-256 | Pages extraites (PDF) | Extrait |
|---|---|---|---|---|
| Septembre 2023 | https://www.securite-sociale.fr/files/live/sites/SSFR/files/medias/CCSS/2023/CCSS-Sept2023.pdf | `55d7c5c9f57bf3c0f7148e27bfc1e67ecf9dd2d60f670879c269f3b4fed80bdc` | 27, 181, 218, 219 | `ccss-2023-09-extraits.txt`, SHA-256 `55f179e62d6b581fc229adcdb2d0403c0f5f4e86449e317af971bdb3b07de37f` |
| Octobre 2024 | https://www.securite-sociale.fr/files/live/sites/SSFR/files/medias/CCSS/2024/CCSS-octobre%202024.pdf | `114c0bb541580c636967e964c28ef8f96775c5806ee612036170babf089179dc` | 18, 166, 203, 204 | `ccss-2024-10-extraits.txt`, SHA-256 `13e827d03d1fd6624111f34409c3b0376d8d71e0cc5491c08afce65205d37be8` |
| Octobre 2025 | https://www.securite-sociale.fr/files/live/sites/SSFR/files/medias/CCSS/2025/CCSS_octobre%202025_VDEF.pdf | `f37fdbbfbe26321b4a68609d882535746512ed37af9281a096f0c3cbb019d01a` | 23, 37, 160, 197, 198 | `ccss-2025-10-extraits.txt`, SHA-256 `8d9fb1e03a92eddc8d24180b5ab3a6aabbc7430fdfcff8940a2e5d0580dfc356` |
| Octobre 2026 | https://www.securite-sociale.fr/files/live/sites/SSFR/files/medias/CCSS/2026/CCSS-octobre-2026_assemble_VDEF.pdf | `96a554026dbffb08d380098b9e712f4519b2db50eb18e9672f1e0cd9385b5c9c` | 27, 42, 155, 173, 210, 211, 226, 227 | `ccss-2026-10-extraits.txt`, SHA-256 `02627afa354fb6a59ef50e022ec29c6bc55187b7bab52a780f1082ce095e439c` |

## Ce qui est lu, et où

Une seule édition par année, celle qui porte à la fois la branche maladie, le compte de la CNAM, les charges des autres régimes et l'invalidité spécifique de cette année : 2021 → septembre 2023 ; 2022 → octobre 2024 ; 2023 → octobre 2025 ; 2024 et 2025 → octobre 2026. Les valeurs d'une même année viennent donc d'un jeu de tableaux cohérent ; elles peuvent différer de celles d'éditions plus récentes ou plus anciennes (révisions).

- **Branche maladie, tous régimes de base** (charges nettes et leur décomposition) : tableau « Charges et produits de la branche maladie tous régimes » (septembre 2023, tableau 14, p. 27 ; octobre 2024, tableau 9, p. 18) ou « Dépenses, recettes et solde / Charges, produits et solde de la branche maladie » (octobre 2025, tableau 10, p. 23 ; octobre 2026, tableau 10, p. 27).
- **Compte de la CNAM-Maladie** sur le champ élargi de la protection universelle maladie (PUMa), fiche 4.3, tableau 2 : charges nettes, prestations sociales nettes, charges de gestion courante, taxe de solidarité additionnelle (p. 181, 166, 160, 173).
- **Autres régimes maladie**, fiche 4.16 : tableau 2 (charges « PUMa », « spécifique » et total par régime ; p. 219, 204, 198, 211) et tableau 1 (transferts d'équilibrage du régime général) ; encadré 1 (invalidité spécifique des régimes spéciaux ; p. 218, 203, 197, 210).
- **Branche autonomie** : « Synthèse », tableau 16 (octobre 2025, p. 37 ; octobre 2026, p. 42). Octobre 2025 p. 37 et octobre 2026 p. 42 sont extraites.
- **Champ de la PUMa** : octobre 2026, fiche 4.1 (p. 155) et fiche 5.3, encadré 1 (p. 226 et 227) : le compte de la CNAM retrace les prestations de droit commun des autres régimes maladie ; les mécanismes d'équilibrage ne concernent plus que les prestations spécifiques.

Le test `tests/organismes.test.mjs` vérifie que chaque valeur transcrite par `outils/importer-organismes.mjs` figure dans la ligne correspondante de l'extrait.
