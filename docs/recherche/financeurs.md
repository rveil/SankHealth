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

**Constat : le classement par entité juridique n'est pas vérifiable avec les sources accessibles.** La DREES publie la concentration du marché mais ne nomme aucun organisme ; les rapports parlementaires, de la Cour des comptes et de l'IGAS consultés ne donnent pas de classement chiffré nominatif ; les rapports SFCR sont publiés sur les sites des organismes, tous refusés par le proxy (liste au § 6), de même que l'ACPR, qui publie pourtant une étude « Les assureurs santé-prévoyance en France en 2024 » (décembre 2025).

**Concentration publiée par la DREES** (rapports sur la situation financière des organismes complémentaires, éditions 2022 à 2025, classeurs de data.drees et rapport 2025 p. 19 et 21 ; `sources/drees-oc-acteurs/` ; officiel). Champ : organismes assujettis à la taxe de solidarité additionnelle (TSA) et contrôlés par l'ACPR, hors mutuelles substituées à partir de l'édition 2023 ; part des cotisations santé.

| Année | 10 premiers | 20 premiers | 50 premiers | 100 premiers | Mutuelles / EA / IP parmi les 10 premiers | Organismes du champ |
|---|---|---|---|---|---|---|
| 2021 | 40,8 % | 57,8 % | 78,3 % | 90,9 % | 4 / 3 / 3 | n. d. |
| 2022 | 41,3 % | 58,5 % | 78,0 % | 90,4 % | 3 / 4 / 3 | 340 |
| 2023 | 41,6 % | 58,9 % | 79,4 % | 91,7 % | 3 / 4 / 3 | 336 |
| 2024 | 40,8 % | 57,8 % | 79,4 % | 91,9 % | 3 / 4 / 3 | 327 |

En 2024, les cinq premiers groupes collectent 47 % des cotisations santé (rapport 2025, p. 21) ; 85 % des cotisations sont collectées par des organismes appartenant à un groupe.

**Un seul organisme chiffré : AG2R Prévoyance (institution de prévoyance).** Source : rapport SFCR unique de la SGAM AG2R LA MONDIALE, état S.05.01.02, colonne « Assurance des frais médicaux », milliers d'euros, toutes zones (pas d'état S.05.02 pour l'entité) ; documents déposés à l'AMF et diffusés par la DILA dans son flux de données ouvertes (`echanges.dila.gouv.fr/OPENDATA/AMF`) ; `sources/oc-organismes/` ; officiel.

| Année | Sinistres bruts, assurance directe (R0310) | Sinistres acceptés (R0320) | Primes émises directes (R0110) | Part de la famille IP (R0310 / prestations IP DREES) |
|---|---|---|---|---|
| 2021 | 1 065,5 M€ | 471,5 M€ | 1 113,3 M€ | 18,3 % (calculé) |
| 2022 | 1 215,3 M€ | 450,8 M€ | 1 262,8 M€ | 19,3 % (calculé) |
| 2023 | 1 229,4 M€ | 403,0 M€ | 1 321,1 M€ | 18,3 % (calculé) |
| 2024 | 1 148,6 M€ | 439,9 M€ | 1 352,3 M€ | 16,8 % (calculé) |
| 2025 | 1 099,6 M€ | 405,2 M€ | 1 327,1 M€ | n. d. (dénominateur 2025 non publié) |

Pages : 150 (2021), 144 (2022), 140 (2023), 145 (2024), 141 (2025) des annexes de chaque SFCR. Son rang (premier ou deuxième des IP, face à Malakoff Humanis Prévoyance) n'est pas établi.

**Dénominateur dans le même champ** : prestations (poste 2.1) des comptes détaillés de la DREES, affaires directes, substitutions comprises, hors acceptations (rapport 2025, p. 84), déjà dans `sources/drees-oc/` (officiel, M€) : mutuelles 14 964, 15 240, 15 861, 15 804 ; IP 5 838, 6 303, 6 733, 6 818 ; EA 10 774, 11 234, 12 284, 14 154 (2021 à 2024). 2025 : non publié (édition attendue fin 2026).

