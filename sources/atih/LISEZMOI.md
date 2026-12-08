# Notes d'analyse des comptes financiers de l'ATIH — extraits

Extraits des notes d'analyse « Situation financière des établissements de santé publics et privés à but non lucratif » de l'ATIH (Agence technique de l'information sur l'hospitalisation), établies à partir des comptes financiers collectés sur la plateforme ANCRE. Chaque fichier contient, par page du PDF, le texte (`pdftotext -layout`) de la page citée par `data/organismes.json`, sans modification. Les documents ont été téléchargés le 6 décembre 2026.

| Exercice | Adresse | PDF complet : SHA-256 | Page extraite (PDF) | Extrait |
|---|---|---|---|---|
| 2020 | https://www.atih.sante.fr/sites/default/files/content/documents/analyse_cf_2020.pdf | `93f355b853504ceb8d397120a3fcf7c5b1b07973d0682e1fa37cbccb5fd0de33` | 17 | `atih-cf-2020-extrait.txt`, SHA-256 `3c89bb68acec5b3539eee9dfc81cedee032ba288a52b1dae6940f7ff4b4845f8` |
| 2021 | https://www.atih.sante.fr/sites/default/files/content/documents/analyse_cf_2021.pdf | `435ebb1287390411b27af04f94e12eafd46d23ca97e61511f65153d2fb86b678` | 21 | `atih-cf-2021-extrait.txt`, SHA-256 `3aa39f4dec9ae9e2e3abf330e882cb99842f631dea5d91b44c061f64e6195883` |
| 2022 | https://www.atih.sante.fr/sites/default/files/content/documents/analyse_cf_2022.pdf | `3babb4f352ddd21188e5a9bbfae09cf1a0ea25112c50588b7f53ce362d24ac41` | 27 et 28 | `atih-cf-2022-extrait.txt`, SHA-256 `051c10cf51eaf5b54b1e54242693c7d9dee690a2bd0cb5f2b33d9949ff18d8aa` |
| 2023 | https://www.atih.sante.fr/sites/default/files/content/documents/analyse_de_la_situation_financiere_2023.pdf (page « Comptes financiers 2023 » : https://www.atih.sante.fr/rapports-etudes/comptes-financiers-2023 ; même fichier, même empreinte, à l'adresse https://www.atih.sante.fr/sites/default/files/public/content/5139/analyse_de_la_situation_financiere_2023.pdf), téléchargé le 7 décembre 2026 | `7a824314a8356edc4c43008d0226ed64b93a1403291d6e0c5fea0c8f3921fa5c` | 1, 9 et 17 | `atih-cf-2023-extrait.txt`, SHA-256 `7fb35829cb0be76e9a1ef8bc0cc4c30879eba4089bab8cc63474f5b4c15af753` |

Les notes 2021 et 2022 ont été téléchargées de nouveau le 8 décembre 2026 (contrôle des poids des offreurs hospitaliers, `docs/controles/2026-12-08.md`) : mêmes empreintes, pages 21 (2021) et 27 (2022) identiques aux extraits.

## Ce qui est lu

Le tableau « Champ complet » de l'annexe 1 (méthodologie) donne, par catégorie d'établissement (CHU, centres hospitaliers par tranche de produits, établissements privés à but non lucratif hors et dans les centres de lutte contre le cancer), les **produits versés par l'assurance maladie** (titre 1 des comptes financiers, « y compris forfaits et dotations », en M€) des établissements répondants, et la part de ces produits dans le total de la catégorie (couverture). Les centres hospitaliers sont classés par tranche de produits (moins de 20 M€, 20 à 70 M€, 70 à 150 M€, plus de 150 M€) ; la note ne détaille pas l'AP-HP, vraisemblablement comprise dans les CHU (à confirmer). Les cliniques privées à but lucratif ne relèvent pas de cette enquête.

La note de 2019 (champ et catégories différents) n’a pas été retenue.

## Exercice 2023 : nouveau format

La note sur l’exercice 2023, « Situation financière des établissements de santé en 2023 », publiée le 15 janvier 2026 (17 pages), ne contient plus le tableau « Champ complet » : elle ne donne ni les produits d’assurance maladie par catégorie d’établissement, ni leur partage entre secteur public et secteur privé non lucratif. Seul est lu le total des produits versés par l’assurance maladie (titre 1), 86,0 milliards d’euros (partie 7, p. 9 du PDF), sur un périmètre de 1 209 établissements (encadré « Sources et méthodologie », p. 17 du PDF ; 1 221 établissements en 2022). La hausse de 6,1 % qu’elle publie porte sur un champ constant de 1 029 établissements : elle ne se compare pas au rapport des deux totaux.

Conséquence : les parts des CHU, des centres hospitaliers, des CLCC et des autres ESPIC restent celles de 2022, appliquées à toutes les années. La note sur l’exercice 2024 n’était pas en ligne le 7 décembre 2026 (page « comptes-financiers-2024 » introuvable, adresses usuelles en erreur 404).

Autre source cherchée pour la part des CLCC, sans résultat : Unicancer, fédération des CLCC, ne publie aucun montant financier agrégé de ses centres. Consultés le 7 décembre 2026 : rapport d’activité 2025 (https://www.unicancer.fr/wp-content/uploads/2026/10/rapport-dactivite-2025.pdf, 80 pages : « Le Réseau en chiffres » donne établissements, patients, consultations et professionnels ; seul montant agrégé, le volume d’achats mutualisés de sa centrale, « 1,6 milliard d’euros »), rapports d’activité 2023 et 2024 (https://unicancer.fr/rapport-activite/2023/ et /2024/, sites interactifs, contenu lu dans leur code), liste des rapports d’activité (https://www.unicancer.fr/fr/espace-presse/publications/rapports-d-activite/ : rapports « corporate » jusqu’en 2020, puis brochures). Une recherche web n’a pas trouvé de fiche de la DREES sur la situation financière des ESPIC postérieure à l’édition 2021 (données 2019) ; les éditions 2025 et 2026 de l’ouvrage *Les établissements de santé* ont des fiches sur les hôpitaux publics et les cliniques privées à but lucratif (non vérifié page à page). Aucun document n’est conservé : rien n’en est repris.

## Conditions de réutilisation

Mentions légales du site de l’ATIH (https://www.atih.sante.fr/mentions-legales, consultées le 7 décembre 2026), rubrique « Droits de propriété intellectuelle et droits d’auteur » : « Les documents, fichiers et programmes, à l'exception de ceux indiqués comme payants, peuvent être téléchargés gratuitement sous réserve de : - mentionner leur origine en cas d'utilisation - ne pas les modifier - ne pas en faire un usage commercial - ne pas tenir l'ATIH pour responsable de préjudices directs ou indirects résultant du téléchargement. »

Le prototype cite l’origine de chaque valeur, conserve des extraits textuels sans modification et n’a pas d’usage commercial. Ces mentions sont plus restrictives que le principe de libre réutilisation des informations publiques (code des relations entre le public et l’administration, articles L321-1 et suivants) : l’articulation entre les deux est à faire valider par un juriste.
