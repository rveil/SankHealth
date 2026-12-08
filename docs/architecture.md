# SankHealth — Architecture

Ce document fixe la structure du site, la forme exacte des données et la façon de les faire évoluer. Il complète la feuille de route (`docs/02-feuille-de-route.md`, § 4 et 6), dont il applique les principes.

## 1. Principes

- **Site statique.** Ce qui est dans `main` est ce que GitHub Pages sert, sous `/SankHealth/`. Aucune étape de compilation : modules JavaScript natifs, chargés tels quels par le navigateur.
- **Aucun domaine tiers.** Bibliothèques et polices sont copiées dans le dépôt ; aucune mesure d'audience. Les seules adresses externes sont les liens vers les sources citées, ouverts par le lecteur.
- **Adresses relatives.** Le site fonctionne sous n'importe quel sous-chemin. Seules les balises d'aperçu de partage (`og:url`, `og:image`) portent l'adresse absolue du site, comme l'exige ce format.
- **Données séparées du code.** Tous les chiffres et les textes sont dans `data/*.json` ; le code ne contient aucune valeur.
- **Tests sans installation.** `node --test` suffit (Node 18 ou plus récent).

## 2. Arborescence

```
index.html              page unique : métadonnées, carte d'import, écran de chargement
lisez-moi.html, guide.html, sources-et-methodes.html, limites.html, versions.html, a-propos.html   pages de documentation (§ 5.2)
.nojekyll               GitHub Pages sert les fichiers tels quels
assets/
  styles.css            styles (thèmes clair « Sobre » et sombre « Éditorial »)
  polices.css           déclarations @font-face
  polices/              Public Sans et Spectral (woff2), licence OFL
  icone.svg, apercu.png icône de l'onglet, image d'aperçu de partage (1200 × 630)
data/                   données (§ 3)
sources/drees/          extrait brut des comptes de la santé de la DREES (jeu « cns_financement ») et son LISEZMOI
sources/ccss/, atih/, ccomptes/, drees-oc/, drees-fiches/, aphp/, assurance-maladie-honoraires/, groupes-cliniques/, chu/, plfss/ (depuis la version 0.16.0 : annexe 6 du PLFSS 2026 ; version 0.19.0 : annexe 6 du PLFSS 2027, consultée, non reprise)
                        extraits des rapports de la CCSS, des notes de l'ATIH, de la note d'exécution budgétaire de la Cour des comptes, des comptes des organismes complémentaires et des fiches des comptes de la santé et des établissements de santé (DREES) et du compte financier 2023 de l'AP-HP cités par data/organismes.json, avec LISEZMOI (adresse, date, empreintes) ; assurance-maladie-honoraires/ : honoraires des médecins libéraux (data.ameli.fr), parts des généralistes de 2021 à 2023 et rapprochement avec les comptes de la santé ; groupes-cliniques/ : chiffre d'affaires publié par les groupes de cliniques (depuis la version 0.11.0) ; chu/ : total des produits des comptes ou rapports financiers de CHU et recettes des plaquettes des Hospices civils de Lyon et du CHU de Montpellier, pages numérisées conservées en image (depuis la version 0.12.0)
src/
  main.js               point d'entrée : charge les données, crée le modèle, monte l'interface
  donnees.js            chargement des fichiers de données, parcours des enregistrements
  statut.js             statuts et provenance des chiffres
  modele.js             construction du graphe des flux
  remunerations.js      modes de rémunération d'un offreur : colonne entre financeurs et offreur dans sa vue isolée
  financeurs.js         niveaux de la colonne des financeurs (régimes, AME, familles de complémentaires), à CSBM constante
  niveaux.js            trois niveaux de détail des offreurs (famille, type, membre) : membres de niveau 2, « Autres », fil d'Ariane
  navigation.js         navigation par zoom : sélection, zoom et sa décomposition, remontée (fil d'Ariane, Échap)
  mise-en-page.js       position des nœuds et tracé des flux
  format.js             mise en forme des nombres (M€ sous 1 Md€) et des dates
  fiches.js             texte et sources de la fiche d'un nœud
  organismes.js         décomposition d'un nœud (financeur ou offreur) par organisme : montant dans son champ, part, montant rapporté, écart de champ, statut (sans navigateur, testé)
  export-csv.js         export des données de la vue (CSV pour tableur français)
  legende.js            légende de la vue affichée
  interface/            composants : app, diagramme, fiche et son panneau latéral, limites,
                        tableau des flux, fenêtre modale, export d'image, couleurs, contrastes
vendor/                 Preact et htm, copiés de leurs paquets npm (voir vendor/LISEZMOI.md)
outils/
  serveur.mjs           serveur local qui reproduit l'adresse GitHub Pages
  extraire-origine.mjs  extrait du prototype d'origine les scripts de référence des tests
  importer-drees.mjs    dérive de l'extrait DREES les financements des offreurs et les agrégats CSBM et DCSi ; depuis la version 0.26.0, le financement de chaque famille d'organismes complémentaires (f210, f220, f230) par offreur
  json.mjs              écriture des fichiers de données (mise en forme stable)
  captures.mjs          captures d'écran de la version courante (Playwright)
  profils-emploi.mjs    calcul des profils d'emploi (data/emploi.json) à partir des comptes publiés
  importer-remunerations.mjs  modes de rémunération par offreur (ouvrage des comptes de la santé 2026) ; produit modes_remuneration de data/consommation.json
  captures-remunerations.mjs  captures de la vue par mode de rémunération (docs/captures/remunerations/)
  captures-zoom.mjs     captures de la navigation par zoom (docs/captures/zoom/, échelle 2)
  captures-financeurs.mjs  captures des niveaux de la colonne des financeurs (docs/captures/financeurs/, 1440, 1280, 1024 px et téléphone)
  importer-organismes.mjs  valeurs lues par organisme (CCSS, ATIH) et règles de calcul des parts ; produit data/organismes.json
tests/                  tests node --test (§ 7), fichiers de référence, outils de test
                        (tests/outils/axe : axe-core, injecté par le test d'accessibilité)
docs/                   cadrage, architecture, captures avant/après
```

## 3. Données

### 3.1 Les fichiers

| Fichier | Contenu |
|---|---|
| `sources.json` | Registre des sources : chaque chiffre y renvoie par un identifiant. |
| `agregats.json` | Agrégats publiés par année : CSBM, DCSi et leur financement par financeur (DREES), ONDAM réalisé et ses sous-objectifs, indemnités journalières des soins de ville de l'ONDAM. |
| `consommation.json` | **Bloc consommation** (financeur → poste → offreur) : financeurs, offreurs avec leur règle de correspondance aux postes de la DREES et leur financement par année et par financeur, postes hors CSBM, sous-objectifs et postes de l'ONDAM. |
| `emploi.json` | **Bloc emploi des ressources** : destinations, profils d'emploi des offreurs, intermédiaires, clés de répartition communes (« blocs »), parts importées. |
| `organismes.json` | **Lecture par organisme** (lot 5) : régimes d'assurance maladie obligatoire, caisses, familles d'organismes complémentaires, catégories d'établissements. Chaque montant est dans son champ d'origine, nommé ; les parts et les écarts de champ permettent de le rattacher à un nœud du diagramme. Pas encore lu par le site (phase B). |
| `nomenclature.json` | Catégories d'offreurs, familles de destinations, nœuds d'écart, périmètres, professions. Pas de chiffre. |
| `textes.json` | Textes des fiches, note méthodologique, aide, pied de page, panneau « Limites ». |
| `perspective.json` | Données de mise en perspective (lot 3) : population au 1er janvier, PIB à prix courants, effectifs de professionnels ; correspondances entre offreurs et effectifs. |
| `recherche.json` | Synonymes de la recherche (« kiné », « mutuelles », « IJ »…) reliés aux entités. Pas de chiffre. |
| `parcours.json` | Lectures guidées : la démo (dix à douze étapes) et les questions d'« Explorer » (une étape) ; chaque étape est un état de l'outil et un texte à gabarits ; une étape de la démo désigne aussi la commande qu'elle met en évidence. Pas de chiffre. |
| `site.json` | Version et date de mise à jour du site. |

Les deux blocs sont séparés parce qu'ils n'ont pas la même origine : la consommation pourra être alimentée par un système décisionnel (lot 7) ; l'emploi des ressources relève des comptes des offreurs (lot 2).

### 3.2 L'enregistrement chiffré

Tout chiffre est porté par un **enregistrement** : un objet qui contient un champ `statut`. Aucun nombre ne figure hors d'un enregistrement, à l'exception des rangs d'affichage (`ordre`, `colonne`) et des années (`annee`, `annee_par_defaut`) ; un test le vérifie.

