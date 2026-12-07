# SankHealth — Feuille de route

Document de cadrage validé le 6 décembre 2026. Il fait référence pour toutes les sessions de travail sur le dépôt. L'état de départ est décrit dans `docs/01-inventaire.md`.

## 1. Objectif

**Un atlas des ordres de grandeur de la dépense de santé en France, où chaque chiffre affiche sa source, son millésime et son statut (officiel, calculé, estimé), et où l'on entre par la question que l'on se pose : un financeur, une profession, un poste de dépense, un organisme, un profil de lecteur.**

Quatre engagements vérifiables :

1. **Traçabilité** : tout chiffre affiché porte sa référence ; la conservation des flux est testée automatiquement.
2. **Navigation par point d'entrée** : chaque entité a sa vue, avec ses montants mis en perspective (part de la CSBM et de l'ONDAM, euros par habitant, par professionnel), partageable par lien.
3. **Usage en réunion** : aucune dépendance externe, tablette, export image et données, mode présentation.
4. **Transparence** : Lisez-moi, guide par fonctionnalité, page « Sources et méthodes », limites visibles sur chaque vue, signature.

## 2. Décisions prises

- **Source unique** : ce dépôt. L'export d'origine (`index.html` empaqueté) n'est plus édité ailleurs.
- **Publication** : GitHub Pages, depuis la branche `main`. L'adresse ne change pas.
- **Données** : uniquement des données publiques. Aucune donnée du SNDS ni information interne à un organisme dans le dépôt. Le branchement sur un système décisionnel est décrit comme architecture cible (lot 7), sans donnée.
- **Signature** : « Raphaël Veil », seul, sans titre ni mention, dans le pied de l'application, le pied des pages de documentation et des images exportées, le `README.md`, le `CITATION.cff` et la citation proposée (formulation décidée par l'auteur le 6 décembre 2026). La phrase « Travail réalisé à titre personnel. Il n’engage aucune institution. » figure une seule fois, dans la page « À propos », sous le nom.
- **Publics** : des types de lecteurs (décideur public, professionnel de santé, grand public averti), servis par des parcours adaptés. Depuis la version 0.8.0 (décision de l'auteur du 7 décembre 2026), l'entrée ne se fait plus par profil de lecteur mais par une démo unique et par des questions proposées dans « Explorer ». Les ventilations par population de patients sont hors périmètre de cette version.
- **Priorité** : fiabiliser avant d'enrichir ; compléter par la navigation plutôt que par l'ajout de nœuds sur un même écran.
- **Deux blocs de données distincts** : la consommation (financeur → poste → offreur), qui pourra demain être alimentée par un système décisionnel, et l'emploi des ressources par les offreurs (salaires, revenus, charges, biens, prélèvements), qui relève de leurs comptes.

## 3. Plan de travail

| Lot | Contenu | Après |
|---|---|---|
| 0. Socle | Site statique sans dépendance externe, données séparées du code avec leur schéma, tests de conservation, anomalies d'affichage corrigées | — |
| 1. Agrégats officiels | Séries DREES par poste et financeur (dernière édition), ONDAM par sous-objectif, périmètres corrigés, chaque chiffre référencé | 0 |
| 2. Aval | Profils d'emploi des offreurs re-sourcés ou bornés par des fourchettes, importations, conservation | 0 |
| 3. Navigation | Points d'entrée, parcours par profil de lecteur, fiches enrichies, mise en perspective, recherche, comparaison d'années, liens partageables, filtres corrigés | 1 |
| 4. Usage en direct | Tablette et téléphone, clavier et accessibilité, exports, mode présentation | 0 |
| 5. Organismes | Lecture par organisme (régimes, caisses, catégories d'établissements) à partir des données ouvertes | 1, 3 |
| 6. Documentation | Lisez-moi (note de lecture), guide par fonctionnalité, « Sources et méthodes », limites, « À propos » signé, licence | 3 à 5 |
| 7. Cible industrielle | Note d'architecture : correspondance flux ↔ sources d'un système décisionnel, contrat de données, ce que ces sources ne couvrent pas | 1, 2 |

Les lots 1, 2 et 4 peuvent être menés en parallèle après le socle.

## 4. Principes de données

Ces principes s'imposent à tous les lots. Le lot 0 en fixe la forme exacte dans `docs/architecture.md`.

Chaque chiffre est un enregistrement qui porte au minimum :

- sa **valeur**, son **unité** et son **année** ;
- son **statut** : `officiel` (repris tel quel d'une publication), `calcule` (dérivé de chiffres officiels par une règle explicite) ou `estime` (hypothèse de l'auteur, avec sa méthode et, si possible, une fourchette) ;
- sa **source** (identifiant dans un registre des sources) et sa **référence** précise (tableau, fiche, page) ;
- sa **date de contrôle** : date à laquelle la valeur a été confrontée à la source ; vide tant que ce n'est pas fait.

Le registre des sources donne pour chaque document : organisme, titre, édition ou millésime, adresse, date de consultation.

Règles :

- Aucun chiffre n'est modifié ou ajouté sans source ou sans statut `estime` assumé.
- Un chiffre non contrôlé est affiché comme tel.
- Les flux se conservent : ce qui entre dans un nœud en sort. Un écart est affiché explicitement, jamais absorbé.
- Les totaux par périmètre et par année égalent les agrégats officiels.

## 5. Circuit de travail

1. Chaque lot est lancé dans une session dédiée, à partir d'une consigne autonome.
2. La session part de `main` à jour. Tant que le lot 0 n'est pas fusionné, elle part de la branche `claude/kind-dirac-3cpwia`, qui contient les documents de cadrage.
3. Elle travaille sur sa propre branche, fait passer les tests, puis ouvre une demande de fusion vers `main`. La description indique : ce qui change, comment le vérifier, les points à valider par l'auteur, les limites connues.
4. La session de supervision relit (chiffres, tests, rendu).
5. Elle fusionne dans `main` : la fusion vaut mise en ligne. L'auteur valide les points signalés dans la description de la demande de fusion.

## 6. Conventions

- Langue du site et de la documentation : français, typographie française, registre sobre.
- Montants en milliards d'euros, virgule décimale, espace insécable avant l'unité.
- Aucune ressource chargée depuis un domaine tiers (bibliothèques, polices, mesure d'audience).
- Pas d'étape de compilation obligatoire : ce qui est dans `main` est ce qui est servi.
- Tests exécutables par `node --test`, sans installation préalable.
- Toute limite connue d'une vue est visible depuis cette vue.
