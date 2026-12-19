# IGN Admin Express COG simplifiée : fond de carte des départements et des régions

Essai pour l'étude du périmètre « Professions » (`docs/recherche/professions.md`, 19 décembre 2026) : mesure du poids d'un fond de carte embarqué. Les fichiers ne sont pas lus par le site.

- jeu source : « Admin Express COG simplifiée (métropole + DROM + Saint-Martin/Saint-Barthelémy) 2020–2026 », data.gouv.fr (identifiant `66fa71e97cb6aae7e2ea088b`), producteur Direction régionale de l'alimentation, de l'agriculture et de la forêt d'Auvergne-Rhône-Alpes, à partir d'IGN ADMIN EXPRESS COG 2026, simplifié avec mapshaper ; licence Ouverte v2.0 (Etalab) ;
- fichier : `adminexpress-cog-simpl-000-2026.gpkg`, https://static.data.gouv.fr/resources/admin-express-cog-simplifiee-metropole-drom-saint-martin-saint-barthelemy/20260402-074444/adminexpress-cog-simpl-000-2026.gpkg, téléchargé le 19 décembre 2026, 58 298 368 octets, SHA-256 `00081d6d850741ceef5e80870c02846a2225d0f133d792100426dffca40043ae` ; couches `departement` (101 départements et deux collectivités d'outre-mer, code `insee_dep`) et `region` (`insee_reg`), en WGS84 ;
- traitement (`carte_svg.py`) : projection plane simple en kilomètres (métropole centrée sur 46,5° N ; DROM en encarts empilés à gauche, Guyane au quart), simplification de Douglas-Peucker à la tolérance indiquée, sommets arrondis au kilomètre, un chemin SVG par entité ;
- fichiers conservés (tolérance 2 km) : `departements-tolerance-2km.json` (103 entités, 49 010 octets, 18 935 octets compressés en gzip ; SHA-256 `53ca4605ceb13ec0b81090366fe862be45871bf034362a2e270052450447baeb`) et `regions-tolerance-2km.json` (19 entités, 19 340 octets, 7 724 en gzip ; SHA-256 `f4ef44839c9d90c67fefe8922fc6a4b873843366b059784ee9e5de2e01796be4`) ; script `carte_svg.py` (SHA-256 `6ef46c5cc25781ace23485cedad4d0746d46d6786ac9aff3cb62c29971dcce72`) ;
- autres tolérances mesurées (départements) : 1 km, 94 271 octets (34 484 en gzip) ; 3 km, 33 363 (13 178) ; 5 km, 20 542 (8 357) ;
- limites de l'essai : encarts des DROM à placer et à mettre à l'échelle, zoom de Paris et de la petite couronne à ajouter ; Saint-Martin et Saint-Barthélemy à écarter.

Le téléchargement officiel de l'IGN (`data.geopf.fr`, `geoservices.ign.fr`) et les contours d'Etalab (`etalab-datasets.geo.data.gouv.fr`) sont refusés par le réseau de la session ; la copie de data.gouv.fr suffit.
