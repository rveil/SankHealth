# Lits et places des établissements de santé par département, catégorie et
# activité (DREES, Statistique annuelle des établissements de santé, bases
# statistiques ; version 0.78.0, fenêtre « i » du périmètre « Établissements »).
#
# Usage : python3 -I outils/extraire-sae-lits.py sortie.csv dossier_2021 [dossier_2022 ...]
# Chaque dossier contient, pour une année, les tables ID, MCO, SSR (SMR à partir
# de 2025), PSY et USLD de l'archive « SAE AAAA Bases statistiques - formats
# SAS-CSV.7z » (« Bases CSV »).
#
# Variables (capacités au 31 décembre, une ligne par établissement géographique) :
#   - MCO (médecine, chirurgie, obstétrique) : lits d'hospitalisation complète
#     LIT_MCO ; places d'hospitalisation partielle PLA_MCO ;
#   - SMR (soins médicaux et de réadaptation ; table SSR jusqu'en 2024, SMR en
#     2025) : ligne « SSR_TOT » (total de l'établissement) de la variable GDE,
#     lits LIT et places PLA ;
#   - psychiatrie (PSY) : ligne « TOT » (toutes disciplines) de la variable DIS,
#     lits d'hospitalisation à temps plein CAP_HTP ; places d'hospitalisation de
#     jour CAP_HDJ et de nuit CAP_HDN ;
#   - soins de longue durée (USLD) : lits LIT (pas de places).
# L'hospitalisation à domicile n'est pas reprise : sa table n'est publiée dans les
# bases statistiques qu'à partir de 2023.
# Catégorie et département : table ID, mêmes règles que extraire-sae-etablissements.py.
import sys, csv, os, re, collections

CAT = {('1', True): 'chu_chr', ('1', False): 'ch', ('3', True): 'clcc', ('3', False): 'espic_hors_clcc', ('2', False): 'prive_lucratif', ('2', True): 'prive_lucratif'}
DOM = {'9A': '971', '9B': '972', '9C': '973', '9D': '974', '9E': '975', '9F': '976'}

def lire(dossier, motif):
    noms = [f for f in os.listdir(dossier) if re.fullmatch(motif + r'_\d{4}r\.csv', f, re.I)]
    if len(noms) != 1: raise SystemExit(f'{motif} absent de {dossier}')
    with open(os.path.join(dossier, noms[0]), encoding='latin-1', newline='') as f:
        lignes = list(csv.reader(f, delimiter=';'))
    tete = [c.lower() for c in lignes[0]]
    if any(l and len(l) != len(tete) for l in lignes[1:]): raise SystemExit(f'ligne incomplète dans {noms[0]}')
    return [dict(zip(tete, l)) for l in lignes[1:] if l]

def n(v):
    try: return float(str(v).replace(',', '.'))
    except (TypeError, ValueError): return 0.0

# activité : (table, filtre de ligne, lits, places)
ACTIVITES = {
    'mco': ('MCO', None, ['lit_mco'], ['pla_mco']),
    'smr': ('(SSR|SMR)', ('gde', 'SSR_TOT'), ['lit'], ['pla']),
    'psy': ('PSY', ('dis', 'TOT'), ['cap_htp'], ['cap_hdj', 'cap_hdn']),
    'usld': ('USLD', None, ['lit'], []),
}

sortie, dossiers = sys.argv[1], sys.argv[2:]
t = collections.defaultdict(float)
for d in dossiers:
    ident = {}
    for r in lire(d, 'ID'):
        stjr = r['stjr']
        if stjr not in ('1', '2', '3'): raise SystemExit(f"statut inconnu : {r['fi']} {stjr}")
        ident[r['fi']] = (r['an'], DOM.get(r['dep'], r['dep']), CAT[(stjr, r['catr'] == ('PUB1' if stjr == '1' else 'PNL6'))])
    for act, (table, filtre, lits, places) in ACTIVITES.items():
        vus = set()
        for r in lire(d, table):
            if filtre and r[filtre[0]] != filtre[1]: continue
            if r['fi'] in vus: raise SystemExit(f'{table} : établissement {r["fi"]} en double')
            vus.add(r['fi'])
            if r['fi'] not in ident: raise SystemExit(f'{table} : établissement {r["fi"]} absent de la table ID')
            an, dep, cat = ident[r['fi']]
            t[(an, dep, cat, act, 'lits')] += sum(n(r[v]) for v in lits)
            t[(an, dep, cat, act, 'places')] += sum(n(r[v]) for v in places)
with open(sortie, 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, delimiter=';', lineterminator='\n')
    w.writerow(['annee', 'departement', 'categorie', 'activite', 'capacite', 'valeur'])
    for k in sorted(t):
        if t[k]: w.writerow([*k, round(t[k])])
tot = collections.defaultdict(float)
for (an, _, _, act, cap), v in t.items(): tot[(an, act, cap)] += v
for k in sorted(tot): print(*k, round(tot[k]))
