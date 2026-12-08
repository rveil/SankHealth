# Recherche : approfondir la colonne des financeurs

Note de recherche, 8 décembre 2026, branche `claude/recherche-financeurs`. Aucune modification de `src/` ni de `data/`. Elle complète les niveaux déjà alimentés par `data/organismes.json` (régimes de la fiche 4.16 de la CCSS, familles de complémentaires, AME) et cherche ce qui manque pour l'arborescence décidée.

Conventions. Montants en millions d'euros (M€) ou milliards (Md€) ; pages = numéros de page du PDF. Statut : **officiel** (lu tel quel), **calculé** (dérivé de valeurs officielles, formule donnée), **estimé** (repose sur une hypothèse). Les extraits cités sont dans `sources/` (chaque dossier a un `LISEZMOI.md` : adresse, date de consultation, empreintes SHA-256, pages).

Dénominateurs utilisés partout (CSBM, comptes de la santé, édition 2026, `sources/drees/cns_financement-2021-2025.csv`, officiel, Md€) :

| Financeur | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---|---|---|---|
| f110 Sécurité sociale | 173,465 | 181,212 | 190,704 | 196,554 | 201,638 |
| f120 Administrations publiques centrales et locales | 1,891 | 1,488 | 1,592 | 1,547 | 1,659 |
| f210 Mutuelles | 13,290 | 13,388 | 13,784 | 13,767 | 14,186 |
| f220 Institutions de prévoyance | 5,303 | 5,596 | 6,006 | 6,148 | 6,491 |
| f230 Entreprises d'assurance | 9,472 | 9,825 | 10,635 | 12,383 | 12,787 |

## 1. Organismes complémentaires : les plus gros organismes par famille

**Aucun classement nominatif n'est publié.** La DREES et l'ACPR (études « Les assureurs santé-prévoyance en France », éditions 2023 et 2024, `sources/oc-organismes/acpr_sante_prevoyance_2023-2024.txt`) donnent la concentration du marché et des agrégats par code, sans nommer d'organisme. Les sites des fédérations (Mutualité, CTIP, France Assureurs) n'ont pas été consultés. Le classement ci-dessous vient donc de la **comparaison des rapports SFCR lus** : il n'est établi que parmi les organismes lus, et plusieurs gros candidats manquent (voir « Rang »).

**Concentration publiée par la DREES** (rapports sur la situation financière des organismes complémentaires, éditions 2022 à 2025, classeurs de data.drees et rapport 2025 p. 19 et 21 ; `sources/drees-oc-acteurs/` ; officiel). Champ : organismes assujettis à la taxe de solidarité additionnelle et contrôlés par l'ACPR, hors mutuelles substituées à partir de l'édition 2023 ; part des cotisations santé.

| Année | 10 premiers | 20 premiers | 50 premiers | 100 premiers | Mutuelles / EA / IP parmi les 10 premiers | Organismes du champ |
|---|---|---|---|---|---|---|
| 2021 | 40,8 % | 57,8 % | 78,3 % | 90,9 % | 4 / 3 / 3 | n. d. |
| 2022 | 41,3 % | 58,5 % | 78,0 % | 90,4 % | 3 / 4 / 3 | 340 |
| 2023 | 41,6 % | 58,9 % | 79,4 % | 91,7 % | 3 / 4 / 3 | 336 |
| 2024 | 40,8 % | 57,8 % | 79,4 % | 91,9 % | 3 / 4 / 3 | 327 |

En 2024, les cinq premiers groupes collectent 47 % des cotisations santé (rapport 2025, p. 21). Contrôle des familles : primes santé 2024 selon l'ACPR (normes françaises, étude 2024, p. 11) 18,95 Md€ (code des assurances), 20,41 (code de la mutualité), 7,83 (code de la sécurité sociale), contre 18,33 / 20,35 / 7,80 Md€ de cotisations dans les comptes détaillés de la DREES : les deux sources sont cohérentes. L'ACPR ne publie pas d'agrégat « frais médicaux » en champ Solvabilité II.

