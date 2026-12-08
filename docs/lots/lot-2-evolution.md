# Lot 2 — Évolution des montants

Objectif : passer d'un face-à-face de deux années à une lecture de l'évolution, sans laisser croire à une évolution là où elle est mécanique.

Existant : comparaison de deux années (`src/comparaison.js`, écarts par nœud et par flux, bannière de limites).

Contraintes : en aval (intermédiaires, destinations), le profil d'emploi de 2023 est appliqué à toutes les années ; toute évolution y est mécanique et ne doit pas être présentée comme observée (voir la version 0.36.0, « Évolution » retirée des fiches de l'aval). La série compte 5 années, dont la crise de 2021-2022 ; la dernière est provisoire ; l'édition des comptes de la santé révise les années antérieures.

À faire :
1. **Sparklines** dans les fiches (et au survol, si lisible) des financeurs, modes et offreurs seulement : série complète, année provisoire distinguée, statut visible.
2. **Taux de croissance annuel moyen** sur la période choisie (début et fin réglables, par défaut 2023 à la dernière année pour sortir de la crise), avec la mention des limites.
3. **Différentiel visuel** dans le Sankey en mode comparaison : flux en hausse et en baisse colorés (palette accessible, contraste vérifié, légende), aval exclu ou grisé avec la mention.
4. **Décomposition prix et volume** là où la DREES la publie (jeu « Partage volume/prix », édition 2026 ; médicament au minimum) : dans la fiche du poste concerné, sourcée ; rien d'estimé là où elle n'est pas publiée.

Tests : évolution non affichée en aval, taux de croissance annuel moyen recalculé, couleurs accessibles (axe-core), décomposition égale à la source.
