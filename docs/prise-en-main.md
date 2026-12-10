# Prise en main et usages

Note du lot D (`docs/lots/lot-d-prise-en-main.md`), rédigée le 10 décembre 2026 sur la version 0.39.0 du site. Elle prépare une première diffusion interne à l'Assurance Maladie. Elle ne modifie pas le site : les textes proposés sont à reprendre dans `data/parcours.json` après arbitrage de l'auteur. Rien n'y est tranché sur la valorisation.

Sources lues : `data/parcours.json` et `src/parcours.js` (démo et questions), `retours.html` et `src/documentation/retours.js` (page « Retours »), `docs/retours.md` (aucun retour reporté à ce jour), `a-propos.html`, `docs/arbitrages.md` (« Points reportés »), `JOURNAL.md` (0.35.0 à 0.39.0).

Conventions : les textes proposés suivent la règle du fichier `data/parcours.json`, aucun chiffre écrit à la main. Les gabarits existants (calculés par `variablesParcours`, `src/parcours.js`) sont notés `{csbm}` ; ceux qui n'existent pas encore sont signalés par un astérisque, `{ondam_debut}*`, et devront être ajoutés avec leurs tests.

## 1. Démo

### 1.1 Critique de la démo actuelle

La démo est solide sur le fond : chaque étape est un lien, tous les montants sont injectés, les statuts (estimé, hachures) et les limites sont rappelés, la commande de chaque vue est désignée. Pour un public interne, cinq points freinent la prise en main.

**Longueur.** Douze étapes, dont quatre consacrées à la mécanique de l'interface (fiche, zoom, fil d'Ariane, partage, étapes 8 à 10 et 12). Un lecteur qui a cinq minutes décroche avant la comparaison d'années (étape 11), qui est souvent ce qu'il cherche. Les textes cumulent un paragraphe de lecture et une consigne d'interface (« commande ») : sur téléphone, chaque étape demande plusieurs écrans.

**Porte d'entrée.** La démo s'ouvre sur la CSBM ; l'ONDAM n'apparaît qu'à l'étape 6. Pour un public de l'Assurance Maladie, le réflexe est l'ONDAM et ses sous-objectifs : l'écart entre les deux périmètres (indemnités journalières, soins de ville hors CSBM, déficit hospitalier) est précisément ce qui suscite les questions, et il n'est pas montré.

**Financeur agrégé.** L'étape 2 présente « la Sécurité sociale, l'État et les collectivités » en un bloc. Le zoom par régime existe (0.26.0) mais n'est que mentionné : un lecteur interne voudra voir d'emblée le régime général et la branche AT-MP.

**Crédibilité des chiffres.** Le public interne comparera les montants à ses propres tableaux (Commission des comptes, rapport Charges et produits). La démo ne mentionne ni la page « Écarts et incohérences », ni « Sources et méthodes ». C'est pourtant l'argument le plus fort de l'outil pour ce public : l'écart est affiché, jamais absorbé.

**Exemple d'« Explorer ».** La recherche « kiné » (étape 7) est neutre mais peu parlante ; une profession en négociation, ou l'exercice coordonné, illustrerait mieux l'usage interne.

Le texte de l'étape 11 (comparaison) est identique à celui de la question « evolution » : sans gravité, mais l'une des deux pourra être raccourcie.

### 1.2 Pistes pour la démo générale

Deux options, à arbitrer (question 1 du compte rendu) :

