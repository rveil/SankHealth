#!/usr/bin/env python3
"""Rapprochements entre les extraits data.ameli.fr et le modèle SankHealth (lecture seule de data/).

Usage : python3 -I rapprocher.py RACINE_DEPOT [REPERTOIRE_EXTRAITS] > rapprochements.md
        (REPERTOIRE_EXTRAITS vaut RACINE_DEPOT/sources/data-ameli/extraits par défaut)

Écrit sur la sortie standard des tables Markdown (montants en millions d'euros sauf mention) ;
écrit aussi, dans RACINE_DEPOT/sources/data-ameli/rapprochements.tsv, les mêmes lignes en format tabulé
(sauf si la variable d'environnement SANS_TSV est définie).
"""
import csv, json, os, sys
from collections import defaultdict

RACINE = sys.argv[1]
EXT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(RACINE, "sources", "data-ameli", "extraits")
ANNEES = ["2021", "2022", "2023", "2024", "2025"]


def charger(nom):
    with open(os.path.join(EXT, nom), encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f, delimiter=";"))


conso = json.load(open(os.path.join(RACINE, "data", "consommation.json"), encoding="utf-8"))
persp = json.load(open(os.path.join(RACINE, "data", "perspective.json"), encoding="utf-8"))
agr = json.load(open(os.path.join(RACINE, "data", "agregats.json"), encoding="utf-8"))

# ---------- modèle ----------
OFF = {o["id"]: o for o in conso["offreurs"]}
MODES = {g["offreur"]: {m["id"]: m for m in g["modes"]} for g in conso["modes_remuneration"]["groupes"]}


def off_fin(oid, y, financeurs=("amo", "etat", "amc", "menages")):
    f = OFF[oid]["financement"]["par_annee"].get(y)
    return None if f is None else sum(f.get(k, 0) for k in financeurs)


def mode_amo(oid, mid, y):
    f = MODES[oid][mid]["financement"]["par_annee"].get(y)
    return None if f is None else f["amo"]


def mode_tot(oid, mid, y):
    f = MODES[oid][mid]["financement"]["par_annee"].get(y)
    return None if f is None else sum(f.values())


def somme(*vals):
    return None if any(v is None for v in vals) else sum(vals)


# ---------- data.ameli ----------
HD = defaultdict(dict)  # (profession, n1, n2, n3) -> année -> euros
for r in charger("honoraires-detailles-france-2021-2025.csv"):
    v = r["montant_honoraires"]
    try:
        HD[(r["profession_sante"], r["type_honoraires_niveau_1"], r["type_honoraires_niveau_2"],
            r["type_honoraires_niveau_3"])][r["annee"][:4]] = float(v)
    except ValueError:
        pass


def hd(prof, n1, n2="", n3=""):
    return {y: HD[(prof, n1, n2, n3)].get(y) for y in ANNEES} if (prof, n1, n2, n3) in HD else {y: None for y in ANNEES}


HON = defaultdict(dict)
for r in charger("honoraires-france-2021-2025-toutes-professions.csv"):
    HON[r["profession_sante"]][r["annee"][:4]] = (float(r["hono_sans_depassement_totaux"] or 0), float(r["depassements_totaux"] or 0))

MG, MS, MEG = ("Ensemble des médecins généralistes", "Ensemble des médecins spécialistes (hors généralistes)", None)
IDE, MK, SF, DENT, AUX = "Infirmiers", "Masseurs-kinésithérapeutes", "Sages-femmes", "Ensemble des chirurgiens-dentistes", "Ensemble des auxiliaires médicaux"

LIGNES = []  # (table, ligne, année, modèle, ameli, unité, statut)


def m(x):
    return None if x is None else x / 1e6