| Champ | Obligatoire | Contenu |
|---|---|---|
| `valeur`, `valeurs` ou `par_annee` | oui | Un nombre ; une série `{ clé: nombre }` ; ou une série par année `{ "AAAA": { clé: nombre } }`. Tous les éléments partagent les métadonnées de l'enregistrement. |
| `unite` | oui | `Md€` ou `part` (fraction de 1 : 0,948 = 94,8 %). |
| `annee` | oui | Année à laquelle se rapporte la valeur ; `null` pour une série `par_annee`, dont les clés sont les années. |
| `statut` | oui | `officiel` (repris tel quel d'une publication), `calcule` (dérivé de chiffres officiels par une règle explicite, décrite dans `methode`) ou `estime` (hypothèse de l'auteur). |
| `source` | oui | Identifiant dans `sources.json`. `prototype` désigne les valeurs reprises du prototype d'origine sans source documentée. |
| `reference` | oui | Localisation précise dans la source (tableau, fiche, page). Pour un PDF, le numéro de page est celui du fichier (« p. 72 du PDF »), non celui imprimé en pied de page. Chaîne vide tant qu'elle n'est pas établie. |
| `date_controle` | oui | Date (AAAA-MM-JJ) à laquelle la valeur a été confrontée à sa source ; `null` tant que ce n'est pas fait. |
| `methode` | si `estime` ou `calcule` | Comment la valeur a été obtenue. Un chiffre estimé sans méthode doit au moins porter une `note`. |
| `note` | non | Réserve ou point à vérifier. |
| `fourchette` | non | Bornes d'une estimation (statut `estime`), dans l'unité de la valeur : `[bas, haut]` pour une `valeur`, `{ clé: [bas, haut] }` pour une série `valeurs` (toutes les clés n'ont pas à être bornées). |

Exemples :

```json
"csbm": {
  "valeur": 256.451579, "unite": "Md€", "annee": 2025, "statut": "officiel", "source": "drees_cns",
  "reference": "data.drees, jeu « cns_financement » (comptes de la santé, édition 2026), poste p00000 …, financeur f000, année 2025.",
  "date_controle": "2026-12-06"
}
```

```json
"financement": {
  "par_annee": { "2024": { "amo": 8.900691, "etat": 0.046606, "amc": 1.695503, "menages": 0.748449 }, "…": {} },
  "unite": "Md€", "annee": null, "statut": "officiel", "source": "drees_cns", "reference": "…", "date_controle": "2026-12-06"
}
```

Un **profil d'emploi** répartit les recettes d'un offreur ou d'un intermédiaire entre les destinations. Ce n'est pas lui-même un enregistrement : il porte des `composantes`, dont chacune est un enregistrement avec son propre statut, sa source et, s'il s'agit d'une estimation, sa fourchette. Une composante prend l'une de trois formes :

- `valeurs` : parts directes, par destination ou intermédiaire ;
- `bloc` et `valeur` : une clé de répartition commune de `emploi.json` (`blocs`), multipliée par `valeur` ;
- `profil` et `valeur` : la répartition d'un autre profil, multipliée par `valeur` (par exemple, les honoraires perçus en clinique répartis comme les recettes des médecins spécialistes).

```json
{
  "id": "mg", "libelle": "Médecins généralistes", "applique_a": ["mg"], "annee": 2023,
  "description": "Insee, Ésane 2023, sous-classe 8621Z.",
  "composantes": [
    { "valeurs": { "prelevements": 0.036, "amortissements": 0.038 }, "unite": "part", "annee": 2023,
      "statut": "calcule", "source": "insee_esane_2023", "reference": "…", "date_controle": "2026-12-06", "methode": "…" },
    { "valeurs": { "rev_mg": 0.448, "prelevements": 0.192 }, "unite": "part", "annee": 2023,
      "statut": "estime", "source": "insee_esane_2023", "reference": "…", "date_controle": null, "methode": "…",
      "fourchette": { "rev_mg": [0.405, 0.493], "prelevements": [0.156, 0.230] } }
  ]
}
```

Une même destination peut apparaître dans plusieurs composantes : ses parts s'additionnent, ses bornes aussi. L'ordre des clés fixe l'ordre des flux. Chaque profil totalise 100 % (test de conservation) ; si un profil s'en écartait, l'écart serait affiché (§ 4.3), jamais absorbé.

Les profils et les blocs sont produits par `outils/profils-emploi.mjs`, qui contient les valeurs lues dans les sources (avec leur localisation) et les règles de calcul, puis réécrit `blocs` et `profils` dans `emploi.json` (`node outils/profils-emploi.mjs --ecrire`). Pour modifier un profil, modifier ce script plutôt que le fichier de données.

### 3.3 Le registre des sources

```json
"drees_cns": {
  "libelle": "DREES — Comptes de la santé, édition 2026 (jeu « cns_financement »)",
  "organisme": "DREES", "titre": "Les comptes de la santé — répartition par financeur …",
  "edition": "Édition 2026 (données 2010 à 2025) …", "url": "https://data.drees.solidarites-sante.gouv.fr/…",
  "date_consultation": "2026-12-06", "note": "…"
}
```

`libelle` est le texte affiché dans les fiches ; `url` pointe vers le document ou le jeu de données utilisé, et vaut `null` quand aucun lien n'est disponible (le libellé est alors affiché sans lien). Une source consultée renseigne `edition` et `date_consultation` ; un chiffre n'a de `date_controle` que si sa source a été consultée ce jour-là (test).

### 3.4 Forme des autres fichiers

**`agregats.json`** : `edition_drees` (édition des comptes de la santé, affichée dans la note méthodologique) ; `annee_par_defaut` ; `annees.{AAAA}` avec `donnees_provisoires` (facultatif) et les enregistrements `csbm`, `dcsi`, `ondam` (ONDAM réalisé), `financement_csbm` et `financement_dcsi` (séries par financeur détaillé, Md€), `ondam_sous_objectifs` (série par sous-objectif, Md€) et `ij` (indemnités journalières des soins de ville de l'ONDAM, assiette de la vue ONDAM). Le financement de la CSBM peut aussi être donné en parts (`unite: "part"`, par financeur du diagramme), forme de la copie de référence.

**`consommation.json`** :

- `financeurs` : `{ id, libelle, court, couleur, composantes }`, où `composantes` liste les financeurs détaillés qu'il regroupe (« secu » = `amo` + `etat`) ; `financeurs_detail` : `{ id, libelle, court, couleur }`. Financeurs détaillés et codes de la DREES : `amo` = Sécurité sociale (f110), `etat` = administrations publiques centrales et locales (f120), `amc` = organismes complémentaires (f200), `menages` (f300), `entreprises` (f400, hors CSBM) ;
- `detail_financeurs` (depuis la version 0.26.0) : niveaux de la colonne des financeurs, sous les financeurs détaillés (`src/financeurs.js`). Un groupe par nœud décomposé, dans l'ordre parent d'abord : `{ financeur (parent : financeur détaillé amo, etat, amc, ou membre d'un groupe précédent), libelle (« par groupe de régimes »), niveau (nom du niveau dans la fenêtre « i »), regle, description?, hypothese?, membres, reste?, denominateur?, exclus?, attendus? }`. Chaque membre `{ id, libelle, court, description, organisme? (fiche de rattachement), … }` selon la règle : `postes` (`drees.financeur` : code f210, f220 ou f230 ; `financement` : enregistrement `par_annee` dont chaque année donne le montant **par offreur**, Md€, écrit par `outils/importer-drees.mjs` ; les familles d'un offreur totalisent son financement par le parent), `parts` (`organismes` : identifiants de `organismes.json` dont les parts s'additionnent, rapportées à celles de `denominateur` ; part la plus récente reportée, signalée), `montant` (`organisme` et `mesure: { objet, cles }` : montant lu dans une mesure, rapporté au montant du parent dans la CSBM ; depuis la version 0.27.0, `blocs: [{ libelle, cles, offreurs }]` le répartit bloc par bloc, chaque bloc entre ses offreurs (`"autres"` : le reste des offreurs) au prorata de leur montant pour le parent, et `ancre: true` donne au nœud le statut du montant lu). Depuis la version 0.27.0 aussi, pour la règle `parts` : `cle_mesure: { libelle, cles, cles_par_organisme? }` remplace les parts des organismes par une somme de clés de leur mesure de l'année (colonne « PUMa » de la CCSS ; `total` pour le régime général), et `hors: { membre, libelle, organisme, mesure, blocs }` prend un montant avant la clé et le verse entièrement à un membre (soins AT-MP du régime général) ; une composante sans valeur l'année (part nulle) n'est pas affichée. `reste` `{ id, libelle, court, description }` nomme le nœud obtenu par différence (à défaut `autres.<parent>`, « Autres »). Un groupe sans membre doté de données pour l'année (`membres: []`, organisme absent, dénominateur incomplet) n'est pas affiché ; `attendus` dit ce qui manque. Groupes (version 0.27.0) : `amo` (régime général, MSA, régimes spéciaux ; clé « PUMa » des douze régimes de `regimes_maladie` hors invalidités spécifiques, appliquée hors soins AT-MP du régime général, versés au régime général), `amo_rg` (AT-MP : organisme `cnam_atmp`, blocs établissements et ville ; branche maladie par différence), `amo_msa` (exploitants, salariés), `amo_rs` (régimes spéciaux ; Assemblée nationale et Sénat sans part de droit commun), `etat` (AME, « Total AME » des crédits exécutés ; reste par différence : hôpitaux militaires, invalides de guerre et autres), `amc` (mutuelles, institutions de prévoyance, entreprises d'assurance) ; sans données : `amc_mutuelles`, `amc_ip`, `amc_ea` (principaux organismes). Les identifiants sont distincts de ceux des offreurs et des organismes (`org.<id>`).
- `regroupements_offreurs` : `{ id, libelle, categorie, ordre }` (vue agrégée). Le poste p11000 de la DREES (soins hospitaliers publics, ESPIC compris) est partagé entre deux familles, « Hôpitaux publics » (`agg_es_pub` : CHU et CHR, centres hospitaliers) et « ESPIC » (`agg_espic`) : chacune est estimée, leur somme est le poste publié ;
- `offreurs` : `{ id, libelle, categorie, regroupement, drees, financement }`. `drees` est la règle de correspondance : `postes` (codes de postes de la DREES dont l'offreur est la somme), `poids` (enregistrement facultatif : part relative quand plusieurs offreurs se partagent les mêmes postes ; pour le secteur hospitalier public, part de chacun des trois groupes de l'ATIH (CHU, centres hospitaliers, ESPIC) dans les produits assurance maladie de la note d'analyse 2022, avec `composantes`, fourchette et méthode ; écrits par `outils/importer-organismes.mjs --ecrire`), `report_negatif` (facultatif : report d'un montant négatif publié sur un autre offreur). `financement` est l'enregistrement `par_annee` (Md€ par financeur détaillé) que `outils/importer-drees.mjs` en dérive ; son statut est `officiel` (un poste repris tel quel), `calcule` (somme de postes, poste obtenu par différence, report) ou `estime` (part d'un poste) ;
- `detail_offreurs` (niveau 2, depuis la version 0.9.0) : un groupe par offreur détaillable, `{ offreur, libelle, regle, denominateur?, meme_champ?, attendus?, lacune?, membres }`. `libelle` dit le critère du détail (« par tranche de produits (ATIH) »). `regle` vaut :
  - `parts` : chaque membre `{ id, libelle, court?, organisme }` renvoie à un organisme de `organismes.json` ; sa part de l'année (`parts`, à défaut la plus récente, signalée), rapportée à la somme des parts de `denominateur` (organismes qui couvrent l'offreur dans le même champ), s'applique au montant de l'offreur. Une part tirée d'un autre champ que la CSBM rend le montant estimé, sauf `meme_champ: true` ;
  - `postes` : chaque membre `{ id, libelle, court?, drees: { postes }, financement }` est un sous-poste de la DREES ; `outils/importer-drees.mjs` écrit son `financement` (Md€ par financeur détaillé et par année), ajusté pour que les membres totalisent l'offreur financeur par financeur ; un total « complémentaires et ménages » publié seul est partagé selon la proportion de l'offreur (estimé), un montant négatif publié est reporté sur les autres membres du même financeur (calculé), et `methode` le dit.
  Avec `meme_champ`, le montant du membre est observé (statut `calcule`) mais la répartition par financeur de ses flux reste celle de l'offreur : flux estimés. Le reste (offreur moins ses membres) forme un nœud `autres.<offreur>`, nommé « Autres » ou, depuis la version 0.12.0, selon `libelle_autres` et `court_autres` du groupe (« Autres CHU et CHR ») ; au plus 12 nœuds, « Autres » compris (les plus petits membres y sont regroupés). Un membre sans part pour l'année (par exemple une spécialité avant 2025) est compté dans « Autres ». `attendus` et `lacune` (identifiant d'une lacune de `organismes.json`) décrivent ce qu'un groupe ne couvre pas encore (groupe sans membres, ou membres manquants) : aucun chiffre n'est inventé. Depuis la version 0.10.0, `ms` (dix spécialités en 2025 et imagerie), `mg` (hors MEP et MEP, 2024 et 2025) et `chu_chr` (AP-HP et autres CHR, 2021 à 2024, poids 2024 reporté en 2025) portent des membres, écrits par `outils/importer-organismes.mjs --ecrire` (`groupesFins`) ; depuis la version 0.11.0, `cliniques` aussi (groupes de cliniques) ; depuis la version 0.12.0, les membres de `chu_chr` sont l'AP-HP et des CHU isolés (Hospices civils de Lyon, AP-HM, CHU de Lille, de Nice et de Dijon ; Bordeaux et Montpellier depuis la version 0.13.0), dont la part (total des produits de l'établissement ÷ recettes des hôpitaux publics de la DREES) est rapportée à la somme des poids de l'AP-HP et des autres CHR ;
- `modes_remuneration` (depuis la version 0.15.0, écrit par `outils/importer-remunerations.mjs --ecrire`) : `{ groupes, lacunes }`. Un groupe par offreur décomposé, `{ offreur, libelle, reference, modes }` ; chaque mode `{ id, libelle, court, groupe (activite, forfaits, cotisations), regle, exercice_coordonne?, description, financement }`, où `financement` est un enregistrement `par_annee` (Md€ par financeur détaillé). `regle` : `poste` (sous-poste du jeu cns_financement, financement publié), `amo` (montant publié d'un contrat ou de la prise en charge des cotisations, versé par l'Assurance maladie), `reste` (financement de l'offreur moins celui des autres modes ; au prorata des montants publiés s'ils sont plusieurs : estimé) ; depuis la version 0.16.0, pour les hôpitaux publics et les ESPIC, `structure` (part du compartiment dans les financements de l'Assurance maladie au secteur ex-DG en 2024, annexe 6 du PLFSS 2026 moins les cliniques, appliquée au financement Sécurité sociale de l'offreur : estimé ; depuis la version 0.20.0, la dotation socle des MERRI est d'abord répartie entre les trois offreurs selon les parts des catégories d'établissements en 2023, `SOCLE_MERRI`, `PARTS_SOCLE`, `RATTACHEMENT_SOCLE`, et la structure hors dotation socle s'applique au reste) et `financeur` (financement de l'offreur par l'État, ou par les complémentaires et les ménages, repris tel quel) ; leur groupe porte un `ecart_champ` (total ex-DG de l'ONDAM contre financement Sécurité sociale des trois offreurs, affiché dans la fiche), et depuis la version 0.19.0 son `explication` (enregistrement : `methode`, `valeurs` : déficit global des hôpitaux publics de l'année, reste non expliqué). Les modes d'un offreur totalisent son financement, financeur par financeur. `lacunes` : `{ offreurs, motif }` pour les offreurs que les sources ne décomposent pas (autres auxiliaires médicaux, biens médicaux) ;
- `anciens_offreurs` : `{ id, libelle, vers, note }`, identifiants retirés (version 0.8.0 : `aphp`, `autres_pub`) ; un ancien lien ouvre le membre qui reprend l'organisme du même identifiant, sinon l'offreur `vers` ;
- `postes_hors_csbm` : `{ id, libelle, categorie, perimetres, drees, financement }` pour les postes de la DCSi (soins de longue durée, prévention, gouvernance) ; un poste propre à l'ONDAM (indemnités journalières) porte à la place `montant_agregat`, clé de l'agrégat annuel qui donne son montant ;
- `ondam` : `financeur` (libellé du financeur de la vue), `assiette_financeurs` (financeurs détaillés de l'assiette « regroupement »), `sous_objectifs` : `{ id, libelle, postes }` (montants dans `agregats.json`), `postes` : `{ id, libelle, categorie, assiette, regroupements? }`, où `assiette` vaut `regroupement` (financement par la Sécurité sociale des offreurs d'un regroupement, l'année affichée ; `regroupements` en réunit plusieurs : le poste « Établissements publics et ESPIC » couvre les familles `agg_es_pub` et `agg_espic`), `poste_hors_csbm` (montant du poste hors CSBM) ou `sous_objectif` (poste seul dans son sous-objectif).

**`emploi.json`** :

- `destinations` : `{ id, libelle, famille }` ; `regroupements_destinations` : `{ id, libelle, famille, ordre }` ;
- `parts_importees` : série, par destination ou regroupement, de la part supposée importée, avec sa fourchette ;
- `intermediaires` : `{ id, libelle, categorie, couleur }` ;
- `blocs` : clés de répartition communes, en séries totalisant 100 % (répartition des salaires hospitaliers médicaux et non médicaux par métier) ;
- `profils` : voir § 3.2 ; chaque offreur et chaque intermédiaire relève d'un seul profil.

**`organismes.json`** (produit par `outils/importer-organismes.mjs`, lu seulement par les tests tant que l'interface ne l'utilise pas) :

- `organismes` : `{ id, libelle, court, type, noeuds, noeud_detail?, caisse?, regimes?, champ, mesures, parts?, absence? }`. `type` vaut `regime`, `caisse`, `famille_complementaires`, `categorie_etablissements`, `etablissement`, `specialite` (spécialité médicale, mode d'exercice d'un généraliste, imagerie : depuis la version 0.10.0) ou `groupe_etablissements` (groupe de cliniques privées, mesuré par son chiffre d'affaires France : depuis la version 0.11.0 ; Almaviva Santé, depuis la version 0.12.0, par le chiffre d'affaires du groupe, Canada compris) ; depuis la version 0.12.0, un `etablissement` peut être un CHU isolé, mesuré par le total des produits de son compte financier (ou, pour les Hospices civils de Lyon, par les recettes de leur plaquette annuelle) et rattaché aux autres CHR par `detail_de` ; `noeuds` liste les identifiants du diagramme auxquels l'organisme se rattache (financeur : `secu`, `amc` ; offreur : `chu_chr`, `ch`, `espic`, `cliniques`) ; `noeud_detail` précise le financeur détaillé (`amo`, `etat`) ; `champ` dit en clair ce que mesure le montant. Depuis la version 0.10.0 : `meme_champ: true` (l'organisme est mesuré dans le même champ que son nœud : la part appliquée au montant du nœud ne porte pas l'hypothèse de changement de champ) et `detail_de` (identifiant d'un organisme que celui-ci détaille, comme l'AP-HP pour la catégorie « CHU » : sa ligne ne s'ajoute pas à la somme du nœud) ; un organisme dont la source ne publie qu'un poids (AP-HP, autres CHR) n'a pas de `mesures` mais des `parts` de statut `officiel`. Depuis la version 0.11.0, une part peut porter `meme_champ: false` et `champ_court` : elle vient d'une autre source que les autres parts de l'organisme (généralistes de 2021 à 2023, d'après les honoraires de l'Assurance Maladie), et le montant rapporté redevient une estimation pour cette année-là. `mesures` est une liste d'enregistrements, un par année (le rapport de la CCSS varie selon l'année) ou une série `par_annee` ; ce sont des montants en Md€ **dans le champ de la source**, jamais la part du nœud. `parts` donne la clé de répartition (`unite: "part"`, statut `calcule`, méthode écrite) qui permet de rattacher l'organisme au nœud ; les parts d'un même type totalisent 100 %. Un organisme dont aucun montant n'a été lu porte `absence` (« non publié à cette maille… » ou « source non consultée… ») et `mesures` vide : aucun chiffre n'est inventé.
- `ensembles` : un par nœud ou groupe de nœuds, avec `total_source` (total publié par la source), `ecart_champ` (total de la source, montant du nœud, écart : affiché, jamais absorbé), `base` et `consolidation` pour les régimes, `comparaison_poids_actuels` et `proposition_poids` pour le secteur hospitalier public. Toute clé qui commence par `ecart_champ` est affichée comme un écart de champ (par exemple `ecart_champ_assurance_maladie` : honoraires de l'Assurance Maladie contre la CSBM). Pour les spécialistes, `raccord_editions` raccorde le total de chaque édition des comptes de la santé à celui de l'édition 2026, et `rapprochement_assurance_maladie` décompose l'écart avec les honoraires de l'Assurance Maladie.
- `lacunes` : ce qui n'a pas été trouvé et pourquoi.
- Selon l'organisme : `comptes_oc` (comptes des organismes complémentaires de la DREES : cotisations, prestations, frais, résultat ; par contrat), `ecart_champ` propre à l'organisme (AME, familles d'organismes complémentaires), `note` (point à valider par l'auteur). Chaque mesure porte un `objet` (nom court de ce qu'elle mesure). Pour les hôpitaux : `poids_avant` (poids du prototype, ramenés à leur somme) et `poids_appliqués` (`poids_appliques`, ceux de `consommation.json`).

**`nomenclature.json`** : `categories` et `familles` (`{ id, libelle, couleur, ordre }`), `noeuds_ecart` (`{ id, libelle, colonne }`), `perimetres` (`{ id, libelle, nom_complet, note, indicateur }` ; la note peut contenir `{montant}` (agrégat du périmètre) et `{annee}` ; `indicateur` est le sous-titre du bandeau), `professions` (`{ id, libelle, offreurs }`).

**`textes.json`** : `fiches.categories`, `fiches.noeuds`, `fiches.familles`, `fiches.financeurs`, chacun `{ id: { texte, sources, a_valider? } }` ; `note_methodologique` (peut contenir `{annee}`, `{edition}` et `{provisoire}`), `aide_diagramme` ; `pied_de_page` (`signature`, `prototype`) ; `limites` (`titre`, `introduction`, `points: [{ titre, texte }]`). `a_valider: true` signale un texte provisoire : la fiche l'indique au lecteur.

## 4. Modèle de calcul

### 4.1 Construction du graphe

Le graphe a quatre colonnes : financeurs (0), offreurs ou postes (1), intermédiaires (2), destinations (3).

- **Financeurs → offreurs** : pour l'année affichée, montant de chaque financeur détaillé lu dans `financement.par_annee`, regroupé par financeur du diagramme ; le lien garde le détail (`detail`). Le montant de l'offreur est la somme de ses financements.
- **Offreurs → intermédiaires et destinations** (CSBM seulement) : montant × profil d'emploi ; puis intermédiaires → destinations selon leur propre profil. Le profil, établi sur les comptes 2023 (lot 2), est appliqué à toutes les années ; la note méthodologique le rappelle pour l'année affichée.
- **Intermédiaires masqués** (option `intermediaires: false` de `buildGraph`, `contournerIntermediaires`, depuis la version 0.22.0) : la vue ne montre les intermédiaires que dans un zoom qui les demande. Ailleurs, chaque intermédiaire est retiré : chacun de ses flux sortants est réparti entre ses flux entrants au prorata, et chaque part relie directement l'amont à l'aval (fourchette au même prorata, provenance combinée ; un lien existant entre les deux blocs est complété). Les montants des offreurs et des destinations sont inchangés.
- **Pas de calage** : les colonnes sont la somme des montants des données. Les tests vérifient qu'elles égalent l'agrégat publié du périmètre et son financement, chaque année.
- **DCSi** : offreurs de la CSBM et postes hors CSBM dont `perimetres` contient `dcsi` (soins de longue durée, prévention, gouvernance) ; pas de colonne aval.
- **ONDAM** : chaque sous-objectif (montant réalisé de l'année) est réparti entre ses postes au prorata de leur assiette. Si les sous-objectifs publiés, arrondis, totalisent moins que l'ONDAM publié, l'écart est affiché dans un poste « Écart d'arrondi des sous-objectifs ».
- **Vues** : les colonnes peuvent être agrégées (regroupements) ou détaillées ; le financeur « Assurance maladie + État » peut être ventilé en Sécurité sociale et État et collectivités, selon le détail porté par chaque lien.
- **Niveaux de détail des offreurs** (`src/niveaux.js`) : niveau 0, les familles (`regroupements_offreurs`) ; niveau 1, les types d'organismes et les professions (`offreurs`), catégories homogènes ; niveau 2, les membres d'un offreur (`detail_offreurs`), dans la vue isolée de cet offreur seulement (option `detailMembres` de `buildGraph`, CSBM et DCSi). L'offreur cède la place à ses membres et à « Autres » : flux entrants selon le financement propre du membre (règle `postes`) ou sa part de l'offreur (règle `parts`) ; flux sortants selon le profil d'emploi de l'offreur, au prorata du montant du membre (hypothèse : statut estimé). La somme des membres égale l'offreur, flux par flux ; les tests le vérifient pour chaque année, chaque offreur détaillable, en CSBM et DCSi, financeurs détaillés ou non.

- **Niveaux des financeurs** (`src/financeurs.js`, depuis la version 0.26.0) : option `detailFinanceur` de `buildGraph` (CSBM seulement), appliquée en dernier, après la ventilation des financeurs : les ancêtres du nœud demandé sont décomposés pour qu'il figure dans le graphe, puis lui-même s'il a des composantes cette année. Chaque flux du parent vers une cible (offreur, famille, membre de niveau 2 ou mode, ramenés à leurs offreurs) est réparti entre les composantes selon leur montant pour les offreurs de la cible, rapporté à celui du parent : la somme des composantes égale le parent, flux par flux et offreur par offreur. Statut : celui du flux du parent combiné à celui de la composante (familles de complémentaires : officiel, montant publié ; régimes et AME : estimé, part tirée d'un autre champ appliquée uniformément ; reste : le plus faible des membres). Les nœuds portent `membreDeFinanceur`, `racine`, `niveauFinanceur` et leur `color` (nuance de celle du parent) ; les familles de complémentaires sont ancrées sur le montant publié (provenance propre). Pas de plafond de nœuds (neuf régimes spéciaux au plus).
- **Modes de rémunération** (`src/remunerations.js`, depuis la version 0.15.0) : dans la vue isolée (le zoom, depuis la version 0.21.0) d'un offreur décomposé (type de niveau 1, famille d'un seul offreur, ou l'un de ses modes), option `modes` de `buildGraph` (CSBM et DCSi). « Par mode » et « Détailler » sont exclusifs (les modes l'emportent) : un mode et une composante peuvent se recouvrir (l'imagerie des spécialistes), le prorata les mêlerait. Une colonne 0,5 s'insère entre financeurs et offreurs : chaque flux financeur → offreur (ou membre, ou famille) est réparti entre les modes selon la part de chaque mode dans le financement de l'offreur, financeur détaillé par financeur détaillé ; chaque mode renvoie la même quantité vers l'offreur. Les financeurs, l'offreur et l'aval sont inchangés (montants et statuts) ; chaque mode reçoit son financement de l'année. Le modèle sait insérer les modes devant les membres d'un offreur (part de chaque mode dans un membre selon la part du membre dans chaque financeur : estimé), testé, mais la vue ne le propose pas. La mise en page donne alors cinq positions aux colonnes (0, 0,5, 1, 2, 3) ; un nœud de mode mesure au moins la hauteur de son libellé.

Le format du graphe (nœuds, liens) est documenté en tête de `src/modele.js`.

### 4.2 Statut affiché et provenance

Chaque lien porte la **provenance** des enregistrements dont il dépend : leur statut le plus faible (`officiel` < `calcule` < `estime`) et leur date de contrôle la plus ancienne, ou aucune si l'un d'eux n'a pas été contrôlé (`src/statut.js`). Un nœud prend la provenance de ses flux entrants (sortants s'il n'en a pas), sauf s'il est ancré sur un agrégat : les financeurs (CSBM, DCSi : financement publié ; ONDAM : ONDAM publié), les postes seuls dans leur sous-objectif, et les regroupements qui contiennent tous les offreurs se partageant un poste de la DREES (le secteur hospitalier public, somme des trois catégories estimées, est officiel).

La provenance d'un flux d'un offreur vers une destination combine celle des seules composantes du profil qui alimentent cette destination.

**Fourchettes.** Un flux dont la part porte une fourchette reçoit des bornes `bas` et `haut` (Md€), recalées et agrégées comme sa valeur. Un nœud dont un flux entrant est borné reçoit une `fourchette` : somme des bornes de ses flux entrants, les flux non bornés comptant pour leur valeur. Les importations (`importationsFourchette`) combinent les bornes des destinations et celles des parts importées.

La fiche d'un offreur ou d'un poste dont le montant n'est pas repris tel quel affiche la méthode de son financement (répartition estimée, somme de postes, report d'un montant négatif publié). En vue ONDAM, un poste seul dans son sous-objectif n'est pas libellé : le libellé du sous-objectif suffit. Une année marquée `donnees_provisoires` est signalée près du choix de l'année, dans le bandeau, les fiches, le tableau des flux et les exports.

À l'écran : un nœud estimé est hachuré ; la fiche affiche la pastille du statut réel, « Non contrôlé » tant qu'il n'y a pas de date de contrôle, et la fourchette quand elle existe (« Estimation : 37 à 47 Md€ ») ; le bandeau « Importations » affiche la sienne.

### 4.3 Écarts de répartition

Depuis le lot 2, tous les profils totalisent 100 % et ces nœuds n'apparaissent plus. Le mécanisme est conservé et testé : quand un profil d'emploi ne totalise pas 100 %, l'écart est rendu visible, sans être absorbé :

- profil inférieur à 100 % : la part non répartie va vers le nœud **« Non réparti »** (colonne des destinations) ;
- profil supérieur à 100 % : la part répartie en trop vient du nœud **« Excédent de répartition »** (colonne des financeurs). Elle n'est pas comptée dans le montant de l'offreur, mais l'est dans la hauteur de son nœud, pour que les flux restent jointifs.

Ainsi, ce qui entre dans un nœud en sort. La fiche d'un offreur concerné et celle des nœuds d'écart détaillent les écarts. L'option `ecarts: false` du modèle les masque (utilisée pour le bandeau des importations et la comparaison à l'original).

## 5. Code

| Module | Rôle |
|---|---|
| `donnees.js` | `chargerDonnees(lire)` lit les dix fichiers ; dans le navigateur par HTTP (`lireParHttp`), dans les tests sur le disque. |
| `modele.js` | `creerModele(donnees)` renvoie les nomenclatures et `buildGraph(année, options)`, `importations(année)`, `importationsFourchette(année)`, `ecartsProfils(année)` ; `detaillerProfil` et `resoudreProfil` résolvent un profil d'emploi. |
| `mise-en-page.js` | `computeGraph(graphe, dimensions, déplacements, familles)` : positions, épaisseurs, tracés. Depuis la version 0.23.0, `dimensions.positions` fixe la place de chaque colonne (fraction de la largeur utile), affichée ou non, et `dimensions.intermediairesHorsFlux` place les intermédiaires hors des flux directs (`placerIntermediaires`, `bandeA`) ; sans ces options, la mise en page d'origine. |
| `interface/app.js` | Composant principal : état, page d'arrivée (périmètre, année, « Explorer », « Démo »), volets « Affichage » et « Filtres », étiquettes des filtres actifs, menu « Partager », interactions (molette, glisser, Échap). |
| `interface/diagramme.js` | Rendu SVG du diagramme : colonnes à place fixe (CSBM : financeurs, modes, offreurs, intermédiaires, destinations à 0, ¼, ½, ¾ et 1 de la largeur utile ; DCSi : financeurs, modes, postes à 0, ½ et 1 ; ONDAM : postes au tiers), marge droite fixe (322 unités), montant sous le libellé seulement s'il reste de la place jusqu'au libellé suivant, libellés serrés masqués au profit du nœud le plus important (affichés au survol). |
| `interface/fiche.js`, `limites.js`, `tableau.js` | Fiche d'un nœud (dans le panneau latéral depuis la version 0.21.0), fenêtres du panneau « Limites » et du tableau des flux (alternative textuelle du diagramme). |
| `interface/panneau.js` | Panneau de la fiche (version 0.21.0 ; depuis la version 0.22.0, il suit la sélection) : région nommée, non modale (ni voile ni piège à focus) ; prend le focus quand le lecteur l'a demandé (« Explorer », lien d'une fiche), le rend au diagramme à la fermeture ; barre repliée au bas de l'écran en deçà de 1 100 px (`repliee`). |
| `interface/fenetre.js` | Fenêtre modale commune (« Explorer », « Limites », tableau des flux, aide) : focus piégé, rendu au déclencheur à la fermeture, plein écran sur téléphone. Pendant la démo, « Explorer » s'ouvre en fenêtre flottante (`flottante`) : ni voile, ni piège à focus, ni prise de focus. |
| `interface/export-image.js` | Export de la vue en SVG (police embarquée, ligne de source) et en PNG (dessin du SVG sur un canevas), dans le navigateur. |
| `interface/contraste.js` | Rapport de contraste WCAG ; ajustement des textes colorés et de l'encre des puces au niveau AA. |
| `organismes.js` | `decomposerNoeud(donnees, noeud, annee)` : pour un nœud, un groupe par financeur détaillé rattaché, avec les lignes par organisme (`mesures` dans le champ d'origine, `part`, `montantRapporte`, `statut` combiné au plus faible, `sources`, `absence`), le total de la source et les écarts de champ ; `ficheOrganisme`, `montantNoeud`, `noeudsAvecOrganismes`. Une part appliquée à un autre champ rend le montant rapporté estimé ; seules les familles d'organismes complémentaires, dont la part vient du champ du nœud, restent calculées. |
| `export-csv.js`, `legende.js` | Données de la vue en CSV ; légende des couleurs effectivement dessinées. Sans dépendance au navigateur, testés sous Node. |
| `etat.js` | État de l'outil dans l'adresse (lot 3) : `lireEtat`, `ecrireEtat`, validation (une valeur invalide retombe sur la vue par défaut) ; `estMembre`, `detaillable` (offreur, famille, financeur composé en CSBM), `resoudreAncien` (anciens identifiants). |
| `navigation.js` | Navigation par zoom (versions 0.21.0 à 0.23.0), sans dépendance au navigateur : `etatSelection`, `etatZoom` (décomposition d'office), `cibleModes`, `etatModes`, `cibleIntermediaires`, `etatIntermediairesDe`, `intermediairesAffiches` et `etatIntermediaires` (en-têtes des colonnes optionnelles, même logique depuis la version 0.23.0), `blocDesFiltres` (bloc sélectionné par les filtres), `etatFermeture` (croix de la fiche), `etatRemonter` (fil d'Ariane), `etatNiveauSuperieur` (Échap), `etatOuverture` (« Explorer », liens des fiches), `zoomUtile`, `blocSelectionne`, `idFiche`. |
| `remunerations.js` | `creerModes(donnees, nomenclatures, niveaux)`, exposé par le modèle (`MODES`) : `modesAnnee(offreur, année)`, `insererModes(graphe, offreur, année)`, `offreurDe(entité)`, `modesPossibles(entité, périmètre)`, `lacune(offreur)`, `chemin(id)` (fil d'Ariane d'un mode). |
| `financeurs.js` | `creerNiveauxFinanceurs(donnees, nomenclatures)`, exposé par le modèle (`FINANCEURS_NIV`, version 0.26.0) : `membresAnnee(id, année)` (composantes, part ou montant par offreur, provenance, méthode, reste), `montantOffreur`, `montantAnnee`, `detaillerGraphe`, `parentDe`, `racineDe` (financeur du diagramme), `aEnfants`, `nomsNiveaux`, `info` (fiche), `noeudDeLOrganisme`, `attendus` (niveaux sans données). `niveaux.js` s'en sert pour le fil d'Ariane (`parentDe`, `chemin`) et le détail (`detailDe` : `{ financeur }` en CSBM). |
| `niveaux.js` | `creerNiveaux(donnees, nomenclatures)`, exposé par le modèle (`NIVEAUX`) : `membresAnnee(offreur, année)` (membres, parts, provenance, « Autres », plafond de 12 nœuds), `detaillerGraphe`, `chemin(id)` (fil d'Ariane), `parentDe`, `detailDe(id, périmètre)` (décomposition « composantes » d'un offreur ou d'une famille). |
| `vue.js` | Graphe de la vue affichée : niveau de détail effectif (détaillé d'office pour une entité ou une profession ; dans la vue isolée, niveau de l'entité), filtres actifs, intermédiaires masqués hors du zoom qui les demande, `grapheDeLaVue(modele, état, année)` (avec `entite` : nœud de l'entité, ou somme de ses descendants quand elle est détaillée), `noeudsDeLEntite`, `intermediairesPossibles` (le zoom d'une vue passerait-il par un intermédiaire ? en-tête « Intermédiaires »). |
| `filtres.js` | `filtrerGraphe(graphe, contraintes)` : flux passant par des ensembles de nœuds, au prorata (§ 5.1). |
| `perspective.js` | Mise en perspective d'une entité : rang, financement, évolution, ratios par habitant, par professionnel, part du PIB. |
| `index-entites.js` | Index des entités par type et recherche (libellés et synonymes). |
| `comparaison.js` | Écarts par nœud et par flux avec une année de référence ; texte des limites. |
| `interface/explorer.js` | Fenêtre « Explorer » : questions de lecture, index et recherche au clavier. |
| `interface/parcours.js` | Lectures guidées : lancement de la démo, changement d'étape (qui ouvre le volet ou le menu de la commande mise en évidence), carte de lecture (démo ou question), non modale ; `Repere`, calque du halo et de la flèche. |
| `interface/reperes.js` | Registre des commandes que la démo met en évidence (`cible` d'une étape → sélecteur, ou bouton d'une zone ; `noeud:<id>` pour un nœud) et volet ou menu à ouvrir. |
| `interface/aide.js` | Fenêtre « Aide » : gestes et raccourcis, liens vers le lisez-moi et le guide. |
| `arborescences.js` | Contenu des fenêtres des titres de colonnes (version 0.24.0), sans dépendance au navigateur : `contenuColonne(modele, etat, colonne)` donne l'arborescence des financeurs, des offreurs (ou postes, par sous-objectif en ONDAM) et des destinations, ou les blocs qui rendent actifs les titres « Modes de rémunération » et « Intermédiaires », avec leur montant et l'état qui ouvre chaque bloc ; `COLONNES`, `colonneDuPanneau`. |
| `interface/arborescence.js` | Fenêtre d'un titre de colonne (`FenetreColonne`) : arborescence en lignes emboîtées, détail des types d'offreurs en pastilles ; un clic ouvre le bloc (`app.ouvrirBloc`). |
| `sources-methodes.js` | Assemblage de la page « Sources et méthodes » (lot 6) : registre, décompte par statut, valeurs calculées, estimées et non contrôlées ; valeurs citées par la note de lecture. Sans dépendance au navigateur. |
| `documentation/` | Rendu DOM des pages de documentation (`page.js`, `rendu.js`) et citation du site (`citation.js`). |

**Tailles d'écran.** La mise en page exige une surface d'au moins 900 × 520 unités. Sur un écran plus petit, le diagramme est dessiné à cette surface minimale, aux proportions de l'écran, puis réduit (`App.taille()`) ; le mode présentation réduit de même la surface pour agrandir les textes. Les déplacements et le zoom (molette, doigts) convertissent les coordonnées de l'écran en unités du diagramme (`App.versVue()`).

**Gestes.** Souris et stylet : survol ; un clic sélectionne un bloc, un second clic sur le bloc sélectionné ou un double-clic zoome ; glisser. Doigt : un toucher sélectionne, un second zoome ; glisser déplace le diagramme, deux doigts l'agrandissent. Clavier : chaque nœud est un bouton (Tab, Entrée ou Espace : sélectionner, puis zoomer), le focus vaut survol ; un lien d'évitement mène au diagramme ; P bascule le mode présentation ; Échap ferme la fenêtre ou le panneau ouvert, puis le menu « Partager », puis remonte d'un niveau de zoom, puis quitte la sélection, puis la présentation ; pendant la démo, les flèches gauche et droite changent d'étape.

Le modèle et la mise en page sont des portages du prototype d'origine ; sur la copie de référence, leur résultat est identique à l'original, aux arrondis de calcul près (de l'ordre de 1e-13 Md€), pour les vues CSBM et ONDAM (test de non-régression).

### 5.1 Navigation (lot 3)

**État dans l'adresse.** Les réglages qui définissent la vue sont écrits dans les paramètres de l'adresse (`?annee=2023&perimetre=ondam&entite=mg&panneau=tableau`) ; seules les valeurs différentes de la vue par défaut y figurent. Chaque changement ajoute une entrée à l'historique, sauf l'ouverture ou la fermeture d'un panneau (remplacement de l'entrée) : précédent et suivant parcourent les vues, sélection et niveaux de zoom compris. Paramètres : `annee`, `perimetre`, `detail` (`fin,off,dest`), `couleurs`, `style`, `financeur`, `destination`, `profession`, `entite` (identifiant de nœud, membre de niveau 2 compris, ou `perimetre.<id>`), `isoler` (`1` : zoom sur l'entité, ses flux seuls), `detailler` (`1`, avec `isoler` seulement : l'entité zoomée est décomposée en composantes ; depuis la version 0.22.0, déduit à la lecture, un zoom décomposant toujours le bloc qui le peut), `modes` (`1`, avec `isoler` seulement et pour une entité décomposée par mode, hors ONDAM : colonne des modes de rémunération ; un mode, `entite=mode.<offreur>.<mode>`, l'implique), `intermediaires` (`1`, depuis la version 0.22.0, avec `isoler` seulement, CSBM : colonne des intermédiaires), `selection` (depuis la version 0.21.0, avec `isoler` seulement : bloc sélectionné dans le zoom, autre que l'entité), `panneau` (`tableau`, `limites`, `explorer`, `aide` ; `panneau=fiche`, des liens antérieurs à la version 0.22.0, est ignoré : la fiche suit la sélection), `comparer` (année), `parcours` (identifiant de lecture : `demo` ou une question) et `etape`. En lecture seulement : `demo` (raccourci de `parcours=demo`), les identifiants des anciens parcours par profil de lecteur (ils ouvrent la démo), `panneau=parcours` (il ouvre « Explorer ») et les identifiants d'offreurs retirés (`entite=aphp` ouvre « CHU et CHR », `entite=autres_pub` « Centres hospitaliers » ; voir `anciens_offreurs`). Le zoom, le déplacement et le survol n'y figurent pas.

**Sélection et zoom (version 0.21.0, `src/navigation.js`).** Un premier clic (toucher, Entrée) sur un bloc le sélectionne : bloc et flux mis en avant, reste estompé ; sa fiche s'affiche, dans le panneau latéral au-delà de 1 100 px de large, en barre repliée au bas de l'écran en deçà (`ficheDepliee`, hors adresse). Depuis la version 0.22.0, la fiche suit la sélection : sa croix la ferme et quitte la sélection (`etatFermeture` : la sélection dans le zoom, sinon le zoom, sinon le bloc). Un filtre sélectionne aussi un bloc (`blocDesFiltres`) : financeur, famille de destinations, offreur de la profession (ou famille qui réunit ses offreurs) ; faute d'autre bloc choisi, la fiche du dernier filtre changé s'affiche (`dernierFiltre`, hors adresse) et sa croix retire ce filtre. Un second clic sur le bloc sélectionné, un double-clic ou « Zoomer » (fiche) zoome : le diagramme ne garde que les flux du bloc (`isoler`) et montre d'office ses composantes quand il en a (`detailler` : famille → types, type → membres de niveau 2, financeur composé → financeurs détaillés, CSBM). Les colonnes optionnelles ne sont jamais affichées d'office ; elles s'obtiennent par les en-têtes du diagramme, boutons SVG (`data-entete`, `aria-disabled`, `aria-pressed`) dont l'infobulle dit ce qui les active : « Modes de rémunération », entre financeurs et offreurs, actif quand le bloc zoomé ou sélectionné est un offreur qui a des modes (`cibleModes`, `etatModes`) ; « Intermédiaires », entre offreurs et destinations, actif quand le graphe filtré du zoom affiché, ou du zoom du bloc sélectionné, passe par un intermédiaire (`cibleIntermediaires`, `intermediairesPossibles`, `etatIntermediairesDe`). Depuis la version 0.23.0, les deux suivent la même logique : le bloc zoomé d'abord, sinon le bloc sélectionné ; pour le bloc zoomé, la colonne s'ajoute ou se retire sur place (les modes remplacent la décomposition, et inversement) ; pour un bloc sélectionné, l'en-tête zoome sur lui avec la colonne. Dans un zoom, un clic sélectionne un bloc sans quitter le zoom (`selection`), un second zoome sur lui : on enchaîne ainsi famille, type, organisme. Un bloc sans décomposition (financeur simple, destination, membre de niveau 2, mode) ne garde que ses flux ; « Zoomer » n'est pas proposé quand le zoom n'apporte rien (bloc déjà zoomé, entité absente du diagramme, bloc qui porte tous les flux). Le double-clic zoome sur le bloc que son premier clic vient de sélectionner (l'ouverture du panneau a pu déplacer le dessin) et ne zoome pas deux fois. Après un zoom au clavier, le focus passe au bloc zoomé, sinon au premier bloc de sa colonne. Une entité qui n'existe qu'en vue détaillée détaille d'office sa colonne.

**Bandeau.** Un seul bandeau, allégé depuis la version 0.22.0 : fil d'Ariane (« Vue d'ensemble › Hôpitaux publics › CHU et CHR », la sélection dans le zoom en dernier élément), puis le montant et le statut de ce dernier élément ; part, filtres et prorata sont dans la fiche. « Vue d'ensemble » quitte zoom et sélection (filtres, année et périmètre gardés) ; un niveau du fil remonte : zoom sur ce niveau, décomposé pour que le niveau quitté reste visible, et sélectionné, parmi ses voisins (`etatRemonter`) ; Échap quitte d'abord la sélection faite dans le zoom, puis remonte d'un niveau (`etatNiveauSuperieur`), puis, au sommet, revient à la sélection du bloc hors zoom.

**Panneau de la fiche.** Non modal (`interface/panneau.js`) : sur écran large, colonne de 360 px à droite du diagramme dans `.hf-scene` (avec la carte de la démo au-dessus quand elle est ouverte), le diagramme se redessinant dans la place restante (`contain: size` : la colonne ne dicte pas la hauteur de la scène) ; jusqu'à 1 100 px, barre repliée fixée en bas (titre, montant, statut), que ▴ ou un toucher sur sa tête déplie en panneau bas (au plus 50 % de la hauteur, 55 % au téléphone ; en haut pendant la démo, la carte étant en bas), la page gardant une marge basse pour faire défiler le contenu au-dessus. Fermer la fiche (×, Échap), c'est quitter la sélection. Dans une fiche étroite (requête de conteneur `fiche`, 560 px), chaque ligne des tableaux s'empile, ses colonnes nommées : pas de défilement horizontal. Un organisme ouvert depuis une fiche dans un zoom y est sélectionné sans quitter le zoom.

**Fenêtres des titres de colonnes (version 0.24.0, `src/arborescences.js`).** Un bouton SVG « i » (`data-info`, `role="button"`, nommé : « Arborescence des financeurs »…) suit le titre de chaque colonne affichée ; faute de place avant le titre suivant (téléphone), le titre prend sa forme courte (« OFFREURS », « POSTES »). Il ouvre une fenêtre modale (`panneau=colonne-financeurs`, `colonne-modes`, `colonne-offreurs`, `colonne-intermediaires`, `colonne-destinations`, dans l'adresse). Arborescences : financeur › composante (CSBM) ; famille › type d'offreur › détail du type (membres de niveau 2 et leur reste « Autres », non cliquable), une famille d'un seul offreur passant directement au détail ; postes hors CSBM à part en DCSi, postes par sous-objectif en ONDAM ; famille de destinations › destination (CSBM). Chaque bloc porte l'état qui l'ouvre : au premier niveau, `etatZoom` ; plus profond, le zoom du parent décomposé avec le bloc en `selection`, ou son propre zoom quand celui du parent ne le montre pas (destinations) ; dans les fenêtres des colonnes optionnelles, le zoom avec `modes` ou `intermediaires`. Les filtres sont retirés et la fiche s'ouvre, dépliée, avec le focus (`ouvrirBloc`, par `allerVers` : transition de zoom). Montants : graphes du modèle de l'année et du périmètre affichés, sans filtre ; contenu mémorisé par modèle, année, périmètre et colonne. Les boutons « i » ne figurent pas dans l'image exportée.

**Transitions.** Quand le niveau de zoom change (entrée dans un zoom, zoom plus fin, remontée, sortie ; `allerVers` compare le bloc zoomé avant et après), environ 300 ms : le dessin précédent est copié (sans textes ni attributs de nœud) dans un calque `.hf-transition`, décoratif (`aria-hidden`, `inert`, `pointer-events: none`), hors de `.hf-diagramme`, qui s'agrandit depuis le bloc (zoom avant) ou se réduit (zoom arrière) en s'effaçant, puis disparaît ; le nouveau dessin apparaît en fondu (opacité seule : les positions mesurées par les tests restent justes). Depuis la version 0.23.0, une colonne optionnelle ajoutée ou retirée sans changement de niveau donne un fondu enchaîné (`transitionFondu`, environ 250 ms) : la copie, textes compris, s'efface sur place. Rien avec `prefers-reduced-motion`.

**Niveaux des financeurs (version 0.26.0).** Zoomer sur un financeur qui a des composantes (Sécurité sociale, État et collectivités, organismes complémentaires, groupe de régimes) les montre à sa place, en CSBM ; une composante n'existe que dans le zoom de son parent (`entite=amo_msa_exploitants` implique `isoler`, comme un membre de niveau 2) ; hors CSBM, l'adresse ouvre son financeur du diagramme (`racineDe`). Fil d'Ariane : `secu › amo › amo_msa › amo_msa_exploitants`, `amc › amc_ip`. « Explorer » et la fenêtre « i » les sélectionnent dans le zoom de leur parent (`etatOuverture`). Le filtre « financeur » couvre les composantes (`racineDe`). La fiche d'une composante donne sa description, sa méthode, ses sources et le lien vers la fiche de l'organisme (un lien par régime pour les régimes spéciaux) ; la fiche de l'organisme renvoie au bloc.

**Niveaux de détail.** Dans un zoom, la colonne des offreurs est au niveau de l'entité : une famille reste un seul nœud, même si les réglages détaillent les offreurs ; la décomposition remplace une famille par ses types, un type par ses membres de niveau 2 (`detailler`). Un membre n'existe que dans un zoom : zoomer sur lui affiche ses flux parmi ceux de son offreur. « Explorer » liste les membres sous leur offreur ; choisir une ligne sélectionne le membre dans le zoom décomposé de son offreur (`selection`) et ouvre sa fiche ; un mode, dans le zoom de son offreur par mode. Les anciens liens (`entite=<membre>`, `entite=<mode>`, `isoler=1&detailler=1`) restent valides : ils ouvrent le zoom correspondant ; `isoler=1` seul ouvre, depuis la version 0.22.0, le zoom décomposé.

**Filtres et prorata.** Un filtre est une contrainte : le chemin d'un euro doit passer par l'un des nœuds d'une colonne. `filtrerGraphe` calcule les flux qui respectent toutes les contraintes, sous l'hypothèse du mélange proportionnel : en chaque nœud, la part d'un flux sortant qui provient d'un amont donné est la part de cet amont dans les entrées du nœud (passe avant), et la part d'un flux entrant qui aboutit à un aval donné est la part de cet aval dans les sorties (passe arrière). Le graphe filtré conserve les flux en chaque nœud ; un flux qui n'est qu'une part de son flux d'origine prend au mieux le statut « calculé ». Le bandeau de la vue filtrée donne son total et sa part du périmètre ; la pastille « Calculé » rappelle l'hypothèse dans son infobulle. Dans un zoom, ce bandeau n'est pas affiché : les étiquettes de la barre d'outils rappellent les filtres.

**Modes de rémunération.** L'en-tête « Modes de rémunération » du diagramme, actif pour un offreur sélectionné ou zoomé qui a des modes, insère la colonne de ses modes (sur place pour l'offreur zoomé, en zoomant sur l'offreur sélectionné) (y compris pour un offreur sans composantes, comme les pharmacies) ; la fiche d'un offreur liste ses modes de l'année (ou la lacune qui en tient lieu) ; la fiche d'un mode donne sa description, sa méthode et sa référence. « Explorer » a une rubrique « Modes de rémunération » ; la recherche connaît ACI, MSP, CPTS, Asalée, ROSP, GHS, PDSA… (`data/recherche.json`). Dans la vue par mode, la mise en avant de l'offreur traverse la colonne des modes jusqu'aux financeurs.

**Mise en perspective.** La fiche ajoute le rang dans la colonne, le financement (direct pour un offreur ou un poste ; au prorata pour un intermédiaire ou une destination), la série de l'entité sur toutes les années (même vue), sa variation en Md€ et en %, et les ratios dont les données de contexte existent pour l'année. Un ratio est calculé ; son statut est le moins bon de ses composantes. Une donnée absente n'est pas affichée, et la fiche le dit.

**Démo et questions.** `data/parcours.json` décrit des lectures guidées : la démo (`type: "demo"`, douze étapes depuis la version 0.17.0, lancée par le bouton « Démo » ou par `?demo`) et les questions (`type: "question"`, une étape chacune, proposées en tête d'« Explorer »). Elles remplacent, depuis la version 0.8.0, les trois parcours par profil de lecteur. Une étape porte un `titre`, un `etat` (réglages de l'outil : périmètre, détail, filtre, entité, isolement, détail, `comparer: "debut"` pour la première année de la série, `panneau` pour « Explorer ») et un `texte` sans chiffre : les montants y sont des gabarits (`{csbm}`, `{menages_part}`, `{mg_par_pro}`, `{chu_chr}`…) que `src/parcours.js` calcule depuis les données pour l'année affichée. Une variable absente pour une année (donnée de contexte manquante) remplace le texte par une mention d'indisponibilité. L'étape en cours est dans l'adresse (`parcours`, `etape`) : chaque étape a son lien. La carte de lecture n'est pas modale : sur un écran large, elle se range à droite du diagramme, qui se redessine dans la place restante ; sur un écran étroit, elle est fixée en bas de l'écran. Les flèches droite et gauche du clavier changent d'étape.

**Commande mise en évidence.** Une étape de la démo désigne la commande qui produit sa vue (`cible`, identifiant du registre `src/interface/reperes.js` : une puce, une liste, un bouton d'une zone, `noeud:<id>` pour un nœud) et la nomme dans un texte (`commande`, affiché sous le texte de l'étape : « À essayer : … »). Le texte est dans la zone annoncée aux lecteurs d'écran (`aria-live`) : le repère visuel n'est jamais le seul moyen de savoir quelle commande est visée. Le composant `Repere` dessine un calque fixe, masqué aux lecteurs d'écran et sans capture de clic (`pointer-events: none`), qui suit la commande à chaque image : un halo animé et une flèche « À essayer » placée sous elle, ou au-dessus s'il n'y a pas la place. La commande reste donc utilisable ; sur un écran étroit, la page défile pour la ramener au-dessus de la carte. Quand la commande est dans un volet replié, le changement d'étape ouvre ce volet (« Affichage » ou « Filtres », ou la fiche, dépliée sur un écran étroit) et referme les autres : l'état d'une étape ne dépend pas de la précédente ; quitter la démo les referme. Le menu « Partager » n'est pas ouvert (il recouvrirait la carte) : la démo désigne son bouton. Avec `prefers-reduced-motion`, la règle générale supprime les animations : le halo est un anneau fixe. Les tests vérifient, pour chaque étape, que la commande existe dans la page, que le halo l'entoure et qu'elle est atteignable au centre du halo.

**Zoom sur « Explorer ».** L'étape « Explorer » ouvre la fenêtre (`etat.panneau`), met en évidence le champ de recherche (`cible`), y saisit lettre à lettre un exemple (`saisie`, « kiné »), puis l'efface et met en évidence la rubrique « Questions » (`puis`, mémorisé dans l'état de l'application, hors adresse). Une saisie de l'utilisateur interrompt la séquence ; avec le mouvement réduit, l'exemple est saisi d'un coup et rien ne change ensuite. Pendant la démo, « Explorer » s'ouvre en fenêtre flottante (`Fenetre`, `flottante`) : à gauche du diagramme, sans voile, sans piège à focus, sans prise de focus ; la fiche, panneau non modal, se range sous la carte (au téléphone, au-dessus). La carte, « Suivant » et les flèches du clavier restent accessibles, Échap ferme la fenêtre, puis quitte la sélection, et changer d'étape la remplace par celle de l'étape suivante. Ouvrir « Explorer » en dehors de la démo reste modal. Depuis la version 0.21.0, les étapes « La fiche d'un nœud », « Zoomer sur un bloc » et « Zoomer encore, puis remonter » désignent « Zoomer » dans la fiche (`fiche-zoomer`), l'en-tête « Intermédiaires » (`entete-intermediaires`, depuis la version 0.22.0) et le bandeau du fil d'Ariane (`ariane`).


**Montants des flux.** Au survol, pour l'entité mise en avant et dans une vue filtrée, le montant d'un flux est posé au milieu de son tracé, les plus gros d'abord ; il n'est pas affiché s'il recouvrait un libellé, un nœud ou un autre montant (il reste dans l'infobulle, la fiche et le tableau des flux).

### 5.2 Documentation (lot 6)

Six pages HTML à la racine (`lisez-moi.html`, `guide.html`, `sources-et-methodes.html`, `limites.html`, `versions.html`, `a-propos.html`), imprimables, avec `assets/documentation.css` et une navigation commune. Elles chargent `src/documentation/page.js`, qui lit les données comme l'application et remplit les zones repérées : `data-donnee` (valeurs de la note de lecture, version, date) et les zones des pages « Sources et méthodes » et « Limites » (`data/textes.json`, `limites`). Depuis la version 0.25.0, la page « Versions » lit `JOURNAL.md` tel quel (`src/documentation/journal.js` : titres de version, paragraphes, listes, gras et code ; titre et introduction du fichier écartés) et signale la version en ligne. Aucun montant n'est écrit à la main dans un texte. Le guide est une suite de sections de même forme (« à quoi ça sert », souris, clavier, toucher, « à savoir ») ; chaque section d'une fonctionnalité qui a un état d'adresse porte un lien « Essayer » vers `index.html?…`, contrôlé par `lireEtat`. L'application renvoie à ces pages depuis son pied, son en-tête et le panneau « Limites », que le libellé « Prototype : chiffres en cours de fiabilisation » du pied ouvre depuis la version 0.25.0. La signature est dans `data/textes.json` (`pied_de_page`) et dans `src/documentation/citation.js`.

## 6. Faire évoluer les données

**Ajouter une source.** Ajouter une entrée à `data/sources.json` avec un identifiant court ; renseigner `organisme`, `titre`, `edition`, `url` et `date_consultation`.

**Nouvelle édition des comptes de la santé.** Télécharger le jeu « cns_financement » de data.drees, refaire l'extrait de `sources/drees/` (voir son LISEZMOI), mettre à jour son empreinte dans `tests/drees.test.mjs`, l'édition (`edition_drees`, constante d'édition de `outils/importer-drees.mjs`, registre des sources), puis lancer `node outils/importer-drees.mjs` et `node --test`. Une nouvelle année demande aussi son ONDAM réalisé, ses sous-objectifs et ses indemnités journalières dans `agregats.json`. Les correspondances entre offreurs et postes de la DREES sont dans le champ `drees` de `consommation.json`.

**Corriger ou ajouter un chiffre.**

1. Modifier l'enregistrement : `valeur`, `statut`, `source`, `reference` ; `methode` s'il est calculé ou estimé.
2. Une fois la valeur confrontée à sa source, renseigner `date_controle`.
3. Lancer `node --test`. Les tests de conservation et de totaux signalent tout flux qui ne se conserve plus ou tout total qui s'écarte de l'agrégat ; mettre à jour, s'il y a lieu, les listes d'écarts connus qu'ils contiennent (`ECARTS_CONNUS`, `ECARTS_FINANCEMENT_CONNUS`).
4. Le test de non-régression porte sur la copie de référence `tests/reference/donnees/` (valeurs du prototype, migrée au schéma du lot 1 par `tests/reference/migrer-lot1.mjs`) : il garantit la logique de calcul indépendamment des valeurs servies.

**Lecture par organisme dans l'interface (lot 5).** `src/interface/organismes.js` rend la rubrique « Par organisme » de la fiche d'un nœud (`decomposerEntite`) et la fiche d'un organisme (entité `org.<identifiant>` dans l'adresse ; `lireEtat` reçoit les identifiants valides en quatrième argument, et ignore `isoler` pour un organisme). L'index d'entités (`src/index-entites.js`) a une rubrique « Organismes » (montant dans le champ propre, sans part du périmètre) ; les synonymes de recherche sont dans `data/recherche.json` (`org.<identifiant>`), et un organisme ne passe pas devant un nœud du diagramme à correspondance égale. Aucun nœud n'est ajouté au diagramme.

**Mettre à jour les organismes.** Les valeurs lues (rapports de la CCSS, notes d'analyse de l'ATIH) sont dans `outils/importer-organismes.mjs`, avec leur page ; les extraits correspondants sont dans `sources/ccss/` et `sources/atih/`. Pour une nouvelle édition de la CCSS : ajouter ses pages à l'extrait (`pdftotext -layout -f N -l N`), mettre à jour les empreintes dans le LISEZMOI, ajuster `EDITIONS` et les tableaux de valeurs, puis `node outils/importer-organismes.mjs --ecrire` et `node --test`. Le test vérifie que chaque valeur figure dans l'extrait, à la page citée.

**Mettre à jour les modes de rémunération.** Les valeurs lues dans l'ouvrage des comptes de la santé (page du PDF, début du libellé de la ligne, montants 2021 à 2025 en M€) sont dans `outils/importer-remunerations.mjs` (`OFFREURS`, `LACUNES`) ; l'extrait des pages est `sources/drees-fiches/cns-2026-ouvrage-remunerations-extrait.txt` ; pour les hôpitaux publics, les lignes « Total » de l'annexe 6 du PLFSS (`ANNEXE6`, extrait `sources/plfss/plfss-2026-annexe6-extrait.txt`) et les remises du secteur public (fiche 8). Avec une nouvelle annexe 6 (financements d'une année plus récente) : refaire l'extrait, mettre à jour `ANNEXE6`, `ANNEE_STRUCTURE`, l'empreinte (LISEZMOI et test), puis relancer l'import. Pour une nouvelle édition : refaire l'extrait (`pdftotext -layout -f N -l N`), mettre à jour son empreinte (LISEZMOI et `tests/remunerations.test.mjs`), les pages et les valeurs, puis `node outils/importer-remunerations.mjs` (contrôles : somme des modes et total publié égaux au montant de l'offreur, à 6 M€ près) et `--ecrire`. Le script refuse un reste négatif ou un total qui s'écarte.

**Modifier un profil d'emploi.** Modifier `outils/profils-emploi.mjs` (valeurs d'entrée et règles), lancer `node outils/profils-emploi.mjs` pour contrôler les totaux, puis `node outils/profils-emploi.mjs --ecrire`.

**Ajouter un offreur ou une destination.** L'ajouter dans `consommation.json` ou `emploi.json` avec sa catégorie ou sa famille, l'inclure dans un profil d'emploi, lui donner un texte de fiche dans `textes.json`. Le test de validité des données contrôle les références croisées.

**Changer un texte.** Modifier `textes.json` ; ajouter `a_valider: true` tant que l'auteur ne l'a pas validé.

**Ajouter un synonyme.** Ajouter des `termes` à une entrée de `recherche.json`, ou une entrée avec ses `entites` ; le test vérifie que chaque entité existe.

**Mettre à jour la population, le PIB ou les effectifs.** Modifier les séries `par_annee` de `perspective.json` avec leur `reference`, `provisoires` et `date_controle`, et la source dans le registre. Un effectif est associé à un offreur par `correspondances_effectifs` (`cles` additionnées, `libelle`, `champ`).

**Publier une version.** Mettre à jour `data/site.json` (`version`, `mise_a_jour`).

## 7. Lancer et tester

```bash
node outils/serveur.mjs
```

Puis ouvrir `http://localhost:8000/SankHealth/`. Un serveur est nécessaire : les navigateurs n'exécutent pas les modules JavaScript ouverts directement depuis le disque.

```bash
node --test
```

| Test | Vérifie |
|---|---|
| `non-regression` | Sur la copie de référence : 3 années × 2 périmètres (CSBM, ONDAM) × 8 niveaux de détail, graphe et mise en page identiques à l'original (commit `3cdb023`). La vue DCSi n'est plus comparée : sa logique a changé au lot 1 (plus de projection ni de calage). |
| `conservation` | Entrées = sorties pour chaque offreur et intermédiaire ; profils et blocs à 100 % (liste des écarts connus vide), écart net par année ; destinations = CSBM ; fourchettes bien formées et encadrant leur valeur ; mécanisme des écarts vérifié sur des données modifiées. |
| `totaux` | Chaque colonne égale l'agrégat publié, pour chaque année, périmètre et niveau de détail ; montants et parts de financement égaux aux officiels (et au bandeau) ; somme des offreurs = CSBM ; sous-objectifs ONDAM = ONDAM, à l'écart d'arrondi affiché près. |
| `drees` | Extrait DREES intact (empreinte) ; données servies identiques à ce que l'import recalcule ; additivité de la nomenclature ; statut des offreurs et des nœuds. |
| `donnees` | Forme des enregistrements, statut, source connue du registre, date de contrôle cohérente avec la consultation de la source, références croisées, textes à valider. |
| `organismes` | Schéma des enregistrements de `organismes.json`, références croisées avec `consommation.json`, sommes de parts, cohérence avec les agrégats (nœuds Sécurité sociale et organismes complémentaires, offreurs hospitaliers), cohérence interne des sources (totaux publiés, consolidation de la branche maladie), transcription des valeurs dans les extraits (dont les fiches de la DREES : spécialités, généralistes, poids de l'AP-HP), niveau fin (parts qui redonnent les montants des fiches, écarts de champ, groupes de `consommation.json` identiques à ceux de l'import), empreintes. |
| `organismes-calcul` | `src/organismes.js` : décomposition d'un nœud par organisme (parts, montants rapportés, statut combiné, écart de champ, absences), fiche d'organisme. |
| `organismes-interface` | Dans un navigateur : fiches de nœuds avec décomposition et écart de champ, fiche d'organisme adressable, rubrique « Organismes » de l'index, synonymes de recherche, clavier, WCAG 2.1 AA dans les deux styles, téléphone (390 × 844). |
| `remunerations` | Modes de rémunération : empreinte de l'extrait, transcription de chaque valeur sur sa ligne et à sa page, données servies identiques à l'import, un offreur a des modes (douze au plus) ou une lacune, somme des modes égale à l'offreur financeur par financeur, insertion conservant les sommes (toutes années, CSBM et DCSi, financeurs détaillés ou non, offreur détaillé ou non), vues isolées, adresse et valeurs invalides, recherche ; dans un navigateur : commande, fiche d'un mode et d'un offreur, WCAG 2.1 AA dans les deux styles, téléphone (390 × 844). |
| `domaines` | Aucune adresse de domaine tiers dans les fichiers servis, hors liens de sources ; ressources relatives et présentes. |
| `fumee` | Si Playwright est installé : chargement depuis un serveur local, aucune requête hors origine, aucune erreur en console, réglages et interactions de l'inventaire (§ 3), toutes les années des données proposées, valeurs du bandeau conformes aux données. Sinon, le test est sauté. |
| `documentation` | Pages présentes, reliées, sans lien cassé ni ressource tierce ; liens « Essayer » valides ; signature à l'identique ; module « sources et méthodes » ; cohérence des versions ; si Playwright est installé : rendu, accessibilité, impression de la note de lecture (deux pages au plus). |
| `exports` | Export CSV (format tableur français, cohérence avec les totaux pour chaque année, périmètre et niveau de détail), légende de la vue, calcul des contrastes. |
| `usage-en-direct` | Si Playwright est installé : téléphone et tablette (aucun débordement horizontal, réglages, toucher d'un nœud, déplacement et zoom à deux doigts), parcours au clavier, tableau des flux, exports CSV, SVG et PNG, mode présentation, légende, mouvement réduit ; page d'arrivée sur un seul écran d'ordinateur portable, volet replié, étiquettes des filtres, menu « Partager », alignements. |
| `demo` | Si Playwright est installé : à chaque étape de la démo, halo autour de la commande (à l'ordinateur et au téléphone), volets ouverts, texte « À essayer », mouvement réduit ; zoom sur « Explorer » (saisie progressive, rubrique « Questions », fenêtre non bloquante) ; fiche, vue isolée, détail ; accessibilité de chaque étape dans les deux styles. |
| `etat`, `filtres`, `perspective`, `comparaison`, `parcours` | Lot 3 : lecture et écriture de l'adresse, valeurs invalides ; conservation et totaux des vues filtrées, prorata ; série, rang, financement, ratios ; index et recherche ; écarts entre années ; démo et questions (états valides, aucun chiffre en dur, commandes désignées connues). |
| `navigation` | Si Playwright est installé : adresse restaurée au chargement, précédent et suivant, copie du lien, vue d'entité et sous-graphe, Explorer et recherche au clavier, comparaison, démo (bouton, étapes, flèches du clavier, lien, raccourci `?demo`, anciens liens de parcours) et questions. |
| `financeurs` | Niveaux de la colonne des financeurs (version 0.26.0) : arborescence décidée, aucun nombre écrit à la main dans les groupes à parts ; conservation (somme des composantes = parent, offreur par offreur et au total, chaque année ; dans le graphe, flux par flux, offreurs et autres financeurs inchangés, familles et types d'offreurs) ; familles de complémentaires égales aux montants publiés (f210, f220, f230), statut officiel ; régimes, AME et reste estimés ; zoom sur chaque niveau, sélection, fil d'Ariane, Échap, ouverture, filtre ; adresse (identifiants, zoom implicite, hors CSBM, anciens liens) ; fenêtre « i », « Explorer », fiche, export CSV ; un niveau ajouté par les données seules (jeu fictif), sans données non affiché ; dans un navigateur, zoom par clics, fiche et lien vers l'organisme, WCAG 2.1 AA (deux styles), 1280 et 1024 px sans chevauchement de libellés, téléphone sans débordement. |
| `accessibilite` | Si Playwright est installé : règles WCAG 2.1 A et AA d'axe-core sur la page et les fenêtres, dans les deux styles et sur téléphone ; contrastes calculés des textes du diagramme et des puces actives. |

Captures d'écran de la version courante (Playwright requis) : `node outils/captures.mjs <dossier> [échelle] [format] [racine]`, sur ordinateur, téléphone et tablette ; `racine` sert une autre copie du site (version antérieure). Les captures avant/après du lot 0 sont dans `docs/captures/`, celles des lots 1 à 4 dans `docs/captures/lot-1/` à `docs/captures/lot-4/`.

## 8. Choix techniques

**Preact et htm plutôt que JavaScript sans cadriciel.** Le prototype était un composant React, compilé dans le navigateur par Babel, avec React et Babel chargés depuis unpkg.com. Deux options respectaient la consigne (aucune dépendance externe, aucune compilation) :

| Option | Pour | Contre |
|---|---|---|
| JavaScript sans cadriciel | Aucune bibliothèque. | Réécrire la gestion de l'état et le rendu ; risque de régression sur chaque interaction ; code plus long à faire évoluer (lots 3 et 4 : parcours, fiches enrichies, accessibilité). |
| **Preact + htm (retenu)** | Même modèle de composants que React : la logique d'origine se reprend presque ligne à ligne, d'où une parité vérifiable. Gabarits en JavaScript standard (htm), sans JSX ni compilation. 16 ko au total, trois fichiers copiés tels quels. | Une bibliothèque à mettre à jour de loin en loin (procédure dans `vendor/LISEZMOI.md`). |

Le composant principal est une classe : c'est la forme la plus proche de l'original, et elle évite les accroches (hooks) là où elles n'apportent rien.

**Carte d'import.** `index.html` déclare une carte d'import qui fait correspondre le module nu `preact` au fichier de `vendor/` : les fichiers des paquets npm restent intacts.

**Polices.** Public Sans et Spectral, sous licence SIL Open Font, sont servies depuis `assets/polices/` avec les mêmes découpages par alphabet que Google Fonts, pour un rendu identique.

**Données en JSON, lues par HTTP.** Le JSON se relit et se compare facilement (revue des demandes de fusion), se valide par les tests et peut être produit demain par un autre outil. Les dix fichiers sont lus en parallèle au chargement (≈ 190 ko non compressés).

**Écarts rendus visibles plutôt qu'absorbés.** Normaliser les profils à 100 % aurait modifié des valeurs, ce que le lot 0 exclut ; les écarts ont donc été portés par deux nœuds dédiés jusqu'à la révision des profils (lot 2), qui les a fait disparaître en re-sourçant les profils. Un reliquat non documenté par une source (cliniques : 0,6 % des recettes) est montré comme une composante estimée vers la destination « Autres », jamais réparti en silence.

**Profils calculés par un script.** Les profils combinent des dizaines de valeurs lues dans les sources ; les écrire à la main dans le JSON aurait rendu les règles invisibles. Le script `outils/profils-emploi.mjs` garde ensemble les valeurs lues, leur localisation et les règles, et le JSON reste la seule chose que le site lit.
