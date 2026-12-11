# Relecture des textes lus par le lecteur — 11 décembre 2026

Version du site relue : 0.47.0 (main, `5cf6000`). Branche : `claude/relecture-textes-0-47`.

Périmètre : `lisez-moi.html`, `guide.html`, `limites.html`, `ecarts.html`, `a-propos.html`, `retours.html` ; `data/textes.json` (fiches, limites, aide, bandeau) ; `data/parcours.json` ; libellés de `data/nomenclature.json` ; textes fixes de `src/interface/` et `src/documentation/`. Non relus : `data/ecarts.json` (texte des points de la page Écarts), `sources-et-methodes.html` et `src/sources-methodes.js`, `versions.html`.

Méthode : lecture complète des pages et des fichiers de texte ; vérification des affirmations chiffrées dans `data/agregats.json`, `data/consommation.json`, `data/organismes.json`, `data/pathologies.json` et dans le modèle chargé par les tests ; recherche automatique des défauts de typographie (espaces insécables, apostrophes, guillemets) ; règle « aucun montant ni pourcentage écrit à la main » contrôlée par le test existant et par lecture.

Légende de la colonne « Suite » : **Fait** = correction de forme appliquée dans un commit séparé ; **Proposé** = à décider ou à faire par la session principale.

## Bilan

- Fond : 4 contradictions entre pages ou avec l'interface, toutes liées à des évolutions des versions 0.43 à 0.47 (vue Pathologies, bandeau enrichi) ou antérieures non reprises (colonnes optionnelles, lecture par organisme) ; 1 lacune importante (la page Limites ne dit rien de la vue Pathologies ni du bandeau enrichi) ; plusieurs redites, dont une historique de versions dans le Guide.
- Exactitude : les affirmations vérifiées concordent avec les données (liste en fin de document). Trois écarts : audioprothèses (part de l'Assurance Maladie « accrue » alors qu'elle est stable), reste à charge « de l'ordre de 7,5 à 8 % » (7,7 à 8,0 % dans les données), date de lecture des conditions de réutilisation (6 ou 8 décembre). Aucun montant ni pourcentage écrit à la main dans les six pages HTML (test vert) ; mais `data/textes.json` en contient une trentaine (limites, fiches) qui vieilliront à la prochaine édition.
- Forme : 3 commits d'espaces insécables, apostrophes, guillemets et casse (voir « Corrections appliquées ») ; reste des paragraphes beaucoup trop longs (jusqu'à 4 300 caractères, phrases de 400 à 1 400 caractères) et un vocabulaire flottant pour un même objet.

## Corrections appliquées (forme, sûres)

| Commit | Fichiers | Correction |
|---|---|---|
| 1 | `guide.html`, `a-propos.html`, `retours.html` | Espace insécable avant « : », « ; », « ? » et « ! » (23 + 2 + 5 occurrences) et à l'intérieur de 27 paires de guillemets français ; seules des espaces changent (vérifié par comparaison avec la version précédente). |
| 2 | `data/textes.json` | Espace insécable avant les ponctuations doubles (136 occurrences), dans les guillemets (20 paires), entre nombre et unité (« 90 % », « 5,6 Md€ », « 223 k€ »), après « p. », « n° » et « ≈ » ; 175 apostrophes droites remplacées par « ’ » ; « Assurance maladie » devenu « Assurance Maladie » quand il désigne l'institution (11 occurrences, forme retenue par l'arbitrage du 8 décembre). `aide_diagramme` et `pied_de_page` laissés intacts (voir A1 et A2). |
| 3 | `data/nomenclature.json` | Trois apostrophes droites ; majuscule à « Cartographie des pathologies… » : la note du périmètre Pathologies s'affichait en minuscule après un point (« Dépenses remboursées par pathologie. cartographie des pathologies… »). |

Tests : `node --test` entièrement vert après chaque commit (voir le compte rendu).

## lisez-moi.html