def table(titre, nom, lignes, unite="M€", dec=0, legende=None):
    """lignes : liste de (libellé, {année: modèle}, {année: ameli}) ; sort un tableau Markdown."""
    print(f"\n**{titre}**\n")
    print("| Ligne | Série | " + " | ".join(ANNEES) + " |")
    print("|---|---|" + "---:|" * len(ANNEES))
    f = lambda v: "—" if v is None else f"{v:,.{dec}f}".replace(",", " ").replace(".", ",")
    for lib, mod, ame in lignes:
        for serie, d in (("Modèle", mod), ("data.ameli", ame)):
            if d is None:
                continue
            print(f"| {lib} | {serie} | " + " | ".join(f(d.get(y)) for y in ANNEES) + " |")
        if mod is not None and ame is not None:
            ec = {y: (None if mod.get(y) is None or ame.get(y) is None else mod[y] - ame[y]) for y in ANNEES}
            rp = {y: (None if ec[y] is None or not ame.get(y) else 100 * ec[y] / ame[y]) for y in ANNEES}
            print(f"| {lib} | Écart (modèle − data.ameli) | " + " | ".join(f(ec[y]) for y in ANNEES) + " |")
            print(f"| {lib} | Écart en % de data.ameli | " + " | ".join(("—" if rp[y] is None else f"{rp[y]:+.1f}".replace(".", ",")) for y in ANNEES) + " |")
        for y in ANNEES:
            LIGNES.append((nom, lib, y, "" if mod is None or mod.get(y) is None else round(mod[y], 3),
                           "" if ame is None or ame.get(y) is None else round(ame[y], 3), unite))
    if legende:
        print(f"\n{legende}")


def serie(fn):
    return {y: fn(y) for y in ANNEES}


def en_meur(d):
    return {y: (None if d[y] is None else d[y] / 1e6) for y in ANNEES}


def mod_meur(fn):
    return {y: (None if fn(y) is None else fn(y) * 1000) for y in ANNEES}


# ===== T1 : médecins généralistes, rémunérations forfaitaires =====
fmt = hd(MG, "Rémunérations forfaitaires", "Forfait médecin traitant")
rosp = hd(MG, "Rémunérations forfaitaires", "ROSP")
fs = hd(MG, "Rémunérations forfaitaires", "Forfait structure")
af = hd(MG, "Rémunérations forfaitaires", "Autres forfaits")
rf = hd(MG, "Rémunérations forfaitaires")
autres_mod = lambda y: somme(*[mode_amo("mg", k, y) for k in ("assistants", "structures", "experimentations", "protocoles", "sas", "autres_contrats")])
table("Tableau 1 — Médecins généralistes : rémunérations forfaitaires (M€ ; modèle : financement par la Sécurité sociale)", "T01_mg_forfaits", [
    ("Forfait médecin traitant", mod_meur(lambda y: mode_amo("mg", "fmt", y)), en_meur(fmt)),
    ("ROSP et forfait structure", mod_meur(lambda y: mode_amo("mg", "rosp", y)),
     {y: (None if rosp[y] is None else (rosp[y] + (fs[y] or 0)) / 1e6) for y in ANNEES}),
    ("Autres forfaits, permanence des soins comprise (assistants, MSP-CPTS, art. 51, protocoles, SAS, autres contrats, permanence des soins)",
     mod_meur(lambda y: somme(autres_mod(y), mode_amo("mg", "pds", y))), en_meur(af)),
    ("Total, permanence des soins comprise", mod_meur(lambda y: somme(*[mode_amo("mg", k, y) for k in ("fmt", "rosp", "pds", "assistants", "structures", "experimentations", "protocoles", "sas", "autres_contrats")])),
     {y: (None if rf[y] is None else rf[y] / 1e6) for y in ANNEES}),
    ("Dont modes du modèle sans équivalent chez les libéraux : MSP-CPTS, article 51, protocoles de coopération (modèle seul)",
     mod_meur(lambda y: somme(*[mode_amo("mg", k, y) for k in ("structures", "experimentations", "protocoles")])), None),
])

# ===== T2 : spécialistes =====
fmt_s = hd(MS, "Rémunérations forfaitaires", "Forfait médecin traitant")
rosp_s = hd(MS, "Rémunérations forfaitaires", "ROSP")
fs_s = hd(MS, "Rémunérations forfaitaires", "Forfait structure")
af_s = hd(MS, "Rémunérations forfaitaires", "Autres forfaits")
rf_s = hd(MS, "Rémunérations forfaitaires")
ms_keys_hors_fmt_rosp = ("structures", "assistants", "protocoles", "rcp", "autres_contrats", "contrats_imagerie")
table("Tableau 2 — Médecins spécialistes : rémunérations forfaitaires (M€ ; modèle : financement par la Sécurité sociale)", "T02_ms_forfaits", [
    ("Forfait médecin traitant", mod_meur(lambda y: mode_amo("ms", "fmt", y)), en_meur(fmt_s)),
    ("ROSP et forfait structure", mod_meur(lambda y: mode_amo("ms", "rosp", y)),
     {y: (None if rosp_s[y] is None else (rosp_s[y] + (fs_s[y] or 0)) / 1e6) for y in ANNEES}),
    ("Autres forfaits (assistants, MSP-CPTS, protocoles, RC, imagerie, autres contrats)",
     mod_meur(lambda y: somme(*[mode_amo("ms", k, y) for k in ms_keys_hors_fmt_rosp])), en_meur(af_s)),
    ("Total", mod_meur(lambda y: somme(*[mode_amo("ms", k, y) for k in ("fmt", "rosp") + ms_keys_hors_fmt_rosp])),
     en_meur(rf_s)),
])