**Montant retenu par organisme** : état S.05.01 des SFCR, colonne C0010 « assurance des frais médicaux », ligne R0310 « charge des sinistres, brut, assurance directe » (hors acceptations, hors frais de gestion des sinistres), entité juridique (comptes solo), toutes zones (l'état S.05.02 par pays n'est pas publié pour la plupart des entités ; l'activité est essentiellement française). Montants en M€, convertis depuis l'unité du document ; officiel sauf mention. Adresses, pages et empreintes : `sources/oc-organismes/LISEZMOI.md`. Les primes émises directes (R0110) et les acceptations (R0120, R0320) sont dans les extraits.

**Dénominateur et part** (calculé) : part = R0310 / prestations santé de la famille (poste 2.1 des comptes détaillés de la DREES, affaires directes, substitutions comprises, hors acceptations, rapport 2025 p. 84 ; `sources/drees-oc/`). Dénominateurs (M€, 2021 à 2024) : mutuelles 14 964, 15 240, 15 861, 15 804 ; IP 5 838, 6 303, 6 733, 6 818 ; EA 10 774, 11 234, 12 284, 14 154. 2025 : non publié.

**Mutuelles (f210)** — R0310 en M€ (part de la famille)

| Entité | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---|---|---|---|
| Harmonie Mutuelle | 2 207,0 (14,7 %)¹ | 2 219,3 (14,6 %) | 2 313,9 (14,6 %) | 2 289,9 (14,5 %) | 2 292,4 |
| MGEN | n. d. | n. d. | n. d. | 1 942,9 (12,3 %)² | 1 966,5 |
| La Mutuelle Générale (solo) | non cherché | non cherché | 753,3 (4,7 %) | 225,6 (1,4 %)³ | 189,5 |
| Malakoff Humanis Mutuelle⁴ | 361,3 (2,4 %) | 375,4 (2,5 %) | 373,1 (2,4 %) + 133,1 (0,8 %) | 507,8 (3,2 %) | 487,3 |
| AÉSIO mutuelle | n. d. | n. d. | n. d. | 1 289,2 (8,2 %)⁸ | n. d. |
| Apivia Macif Mutuelle | n. d. | n. d. | n. d. | 620,3 (3,9 %)⁸ | n. d. |

¹ Cellule R0310 vide dans le document de 2021 : valeur calculée (total C0200 moins la colonne C0020), statut calculé. ² En-tête de colonne du document de 2024 décalé (code C0030), structure identique à 2025 où la colonne est bien C0010 : officiel avec réserve. ³ Rupture : transfert du portefeuille santé et prévoyance « non statutaire » à la société commune avec CNP Assurances (voir recouvrements). ⁴ 2021 à 2023 : Mutuelle Malakoff Humanis (et, en 2023, Malakoff Humanis Nationale, 133,1) ; 2024 et 2025 : Malakoff Humanis Mutuelle, qui semble les regrouper (inférence) ; Malakoff Humanis Nationale 2021 non retenu (la page reprend les chiffres d'une autre entité du groupe, erreur probable du document).

**Institutions de prévoyance (f220)**

| Entité | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---|---|---|---|
| BTP-Prévoyance | 1 218,8 (20,9 %) | 1 287,8 (20,4 %) | 1 372,1 (20,4 %) | 1 470,1 (21,6 %) | 1 499,0 |
| Malakoff Humanis Prévoyance | 1 448,7 (24,8 %) | 1 415,3 (22,5 %) | 1 410,2 (20,9 %) | 1 317,3 (19,3 %) | 1 464,9 |
| AG2R Prévoyance | 1 065,5 (18,3 %) | 1 215,3 (19,3 %) | 1 229,4 (18,3 %) | 1 148,6 (16,8 %) | 1 099,6 |
| Klesia Prévoyance | n. d.⁵ | 262,7 (4,2 %) | 355,6 (5,3 %) | 338,6 (5,0 %) | 368,5 |
| IPSEC | 67,5 (1,2 %) | 70,5 (1,1 %) | non extrait | non extrait | non extrait |

⁵ Tableau S.05.01 de 2021 en image, sans couche texte.

**Entreprises d'assurance (f230)**

| Entité | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---|---|---|---|
| AXA France Vie | 1 940,0 (18,0 %) | 2 187,7 (19,5 %) | 2 362,1 (19,2 %) | 2 750,0 (19,4 %) | 2 645,1 |
| Swiss Life Prévoyance et Santé | non cherché | non cherché | 1 007,0 (8,2 %) | 1 014,5 (7,2 %) | non cherché |
| Quatrem (groupe Malakoff Humanis) | 560,8 (5,2 %) | 825,7 (7,4 %) | 927,6 (7,6 %) | 962,5 (6,8 %) | 1 030,7 |
| Groupama Gan Vie | n. d. | n. d. | 708,6 (5,8 %) | 845,7 (6,0 %) | 944,8 |
| Pacifica | non lu | non lu | 654 (5,3 %) | 725 (5,1 %) | n. d. (lien mort) |
| Abeille IARD & Santé (Aéma) | n. d. | n. d. | n. d. | 180,3 (1,3 %)⁸ | n. d. |

Generali Vie n'est pas comparable : sa santé est classée en « assurance maladie » vie (C0210), qui mêle frais de soins et prévoyance (2024 : 1 228,7 M€ de sinistres). ⁸ SFCR unique d'Aéma 2024 (`mmj.fr`) : tableaux en image pivotée, lus après rendu à 300 dpi et contrôlés par l'identité brut + acceptations − part des réassureurs = net (statut officiel, lecture visuelle) ; les autres années sont sur des hôtes non ouverts. AXA France Vie : S.05.02 de 2021, 100 % du non-vie en France ; AXA France IARD n'a pas d'activité frais médicaux significative. PRO BTP ne publie pas de mutuelle : la santé est portée par BTP-Prévoyance (IP).

**Malakoff Humanis** : chaque page de ses SFCR porte « Toute reproduction, même partielle, est strictement interdite sans autorisation écrite ». Selon la règle de l'auteur (déjà appliquée aux comptes de CHU), les montants sont repris avec un extrait des pages utiles (`sources/oc-organismes/sfcr_sgam_malakoff_humanis_2021-2025.txt`) et la citation ; la clause est recopiée dans le `LISEZMOI.md` et son articulation avec le code des relations entre le public et l'administration (art. L321-1 et suivants) est à faire valider par un juriste.

**Rang établi parmi les organismes lus (R0310)**
- Institutions de prévoyance : Malakoff Humanis Prévoyance 1re de 2021 à 2023, BTP-Prévoyance 1re en 2024 et 2025, AG2R Prévoyance 3e chaque année ; ces trois-là sont vérifiés (≈ 58 % des prestations des IP en 2024). Klesia Prévoyance 4e, non vérifié (Apicil Prévoyance illisible).
- Entreprises d'assurance : AXA France Vie 1re sans ambiguïté (≈ 19 % chaque année). Rangs 2 à 5 (Swiss Life Prévoyance et Santé, Quatrem, Groupama Gan Vie, Pacifica) non vérifiés : Allianz Vie non lue, Generali Vie non comparable, CNP Assurances Protection Sociale entrée dans la famille en 2025 et non lue.
- Mutuelles : en 2024 seulement, Harmonie Mutuelle (14,5 %), MGEN (12,3 %), AÉSIO mutuelle (8,2 %), vérifiés ; puis Apivia Macif Mutuelle et Malakoff Humanis Mutuelle, non vérifiés (MNH et Viasanté non lues). Pour 2021 à 2023 et 2025, MGEN ou AÉSIO manquent : seule Harmonie Mutuelle a une série complète.

**Passage au champ CSBM** (calculé) : ratio CSBM de la famille / prestations de la famille.

| Année | Mutuelles | IP | EA |
|---|---|---|---|
| 2021 | 0,888 | 0,908 | 0,879 |
| 2022 | 0,878 | 0,888 | 0,875 |
| 2023 | 0,869 | 0,892 | 0,866 |
| 2024 | 0,871 | 0,902 | 0,875 |

Règle : CSBM de l'organisme ≈ part × CSBM de la famille (f210, f220, f230), ce qui revient à R0310 × ratio de la famille ; hypothèse : même structure de dépenses que la famille ; statut estimé. Pour 2025, sans dénominateur DREES : R0310 2025 / (prestations 2024 de la famille × évolution de la CSBM de la famille 2024-2025), ou part de 2024 reconduite ; statut estimé dans les deux cas.

**Recouvrements et ruptures**
- Acceptations : importantes (primes acceptées de 0,15 à 0,63 Md€ pour Malakoff Humanis Prévoyance, 0,4 à 0,6 pour AG2R Prévoyance, 0,25 à 0,36 pour Quatrem, 0,34 à 0,64 pour Groupama Gan Vie, ≈ 0,1 pour Harmonie Mutuelle). D'où le choix de l'assurance directe (R0310) : additionner des montants bruts totaux créerait des doubles comptes. Le cas extrême est AXA France Vie : 2,5 à 4,6 Md€ de primes acceptées par an, presque autant que l'assurance directe, origine non expliquée dans les annexes lues.
- Cessions et réassurance intragroupe : Klesia Prévoyance cède environ 80 % de ses frais médicaux ; Quatrem a des sinistres acceptés négatifs en 2025 (−52 M€), signe de flux intragroupe. La cession ne change pas R0310.
- Substitutions et unions (AG.Mut, MGEN Union, VYV) : non traitées faute de documents ; seule l'entité porteuse du risque est comptée.
- Délégation de gestion : le régime obligatoire géré par la MGEN n'est pas dans S.05.01.
- Entités d'un même groupe dans des familles différentes (Malakoff Humanis : mutuelle, IP et EA) : le classement par entité juridique est cohérent avec les familles DREES.
- La Mutuelle Générale : « LMG Assurances » (DREES) et « CNP Assurances Protection Sociale » (SFCR) désignent très probablement la même entité juridique. SFCR du groupe LMG 2023, p. 12 : « LMG Assurances […] a été créée en 2021 par La Mutuelle Générale et MG Union » et agréée « à effet du 1er janvier 2023 » ; SFCR 2024, p. 5-6 : « l'apport en nature à sa filiale, dénommée CNP Assurances Protection Sociale, des contrats d'assurance Santé et Prévoyance non statutaires de La Mutuelle Générale », dont CNP Assurances Holding prend 65 %, à effet du 31 décembre 2024 (`sources/oc-organismes/sfcr_lmg_transfert_cnp_aps.txt`). Aucune phrase lue ne dit explicitement « LMG Assurances, renommée » ; le SFCR de CNP Assurances Protection Sociale, qui le confirmerait, est sur un hôte refusé. Le portefeuille passe de f210 à f230 ; les sinistres solo de La Mutuelle Générale baissent dès 2024 (753 → 226 M€), avant l'effet du transfert, sans explication lue.


## 2. Branche AT-MP

**Traitement par la DREES.** Il n'existe ni financeur ni poste AT-MP : la nomenclature de `cns_financement` n'a qu'un financeur f110, sans ventilation par branche ni par régime. Les soins AT-MP y sont compris : les comptes reposent sur le SNDS « pour l'ensemble des régimes d'affiliation », calé sur les tableaux comptables des régimes (panorama 2025, annexe 2, p. 195) ; l'AT-MP figure parmi les dispositifs de prise en charge du reste à charge (fiche 19, p. 114 ; p. 41, tableau 2). Les indemnités journalières AT-MP sont hors CSBM (fiche 25, p. 142-143 : 4,2, 4,5, 4,8 et 5,3 Md€ de 2021 à 2024). Le seul chiffre AT-MP de la DREES est le surcoût de prise en charge du ticket modérateur hors hôpital public (fiche 19, tableau 4, p. 116 : 199, 194, 197, 207 M€), qui n'est pas le total des soins. Source : `sources/drees-methodo/` (panorama édition 2025, exemplaire de vie-publique.fr ; officiel).

**Soins du régime général (CNAM AT-MP)**, CCSS fiche 4.4, tableau 1 (`sources/ccss-atmp/` ; officiel, M€) :

| Année | Prestations en nature (ville) | Prestations exécutées en établissements | Soins (somme, calculé) | Source |
|---|---|---|---|---|
| 2021 | 471 | 444 | 915 | CCSS sept. 2023, p. 183 |
| 2022 | 490 | 468 | 958 | CCSS oct. 2024, p. 168 |
| 2023 | 493 | 486 | 979 | CCSS oct. 2025, p. 162 |
| 2024 | 556 | 495 | 1 051 | CCSS oct. 2026, p. 175 |
| 2025 | 503 | 420 | 923 | CCSS oct. 2026, p. 175 |

Recoupements : PLFSS 2026, annexe 1, encadré 3, p. 9 (2024 : 0,6 Md€ en ville, 0,5 Md€ en établissement) ; REPSS AT-MP (PLACSS 2024 p. 20, 2025 p. 20, PLFSS 2026 p. 23 : prestations en nature = 8 à 9 % des prestations nettes du régime général). Ventilation par nature, régime général, **2020 seulement** (REPSS, graphique 1) : frais médicaux 64 %, hospitalisation 27 %, pharmacie 9 % ; champ différent des lignes CCSS. `sources/repss/`.

**Régimes agricoles** (CCSS fiche 4.17, tableau 1 ; officiel, M€). Seules les « prestations d'incapacité temporaire » sont publiées ; elles mêlent soins et indemnités journalières.

| Année | Salariés agricoles, incapacité temporaire | Exploitants (ATEXA), incapacité temporaire | Source |
|---|---|---|---|
| 2021 | 263 | 69 | sept. 2023, p. 221 |
| 2022 | 268 | 68 | oct. 2024, p. 206 |
| 2023 | 266 | 70 | oct. 2025, p. 200 |
| 2024 | 258 | 56 | oct. 2026, p. 213 |
| 2025 | 274 | 64 | oct. 2026, p. 213 |

Estimation des soins MSA (estimé) : incapacité temporaire × (soins / prestations ONDAM AT du régime général), ratio de 0,192, 0,188, 0,179, 0,175 et 0,144 : environ 64, 63, 60, 55 et 49 M€. Les autres régimes AT (mines, SNCF, RATP, ENIM, CNIEG, CNRACL…) ne servent presque que des rentes : aucun soin isolable. Fonctionnaires : soins des accidents de service non trouvés.

**Proposition : part AT-MP dans f110.**

| Année | Soins RG (M€) | Soins MSA estimés (M€) | RG / f110 (calculé) | MSA / f110 (estimé) | AT-MP / f110 |
|---|---|---|---|---|---|
| 2021 | 915 | 64 | 0,527 % | 0,037 % | 0,564 % |
| 2022 | 958 | 63 | 0,529 % | 0,035 % | 0,563 % |
| 2023 | 979 | 60 | 0,513 % | 0,031 % | 0,545 % |
| 2024 | 1 051 | 55 | 0,535 % | 0,028 % | 0,563 % |
| 2025 | 923 | 49 | 0,458 % | 0,024 % | 0,482 % |

Borne haute (toute l'incapacité temporaire MSA comptée en soins) : 0,63 à 0,72 %. Par poste, en ordre de grandeur seulement (estimé) : établissements / soins hospitaliers de f110 ≈ 0,36 à 0,46 % ; ville répartie selon la clé de 2020 ≈ 0,9 % des soins ambulatoires et 0,2 % des biens médicaux. Le transfert pour sous-déclaration (1,0 à 1,6 Md€) n'est pas ajouté : il finance des soins déjà comptés dans la branche maladie, ainsi que des indemnités journalières. La baisse de 2025 (−9,6 % en ville, −15,2 % en établissements) ne repose que sur l'édition d'octobre 2026 : à surveiller.

## 3. État et collectivités (f120)

**Composition** selon la DREES (panorama édition 2024, exemplaire de vie-publique.fr, p. 114, 121 et 278 ; `sources/drees-etat/` ; officiel) : AME, soins urgents compris ; soins des anciens combattants et invalides de guerre ; financement des hôpitaux militaires du service de santé des armées (évalué « à partir du montant de leurs financements », p. 254). En 2020 et 2021 s'y ajoutent des masques consommés à l'hôpital public et payés par les collectivités locales. Le financeur regroupe les secteurs S1311 et S1313 (p. 247). Aucune mention des détenus ni des centres de santé municipaux ; la PMI et la prévention des collectivités sont hors CSBM (q20000). La DREES ne publie pas de ventilation par composante dans `cns_financement`.

| Composante | 2021 | 2022 | 2023 | 2024 | 2025 | Source | Statut |
|---|---|---|---|---|---|---|---|
| Hôpitaux militaires | 379 | 397 | n. d. | n. d. | n. d. | CNS éd. 2023, tableaux annexes, ANN3 Tab11 | officiel |
| Masques payés par les collectivités | 252 | 0 | – | – | – | idem (2020 : 266) | officiel |
| AME exécutée (programme 183 : droit commun, soins urgents, autres) | 994,3 | 1 014,3 | 1 146,0 | 1 159,2 | 1 208,75 | Cour des comptes, NEB Santé 2025, tableau 11, p. 37 (`sources/ccomptes/`) | officiel ; inclusion dans f120 à ce niveau : estimé |
| Invalides de guerre, « soins médicaux gratuits » (programme 169) | 40,5 | 38,4 | 37,0 | n. d. | n. d. | Sénat, rapports n° 163 (2021-2022) et n° 115 (2022-2023), crédits LFI/PLF, pas l'exécution | officiel (prévision) |

**Rapprochement AME.** Le coût réel de l'AME est supérieur aux crédits exécutés : la Cnam avance une partie de la dépense et l'assurance maladie paie un complément de soins urgents (M€, rapports spéciaux « Santé » du Sénat sur les lois de règlement, `sources/ccomptes-ame/` ; officiel).

| Année | Crédits exécutés | Droit commun enregistré par la Cnam | Soins urgents payés par l'assurance maladie (en plus des 70 M€ de l'État) | Coût total | Source |
|---|---|---|---|---|---|
| 2022 | 1 014 | 968 | 16,2 | ≈ 1 054 | Sénat n° 771 (2022-2023) |
| 2023 | 1 145 | 1 096 | 37 | 1 133 dans le texte (incohérent avec la somme 1 203) | Sénat n° 34 (2024-2025), p. 13 |
| 2024 | 1 159 | 1 255 | 61,8 | 1 386,8 | Sénat n° 743 p. 12-13 et n° 736 p. 15 |
| 2025 | 1 208,7 | 1 351 | 48,1 | 1 470,0 | Sénat n° 736 (2025-2026), p. 12 et 15 |

Le niveau de f120 ne s'explique qu'avec les crédits exécutés : f120 − AME exécutée = 0,39 à 0,47 Md€ de 2022 à 2025, soit à peu près hôpitaux militaires (≈ 0,40) et invalides de guerre (≈ 0,04). Avec le coût réel, le reste tomberait à 0,16 Md€ en 2024, ce qui est incompatible. Hypothèse (estimé, aucun texte DREES trouvé) : la part avancée par la Cnam et le complément de soins urgents sont comptés en f110. Le pic de 2021 est hospitalier (soins hospitaliers publics de f120 : 1 300,7 M€ en 2021, 872,1 M€ en 2022) ; les masques en expliquent 252 M€ ; il reste environ 0,2 Md€ non documenté. Rupture de série en 2021 : la complémentaire santé solidaire passe de l'État à la Sécurité sociale (p. 121) ; ne pas comparer avec 2020.

**Correction à apporter à `data/organismes.json`** (objet `etat_ame`, pour la session qui code) : la note y indique que le « Total AME » de la Cour des comptes comprend le FIVA. Dans le tableau 11, Total AME = dépenses de guichet + « autres AME » (993 + 1,4 = 994,4 en 2021) ; le FIVA (7,7 M€) n'entre que dans la ligne « Total ».

## 4. Régimes : une clé plus proche de la CSBM ?

**Pas de clé plus fine publiée sur un hôte accessible.** La CCSS (fiches 4.3, 4.16, 2.3) ne ventile ni les prestations en nature ni l'ONDAM par régime ; la fiche 2.3 est limitée au régime général. Le tableau 1 de la fiche 4.16 ne ventile que les prestations « spécifiques », tous régimes ensemble (ONDAM spécifique : 266 M€ en 2024, 268 M€ en 2025). Les rapports des caisses (MSA, CNMSS, ENIM, CPRP SNCF, CRPCEN, CAVIMAC, CANSSM, RATP) sont sur des hôtes refusés. **Recommandation : garder la clé actuelle, mais restreinte à la colonne « PUMa » de la fiche 4.16** (prestations de droit commun), un peu plus proche de la CSBM que le total, qui ajoute les prestations spécifiques propres à chaque régime. La colonne « PUMa » garde toutefois les indemnités journalières, l'invalidité et le médico-social de droit commun : elle reste plus large que la CSBM, et l'hypothèse sous-jacente est une structure de dépenses identique d'un régime à l'autre.

Contrôle possible par les effectifs (PLFSS 2026, annexe 1, tableau 2, p. 22, 2024, colonne « Branche maladie et AT-MP » ; officiel, champ ambigu pour la MSA) : MSA salariés 1 952 742 ; MSA exploitants 1 086 872 ; CNMSS 733 650 ; SNCF 390 669 ; CRPCEN 139 216 ; RATP 106 849 ; ENIM 85 665 ; CANSSM 70 391 ; CAVIMAC 39 918 ; Assemblée nationale et Sénat : n. d. Charge « PUMa » par bénéficiaire (calculé) : 5 627 € (exploitants), 4 003 € (SNCF), 2 429 € (CNMSS), 9 191 € (CANSSM) ; l'écart reflète l'âge des populations, ce qui plaide pour une clé en dépenses plutôt qu'en effectifs.

**Complémentaire santé solidaire** (rapport annuel C2S 2023 de la DSS, exemplaire de vie-publique.fr, p. 15, 42-43, `sources/repss/` ; officiel) : 2022, régimes obligatoires 2 675 M€, organismes complémentaires 532 M€. Fin 2023, 91 % des bénéficiaires sont gérés par les régimes. Total tous gestionnaires (CCSS oct. 2025, tableau 1, p. 115) : 3 150, 3 211, 3 545, 3 835 M€ (2021-2024). La DREES compte la C2S en f110 (fiche 19, tableau 4 : 2 340, 2 350, 2 557, 2 792 M€). Utile seulement pour un encadré : la part gérée par les complémentaires est financée par la Sécurité sociale et ne doit pas être comptée en f2xx.

**Sections locales mutualistes** : aucun montant ni effectif trouvé sur un hôte autorisé ; elles restent dans le régime général (comptes de la CNAM).

## 5. Tableau de données prêt à intégrer

Parts dans le parent, par année (2021 / 2022 / 2023 / 2024 / 2025). « Clé actuelle » renvoie aux mesures déjà dans `data/organismes.json`.

| Identifiant proposé | Libellé | Parent | Valeurs 2021 / 2022 / 2023 / 2024 / 2025 | Champ | Statut | Source |
|---|---|---|---|---|---|---|
| `secu_atmp_rg` | Régime général, branche AT-MP | Sécurité sociale (f110) | 0,527 % / 0,529 % / 0,513 % / 0,535 % / 0,458 % (915 / 958 / 979 / 1 051 / 923 M€) | soins AT-MP (ville + établissements) / CSBM f110 | calculé | CCSS fiche 4.4, tableau 1 (§ 2) |
| `secu_atmp_msa` | Régimes agricoles, AT-MP (salariés et exploitants) | Sécurité sociale (f110) | 0,037 % / 0,035 % / 0,031 % / 0,028 % / 0,024 % | soins estimés / CSBM f110 | estimé | CCSS fiche 4.17 (§ 2) |
| `secu_maladie_<régime>` | Branche maladie de chaque régime | Sécurité sociale (f110) moins AT-MP | clé actuelle, colonne « PUMa » de la fiche 4.16, régime général par soustraction | charges de droit commun | calculé | CCSS fiche 4.16, tableau 2 |
| `msa_exploitants`, `msa_salaries` | Régimes agricoles › exploitants, salariés | Régimes agricoles | clé actuelle (charges « PUMa » ; 2024 : 6 116 et 5 896 M€ ; 2025 : 5 792 et 6 697 M€) | idem | calculé | CCSS oct. 2026, p. 211 |
| `etat_ame` | AME, dont soins urgents | État et collectivités (f120) | 52,6 % / 68,2 % / 72,0 % / 74,9 % / 72,9 % (994,3 / 1 014,3 / 1 146,0 / 1 159,2 / 1 208,75 M€) | crédits exécutés du programme 183 / CSBM f120 | calculé (inclusion : estimé) | Cour des comptes, NEB Santé 2025, tableau 11, p. 37 |
| `etat_autres` | Autres : hôpitaux militaires, invalides de guerre, masques (2021) | État et collectivités (f120) | 47,4 % / 31,8 % / 28,0 % / 25,1 % / 27,1 % | f120 − AME | calculé (par différence) | § 3 |
| `oc_mutuelles` | Mutuelles | Organismes complémentaires (f200) | 13,290 / 13,388 / 13,784 / 13,767 / 14,186 Md€ | CSBM f210 | officiel | DREES, `cns_financement` |
| `oc_ip` | Institutions de prévoyance | Organismes complémentaires (f200) | 5,303 / 5,596 / 6,006 / 6,148 / 6,491 Md€ | CSBM f220 | officiel | idem |
| `oc_ea` | Entreprises d'assurance | Organismes complémentaires (f200) | 9,472 / 9,825 / 10,635 / 12,383 / 12,787 Md€ | CSBM f230 | officiel | idem |
| `oc_ip_mhp` | Malakoff Humanis Prévoyance | Institutions de prévoyance | 24,8 % / 22,5 % / 20,9 % / 19,3 % / part 2024 reconduite (R0310 2025 : 1 464,9 M€) | sinistres santé directs (S.05.01, R0310) / prestations IP DREES (poste 2.1), appliqué à f220 | calculé (2025 : estimé) | SFCR SGAM Malakoff Humanis |
| `oc_ip_ag2r` | AG2R Prévoyance | Institutions de prévoyance | 18,3 % / 19,3 % / 18,3 % / 16,8 % / part 2024 reconduite (1 099,6 M€) | idem | calculé (2025 : estimé) | SFCR SGAM AG2R LA MONDIALE |
| `oc_ip_btp` | BTP-Prévoyance | Institutions de prévoyance | 20,9 % / 20,4 % / 20,4 % / 21,6 % / part 2024 reconduite (R0310 2025 : 1 499,0 M€) | idem | calculé (2025 : estimé) | SFCR BTP-Prévoyance |
| `oc_ip_klesia` | Klesia Prévoyance (rang 4 non vérifié : Apicil Prévoyance non lue) | Institutions de prévoyance | n. d.⁶ / 4,2 % / 5,3 % / 5,0 % / part 2024 reconduite (368,5 M€) | idem | calculé (2025 : estimé) | SFCR Klesia Prévoyance |
| `oc_ip_autres` | Autres institutions de prévoyance (dont Apicil Prévoyance, non lue) | Institutions de prévoyance | 36,1 %⁶ / 33,7 % / 35,1 % / 37,3 % / reconduit | f220 moins les nœuds nommés | calculé (par différence) | § 1 |
| `oc_mut_harmonie` | Harmonie Mutuelle | Mutuelles | 14,7 % / 14,6 % / 14,6 % / 14,5 % / part 2024 reconduite (2 292,4 M€) | idem, appliqué à f210 | calculé (2021 : R0310 calculé ; 2025 : estimé) | SFCR Harmonie Mutuelle |
| `oc_mut_mgen`, `oc_mut_aesio` | MGEN, AÉSIO mutuelle : nœuds non recommandés tant que leurs séries manquent (2024 seulement : 12,3 % et 8,2 %) | Mutuelles | – | – | – | § 1 |
| `oc_mut_autres` | Autres mutuelles (dont MGEN, AÉSIO mutuelle, MNH) | Mutuelles | 85,3 % / 85,4 % / 85,4 % / 85,5 % / reconduit | f210 moins Harmonie Mutuelle | calculé (par différence) | § 1 |
| `oc_ea_axa` | AXA France Vie | Entreprises d'assurance | 18,0 % / 19,5 % / 19,2 % / 19,4 % / part 2024 reconduite (R0310 2025 : 2 645,1 M€) | idem, appliqué à f230 | calculé (2025 : estimé) | SFCR AXA France Vie |
| `oc_ea_autres` | Autres entreprises d'assurance (dont Swiss Life Prévoyance et Santé, Quatrem, Groupama Gan Vie, Pacifica, Allianz Vie, CNP Assurances Protection Sociale) | Entreprises d'assurance | 82,0 % / 80,5 % / 80,8 % / 80,6 % / reconduit | f230 moins AXA France Vie | calculé (par différence) | § 1 |

⁶ En 2021, la part de Klesia Prévoyance (tableau en image) est comprise dans « Autres ». ⁷ Les parts de 2025 reconduisent celles de 2024, faute de dénominateur DREES ; les montants R0310 de 2025 permettent de les recalculer dès la parution des comptes détaillés 2025.

## 6. Lacunes

- Organismes complémentaires : pas de classement nominatif publié ; non lus : MNH, Viasanté, Apicil Prévoyance, Allianz Vie, CNP Assurances Protection Sociale ; séries incomplètes : MGEN 2021-2023, AÉSIO mutuelle, Apivia Macif Mutuelle et Abeille IARD & Santé hors 2024, Klesia Prévoyance 2021 (tableau en image), Groupama Gan Vie 2021-2022, Swiss Life Prévoyance et Santé 2021, 2022 et 2025, Pacifica 2021, 2022 et 2025, La Mutuelle Générale 2021-2022, IPSEC 2023-2025 ; dénominateur DREES 2025 non publié ; pas d'agrégat « frais médicaux » en champ Solvabilité II ; rupture de 2024 (La Mutuelle Générale → CNP Assurances Protection Sociale).
- AT-MP : soins et indemnités journalières non séparés pour la MSA ; soins des accidents de service des fonctionnaires introuvables ; ventilation par poste limitée à 2020.
- État et collectivités : composantes non publiées par la DREES pour 2023-2025 ; programme 169 en exécution et pour 2024-2025 non trouvé ; coût AME 2021 de la Cnam manquant ; environ 0,2 Md€ du pic de 2021 non expliqué ; aucun texte DREES ne dit à quel niveau l'AME est comptée.
- Régimes : pas de prestations en nature ni d'ONDAM par régime ; rien sur les sections locales mutualistes ; répartition de la C2S par gestionnaire seulement pour 2022 (2021 calculable par les taux d'évolution publiés, 2023-2025 dans des rapports sur des hôtes refusés).
- Open DAMIR non exploité : les fichiers renvoient vers `assurance-maladie.ameli.fr` (403) et `www.data.gouv.fr` coupait les connexions ce jour-là.

**Hôtes refusés ou inutilisables (non contournés)**
- Refusés par le proxy (403) : `www.eiopa.europa.eu`, `bdif.amf-france.org`, `www.urssaf.fr`, `www.complementaire-sante-solidaire.gouv.fr`, `www.performance-publique.budget.gouv.fr`, `www.budget.gouv.fr`, `www.legifrance.gouv.fr`, `www.drees.solidarites-sante.gouv.fr`, `solidarites.gouv.fr`, `evaluation.securite-sociale.fr`, `questions.assemblee-nationale.fr`, `www.risquesprofessionnels.ameli.fr`, `www.msa.fr`, `www.cnmss.fr`, `www.enim.eu`, `www.cprpsncf.fr`, `www.crpcen.fr`, `www.cavimac.fr`, `www.retraitesdesmines.fr`, `www.crpratp.fr`, `www.ratp.fr`, `www.argusdelassurance.com`.
- Organismes complémentaires, après l'ouverture des hôtes par l'auteur : refus du proxy (403) pour `www.cnp-protectionsociale.fr` (cible de la redirection de `cnp-protectionsociale.fr`) et `www.allianz.fr` ; refus du serveur pour `www.mnh.fr` (boucle de redirection puis vérification anti-robot) et `www.aesio.fr` (403) ; pas de réponse de `www.aema-groupe.fr`, `www.info-financiere.fr`, `www.groupe-apicil.com`, `usine-a-site.harmonie-mutuelle.fr`, `www.radiance.fr`. Hôtes hors de la liste ouverte, non tentés : `mon.apicil.com` (cible de la redirection de `www.apicil.com`), `www.aemagroupe.fr`, `www.macifvie.fr`, `ensemble.aesio.fr`, `www.macif.fr` (SFCR d'Aéma 2021-2023 et 2025), `presse.mgen.fr`, `statics.groupagrica.com`. Utilisés sans difficulté : `media.axa.fr`, `groupe.probtp.com`, `mmj.fr`. Sites des fédérations ouverts mais non consultés.
- Réponse 403 ou vérification anti-robot : `www.ameli.fr`, `assurance-maladie.ameli.fr` ; `drees.solidarites-sante.gouv.fr` sert une page de vérification anti-robot à la place des PDF (panoramas lus dans les exemplaires de `www.vie-publique.fr`).
- Connexions coupées : `www.data.gouv.fr` (à retenter).

## 7. Points à faire valider par l'auteur

1. **Principaux organismes par famille.** Proposition : institutions de prévoyance, quatre nœuds (BTP-Prévoyance, Malakoff Humanis Prévoyance, AG2R Prévoyance, Klesia Prévoyance) et « Autres », Klesia avec la mention « rang non vérifié (Apicil Prévoyance non lue) » ; entreprises d'assurance, AXA France Vie et « Autres » ; mutuelles, Harmonie Mutuelle et « Autres » (MGEN et AÉSIO mutuelle seulement si leurs séries 2021-2023 sont complétées). Pour compléter : `www.cnp-protectionsociale.fr`, `www.allianz.fr`, `mon.apicil.com` ou `www.groupe-apicil.com`, les hôtes d'Aéma (`www.aemagroupe.fr`, `ensemble.aesio.fr`), et une source pour MGEN 2021-2023.
2. **Malakoff Humanis** : clause « toute reproduction interdite » ; extrait des pages utiles ajouté selon la règle de l'auteur ; articulation avec le CRPA (art. L321-1 et suivants) à faire valider par un juriste. Source DILA (`echanges.dila.gouv.fr`) : admise.
3. **AME comptée aux crédits exécutés** dans f120 (hypothèse déduite des montants, non écrite par la DREES) ; corollaire : la part avancée par la Cnam est dans f110.
4. **Part AT-MP** : retenir la part globale (≈ 0,56 %, 0,48 % en 2025) et la composante MSA estimée, ou seulement le régime général (calculé) ; ventilation par poste en ordre de grandeur seulement.
5. **Clé des régimes** : passer à la colonne « PUMa » de la fiche 4.16 au lieu du total des charges nettes.
6. **Extraits du Sénat** (`sources/ccomptes-ame/`) : les noms d'auteurs d'un rapport cité en note, d'abord remplacés par « [noms retirés] », sont rétablis ; les extraits sont conformes à leur source (point réglé).
7. **Correction de la note de `etat_ame`** (FIVA) dans `data/organismes.json`, à transmettre à la session qui code.
