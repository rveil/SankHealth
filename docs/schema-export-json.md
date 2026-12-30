# Export JSON : schéma du jeu de données

Le menu « Télécharger » propose « Jeu de données complet en JSON » : un seul fichier, `sankhealth-donnees-<version>.json`, qui reprend les données du site avec, pour chaque chiffre, son statut, sa source et sa date de contrôle. Il est indépendant de la vue affichée et se génère dans le navigateur, sans serveur (`src/export-donnees.js`, `jeuDeDonnees`). Ce document décrit la version 1 du schéma ; toute modification incompatible incrémente `schema.version`.

## Structure du fichier

| Clé | Contenu |
|---|---|
| `schema` | `nom` (« sankhealth-donnees »), `version` (entier, version 1 du schéma) et `documentation` (ce document). |
| `site` | `titre`, `version` et `mise_a_jour` du site (AAAA-MM-JJ), `adresse` du site, `citation` recommandée, `licence` des données (ODbL 1.0), `licences` (code, contenus, données) et `mention` de réutilisation. |
| `exporte_le` | Date de l'export (AAAA-MM-JJ) ; `null` si elle n'est pas fournie. |
| `fichiers` | Liste ordonnée des fichiers de données repris sous `donnees`. |
| `donnees` | Un objet par fichier de données du dépôt (`data/<nom>.json`), tel que le site le lit, sans transformation. |

## Fichiers repris sous `donnees`

| Fichier | Contenu |
|---|---|
| `sources` | Registre des sources : libellé, organisme, titre, édition, adresse, dates de consultation. Chaque chiffre y renvoie par un identifiant. |
| `agregats` | Agrégats publiés par année : CSBM, DCSi et leur financement par financeur, ONDAM réalisé et sous-objectifs ; depuis la version 0.65.0, ONDAM voté en loi de financement initiale (`ondam_initial`) et rectifié par la loi de financement suivante (`ondam_rectifie`), total (`ondam`) et sous-objectifs (`so_…`, mêmes clés que le réalisé), au champ de l’année tel que la Commission des comptes les présente. |
| `consommation` | Bloc consommation (financeur → poste → offreur) : financeurs, offreurs, financement par année et par financeur, postes hors CSBM, sous-objectifs de l'ONDAM. |
| `emploi` | Bloc emploi des ressources : destinations, profils d'emploi des offreurs, intermédiaires, clés de répartition. |
| `organismes` | Lecture par organisme : régimes, caisses, familles d'organismes complémentaires, catégories d'établissements, dans leur champ d'origine. |
| `nomenclature` | Catégories d'offreurs, familles de destinations, nœuds d'écart, périmètres, professions. Pas de chiffre. |
| `perspective` | Données de mise en perspective : population, PIB, effectifs de professionnels ; `ipc` (version 0.64.0) : indice des prix à la consommation de l’Insee, ensemble des ménages, moyennes annuelles, base 100 en 2015 (`par_annee.<année>.ensemble`), repère d’inflation des courbes — aucune valeur du jeu n’est corrigée de l’inflation. |
| `ecarts` | Écarts et incohérences connus : constat, hypothèses, vérification nécessaire, sources. |
| `contexte` | Graphiques de contexte des fenêtres « i » du bandeau (depuis la version 0.47.0) : dépenses des administrations publiques par fonction (Insee, COFOG, 2021 à 2025) ; dépense courante de santé en % du PIB par pays (DREES, fiche 29, 2024 et 2025) ; reste à charge et primes par décile de niveau de vie (DREES, Ines-Omar 2023) ; échanges extérieurs de produits de santé (douanes, 2011 à 2025, avec 2000 et 2010). Chaque série est un enregistrement chiffré. |
| `secteurs` | Médecins libéraux par secteur conventionnel (depuis la version 0.53.0) : pour chaque membre des offreurs « Médecins spécialistes » et « Médecins généralistes » et chaque année, parts du secteur 1, du secteur 2 Optam et du secteur 2 hors Optam dans son montant, part des dépassements d’honoraires dans le montant de chaque secteur, part de la prise en charge des cotisations (secteur 1) ; depuis la version 0.58.0, taux de remboursement de la Sécurité sociale et part exonérée de chaque membre (`remboursement`, Open DAMIR) et part des dépassements des spécialistes payée par les complémentaires en ville (`depassements_complementaires`) ; effectifs par secteur, secteur 3 compris (data.ameli). Produit par `outils/importer-secteurs.mjs`. |
| `pathologies` | Dépenses par pathologie (depuis la version 0.46.0) : cartographie des pathologies et des dépenses de l'Assurance Maladie, 2021 à 2024 ; montants par groupe et par poste de la cartographie, totaux publiés, patients, règles de regroupement des postes et de rattachement à l'ONDAM et à la CSBM. Données sous licence ODbL de la source (data.ameli.fr). |

