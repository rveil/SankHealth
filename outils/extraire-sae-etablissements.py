# Nombre d'établissements de santé par département et catégorie (DREES,
# Statistique annuelle des établissements de santé, bases statistiques, table
# ID ; version 0.78.0, fenêtre « i » du périmètre « Établissements »).
#
# Usage : python3 -I outils/extraire-sae-etablissements.py sortie.csv dossier_2021 [dossier_2022 ...]
# Chaque dossier contient la table ID d'une année (ID_AAAAr.csv, ou
# ID_AAAAr.sas7bdat), extraite de l'archive « SAE AAAA Bases statistiques -
# formats SAS-CSV.7z ».
#
# Unité : établissement au sens de la SAE (entité géographique, FINESS
# géographique), une ligne de la table ID. Catégories, comme les blocs du site
# (outils/extraire-sae.py) : statut juridique regroupé « stjr » (1 public,
# 3 privé à but non lucratif, 2 privé à but lucratif), puis catégorie regroupée
# « catr » : PUB1 (CHU et CHR) ou autres établissements publics (centres
# hospitaliers et autres) ; PNL6 (centres de lutte contre le cancer) ou autres
# établissements privés non lucratifs. Département : variable « dep » ; les
# départements d'outre-mer, codés 9A à 9F, prennent leur code INSEE (971 à
# 976) ; Saint-Pierre-et-Miquelon (9E) est gardé sous le code 975.
import sys, csv, os, re, collections

CAT = {('1', True): 'chu_chr', ('1', False): 'ch', ('3', True): 'clcc', ('3', False): 'espic_hors_clcc', ('2', False): 'prive_lucratif', ('2', True): 'prive_lucratif'}
DOM = {'9A': '971', '9B': '972', '9C': '973', '9D': '974', '9E': '975', '9F': '976'}

def lire(dossier):
    sas = [f for f in os.listdir(dossier) if re.fullmatch(r'ID_\d{4}r\.sas7bdat', f, re.I)]
    if sas:
        import pandas as pd
        for r in pd.read_sas(os.path.join(dossier, sas[0]), encoding='latin-1').to_dict('records'):
            yield {k.lower(): ('' if v is None or v != v else str(int(v)) if isinstance(v, float) and v.is_integer() else str(v)) for k, v in r.items()}
        return
    noms = [f for f in os.listdir(dossier) if re.fullmatch(r'ID_\d{4}r\.csv', f, re.I)]
    if len(noms) != 1: raise SystemExit(f'ID absent de {dossier}')
    with open(os.path.join(dossier, noms[0]), encoding='latin-1', newline='') as f:
        lignes = list(csv.reader(f, delimiter=';'))
    tete = [c.lower() for c in lignes[0]]
    if any(l and len(l) != len(tete) for l in lignes[1:]): raise SystemExit(f'ligne incomplète dans {noms[0]}')
    for l in lignes[1:]:
        if l: yield dict(zip(tete, l))

sortie, dossiers = sys.argv[1], sys.argv[2:]
n = collections.Counter()
for d in dossiers:
    for r in lire(d):
        stjr = r['stjr']
        if stjr not in ('1', '2', '3'): raise SystemExit(f"statut inconnu : {r['fi']} {stjr}")
        cat = CAT[(stjr, r['catr'] == ('PUB1' if stjr == '1' else 'PNL6'))]
        dep = DOM.get(r['dep'], r['dep'])
        n[(r['an'], dep, cat)] += 1
with open(sortie, 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, delimiter=';', lineterminator='\n')
    w.writerow(['annee', 'departement', 'categorie', 'etablissements'])
    for k in sorted(n): w.writerow([*k, n[k]])
print(sum(n.values()), 'établissements ;', len({k[1] for k in n}), 'départements')
