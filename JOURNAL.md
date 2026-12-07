# Journal des versions

Reconstitué à partir de l'historique git. La version courante est dans `data/site.json` ; la procédure de publication est dans `docs/mise-a-jour.md`. Les versions 0.2.0 ont été numérotées en parallèle par trois branches de travail (lots 1, 2 et 4), puis réunies en 0.3.0 et 0.4.0.

## 0.16.0 — 7 décembre 2026

Démo enrichie et animée, et vidéo de présentation, à la demande de l'auteur (« montrer plus de fonctionnalités, animer les boutons à cliquer à chaque étape, faire un zoom sur « Explorer », voire une vidéo de présentation, accessible à côté du bouton « Démo » »).

- **Démo en douze étapes** (sept auparavant) : aux sept vues existantes s'ajoutent « Explorer » (recherche et questions), la fiche d'un nœud, la vue isolée (« N'afficher que ses flux »), « Détailler » avec le fil d'Ariane (niveau 2 des CHU et CHR), la comparaison d'années et « Partager ». L'ancienne étape finale « À vous » devient celle du partage. Textes à gabarits, sans chiffre écrit en dur ; nouvelles variables `{mk}`, `{chu_chr}`, `{aphp}`.
- **Commande mise en évidence à chaque étape** : un halo animé entoure la commande qui produit la vue, une flèche « À essayer » la désigne, la commande reste utilisable (le calque ne capte aucun clic). La démo ouvre au besoin le volet « Affichage » ou « Filtres » et le referme à l'étape suivante ; le menu « Partager » n'est pas ouvert (il recouvrirait la carte) : son bouton est désigné. Mouvement réduit : anneau fixe, sans animation. La commande est aussi nommée dans le texte de la carte (« À essayer : … »), annoncé aux lecteurs d'écran ; le halo est masqué aux lecteurs d'écran. Les étapes désignent leur commande par un identifiant (`cible`, registre `src/interface/reperes.js`).
- **Zoom sur « Explorer »** : une étape ouvre la fenêtre, met en évidence le champ de recherche, y saisit « kiné » lettre à lettre, puis l'efface et met en évidence la rubrique « Questions ». Pendant la démo, « Explorer » et la fiche s'ouvrent en fenêtre flottante (sans voile ni piège à focus) : la carte, « Suivant » et les flèches du clavier restent utilisables ; Échap ferme la fenêtre.
- **Vidéo de présentation** : bouton « Vidéo » à côté de « Démo » (adresse `?panneau=video`), fenêtre avec lecteur, sous-titres WebVTT (textes des étapes), lien de téléchargement, sans lecture automatique ; fichiers dans `assets/video/`, servis par le site. Produite par `node outils/video-demo.mjs` (Playwright, `recordVideo`, 1280 × 720, ffmpeg VP9), procédure dans `docs/mise-a-jour.md` § 6. VIDEO_FICHE
- **Technique** : étape de la démo qui peut ouvrir une fenêtre (`etat.panneau`) ; serveur local avec lecture par morceaux (vidéo) ; `data/video.json` ; `outils/captures-demo.mjs`.
- **Tests** : commande désignée connue et nommée pour chaque étape ; halo autour de la commande, atteignable, dans la hauteur de l'écran, à l'ordinateur et au téléphone ; mouvement réduit ; saisie progressive et rubrique « Questions » ; fenêtres flottantes ; axe-core de chaque étape dans les deux styles et de la fenêtre de la vidéo ; fichiers de la vidéo (poids, en-tête, sous-titres fidèles aux textes sans leurs chiffres).
- **À valider par l'auteur** : les textes des cinq nouvelles étapes et les formulations « À essayer » de chaque étape ; le choix des CHU et CHR pour montrer le niveau 2 ; le rythme et la durée de la vidéo.

## 0.14.0 — 7 décembre 2026

ESPIC isolés dans la vue par défaut, à la demande de l'auteur (options A et B de sa question sur les ESPIC et les CLCC).

- **Famille « ESPIC, privé non lucratif (dont CLCC) »** (`agg_espic`) : les ESPIC quittent la famille des hôpitaux publics, renommée « Hôpitaux publics » (CHU et CHR, centres hospitaliers). En 2024 : 80,0 Md€ pour les hôpitaux publics, 13,5 Md€ pour les ESPIC (dont CLCC 22,5 %), 27,2 Md€ pour les cliniques. Le poste « soins hospitaliers publics » de la DREES (p11000) couvre les deux familles et ne publie que leur somme : chacune est désormais estimée (hachurée), leur somme reste le poste publié. Le niveau 2 (CLCC et autres ESPIC) s'ouvre par « Détailler » sur la famille.
- **ONDAM inchangé** : le poste « Établissements publics et ESPIC » (renommé, ESPIC déjà compris) réunit les deux familles (`regroupements`) ; montants et statuts identiques à la version 0.13.0.
- **Fiche « Hôpitaux publics »** : la décomposition par organisme ne compte plus les CLCC ni les autres ESPIC ; son montant est la somme estimée des CHU-CHR et des centres hospitaliers. L'écart de champ des produits ATIH est comparé au poste p11000 entier, et la fiche le dit (« pour le poste « Soins hospitaliers publics » de la CSBM (hôpitaux publics et ESPIC) ») au lieu de « pour le nœud ».
- **Parts annuelles de l'ATIH (option A) : lacune**. La note de l'ATIH sur l'exercice 2023 (publiée le 15 janvier 2026) a changé de format : elle ne publie plus le tableau « Champ complet » par catégorie d'établissement ni le partage entre public et privé non lucratif. La note sur 2024 n'est pas en ligne. Les parts de 2022 restent appliquées à toutes les années. Unicancer ne publie pas non plus de montant financier agrégé des CLCC (rapports d'activité 2023 à 2025 consultés ; seul le volume d'achats mutualisés de sa centrale y figure) : la part des CLCC reste celle de 2022. Seul le total 2023 des produits versés par l'assurance maladie (86,0 Md€, 1 209 établissements) est repris : il prolonge jusqu'en 2023 l'écart de champ avec le financement par la Sécurité sociale du poste p11000 (86,0 Md€ également, écart de −0,01 Md€).
- **Réutilisation** : mentions légales de l'ATIH recopiées dans `sources/atih/LISEZMOI.md` (téléchargement gratuit sous réserve de mentionner l'origine, de ne pas modifier, de ne pas faire d'usage commercial) ; extraits conservés sans modification ; articulation avec le CRPA à faire valider par un juriste.
- **Textes** : visite guidée (hôpitaux publics et ESPIC cités séparément), guide (exemples de familles et fil d'Ariane), panneau « Limites », documentation de l'architecture.
- **Tests** : familles du niveau 0, statut estimé des deux familles et somme égale au poste, fiche des hôpitaux publics sans ESPIC, famille ESPIC renvoyant à son offreur, transcription du total ATIH 2023.

## 0.13.0 — 7 décembre 2026

CHU et CHR : deux CHU de plus, et les lacunes des grands CHU documentées, à la suite de la demande de l'auteur de collecter les plus gros CHU manquants.

- **CHU de Bordeaux** (2021 à 2025) : total des produits toutes activités confondues de ses comptes financiers 2022, 2023 et 2025 (ligne « 5- TOTAL DES PRODUITS ( I+III+V ) » de l'état CR) ; chaque exercice de 2021 à 2024 figure dans deux comptes, avec le même montant au centime ; la page de 2023, numérisée, est lue sur son image, conservée. Part dans les recettes des hôpitaux publics : 1,47 % en 2024.
- **CHU de Montpellier** (2021 à 2024) : son compte financier n'est plus en ligne après 2019 ; total des recettes d'exploitation imprimé par sa plaquette « chiffres clés » (1 074 à 1 267,5 M€), égal à la somme de ses trois titres, présentation du compte de résultat principal (budgets annexes vraisemblablement exclus : part un peu minorée, signalée). Part : 1,18 % en 2024.
- Avec l'AP-HP et sept CHU isolés, « Autres CHU et CHR » représente 51 % de l'offreur en 2024, contre 58 % en version 0.12.0.
- **Lacunes** : Toulouse, Strasbourg, Nantes, Rennes, Nancy, Rouen, Grenoble et Tours ne publient ni compte ni rapport financier sur leur site (Rennes : site non joignable, constat par recherche web). Les plaquettes de Strasbourg (2021 et 2022) et de Nancy (2025) ne sont pas reprises (trop peu d'années, choix de l'auteur). Les 16 autres CHR ne sont pas recherchés.
- **Réutilisation** (choix de l'auteur) : les mentions légales de Bordeaux réservent les droits de reproduction, y compris des documents téléchargeables ; celles de Montpellier n'autorisent qu'une réutilisation non commerciale, avec l'origine et la date. Les montants sont repris avec citation de la source ; les clauses sont recopiées dans `sources/chu/LISEZMOI.md`, et leur articulation avec le régime de réutilisation des informations publiques (CRPA, art. L321-1 et suivants) reste à faire valider par un juriste.
- **Code et tests** : une plaquette peut porter son total imprimé (`total`), contrôlé contre la somme de ses titres ; libellés des mesures des plaquettes génériques ; synonymes de recherche des deux CHU.

## 0.12.0 — 7 décembre 2026

Niveau fin de l'offre de soins : CHU isolés et quatrième groupe de cliniques, à la suite des arbitrages de l'auteur sur la version 0.11.0 (rupture de série des MEP en 2024 acceptée, chiffre d'affaires des cliniques de la DREES comme dénominateur, exercice de Ramsay Santé non recalé).

- **CHU et CHR** : cinq CHU sont isolés d'après leurs propres publications, en plus de l'AP-HP. AP-HM (2021 à 2025), CHU de Lille et de Nice (2021 à 2024), CHU Dijon Bourgogne (2022 à 2024) : total des produits toutes activités confondues (ligne « 5- TOTAL DES PRODUITS ( I+III+V ) » de l'état CR du compte financier, ou du compte de résultat reproduit par le rapport financier pour Dijon). Hospices civils de Lyon (2021 à 2025) : leur compte financier n'est pas publié ; somme des catégories du graphique « Recettes » de leur plaquette annuelle « chiffres clés », arrondies au million d'euros, de périmètre non précisé. Chaque montant est rapporté aux recettes totales de l'ensemble des hôpitaux publics publiées par la DREES dans la même fiche que les poids de l'AP-HP et des autres CHR (94,1 Md€ en 2021, 98,0 en 2022, 103,6 en 2023, 107,1 en 2024) : en 2024, HCL 2,25 %, AP-HM 1,68 %, Lille 1,65 %, Nice 0,81 %, Dijon 0,79 %. Cette part est rapportée, comme celle de l'AP-HP, à la somme des poids de l'AP-HP et des autres CHR ; le reste forme « Autres CHU et CHR » (58 % de l'offreur en 2024). Contrôle sur l'AP-HP : la même méthode donne 9,3 % en 2022 et 9,2 % en 2023, contre 9,2 % et 9,1 % publiés ; le total des produits d'un compte financier est un peu plus large que les recettes au sens de la DREES. Parts estimées (autre champ que la CSBM), parts 2024 reportées en 2025 ; les montants dans le champ de chaque source sont affichés. Deux pages numérisées (Lille 2022, Dijon 2024) sont lues sur leur image, conservée. Les 26 autres CHR, Dijon en 2021 et Lille, Nice et Dijon en 2025 restent des lacunes.
- **Cliniques privées** : **Almaviva Santé** est ajouté pour 2023 et 2024, d'après ses déclarations de performance extra-financière (558 et 603 M€ de chiffre d'affaires). Le montant comprend les établissements du Canada, dont la part n'est pas publiée : la part (3,1 % et 3,3 % du chiffre d'affaires des cliniques) est un majorant, signalé, et la mesure est libellée « chiffre d'affaires du groupe (Canada compris) ». Pas de document pour 2021 et 2022 ; le rapport de durabilité 2025 décrit le groupe après ses acquisitions de 2026 : non repris.
- **Code** : un groupe de niveau 2 peut nommer son reste (`libelle_autres`, `court_autres`) ; type d'organisme `etablissement` pour les CHU isolés, rattachés aux autres CHR par `detail_de` (hors de la somme du nœud) ; synonymes de recherche des cinq CHU.
- **Sources** : quinze documents des CHU (comptes et rapports financiers, plaquettes des HCL ; extraits, images, adresses et empreintes dans `sources/chu/LISEZMOI.md`) et deux d'Almaviva Santé (`sources/groupes-cliniques/LISEZMOI.md`) ; documents publics sans licence, repris avec citation de la source ; recettes des hôpitaux publics ajoutées aux extraits des fiches de la DREES ; registre `data/sources.json` complété.
- **Tests** : transcription de chaque montant des CHU sur la ligne du total des produits, dans la colonne de l'exercice ; montants de la plaquette des HCL ; empreintes des images ; parts recalculées et inférieures au poids des autres CHR.
- **Arbitrages de l'auteur** (après publication) : recettes de la plaquette des HCL retenues en l'absence de compte financier publié ; valeurs lues sur l'image des pages numérisées (Lille 2022, Dijon 2024) acceptées ; Almaviva Santé conservé avec son périmètre de groupe, Canada compris, sa part restant un majorant.

## 0.11.0 — 7 décembre 2026

Niveau fin de l'offre de soins : séries 2021 à 2025 pour les médecins et premiers groupes de cliniques, à la suite des arbitrages de l'auteur sur la version 0.10.0.

- **Médecins spécialistes** : les dix spécialités sont renseignées de **2021 à 2025**. Pour 2021 à 2023, tableau 3 de la fiche 5 des comptes de la santé (édition 2024) ; pour 2024, tableau 2 de la fiche 5 (édition 2025). La structure de chaque édition est calculée dans son total, diminué des lignes que l'édition 2026 ne compte pas parmi les soins des spécialistes (imagerie, anatomo-cytopathologie, stomatologie, spécialités non classées), puis appliquée au total de l'édition 2026 : le total comparable 2024 égale celui de l'édition 2026 (11 255 M€) ; ceux de 2021 à 2023 le dépassent de 2,0 à 2,6 % (révisions et dépenses de prévention, détaillées dans `raccord_editions`). La chirurgie orthopédique n'est pas isolée dans l'édition 2025 : sa part 2023 est reportée en 2024 (signalé). Nomenclature propre à chaque édition, rappelée dans la note de chaque montant.
- **Médecins généralistes** : médecins à expertise particulière (MEP) et autres de **2021 à 2023**, d'après les honoraires des médecins libéraux de l'Assurance Maladie (data.ameli.fr, licence ODbL), dépassements compris : MEP 8,1 %, 7,5 % et 7,0 % des honoraires des deux types. Autre champ que les comptes de la santé : montants rapportés estimés (`meme_champ: false` sur la part) et rupture de série en 2024 (5,4 % des soins dans les comptes de la santé, contre 6,5 % des honoraires la même année), signalée dans la méthode.
- **Rapprochement des honoraires de l'Assurance Maladie et des comptes de la santé** (écarts affichés, jamais répartis) : pour les généralistes en 2025, les soins en cabinet libéral des comptes de la santé (11 445 M€) moins la prise en charge des cotisations (722 M€) donnent 10 723 M€, contre 10 558 M€ d'honoraires (écart de 1,5 %) ; à l'échelle du nœud, qui compte aussi les contrats et forfaits, les cotisations et les centres de santé, les honoraires sont inférieurs de 0,5 à 1,5 Md€ selon l'année. Pour les spécialistes, les honoraires dépassent le nœud de 3,3 à 4,0 Md€ selon l'année, l'activité en clinique étant comptée par les comptes de la santé dans les soins hospitaliers privés. En 2025, une fois retirés les radiologues, médecins nucléaires, pathologistes et stomatologues, il reste 16,9 Md€ d'honoraires contre 17,4 Md€ de soins de spécialistes en ville et de rémunérations en clinique (fiches 9 et 12), écart de 2,6 %. Les spécialités ne sont pas reprises de ce jeu (répartition trop différente : anesthésistes-réanimateurs, 8,9 % des honoraires contre 2,9 % des soins de ville).
- **Cliniques privées** : trois groupes, **Ramsay Santé, Elsan et Vivalto Santé**, mesurés par le chiffre d'affaires France qu'ils publient (documents d'enregistrement universel, déclarations de performance extra-financière, rapports de durabilité), rapporté au chiffre d'affaires de l'ensemble des cliniques à but lucratif (DREES, *Les établissements de santé*, édition 2026, fiche 26 : recettes × part du chiffre d'affaires) : en 2024, Ramsay Santé 18,5 %, Elsan 17,4 %, Vivalto Santé 8,2 %. Ramsay Santé clôt son exercice au 30 juin ; Elsan et Vivalto Santé publient des montants arrondis à 0,1 Md€ ; Vivalto Santé n'est renseigné qu'en 2023 et 2024. Parts 2024 reportées en 2025, faute de chiffre d'affaires des cliniques publié pour 2025. Le chiffre d'affaires des cliniques est inférieur de 8,3 à 8,8 Md€ aux soins hospitaliers privés de la CSBM, qui comprennent les honoraires des praticiens libéraux (7,1 Md€ de rémunérations en 2025, fiche 9) : écart de champ affiché. Almaviva Santé reste une lacune (aucun document lu).
- **CHU et CHR** : contenu de « Autres CHR » vérifié. La fiche 25 compte 1 établissement pour l'AP-HP et 31 autres CHR ; l'annexe 2 de la même édition indique que « 31 des 32 CHR sont des CHU ». Les Hospices civils de Lyon et l'AP-HM sont donc dans cette catégorie ; aucune liste nominative n'a été consultée.
- **Règle de réutilisation** (arbitrage de l'auteur) : un document public sans licence est repris avec la citation de sa source. Elle s'applique au compte financier de l'AP-HP et aux documents des groupes de cliniques (`sources/aphp/LISEZMOI.md`, `sources/groupes-cliniques/LISEZMOI.md`).
- **Code** : type d'organisme `groupe_etablissements` (rubrique « Groupes de cliniques privées » d'« Explorer ») ; une part peut porter `meme_champ: false` et `champ_court` (autre source que les autres années : hypothèse de champ rétablie pour cette année) ; écart de champ `ecart_champ_assurance_maladie`.
- **Sources** : fiches 5 des comptes de la santé 2024 et 2025, fiche 9 de l'édition 2026, fiche 26 et annexe 2 de l'édition 2026 des *Établissements de santé* (Licence Ouverte 2.0) ; onze documents des groupes de cliniques (extraits, adresses, empreintes dans `sources/groupes-cliniques/LISEZMOI.md`) ; registre `data/sources.json` complété.
- **Tests** : transcription de chaque valeur dans son extrait, à la page citée (éditions des comptes de la santé, honoraires de l'Assurance Maladie à 2 € près, chiffres d'affaires des groupes et fiche 26), raccord des éditions, parts des membres et écarts de champ.

## 0.10.0 — 7 décembre 2026

Niveau fin de l'offre de soins : première série de composantes sourcées (sources publiques de la DREES).

- **CHU et CHR** se détaillent en **AP-HP** et **autres CHU et CHR** (31 centres hospitaliers régionaux hors AP-HP) : poids dans les recettes de l'ensemble des hôpitaux publics, publiés par la DREES (*Les établissements de santé*, éditions 2023 à 2026, tableau « Excédent ou déficit des hôpitaux publics ») pour 2021 à 2024 (9,2 % et 29,5 % en 2021 et 2022 ; 9,1 % et 29,7 % en 2023 ; 9,2 % et 29,8 % en 2024), rapportés à leur somme puis appliqués au montant de l'offreur. Poids 2024 reporté en 2025 (signalé), montants estimés (autre champ que la CSBM). Pour l'AP-HP, le compte financier 2023 (aphp.fr, page 10 du PDF) donne en outre une mesure dans son champ : total des produits toutes activités confondues, 9,084 Md€ en 2022 et 9,527 Md€ en 2023 (statut officiel, non rapporté au nœud : champ plus large que les produits d'assurance maladie). Les Hospices civils de Lyon, l'AP-HM et les autres CHU restent dans « Autres CHU et CHR » : lacune documentée.
- **Médecins spécialistes** : dix spécialités (ophtalmologie, cardiologie et médecine vasculaire, radiothérapie, gynécologie, psychiatrie, ORL, pédiatrie, dermatologie, chirurgie orthopédique, anesthésie-réanimation) pour **2025**, d'après le tableau 2 de la fiche 12 des comptes de la santé (édition 2026), et imagerie pour 2021 à 2025 (poste p22200). Le montant est observé dans le champ de l'offreur (statut calculé) ; la répartition de ses financements reste celle de l'offreur (flux estimés). Avant 2025, seule l'imagerie est isolée. Le détail par spécialité de l'édition 2025 (données 2024) n'est pas repris : champ et nomenclature différents (11 830 M€ contre 11 255 M€ pour 2024 dans l'édition 2026, écart expliqué par l'anatomo-cytopathologie, la stomatologie et les spécialités non classées, 575 M€ au total).
- **Médecins généralistes** : hors MEP et médecins à expertise particulière (MEP, 5,5 % des soins en 2025) pour **2024** (édition 2025) et **2025** (édition 2026), tableau 4 des fiches des comptes de la santé. Le total 2024 de l'édition 2025 (11 283 M€) diffère de celui de l'édition 2026 (11 391 M€) : écart de champ affiché, part appliquée au montant de l'édition 2026.
- **Cliniques privées** : toujours sans composantes. Aucune publication des groupes (Ramsay Santé, Elsan, Vivalto Santé, Almaviva Santé) n'a pu être consultée sur les hôtes accessibles depuis l'environnement de travail ; les chiffres rencontrés par recherche ne sont ni cités dans leur document d'origine ni dans un champ comparable. Lacune documentée (`cliniques_groupes`).
- **Honoraires de l'Assurance Maladie** (`data.ameli.fr`, licence ODbL), consultés le 7 décembre 2026 mais **non repris** : leur champ (honoraires totaux des libéraux, dépassements compris) diffère de celui du nœud (21,5 Md€ pour l'ensemble des spécialistes en 2025, contre 11,8 Md€ de soins hors imagerie dans les comptes de la santé), et leur répartition aussi (anesthésistes-réanimateurs : 8,9 % contre 2,9 %). Les mêler à la série 2025 de la DREES créerait une rupture entre 2024 et 2025 ; les retenir seuls ferait perdre la mesure observée dans le champ du nœud. Extrait, empreintes et conditions de réutilisation dans `sources/assurance-maladie-honoraires/LISEZMOI.md`. Lacunes `ms_specialites_2021_2024` et `mg_mep_avant_2024` maintenues, motif réécrit ; arbitrage laissé à l'auteur.
- **Code** : type d'organisme `specialite` ; `meme_champ` sur l'organisme et sur le groupe (montant observé sans hypothèse de champ, flux estimés) ; `detail_de` (une ligne qui détaille une catégorie déjà comptée n'entre pas dans la somme du nœud) ; groupes de niveau 2 écrits par `outils/importer-organismes.mjs --ecrire` (`groupesFins`). L'ancien lien `entite=aphp` ouvre la composante « AP-HP » de « CHU et CHR ».
- **Sources** : sept fiches de la DREES (extraits de pages, adresses, dates et empreintes dans `sources/drees-fiches/LISEZMOI.md`), publiées sous Licence Ouverte 2.0 (Etalab) ; compte financier 2023 de l'AP-HP (`sources/aphp/LISEZMOI.md`) : aucune licence relevée dans les pages lues, conditions de réutilisation à faire valider ; registre `data/sources.json` complété.
- **Tests** : transcription de chaque valeur dans l'extrait à la bonne page, parts qui redonnent les montants des fiches, écarts de champ, groupes de `consommation.json` identiques à ceux de l'import, absence de montant inventé pour les poids publiés seuls.

## 0.9.0 — 7 décembre 2026

Offre de soins : trois niveaux de détail cohérents.

- **Niveau 1 homogène** : la colonne détaillée des offreurs ne mêle plus un organisme (l'AP-HP) et des types d'établissements. L'AP-HP rejoint « CHU et CHR », et « Autres établissements publics », catégorie que l'ATIH ne distingue pas, rejoint « Centres hospitaliers ». Le poids de chacun des trois groupes hospitaliers publics (CHU et CHR, centres hospitaliers, ESPIC) est la part de son groupe dans les produits d'assurance maladie de l'ATIH (2022) : le partage interne sans source du prototype disparaît. Les montants des deux nœuds réunis égalent la somme des anciens (par exemple, en 2025, CHU et CHR : 34,5 Md€ ; centres hospitaliers : 47,7 Md€) ; les totaux par poste et par financeur ne changent pas.
- **Niveau 2** (`detail_offreurs` de `data/consommation.json`, `src/niveaux.js`) : dans la vue isolée d'un offreur, « Détailler » le remplace par ses composantes, et un nœud « Autres » porte le reste éventuel (au plus douze nœuds). Composantes disponibles : centres hospitaliers par tranche de produits et ESPIC (CLCC, autres), d'après les parts de l'ATIH appliquées à la CSBM (estimation) ; médecins spécialistes (imagerie, autres soins), autres auxiliaires médicaux (orthophonistes, orthoptistes, pédicures-podologues, autres) et transports (ambulances et VSL, taxis), d'après les sous-postes des comptes de la santé de la DREES (montants publiés, sommés ou ajustés ; partage complémentaires et ménages des transports estimé). Les emplois d'une composante reprennent le profil de son offreur (hypothèse signalée). Groupes prévus, en attente de données : AP-HP et grands CHU, groupes de cliniques, généralistes à exercice particulier, spécialités médicales (lacunes de `data/organismes.json`).
- **Navigation** : fil d'Ariane dans le bandeau de l'entité (famille › type › composante) pour remonter d'un niveau ; dans la vue isolée, la colonne des offreurs est au niveau de l'entité (une famille reste un seul nœud, sauf si elle est détaillée) ; un seul bandeau en vue isolée, au lieu des bandeaux « Vue filtrée » et « Vue centrée » superposés ; paramètre d'adresse `detailler=1`. « Explorer » liste les composantes sous leur offreur ; leur ligne ouvre la vue isolée et détaillée de l'offreur. Fiche d'une composante : méthode du montant, organisme de rattachement, hypothèse sur les emplois.
- **Liens** : les adresses de la version 0.8.0 restent valides ; `entite=aphp` ouvre « CHU et CHR », `entite=autres_pub` « Centres hospitaliers » (`anciens_offreurs`).
- **Correction** : une famille isolée alors que les offreurs étaient détaillés dans les réglages affichait tout le diagramme ; elle est désormais représentée par ses types.
- **Tests** : sommes conservées à chaque niveau (toutes années, CSBM et DCSi, financeurs détaillés ou non), « Autres » égal au reste et plafond de nœuds (jeux fictifs), adresse, navigation dans le navigateur, accessibilité (WCAG 2.1 AA) et absence de défilement de la vue détaillée.

## 0.8.0 — 7 décembre 2026

Page d'accueil repensée et démo, à la suite de la relecture du site par l'auteur.

- **Trois niveaux de commandes**, une vingtaine visibles à l'arrivée au lieu d'une quarantaine. Toujours visibles : le périmètre (les cases CSBM, ONDAM et DCSi, qui portent leur montant, sont le sélecteur), l'année, « Explorer » et « Démo ». Dans deux volets repliés à l'arrivée, qui s'ouvrent séparément : « Affichage » (détail, couleurs, comparaison, style) et « Filtres » (financeur, destination, profession) ; chaque bouton compte ses réglages modifiés. Dans le menu « Partager » : copie du lien, exports SVG, PNG et CSV, mode présentation.
- **Étiquettes des filtres actifs** dans la barre d'outils, volet ouvert ou replié : un clic retire le filtre ou la comparaison.
- **Un seul écran** : le diagramme occupe la hauteur restante de la fenêtre ; sur un écran d'ordinateur portable, titre, indicateurs, diagramme, légende et pied tiennent sans défilement. La légende est repliée sur une ligne (symbole des estimations et sources toujours visibles) et se déplie avec la note méthodologique ; l'aide des gestes passe dans une fenêtre « ? ».
- **Alignements** : le diagramme part de la marge de la page, y compris quand il est réduit (volet déplié, tablette, téléphone) ; chaque titre de colonne part du bord de ses nœuds ; les cases de la bande des indicateurs ont les mêmes lignes ; la note méthodologique est alignée à gauche.
- **Démo** : une lecture unique de sept vues commentées (qui paie, qui est payé, où va l'argent, filtres, périmètres), lancée par le bouton « Démo » ou par l'adresse terminée par `?demo`, avec les flèches du clavier. La carte de lecture se range à côté du diagramme sans le recouvrir.
- **Questions** : les parcours par profil de lecteur (décideur public, professionnel de santé, grand public averti) sont remplacés par huit questions proposées en tête d'« Explorer », qui ouvrent chacune la vue qui y répond. Les liens des anciens parcours ouvrent la démo.
- **Sans changement** : les données, les montants et l'adresse des vues (les liens déjà partagés restent valides).
- **Tests** : l'instabilité des tests dans un navigateur est expliquée et corrigée. Après un changement de mise en page (mode présentation, volet), la zone du diagramme change d'abord et le dessin suit à l'image suivante ; le test du mode présentation mesurait parfois la taille des textes entre les deux. Les tests attendent désormais le redessin (`dessinAJour`, `tests/navigateur.mjs`) ; le test du zoom à la molette attend la borne au lieu d'un délai fixe.

## 0.7.0 — 6 décembre 2026

Lot 5, organismes.

- **Lecture par organisme** : fiches des nœuds (Sécurité sociale, organismes complémentaires, offreurs hospitaliers) avec une rubrique « Par organisme » (montant dans le champ de la source, part, montant rapporté, statut, sources) ; fiche d'organisme adressable (`entite=org.<identifiant>`) ; rubrique « Organismes » de l'index « Explorer » et synonymes de recherche (CPAM, MSA, mutuelle, prévoyance, CLCC, AP-HP, CHU, AME…).
- **Écart de champ** : l'écart entre le total de la source et le montant du nœud est affiché sous chaque décomposition, jamais réparti ; un organisme sans montant porte la mention « non publié à cette maille » ou « source non consultée ».
- **Données** (`data/organismes.json`, produit par `outils/importer-organismes.mjs`) : charges de la branche maladie par régime et reste du régime général (CCSS, 2021 à 2025), caisses (assurance maladie et réseau des CPAM, mutualité sociale agricole, CNSA, AME), familles d'organismes complémentaires (DREES, comptes de la santé et comptes détaillés), produits d'assurance maladie par catégorie d'établissements (ATIH, 2020 à 2022).
- **Poids des hôpitaux publics** : les montants du prototype d'origine sont remplacés par les parts des produits d'assurance maladie de l'ATIH (2022) ; le partage à l'intérieur des CHU et des centres hospitaliers reste estimé. Les totaux par poste et par financeur ne changent pas.
- **Documentation** : section « Lecture par organisme » du guide, entrée du panneau « Limites ».

## 0.6.0 — 6 décembre 2026

Lot 6, documentation.

- **Pages de documentation** : Lisez-moi (note de lecture), Guide d'utilisation par fonctionnalité, Sources et méthodes (construite à partir des données : registre, décompte par statut, valeurs calculées et estimées, valeurs non contrôlées, limites) et À propos. Liens depuis l'en-tête, le pied et le panneau « Limites » de l'application.
- **Signature** : « Raphaël Veil » dans le pied de l'application et dans le pied des images exportées (SVG et PNG, avec la version et la date) ; la mention d'absence d'engagement figure sur la page « À propos ».
- **Autres documents** : README, procédure de mise à jour (`docs/mise-a-jour.md`), journal des versions, `CITATION.cff`.
- **Correction** : « rapport d’octobre » (élision) dans le registre des sources.
- **Suivi** : la page « Sources et méthodes » couvre aussi les données de mise en perspective (`data/perspective.json`) et décrit les ratios calculés à l'affichage.

## 0.5.0 — 6 décembre 2026

Lot 3, navigation (commits `a965239` à `4788550`).

- **Liens partageables** : l'état de l'outil (année, périmètre, détail, couleurs, style, filtres, entité, panneau, comparaison) est porté par l'adresse ; « Copier le lien » ; historique du navigateur.
- **Vue d'entité** et « N'afficher que ses flux ». **Filtres corrigés** : flux filtrés avec leur total, montants en aval d'un financeur calculés au prorata.
- **Fiches mises en perspective** : rang, financeurs, évolution, montant par habitant et par professionnel, part du PIB (données de contexte INSEE et DREES).
- **Explorer et recherche** (touche /), avec synonymes.
- **Comparaison d'années**.
- Retouches des notes du lot 1 réunies.

## 0.4.0 — 6 décembre 2026

Réunion des lots 1, 2 et 4 (commit `4ed9d5a`, relecture appliquée en `990948b`).

- **Données** : CSBM, DCSi et leur financement viennent de la DREES (comptes de la santé, édition 2026), ONDAM réalisé et sous-objectifs de la Commission des comptes de la sécurité sociale, pour 2021 à 2025 ; 2025 est provisoire. Chaque chiffre porte son statut, sa source, sa référence et sa date de contrôle.
- **Emploi des ressources** : profils d'emploi des offreurs re-sourcés (Insee, DREES) ou bornés par des fourchettes, affichées dans les fiches.
- **Usage** : téléphone et tablette, clavier, tableau des flux, exports SVG, PNG et CSV, mode présentation, légende de la vue.
- **Corrections** : pied de page qui recouvrait la légende ; libellés qui chevauchaient la colonne suivante ; précisions sur les notes de l'ONDAM et des indemnités journalières, la révision de la CSBM et la convention de pagination.

## 0.3.0 — 6 décembre 2026

Réunion des lots 2 et 4 (commit `91600f7`).

- **Lot 2 — emploi des ressources** : profils d'emploi re-sourcés, importations, conservation vérifiée (demande de fusion n° 3).
- **Lot 4 — usage en direct** : tablette et téléphone, clavier et accessibilité (contrôles automatisés), exports, mode présentation.

## 0.2.0 — 6 décembre 2026

Version portée en parallèle par trois branches (commits `1555e7f`, `882e29c`, `81b7e52`).

- **Lot 1 — agrégats officiels** : extrait DREES (édition 2026) et script d'import ; agrégats par année et ONDAM réalisé ; copie de référence migrée au schéma du lot 1 sans changer ses valeurs ; statut des financeurs et des regroupements ancré sur les agrégats ; schéma documenté.
- **Lot 2** : profils d'emploi re-sourcés, fourchettes des estimations, sources ajoutées aux fiches.
- **Lot 4** : voir 0.3.0.

## 0.1.0 — 6 décembre 2026

Lot 0, socle technique (demande de fusion n° 1, commit `81ded48`).

- Site statique sans dépendance externe : Preact, htm et polices embarqués ; aucune ressource de domaine tiers.
- Données séparées du code (`data/*.json`) avec leur schéma ; modèle porté à résultats constants.
- Tests de non-régression, de conservation des flux, de totaux, de validité des données, d'autonomie du site et de fumée.
- Documents de cadrage : inventaire de l'existant, feuille de route, architecture. Signature du pied de page réduite au nom de l'auteur.

## Avant 0.1.0 — 15 juin 2026

Prototype d'origine : un fichier `index.html` empaqueté (React et Babel chargés depuis un domaine tiers), versé au dépôt en trois commits (`4793776`, `b12126f`, `3cdb023`). Les valeurs et la logique de calcul de ce prototype servent de référence aux tests de non-régression.
