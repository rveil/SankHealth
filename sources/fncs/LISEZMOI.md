# Fédération nationale des centres de santé (FNCS) — documents de la Cnam publiés

Présentations de la Cnam (direction déléguée à la gestion et à l'organisation des soins) à la commission paritaire nationale des centres de santé, publiées sur le site de la FNCS. Extraits relevés pour `docs/recherche/exercice-coordonne.md` ; aucun outil ni test ne les lit. Texte des pages par `pdftotext -layout`, sans modification, précédé du repère `===== Page N du PDF =====`. Documents téléchargés le 7 décembre 2026 par requête HTTPS directe.

| Document | Adresse | PDF : SHA-256 | Pages extraites (PDF) | Extrait : SHA-256 |
|---|---|---|---|---|
| Cnam, « Commission paritaire nationale des centres de santé », 22 septembre 2020 (bilan de l'accord national, rémunération forfaitaire spécifique au titre de 2019 par type de centre) | https://www.fncs.org/sites/default/files/CNAM_bilan_accord_national_CPN_CDS_22092020-def.pdf | `55d9e896cb153c8958cc9bd53888a9d016b64835ab6917610e1aabe5258453d9` | 1, 12, 14, 15, 16 | `cpn-cds-2020-09-bilan-extrait.txt` : `93e10fa49dc415005b210c8c02132ca0f1b13f6ed5d58ee0654c81ede583cbcf` |
| Cnam, « Centres de santé : ouverture des négociations de l'avenant 4 à l'accord national », 3 février 2021 (bilan des paiements au titre de 2019) | https://www.fncs.org/sites/default/files/pdf/seance_1_CPN_CDS_03_02_2021_presentation_CNAMTS.pdf | `80ba17d355371042de17265c320c6cca4a4c700c8dd4d6e03aa3dc4ddb174df5` | 1, 14, 16 | `cpn-cds-2021-02-avenant4-extrait.txt` : `bf7320bedeb0951635b2f1c0313006a52d5a9e695df4973d693ae46f334fe2c6` |

Les deux présentations donnent des totaux voisins mais non identiques pour 2019 (51,2 M€ pour 1 555 centres en septembre 2020 ; 51,6 M€ pour 1 573 centres en février 2021), calculés à deux dates différentes. Aucune présentation postérieure (bilans 2021 à 2025) n'a été trouvée sur le site de la FNCS.

## `observatoire-cds-2022-2025-extrait.txt` (version 0.78.0)

Chiffres nationaux de l'observatoire des centres de santé (ministère de la santé, plateforme e-CDS de l'ATIH), publiés par la FNCS : onglet « Implantation », lignes 1 à 12 (cellules non vides séparées par « | »), de quatre tableurs téléchargés le 20 décembre 2026 depuis les pages https://www.fncs.org/2023-les-chiffres-nationaux-de-l-observatoire-des-cds (et de même pour 2024, 2025, 2026), qui portent sur les exercices 2022 à 2025 :

| Tableur | Exercice | SHA-256 |
|---|---|---|
| `fncs_ecds_tdb_2023_NAT.xlsx` | 2022 | `99c3e61fdc15d81cb96dcfdb4ec5a117a30e6f1cdfcef7e4956c03cfe2ae1f9a` |
| `fncs_Chiffres_observatoire_NAT_2024.xlsx` | 2023 | `2c9e0ed16cda680234a6eb1deb111f1a4a05b6ee659d733f268bdf4360f953da` |
| `fncs_Chiffres_ATIH_nationaux_2025.xlsx` | 2024 | `49417e435b56623d30592651862e808a8864c8ddff7f8eca37216098a072d124` |
| `fncs_Chiffres_ATIH_nationaux_2026.xlsx` | 2025 | `1f0b08165da2cef0991d3add3c0e0831eeb98610794d04bd92791e6275351378` |

Empreinte de l'extrait : `2a06ac832b9689e98b211ffd5705d0b787ac0be88354152f3e3176d9250e0129`. Champ : centres ayant validé leur dossier sur la plateforme au titre de l'exercice, adhérents ou non à l'accord national.

**Conditions de réutilisation, à soumettre à un avis juridique.** Les conditions générales d'utilisation du site de la FNCS (https://www.fncs.org/legal, article 5), recopiées mot pour mot, sont restrictives : « Les marques, logos, signes et tout autre contenu du site font l'objet d'une protection par le Code de la propriété intellectuelle et plus particulièrement par le droit d'auteur. L'Utilisateur sollicite l'autorisation préalable du site pour toute reproduction, publication, copie des différents contenus. L'Utilisateur s'engage à une utilisation des contenus du site dans un cadre strictement privé. Une utilisation des contenus à des fins commerciales est strictement interdite. » Pied de page : « © 1954 - 2026 - Fédération Nationale des Centres de Santé ». Les chiffres repris sont des statistiques publiques du ministère de la santé, que la FNCS relaie ; seuls des chiffres en sont repris, avec citation de la source. Source de repli, sans restriction : Assurance Maladie, rapport « Charges et produits » pour 2025 (centres adhérents à l'accord national en 2023, `sources/assurance-maladie-rapports/`).