# ===== T3 : IDE, MK, sages-femmes, dentistes : contrats / rémunérations forfaitaires =====
table("Tableau 3 — Auxiliaires médicaux, sages-femmes, dentistes : contrats du modèle et rémunérations forfaitaires de data.ameli (M€)", "T03_contrats", [
    ("Infirmiers", mod_meur(lambda y: mode_amo("ide", "contrats", y)), en_meur(hd(IDE, "Rémunérations forfaitaires"))),
    ("Masseurs-kinésithérapeutes", mod_meur(lambda y: mode_amo("mk", "contrats", y)), en_meur(hd(MK, "Rémunérations forfaitaires"))),
    ("Sages-femmes", mod_meur(lambda y: mode_amo("sage_femmes", "contrats", y)), en_meur(hd(SF, "Rémunérations forfaitaires"))),
    ("Chirurgiens-dentistes", mod_meur(lambda y: mode_amo("dentistes", "contrats", y)), en_meur(hd(DENT, "Rémunérations forfaitaires"))),
])


# ===== T4 : honoraires totaux par offreur (tous financeurs) =====
def hon_tot(prof):
    return {y: (None if y not in HON[prof] else (HON[prof][y][0] + HON[prof][y][1]) / 1e6) for y in ANNEES}


def hon_dep(prof):
    return {y: (None if y not in HON[prof] else HON[prof][y][1] / 1e6) for y in ANNEES}


def moins(a, *bs):
    return {y: (None if a[y] is None or any(b[y] is None for b in bs) else a[y] - sum(b[y] for b in bs)) for y in ANNEES}


autres_ps = moins(hon_tot(AUX), hon_tot(IDE), hon_tot(MK))
table("Tableau 7 — Honoraires des libéraux (data.ameli, sans dépassement + dépassements) et offreurs du modèle, tous financeurs (M€)", "T07_honoraires", [
    ("Médecins généralistes", mod_meur(lambda y: off_fin("mg", y)), hon_tot(MG)),
    ("Médecins spécialistes (dont imagerie)", mod_meur(lambda y: off_fin("ms", y)), hon_tot(MS)),
    ("Infirmiers", mod_meur(lambda y: off_fin("ide", y)), hon_tot(IDE)),
    ("Masseurs-kinésithérapeutes", mod_meur(lambda y: off_fin("mk", y)), hon_tot(MK)),
    ("Sages-femmes", mod_meur(lambda y: off_fin("sage_femmes", y)), hon_tot(SF)),
    ("Chirurgiens-dentistes", mod_meur(lambda y: off_fin("dentistes", y)), hon_tot(DENT)),
    ("Autres auxiliaires (orthophonistes, orthoptistes, pédicures-podologues)", mod_meur(lambda y: off_fin("autres_ps", y)), autres_ps),
])

# ===== T4 quater : modèle ramené au champ des libéraux (hors centres de santé et hors prise en charge des cotisations) =====
# Soins en centre de santé par profession, M€ (docs/recherche/exercice-coordonne.md, § 1.2, tableau « Par profession » ; 2021-2024 estimés pour dentistes,
# infirmiers, sages-femmes, kinésithérapeutes ; officiels pour généralistes et spécialistes ; 2025 calculé).
CENTRES = {"mg": [314, 396, 487, 574, 626], "ms": [310, 377, 428, 470, 510], "dentistes": [2027, 2194, 2390, 2549, 2651],
           "ide": [158, 171, 186, 199, 137], "sage_femmes": [21, 23, 25, 27, 27], "mk": [7, 7, 8, 8, 10], "autres_ps": [67, 90, 98, 98, 99]}


