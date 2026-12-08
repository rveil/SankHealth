# Accords des maisons de santé et des CPTS : montants versés par l'Assurance Maladie, année par année

Note de recherche, 8 décembre 2026, branche `claude/aci-structures` (phase 1 : recherche, sans modification du code ni des données de l'application). Elle part des questions ouvertes de `exercice-coordonne.md` (§ 9.4, 9.5, 11) et du point d'écart `aci-msp-cpts` (`data/ecarts.json`). Objet : des montants versés par l'Assurance Maladie aux maisons de santé pluriprofessionnelles (MSP) et aux communautés professionnelles territoriales de santé (CPTS) exacts et sourcés, de 2019 à la dernière année disponible, et une proposition pour les intégrer au modèle sans double compte avec la CSBM de la DREES. Les centres de santé ne sont pas repris ici (accord national : `exercice-coordonne.md`, § 9.1 et 9.4).

Conventions : celles de `exercice-coordonne.md` (M€ courants ; pages du fichier PDF ; « officiel », « calculé », « estimé »). « Exercice » : année au titre de laquelle la rémunération est due (versée pour partie en avance l'année même, pour le solde l'année suivante) ; « versements » : paiements traités dans l'année civile, tous exercices confondus.

## En bref

- **ACI MSP** : série officielle au titre de l'exercice de 2018 à 2023 (Cnam, présentation du 6 décembre 2024) et 2024 (Cour des comptes, 2026 : 181 M€). L'exercice 2025, versé en 2026, n'est publié nulle part. Aucune série en versements : l'ACI MSP n'a pas de nature de prestation dans Open DAMIR.
- **ACI CPTS** : Open DAMIR permet, nouveau, une série **au titre de l'exercice** (nature 1927 ventilée par année de soins) : 47,0 ; 106,4 ; 139,3 ; 182,4 M€ de 2021 à 2024 (2024 sans les soldes traités en 2026) et 151,5 M€ connus pour 2025. Elle retrouve à 0,6 M€ près le montant de la Cour des comptes pour 2022 (105,8 M€). Le rapport de l'IGAS n° 2026-037R publie une autre série (36,7 à 175,2 M€, DCIR « en année de soin »), plus basse de 2021 à 2024 : vraisemblablement limitée aux CPTS rattachées à une taille.
- **Ce que le modèle affiche** dans la CSBM (version 0.35.1) : 42 à 45 % des montants versés, de façon stable (maisons de santé et CPTS réunies : 98 M€ en 2022 contre 231,8 versés ; 164 M€ en 2024 contre 363,4).
- **Autres financements** : aucun autre financement de l'Assurance Maladie n'a été trouvé pour les CPTS (l'accompagnement au démarrage et les missions de crise sont dans l'ACI) ; les ARS (FIR) ont versé aux CPTS 14,1 M€ en 2024 (amorçage 7,3, financements thématiques 6,8) et 27 M€ aux MSP. Les actes des professionnels salariés d'une SISA ne sont isolés dans aucune source publique.
- **Proposition** : une seule base, l'exercice ; CSBM inchangée (part DREES), montants exacts portés par la vue ONDAM et par les fiches, l'écart chiffré année par année. Quatre choix à arbitrer (§ 7).

## 1. Montants retenus

### 1.1 ACI MSP (rémunération des SISA, au titre de l'exercice)

| Exercice | Montant (M€) | MSP rémunérées | Source | Statut |
|---|---|---|---|---|
| 2018 | 46,6 | | Cnam, présentation aux partenaires conventionnels du 6 décembre 2024, p. 14 du PDF (`sources/cnam-commissions-paritaires/aci-msp-2024-12-bilan-extrait.txt`) | officiel |
| 2019 | 55,6 | 916 | idem ; effectif : Cnam, réunion du 10 juin 2020, p. 10 ; RALFSS 2022, p. 147 | officiel |
| 2020 | 72,4 | | Cnam, 6 décembre 2024, p. 14 | officiel |
| 2021 | 90,3 | 1 455 | idem ; relevé de la CPN du 8 juin 2022, p. 3 | officiel |
| 2022 | 125,4 | 1 755 sous contrat fin 2022 | idem ; Cour des comptes 2024, p. 71 et 168, montant confirmé par la Cnam, p. 174 (125 M€) | officiel |
| 2023 | 153,5 | 1 918 | idem ; rapport « Charges et produits » pour 2025, tableau 25, p. 216 (153 M€) | officiel |
| 2024 | 181 | 2 247 | Cour des comptes, *Le dispositif du médecin traitant*, septembre 2026, p. 91 du PDF (« En 2024, l'assurance maladie a financé 2 247 MSP au titre de l'accord cadre interprofessionnel […] pour un montant total de 181 M€ ») | officiel |
| 2025 | non publié | 2 800 MSP conventionnées en 2025 (même rapport, p. 53) | Cherché : présentations de la Cnam aux commissions paritaires publiées (site d'un syndicat de médecins généralistes), rapports « Charges et produits » pour 2026 et 2027, rapports du Sénat sur le PLFSS pour 2027 | — |

Précision non retenue : la presse spécialisée cite, d'après les orientations de négociation de l'Uncam pour l'avenant 2 à l'ACI MSP (signé le 5 juin 2026), 181,4 M€ au titre de 2024 pour 2 237 MSP et 42 679 professionnels, et 154,8 M€ au titre de 2023 (contre 153,5 dans le bilan de la Cnam). Le document de l'Uncam n'a pas été trouvé en accès public ; le site de presse qui le relaie n'est pas joignable depuis l'environnement de travail. Les montants officiels ci-dessus sont gardés ; l'écart de 2023 (1,3 M€, 0,8 %) tient vraisemblablement à des régularisations.

Champ : tous régimes (paiement par les CPAM pour l'ensemble des régimes) ; part fixe et part variable, majorations comprises ; montants dus au titre de l'exercice, versés en avance (part de l'année) et en solde (l'année suivante). La Cnam publie aussi une répartition par axe dont le total diffère légèrement (153,9 M€ en 2023, « hors majoration, hors proratisation », `exercice-coordonne.md`, § 9.5).

**Versements par année civile** : non disponibles. Aucune nature de prestation d'Open DAMIR ne correspond à l'ACI MSP (recherche des natures versées à des structures, par montant, nombre de paiements et calendrier : `exercice-coordonne.md`, § 9.3 ; contrôle refait sur 2025 : aucune nature de plus de 15 M€ non identifiée versée à un exécutant sans profession). L'ACI MSP passe vraisemblablement par un circuit de paiement hors des bases de remboursement.

**Actes des professionnels salariés de la structure.** Depuis l'ordonnance n° 2021-584 du 12 mai 2021, une SISA portant une maison de santé peut salarier des professionnels de santé (moins nombreux que les associés), leurs actes étant facturés aux tarifs conventionnels ; les ordres n'ont pu inscrire ces sociétés qu'après le décret du 18 juillet 2023. Aucune source publique ne chiffre ces actes ; Open DAMIR n'a pas de catégorie d'exécutant « SISA » ou « maison de santé ». Ils sont, dans les comptes de la santé, dans les honoraires de chaque profession, comme ceux des associés libéraux. Montant non chiffrable, vraisemblablement marginal ; rien à intégrer.

### 1.2 ACI CPTS

| Année | Exercice : Open DAMIR, nature 1927 par année de soins | Versements de l'année : Open DAMIR, nature 1927 | IGAS 2026-037R (DCIR, « année de soin », avril 2026) | Cour des comptes, Sénat | CPTS |
|---|---|---|---|---|---|
| 2020 | 13,7 | non lu | — | — | 236 en 2021 (IGAS) |
| 2021 | 47,0 | 24,6 | 36,7 | — | 186 contrats en novembre 2021 |
| 2022 | 106,4 | 88,4 | 80,4 | 105,8 (Cour 2024, p. 72, note 115 : « Le montant global avait atteint 105,8 M€ ») | 416 en ACI fin 2022 |
| 2023 | 139,3 | 129,7 | 130,0 | 121 (Sénat r25-032, p. 6 et 27, chiffre transmis par la Cnam) | 508 signataires |
| 2024 | 182,4 (soldes traités en 2026 manquants) | 183,1 | 149,7 | — | 631 contrats en novembre 2024 |
| 2025 | 151,5 (avances traitées en 2025 seulement) | 214,9 | 175,2 (soldes traités après avril 2026 manquants) | — | 741 (IGAS) |
| Statut | calculé (agrégation de la base publiée, sans hypothèse) | officiel (donnée publiée, agrégée) | officiel | officiel | |

Sources : `sources/open-damir/cpts-annee-soins.tsv` (script `cpts-annee-soins.py`, qui relit les agrégats `natures-AAAA.tsv` déjà conservés ; les totaux par année de traitement retrouvent ceux de `synthese-AAAA.tsv`) ; IGAS, rapport n° 2026-037R, novembre 2026, tableau 6, p. 32 du PDF, et annexe 1, tableau 2, p. 131 (`sources/igas/igas-2026-cpts-financements-extrait.txt`) ; Cour des comptes 2024 et Sénat r25-032 (`exercice-coordonne.md`, § 1.1).

Lecture d'Open DAMIR par année de soins. Pour un forfait, l'année de soins est l'exercice de rattachement : chaque année de traitement mêle l'avance de l'exercice et le solde du précédent (2024 : 133,0 M€ au titre de 2024, 38,0 au titre de 2023, 12,0 d'exercices antérieurs). La série par exercice n'est complète qu'avec le recul : au titre de 2023, 95,4 M€ traités en 2023, 38,0 en 2024, 5,9 en 2025. Estimé : l'exercice 2024 dépasserait 182,4 M€ d'environ 4 % (soldes traités en 2026, d'après l'exercice 2023), soit environ 190 M€ ; l'exercice 2025, avec un an de recul comme 2024 (rapport 182,4 / 133,0), environ 208 M€, et environ 217 M€ à terme.

Confrontation :
- **Cour des comptes 2022** : 105,8 M€ contre 106,4 M€ par exercice dans Open DAMIR (écart 0,6 %) et 88,4 M€ de versements : la Cour donne un montant par exercice.
- **Sénat 2023** : 121 M€, inférieur aux trois autres mesures (130,0 à 139,3) : vraisemblablement un montant arrêté avant les soldes, à la date où la Cnam l'a transmis (2025). Non retenu.
- **IGAS** : inférieure à Open DAMIR par exercice de 10,3 M€ (2021), 26,0 (2022), 9,3 (2023) et 32,8 (2024), alors qu'elle a plus de recul. Le total de l'IGAS est la somme de quatre lignes de taille ; la note du tableau précise qu'« on ne retrouve pas forcément de montant liquidé pour toutes les CPTS signataires ». Hypothèse : les paiements de CPTS non rattachées à une taille (ou d'un autre champ de régimes) sont exclus. Non vérifiable sans la requête de l'IGAS ; les 572 M€ « depuis 2021 » de l'IGAS sont donc un minorant. La série de l'IGAS reste la seule à donner 2025 avec quatre mois de recul.
- **Versements et exercice** diffèrent surtout en 2021 (montée en charge : 24,6 versés contre 47,0 dus) et en 2025 (214,9 versés, dont 49,4 de soldes de 2024).

Champ : nature 1927 « Rémunération CPTS », tous régimes (Open DAMIR est inter-régimes), toutes catégories d'exécutant ; fonctionnement et missions, part fixe et part variable, majoration des CPTS de taille 4 + (avenant 2 de 2022) et mission de crise sanitaire comprises. La répartition entre fonctionnement et missions n'est pas connue au niveau national : seule une estimation déclarative de la DGOS couvre 2020 à 2024 cumulés (fonctionnement 132,7 M€ ; missions 1 à 6 : 125,0 ; 99,0 ; 39,9 ; 24,1 ; 21,4 ; 31,9 ; IGAS, annexe 1, graphique 1, p. 131 ; à manier « avec précaution » selon l'IGAS).

### 1.3 Autres financements des structures (hors ACI)

| Objet | Année | Montant (M€) | Financeur | Source | Statut |
|---|---|---|---|---|---|
| FIR, amorçage des projets de CPTS | 2024 | 7,3 (dont 1,8 à des CPTS ayant signé l'ACI) | ARS (FIR) | Rapport IGAS-IGF sur le FIR (2026), cité par l'IGAS 2026-037R, annexe 1, § 23, p. 133 | officiel (cité) |
| FIR, financements thématiques des CPTS (accès aux soins, prévention) | 2024 | 6,8 | ARS (FIR) | idem | officiel (cité) |
| FIR, structures d'appui aux CPTS (inter-CPTS, fédérations régionales) | 2024 | 2,6 | ARS (FIR) | idem ; versé à ces structures, non aux CPTS | officiel (cité) |
| Ressources des CPTS autres que l'ACI | 2025 | 9,6 % des ressources en moyenne (FIR 6,1 %, cotisations 0,9 %) | divers | IGAS 2026-037R, annexe 1, § 20 à 22, p. 133 (enquête déclarative) | officiel (enquête) |
| FIR accordé aux MSP | 2024 | 27 | ARS (FIR) | QOSD n° 87, réponse au JO du 22 janvier 2025, p. 3 (`exercice-coordonne.md`, § 1.3) | officiel |
| Fonds pour la modernisation et l'investissement en santé, MSP | 2024-2026 | 45 au total | État et Assurance Maladie (FMIS) | idem | officiel |
| Label France Santé (MSP, centres de santé) | à partir de 2026 | financement socle moyen de 50 000 € par structure ; 130 M€ annoncés pour 2 000 structures | Assurance Maladie (avenant 2 à l'ACI MSP, 5 juin 2026) | Presse spécialisée, d'après le Gouvernement (30 octobre 2025) ; hors de la période du modèle | non retenu |

Aucun autre financement de l'Assurance Maladie aux CPTS n'a été trouvé : l'accompagnement au démarrage (fonctionnement versé dès la signature) et la mission de crise sanitaire sont dans l'ACI, donc dans la nature 1927 ; l'amorçage avant signature relève du FIR. Le FIR est un sous-objectif de l'ONDAM, financé pour l'essentiel par l'Assurance Maladie, mais attribué par les ARS : ce n'est pas un versement de l'Assurance Maladie aux structures au sens de la présente note. Pour les MSP, l'aide à l'emploi d'assistants médicaux est versée aux médecins, non à la SISA.

## 2. Ce que le modèle affiche aujourd'hui (version 0.35.1)

| M€ | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---|---|---|---|
| Nœud « Maisons de santé » (CSBM) | 44,8 | 57,5 | 67,2 | 81,5 | 60,9 |
| Nœud « CPTS » (CSBM) | 12,2 | 40,5 | 56,8 | 82,5 | 72,3 |
| Ensemble (ligne DREES « Structures territoriales », plus 11,2 M€ en 2025) | 57,0 | 98,0 | 124,0 | 164,0 | 133,2 |
| ACI MSP au titre de l'exercice (§ 1.1) | 90,3 | 125,4 | 153,5 | 181 | non publié (repère actuel : 181 reconduit) |
| ACI CPTS au titre de l'exercice (§ 1.2) | 47,0 | 106,4 | 139,3 | 182,4 | 151,5 (partiel) |
| Ensemble au titre de l'exercice | 137,3 | 231,8 | 292,8 | 363,4 | — |
| Part comptée dans la CSBM (calculé) | 41,5 % | 42,3 % | 42,3 % | 45,1 % | — |
| Repère actuel des CPTS dans les fiches (versements de l'année) | 24,6 | 88,4 | 129,7 | 183,1 | 214,9 |

Le partage entre les deux nœuds suit le prorata des montants versés retenus par le modèle (MSP par exercice, CPTS par versements) : il mêle deux bases. En 2021, il donne aux CPTS 21 % de l'ensemble (24,6 sur 114,9), contre 34 % par exercice (47,0 sur 137,3).

## 3. Réponse au point `aci-msp-cpts`

Pas de réponse définitive : aucune source publique ne dit où la DREES compte la part des accords qu'elle ne rattache pas aux médecins. Trois éléments nouveaux :
1. **La part rattachée aux médecins est stable**, entre 41,5 % et 45,1 % des montants dus de 2021 à 2024. Une stabilité de cet ordre évoque une clé de répartition fixe plutôt qu'un rattachement au fil des données ; cela renforce l'hypothèse d'une répartition de l'accord entre les professions membres (le reste dans les « contrats et assimilés » des autres professions), sans la démontrer.
2. **Une partie des accords n'est pas dépensée dans l'année** : disponibilités moyennes de 223 k€ par CPTS en 2025, plus 52 k€ de placements (IGAS 2026-037R, p. 34), soit de l'ordre de 200 M€ pour 741 CPTS (calculé, ordre de grandeur, enquête déclarative). Ce n'est pas un argument de classement : la DREES compte les versements, non l'usage qu'en fait la structure.
3. **Le montant de 2022** cité dans le constat (105,8 M€) est confirmé par Open DAMIR (106,4 M€ au titre de l'exercice) : l'écart à expliquer en 2022 est de 133,8 M€ (125,4 + 106,4 − 98, calculé).

La question à la DREES reste nécessaire ; elle peut être précisée : « la ligne "Structures territoriales de santé (CPTS et MSP)" des fiches 11 et 12 représente 42 à 45 % des montants dus au titre de l'ACI MSP et de l'ACI CPTS de 2021 à 2024 ; le reste est-il réparti entre les contrats des autres professions (selon quelle clé), compté en prévention ou en gouvernance, ou hors des comptes ? »

## 4. Proposition d'intégration

**Base annuelle.** Retenir l'exercice pour les deux accords : c'est la seule base disponible pour l'ACI MSP, elle est cohérente avec les comptes de la santé (droits constatés) et le partage entre les deux nœuds ne mêle plus deux bases. Séries : ACI MSP § 1.1 (officiel) ; ACI CPTS par année de soins d'Open DAMIR § 1.2 (calculé), 2024 étant un minorant à 4 % près.

**Où placer les flux, sans double compte.**
- *CSBM* : montants inchangés (ligne DREES et écart « ROSP et contrats », version 0.35.1), seule mesure compatible avec le total publié de la CSBM tant que la DREES n'a pas dit où est le reste ; seul le partage entre maisons de santé et CPTS change (montants par exercice des deux accords). Les fiches affichent, pour chaque nœud, le montant dû au titre de l'exercice, la part comptée dans la CSBM et l'écart.
- *ONDAM* : les deux accords sont des dépenses de l'ONDAM soins de ville (rémunérations forfaitaires ; les forfaits CPTS y sont nommés, CCSS juin 2025, p. 87 ; l'ACI MSP n'y est pas nommé : hypothèse à vérifier). Dans la vue ONDAM, l'assiette du poste « Structures d'exercice coordonné » prendrait les montants exacts des accords (au lieu de la part DREES), les centres de santé restant à leur financement par la Sécurité sociale. Le sous-objectif reste égal à son montant publié : pas de double compte, les autres postes de ville baissent au prorata (environ 200 M€ en 2024, moins de 0,2 % d'un sous-objectif de plus de 100 Md€, calculé). Variante plus précise : montant du poste fixé aux montants exacts (comme les indemnités journalières, `montant_agregat`), le reste du sous-objectif réparti au prorata.
- *DCSi* : rien tant que la DREES n'a pas répondu ; si elle confirme un classement en prévention ou en gouvernance, le reste passerait de l'écart affiché à ces postes.
- *Repères des fiches* : ajouter les financements des ARS (§ 1.3) dans la fiche des CPTS et des maisons de santé, marqués « hors Assurance Maladie » ; garder la Cour, le Sénat et l'IGAS comme repères de contrôle des CPTS.

**Statuts.** ACI MSP : officiel. ACI CPTS par exercice : calculé (somme de lignes de la base publiée) ; 2024 minorant. 2025 : estimé, quelle que soit l'option (§ 7, question 3).

**Point d'écart `aci-msp-cpts`.** Remplacer, dans le constat, le montant de la Cour pour les CPTS (105,8) par la série par exercice, ajouter la part stable de 42 à 45 % et la question précisée du § 3 ; garder la rubrique « à vérifier ».

**Travail de la phase 2 (après arbitrage).** `outils/exercice-coordonne.mjs` (séries `ACI_MSP` et `ACI_CPTS` par exercice, lecture de `cpts-annee-soins.tsv`, partage), `data/consommation.json` (repères), vue ONDAM (`src/` : assiette du poste), `data/ecarts.json`, `data/sources.json` (IGAS : nouvelles pages ; Open DAMIR : nouveau fichier), `data/textes.json` (fiches, sans chiffre écrit), tests (`node --test`, Playwright, axe-core) et captures sur quatre tailles d'écran.

## 5. Sources conservées

- `sources/igas/igas-2026-cpts-financements-extrait.txt` (nouveau) : IGAS, rapport n° 2026-037R, même PDF que `igas-2026-cpts-extrait.txt` (SHA-256 `f1689d13ce3345c5edaf1f60f1c72adb4b8e55021af342dd189e6af922a44427`), pages 4, 32, 131 et 133 du PDF ; SHA-256 de l'extrait `3f7c78abd14a2ab0a82f9139e7333fa08771e8fbb1a5d70e4e36ac8f0baa40eb`.
- `sources/open-damir/cpts-annee-soins.py` et `cpts-annee-soins.tsv` (nouveaux) : nature 1927 par année de soins et année de traitement, à partir des agrégats `natures-2021.tsv` à `natures-2025.tsv`.
- Cour des comptes 2026 (p. 91) et 2024 (p. 72), Sénat r25-032, Cnam (présentations aux commissions paritaires), QOSD n° 87 : extraits déjà conservés (`exercice-coordonne.md`, § 6 et 9.5).

Consultés sans résultat chiffré nouveau : présentations de la Cnam aux 3e et 5e séances de négociation de l'ACI MSP (30 janvier et 3 avril 2025 ; site d'un syndicat de médecins généralistes : barèmes et cas types, pas de bilan) ; recherche des rapports du Sénat et de l'Assemblée nationale sur le PLFSS pour 2027. Non joignables : site de presse relayant les orientations de l'Uncam ; texte de l'avenant 2 à l'ACI MSP sur le site d'un syndicat (refus du mandataire réseau) ; rapport IGAS-IGF sur le FIR sur vie-publique.fr (transfert trop lent, abandonné : ses montants pour les CPTS sont cités par l'IGAS).

## 6. Limites

- L'exercice 2025 n'est publié pour aucun des deux accords ; la série par exercice des CPTS dépend du recul des traitements (dernier fichier Open DAMIR lu : décembre 2025).
- L'écart entre Open DAMIR et l'IGAS n'est pas expliqué ; Open DAMIR est retenu parce qu'il retrouve la Cour des comptes en 2022.
- La part des accords comptée dans la CSBM reste celle de la DREES ; la note ne la rend pas plus exacte, elle rend exact ce qui est affiché à côté.

## 7. Choix à arbitrer par l'auteur

1. **Base annuelle des montants versés** : (a) exercice pour les deux accords (recommandé) ; (b) versements de l'année (impossible pour l'ACI MSP, qui n'a pas de série en versements) ; (c) exercice, avec les versements des CPTS en repère ; (d) autre.
2. **Placement des montants exacts** : (a) CSBM inchangée, montants exacts et écart dans les fiches seulement ; (b) comme (a), plus montants exacts dans la vue ONDAM (recommandé) ; (c) montants exacts dans la CSBM, l'écart étant pris sur d'autres lignes (contraire aux arbitrages 20 et 22) ; (d) autre.
3. **Exercice 2025** : ACI MSP (a) « non disponible » (recommandé), (b) montant de 2024 reconduit (choix actuel), (c) tendance 2023-2024 ; ACI CPTS (a) estimation par le recul de 2024 (environ 208 M€, estimé ; recommandé), (b) série de l'IGAS (175,2), (c) 151,5 M€ connus fin 2025 (minorant) ; (d) autre.
4. **Financements des ARS (FIR)** dans les fiches des maisons de santé et des CPTS, comme repères « hors Assurance Maladie » : (a) oui (recommandé) ; (b) non ; (c) autre.

## 8. Mise en œuvre (phase 2, 8 décembre 2026)

Arbitrages de l'auteur, transmis par la session principale : (1) exercice pour les deux accords ; (2) CSBM inchangée (part DREES, arbitrages 20 et 22 maintenus), seul le partage entre maisons de santé et CPTS change ; montants exacts dans les fiches et dans la vue ONDAM, écart affiché ; (3) exercice 2025 estimé pour les deux accords : ACI CPTS à un an de recul, ACI MSP par tendance (second arbitrage, qui remplace « non disponible », le partage de 2024 reconduit et la part de la CSBM gardée dans la vue ONDAM) ; (4) crédits du FIR des ARS en repères « FIR (ARS), hors ACI », sans flux (le FIR est un sous-objectif de l'ONDAM, financé pour l'essentiel par l'Assurance Maladie) ; (5) question à la DREES reformulée autour de la part stable.

**Exercice 2025 de l'ACI MSP (estimé).** Exercice 2024 multiplié par la dernière croissance annuelle publiée : 181 × 181 / 153,5 = 213,4 M€. Pourquoi la dernière croissance plutôt que la moyenne de 2022 à 2024 (20,2 % par an, 217,5 M€) : la croissance ralentit chaque année (+ 38,9 % en 2022, + 22,5 % en 2023, + 17,9 % en 2024) ; une moyenne surpondère une année plus ancienne et plus rapide. Le nombre de MSP conventionnées (2 800 en 2025 contre 2 247 financées en 2024, Cour des comptes 2026, p. 53 et 91) plaiderait pour davantage, mais les structures récentes perçoivent moins la première année ; l'estimation est donc prudente.

Mise en œuvre :
- `outils/exercice-coordonne.mjs` : `ACI_MSP` (série publiée, 2021 à 2024) et `aciMsp` (exercice manquant estimé par la dernière croissance annuelle) ; `lireCptsExercice` et `aciCpts` (`sources/open-damir/cpts-annee-soins.tsv`, 2025 estimé à un an de recul). Partage de chaque année au prorata des deux montants dus, plafond du complément sur ces montants (299,2 M€ en 2025, non atteint par le complément de 11,2 M€).
- Partage obtenu (part des maisons de santé) : 65,7 % (2021), 54,1 % (2022), 52,4 % (2023), 49,8 % (2024), 50,7 % (2025) ; nœuds de la CSBM : maisons de santé 37,5 ; 53,0 ; 65,0 ; 81,7 ; 67,5 M€, CPTS 19,5 ; 45,0 ; 59,0 ; 82,3 ; 65,7 M€ (total inchangé : 57 ; 98 ; 124 ; 164 ; 133,2 M€).
- Vue ONDAM : l'assiette du poste « Structures d'exercice coordonné » prend les montants dus des deux accords à la place de la part des maisons de santé et des CPTS dans la CSBM ; les centres de santé gardent leur financement par la Sécurité sociale. L'écart est pris sur le poste « Soins de ville non rapprochés », les autres postes sont inchangés et le sous-objectif reste égal à son montant publié. Écart reporté (M€, calculé) : 80,3 ; 133,8 ; 168,9 ; 199,4 ; 288,1 (2021 à 2025). Données : `consommation.ondam.postes[agg_exercice_coordonne].accords` (écrit par `outils/importer-drees.mjs`) ; modèle : `buildOndam` (`src/modele.js`) ; méthode affichée dans la fiche du poste.
- `data/consommation.json`, `reperes` : ACI MSP 2025 estimé ; ACI CPTS par exercice (Open DAMIR, calculé ; 2025 estimé), Cour des comptes et Sénat gardés ; série de l'IGAS (officiel) ; « Maisons de santé : FIR (ARS), hors ACI » (2024, officiel) et « CPTS : FIR (ARS), hors ACI » (2024, calculé : amorçage et financements thématiques).
- `data/ecarts.json`, point `aci-msp-cpts` : constat sur la part stable (41,5 % en 2021, 45,1 % en 2024), montants de 2022 au titre de l'exercice (repris des repères), question reformulée.
- `data/sources.json` : question orale n° 87 (nouvelle source) ; notes de l'IGAS et d'Open DAMIR complétées. `data/textes.json` : fiches de la famille, des maisons de santé, des CPTS et de « Soins de ville non rapprochés », points « Limites » ; `data/nomenclature.json` : bandeau ONDAM.
- Tests : `tests/exercice-coordonne.test.mjs` (montants par exercice et statuts, estimation de 2025, partage, transcription de la série de l'IGAS et des crédits du FIR, part du point d'écart, vue ONDAM) et `tests/totaux.test.mjs` (invariant du reste non rapproché avec les accords). Captures : `docs/captures/exercice-coordonne/` (dont trois vues ONDAM).