**Passage au champ CSBM** (calculé) : ratio CSBM de la famille / prestations de la famille.

| Année | Mutuelles | IP | EA |
|---|---|---|---|
| 2021 | 0,888 | 0,908 | 0,879 |
| 2022 | 0,878 | 0,888 | 0,875 |
| 2023 | 0,869 | 0,892 | 0,866 |
| 2024 | 0,871 | 0,902 | 0,875 |

Règle : CSBM de l'organisme ≈ R0310 × ratio de sa famille, ce qui revient à appliquer sa part de famille à f210, f220 ou f230 (hypothèse : même structure de dépenses que la famille ; statut estimé). Exemple AG2R Prévoyance : environ 0,97, 1,08, 1,10 et 1,04 Md€ de 2021 à 2024. Pour 2025, reconduire le ratio de 2024 (estimé).

**Recouvrements à traiter**
- Réassurance : s'en tenir à l'assurance directe (R0310). AG2R Prévoyance accepte 0,40 à 0,47 Md€ de sinistres santé par an et en cède 0,62 à 0,72 Md€ : additionner des montants bruts totaux de plusieurs organismes créerait des doubles comptes.
- Mutuelles substituées et unions : comptées chez la substituante ; ne pas ajouter une union et ses membres.
- Changement de famille en 2024 : le portefeuille de La Mutuelle Générale passe à LMG Assurances (de f210 à f230 ; rapport 2025, p. 30), ce qui explique une partie du saut de f230 (10,6 → 12,4 Md€). Toute série par entité est rompue en 2024.
- Entités d'un même groupe dans des familles différentes (Malakoff Humanis Nationale, mutuelle, et Malakoff Humanis Prévoyance, IP ; AG2R Prévoyance et Viasanté Mutuelle) : le classement se fait par entité juridique, ce qui est cohérent avec les familles DREES.
- Délégation de gestion du régime obligatoire (mutuelles de fonctionnaires) : les remises de gestion ne sont pas des prestations santé de l'organisme.

**Adresses des SFCR localisées, non lues (hôtes refusés)** : Harmonie Mutuelle (`usine-a-site.harmonie-mutuelle.fr`), MGEN (`www.mgen.fr`), La Mutuelle Générale (`www.lamutuellegenerale.fr`), SGAM Malakoff Humanis (`www.radiance.fr`, `www.malakoffhumanis.com`), Klesia Prévoyance (`www.klesia.fr`), SGAPS Apicil (`www.groupe-apicil.com`), Aéma (`mmj.fr`), Groupama Gan Vie (`groupama.com`), Allianz Vie (`www.allianz.fr`), ACPR (`acpr.banque-france.fr`). Les adresses exactes sont dans `sources/oc-organismes/LISEZMOI.md`.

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
| `oc_ip_ag2r_prevoyance` | AG2R Prévoyance (exemple, non recommandé comme nœud) | Institutions de prévoyance | 18,3 % / 19,3 % / 18,3 % / 16,8 % / n. d. | sinistres santé directs (S.05.01, R0310) / prestations IP DREES (poste 2.1) | calculé | SFCR SGAM AG2R LA MONDIALE (§ 1) |
| `oc_<famille>_autres` | Autres organismes de la famille | chaque famille | non calculable : un seul organisme chiffré | – | – | – |

## 6. Lacunes

- Organismes complémentaires : aucun montant par entité pour les mutuelles et les entreprises d'assurance ; une seule IP chiffrée ; dénominateur 2025 non publié ; rupture de 2024 (La Mutuelle Générale → LMG Assurances).
- AT-MP : soins et indemnités journalières non séparés pour la MSA ; soins des accidents de service des fonctionnaires introuvables ; ventilation par poste limitée à 2020.
- État et collectivités : composantes non publiées par la DREES pour 2023-2025 ; programme 169 en exécution et pour 2024-2025 non trouvé ; coût AME 2021 de la Cnam manquant ; environ 0,2 Md€ du pic de 2021 non expliqué ; aucun texte DREES ne dit à quel niveau l'AME est comptée.
- Régimes : pas de prestations en nature ni d'ONDAM par régime ; rien sur les sections locales mutualistes ; répartition de la C2S par gestionnaire seulement pour 2022 (2021 calculable par les taux d'évolution publiés, 2023-2025 dans des rapports sur des hôtes refusés).
- Open DAMIR non exploité : les fichiers renvoient vers `assurance-maladie.ameli.fr` (403) et `www.data.gouv.fr` coupait les connexions ce jour-là.