def ajuste(oid):
    out = {}
    for k, y in enumerate(ANNEES):
        t = off_fin(oid, y)
        c = MODES.get(oid, {}).get("cotisations")
        cot = 0 if c is None else sum(c["financement"]["par_annee"][y].values())
        out[y] = None if t is None else t * 1000 - CENTRES[oid][k] - cot * 1000
    return out


table("Tableau 8 — Honoraires des libéraux : modèle ramené au champ des libéraux (total de l'offreur moins soins en centre de santé moins prise en charge des cotisations) et data.ameli (M€)", "T08_champ_liberaux", [
    ("Médecins généralistes", ajuste("mg"), hon_tot(MG)),
    ("Médecins spécialistes (dont imagerie)", ajuste("ms"), hon_tot(MS)),
    ("Infirmiers", ajuste("ide"), hon_tot(IDE)),
    ("Masseurs-kinésithérapeutes", ajuste("mk"), hon_tot(MK)),
    ("Sages-femmes", ajuste("sage_femmes"), hon_tot(SF)),
    ("Chirurgiens-dentistes", ajuste("dentistes"), hon_tot(DENT)),
    ("Autres auxiliaires (orthophonistes, orthoptistes, pédicures-podologues)", ajuste("autres_ps"), autres_ps),
])

# ===== T4 bis : IDE par composante =====
table("Tableau 9 — Infirmiers : composantes (M€)", "T09_ide", [
    ("Actes (data.ameli) / soins infirmiers (modèle, tous financeurs)", mod_meur(lambda y: mode_tot("ide", "soins", y)), en_meur(hd(IDE, "Actes"))),
    ("Indemnités de déplacement / frais de déplacement", mod_meur(lambda y: mode_tot("ide", "deplacements", y)), en_meur(hd(IDE, "Indemnités de déplacement"))),
])

# ===== T5 : assistants médicaux =====
AM = {r["annee"]: r for r in charger("assistants-medicaux-france-2019-2025.csv")}
contrats = {y: float(AM[y]["nombre_contrat_assmed"]) for y in ANNEES}
am_mod = lambda y: somme(mode_amo("mg", "assistants", y), mode_amo("ms", "assistants", y))
print("\n**Tableau 5 — Aide à l'embauche d'assistants médicaux : montant du modèle et contrats (data.ameli, France entière)**\n")
print("| Ligne | " + " | ".join(ANNEES) + " |\n|---|" + "---:|" * len(ANNEES))
fm = lambda v, d=0: "—" if v is None else f"{v:,.{d}f}".replace(",", " ").replace(".", ",")
print("| Modèle, généralistes (M€) | " + " | ".join(fm(mode_amo("mg", "assistants", y) * 1000) for y in ANNEES) + " |")
print("| Modèle, spécialistes (M€) | " + " | ".join(fm(mode_amo("ms", "assistants", y) * 1000) for y in ANNEES) + " |")
print("| Modèle, total (M€) | " + " | ".join(fm(am_mod(y) * 1000) for y in ANNEES) + " |")
print("| Contrats d'aide à l'emploi (nombre, data.ameli) | " + " | ".join(fm(contrats[y]) for y in ANNEES) + " |")
print("| Taux d'adhésion des généralistes (%, data.ameli) | " + " | ".join(fm(float(AM[y]["taux_adhesions"]) * 100, 1) for y in ANNEES) + " |")
print("| Montant du modèle par contrat de fin d'année (k€) | " + " | ".join(fm(am_mod(y) * 1e9 / contrats[y] / 1000, 1) for y in ANNEES) + " |")
for y in ANNEES:
    LIGNES.append(("T05_assistants", "montant par contrat (k€)", y, round(am_mod(y) * 1e9 / contrats[y] / 1000, 3), "", "k€"))
    LIGNES.append(("T05_assistants", "contrats", y, "", contrats[y], "nombre"))

# ===== T6 : effectifs =====
EX = defaultdict(lambda: defaultdict(float))
for r in charger("effectifs-exercices-liberaux-france-2020-2025.csv"):
    EX[(r["profession_sante"], r["libelle_type_exercice_liberal"])][r["annee"][:4]] = float(r["effectif"])
