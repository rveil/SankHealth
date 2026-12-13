# Mise à jour annuelle

Procédure pour intégrer chaque année les nouvelles publications. Elle complète le § 6 de [`architecture.md`](architecture.md) (« Faire évoluer les données ») et applique les règles de la feuille de route (§ 4 : aucun chiffre sans source ni statut ; contrôle daté).

Prérequis : Node 18 ou plus récent ; Playwright facultatif (tests dans un navigateur) . Travailler sur une branche, ouvrir une demande de fusion vers `main` : la fusion vaut mise en ligne.

## 1. Nouvelle édition des comptes de la santé (DREES)

L'édition paraît chaque année en automne ; elle révise les années précédentes.

1. Télécharger le jeu « cns_financement » sur data.drees (export CSV), puis refaire l'extrait conservé dans `sources/drees/` : mêmes colonnes, années affichées par le site. Suivre `sources/drees/LISEZMOI.md` ; noter l'adresse, la date de mise à jour du jeu, la date de téléchargement et les empreintes SHA-256.
2. Mettre à jour l'empreinte de l'extrait dans `tests/drees.test.mjs`.
3. Mettre à jour l'édition : `edition_drees` dans `data/agregats.json`, la constante d'édition de `outils/importer-drees.mjs`, et l'entrée `drees_cns` de `data/sources.json` (`edition`, `date_consultation`).
4. Lancer `node outils/importer-drees.mjs --ecrire` (sans option, le script compare seulement) : il réécrit les financements des offreurs et les agrégats CSBM et DCSi.
5. Si la nomenclature des postes a changé, adapter les règles `drees` des offreurs de `data/consommation.json`.
6. Relire le panneau « Limites » et la note méthodologique de `data/textes.json` : les mentions de révision entre éditions et d'année provisoire sont à actualiser. Les montants que ces textes citent sont à reprendre dans la nouvelle édition ; la documentation du site, elle, les lit dans les données.

## 2. Nouveaux rapports de la Commission des comptes de la sécurité sociale

À chaque rapport utile (mai ou juin pour les soins de ville, septembre ou octobre pour l'ONDAM réalisé) :

1. Ajouter une entrée à `data/sources.json` (identifiant `ccss_AAAA_MM`, organisme, titre, édition, adresse, date de consultation). Les numéros de page sont ceux du fichier PDF.
2. Dans `data/agregats.json`, pour chaque année concernée : `ondam` (ONDAM réalisé), `ondam_sous_objectifs` et `ij` (indemnités journalières des soins de ville), avec `source`, `reference` (tableau, ligne, page), `date_controle`. Marquer `donnees_provisoires` pour une année non définitive et le retirer quand elle est consolidée.
3. Ajouter une nouvelle année : l'ajouter dans `agregats.json` (`annees`), vérifier `annee_par_defaut`, et lancer l'import DREES si l'année figure dans l'extrait.
4. Si les sous-objectifs publiés, arrondis, ne totalisent pas l'ONDAM, ne rien corriger : l'écart d'arrondi s'affiche (architecture § 4.1).
5. ONDAM voté (version 0.65.0) : le même tableau du rapport d'automne donne, à côté du constat, l'objectif de la loi de financement de l'année (« en LFSS N », `ondam_initial`) et l'objectif rectifié par la loi de financement suivante (« en LFSS N+1 », `ondam_rectifie`), total et sous-objectifs (personnes âgées et personnes handicapées réunies, comme pour le réalisé). Les reprendre au champ de l'année tel que le tableau les présente, sans les recalculer sur un autre champ ; ajouter la nouvelle année (son objectif rectifié vient du rapport de l'automne suivant : le reprendre alors). Si la nomenclature des sous-objectifs change, adapter les clés et le texte de l'année dans `data/textes.json` (`ondam_vote.annees_delicates`). `tests/transcription-agregats.test.mjs` vérifie que chaque valeur figure sur la ligne de son sous-objectif dans l'extrait.

## 3. Autres sources (profils d'emploi)

