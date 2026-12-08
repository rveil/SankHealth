#!/usr/bin/env python3
"""Construit catalogue.tsv : inventaire des jeux de data.ameli.fr (métadonnées du catalogue + contrôle des exports CSV).

Usage : python3 -I cataloguer.py REPERTOIRE_TRAVAIL CATALOGUE_TSV
REPERTOIRE_TRAVAIL contient catalogue-brut.json (inventaire.py) et csv/<id>.csv (telecharger.sh).
Écrit aussi REPERTOIRE_TRAVAIL/empreintes.tsv (SHA-256 recalculés sur les fichiers présents).
"""
import csv, hashlib, html, json, os, re, sys

W, OUT = sys.argv[1], sys.argv[2]
DATE = os.environ.get("DATE_TELECHARGEMENT", "2026-12-08")
csv.field_size_limit(10 ** 8)

# Apport au modèle : statut et commentaire (jugement de l'auteur de l'inventaire, voir docs/recherche/data-ameli.md)
APPORT = {
    "honoraires": ("repris", "Honoraires sans dépassement et dépassements par profession ; déjà utilisé (médecins) ; extrait étendu à toutes les professions"),
    "honoraires-detailles": ("repris", "Honoraires par catégorie : actes, rémunérations forfaitaires (forfait médecin traitant, ROSP, forfait structure, autres forfaits), déplacements, dépassements"),
    "demographie-exercices-liberaux": ("repris", "Effectifs libéraux exclusifs et mixtes au 31 décembre : contrôle des effectifs DREES"),
    "demographie-secteurs-conventionnels": ("repris", "Effectifs par secteur conventionnel et adhésion à l'Optam"),
    "demographie-effectifs-et-les-densites": ("utile", "Effectifs et densités par âge et sexe ; redondant avec demographie-exercices-liberaux pour le total France entière"),
    "demographie-ages-moyens-part-des-femmes-part-des-plus-de-60-ans": ("contexte", "Âge moyen, part des femmes : sans lien avec les flux financiers"),
    "patientele": ("repris", "Patientèle moyenne par professionnel (file active, patients médecin traitant)"),
    "prescriptions": ("repris", "Montants prescrits par les médecins libéraux, par poste (médicaments, LPP, biologie, soins infirmiers, kinésithérapie, transports, indemnités journalières)"),
    "depenses": ("repris", "Dépenses remboursées, tous régimes, par pathologie et par poste : contrôle du financement par la Sécurité sociale des offreurs"),
    "comorbidites": ("contexte", "Comorbidités par pathologie : sans lien avec les flux financiers"),
    "effectifs": ("contexte", "Effectifs de patients par pathologie, sexe, âge et territoire : sans montant"),
    "contrats-aide-assistantsmed-annuelle": ("repris", "Nombre de contrats d'aide à l'emploi d'assistants médicaux et taux d'adhésion : contrôle du poste « Aide à l'embauche d'assistants médicaux »"),
    "contrats-aide-assistantsmed-infra-annuelle": ("utile", "Même indicateur au 30 juin 2026 (donnée infra-annuelle)"),
    "medecins-optam-annuelle": ("repris", "Adhésion à l'Optam / Optam-ACO des médecins de secteur 2"),
    "medecins-optam-infra-annuelle": ("contexte", "Adhésion à l'Optam au 30 juin 2026"),
    "couverture-sas": ("repris", "Part de la population couverte par le service d'accès aux soins (source déclarée : Insee)"),
    "couverture-sas-infra-annuelle": ("contexte", "Couverture du SAS au 30 juin 2026"),
    "file-active-medgen-annuelle": ("utile", "File active moyenne par spécialité : activité, sans montant"),
    "file-active-medgen-infra-annuelle": ("contexte", "File active au 30 juin 2026"),
    "medgen-zones-sous-dotees-annuelle": ("utile", "Installations de généralistes en zones sous-dotées : lié aux contrats démographiques, sans montant"),
    "medgen-zones-sous-dotees-infra-annuelle": ("contexte", "Idem au 30 juin 2026"),
    "patientele-medecintraitant-generalistes-annuelle": ("utile", "Patientèle « médecin traitant » moyenne des généralistes (même variable que patientele)"),
    "patientele-medecintraitant-generalistes-infra-annuelle": ("contexte", "Idem au 30 juin 2026"),
    "patients-longueduree-annuelle": ("contexte", "Part des patients en ALD sans médecin traitant : sans montant"),
    "patients-longueduree-infra-annuelle": ("contexte", "Idem au 30 juin 2026"),
    "primo-installes-medgen-annuelle": ("contexte", "Primo-installations de généralistes : sans montant"),
    "primo-installes-medgen-infra-annuelle": ("contexte", "Idem au 30 juin 2026"),
    "risques-professionnels-depenses-par-poste-maj": ("utile", "Dépenses AT-MP (régime général) par risque et par poste : frais de santé, indemnités journalières, rentes ; licence non déclarée : non reprise dans le dépôt"),
}
def apport(i):
    if i in APPORT:
        return APPORT[i]
    if i.startswith("risques-professionnels-"):
        return ("contexte", "Risques professionnels par secteur d'activité (effectifs de sinistres, sans montant en euros, hors périmètre des offreurs de soins)")
    if i.startswith("georef") or i.startswith("referentiel") or i == "regions_new":
        return ("technique", "Référentiel ou fond de carte pour les visualisations du site")
    return ("contexte", "")