EFF = persp["effectifs"]["par_annee"]
print("\n**Tableau 13 — Effectifs : DREES (RPPS, au 1er janvier de l'année N ; modèle) et Cnam (libéraux ayant perçu au moins 1 € d'honoraires, au 31 décembre de l'année N − 1 puis N)**\n")
print("| Profession | Série | " + " | ".join(ANNEES) + " |\n|---|---|" + "---:|" * len(ANNEES))
for lib, cle, prof in (("Généralistes", "generalistes", MG), ("Spécialistes", "specialistes", MS), ("Masseurs-kinésithérapeutes", "kines", MK),
                       ("Sages-femmes", "sages_femmes", SF), ("Chirurgiens-dentistes", "dentistes", DENT)):
    ex = lambda y: EX[(prof, "libéral exclusif")].get(y, 0)
    mx = lambda y: EX[(prof, "libéral mixte")].get(y, 0)
    rows = [
        ("DREES, libéral exclusif (modèle)", {y: EFF[y][cle + "_liberal"] for y in ANNEES}),
        ("DREES, libéral exclusif + mixte (modèle)", {y: EFF[y][cle + "_liberal"] + EFF[y][cle + "_mixte"] for y in ANNEES}),
        ("Cnam au 31 décembre N − 1, exclusif", {y: ex(str(int(y) - 1)) for y in ANNEES}),
        ("Cnam au 31 décembre N − 1, exclusif + mixte", {y: ex(str(int(y) - 1)) + mx(str(int(y) - 1)) for y in ANNEES}),
        ("Cnam au 31 décembre N, exclusif + mixte", {y: ex(y) + mx(y) for y in ANNEES}),
    ]
    for s, d in rows:
        print(f"| {lib} | {s} | " + " | ".join(fm(d[y]) for y in ANNEES) + " |")
        for y in ANNEES:
            LIGNES.append(("T13_effectifs", f"{lib} — {s}", y, "", d[y], "personnes"))
lib_i = "Infirmiers (Cnam seul : aucun effectif infirmier dans le modèle)"
print(f"| {lib_i} | Cnam au 31 décembre N, exclusif + mixte | " + " | ".join(fm(EX[(IDE, 'libéral exclusif')].get(y, 0) + EX[(IDE, 'libéral mixte')].get(y, 0)) for y in ANNEES) + " |")

# ===== T7 : dépenses remboursées par poste (cartographie) =====
DEP = defaultdict(dict)
for r in charger("depenses-pathologies-2021-2024.csv"):
    if r["patho_niv1"] == "Total consommants tous régimes":
        DEP[r["dep_niv_2"]][r["annee"][:4]] = float(r["montant"]) / 1e6
ANN4 = ANNEES[:4]


def dep(nom):
    return {y: DEP[nom].get(y) for y in ANNEES}


def hosp_mod(y):
    if y not in OFF["ch"]["financement"]["par_annee"]:
        return None
    return sum(off_fin(o, y, ("amo",)) for o in ("chu_chr", "ch", "espic", "cliniques")) * 1000


amo = lambda oid: mod_meur(lambda y: off_fin(oid, y, ("amo",)))
table("Tableau 12 — Dépenses remboursées par poste, tous régimes (data.ameli, « dépenses par pathologie », total des consommants) et financement par la Sécurité sociale du modèle (M€)", "T12_postes", [
    ("Généralistes (modèle : honoraires, hors forfaits et cotisations)", mod_meur(lambda y: mode_amo("mg", "honoraires", y)), dep("Soins de généralistes remboursés")),
    ("Autres spécialistes (modèle : honoraires + imagerie + forfaits techniques)",
     mod_meur(lambda y: somme(*[mode_amo("ms", k, y) for k in ("honoraires", "honoraires_imagerie", "forfaits_techniques")])), dep("Soins autres spécialistes remboursés")),
    ("Infirmiers (modèle : tout le financement de l'offreur)", amo("ide"), dep("Soins infirmiers remboursés")),
    ("Kinésithérapie", amo("mk"), dep("Soins de kinésithérapie remboursés")),
    ("Sages-femmes", amo("sage_femmes"), dep("Soins de sages-femmes remboursés")),
    ("Soins dentaires", amo("dentistes"), dep("Soins dentaires remboursés")),
    ("Autres paramédicaux", amo("autres_ps"), dep("Soins d'autres paramédicaux remboursés")),
    ("Biologie", amo("labos"), dep("Biologie remboursée")),
    ("Transports", amo("transports"), dep("Transports remboursés")),
    ("Indemnités journalières maladie et AT-MP (modèle : IJ du sous-objectif soins de ville)",
     {y: agr["annees"][y]["ij"]["valeur"] * 1000 for y in ANNEES}, dep("Indemnités journalières maladie et AT/MP remboursées")),
    ("Hospitalisations tous secteurs (modèle : CHU, CH, ESPIC, cliniques)", {y: hosp_mod(y) for y in ANNEES}, dep("Total hospitalisations (tous secteurs) remboursées")),
])
print("\nMédicaments et autres produits de santé : data.ameli « Médicaments remboursés » ("
      + ", ".join(f"{y} : {fm(DEP['Médicaments remboursés'][y])}" for y in ANN4)
      + " M€) et « Autres produits de santé remboursés » ("
      + ", ".join(f"{y} : {fm(DEP['Autres produits de santé remboursés'][y])}" for y in ANN4)
      + " M€) ; modèle, pharmacies d'officine, financement par la Sécurité sociale ("
      + ", ".join(f"{y} : {fm(off_fin('pharmacies', y, ('amo',)) * 1000)}" for y in ANN4) + " M€).")

