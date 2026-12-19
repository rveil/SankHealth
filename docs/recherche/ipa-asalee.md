# Infirmiers en pratique avancée (IPA) et Asalée — recherche du 19 décembre 2026

Demande de l'auteur : repérer les IPA libérales et les infirmières Asalée, établir leur financement et leur classement dans les comptes de la santé, et proposer une intégration. Phase de recherche seule : rien n'est modifié dans `data/` ni dans l'interface avant validation. Données publiques seulement ; aucune donnée du SNDS (Open DAMIR, données ouvertes, est autorisé).

Extraits conservés : `sources/open-damir/` (section « Infirmiers en pratique avancée » du LISEZMOI, `ipa.py`, `ipa-2021-2025.tsv`), `sources/drees-fiches/cns-2026-ouvrage-infirmiers-extrait.txt`, `sources/asalee/` (LISEZMOI : adresses, pages, empreintes). Les faits marqués « supposé » ne sont pas sourcés.

## 1. IPA libérales

### 1.1 Faits sourcés

- **Natures de prestation.** Deux natures seulement portent un libellé « pratique avancée » dans le lexique d'Open DAMIR (juillet 2021) : 3130 « PRATIQUE AVANCEE INFIRMIER PAI » et 3129 « PRATIQUE AVANCEE INFIRMIER MIP » (`sources/open-damir/lexique-nomenclatures.tsv`). Elles existent déjà dans le lexique de 2021 et dans les remboursements traités en 2021, dont des soins de 2020. Une IPA qui facture des actes infirmiers ordinaires (AMI) n'est pas repérable : la nature d'activité de l'exécutant ne distingue pas la pratique avancée.
- **Montants** (Open DAMIR, année de traitement, toutes années de soins ; `ipa-2021-2025.tsv`) :

| Année | Cabinets (infirmier libéral) : dépense / base / remboursé (M€) | Centres de santé : dépense | Établissements : dépense |
|---|---|---|---|
| 2021 | 0,75 / 0,65 / 0,68 | 0,06 | 0,40 |
| 2022 | 2,67 / 2,40 / 2,39 | 0,26 | 1,63 |
| 2023 | 5,95 / 5,18 / 5,33 | 0,64 | 4,32 |
| 2024 | 10,65 / 9,35 / 9,42 | 1,20 | 7,77 |
| 2025 | 19,10 / 17,03 / 16,72 | 2,33 | 11,43 |

  Remboursé : remboursement de la Sécurité sociale (régimes de base), hors complémentaire santé solidaire (0,16 M€ en cabinet en 2025). La nature MIP pèse peu (0,39 M€ de dépense en cabinet en 2025, 90 261 unités) ; la nature PAI fait l'essentiel.
- **Règles de rémunération.** Avenant 9 à la convention des infirmiers (négocié à partir de février 2022) : forfaits revalorisés « de plus de 20 % », prise en charge ponctuelle de nouveaux patients à la demande du médecin, aide au démarrage étendue à toutes les IPA et portée à 40 000 euros en zone sous-dense (Assurance Maladie, rapport « Charges et produits » pour 2024, p. 183 du PDF, `sources/assurance-maladie-rapports/charges-produits-2024-extrait.txt`). Cour des comptes (2026) : « Un avenant a renforcé, en 2022, les incitations pour intégrer des infirmiers en pratique avancée (IPA) » (`sources/ccomptes/medecin-traitant-2026-extrait.txt`). Les textes de l'avenant 7 (arrêté d'approbation du 30 décembre 2019, qui crée les forfaits) et de l'avenant 9 sur Légifrance n'ont pas pu être lus : contrôle anti-robot du site.
- **Comptes de la santé.** L'édition 2026 ne mentionne pas la pratique avancée (recherche dans le texte intégral de l'ouvrage). La fiche 15 (p. 114 à 116 imprimées, 116 à 118 du PDF) définit les soins infirmiers comme « les dépenses d'infirmières en ville, qu'elles exercent en libéral ou en centre de santé », hors soins de longue durée, ceux-ci étant repérés par les actes AMI, AIS, BSI et AMX et les SSIAD (note 1) ; depuis 2021, les montants viennent du SNDS (annexe 4, p. 244 du PDF). Les forfaits IPA, facturés par un infirmier exécutant et absents de la liste des actes de longue durée, relèvent donc vraisemblablement des soins infirmiers courants, ligne « Soins des infirmières » (supposé, à confirmer).

### 1.2 Intégration proposée