def txt(s):
    s = re.sub(r"<[^>]+>", " ", s or "")
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def source_declaree(d):
    t = txt(d)
    vus = []
    for m in re.finditer(r"issues (?:du |de l'|de la |des |d')([^.]*?)\.(?:\s|$)", t):
        v = m.group(1).strip()
        if v not in vus:
            vus.append(v)
    return " ; ".join(vus)


res = json.load(open(os.path.join(W, "catalogue-brut.json"), encoding="utf-8"))
cols = ["id", "titre", "theme", "source_declaree", "licence", "derniere_mise_a_jour", "lignes_catalogue", "lignes_csv",
        "annees", "champs", "taille_octets", "sha256", "telecharge_le", "statut", "apport"]
emp = []
with open(OUT, "w", encoding="utf-8", newline="") as out:
    w = csv.writer(out, delimiter="\t", lineterminator="\n")
    w.writerow(cols)
    for ds in sorted(res, key=lambda x: x["dataset_id"]):
        i, mt = ds["dataset_id"], ds["metas"]["default"]
        f = os.path.join(W, "csv", i + ".csv")
        n, ans, taille, sha = "", "", "", ""
        if os.path.exists(f) and os.path.getsize(f) > 0:
            h = hashlib.sha256()
            with open(f, "rb") as fb:
                for bloc in iter(lambda: fb.read(1 << 22), b""):
                    h.update(bloc)
            sha, taille = h.hexdigest(), os.path.getsize(f)
            with open(f, encoding="utf-8-sig", newline="") as fc:
                rd = csv.reader(fc, delimiter=";")
                en = next(rd)
                ia = en.index("annee") if "annee" in en else None
                n, lo, hi = 0, None, None
                for r in rd:
                    n += 1
                    if ia is not None and len(r) > ia and r[ia][:4].isdigit():
                        a = r[ia][:4]
                        lo = a if lo is None or a < lo else lo
                        hi = a if hi is None or a > hi else hi
                ans = "" if lo is None else (lo if lo == hi else f"{lo}-{hi}")
            emp.append((i, sha, taille, DATE))
        st, ap = apport(i)
        w.writerow([i, txt(mt.get("title")), ";".join(mt.get("theme") or []), source_declaree(mt.get("description")),
                    mt.get("license") or "non renseignée", (mt.get("modified") or "")[:10], mt.get("records_count"), n, ans,
                    ";".join(x["name"] for x in ds["fields"]), taille, sha, DATE if sha else "", st, ap])
with open(os.path.join(W, "empreintes.tsv"), "w", encoding="utf-8") as f:
    for e in emp:
        f.write("\t".join(map(str, e)) + "\n")
print(len(res), "jeux ;", len(emp), "exports présents")