# ===== T8 : prescriptions =====
PR = defaultdict(dict)
for r in charger("prescriptions-france-2021-2025.csv"):
    if r["profession_sante"] == "Ensemble des médecins" and r["montant_total_prescription"] not in ("", "NS", "NC"):
        PR[r["libelle_poste_prescription"]][r["annee"][:4]] = float(r["montant_total_prescription"]) / 1e6

print("\n**Tableau 14 — Prescriptions des médecins libéraux (data.ameli, montants en M€) et honoraires des libéraux qui exécutent la prescription (data.ameli, M€)**\n")
print("| Poste de prescription | Série | " + " | ".join(ANNEES) + " |\n|---|---|" + "---:|" * len(ANNEES))
for pnom, lib, prof in (("soins infirmiers", "Soins infirmiers", IDE), ("kinésithérapie", "Kinésithérapie", MK), ("transports des malades", "Transports des malades", None),
                        ("biologie", "Biologie", None), ("médicaments", "Médicaments", None)):
    print(f"| {lib} | Montant prescrit | " + " | ".join(fm(PR[pnom].get(y)) for y in ANNEES) + " |")
    for y in ANNEES:
        LIGNES.append(("T14_prescriptions", f"{pnom} (prescrit)", y, "", "" if PR[pnom].get(y) is None else round(PR[pnom][y], 3), "M€"))
    if prof:
        h = hon_tot(prof)
        print(f"| {lib} | Honoraires de la profession | " + " | ".join(fm(h[y]) for y in ANNEES) + " |")
        print(f"| {lib} | Part prescrite par les médecins libéraux (%) | " + " | ".join(fm(100 * PR[pnom][y] / h[y]) for y in ANNEES) + " |")

# ===== T9 : forfait médecin traitant par patient =====
PT = {}
for r in charger("patientele-france-2021-2025.csv"):
    if r["profession_sante"] == "Médecins généralistes (hors médecins à expertise particulière - MEP)":
        PT[r["annee"][:4]] = float(r["nombre_patients_medecin_traitant"])
MGH = "Médecins généralistes (hors médecins à expertise particulière - MEP)"
eff = {y: EX[(MGH, "libéral exclusif")].get(y, 0) + EX[(MGH, "libéral mixte")].get(y, 0) for y in ANNEES}
fmt_h = hd(MGH, "Rémunérations forfaitaires", "Forfait médecin traitant")
print("\n**Tableau 6 — Forfait médecin traitant des généralistes (hors MEP) rapporté à leur patientèle « médecin traitant » (estimation)**\n")
print("| Ligne | " + " | ".join(ANNEES) + " |\n|---|" + "---:|" * len(ANNEES))
print("| Patients « médecin traitant » par généraliste (moyenne, data.ameli) | " + " | ".join(fm(PT[y]) for y in ANNEES) + " |")
print("| Généralistes libéraux hors MEP au 31 décembre (exclusif + mixte, data.ameli) | " + " | ".join(fm(eff[y]) for y in ANNEES) + " |")
print("| Patients « médecin traitant » estimés (millions, produit des deux lignes) | " + " | ".join(fm(PT[y] * eff[y] / 1e6, 1) for y in ANNEES) + " |")
print("| Forfait médecin traitant (M€, data.ameli) | " + " | ".join(fm(fmt_h[y] / 1e6, 1) for y in ANNEES) + " |")
print("| Forfait par patient « médecin traitant » (€, estimation) | " + " | ".join(fm(fmt_h[y] / (PT[y] * eff[y]), 1) for y in ANNEES) + " |")
for y in ANNEES:
    LIGNES.append(("T06_fmt_patient", "patients MT estimés (M)", y, "", round(PT[y] * eff[y] / 1e6, 3), "millions"))
    LIGNES.append(("T06_fmt_patient", "forfait par patient (€)", y, "", round(fmt_h[y] / (PT[y] * eff[y]), 3), "€"))