- **Où** : sous-bloc « IPA libérales » dans « Infirmiers (IDE) », sur le modèle des spécialités : membre `ipa` et reste « Autres soins infirmiers ». Champ : cabinets et centres de santé (comme la fiche 15) ; les forfaits facturés par les établissements (11,4 M€ en 2025) restent dans les soins hospitaliers.
- **Montant** : dépense Open DAMIR (cabinets et centres de santé) de l'année, prélevée sur le montant de l'offreur ; écart de champ affiché (année de traitement au lieu de l'année de soins ; dépense préfiltrée au lieu de la consommation de la DREES), jamais absorbé.
- **Statut** : « estimé » (source et champ différents de ceux de la DREES, classement supposé).
- **Financement propre** : part de la Sécurité sociale mesurée dans Open DAMIR (remboursement ÷ dépense : 87,5 % en cabinet en 2025), complémentaires et ménages par différence au prorata de l'offreur, calage sur l'offreur financeur par financeur (méthode des spécialités).
- **Effet** : 0,3 % des soins infirmiers en 2025 (19,1 M€ sur 5 830 M€) ; bloc visible au zoom seulement, sous le seuil d'affichage des membres si celui-ci s'applique.
- **Limites** : IPA salariées (hôpital, centres, structures) : aucune source publique de leur coût (les salaires ne sont pas des prestations) ; seuls les forfaits facturés par les établissements sont visibles dans Open DAMIR. Actes ordinaires des IPA, aide au démarrage et autres aides : non isolables (natures sans libellé IPA).

### 1.3 Questions à la DREES

1. Les forfaits IPA (natures PAI et MIP) sont-ils comptés dans les soins infirmiers courants, ligne « Soins des infirmières », ou ailleurs ?
2. Les aides au démarrage de l'activité des IPA sont-elles dans les « contrats et assimilés » des soins infirmiers ?
3. Les forfaits IPA facturés par les établissements de santé sont-ils dans les soins hospitaliers ?

## 2. Asalée

### 2.1 Faits sourcés

- **Dispositif** : infirmières salariées de l'association Asalée, en cabinet de médecine générale, protocole de coopération autorisé en 2012 (article 51 de la loi HPST), devenu protocole national par arrêté du 1er mars 2021 (IGAS, rapport n° 2024-043R, p. 19-20).
- **Circuit de financement 2021-2025** : subvention de l'Assurance maladie, fondée sur l'article L. 221-1, 9° du code de la sécurité sociale (inséré par la LFSS pour 2018 : la caisse nationale « participe au financement des dispositifs qui organisent le travail en équipe entre professionnels de santé ») ; la caisse nationale prescrit, la CPAM des Deux-Sèvres ordonne et paie (IGAS p. 23 et 72). Forfaits « activité » et « formation » par ETP infirmier, dans un plafond d'ETP (IGAS p. 23, 39-40). Ce n'est ni le FIR (utilisé en 2012-2014, puis pour une aide exceptionnelle de 6,7 M€ de l'État en 2024, IGAS p. 42-43), ni un accord conventionnel interprofessionnel, ni l'article 51 de la LFSS 2018. Historique : FIR 2012-2014, financement national dérogatoire 2015-2018 (IGAS p. 23) ; fonds FIQCS jusqu'en 2017 (Sénat, rapport n° 77 sur le PLFSS 2018, t. II, p. 260 du PDF).
- **Actes** : convention du 13 juin 2019 ; avenants du 19 juillet 2021 (plafond porté à 1 000 ETP) et du 25 mai 2022 (1 200 ETP) ; aucune convention pour 2023 (versements à effectif constant) ; convention du 11 juin 2024 (« plus de 100 millions d'euros », 1 550 ETP) ; avenant du 4 décembre 2024 (premier semestre 2025) ; financement maintenu jusqu'en novembre 2025, cessation de paiement de l'association le 5 mars 2026 (IGAS p. 70 ; réponses ministérielles AN n° 1745 et 2621, JO du 22 avril 2025 ; AN n° 13353, JO du 12 mai 2026).
- **Montants versés par l'Assurance maladie** : 48,420 M€ (2021), 73,790 M€ (2022), 83,055 M€ (2023) (IGAS p. 39-40, tableau 2, d'après la CPAM des Deux-Sèvres) ; 104 M€ en 2024, « soit 98 % des ressources » (page de présentation du rapport de l'IGAS) ; 2025 : non publié.
- **Activité** : 2 004 infirmiers et 9 010 médecins fin 2023 (IGAS p. 5) ; 311 066 patients et 850 113 consultations en 2023 (IGAS p. 44).
- **Comptes de la santé** : aucune mention d'Asalée dans les éditions 2025 et 2026, ni dans le document Méthodes n° 24. Lignes voisines : « Protocoles de coopération entre professionnels de santé » dans les contrats et assimilés des généralistes (25, 37, 42, 47 et 55 M€ de 2021 à 2025) et des spécialistes (9, 15, 24, 36 et 47 M€), édition 2026, p. 92 et 99 du PDF ; nomenclature des rémunérations forfaitaires du SNDS : poste « Subventions aux communautés et structures coopératives » (Méthodes n° 24, p. 56).
- **ONDAM** : aucune mention d'Asalée dans les annexes ONDAM des PLFSS, les rapports de la Commission des comptes ni les rapports de certification consultés.

### 2.2 Ce qui est supposé

- La subvention est vraisemblablement imputée sur l'ONDAM soins de ville (dépense de l'Assurance maladie pour la ville, hors FIR) : supposé.
- Elle pourrait figurer dans la CSBM (contrats et assimilés des médecins ou des infirmiers, ou « subventions aux communautés et structures coopératives »), dans la prévention institutionnelle, ou hors champ : non tranché. La ligne « Protocoles de coopération » (généralistes et spécialistes : 34 M€ en 2021, 83 M€ en 2024) n'égale pas les versements à Asalée (48 M€ en 2021, 104 M€ en 2024) ; elle peut en contenir une partie, ou d'autres protocoles : déduction, non sourcée.

### 2.3 Intégration proposée

- **En attendant la réponse de la DREES** : repère hors flux, sans prélèvement sur aucun bloc. Point de la page « Écarts et incohérences », rubrique « Données non disponibles en ligne » : montants versés à Asalée (2021 à 2024, statut officiel, source IGAS), classement inconnu dans la CSBM et l'ONDAM, ligne « Protocoles de coopération » des comptes en regard ; mention dans la fiche des généralistes (exercice coordonné) et dans celle des infirmiers.
- **Si la DREES confirme un poste** : sous-bloc « Infirmières Asalée » dans ce poste (par exemple les contrats et assimilés des généralistes), montant officiel (IGAS) prélevé sur ce poste, financement 100 % Sécurité sociale, écart avec la ligne publiée affiché.
- **2025** : montant non publié ; la série s'arrête à 2024 tant qu'il manque (aucune estimation).

### 2.4 Questions à la DREES, à la DSS et à la caisse nationale

1. La subvention à Asalée est-elle dans la dépense courante de santé ? Si oui, dans quel poste (contrats et assimilés des généralistes, « Protocoles de coopération » ; soins infirmiers ; prévention institutionnelle ; autre) ? Sinon, depuis quand est-elle hors champ ?
2. Les indemnités versées par l'association aux médecins (environ 15 % des subventions 2019-2022, IGAS p. 6) sont-elles comptées à part ?
3. Sur quel sous-objectif de l'ONDAM la subvention est-elle imputée ? L'aide de 6,7 M€ de 2024 relève-t-elle du FIR ?
4. Quels montants ont été versés en 2024 et en 2025 (aide exceptionnelle de trésorerie comprise) ?

## 3. Accès

Refus du site (contrôle anti-robot) : ameli.fr, assurance-maladie.ameli.fr, legifrance.gouv.fr. Refus du proxy de l'environnement : www2.assemblee-nationale.fr, www.asalee.org (non nécessaire). Les PDF de la DREES ont été obtenus par l'outil de lecture de pages web.

## 4. Mise en œuvre (décisions de l'auteur du 19 décembre 2026)

- **IPA** : membre `ipa` (« IPA libérales ») de l'offreur `ide`, au zoom, avec un reste « Autres soins infirmiers » ; groupe écrit par `outils/importer-ipa.mjs` (règle « montants » de `src/niveaux.js`). Champ retenu : forfaits exécutés en cabinet de ville seulement. Les forfaits facturés par les centres de santé ne sont pas prélevés sur IDE : l'offreur IDE est déjà diminué de la part des centres de santé, qui forment leurs propres blocs (structures d'exercice coordonné) ; ils sont signalés dans la méthode du sous-bloc, comme ceux des établissements. Statut « estimé » ; Sécurité sociale mesurée (Assurance maladie et complémentaire santé solidaire). Texte de fiche marqué `a_valider` ; avenants 7 et 9 cités par leur titre (registre : `jo_infirmiers_avenant7`, `jo_infirmiers_avenant9`, sans adresse ni consultation) ; rapport « Charges et produits » pour 2024 (`cnam_charges_produits_2024`).
- **Asalée** : point `asalee-financement` de `data/ecarts.json`, rubrique « Données non disponibles en ligne » : montants de l'IGAS 2021 à 2023 (rapport) et 2024 (page de présentation), statut officiel ; circuit de financement en une phrase ; classement non publié ; ligne « Protocoles de coopération » de 2024 en regard. Relié aux fiches des généralistes et des infirmiers par ses blocs ; aucun prélèvement. Rien sur l'arrêt du financement.
- **Glossaire** : entrées « IPA » et « Asalée ».

