#!/usr/bin/env python3
"""Inventaire du catalogue data.ameli.fr : pagine l'API Explore v2.1 et écrit
catalogue.tsv (sortie standard ou chemin donné) + catalogue-brut.json (dans le répertoire de travail donné).
Usage : python3 -I inventaire.py REPERTOIRE_TRAVAIL CATALOGUE_TSV"""
import json, re, sys, subprocess, html, os
base = "https://data.ameli.fr/api/explore/v2.1/catalog/datasets"
work, out = sys.argv[1], sys.argv[2]
res, off = [], 0
while True:
    d = json.loads(subprocess.run(["curl", "-sS", "--fail", "--retry", "5", "--retry-all-errors", "--retry-delay", "3", "-m", "120", f"{base}?limit=100&offset={off}"],
                                  check=True, capture_output=True).stdout)
    res += d["results"]
    off += 100
    if off >= d["total_count"]:
        break
json.dump(res, open(os.path.join(work, "catalogue-brut.json"), "w"), ensure_ascii=False)
def txt(s):
    s = re.sub(r"<[^>]+>", " ", s or "")
    return re.sub(r"\s+", " ", html.unescape(s)).strip()
cols = ["id", "titre", "theme", "source_declaree", "licence", "modifie", "publie_par", "lignes", "champs", "frequence", "mots_cles"]
with open(out, "w", encoding="utf-8") as f:
    f.write("\t".join(cols) + "\n")
    for ds in sorted(res, key=lambda x: x["dataset_id"]):
        m = ds["metas"]["default"]
        row = [ds["dataset_id"], m.get("title"), ";".join(m.get("theme") or []), txt(m.get("attributions") and ";".join(m["attributions"]) if isinstance(m.get("attributions"), list) else m.get("attributions")),
               m.get("license"), m.get("modified"), m.get("publisher"), m.get("records_count"),
               ";".join(x["name"] for x in ds["fields"]), m.get("update_frequency"), ";".join(m.get("keyword") or [])]
        f.write("\t".join(txt(str(x)) if x is not None else "" for x in row) + "\n")
print(len(res), "jeux")