Ne sont pas repris : les textes de l'interface (`textes`), les parcours guidés (`parcours`) et les synonymes de la recherche (`recherche`), qui ne portent aucun chiffre.

## L'enregistrement chiffré

Tout chiffre est porté par un enregistrement : un objet qui contient un champ `statut`. La forme détaillée est celle de `docs/architecture.md`, § 3.2 ; en résumé :

| Champ | Contenu |
|---|---|
| `valeur`, `valeurs` ou `par_annee` | Un nombre ; une série `{ clé: nombre }` ; ou une série par année `{ "AAAA": { clé: nombre } }`. |
| `unite` | `Md€` ou `part` (fraction de 1 : 0,948 = 94,8 %). |
| `annee` | Année à laquelle se rapporte la valeur ; `null` pour une série `par_annee`. |
| `statut` | `officiel` (repris d'une publication), `calcule` (dérivé de chiffres officiels par une règle décrite dans `methode`) ou `estime` (hypothèse de l'auteur). |
| `source` | Identifiant dans `sources` ; `prototype` désigne les valeurs reprises du prototype d'origine sans source documentée. |
| `reference` | Localisation précise dans la source (tableau, fiche, page du PDF). Chaîne vide tant qu'elle n'est pas établie. |
| `date_controle` | Date (AAAA-MM-JJ) à laquelle la valeur a été confrontée à sa source ; `null` tant que ce n'est pas fait. |
| `methode`, `note` | Comment la valeur a été obtenue ; réserve éventuelle. |
| `fourchette` | Bornes d'une estimation : `[bas, haut]` pour une `valeur`, `{ clé: [bas, haut] }` pour une série. |
| `verifications` | Sources qui servent à vérifier la valeur sans y entrer. |

Pour utiliser le fichier : parcourir `donnees` et retenir tout objet qui contient `statut` ; la clé `source` renvoie à `donnees.sources.sources`. Les montants sont en milliards d'euros courants (`Md€`) sauf indication de `unite`.

## Autres exports du site

Le CSV, le classeur Excel et le JSON de la vue (`sankhealth-<périmètre>-<année>.json` : `vue`, `blocs`, `flux`, `export`) portent la vue affichée, avec statut, date de contrôle et sources ; le classeur ajoute les séries par année, le registre des sources, les écarts et un onglet « Lisez-moi » (périmètre, année, réglages, date, version, citation).

Depuis la version 0.98, chaque graphique, courbe, carte et tableau du site a les mêmes formats (`src/export-tableau.js`). Son JSON a une seule forme :

| Clé | Contenu |
|---|---|
| `id`, `titre`, `contexte` | élément exporté, bloc et vue |
| `statut`, `note` | statut commun des valeurs et précautions, s'il y en a |
| `colonnes` | `{ id, libelle, unite }` de chaque colonne |
| `lignes` | un objet par ligne, clés = identifiants des colonnes ; valeurs brutes, pourcentages en points, `null` si non publié |
| `sources` | `{ id, libelle, edition, url }` |
| `export` | site, version, date, adresse de la vue, citation, licences |

La fiche agrandie réunit ses tableaux : `{ titre, tableaux: […], export }`.