# ===== T4 ter : autres auxiliaires par profession (DREES, tous financeurs) =====
DR = defaultdict(dict)
with open(os.path.join(RACINE, "sources", "drees", "cns_financement-2021-2025.csv"), encoding="utf-8", newline="") as f:
    for r in csv.DictReader(f, delimiter=";"):
        if r["financeur"] == "f000":
            DR[r["poste"]][r["annee"]] = float(r["montant"]) / 1e6
dr = lambda p: {y: DR[p].get(y) for y in ANNEES}
table("Tableau 10 — Autres auxiliaires médicaux : postes des comptes de la santé (tous financeurs, extrait DREES du dépôt) et honoraires data.ameli (M€)", "T10_autres_aux", [
    ("Orthophonistes (p21230_p21433)", dr("p21230_p21433"), hon_tot("Orthophonistes")),
    ("Orthoptistes (p21240_p21434)", dr("p21240_p21434"), hon_tot("Orthoptistes")),
    ("Pédicures-podologues (p21250_p21435)", dr("p21250_p21435"), hon_tot("Pédicures-podologues")),
    ("Autres auxiliaires : psychologues, ergothérapeutes, psychomotriciens, diététiciens (p21260_p21436)", dr("p21260_p21436"), None),
])

# ===== T10 : dépassements =====
table("Tableau 11 — Dépassements d'honoraires des libéraux (data.ameli, M€) et taux rapporté aux honoraires sans dépassement (%)", "T11_depassements", [
    ("Médecins généralistes", None, hon_dep(MG)),
    ("Médecins spécialistes", None, hon_dep(MS)),
    ("Chirurgiens-dentistes", None, hon_dep(DENT)),
    ("Masseurs-kinésithérapeutes", None, hon_dep(MK)),
])
print("\nTaux de dépassement (dépassements / honoraires sans dépassement, %) : " + " ; ".join(
    f"{lib} : " + ", ".join(f"{y} {100 * HON[p][y][1] / HON[p][y][0]:.1f}".replace(".", ",") for y in ANNEES)
    for lib, p in (("généralistes", MG), ("spécialistes", MS), ("dentistes", DENT), ("kinésithérapeutes", MK))) + ".")

# ===== T11 : secteurs conventionnels, OPTAM, SAS =====
SEC = defaultdict(dict)
for r in charger("effectifs-secteurs-conventionnels-france-2020-2025.csv"):
    if r["profession_sante"] == MS:
        SEC[r["libelle_secteur_conventionnel"]][r["annee"][:4]] = float(r["effectif"]) if r["effectif"] not in ("", "NS", "NC") else None
print("\n**Tableau 15 — Médecins spécialistes libéraux par secteur conventionnel au 31 décembre (data.ameli) ; adhérents à l'Optam ; couverture du service d'accès aux soins (SAS)**\n")
print("| Ligne | " + " | ".join(ANNEES) + " |\n|---|" + "---:|" * len(ANNEES))
for k, v in SEC.items():
    if any(v.get(y) for y in ANNEES):
        print(f"| Spécialistes, {k} | " + " | ".join(fm(v.get(y)) for y in ANNEES) + " |")