- **Démo courte en six étapes** : vue d'ensemble, qui paie (avec zoom sur la Sécurité sociale), qui est payé, ONDAM et ses écarts à la CSBM, comparer deux années, « Partager » et « Écarts ». Les étapes d'interface (fiche, zoom, fil d'Ariane) passent dans le Guide. Le type « demo » reste unique : changement de données seulement.
- **Démo actuelle conservée**, avec trois retouches : ajouter « Écarts et incohérences » à l'étape 12, remplacer « kiné » par « maisons de santé » à l'étape 7, citer le régime général à l'étape 2 avec `{rg}*`.

### 1.3 Parcours ciblés pour un public interne

Trois parcours sont proposés : pilotage de l'ONDAM, négociation conventionnelle des médecins, financement de l'exercice coordonné. Le reste à charge est déjà couvert par une question d'« Explorer » (« reste-a-charge ») ; une extension est esquissée en 1.3.4.

Contrainte technique : aujourd'hui, une « question » compte une seule étape et la démo est unique (`data/parcours.json`, description). Un parcours de trois ou quatre étapes suppose soit un nouveau type (« parcours », plusieurs étapes, proposé dans « Explorer » comme les questions), soit un découpage en questions d'une étape. Le premier choix relève du lot 3 (Explorer) ; c'est la question 2 du compte rendu.

États proposés : les clés sont celles de `etatParDefaut` (`src/etat.js`). Les identifiants de nœuds ont été vérifiés dans `data/consommation.json` et `data/nomenclature.json`.

#### 1.3.1 Pilotage de l'ONDAM

| Étape | État | Texte proposé |
|---|---|---|
| L'ONDAM réalisé | `{"perimetre": "ondam"}` | L'ONDAM réalisé atteint {ondam} en {annee}{provisoire}. Il se lit par sous-objectif : soins de ville, établissements de santé, établissements et services médico-sociaux, fonds d'intervention régional et autres prises en charge. Ce sont les montants constatés par la Commission des comptes de la sécurité sociale, et non l'objectif voté. |
| Ce qui n'est pas dans la CSBM | `{"perimetre": "ondam", "entite": "ij"}` | Les indemnités journalières ({ij}, soit {ij_part} de l'ONDAM) sont des revenus de remplacement : elles comptent dans l'ONDAM, pas dans la consommation de soins. D'autres écarts entre les deux périmètres sont affichés à part, sous leur nom : soins de ville hors CSBM, déficit hospitalier et autres écarts. Leur explication figure dans « Écarts et incohérences ». |
| Les soins de ville | `{"perimetre": "ondam", "entite": "so_ville"}` | Le sous-objectif des soins de ville représente {so_ville}* ({so_ville_part}* de l'ONDAM). Les postes mesurés par la CSBM y prennent leur assiette ; le reste, qui n'a pas pu être rapproché, est affiché comme tel plutôt que réparti. |
| Évolution | `{"perimetre": "ondam", "comparer": "debut"}` | Entre {annee_debut} et {annee}, l'ONDAM réalisé passe de {ondam_debut}* à {ondam}, soit {evol_ondam_pct}* en euros courants. L'écart de chaque sous-objectif est affiché entre parenthèses. |

Point à vérifier lors de la mise en œuvre : la comparaison d'années en périmètre ONDAM doit être possible sur toute la série (à tester), et le sous-objectif « soins de ville » doit être sélectionnable comme entité.

#### 1.3.2 Négociation conventionnelle : les médecins libéraux

| Étape | État | Texte proposé |
|---|---|---|
| Les médecins libéraux | `{"entite": "agg_med"}` | La dépense de soins de médecins en ville atteint {med}, soit {med_part} de la CSBM. La fiche donne ses financeurs : Sécurité sociale, organismes complémentaires et ménages. |
| Qui paie les médecins | `{"entite": "agg_med", "colorMode": "amont"}` | Colorés par financeur, les flux vers les médecins montrent la part de l'assurance maladie obligatoire, celle des complémentaires et celle que les ménages paient directement. |
| Les généralistes, par mode de rémunération | `{"entite": "mg", "isoler": true, "detailler": true, "modes": true}` | La dépense de soins de médecins généralistes ({mg}) se décompose par mode de rémunération : actes, forfaits et rémunérations sur objectifs. Rapportée aux {mg_effectif} généralistes ayant une activité libérale, elle représente environ {mg_par_pro} par professionnel. |
| Une dépense, pas un revenu | `{"entite": "mg", "isoler": true, "detailler": true}` | Les flux sortants montrent ce que devient cette dépense : charges du cabinet, cotisations, impôts et revenu. Cette colonne est estimée à partir des comptes des professions libérales ; elle n'est pas un revenu net. |

Le libellé exact des modes affichés pour les généralistes est à reprendre de `data/consommation.json` au moment de l'écriture.

#### 1.3.3 Financement de l'exercice coordonné

| Étape | État | Texte proposé |
|---|---|---|
| Les structures d'exercice coordonné | `{"entite": "agg_exercice_coordonne", "isoler": true, "detailler": true}` | Centres de santé, maisons de santé et communautés professionnelles territoriales de santé (CPTS) reçoivent {exco}* en {annee}. Le zoom les décompose par type de structure. |
| Les accords conventionnels | `{"entite": "msp"}` | L'accord conventionnel interprofessionnel des maisons de santé représente {aci_msp}* au titre de l'exercice, celui des CPTS {aci_cpts}*. Ces montants sont dus au titre de l'année, et non payés dans l'année ; le dernier exercice est estimé. |
| Dans l'ONDAM | `{"perimetre": "ondam", "entite": "agg_exercice_coordonne"}` | En vue ONDAM, le poste prend les montants dus des deux accords. Les crédits du fonds d'intervention régional attribués par les agences régionales de santé sont donnés en repère dans la fiche, hors accords. |

Point à vérifier : la sélection de `agg_exercice_coordonne` en vue ONDAM (identifiant du poste dans cette vue) et le statut « estimé » affiché pour le dernier exercice.

#### 1.3.4 Reste à charge (extension de la question existante)

Deux étapes pourraient compléter la question « reste-a-charge » : la répartition du reste à charge par offreur, colorée par destination (`{"activeFin": "menages", "colorMode": "aval"}`), puis son évolution (`{"activeFin": "menages", "comparer": "debut"}`, avec `{menages_debut}*`). Limite à écrire dans le texte : le reste à charge affiché est un agrégat national, après complémentaires ; il ne dit rien de sa répartition entre assurés (personnes en affection de longue durée, sans complémentaire, gros consommants).

## 2. Vidéo

### 2.1 Principes

Durée cible : 2 min 30. Une idée par plan, voix posée, aucun chiffre prononcé à la main : la voix renvoie à ce que montre l'écran, et les chiffres affichés sont ceux de la version filmée, citée au générique. Chaque plan correspond à un état de l'outil, donc à une adresse : la vidéo peut être refilmée à l'identique à chaque nouvelle version. Sous-titres et transcription obligatoires (accessibilité, visionnage sans le son en open space).

### 2.2 Storyboard et texte de la voix

| N° | Durée | Plan (état de l'outil) | Texte de la voix |
|---|---|---|---|
| 1 | 0:00–0:12 | Titre sur fond du diagramme flouté ; puis vue d'ensemble | « Qui finance la santé en France, qui reçoit cet argent, et ce qu'il devient : ce site le montre en un seul diagramme, à partir de données publiques. » |
| 2 | 0:12–0:30 | Vue d'ensemble, survol lent de gauche à droite | « Il se lit de gauche à droite. À gauche, les financeurs ; au centre, les offreurs de soins ; à droite, l'emploi de ces sommes. L'épaisseur d'un flux est proportionnelle à son montant. » |
| 3 | 0:30–0:50 | Couleurs « Amont », puis zoom sur la Sécurité sociale | « Colorés par financeur, les flux montrent la part de la Sécurité sociale, des complémentaires et des ménages. Un zoom décompose chaque financeur, jusqu'aux régimes. » |
| 4 | 0:50–1:10 | Clic sur « Hôpitaux publics », fiche ouverte | « Un clic sur un bloc ouvre sa fiche : son montant, ses financeurs, ses sources, et son statut : officiel, calculé ou estimé. » |
| 5 | 1:10–1:35 | Bascule CSBM → ONDAM ; sélection des indemnités journalières | « Trois périmètres coexistent. En ONDAM, les écarts avec la consommation de soins sont affichés sous leur nom, comme les indemnités journalières, et expliqués dans une page dédiée. » |
| 6 | 1:35–1:55 | « Explorer » : saisie « maisons de santé », sélection | « Explorer retrouve un financeur, une profession ou un organisme, et propose des questions toutes prêtes. » |
| 7 | 1:55–2:12 | « Comparer à » la première année | « Deux années se comparent en un clic ; l'écart de chaque poste s'affiche, en euros courants. » |
| 8 | 2:12–2:30 | Menu « Partager », puis page « Retours » | « Chaque vue a son adresse, à partager ou à exporter. Une erreur, une question : la page Retours prépare un message à l'auteur. » Carton final : titre, adresse, version et date, mention « Travail réalisé à titre personnel ; il n'engage aucune institution. » |

### 2.3 Outils de production et coût

Ordres de grandeur relevés de mémoire, à vérifier à la date d'achat ; dans un cadre professionnel, l'usage d'un outil en ligne est à faire valider par la direction des systèmes d'information.

| Étape | Option économe | Option outillée |
|---|---|---|
| Captation | Script Playwright déjà présent dans l'environnement de test : enregistrement vidéo de chaque plan à partir de son adresse, rejouable à chaque version ; gratuit | OBS Studio (gratuit) pour une captation manuelle |
| Voix | Voix de l'auteur, micro-casque, Audacity (gratuit) | Synthèse vocale (ElevenLabs, Azure) : de l'ordre de 5 à 25 € par mois ; vérifier les conditions d'usage et ne pas cloner une voix réelle |
| Montage | Shotcut ou DaVinci Resolve (gratuits) ; Clipchamp, fourni avec Windows | Camtasia : de l'ordre de 200 à 300 € par an |
| Sous-titres | Whisper en local (gratuit), relecture manuelle | Sous-titrage intégré à l'outil de montage |

Recommandation : captation par Playwright, voix de l'auteur, montage Shotcut ou Clipchamp. Coût nul, une à deux journées de travail, et la vidéo se refait en une heure à chaque version.

## 3. Usages et finalités

### 3.1 Publics et cas d'usage

| Public interne | Cas d'usage |
|---|---|
| Directions financières et de la statistique | Situer un poste dans l'ensemble ; expliquer à des non-spécialistes l'écart entre CSBM et ONDAM ; illustrer une note ou une présentation par une vue partagée ou exportée |
| Négociation conventionnelle, gestion du risque | Montrer, pour une profession, la part de chaque financeur, les modes de rémunération et ce que devient la dépense ; préparer une réunion avec une vue commune |
| Offre de soins, exercice coordonné | Situer les structures d'exercice coordonné et leurs accords dans l'ensemble de la dépense |
| Communication, formation interne | Support d'acculturation des nouveaux arrivants ; parcours guidés en séance |
| Caisses locales, services médicaux | Ordre de grandeur national pour un échange avec des professionnels ou des élus |

### 3.2 Ce que l'outil ne permet pas

Limites à rappeler à chaque diffusion, reprises de la page « Limites » et des arbitrages :

- aucune donnée individuelle ni territoriale : agrégats nationaux seulement (`docs/arbitrages.md`, « Points reportés ») ;
- ONDAM réalisé, et non objectif voté : l'outil ne sert pas au suivi infra-annuel ;
- euros courants : pas de correction de l'inflation, ni partage prix-volume avant le lot 2 ;
- colonne de droite (salaires, revenus, achats) estimée à partir des comptes des offreurs : un ordre de grandeur, non un revenu net ;
- ni projection, ni scénario « et si » (écartés le 8 décembre 2026) ;
- les chiffres officiels restent ceux des publications sources (DREES, Commission des comptes) : l'outil les reprend ou en dérive, sans s'y substituer.

### 3.3 Conditions d'une diffusion interne

**Mentions.** Toute présentation reprend : titre, auteur, version et date de mise à jour, mention « travail réalisé à titre personnel ; il n'engage aucune institution », et renvoi à « Sources et méthodes ». Un chiffre repris dans une note cite sa source d'origine (fiche du nœud), non le site.

**Versions.** Diffuser une version nommée (0.39.0 ou suivante) et la citer ; les liens partagés pointent vers la version en ligne, qui évolue. Pour une présentation datée, joindre l'export image, qui porte la ligne de sources.

**Validation des chiffres.** Avant diffusion large, une relecture contradictoire par un service producteur des chiffres (comptes, statistique) sur trois points : périmètre ONDAM et ses écarts, financeurs, exercice coordonné. Les points « à valider par l'auteur » encore ouverts dans `JOURNAL.md` (formes courtes ONDAM, statut estimé de deux postes, estimation de l'exercice 2025 de l'accord des maisons de santé) sont à clore avant.

**Retours.** La page « Retours » envoie les messages vers une boîte personnelle de l'auteur et en publie la synthèse dans un dépôt public. Pour des lecteurs internes, deux risques : qu'ils y joignent une information interne, et que le profil « Assurance Maladie » rende des retours reconnaissables. Le texte de la page l'interdit déjà ; le message de diffusion devrait le rappeler. À noter : `a-propos.html` (rubrique « Contact ») indique encore « Aucune adresse électronique n'est diffusée » et ne renvoie qu'aux issues GitHub, alors que le journal 0.39.0 annonce cette rubrique mise à jour et une rubrique « Vie privée » qui n'y figure pas : incohérence à corriger avant diffusion (hors du périmètre de ce lot).

**Licence.** « Conditions de réutilisation du site : à préciser par l'auteur » (`a-propos.html`). Une diffusion, même interne, invite à la reprise de vues et de chiffres : la licence est à fixer avant (voir aussi 4.3).

## 4. Valorisation

Pistes recensées sans hiérarchie ni recommandation ; chacune dépend des réponses du déontologue (4.3).

### 4.1 Pistes non financières

- Référencement comme réutilisation des jeux de données sources sur data.gouv.fr (DREES notamment).
- Archivage et citation : dépôt sur Software Heritage, identifiant pérenne (Zenodo ou HAL, logiciel), à partir de `CITATION.cff`.
- Publication : article de méthode dans une revue de santé publique ou d'économie de la santé ; communication en congrès (santé publique, statistique publique).
- Enseignement : support de cours (écoles de santé publique, instituts d'études politiques, formation continue).
- Reprise institutionnelle : proposition à un producteur de données ou à un organisme public, sous licence libre, avec ou sans maintenance par l'auteur.

### 4.2 Pistes financières

- Interventions et formations rémunérées utilisant l'outil.
- Édition (ouvrage, chapitre) adossée à l'outil.
- Développements sur commande (versions adaptées pour des organismes, fédérations, cabinets de conseil).
- Licence : double licence, ou cession à un éditeur.
- Financement participatif ou dons ; subvention ou appel à projets de valorisation des données publiques.

### 4.3 Questions à poser au déontologue

Liste établie pour un rendez-vous ; aucune réponse n'est préjugée. Les questions de propriété intellectuelle et de statut méritent aussi l'avis d'un juriste spécialisé.

**Cumul d'activités**

1. Quel régime de cumul s'applique à l'auteur, compte tenu de son statut (droit public ou droit privé, convention collective applicable) ?
2. La maintenance d'un site personnel, non rémunéré, est-elle une activité à déclarer ? Le devient-elle en cas de revenu (formations, édition, commandes) ?
3. Chaque piste financière (4.2) relève-t-elle d'une simple déclaration, d'une autorisation préalable, ou est-elle incompatible ?

**Propriété de l'outil**

4. L'outil a été développé hors temps et moyens de service, à partir de données publiques. La règle selon laquelle les droits sur un logiciel créé par un salarié « dans l'exercice de ses fonctions ou d'après les instructions de son employeur » reviennent à l'employeur (code de la propriété intellectuelle, article L. 113-9, ou règle équivalente pour un agent public) peut-elle s'appliquer, au motif que le sujet relève du champ professionnel de l'auteur ?
5. Une diffusion interne, une présentation en réunion de service ou un usage dans un document de l'organisme changent-ils cette qualification (l'outil devient-il un outil de service) ?
6. Le choix d'une licence libre, ou une reprise par un organisme public, est-il libre pour l'auteur ? Faut-il un accord écrit de l'employeur ?

**Conflit d'intérêts et obligations professionnelles**

7. Une rémunération venant d'un acteur dont les flux sont représentés (complémentaires, cliniques, laboratoires, organisations professionnelles) crée-t-elle un conflit d'intérêts au regard des fonctions de l'auteur ? Faut-il l'exclure par principe ?
8. La publication de lectures de chiffres sur des sujets en négociation (rémunération des professions, exercice coordonné) est-elle compatible avec l'obligation de discrétion ou de réserve, même à partir de données publiques ?
9. Quelles précautions écrites (mention « à titre personnel », absence de toute donnée interne) suffisent-elles ? Faut-il un contrôle préalable des textes avant une nouvelle version ?

**Usage du nom**

10. L'auteur peut-il présenter l'outil sous son nom dans une instance professionnelle, et dans quels termes ?
11. Le nom de l'organisme peut-il apparaître sur le site (profil « Assurance Maladie » de la page « Retours », mention d'une diffusion interne) ou dans une communication extérieure (congrès, article, réseaux professionnels) ?
12. Une diffusion par les canaux internes vaut-elle caution de l'organisme ? Faut-il une mention de non-engagement particulière ?

**Retours et données personnelles**

13. Recevoir dans une boîte personnelle des messages de collègues, qui peuvent contenir des informations professionnelles, pose-t-il une difficulté ? Faut-il une adresse distincte, ou un canal interne pour les lecteurs de l'organisme ?
14. L'auteur, responsable à titre personnel de ce traitement de données (adresses des expéditeurs), a-t-il des obligations particulières vis-à-vis de son employeur ?

## 5. Suites proposées

Une fois les questions du compte rendu tranchées : réécriture de la démo et des parcours dans `data/parcours.json`, avec les gabarits nouveaux et leurs tests (sous-session dédiée ou lot 3) ; correction de `a-propos.html` (rubriques « Contact » et « Vie privée ») ; tournage de la vidéo sur la version qui suivra ; rendez-vous avec le déontologue avant toute piste de 4.2 et avant toute communication extérieure.
