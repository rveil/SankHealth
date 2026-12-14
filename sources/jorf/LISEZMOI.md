# Journal officiel — arrêtés d'approbation des conventions et avenants

Textes des arrêtés qui approuvent les conventions et avenants des professions de santé libérales et des transporteurs sanitaires, d'où viennent les repères de revalorisation tarifaire (`data/revalorisations.json`, écrit par `outils/importer-revalorisations.mjs`, versions 0.67.0 et 0.67.1).

Légifrance et le site de l'Assurance Maladie refusent les accès automatiques. Les textes sont lus dans le stock ouvert du Journal officiel diffusé par la DILA (https://echanges.dila.gouv.fr/OPENDATA/JORF/, archive `Freemium_jorf_global_20261108-140000.tar.gz`, 1 754 209 938 octets, SHA-256 `6e09df4105f15b62ff363c74c39637e1c9007a801aa8cca2f4bbeddb27edeb1a`, téléchargée le 14 décembre 2026). Pour chaque arrêté, l'extrait assemble, dans l'ordre, le titre, les visas, les articles (balises XML retirées, cellules de tableau séparées par « | ») et les signataires, sans autre modification.

| Extrait | Titre | Source du registre | SHA-256 |
|---|---|---|---|
| `JORFTEXT000037324513.txt` | Arrêté du 16 août 2018 complétant l'annexe de l'arrêté du 1er août 2018 portant approbation de l'avenant n° 6 à la convention nationale organisant les rapports entre les médecins libéraux et l'assurance maladie signée le 25 août 2016 | `jo_medecins_avenant6_annexe` | `0044e4a2b30c31405993f001e8a631b5d89a16c2e40e6b4d6b5a232b6b6c8e68` |
| `JORFTEXT000038711955.txt` | Arrêté du 27 juin 2019 portant approbation de l'avenant n° 6 à la convention nationale des masseurs-kinésithérapeutes, signée le 3 avril 2007 | `jo_kines_avenant6` | `bd82e047a08a1943fb81a629b8ec7579be4aa2acda39660238b687cf0b7d2eb8` |
| `JORFTEXT000043221335.txt` | Arrêté du 26 février 2021 portant approbation de l'avenant n° 10 à la convention nationale des transporteurs sanitaires privés | `jo_transports_avenant10` | `e99e2545ee27ac6bcf5810b958e268468460dbd625a3692cec3297625e2dab6e` |
| `JORFTEXT000044097701.txt` | Arrêté du 22 septembre 2021 portant approbation de l'avenant n° 9 à la convention nationale organisant les rapports entre les médecins libéraux et l'assurance maladie signée le 25 août 2016 | `jo_medecins_avenant9` | `4a4043bb0636921d6f5f39673c3a497ca216e5a25676b59f9248704dcd25e43a` |
| `JORFTEXT000047524277.txt` | Arrêté du 3 mai 2023 portant approbation de l'avenant n° 11 à la convention nationale organisant les rapports entre les transporteurs sanitaires privés et l'assurance maladie signée le 26 décembre 2002 | `jo_transports_avenant11` | `b3c583bd60e6e6115c11d2c3af9cff4965ee3c90aa3ddcdadb09a7419d0fbbc4` |
| `JORFTEXT000047858563.txt` | Arrêté du 12 juillet 2023 portant approbation de l'avenant n° 16 à la convention nationale organisant les rapports entre les orthoptistes libéraux et l'assurance maladie signée le 19 avril 1999 | `jo_orthoptistes_avenant16` | `395a1b585e5794c74f0293a0317c58d65cb109f0f4e9421c720211d9a80b6b63` |
| `JORFTEXT000047901936.txt` | Arrêté du 25 juillet 2023 portant approbation de l'avenant n° 10 à la convention nationale organisant les rapports entre les infirmiers libéraux et l'assurance maladie signée le 22 juin 2007 | `jo_infirmiers_avenant10` | `3d20f614f9e2fe85a339f5683139d5643723dad9daa29881546eb3a2d9e1b25b` |
| `JORFTEXT000047996109.txt` | Arrêté du 23 août 2023 portant approbation de l'avenant n° 7 à la convention nationale organisant les rapports entre les sages-femmes libérales et l'assurance maladie signée le 11 octobre 2007 | `jo_sages_femmes_avenant7` | `ac3e7e2d5c9855577418afcc6e2edb0b4cae96cd5669fa1fbfff8627b7af775e` |
| `JORFTEXT000049892219.txt` | Arrêté du 5 juillet 2024 portant approbation de l'avenant n° 1 à la convention nationale du 9 mars 2022 organisant les rapports entres les pharmaciens titulaires d'officine et l'assurance maladie | `jo_pharmaciens_avenant1` | `ffde5ef23609eed6b266e687b6267f41a10ffd48f245a6bcea78d572ad5b4469` |
| `JORFTEXT000054037411.txt` | Arrêté du 5 mai 2026 portant approbation de l'avenant n° 11 à la convention nationale organisant les rapports entre les infirmiers libéraux et l'assurance maladie signée le 22 juin 2007 | `jo_infirmiers_avenant11` | `d6c5bb7311d01e11fbdf290bfb2ce4a64bda286ad6820c3910ce192f8de75b6d` |

## Ce qui n'est pas lisible

Les annexes du règlement arbitral des médecins (arrêté du 28 avril 2023), de la convention médicale du 4 juin 2024 (arrêté du 20 juin 2024) et de la convention des chirurgiens-dentistes du 21 juillet 2023 (arrêté du 23 août 2023) ne sont publiées qu'en image au Journal officiel (« Vous pouvez consulter l'intégralité du texte avec ses images… ») : elles ne figurent pas dans le stock ouvert. La consultation des généralistes est reprise du rapport de la Commission des comptes de la sécurité sociale d'octobre 2024 (p. 74, `sources/ccss/`) ; les autres tarifs de ces textes ne sont pas retenus.

## Conditions de réutilisation

Les textes publiés au Journal officiel sont des documents administratifs librement réutilisables ; les données de la DILA sont diffusées sous Licence Ouverte (Etalab 2.0).
