#!/usr/bin/env python3
"""Extraits « France entière » des jeux data.ameli.fr utiles au modèle SankHealth.

Usage : python3 -I extraire.py REPERTOIRE_CSV REPERTOIRE_EXTRAITS

REPERTOIRE_CSV contient les exports complets (<id>.csv, séparateur « ; », UTF-8 avec marque d'ordre
des octets) obtenus par telecharger.sh. Les valeurs sont reprises sans modification ; seules des lignes
et des colonnes sont retenues. Les champs de présentation (« vision_* », versions « _integer »)
sont écartés. France entière : région 99 et département 999 (jeux territoriaux), ou ligne nationale
propre au jeu. Années 2021 à 2025 (2020 à 2025 pour les effectifs, afin de rapprocher des effectifs
au 1er janvier) ; 2021 à 2024 pour les dépenses par pathologie (dernière année publiée : 2024).
"""
import csv, os, sys

SRC, DST = sys.argv[1], sys.argv[2]
os.makedirs(DST, exist_ok=True)


def lire(nom):
    with open(os.path.join(SRC, nom + ".csv"), encoding="utf-8-sig", newline="") as f:
        yield from csv.DictReader(f, delimiter=";")


def ecrire(nom, colonnes, lignes):
    n = 0
    with open(os.path.join(DST, nom), "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, delimiter=";", lineterminator="\n")
        w.writerow(colonnes)
        for r in lignes:
            w.writerow([r[c] for c in colonnes])
            n += 1
    print(nom, n, "lignes")


def an(r):
    return int(r["annee"][:4])


def france(r):
    return r.get("region") == "99" and r.get("departement") == "999"


def entre(r, a, b):
    return a <= an(r) <= b


# 1. Honoraires détaillés, toutes professions
ecrire("honoraires-detailles-france-2021-2025.csv",
       ["annee", "profession_sante", "type_honoraires_niveau_1", "type_honoraires_niveau_2",
        "type_honoraires_niveau_3", "montant_honoraires", "montant_honoraires_moyens"],
       sorted((r for r in lire("honoraires-detailles") if france(r) and entre(r, 2021, 2025)),
              key=lambda r: (r["profession_sante"], an(r), r["type_honoraires_niveau_1"],
                             r["type_honoraires_niveau_2"], r["type_honoraires_niveau_3"])))

# 2. Honoraires par profession (jeu déjà repris pour les médecins : ici toutes professions)
ecrire("honoraires-france-2021-2025-toutes-professions.csv",
       ["annee", "profession_sante", "region", "departement", "hono_sans_depassement_totaux", "depassements_totaux",
        "taux_depassement_s2", "taux_depassement_s2_non_optam", "taux_depassement_s2_optam"],
       sorted((r for r in lire("honoraires") if france(r) and entre(r, 2021, 2025)),
              key=lambda r: (r["profession_sante"], an(r))))

# 3. Effectifs libéraux par type d'exercice et par secteur conventionnel (2020 à 2025)
ecrire("effectifs-exercices-liberaux-france-2020-2025.csv",
       ["annee", "profession_sante", "type_exercice_liberal", "libelle_type_exercice_liberal", "effectif"],
       sorted((r for r in lire("demographie-exercices-liberaux") if france(r) and entre(r, 2020, 2025)),
              key=lambda r: (r["profession_sante"], an(r), r["type_exercice_liberal"])))
ecrire("effectifs-secteurs-conventionnels-france-2020-2025.csv",
       ["annee", "profession_sante", "secteur_conventionnel", "libelle_secteur_conventionnel", "effectif"],
       sorted((r for r in lire("demographie-secteurs-conventionnels") if france(r) and entre(r, 2020, 2025)),
              key=lambda r: (r["profession_sante"], an(r), r["secteur_conventionnel"])))

# 4. Patientèle et prescriptions
ecrire("patientele-france-2021-2025.csv",
       ["annee", "profession_sante", "nombre_patients_uniques", "nombre_patients_medecin_traitant"],
       sorted((r for r in lire("patientele") if france(r) and entre(r, 2021, 2025)),
              key=lambda r: (r["profession_sante"], an(r))))
ecrire("prescriptions-france-2021-2025.csv",
       ["annee", "profession_sante", "poste_prescription", "libelle_poste_prescription",
        "montant_total_prescription", "montant_moyen_prescription"],
       sorted((r for r in lire("prescriptions") if france(r) and entre(r, 2021, 2025)),
              key=lambda r: (r["profession_sante"], an(r), r["poste_prescription"])))

# 5. Accès aux soins : assistants médicaux, OPTAM, couverture SAS (France entière)
ecrire("assistants-medicaux-france-2019-2025.csv",
       ["annee", "profession_sante_nbr_contrats", "profession_sante_taux", "nombre_contrat_assmed", "taux_adhesions"],
       sorted((r for r in lire("contrats-aide-assistantsmed-annuelle") if france(r)), key=an))
ecrire("optam-france-2021-2025.csv",
       ["annee", "profession_sante", "effectif_medecin_optam", "taux_evolution_annuel", "taux_adhesion"],
       sorted((r for r in lire("medecins-optam-annuelle") if france(r) and entre(r, 2021, 2025)),
              key=lambda r: (r["profession_sante"], an(r))))
ecrire("couverture-sas-france-2021-2025.csv",
       ["annee", "taux_population_couverte"],
       sorted((r for r in lire("couverture-sas") if france(r) and entre(r, 2021, 2025)), key=an))

# 6. Dépenses remboursées par pathologie et par poste : niveau « Total consommants tous régimes »
#    et groupes de pathologies de premier niveau (niveau_prioritaire contenant 1), 2021 à 2024
ecrire("depenses-pathologies-2021-2024.csv",
       ["annee", "patho_niv1", "patho_niv2", "patho_niv3", "top", "dep_niv_1", "dep_niv_2", "montant",
        "ntop", "n_recourant_au_poste", "montant_moy", "type_somme"],
       sorted((r for r in lire("depenses") if entre(r, 2021, 2024)
               and "1" in r["niveau_prioritaire"].split(",")),
              key=lambda r: (an(r), r["patho_niv1"], r["dep_niv_1"], r["dep_niv_2"])))

# Tous les niveaux de la cartographie (80 codes), 2021 à 2024 : source de data/pathologies.json
# (outils/importer-pathologies.mjs, lot 5). « montant_moy » (montant / ntop, arrondi) est écarté.
ecrire("depenses-pathologies-tous-niveaux-2021-2024.csv",
       ["annee", "patho_niv1", "patho_niv2", "patho_niv3", "top", "niveau_prioritaire", "tri",
        "dep_niv_1", "dep_niv_2", "type_somme", "montant", "ntop", "n_recourant_au_poste"],
       sorted((r for r in lire("depenses") if entre(r, 2021, 2024)),
              key=lambda r: (an(r), r["top"], r["dep_niv_1"], r["dep_niv_2"])))

# Risques professionnels : aucune licence déclarée au catalogue pour ces jeux ; aucun extrait n'est conservé dans le dépôt.
