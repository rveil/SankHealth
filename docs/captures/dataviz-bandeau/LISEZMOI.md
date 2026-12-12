# Fenêtres « i » du bandeau : captures avant et après la reprise graphique

Captures des six fenêtres « i » (CSBM, ONDAM, DCSi, pathologies, reste à charge, importations), à 1440 et 390 px, habillage sobre :

- `avant-<tuile>-<largeur>.jpg` : version 0.48.0 (branche `main`) ;
- `apres-<tuile>-<largeur>.jpg` : branche `claude/dataviz-bandeau`.

Le schéma d'emboîtement figure dans les fenêtres de la CSBM, de l'ONDAM et de la DCSi. Refaire : `node outils/captures-bandeau.mjs docs/captures/dataviz-bandeau apres` (ajouter le dossier d'une copie de `main` en troisième argument, avec le préfixe `avant`, pour les captures « avant » ; `editorial` en quatrième argument pour l'autre habillage).