OP = {r["annee"][:4]: r for r in charger("optam-france-2021-2025.csv") if r["profession_sante"] == "Ensemble des médecins"}
print("| Ensemble des médecins : adhérents Optam / Optam-ACO | " + " | ".join(fm(float(OP[y]["effectif_medecin_optam"])) for y in ANNEES) + " |")
print("| Ensemble des médecins : taux d'adhésion des médecins de secteur 2 éligibles (%) | " + " | ".join(fm(float(OP[y]["taux_adhesion"]) * 100, 1) for y in ANNEES) + " |")
TS2 = {r["annee"][:4]: r for r in charger("honoraires-france-2021-2025-toutes-professions.csv") if r["profession_sante"] == MS}
for lib, col in (("secteur 2, ensemble", "taux_depassement_s2"), ("secteur 2, adhérents à l'Optam", "taux_depassement_s2_optam"), ("secteur 2, non adhérents", "taux_depassement_s2_non_optam")):
    print(f"| Spécialistes : taux de dépassement, {lib} (%) | " + " | ".join(fm(float(TS2[y][col]) * 100, 1) if TS2[y][col] not in ("", "NC", "NS") else "—" for y in ANNEES) + " |")
SAS = {r["annee"][:4]: r for r in charger("couverture-sas-france-2021-2025.csv")}
print("| Population couverte par le SAS (%) | " + " | ".join(fm(float(SAS[y]["taux_population_couverte"]) * 100, 1) for y in ANNEES) + " |")

# ===== T13 : dépenses remboursées par groupe de pathologies =====
PA = defaultdict(dict)
for r in charger("depenses-pathologies-2021-2024.csv"):
    if r["dep_niv_2"] == "Total des dépenses remboursées":
        PA[r["patho_niv1"]][r["annee"][:4]] = (float(r["montant"] or 0) / 1e9, float(r["ntop"] or 0) / 1e6)
print("\n**Tableau 17 — Dépenses remboursées tous régimes par groupe de pathologies, traitements chroniques et épisodes de soins (data.ameli, Md€) et effectif de patients en 2024 (millions)**\n")
print("| Groupe | 2021 | 2022 | 2023 | 2024 | Patients 2024 (M) |\n|---|---:|---:|---:|---:|---:|")
for k, v in sorted(PA.items(), key=lambda kv: -kv[1]["2024"][0]):
    lib = k if len(k) < 70 else k[:67].rsplit(" ", 1)[0] + " …"
    print(f"| {lib} | " + " | ".join(fm(v[y][0], 1) for y in ANN4) + f" | {fm(v['2024'][1], 2)} |")
    for y in ANN4:
        LIGNES.append(("T17_pathologies", k, y, "", round(v[y][0] * 1000, 3), "M€"))

# ===== T12 : recoupement avec Open DAMIR 2024 (valeurs reprises de docs/recherche/exercice-coordonne.md, § 9.3 ; non recalculées) =====
od = {"Forfait patientèle médecin traitant, versé aux médecins (natures 1173)": 923.7,
      "Forfait structure médecin (natures 1178 et 1179)": 333.5,
      "ROSP versée aux médecins (natures 1145, 1146, 1180, 1181 : 303 M€ dont 7,2 M€ aux centres de santé)": 303 - 7.2}
dm = {"Forfait patientèle médecin traitant, versé aux médecins (natures 1173)": (fmt[ "2024"] + fmt_s["2024"]) / 1e6,
      "Forfait structure médecin (natures 1178 et 1179)": (fs["2024"] + fs_s["2024"]) / 1e6,
      "ROSP versée aux médecins (natures 1145, 1146, 1180, 1181 : 303 M€ dont 7,2 M€ aux centres de santé)": (rosp["2024"] + rosp_s["2024"]) / 1e6}
print("\n**Tableau 4 — Recoupement des rémunérations forfaitaires des médecins en 2024 : Open DAMIR et data.ameli (M€)**\n")
print("| Rémunération | Open DAMIR (mois de traitement) | data.ameli (généralistes + spécialistes) | Écart (data.ameli − Open DAMIR) | Écart en % |\n|---|---:|---:|---:|---:|")
for k in od:
    print(f"| {k} | {fm(od[k], 1)} | {fm(dm[k], 1)} | {fm(dm[k] - od[k], 1)} | {(100 * (dm[k] - od[k]) / od[k]):+.1f} |".replace(".", ","))
    LIGNES.append(("T04_open_damir", k, "2024", round(od[k], 3), round(dm[k], 3), "M€"))

if not os.environ.get("SANS_TSV"):
    with open(os.path.join(RACINE, "sources", "data-ameli", "rapprochements.tsv"), "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, delimiter="\t", lineterminator="\n")
        w.writerow(["tableau", "ligne", "annee", "modele", "data_ameli", "unite"])
        w.writerows(LIGNES)
