# SankHealth

**Les flux financiers du système de santé français** : diagramme de Sankey interactif qui montre qui finance la dépense de santé, quels offreurs de soins la reçoivent et ce qu'ils en font. Chaque chiffre affiche sa source, son millésime et son statut (officiel, calculé, estimé). Les sources sont celles du registre `data/sources.json` : comptes de la santé de la DREES et rapports de la Commission des comptes de la sécurité sociale d'abord, puis ATIH, Insee, annexes du PLFSS, Assurance Maladie, Cour des comptes, comptes des CHU et des groupes de cliniques, entre autres ; la ligne « Sources » du diagramme en est tirée.

Site : <https://rveil.github.io/SankHealth/>

Auteur : Raphaël Veil.

## Documentation du site

La documentation destinée aux lecteurs est dans le site lui-même, et non répétée ici :

- [`lisez-moi.html`](lisez-moi.html) : note de lecture (ce que montre l'outil, périmètres, statuts des chiffres) ;
- [`guide.html`](guide.html) : guide d'utilisation par fonctionnalité ;
- [`sources-et-methodes.html`](sources-et-methodes.html) : registre des sources (source initiale de chaque chiffre et sources qui le vérifient), méthodes, valeurs estimées et non contrôlées, construite à partir des données ;
- [`limites.html`](limites.html) : limites connues de la version (choix de méthode, limites structurelles), lues dans `data/textes.json` ;
- [`ecarts.html`](ecarts.html) : écarts inexpliqués, écarts à vérifier et données non disponibles en ligne, lus dans `data/ecarts.json` ;
- [`cartographie.html`](cartographie.html) : pour chaque source, son producteur et les emplacements du site où elle sert ;
- [`glossaire.html`](glossaire.html) : sigles, termes du financement et vocabulaire de l'outil ;
- [`plan-du-site.html`](plan-du-site.html) : ce que contient le site et où le trouver ;
- [`versions.html`](versions.html) : journal des versions, lu dans `JOURNAL.md` ;
- [`a-propos.html`](a-propos.html) : auteur, manière de citer, contact, composants tiers, vie privée.

## Lancer en local

```bash
node outils/serveur.mjs
```

Puis ouvrir <http://localhost:8000/SankHealth/>. Aucune installation : le site est statique, sans étape de compilation ni ressource externe.

## Tester

```bash
node --test
```

Les tests dans un navigateur s'exécutent si Playwright est installé ; sinon ils sont sautés.

## Où sont les données et la documentation technique

- `data/` : tous les chiffres et tous les textes, chaque chiffre avec son statut, sa source, ses sources de vérification éventuelles et sa date de contrôle ; `data/ecarts.json` : écarts et incohérences ;
- `src/`, `assets/`, `vendor/`, `index.html` : le site ;
- [`docs/architecture.md`](docs/architecture.md) : schéma des données, modèle de calcul, choix techniques ;
- [`docs/mise-a-jour.md`](docs/mise-a-jour.md) : procédure annuelle de mise à jour ;
- [`docs/cible-industrielle.md`](docs/cible-industrielle.md) : note d'architecture cible (lot 7), correspondance entre les flux et les sources d'un système décisionnel ;
- [`docs/02-feuille-de-route.md`](docs/02-feuille-de-route.md) : objectifs et plan de travail ;
- [`JOURNAL.md`](JOURNAL.md) : journal des versions ; [`CITATION.cff`](CITATION.cff) : manière de citer.

## Licences

© Raphaël Veil, 2026. Code sous licence EUPL 1.2 ([`LICENSE`](LICENSE)) ; textes, schémas et images sous licence CC BY-SA 4.0 ; données mises en forme et exportées sous licence ODbL 1.0 (dossier [`LICENSES`](LICENSES)). Périmètre, exclusions (dossier `sources/`, chiffres des organismes) et mentions exigées : [`LICENCES.md`](LICENCES.md) et page « À propos » du site.

## Contact

Page [`retours.html`](retours.html) du site, qui prépare un courriel, ou « issue » sur ce dépôt.
