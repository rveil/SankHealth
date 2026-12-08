# Concentration du marché de la complémentaire santé (DREES) — extraits

Ces extraits documentent la concentration du marché de la complémentaire santé et le champ des données DREES sur les organismes complémentaires (OC). Ils ne donnent **aucun montant par organisme nommé** : la DREES publie des parts de marché par rang (10, 20, 50 et 100 premiers organismes) et par type d’organisme, sans nommer les organismes.

## 1. Classeurs des rapports annuels (data.drees)

Pièces jointes du jeu « Organismes complémentaires santé - Rapports annuels » (`organismes_complementaires_rapport_annuel`) :

- adresse : https://data.drees.solidarites-sante.gouv.fr/explore/dataset/organismes_complementaires_rapport_annuel/information/ ; fichiers téléchargés par `https://data.drees.solidarites-sante.gouv.fr/api/explore/v2.1/catalog/datasets/organismes_complementaires_rapport_annuel/attachments/rapport_oc_<année>_xlsx` ;
- date de consultation : 8 décembre 2026 ;
- empreintes SHA-256 des classeurs complets :
  - `Rapport OC 2022.xlsx` (données 2021) : `0dc479c42badf65f61feaba4b675aba681f50efe34d03446bda1f055109c875b` ;
  - `Rapport OC 2023.xlsx` (données 2022) : `ae18b79e6dc8066ecd3e587969e9231b8cb8525cca6a026bd1b777b1728334af` ;
  - `Rapport OC 2024.xlsx` (données 2023) : `69bc230f8352f14d93e508899faf6b0d3690c30f8032104f092b92f2f733f78c` ;
  - `Rapport OC 2025.xlsx` (données 2024) : `58afd14975826414f31e73c769bf4ea6f231f7aa75837b51d12fd68c9bc414cc` ;
- extrait : `rapport_oc_2022-2025_concentration.txt`, contenu des feuilles citées, valeurs non modifiées, cellules séparées par « ; » : feuille « 1.3 » de l’édition 2022 et feuilles « 1.6 » des éditions 2023 et 2024 (tableau « Parts de marché des plus grands acteurs de la complémentaire santé ») ; feuilles « 1.6 », « 1.7 », « 1.8 », « 1.9 » et « 2.3 » de l’édition 2025. Empreinte SHA-256 de l’extrait : `09e2c5a81388dcbfd48d1a5938575640b267abf3e7234e5563c0994199e50ce6` ;
- réutilisation : data.drees diffuse ses jeux sous licence ouverte Etalab 2.0 (mention de la source : DREES).

## 2. Rapport 2025 de la DREES (PDF)

« Rapport 2025 sur la situation financière des organismes complémentaires assurant une couverture santé », DREES, décembre 2025, exemplaire publié sur vie-publique.fr :

- adresse : https://www.vie-publique.fr/files/rapport/pdf/301675.pdf ;
- date de consultation : 8 décembre 2026 ;
- empreinte SHA-256 du PDF complet : `c8716c84ba03fba9fb41415b4314ae2490c99944372c84b139903e936a2f5654` ;
- extrait : `rapport_oc_2025_pages.txt`, texte des pages 19, 21, 30, 79, 84, 89 et 90 du PDF (pdftotext -layout), sans modification. Empreinte SHA-256 de l’extrait : `856554e9dccebab54c8835f3a6090ad5195a4158196c35afb6776f21ccb1e8cc` ;
- contenu des pages : tableau 1.6 (p. 19) ; groupes et part des 5 plus grands groupes (p. 21) ; transfert de portefeuille de La Mutuelle Générale vers LMG Assurances en 2024 (p. 30) ; exclusion des mutuelles substituées (p. 79) ; définition des « affaires directes » (p. 84) ; glossaire : réassurance, substitution, union de mutuelles (p. 89 et 90) ;
- l’exemplaire du site de la DREES (www.drees.solidarites-sante.gouv.fr, refusé par le proxy ; drees.solidarites-sante.gouv.fr renvoie une page anti-robot au lieu du PDF) n’a pas été consulté.

## Principaux chiffres

Parts de marché des plus grands organismes, en % des cotisations santé (champ : organismes assujettis à la TSA et contrôlés par l’ACPR, hors mutuelles substituées à partir de l’édition 2023) :

| Année | 10 premiers | 20 premiers | 50 premiers | 100 premiers | Composition des 10 premiers (M / EA / IP) | Nombre d’organismes du champ |
|---|---|---|---|---|---|---|
| 2021 | 40,8 | 57,8 | 78,3 | 90,9 | 4 / 3 / 3 | non indiqué |
| 2022 | 41,3 | 58,5 | 78,0 | 90,4 | 3 / 4 / 3 | 340 |
| 2023 | 41,6 | 58,9 | 79,4 | 91,7 | 3 / 4 / 3 | 336 |
| 2024 | 40,8 | 57,8 | 79,4 | 91,9 | 3 / 4 / 3 | 327 |

En 2024, les 5 plus grands groupes ont collecté 47 % des cotisations santé (rapport 2025, p. 21). Aucune édition ne nomme les organismes.
