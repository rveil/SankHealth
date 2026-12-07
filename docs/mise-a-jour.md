# Mise à jour annuelle

Procédure pour intégrer chaque année les nouvelles publications. Elle complète le § 6 de [`architecture.md`](architecture.md) (« Faire évoluer les données ») et applique les règles de la feuille de route (§ 4 : aucun chiffre sans source ni statut ; contrôle daté).

Prérequis : Node 18 ou plus récent ; Playwright facultatif (tests dans un navigateur) ; ffmpeg pour la vidéo (§ 6). Travailler sur une branche, ouvrir une demande de fusion vers `main` : la fusion vaut mise en ligne.

## 1. Nouvelle édition des comptes de la santé (DREES)

L'édition paraît chaque année en automne ; elle révise les années précédentes.

1. Télécharger le jeu « cns_financement » sur data.drees (export CSV), puis refaire l'extrait conservé dans `sources/drees/` : mêmes colonnes, années affichées par le site. Suivre `sources/drees/LISEZMOI.md` ; noter l'adresse, la date de mise à jour du jeu, la date de téléchargement et les empreintes SHA-256.
2. Mettre à jour l'empreinte de l'extrait dans `tests/drees.test.mjs`.
3. Mettre à jour l'édition : `edition_drees` dans `data/agregats.json`, la constante d'édition de `outils/importer-drees.mjs`, et l'entrée `drees_cns` de `data/sources.json` (`edition`, `date_consultation`).
4. Lancer `node outils/importer-drees.mjs` : le script réécrit les financements des offreurs et les agrégats CSBM et DCSi.
5. Si la nomenclature des postes a changé, adapter les règles `drees` des offreurs de `data/consommation.json`.
6. Relire le panneau « Limites » et la note méthodologique de `data/textes.json` : les mentions de révision entre éditions et d'année provisoire sont à actualiser. Les montants que ces textes citent sont à reprendre dans la nouvelle édition ; la documentation du site, elle, les lit dans les données.

## 2. Nouveaux rapports de la Commission des comptes de la sécurité sociale

À chaque rapport utile (mai ou juin pour les soins de ville, septembre ou octobre pour l'ONDAM réalisé) :

1. Ajouter une entrée à `data/sources.json` (identifiant `ccss_AAAA_MM`, organisme, titre, édition, adresse, date de consultation). Les numéros de page sont ceux du fichier PDF.
2. Dans `data/agregats.json`, pour chaque année concernée : `ondam` (ONDAM réalisé), `ondam_sous_objectifs` et `ij` (indemnités journalières des soins de ville), avec `source`, `reference` (tableau, ligne, page), `date_controle`. Marquer `donnees_provisoires` pour une année non définitive et le retirer quand elle est consolidée.
3. Ajouter une nouvelle année : l'ajouter dans `agregats.json` (`annees`), vérifier `annee_par_defaut`, et lancer l'import DREES si l'année figure dans l'extrait.
4. Si les sous-objectifs publiés, arrondis, ne totalisent pas l'ONDAM, ne rien corriger : l'écart d'arrondi s'affiche (architecture § 4.1).

## 3. Autres sources (profils d'emploi)

Les profils d'emploi des offreurs viennent de `outils/profils-emploi.mjs` (valeurs lues, localisation, règles). Après une nouvelle publication de l'Insee (Ésane) ou de la DREES (établissements de santé), modifier le script, contrôler les totaux avec `node outils/profils-emploi.mjs`, puis écrire avec `--ecrire`.

## 3 bis. Modes de rémunération (comptes de la santé, ouvrage complet)

Chaque édition des comptes de la santé décompose la consommation de chaque offreur par mode de rémunération (honoraires, contrats et assimilés, prise en charge des cotisations, forfaits techniques, séjours et produits en sus…). Télécharger l'ouvrage complet, refaire l'extrait des pages utiles (`sources/drees-fiches/`, voir le LISEZMOI), mettre à jour les pages et les valeurs de `outils/importer-remunerations.mjs`, l'empreinte de l'extrait dans `tests/remunerations.test.mjs`, la source `drees_cns_2026_ouvrage` de `data/sources.json` (ou une nouvelle entrée), puis lancer `node outils/importer-remunerations.mjs` (contrôles) et `--ecrire`. À faire après l'import du jeu cns_financement : les modes sont calés sur le financement des offreurs. Hôpitaux publics et ESPIC : chaque automne, l'annexe 6 du PLFSS publie les financements de l'année précédente par compartiment (tableaux par région, ligne « Total ») ; refaire l'extrait de `sources/plfss/`, mettre à jour `ANNEXE6` et `ANNEE_STRUCTURE` dans le script, l'empreinte, et vérifier que les colonnes n'ont pas changé d'ordre.

## 4. Dates de contrôle

Une valeur n'a de `date_controle` que si elle a été confrontée à sa source ce jour-là, source consultée à cette même date (test `donnees`). Après chaque mise à jour :

1. Contrôler les valeurs modifiées, puis renseigner leur `date_controle` (AAAA-MM-JJ) et la `date_consultation` de leur source.
2. Consulter la liste « Valeurs non contrôlées » de la page `sources-et-methodes.html` (ou lancer le serveur local) : elle donne ce qui reste à confronter. Laisser `null` toute valeur non contrôlée ; ne jamais le renseigner sans contrôle.

## 5. Vérifier

```bash
node --test
```

Les tests de conservation et de totaux signalent tout flux qui ne se conserve plus ou tout total qui s'écarte de l'agrégat publié ; les tests de documentation signalent une incohérence de version, de signature ou de lien. Contrôler ensuite à l'œil, avec `node outils/serveur.mjs`, le diagramme, la page « Sources et méthodes » et la page « À propos ».

## 6. Version et journal

1. Incrémenter la version dans `data/site.json` (`version`, `mise_a_jour`) : dernier chiffre pour une correction de données ou de texte, chiffre du milieu pour une fonctionnalité ou une nouvelle édition de données.
2. Reporter la même version et la même date dans `CITATION.cff` (`version`, `date-released`) ; un test vérifie la concordance.
3. Ajouter une entrée en tête de `JOURNAL.md` : version, date, ce qui change pour le lecteur, ce qui change dans les données (édition, années), points restant à contrôler.
4. Refaire la vidéo de présentation, après les étapes 1 à 3 (elle porte la version et les montants courants) : `node outils/video-demo.mjs`. Le script joue la démo dans Chromium (Playwright), réencode avec ffmpeg (encodeur `libvpx-vp9` requis) et réécrit `assets/video/demo.webm`, `demo.vtt`, `demo.jpg` et `data/video.json`. Compter cinq minutes, sans toucher à la machine pendant l'enregistrement (les étapes sont chronométrées). Contrôler ensuite la vidéo (ouvrir « Vidéo » dans le site local : sous-titres calés sur les étapes, halo visible, rien d'obsolète), puis `node --test tests/video.test.mjs` (poids inférieur à 5 Mo, sous-titres fidèles aux textes des étapes). Les quatre fichiers sont versionnés avec le reste ; sans fichier, le bouton « Vidéo » disparaît et les tests de la vidéo sont sautés. À refaire à chaque version qui change la démo (textes, étapes, interface visible) ou les montants qu'elle cite ; une version sans effet sur la démo peut garder la vidéo précédente, dont la fenêtre indique la version.
5. Si les captures d'écran de `docs/captures/` sont utiles à la revue, les refaire avec `node outils/captures.mjs` (la démo : `node outils/captures-demo.mjs`).
6. Fusionner dans `main` : GitHub Pages publie le site.
