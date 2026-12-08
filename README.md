# SankHealth

**Les flux financiers de la santé en France** : diagramme de Sankey interactif qui montre qui finance la dépense de santé, quels offreurs de soins la reçoivent et ce qu'ils en font. Chaque chiffre affiche sa source, son millésime et son statut (officiel, calculé, estimé).

Site : <https://rveil.github.io/SankHealth/>

Auteur : Raphaël Veil.

## Documentation du site

La documentation destinée aux lecteurs est dans le site lui-même, et non répétée ici :

- [`lisez-moi.html`](lisez-moi.html) : note de lecture (ce que montre l'outil, périmètres, statuts des chiffres) ;
- [`guide.html`](guide.html) : guide d'utilisation par fonctionnalité ;
- [`sources-et-methodes.html`](sources-et-methodes.html) : registre des sources, méthodes, valeurs estimées et non contrôlées, construite à partir des données ;
- [`limites.html`](limites.html) : limites connues de la version, lues dans `data/textes.json` ;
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

- `data/` : tous les chiffres et tous les textes, chaque chiffre avec son statut, sa source et sa date de contrôle ;
- `src/`, `assets/`, `vendor/`, `index.html` : le site ;
- [`docs/architecture.md`](docs/architecture.md) : schéma des données, modèle de calcul, choix techniques ;
- [`docs/mise-a-jour.md`](docs/mise-a-jour.md) : procédure annuelle de mise à jour ;
- [`docs/cible-industrielle.md`](docs/cible-industrielle.md) : note d'architecture cible (lot 7), correspondance entre les flux et les sources d'un système décisionnel ;
- [`docs/02-feuille-de-route.md`](docs/02-feuille-de-route.md) : objectifs et plan de travail ;
- [`JOURNAL.md`](JOURNAL.md) : journal des versions ; [`CITATION.cff`](CITATION.cff) : manière de citer.

## Contact

Ouvrir une « issue » sur ce dépôt.