| # | Rubrique | Citation | Correction proposée | Suite |
|---|---|---|---|---|
| L1 | Fond | « Il ne montre ni les patients, ni les actes, ni les prix, ni les dépenses d’un régime ou d’une caisse en particulier, ni de projection. » | Périmé : la vue Pathologies montre des effectifs de patients (0.46), les fiches « Par organisme » donnent les régimes et les caisses dans le champ de leur source (0.26), la fiche donne les taux de prix et de volume (DREES). Proposition : « Il ne montre ni les actes, ni les prix unitaires, ni de projection. Les patients n’y figurent que comptés par pathologie (vue Pathologies) ; les régimes et les caisses n’y sont lus que dans le champ de leur propre source (rubrique « Par organisme » des fiches). » | Proposé |
| L2 | Fond | « Le diagramme se lit de gauche à droite, en quatre colonnes : les financeurs … les offreurs de soins … les intermédiaires … et les destinations » | Le Guide décrit cinq colonnes (modes de rémunération entre financeurs et offreurs ; intermédiaires et modes affichés sur demande seulement) et d'autres colonnes hors CSBM (postes de dépenses en ONDAM et DCSi ; groupes, grands postes et postes en Pathologies). Proposition : décrire les trois colonnes toujours présentes (financeurs, offreurs de soins, destinations), puis signaler en une phrase les deux colonnes sur demande et renvoyer au Guide (« Sélection et zoom »). | Proposé |
| L3 | Fond | Titre « Trois périmètres, trois totaux » ; « Le site propose trois façons de délimiter la dépense » ; fin de section : « La case « Pathologies » ouvre une vue à part, ni CSBM ni ONDAM » | Le bandeau compte quatre cases et l'arbitrage du 11 décembre parle de « 4e périmètre ». La vue Pathologies n'est définie nulle part dans le Lisez-moi. Proposition : titre « Quatre périmètres » (ou « Trois agrégats et une vue par pathologie ») et un quatrième point de liste : dépenses remboursées rattachables à une personne, cartographie de l'Assurance Maladie, ni CSBM ni ONDAM, pas de raccord aux financeurs. Voir décision 1. | Proposé |
| L4 | Fond | « Si une répartition ne totalise pas 100 %, la part non répartie apparaît … ; les données actuelles n’en comportent plus. » | Phrase sur l'état des données, qui sera fausse à la prochaine révision ; et les fiches `ecart_non_reparti` et `ecart_excedent` disent « en attendant la révision des profils d’emploi », ce qui contredit « n’en comportent plus ». Proposition : supprimer l'incise du Lisez-moi et retirer « en attendant la révision des profils d’emploi » des deux fiches. | Proposé |
| L5 | Fond | « le « i » de chaque case du bandeau les définit » | Vocabulaire flottant : « case » (Lisez-moi, Guide, démo), « tuile » (`data/textes.json` bandeau, code), « indicateur » (libellé accessible). « Bandeau » désigne en outre cinq objets : indicateurs du haut, bandeau de champ de la vue Pathologies, bandeau « Vue filtrée », bandeau de comparaison, fil d'Ariane (« fil d’Ariane du bandeau »). Proposition : « case » pour les quatre périmètres et les deux autres indicateurs, « bandeau des indicateurs » pour le haut de page, et un nom propre à chacun des autres (« bandeau de champ », « bandeau de vue filtrée », « fil d’Ariane »). | Proposé |
| L6 | Fond | Sigles ESPIC, CLCC, DREES, CCSS, AMO, AMC | Aucun n'est développé dans le Lisez-moi alors que la page est la porte d'entrée (elle n'est développée ni dans les pages ni dans le texte fixe lus ici). Proposition : développer DREES à sa première occurrence ; ajouter un court paragraphe « Sigles » ou un renvoi à un glossaire (voir B3). | Proposé |
| L7 | Forme | « Officiel, calculé, estimé » (titre) et « Estimation » (pastille) | Adjectif dans le titre, nom dans la pastille (`LIBELLES_STATUT`). Harmoniser sur « Estimé » ou sur « Estimation » partout ; faible enjeu. | Proposé |
| L8 | Forme | Dernier paragraphe (« Ce diagramme est un prototype : chaque vue a ses limites… ») | Une phrase de 93 mots, avec trois points-virgules. Proposition : trois phrases, une par page (Limites, Écarts, Versions). | Proposé |
| L9 | Exactitude | « avec une structure établie sur l’année 2023 et appliquée aux autres années » (via `data-donnee`) | Conforme à `data/emploi.json` et à la page Limites (point « Emploi des ressources »). Aucun montant ni pourcentage écrit à la main (seul « 100 % »). | Conforme |

## guide.html

| # | Rubrique | Citation | Correction proposée | Suite |
|---|---|---|---|---|
| G1 | Fond | Section « Périmètre » : « Passer de la CSBM à la DCSi ou à l’ONDAM » ; « Cliquer sur la case « CSBM », « ONDAM » ou « DCSi » » | La quatrième case (Pathologies) et les fenêtres « i » du bandeau enrichi (0.46 et 0.47) sont décrites dans des paragraphes de la section « Périmètre » (« Le bandeau du haut », « Pathologies »), sans entrée au sommaire. Proposition : deux sections propres, « Indicateurs du bandeau » et « Vue Pathologies », avec leurs gestes (souris, clavier, toucher) et leur lien « Essayer » ; corriger « à la DCSi ou à l’ONDAM » en « aux autres périmètres ». | Proposé |
| G2 | Fond | « Depuis la version 0.9.0 … 0.10.0 … 0.11.0 … 0.12.0 … 0.13.0 … 0.16.0 … 0.31.0 … 0.33.0 » (neuf mentions : six dans « Niveaux de détail des offreurs », trois dans « Modes de rémunération ») ; « son ancien lien ouvre sa composante » ; « ses anciens liens ouvrent ce financeur » ; « Les parcours par profil de lecteur des anciennes versions ont été remplacés » | Historique de versions dans un mode d'emploi : redite de la page Versions et lecture lourde. Proposition : décrire l'état actuel seulement ; garder une phrase sur les anciens liens si la compatibilité compte, sans numéro de version. Voir décision 2. | Proposé |
| G3 | Fond | « Niveaux de détail des financeurs » (À savoir, environ 4 300 caractères) ; « Structures d’exercice coordonné » (environ 2 500) ; « Modes de rémunération » (environ 3 100) | Ces trois paragraphes mêlent mode d'emploi et méthode (clé PUMa, rapports SFCR, version prudente des accords, part de l'État de 0,9 %…), qui figurent aussi dans Limites (points 8, 9, 11), dans les fiches et dans Sources et méthodes : trois à quatre exposés de la même méthode. Proposition : ne garder dans le Guide que ce qui change le geste ou la lecture (ce qu'on voit, comment zoomer, ce qui est estimé) et renvoyer à Limites pour la méthode. | Proposé |
| G4 | Fond | « La Sécurité sociale seule (assurance maladie) n’est pas un niveau : elle représente presque tout le financeur « Sécurité sociale, État et collectivités » » | Contredit la question guidée `finance-securite-sociale` de `data/parcours.json` : « la Sécurité sociale seule se décompose en régimes dans le zoom » (voir P1). Le Guide est exact : le zoom ouvre le financeur entier, État compris. | Proposé (corriger le parcours) |
| G5 | Fond | « La démo enchaîne six vues : qui paie …, qui est payé, l’ONDAM et ses écarts avec la CSBM, la comparaison de deux années, puis le partage et la page « Écarts et incohérences » » | Cinq éléments énumérés pour six étapes (la vue d'ensemble n'est pas citée) ; même défaut dans `parcours[0].resume`. Ajouter « vue d’ensemble » en tête. | Proposé |
| G6 | Fond | « Le parcours sur l’exercice coordonné viendra plus tard. » | Promesse de fonctionnalité dans un mode d'emploi public : à retirer, ou à confirmer avec la session principale (lot 3, lot D). | Proposé |
| G7 | Fond | Comparaison d'années : « Un bandeau rappelle ses limites ; elles figurent aussi dans les limites. » | Redite sonore (« limites » deux fois) et pointe vers le point 12 de la page Limites. Proposition : « Un bandeau en rappelle les limites, détaillées dans la page Limites (point « Comparaison d’années »). » | Proposé |
| G8 | Fond | « Les gestes et les commandes eux-mêmes ne sont pas expliqués dans la démo » (section « Démo, parcours et questions ») | Les étapes de la démo portent un texte « commande » qui indique où se trouve la commande (« Dans « Affichage », rubrique « Couleurs » : la puce « Amont »… »). Nuancer : « ne sont pas décrits en détail ». | Proposé |
| G9 | Exactitude | « dix-huit postes », « douze », « sept CHU », « environ 0,3 seconde », « Au-delà de 1 100 pixels » | Vérifiés : 18 postes dans `data/pathologies.json`, `MAX_NOEUDS` = 12, animation de 300 ms, seuil de `matchMedia` à 1 100 px, sept CHU isolés dans `detail_offreurs`. Dénombrements écrits à la main, donc fragiles ; hors du champ de la règle (ni montant ni pourcentage). | Conforme |
| G10 | Exactitude | « le fichier est enregistré selon les réglages de l’appareil » ; « PNG, deux fois la taille du dessin » ; « six onglets » (classeur : flux, nœuds, séries, sources, écarts, Lisez-moi) | Concordent avec `app.js` (titre du bouton de classeur) et l'arbitrage du 10 décembre. | Conforme |
| G11 | Forme | « À savoir » de « Sélection et zoom » (3 150 caractères, phrases jusqu'à 502), « Niveaux de détail des offreurs » (3 060 ; phrase de 672), « Niveaux de détail des financeurs » (4 300) | Paragraphes illisibles : chaque idée mériterait un `dl` ou une liste (zoom, colonnes sur demande, animations, montants sur les flux). À traiter avec G3. | Proposé |
| G12 | Forme | « Un texte de fiche marqué provisoire attend la validation de l’auteur » (Guide) ; « Texte provisoire, en attente de validation. » (`fiche.js`) ; « Ce texte est provisoire : il attend la validation de l’auteur. » (`rendu.js`) | Trois formulations d'un même avertissement. Retenir la plus courte et la reprendre partout. | Proposé |
| G13 | Forme | 23 espaces sécables avant « : » et 24 paires de guillemets sans espace insécable | Corrigé (commit 1). | Fait |

## limites.html (texte lu dans `data/textes.json`, `limites`)

| # | Rubrique | Citation | Correction proposée | Suite |
|---|---|---|---|---|
| Li1 | Fond | Absence | La page ne dit rien de la vue Pathologies (années 2021 à 2024 contre 2025 pour les comptes de la santé ; seules les dépenses rattachables à une personne ; psychiatrie et soins de suite et de réadaptation valorisés à partir de dotations ; pas de raccord aux financeurs ; affectation au prorata entre pathologies), ni du bandeau enrichi (reste à charge par décile : une seule année et un champ de microsimulation plus étroit que la CSBM ; comparaison internationale lue sur un graphique publié ; balance commerciale ≠ importations estimées ; dépenses publiques par fonction ≠ ONDAM). Ces avertissements existent dans les fenêtres « i » mais pas dans la page qui les rassemble. Texte proposé en annexe A. Voir décision 3. | Proposé |
| Li2 | Fond | Point « Modes de rémunération » : « Les accords des maisons de santé et des CPTS ne sont retirés que des modes « Structures territoriales de santé » et « ROSP et contrats » des médecins (version prudente). » et « ils sont retirés des modes des offreurs d’origine, mode par mode… » | Même contenu que le point « Structures d’exercice coordonné » (point 9), qui précise la version prudente et les montants dus. Garder le détail au point 9 et ne laisser au point 8 qu'une phrase et le renvoi. | Proposé |
| Li3 | Fond | Introduction : « Chaque fiche indique si le montant affiché est officiel, calculé ou estimé, et s'il a été contrôlé sur sa source. » | Exact ; mais la page ne dit pas que les graphiques des fenêtres « i » portent aussi leur statut. À ajouter dans le point proposé en annexe A. | Proposé |
| Li4 | Exactitude | Point « ONDAM et DCSi » : « 239,8, 246,9 et 248,4 Md€, contre 240,1, 247,1 et 247,9 Md€ » ; « 0,1 Md€ de moins que l'ONDAM » (2024) | Exacts au 11 décembre (notes de `data/agregats.json`). Hors du champ du test « aucun montant écrit à la main », qui ne lit que les pages HTML. Ces montants deviendront faux à la prochaine édition de la CCSS. | Proposé (gabarits, décision 4) |
| Li5 | Exactitude | Point « Lecture par organisme » : « 9,3 % pour l’AP-HP en 2022, contre 9,2 % publiés » ; « arrondi à 0,1 Md€ pour Elsan et Vivalto Santé » | Exacts (notes de `data/organismes.json`). Même remarque que Li4. | Proposé |
| Li6 | Exactitude | « édition 2026 » (points 0 et 12), « 2023 » (point 2), « Les données 2025 sont provisoires » (point 1), « 2024 » (modes) | Années écrites à la main, alors que la note méthodologique de la légende lit `{edition}` et `{annee}`. À aligner sur les gabarits. | Proposé |
| Li7 | Exactitude | Point « Sources » : « renvoient encore souvent à la page d’accueil d’un organisme » | Non revérifié ; la page « Sources et méthodes » (`rendu.js`) tient le même propos (« Plusieurs renvoient à une page d’accueil »). À contrôler au prochain lot de sources. | À vérifier |
| Li8 | Forme | Point « Lecture par organisme » (2 640 caractères, une phrase de 1 385 caractères) ; point « ONDAM et DCSi » (2 070) ; point « Modes de rémunération » (2 040, phrase de 579) ; point « Chiffres officiels et estimations » (une phrase de 918) | Scinder en sous-puces (un point par sujet : spécialités, médecins à expertise particulière, groupes de cliniques, CHU, non publiés). Le rendu (`rendu.js`) met chaque point dans un `li` ; prévoir un champ « détail » en liste imbriquée. | Proposé |
| Li9 | Forme | « Assurance maladie » en bas de casse dans le texte des points 4 et 8 | Corrigé (commit 2). | Fait |

## ecarts.html (texte fixe ; le contenu des points vient de `data/ecarts.json`, non relu)

| # | Rubrique | Citation | Correction proposée | Suite |
|---|---|---|---|---|
| E1 | Fond | Chapô et second paragraphe | Les renvois croisés (Limites, Sources et méthodes, Versions) sont répétés mot pour mot dans quatre pages (Lisez-moi, Limites, Écarts, Guide « Panneau Limites »). Garder le renvoi complet dans une seule page (Lisez-moi) et réduire les autres à un lien. | Proposé |
| E2 | Fond | « Chaque bloc du diagramme concerné par un écart le signale dans sa fiche » | La vue Pathologies affiche un rapprochement avec l'ONDAM et la CSBM (« l’écart est affiché, jamais absorbé ») mais aucun point de `data/ecarts.json` ne le traite. À décider : ajouter un point « Pathologies, ONDAM et CSBM » ou renvoyer à la fenêtre « i » de la case. | Proposé |
| E3 | Forme | Chapô de 57 mots | Scinder en deux phrases. | Proposé |

## a-propos.html

| # | Rubrique | Citation | Correction proposée | Suite |
|---|---|---|---|---|
| AP1 | Fond | « Le journal des modifications est dans le fichier JOURNAL.md du dépôt. » | Le journal est aussi publié en entier dans la page Versions (arbitrage du 8 décembre). Ajouter le lien : « … dans la page Versions et dans le fichier JOURNAL.md du dépôt ». | Proposé |
| AP2 | Exactitude | « Leurs conditions de réutilisation ont été lues sur les sites des organismes le 6 décembre 2026 » | `sources/insee/LISEZMOI.md` date la lecture des mentions légales de l'Insee du 8 décembre 2026. Date écrite à la main, avec deux dates de mise à jour d'organismes (« 2 juin 2026 », « 13 avril 2026 ») non vérifiables hors ligne. Proposition : retirer les dates d'organismes, garder « lues en décembre 2026 » et renvoyer à `LICENCES.md` et aux `LISEZMOI` de `sources/`. | Proposé |
| AP3 | Exactitude | Ligne « Commission des comptes de la sécurité sociale : Non vérifiées : le site de publication des rapports n’était pas accessible » | Le site utilise les rapports de la Commission (dix sources `ccss_*` du registre). Soit les conditions ont été lues depuis (alors compléter), soit la mention reste vraie ; à confirmer par l'auteur. | À valider par l'auteur |
| AP4 | Droit | « trois licences libres, qui autorisent la réutilisation, y compris commerciale… » ; « Le nom de l’auteur ne peut être ni retiré ni utilisé pour présenter une version modifiée comme la sienne » ; « La plupart des sources en autorisent la réutilisation libre » | Textes juridiques : à faire valider par le juriste annoncé par l'arbitrage du 11 décembre (titularité, compatibilité EUPL / CC BY-SA / ODbL, mentions). Non évalué ici. | À valider par un spécialiste |
| AP5 | Forme | « Contact et signalement d’une erreur » | Correct. Les deux espaces insécables manquants dans les guillemets (« issue », « Comment citer ») sont corrigés (commit 1). | Fait |

## retours.html

| # | Rubrique | Citation | Correction proposée | Suite |
|---|---|---|---|---|
| R1 | Exactitude | « le courriel est ensuite supprimé » | L'arbitrage du 9 décembre prévoit la mise à la corbeille, qui conserve en général le message quelque temps avant suppression définitive. Dire « mis à la corbeille puis supprimé ». À confirmer avec le relevé hebdomadaire. | À valider par l'auteur |
| R2 | Fond | « Pour faire supprimer un retour, écrivez à la même adresse. » | Compatible avec R1 seulement si le courriel existe encore : préciser « dans la semaine qui suit l’envoi », ou indiquer que la synthèse publiée est anonymisée et ne peut être retirée. | À valider par l'auteur |
| R3 | Forme | `<strong id="repli-adresse"></strong> :` | Espace insécable avant « : » (commit 1) ; le champ vide s'affiche « à l’adresse : » en l'absence de JavaScript, sans gravité. | Fait |

## data/textes.json

### Fiches (catégories, nœuds, familles, financeurs)

| # | Rubrique | Citation | Correction proposée | Suite |
|---|---|---|---|---|
| T1 | Exactitude | `audio` : « l’équipement a fortement progressé et la part financée par l’Assurance maladie et les complémentaires s’est accrue » | Dans les données, la part de la Sécurité sociale est stable (23,8 % en 2021, 24,5 % en 2023, 23,6 % en 2025) ; ce sont les complémentaires (42 → 49 %) et surtout le moindre reste à charge des ménages (34 → 28 %). Proposition : « la part financée par les complémentaires s’est accrue et le reste à charge des ménages a baissé ». Calcul : financement par financeur des offreurs de la catégorie, modèle chargé. | Proposé |
| T2 | Exactitude | `menages` : « de l’ordre de 7,5 à 8 % de la CSBM selon les années » | Les données donnent 8,0 % (2021, 2022), 7,7 % (2023 à 2025). Proposition : « de l’ordre de 8 % de la CSBM selon les années » ou, mieux, gabarit lu dans les données. | Proposé |
| T3 | Exactitude | `amo` : « à hauteur d’environ quatre cinquièmes » ; `secu` : « autour de 80 % » ; `amc` : « Environ un huitième » | Concordent (78,5 à 79,0 % ; 79,2 à 79,7 % avec l'État ; 12,5 à 13,0 %). | Conforme |
| T4 | Exactitude | `hop_pub` : « financés à plus de 90 % par l’Assurance Maladie » ; `transport` : idem ; `hop_pub` : « ≈ 60-68 % des charges » (masse salariale) | « Plus de 90 % » concorde (93 à 95 %). « ≈ 60-68 % » : fourchette écrite à la main, sans source dans la fiche ; la tournure « 60-68 » est à écrire « 60 à 68 % ». À sourcer ou à retirer. | Proposé |
| T5 | Exactitude | `menages` : « parmi les plus bas de l’OCDE » | Affirmation comparative sourcée par la seule entrée `ocde` ; à rapprocher de la comparaison de la DREES lue pour la fenêtre « i » de la DCSi (qui, elle, porte sur la dépense courante, non sur le reste à charge). À vérifier ou à retirer. | À vérifier |
| T6 | Exactitude | Fiches `ecart_ondam_so_ville_reste` et `ecart_ondam_so_etab_depasse` : « 5,6 Md€ en 2025 … 1,2 Md€ … 4,6 Md€ en 2021 … 0,4 Md€ … 1,4 Md€ … 0,5 Md€ » ; « 2,9 Md€ en 2024 » ; `cpts` : « 223 k€ … 52 k€ » | Montants écrits à la main avec renvoi de page ; le déficit hospitalier et les 223 k€ (extrait IGAS) concordent avec les sources conservées ; les autres montants renvoient à des pages du PDF de la DREES non rouvertes ici. Hors du champ de la règle (qui vise les pages), mais même risque de péremption que Li4. | Proposé (décision 4) |
| T7 | Fond | `secu` : « Sécurité sociale, État et collectivités locales (administrations publiques). Premier financeur… » ; `amo` : « Sécurité sociale (financeur f110 …) » ; `etat` | Le même mot « Sécurité sociale » désigne le financeur combiné (libellé du nœud `secu`) et l'AMO seule (libellé court de `amo` ; puce « AMO + État » du filtre). Voir décision 5. | Proposé |
| T8 | Fond | `labo`, `dm` : « financée majoritairement par l’AMO » ; « Financement partagé AMO / complémentaires / ménages » ; `FILTRES_FINANCEUR` : « AMO + État », « AMC » | AMO et AMC (assurance maladie obligatoire, complémentaire) ne sont définis dans aucun texte lu par le lecteur ; le reste du site écrit « Assurance Maladie » et « organismes complémentaires ». Proposition : développer à la première occurrence ou écrire en toutes lettres. | Proposé |
| T9 | Fond | `ecart_non_reparti` : « en attendant la révision des profils d’emploi » ; `ecart_excedent` : idem | Voir L4. | Proposé |
| T10 | Fond | `hop_pub` : « avec des plans de soutien à l’investissement (Ségur) » | « Ségur » non défini ; « Ségur de la santé » à la première occurrence. | Proposé |
| T11 | Fond | `hop_priv` (« Hospitalisation privée : cliniques commerciales … et établissements privés non lucratifs (ESPIC) ») ; regroupement « Hôpitaux du secteur privé (cliniques) » ; parcours : « cliniques privées », « établissements de santé privés à but lucratif » | Cinq noms pour la même famille, et la catégorie `hop_priv` (« Hôpitaux privés ») contient les ESPIC, que le parcours « Que représentent les cliniques privées ? » exclut. Retenir « Cliniques privées » (lucratif) et « ESPIC » (non lucratif), et nommer la catégorie « Hospitalisation privée ». | Proposé |
| T12 | Forme | `optique` : « faible reste à l’Assurance Maladie » | Tournure ambiguë (le « reste à charge » désigne les ménages). « faible part prise en charge par l’Assurance Maladie ». | Proposé |
| T13 | Forme | `centrales`, `grossistes`, `ecart_ondam_so_ville_reste` (1 575 caractères), `ecart_ondam_so_etab_depasse` (1 200), `agg_exercice_coordonne` (1 100), `cpts` (1 100) | Fiches très denses ; envisager un champ « détail » replié. | Proposé |
| T14 | Forme | Espaces insécables, apostrophes, « Assurance Maladie » | Corrigés (commit 2). | Fait |

### Note méthodologique, aide, pied de page

| # | Rubrique | Citation | Correction proposée | Suite |
|---|---|---|---|---|
| A1 | Forme | `aide_diagramme` : 13 occurrences de « espace + : » et 12 de « espace + · » sécables | Le texte est découpé par `aide.js` sur `' · '` et `' : '` : ne pas toucher au texte sans changer le code. Proposition : séparateurs insécables côté texte et `split(/\s·\s/)` côté code (test `fumee`). | Proposé |
| A2 | Forme | `pied_de_page.prototype` : « Prototype : chiffres en cours de fiabilisation » | Espace avant « : » sécable ; `tests/fumee.test.mjs` (l. 76) l'exige telle quelle. À changer avec le test. | Proposé |
| A3 | Fond | `aide_diagramme` : « molette ou deux doigts : agrandir… · / : explorer et rechercher · P : mode présentation, Échap pour en sortir » | Concorde avec le Guide (« Raccourcis clavier ») ; ne mentionne pas la flèche droite et gauche de la démo, listée dans le Guide. Ajouter ou retirer du Guide. | Proposé |
| A4 | Exactitude | `note_methodologique` : « (révisions de méthode et de champ, voir l'annexe sur les révisions du panorama de la DREES ; leur ampleur : page « Écarts et incohérences ») » | Concorde avec le point `revisions-editions` de la page Écarts. | Conforme |

### Bandeau (`bandeau`, fenêtres « i »)

| # | Rubrique | Citation | Correction proposée | Suite |
|---|---|---|---|---|
| B1 | Fond | `importations.nature` : « Estimation du site · calculée » | Deux statuts contradictoires : la fenêtre affiche aussi la pastille « Estimation » (`indicateur.js`). Remplacer par « Estimation du site · parts importées par type de bien ». | Proposé |
| B2 | Fond | `schema.mise_en_garde` : « Les indemnités journalières sont dans l’ONDAM, ni dans la CSBM, ni dans la DCSi. » | Construction fautive. « Les indemnités journalières sont dans l’ONDAM, mais ni dans la CSBM, ni dans la DCSi. » | Proposé |
| B3 | Fond | `csbm.comprend` : « les transports de malades » ; Lisez-moi : « transports sanitaires » ; catégorie : « Transports sanitaires » | « Transports de malades » est l'intitulé DREES du poste ; « transports sanitaires » est celui du site. Garder les deux avec un renvoi, ou unifier. | Proposé |
| B4 | Fond | `ondam.definition` : « dépenses des régimes obligatoires de base » ; Lisez-moi : « régimes obligatoires d’assurance maladie » ; parcours : « régimes obligatoires » | Trois formulations ; retenir « régimes obligatoires d’assurance maladie ». | Proposé |
| B5 | Fond | `ondam.usages` : « (branches maladie, autonomie et accidents du travail) » ; `ne_comprend_pas` : « les indemnités journalières maternité et paternité » | Concordent avec la fiche `ij` (« celles de maternité et de paternité relèvent du risque maternité, hors ONDAM »). | Conforme |
| B6 | Fond | `ondam.graphique.lecture` : « classification internationale » | Nom non donné (COFOG, fonctions des administrations publiques) ; une fois suffit pour que la recherche de « COFOG » aboutisse. | Proposé |
| B7 | Forme | `dcsi.graphique.mise_en_garde` : « {annee} est provisoire, et projetée par l’OCDE pour les pays qui n’ont pas transmis d’estimation » | Phrase en deux temps coordonnés ; « {annee} est provisoire. Pour les pays qui n’ont pas transmis d’estimation, l’OCDE la projette. » | Proposé |
| B8 | Exactitude | `reste_a_charge.graphique.mise_en_garde` : « Données d’une seule année, qui ne suivent pas le choix de l’année du bandeau » | Concorde avec le Guide (« sauf quand la source n’en publie qu’une »). | Conforme |

## data/parcours.json

| # | Rubrique | Citation | Correction proposée | Suite |
|---|---|---|---|---|
| P1 | Fond | Question `finance-securite-sociale` : « la Sécurité sociale seule se décompose en régimes dans le zoom » ; étape : « répartis entre les régimes d’assurance maladie, l’aide médicale de l’État et les autres financements publics » | Le zoom porte sur le financeur « Sécurité sociale, État et collectivités » ; il ne décompose pas la Sécurité sociale seule. Corriger : « le financeur se décompose dans le zoom en régimes d’assurance maladie, aide médicale de l’État et autres financements publics ». La même confusion est dans l'étape 2 de la démo (« Le zoom sur la Sécurité sociale la décompose, niveau par niveau : … aide médicale de l’État »). | Proposé |
| P2 | Fond | Démo, étape 4 : « Trois périmètres coexistent. » ; commande : « Les trois cases « CSBM », « ONDAM » et « DCSi » choisissent le périmètre » | Quatre cases depuis 0.46 ; voir L3. Écrire « Trois agrégats coexistent… ; la case « Pathologies » ouvre une vue à part » ou « Les cases du bandeau choisissent le périmètre ». | Proposé |
| P3 | Fond | Question `medecins-liberaux` : « la part de l’assurance maladie obligatoire, celle des complémentaires et celle que les ménages paient directement » ; parcours `negociation-medecins` étape 2 : « la part de la Sécurité sociale, de l’État et des collectivités (…) » | Même montant, deux périmètres de financeur (AMO seule, ou AMO et État). Le nœud affiché est le second. Uniformiser. | Proposé |
| P4 | Fond | Question `complementaires`, étape : « Leur répartition entre offreurs se lit dans la colonne centrale » | « Centrale » ne désigne rien (cinq colonnes possibles). « dans la colonne des offreurs de soins ». | Proposé |
| P5 | Exactitude | Question `exercice-coordonne` : « ce montant est estimé à partir des totaux de la DREES » | Le total de la famille est « calculé » depuis la 0.35.0 (arbitrage du 8 décembre : p21400 et ligne « Structures territoriales » publiés, plus un écart calculé ; seuls les cinq membres sont estimés). Corriger : « ce total est calculé à partir de lignes publiées par la DREES ; sa répartition entre les cinq membres est estimée ». | Proposé |
| P6 | Exactitude | Démo étape 1 : « soit environ {csbm_hab} par habitant » ; étape 5 : « soit {evol_csbm_pct} en euros courants » | Gabarits : aucun chiffre écrit à la main. Conforme à la règle du fichier. | Conforme |
| P7 | Forme | Question `qui-finance-hopitaux` : « La part des ménages est faible parce que les séjours sont largement pris en charge » | Explication causale sans source ; « est faible : la Sécurité sociale prend en charge la quasi-totalité des séjours ». | Proposé |
| P8 | Forme | `description` du fichier (« Ton factuel : ordres de grandeur… ») | Description de développeur, non lue par le lecteur : ignorée. | — |

## data/nomenclature.json (libellés)

| # | Rubrique | Citation | Correction proposée | Suite |
|---|---|---|---|---|
| N1 | Exactitude | `ONDAM.nom_complet` : « Objectif national des dépenses d’assurance maladie » | L'intitulé officiel est « Objectif national de dépenses d’assurance maladie » (c'est la forme du Lisez-moi). Le libellé s'affiche dans la fiche du périmètre et alimente la recherche ; aucun test ne compare ce texte. Modification sans risque, laissée en proposition parce qu'il s'agit d'exactitude. | Proposé |
| N2 | Forme | `CSBM.note` : « Soins hospitaliers + ville + médicaments + dispositifs + transports. Exclut prévention, soins de longue durée, gouvernance. » ; `DCSi.note` : « CSBM + soins de longue durée + prévention + gouvernance ; hors indemnités journalières. » | Style télégraphique avec « + » et phrases sans verbe, dans la fiche du périmètre ; en prose comme la note du périmètre ONDAM. | Proposé |
| N3 | Forme | `indicateur` : « Soins & biens médicaux », « Réalisé (constat CCSS) », « Dépense courante (large) » ; famille « Biens & imports » ; regroupement « Optique & dispositifs médicaux » | « & » à remplacer par « et » ; « CCSS » est un sigle non défini ; « (large) » sans objet. | Proposé |
| N4 | Fond | Catégories « Médico-social / SLD », « FIR », « Autres prises en charge » | « SLD » non défini ; « FIR » développé seulement dans la fiche. « Médico-social et soins de longue durée ». | Proposé |
| N5 | Forme | Professions : « Distributeurs DM », « Biologistes / laboratoires », « Pharmaciens d’officine » (catégorie « Médicaments (officine) », regroupement « Pharmacies / médicaments ») | Trois noms pour le même poste ; « DM » non développé dans un filtre. | Proposé |
| N6 | Forme | Apostrophes droites ; note du périmètre Pathologies en minuscule | Corrigés (commit 3). | Fait |

## src/interface (textes fixes)

| # | Rubrique | Citation | Correction proposée | Suite |
|---|---|---|---|---|
| I1 | Forme | `app.js` : « La couleur du flux = celle du nœud d'origine » ; « = celle du nœud de destination » ; « = celle de son grand poste » | Signe « = » et apostrophe droite dans une infobulle. « La couleur du flux est celle du nœud d’origine. » | Proposé |
| I2 | Forme | `app.js` (tuile Importations) : « Sorties du territoire (estim.) » | Une importation est une entrée de biens ; la formule est ambiguë et abrégée. Proposition : « Estimation, fourchette non disponible ». | Proposé |
| I3 | Forme | `app.js` : filtre « AMO + État », « AMC » ; `organismes.js` : « Sécurité sociale (AMO) » | Voir T7 et T8. | Proposé |
| I4 | Forme | `app.js` : « (provisoire) », `courbe.js` : « (prov.) », `evolution.js` : « (prov.) » | Abréviation « prov. » dans les infobulles et les en-têtes ; écrire « provisoire » partout où la place le permet. | Proposé |
| I5 | Forme | `fiche.js` : « 1er sur 12 dans sa colonne » | Correct. | Conforme |
| I6 | Forme | `fiche.js`, `limites.js`, `explorer.js` | Espaces insécables correctement placés dans les textes lus (« Sources et méthodes »). Quelques apostrophes droites dans `fiche.js` (l. 369, 376, 377, 382 : « d'emplois », « d'emploi ») : à passer en « ’ ». | Proposé |

## src/documentation (textes fixes)

| # | Rubrique | Citation | Correction proposée | Suite |
|---|---|---|---|---|
| D1 | Forme | `rendu.js` : « Ce texte est provisoire : il attend la validation de l’auteur. » | Voir G12. | Proposé |
| D2 | Forme | `rendu.js` : espaces insécables (` `) avant les deux-points | Correctement placées. | Conforme |
| D3 | Forme | `retours.js` : « Copie impossible : sélectionnez le texte à la main. » | Espace sécable avant « : » ; à passer en ` ` (lecture seule dans le navigateur). | Proposé |
| D4 | Fond | `page.js` : message d'erreur « Ces données n’ont pas pu être chargées. Rechargez la page. » | Correct. | Conforme |

## Annexe A. Texte proposé pour la page Limites (sans chiffre)

**Vue Pathologies.** La vue Pathologies repose sur la cartographie des pathologies et des dépenses de l'Assurance Maladie : elle ne couvre que les années publiées par celle-ci, en général une de moins que les comptes de la santé, et seulement les dépenses remboursées rattachables à une personne. Elle ne se raccorde ni aux financeurs, ni à la CSBM, ni à l'ONDAM ; l'écart avec ces deux agrégats est affiché, jamais réparti. La dépense d'une personne qui a plusieurs pathologies est partagée entre elles, selon la méthode de l'Assurance Maladie ; les montants des séjours de psychiatrie et de soins de suite et de réadaptation, financés par dotation, sont valorisés à partir de ces dotations et ne sont pas des montants facturés. Les patients ne s'additionnent pas : une personne compte dans chacun de ses groupes.

**Bandeau et fenêtres « i ».** Les graphiques des fenêtres explicatives viennent de sources et de champs différents du diagramme. Le reste à charge par décile est lu dans une microsimulation de la DREES, d'une seule année et d'un champ plus étroit que la CSBM. La comparaison internationale est lue sur un graphique publié par la DREES. Le solde commercial des produits de santé n'est pas l'estimation des importations du site. Les dépenses publiques par fonction sont consolidées et en coût de production pour les hôpitaux publics : elles ne se raccordent pas à l'ONDAM. Chaque fenêtre rappelle son champ et sa source.

(Statut : proposition ; à valider avant ajout dans `data/textes.json`, `limites.points`.)

## Annexe B. Vérifications réalisées (exactitude)

| Affirmation | Source consultée | Résultat |
|---|---|---|
| ONDAM 2021 à 2023, séries révisées et constats | `data/agregats.json` (notes) | Concordent avec `limites`, point « ONDAM et DCSi » |
| Écart d'arrondi 2024 | `data/agregats.json` | 256,3 contre 256,4 Md€ : « 0,1 Md€ » exact |
| Part de chaque financeur dans la CSBM | `data/agregats.json` | Voir T2, T3 |
| Part de la Sécurité sociale dans l'hôpital public et les transports | modèle chargé, `finAn` par offreur | 93 à 95 % : « plus de 90 % » exact |
| Financement des audioprothèses | idem | Voir T1 |
| Poids de l'AP-HP 2022 | `data/organismes.json` | 9,3 contre 9,2 % exact |
| Trésorerie des CPTS | `sources/igas/igas-2026-cpts-extrait.txt` | 223 k€ exact |
| Dix-huit postes, douze nœuds, 0,3 s, 1 100 px, sept CHU | `data/pathologies.json`, `src/niveaux.js`, `app.js`, `fiche.js`, `consommation.json` | Concordent |
| Tests de la règle « aucun montant à la main » | `tests/documentation.test.mjs` | Verts (six pages) ; `data/textes.json` hors champ |

## Entrée proposée pour `JOURNAL.md` (à reporter par la session principale)

> **Relecture des textes (11 décembre 2026).** Corrections de typographie dans le Guide, À propos, Retours, `data/textes.json` et `data/nomenclature.json` (espaces insécables, apostrophes, guillemets, « Assurance Maladie », majuscule de la note du périmètre Pathologies). Rapport : `docs/controles/2026-12-11-relecture.md`.
> **À valider par l'auteur :** contradictions de fond entre le Lisez-moi, le Guide, la démo et la vue Pathologies (L1 à L3, P1, P2) ; ajout d'un point « Vue Pathologies et bandeau » dans Limites (Li1) ; nom du financeur « Sécurité sociale » (T7) ; nombres écrits à la main dans les limites et les fiches (Li4, Li5, T6) ; conditions de réutilisation (AP2, AP3).

## Suite : corrections validées (branche `claude/corrections-textes`)

Décisions de l'auteur du 11 décembre 2026 : recommandations (a) des cinq questions.

| Décision | Appliqué | Reste |
|---|---|---|
| 1. Quatre périmètres | Lisez-moi (titre « Quatre périmètres, quatre totaux », définition de la vue Pathologies, colonnes sur demande, contradiction « ni les patients » levée) ; Guide (section « Périmètre », ancre `quatre-perimetres`). Le Lisez-moi tient dans deux pages imprimées : les ajouts sont compensés par des coupes. | Démo : « Trois périmètres coexistent » et « Les trois cases » (`data/parcours.json`) : à la session des parcours. |
| 2. « Depuis la version 0.x » | Neuf mentions retirées du Guide ; état actuel décrit seul. | — |
| 3. Point Limites | « Vue Pathologies et bandeau » ajouté (`data/textes.json`, `limites.points`, texte de l'annexe A). | — |
| 4. Montants à la main | Les montants et pourcentages écrits à la main dans `data/textes.json` sont reformulés sans chiffre (fiches, limites) ; valeurs des grossistes renvoyées à la méthode du bloc. Test `tests/documentation.test.mjs` étendu à tout `data/textes.json` (« 100 % » toléré). | Pas de gabarit `{…}` : les valeurs citées (séries révisées de l'ONDAM, écarts de l'AP-HP) n'existent que dans des notes en texte libre ; les ajouter comme champs structurés relève de `data/agregats.json` et `data/organismes.json`. |
| 5. « Sécurité sociale » | Sigle AMO retiré des fiches laboratoires et dispositifs médicaux ; `organismes.js` : « Sécurité sociale (hors État et collectivités) », libellé du financeur. | Puces du filtre « AMO + État » et « AMC » (`app.js`, `FILTRES_FINANCEUR`) et champ `court` de `data/consommation.json` : hors périmètre de cette branche. |
| Inexactitudes | Audioprothèses (T1), reste à charge (T2 : « moins d'un douzième de la CSBM »), date de lecture des conditions de réutilisation (« en décembre 2026 ») ; « ≈ 60-68 % » des charges des hôpitaux retiré (non sourcé). | Statut du total de l'exercice coordonné : « estimé à partir des totaux de la DREES » dans `data/parcours.json` (question `exercice-coordonne`), à corriger par la session des parcours. Nomenclature : « Objectif national de dépenses d'assurance maladie » et « Soins et biens médicaux » ; aucun test n'en dépend. |