**Hôtes refusés ou inutilisables (non contournés)**
- Refusés par le proxy (403) : `acpr.banque-france.fr`, `www.eiopa.europa.eu`, `www.info-financiere.fr`, `bdif.amf-france.org`, `www.urssaf.fr`, `www.complementaire-sante-solidaire.gouv.fr`, `www.performance-publique.budget.gouv.fr`, `www.budget.gouv.fr`, `www.legifrance.gouv.fr`, `www.drees.solidarites-sante.gouv.fr`, `solidarites.gouv.fr`, `evaluation.securite-sociale.fr`, `questions.assemblee-nationale.fr`, `www.risquesprofessionnels.ameli.fr`, `www.msa.fr`, `www.cnmss.fr`, `www.enim.eu`, `www.cprpsncf.fr`, `www.crpcen.fr`, `www.cavimac.fr`, `www.retraitesdesmines.fr`, `www.crpratp.fr`, `www.ratp.fr`, `www.mutualite.fr`, `www.ctip.asso.fr`, `www.franceassureurs.fr`, `www.argusdelassurance.com`, et les sites des organismes complémentaires (`www.harmonie-mutuelle.fr`, `usine-a-site.harmonie-mutuelle.fr`, `www.mgen.fr`, `www.groupe-vyv.fr`, `www.lamutuellegenerale.fr`, `www.aesio.fr`, `www.mnh.fr`, `www.malakoffhumanis.com`, `www.radiance.fr`, `www.klesia.fr`, `www.ag2rlamondiale.fr`, `www.apicil.com`, `www.axa.fr`, `www.axa.com`, `www.allianz.fr`, `www.generali.fr`, `www.swisslife.fr`, `www.groupama.com`, `www.cnp.fr`).
- Réponse 403 ou vérification anti-robot : `www.ameli.fr`, `assurance-maladie.ameli.fr` ; `drees.solidarites-sante.gouv.fr` sert une page de vérification anti-robot à la place des PDF (panoramas lus dans les exemplaires de `www.vie-publique.fr`).
- Connexions coupées : `www.data.gouv.fr` (à retenter).

## 7. Points à faire valider par l'auteur

1. **Top 4-5 par famille.** Recommandation : y renoncer pour l'instant et garder trois feuilles par famille, avec en encadré la concentration DREES (10 premiers ≈ 41 % des cotisations ; 5 premiers groupes 47 %). Un nœud « AG2R Prévoyance » seul, avec un « reste » de 81 %, serait trompeur. Pour aller plus loin : autoriser les hôtes des organismes (SFCR) ou celui de l'ACPR, avec la clé R0310 par entité juridique.
2. **Source DILA** (`echanges.dila.gouv.fr`) : flux officiel de l'information réglementée déposée à l'AMF, jugé admissible ; à confirmer, sinon retirer `sources/oc-organismes/`.
3. **AME comptée aux crédits exécutés** dans f120 (hypothèse déduite des montants, non écrite par la DREES) ; corollaire : la part avancée par la Cnam est dans f110.
4. **Part AT-MP** : retenir la part globale (≈ 0,56 %, 0,48 % en 2025) et la composante MSA estimée, ou seulement le régime général (calculé) ; ventilation par poste en ordre de grandeur seulement.
5. **Clé des régimes** : passer à la colonne « PUMa » de la fiche 4.16 au lieu du total des charges nettes.
6. **Extraits du Sénat** (`sources/ccomptes-ame/`) : des noms d'auteurs d'un rapport cité en note y sont remplacés par « [noms retirés] », ce qui déroge à la règle « extraits sans modification » ; à confirmer (ce sont des personnes publiques) ou rétablir.
7. **Correction de la note de `etat_ame`** (FIVA) dans `data/organismes.json`, à transmettre à la session qui code.
