# Licences et périmètre

© Raphaël Veil, 2026. Décision de l’auteur du 11 décembre 2026 ; détail lisible sur la page « À propos » du site.

| Partie du dépôt | Licence | Texte |
|---|---|---|
| Code : `src/`, `outils/`, `tests/` (hors `tests/outils/`), `index.html`, pages HTML, feuilles de style | EUPL 1.2 | `LICENSE` |
| Textes des pages, schémas, diagrammes et images exportées par le site | CC BY-SA 4.0 | `LICENSES/CC-BY-SA-4.0.txt` |
| Base de données du site : `data/` et exports CSV, classeur et JSON | ODbL 1.0 | `LICENSES/ODbL-1.0.txt` |

## Ce que ces licences ne couvrent pas

- **`sources/`** : documents, extraits et fichiers des organismes, conservés pour la traçabilité. Chacun reste soumis aux conditions de son organisme, recopiées dans le fichier `LISEZMOI.md` de son dossier.
- **`vendor/`** et **`tests/outils/`** : composants tiers, chacun sous sa propre licence (dossier du composant).
- **Les chiffres publiés par les organismes sources**, repris dans `data/`. L’ODbL porte sur la base de données du site (sélection, structure, calculs, estimations), non sur ces contenus. La plupart des sources autorisent la réutilisation libre avec citation de la source et de la date (Licence Ouverte d’Etalab, ODbL, régime des informations publiques du code des relations entre le public et l’administration, art. L321-1 et suivants). Quelques-unes affichent des conditions plus restrictives :
  - ATIH (usage non commercial, sans modification) ;
  - comptes financiers de CHU dont les mentions légales réservent les droits de reproduction ou n’autorisent que la réutilisation non commerciale (Bordeaux, Montpellier) ; les CHU de Nancy, Rouen et Tours, consultés sans qu’aucun de leurs chiffres soit repris, ne figurent pas au registre des sources (`sources/chu/LISEZMOI.md`) ;
  - rapports SFCR de Malakoff Humanis (reproduction interdite sans autorisation) ;
  - statistiques de la MSA (statistiques.msa.fr : reproduction ou distribution non autorisée interdite) ;
  - portail de la Sécurité sociale, qui publie les rapports de la Commission des comptes (reproduction « sur demande préalable adressée au webmestre du site », source citée, intégrité respectée, pas de fins commerciales ou publicitaires ; mentions du 2 juin 2024, lues le 30 décembre 2026) ;
  - document de méthode de la cartographie des pathologies (aucune mention).

  Pour les organismes publics, la portée de ces restrictions face au régime des informations publiques reste à apprécier ; par prudence, les chiffres qui en proviennent ne sont pas couverts par les licences du site, et leur réutilisation, notamment commerciale, relève des conditions de leur source.

## Mentions d’attribution exigées par les sources

- Données issues de data.ameli.fr (Assurance Maladie : cartographie des pathologies et des dépenses, honoraires et effectifs des professionnels libéraux, effectifs des médecins par secteur conventionnel), sous licence ODbL : « Contient des informations de data.ameli.fr (Assurance Maladie), disponibles sous licence ODbL. »
- Données sous Licence Ouverte (DREES, Insee, douanes, etc.) : source et date de dernière mise à jour, données dans le registre `data/sources.json` et la page « Sources et méthodes ».
- Comparaison internationale de la dépense courante de santé (fenêtre « i » de la DCSi, version 0.47.0) : valeurs de la DREES (fiche des comparaisons internationales du panorama « Les dépenses de santé »), qui reprend pour les autres pays les données de l’OCDE, d’Eurostat et de l’OMS (système international des comptes de la santé), réutilisables sous CC BY 4.0 avec mention de la source ; la fenêtre cite la DREES et ces trois organismes.
