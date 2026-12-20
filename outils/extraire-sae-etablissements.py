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
# géographique), une ligne de la table ID. Catégories : voir categorie() ci-dessous.
# Département : variable « dep » ; les
# départements d'outre-mer, codés 9A à 9F, prennent leur code INSEE (971 à
# 976) ; Saint-Pierre-et-Miquelon (9E) est gardé sous le code 975.
import sys, csv, os, re, collections

# Catégorie (version 0.78.0, décision de l'auteur : secteur de financement des comptes de la santé, et non
# statut juridique). Variables de la table ID : statut juridique regroupé « stjr » (1 public, 2 privé
# lucratif, 3 privé non lucratif), mode de fixation des tarifs « mft » (0 public, 1 dotation globale ou
# ex-DG, 3 tarif d'autorité, 4 ex-OQN, 5 autres, 9 indéterminé), catégorie regroupée « catr ».
#   - publics (stjr 1) : CHU et CHR (PUB1) ou autres publics ;
#   - privé non lucratif aux tarifs publics (stjr 3 et mft 1, ex-DG) : CLCC (PNL6) ou autres ;
#   - privés aux tarifs privés : non lucratifs hors ex-DG (ex-OQN, tarif d'autorité, autres, indéterminé)
#     et tous les lucratifs, y compris la vingtaine sous dotation (les comptes de la santé rangent tout le
#     lucratif dans le secteur privé).
# Chaque feuille garde son statut juridique (filtre secondaire de la fenêtre).
def categorie(r):
    stjr, mft = r['stjr'], r.get('mft', '')
    if stjr == '1': return 'chu_chr' if r['catr'] == 'PUB1' else 'ch'
    if stjr == '3' and mft == '1': return 'clcc' if r['catr'] == 'PNL6' else 'pnl_tarifs_publics_autres'
    if stjr == '3': return 'pnl_tarifs_prives'
    if stjr == '2': return 'lucratif'
    raise SystemExit(f"statut inconnu : {r['fi']} {stjr}")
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
        cat = categorie(r)
        dep = DOM.get(r['dep'], r['dep'])
        n[(r['an'], dep, cat)] += 1
with open(sortie, 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, delimiter=';', lineterminator='\n')
    w.writerow(['annee', 'departement', 'categorie', 'etablissements'])
    for k in sorted(n): w.writerow([*k, n[k]])
print(sum(n.values()), 'établissements ;', len({k[1] for k in n}), 'départements')
