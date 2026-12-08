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

## Recherche sur l'exercice coordonné (décembre 2026)

Extraits relevés pour `docs/recherche/exercice-coordonne.md` : ligne « dont rémunérations forfaitaires » des soins de ville (régime général) et commentaires sur les CPTS. Aucun outil ni test ne les lit. Documents téléchargés le 7 décembre 2026.

| Rapport | Adresse | PDF : SHA-256 | Pages extraites (PDF) | Extrait : SHA-256 |
|---|---|---|---|---|
| Juillet 2022 | https://www.securite-sociale.fr/files/live/sites/SSFR/files/medias/CCSS/2022/CCSS-Rapport-juillet-2022.pdf | `5dc63bd7a1d3d62ef9238d7529089b73444d219191059003e492db7f9e148722` | 1, 84 | `ccss-2022-07-remunerations-forfaitaires-extrait.txt` : `c6c931a95a46d9066f5caffcaeac16bba8e4f5ef419abd1fef606bc51026214d` |
| Mai 2023 | https://www.securite-sociale.fr/files/live/sites/SSFR/files/medias/DSS/2023/CCSS-Mai2023.pdf | `955c073b72de577862aae6068f8dfd2dc6a9e6012d345bf3bf0ca3d72fef47e1` | 1, 79, 80 | `ccss-2023-05-remunerations-forfaitaires-extrait.txt` : `9864a054933db6395c0a6dc70b2f7b903c867ac7d326cf48b36fda8b2c22c582` |
| Mai 2024 | https://www.securite-sociale.fr/files/live/sites/SSFR/files/medias/CCSS/2024/CCSS-mai%202024.pdf | `9673702efe0159b1575271d3ab0a05e3d06620a312552b38407517da776fa79b` | 1, 85, 87 | `ccss-2024-05-remunerations-forfaitaires-extrait.txt` : `c2e5c99c02ea8af02be7c252fee0fd7cf1c960f54bed749ce368ac44e3ead74a` |
| Juin 2025 | https://www.securite-sociale.fr/files/live/sites/SSFR/files/medias/CCSS/2025/Rapport%20CCSS%20juin_BAT_%20avec%20couverture.pdf | `8e0505aa85be5e59e6f898b1753c241b56b0d7cc782371f3e99550108bbdeb3a` | 1, 85, 87 | `ccss-2025-06-remunerations-forfaitaires-extrait.txt` : `56ffe7793101c7150ba00cc3e6aa1bf0d5bcf3f3e91828736bfbb2cc8ba5f1c8` |
| Mai 2026 | https://www.securite-sociale.fr/files/live/sites/SSFR/files/medias/CCSS/2026/CCSS%20mai%202026_assembl%c3%a9_V2.pdf | `b7f578c5f0573753204cc05c61ea98fe10b7b9a57ea73f4a2880685bdd61a0ba` | 1, 83, 94, 96 | `ccss-2026-05-remunerations-forfaitaires-extrait.txt` : `39b8d105ef16ca97c947f212b657cc3a5d569e1ca0442d30179980172fe44a0a` |
| Octobre 2026 (même PDF que ci-dessus) | https://www.securite-sociale.fr/files/live/sites/SSFR/files/medias/CCSS/2026/CCSS-octobre-2026_assemble_VDEF.pdf | `96a554026dbffb08d380098b9e712f4519b2db50eb18e9672f1e0cd9385b5c9c` | 1, 91 | `ccss-2026-10-remunerations-forfaitaires-extrait.txt` : `c8a933fd6160b9c94c3f7117c9321590269342a5eed52e16f14e801c90189c55` |