Les profils d'emploi des offreurs viennent de `outils/profils-emploi.mjs` (valeurs lues, localisation, règles). Après une nouvelle publication de l'Insee (Ésane) ou de la DREES (établissements de santé), modifier le script, contrôler les totaux avec `node outils/profils-emploi.mjs`, puis écrire avec `--ecrire`. Les dates de contrôle sont fixées par source (`CONTROLES`, égales à la `date_consultation` du registre) ; une estimation n'est datée que si sa source figure dans `ESTIMATIONS_CONTROLEES`, c'est-à-dire si toutes ses valeurs d'entrée ont été relues ce jour-là (ses hypothèses restent des estimations). Impôts et taxes des hôpitaux publics et des ESPIC (destination « Impôts et taxes », version 0.52.0) : leur poids dans les charges vient des comptes 2023 des hôpitaux publics publiés par l'IGAS et l'IGF (source `igas_igf_2025_hopitaux`, extrait `sources/igas/igas-igf-2025-hopitaux-extrait.txt`, constantes du script) ; le remplacer dès qu'une source plus récente publie les charges des hôpitaux par compte (comptes 631 et 633), puis relancer le script.

Le ratio des hôpitaux publics vaut aussi pour les ESPIC, faute de comptes agrégés publics des ESPIC par compte (recherche du 13 décembre 2026 : la DREES a suspendu sa fiche sur la situation économique des ESPIC ; les notes de l'ATIH réunissent établissements publics et privés à but non lucratif et ne donnent le compte 63 que hors taxe sur les salaires ; la Fehap et Unicancer ne publient pas de compte agrégé). À surveiller : reprise de la fiche ESPIC du panorama « Les établissements de santé » de la DREES, note annuelle de l'ATIH sur les comptes financiers.

## 3 bis. Modes de rémunération (comptes de la santé, ouvrage complet)

Chaque édition des comptes de la santé décompose la consommation de chaque offreur par mode de rémunération (honoraires, contrats et assimilés, prise en charge des cotisations, forfaits techniques, séjours et produits en sus…). Télécharger l'ouvrage complet, refaire l'extrait des pages utiles (`sources/drees-fiches/`, voir le LISEZMOI), mettre à jour les pages et les valeurs de `outils/importer-remunerations.mjs`, l'empreinte de l'extrait dans `tests/remunerations.test.mjs`, la source `drees_cns_2026_ouvrage` de `data/sources.json` (ou une nouvelle entrée), puis lancer `node outils/importer-remunerations.mjs` (contrôles) et `--ecrire`. À faire après l'import du jeu cns_financement : les modes sont calés sur le financement des offreurs. Hôpitaux publics et ESPIC : chaque automne, l'annexe 6 du PLFSS publie les financements de l'année précédente par compartiment (tableaux par région, ligne « Total ») ; refaire l'extrait de `sources/plfss/`, mettre à jour `ANNEXE6` et `ANNEE_STRUCTURE` dans le script, l'empreinte, et vérifier que les colonnes n'ont pas changé d'ordre ni de champ : comparer chaque compartiment à l'année précédente (l'annexe du PLFSS 2027, en image, change de champ sans le dire pour les séjours et les produits en sus : non reprise, voir `sources/plfss/LISEZMOI.md`). L'annexe est publiée sur le site de la Sécurité sociale (page « PLFSS pour 2027 »), parfois avant celui de l'Assemblée nationale ; son classeur de données peut reprendre l'année précédente. L'écart de champ s'explique surtout par le déficit des hôpitaux publics : actualiser `DEFICIT_HP` avec chaque édition de l'ouvrage. Dotation socle des MERRI : reprendre son montant (`SOCLE_MERRI`) dans la feuille « Détail des MIG » du classeur de l'annexe 6 de l'année de la structure, et ses parts par catégorie (`PARTS_SOCLE`) si une source plus récente que l'Académie nationale de médecine (données 2023) les publie.

## 3 quinquies. Évolution des montants : partage prix et volume

Après chaque nouvelle édition des comptes de la santé : télécharger de nouveau le jeu « Partage volume/prix » (`comptes_de_la_sante_partage_volume_prix`, export CSV de data.drees), refaire l'extrait `sources/drees/cns_partage_volume_prix-AAAA-AAAA.csv` (mêmes colonnes, années affichées, valeurs inchangées), mettre à jour son empreinte (`sources/drees/LISEZMOI.md` et `tests/evolution.test.mjs`), les constantes `EXTRAIT` et `ANNEES` de `outils/importer-volume-prix.mjs`, la date de consultation de `drees_cns_volume_prix_2026` du registre, puis `node outils/importer-volume-prix.mjs` (contrôle de la croissance de la valeur contre les valeurs publiées) et `--ecrire`. Si la DREES publie le partage pour de nouveaux postes, ajouter une ligne à `CORRESPONDANCES` (poste, nœuds, `champ`) : le test exige que le montant du nœud soit celui du poste quand `champ` vaut « identique ». L'année de départ par défaut du taux de croissance annuel moyen (`ANNEE_DEBUT_DEFAUT` de `src/evolution.js`) et les années de crise (`ANNEES_CRISE`) se relisent à chaque nouvelle année.

## 3 quater. Structures d'exercice coordonné

Après l'import des comptes de la santé et des modes de rémunération : relire chaque année les synthèses Open DAMIR des centres de santé (`sources/open-damir/`, scripts et LISEZMOI ; ajouter l'année aux constantes `ANNEES` de `outils/exercice-coordonne.mjs`), le poste p21400 du jeu « Partage volume/prix » (extrait de `sources/drees/`), les lignes « Structures territoriales » des fiches des généralistes et des spécialistes (`STRUCTURES`), les parts de la rémunération spécifique par type de centre (`RFS_2023`, rapport « Charges et produits ») et les repères hors champ (`reperes` de la famille `agg_exercice_coordonne` dans `data/consommation.json`). Lancer `node outils/importer-drees.mjs --ecrire`, `node outils/importer-remunerations.mjs --ecrire`, puis de nouveau `node outils/importer-drees.mjs --ecrire` ; `tests/exercice-coordonne.test.mjs` contrôle la conservation, les retraits non négatifs et les totaux publiés.

**Rappel : accord des maisons de santé, exercice 2025.** Son montant est estimé par la dernière croissance annuelle publiée (méthode validée par l'auteur le 13 décembre 2026, à titre provisoire). Le remplacer par le montant réel dès qu'il est publié : bilan de l'accord par l'Assurance Maladie (rapport « Charges et produits », séance de négociation, réponse parlementaire) ou année de soins 2025 complète dans Open DAMIR (environ dix-huit mois de recul). Ajouter la valeur à `ACI_MSP` de `outils/exercice-coordonne.mjs` (l'estimation s'efface d'elle-même), avec sa source dans `data/sources.json`, puis relancer les imports ci-dessus. Même règle pour l'exercice 2025 de l'accord des CPTS (lu dans Open DAMIR à un an de recul).

## 3 sexies. Cartographie des pathologies (vue « Pathologies »)

Chaque été (juillet), l'Assurance Maladie publie une nouvelle version de la cartographie des pathologies et des dépenses sur data.ameli.fr (jeu « depenses ») : elle ajoute une année et **recalcule toute la série**. Ne pas ajouter une année à l'extrait existant : le remplacer entier.

1. Télécharger l'export complet du jeu « depenses » (adresse dans `sources/data-ameli/LISEZMOI.md`), noter la date et l'empreinte SHA-256.
2. Refaire l'extrait `sources/data-ameli/extraits/depenses-pathologies-tous-niveaux-AAAA-AAAA.csv` avec `sources/data-ameli/extraire.py` (années à ajuster), puis son empreinte dans le LISEZMOI et dans `tests/pathologies.test.mjs`.
3. Mettre à jour `EXTRAIT`, `ANNEES` et `DATE` dans `outils/importer-pathologies.mjs`, l'entrée `ameli_cartographie` de `data/sources.json` (édition, date de consultation) ; vérifier que les 80 codes et les 27 postes n'ont pas changé (l'import s'arrête sinon), puis lancer `node outils/importer-pathologies.mjs --ecrire`.
4. Relire le document de méthode d'affectation s'il a été mis à jour (source `ameli_cartographie_methode`, `sources/ameli-cartographie/`) et, au besoin, les champs `affectation`, `soins_courants` et `precaution` des postes.
5. Le rapprochement avec l'ONDAM et la CSBM se recalcule seul à partir de `data/agregats.json` ; relire la note `docs/recherche/pathologies.md` (§ 7) si l'écart change d'ordre de grandeur.

## 3 septies. Graphiques de contexte des fenêtres « i » (bandeau)

`data/contexte.json` est écrit par `outils/importer-contexte.mjs` à partir de quatre extraits de `sources/` ; chacun a son calendrier. À chaque mise à jour : refaire l'extrait, mettre à jour son empreinte dans son LISEZMOI et dans `tests/contexte.test.mjs`, l'entrée du registre (`data/sources.json` : édition, date de consultation) et `DATE_CONTROLE` dans le script, puis lancer `node outils/importer-contexte.mjs --ecrire` et `node --test`.

1. **Insee, dépenses des administrations publiques par fonction** (tableau 3.301, `insee_cofog_2026`) : publication annuelle (comptes nationaux, fin d'année). Refaire `sources/insee/cofog-t3301-niveau1-1995-2025.csv` (total et fonctions GF01 à GF10) ; ajouter l'année nouvelle à `ANNEES_SITE` du script quand le site l'affiche.
2. **DREES, comparaisons internationales** (panorama « Les dépenses de santé », fiche des comparaisons internationales, `drees_cns2026_panorama`) : chaque automne. Prendre de préférence le tableur de la fiche ; à défaut, relever le graphique dans le PDF (`sources/drees-etat/extraire-fiche29-graphique3.py`, à adapter : page, couleurs, échelle) et contrôler sur les valeurs citées dans le texte. La France doit égaler la DCSi rapportée au PIB par le site (test).
3. **DREES, reste à charge par décile** (panorama « La complémentaire santé », `drees_complementaire_2026`) : édition irrégulière, une seule année de microsimulation. Remplacer toutes les valeurs (les éditions ne se raccordent pas) ; les fichiers XLSX des fiches, s'ils sont disponibles, remplacent la lecture du graphique.
4. **Douanes** (`dgddi_historique_a129`) : séries annuelles A129 de lekiosque.finances.gouv.fr (« Les données A129 », données agrégées), mises à jour chaque mois ; reprendre l'archive après la publication des résultats annuels (février). Les repères de 2000 et 2010 (`dgddi_comex_2025`) ne changent pas.

Le schéma d'emboîtement, la ligne « part du PIB · par habitant » et le graphique de la CSBM se recalculent seuls à partir de `data/agregats.json`, `data/consommation.json` et `data/perspective.json`.

## 3 septies bis. Indice des prix à la consommation (repère d'inflation)

`data/perspective.json` (`ipc`) porte les moyennes annuelles de l'indice des prix à la consommation de l'Insee (ensemble des ménages), qui servent au repère « si la dépense avait suivi l'inflation » des courbes et à l'inflation de la période dans la comparaison d'années (`src/inflation.js`). Aucune valeur du site n'en dépend.

1. Chaque mi-janvier, l'Insee publie les résultats annuels de l'année écoulée (Informations rapides « Prix à la consommation — résultats annuels », fichier « Données complémentaires », onglet « Moyennes annuelles », ligne 0 « ENSEMBLE »). Télécharger le fichier, noter sa date et son empreinte SHA-256.
2. Ajouter la ligne de l'année à `sources/insee/ipc-moyennes-annuelles-2021-2025.csv` (renommer le fichier et mettre à jour son empreinte et sa description dans `sources/insee/LISEZMOI.md`), puis l'année dans `ipc.par_annee` de `data/perspective.json` ; mettre à jour `reference`, `date_controle` et l'entrée `insee_ipc` de `data/sources.json` (édition, consultation).
3. Changement de base : la série en base 2015 s'arrête en 2025 (passage à la base 2025 en janvier 2026). Pour 2026 et après, reprendre toute la série dans la nouvelle base, avec les valeurs d'une même publication (le repère ne dépend que des rapports entre années) ; les années communes à deux éditions doivent concorder (test).
4. `node --test` : `tests/inflation.test.mjs` vérifie la transcription, l'empreinte de l'extrait et la présence de chaque année des données.

## 3 octies. Médecins libéraux par secteur conventionnel

`data/secteurs.json` est écrit par `outils/importer-secteurs.mjs` à partir des fiches 11 et 12 des comptes de la santé (`sources/drees-fiches/`) et de trois extraits de data.ameli (`sources/data-ameli/extraits/` : honoraires, effectifs par secteur conventionnel). À chaque nouvelle édition des comptes de la santé : refaire les extraits des fiches (pages listées dans `sources/drees-fiches/LISEZMOI.md`), mettre à jour leurs empreintes, recopier dans le script les valeurs des tableaux et des textes (la nouvelle dernière année devient l'année publiée ; l'interpolation part toujours de la première année de la série dont la DREES publie les parts globales), mettre à jour `DATE_CONTROLE`, puis lancer `node outils/importer-secteurs.mjs --ecrire` et `node --test` (`tests/secteurs.test.mjs` vérifie que chaque valeur figure sur sa page). Méthode et décisions de l'auteur : `docs/lots/medecins-secteurs.md`.

Depuis la version 0.60.0, le script lit aussi les agrégats Open DAMIR par spécialité (`sources/open-damir/specialites-AAAA.tsv`, section « Spécialités des médecins » du LISEZMOI) : taux de remboursement de la Sécurité sociale de chaque membre, et évolution du ticket modérateur et des dépassements des spécialistes pour la part des dépassements payée par les complémentaires en ville. Une année sans agrégat est interpolée entre les années mesurées qui l'encadrent (statut « estimé ») ; pour la mesurer, lancer `AWKSCRIPT=sources/open-damir/agreger-specialites.awk sources/open-damir/lancer.sh DOSSIER AAAA01 … AAAA12` (le serveur limite le nombre de téléchargements simultanés : quatre au plus), puis `python3 sources/open-damir/consolider-specialites.py DOSSIER AAAA` et `python3 sources/open-damir/consolider-natures-medecins.py DOSSIER AAAA` (forfaits et contrats, isolés par la nature de prestation, version 0.61.0 ; liste `NATURES_FORFAITS` du script d'import, à compléter si de nouvelles natures forfaitaires apparaissent), noter les empreintes dans le LISEZMOI et relancer l'import. À chaque nouvelle édition des comptes de la santé : refaire l'extrait de la fiche 4 (graphique 4 : ticket modérateur et dépassements des spécialistes) et le tableau 6 de la fiche 12, recopier les valeurs dans `TEXTES_OC`, mettre à jour `DATE_DAMIR`.

## 3 nonies. Régimes d'assurance maladie (vue financière)

La clé de financement des régimes (`cleFinancement` de `outils/importer-organismes.mjs`) se met à jour chaque automne avec le rapport d'octobre de la Commission des comptes : fiche 4.16, tableau 1 (gestion courante, « Dont CANSSM », transferts d'équilibrage par régime ; constante `EQUILIBRAGE`) et tableau 2 (charges « PUMa » et « spécifiques » par régime ; `REGIMES`), fiche 4.3 (prestations du compte maladie du régime général). Les prestations spécifiques de chaque régime sont supposées avoir la même structure (soins, indemnités journalières, invalidité) : la Commission des comptes ne publie cette structure que pour l'ensemble des autres régimes (fiche 4.16, tableau 1 : prestations « ONDAM » et « hors ONDAM » ; graphique 1, par catégorie), pas par régime (vérifié dans le rapport d'octobre 2026 le 13 décembre 2026).

Exploitants agricoles (version 0.57.2) : leurs indemnités journalières maladie (IJ Amexa), hors CSBM et hors de l'intégration financière (fiche 4.1), sont retirées de leurs prestations spécifiques. Chaque été, la MSA publie le bilan démographique et financier du régime des non-salariés agricoles de l'année précédente (statistiques.msa.fr, synthèse et classeur) : télécharger le classeur, refaire l'extrait `sources/msa/bilan-nsa-AAAA-nsa1-tableau4.csv` (dix premières lignes de la feuille « NSA1 »), noter les empreintes dans `sources/msa/LISEZMOI.md` et `tests/organismes.test.mjs`, ajouter l'année (et corriger l'année précédente si le bilan la révise) à `IJ_HORS_INTEGRATION`, créer la source `msa_bilan_nsa_AAAA` dans `data/sources.json`, mettre à jour `DATE_MSA`, puis `node outils/importer-organismes.mjs --ecrire`. Les bilans ne séparent pas le reste des prestations spécifiques des prestations de droit commun : le reste garde la structure commune.

## 3 ter. Écarts et incohérences, sources de vérification

À chaque nouvelle publication, relire `data/ecarts.json` (page « Écarts et incohérences ») : un écart expliqué par la nouvelle source sort du fichier (ou change de rubrique), une donnée enfin publiée sort de la rubrique « Données non disponibles en ligne ». Les montants repris d'un autre fichier (`reprend`) font échouer le test `ecarts` dès que leur valeur change : mettre à jour le montant et relire le constat. Une nouvelle source du registre déclare son organisme dans `organismes` (nom harmonisé et forme courte) ; la ligne « Sources » du diagramme se met à jour d'elle-même. Un contrôle ou un rapprochement fait avec une autre source que la source initiale s'inscrit dans le champ `verifications` de l'enregistrement (dans les scripts d'import pour `organismes.json` et les modes de rémunération) ; ne jamais y porter un contrôle qui n'a pas été fait.

## 4. Dates de contrôle

Une valeur n'a de `date_controle` que si elle a été confrontée à sa source ce jour-là, source consultée à cette même date (test `donnees`). Une estimation peut être datée quand ses valeurs d'entrée ont été relues à la source et son calcul reproduit ; son statut reste « estimé ». Après chaque mise à jour :

1. Contrôler les valeurs modifiées, puis renseigner leur `date_controle` (AAAA-MM-JJ) et la `date_consultation` de leur source. Si la source avait déjà été consultée un autre jour, garder les chiffres contrôlés ce jour-là et inscrire toutes les dates dans `consultations` (liste croissante, la dernière égale à `date_consultation`) : un chiffre relu le jour d'une nouvelle consultation prend cette date, sans redater les autres. Dans les scripts d'import, la date d'un chiffre est celle de sa dernière relecture (`DATE`, `DATE_POIDS` dans `importer-organismes.mjs` ; `CONTROLES` dans `profils-emploi.mjs`).
2. Consulter la liste « Valeurs non contrôlées » de la page `sources-et-methodes.html` (ou lancer le serveur local) : elle donne ce qui reste à confronter. Laisser `null` toute valeur non contrôlée ; ne jamais le renseigner sans contrôle.

## 5. Vérifier

```bash
node --test
```

Les tests de conservation et de totaux signalent tout flux qui ne se conserve plus ou tout total qui s'écarte de l'agrégat publié ; les tests de documentation signalent une incohérence de version, de signature ou de lien. Contrôler ensuite à l'œil, avec `node outils/serveur.mjs`, le diagramme, les pages « Sources et méthodes », « Écarts et incohérences » et « À propos ».

## 6. Version et journal

1. Incrémenter la version dans `data/site.json` (`version`, `mise_a_jour`) : dernier chiffre pour une correction de données ou de texte, chiffre du milieu pour une fonctionnalité ou une nouvelle édition de données.
2. Reporter la même version et la même date dans `CITATION.cff` (`version`, `date-released`) ; un test vérifie la concordance.
3. Ajouter une entrée en tête de `JOURNAL.md` : version, date, ce qui change pour le lecteur, ce qui change dans les données (édition, années), points restant à contrôler. Puis régénérer la page « Versions » : `node outils/generer-versions.mjs` (un test refuse une page qui ne correspond pas au journal).
4. Si les captures d'écran de `docs/captures/` sont utiles à la revue, les refaire avec `node outils/captures.mjs` (la démo : `node outils/captures-demo.mjs`).
5. Fusionner dans `main` : GitHub Pages publie le site.
