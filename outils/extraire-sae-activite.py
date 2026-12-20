# Activité hospitalière des établissements de santé par département, catégorie et
# discipline (DREES, Statistique annuelle des établissements de santé, bases
# statistiques ; lot 0.79, rubrique « Établissements et capacités » ou « Activité »
# de la fenêtre « i » du périmètre « Établissements »).
#
# Usage : python3 -I outils/extraire-sae-activite.py sortie.csv dossier_2021 [dossier_2022 ...]
# Chaque dossier contient, pour une année, les tables ID, MCO, SSR (SMR à partir
# de 2025), PSY et HAD (à partir de 2023) de l'archive « SAE AAAA Bases
# statistiques - formats SAS-CSV.7z » (« Bases CSV »).
#
# Variables (activité de l'année, une ligne par établissement géographique ;
# libellés du « Dictionnaire des variables par bordereaux » de la SAE) :
#   - MCO (médecine, chirurgie, obstétrique) : séjours d'hospitalisation complète
#     SEJHC_MCO (dont séjours de 0 jour) ; journées d'hospitalisation complète
#     JOU_MCO ; séjours d'hospitalisation partielle ou de chirurgie ambulatoire
#     SEJHP_MCO ; séances (catégorie majeure 28 : dialyse, chimiothérapie,
#     radiothérapie, transfusion…) SEA_MCO ;
#   - SMR (table SSR jusqu'en 2024, SMR en 2025) : ligne « SSR_TOT » de la
#     variable GDE ; séjours d'hospitalisation complète SEJHC, journées
#     d'hospitalisation complète JOUHC, journées d'hospitalisation partielle JOUHP ;
#   - psychiatrie (PSY) : ligne « TOT » de la variable DIS ; séjours
#     d'hospitalisation à temps plein SEJ_HTP, journées à temps plein JOU_HTP,
#     venues en hospitalisation de jour VEN_HDJ et de nuit VEN_HDN (additionnées) ;
#   - hospitalisation à domicile (HAD, tables publiées à partir de 2023) : séjours
#     SEJ_HAD et journées JOU_HAD.
# Catégorie et département : table ID, règle commune outils/categorie_sae.py.
import sys, csv, os, re, collections
import importlib.util as _iu
_spec = _iu.spec_from_file_location('categorie_sae', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'categorie_sae.py'))
_m = _iu.module_from_spec(_spec); _spec.loader.exec_module(_m)
categorie = _m.categorie  # règle commune (outils/categorie_sae.py)
DOM = {'9A': '971', '9B': '972', '9C': '973', '9D': '974', '9E': '975', '9F': '976'}

def lire(dossier, motif, facultatif=False):
    noms = [f for f in os.listdir(dossier) if re.fullmatch(motif + r'_\d{4}r\.csv', f, re.I)]
    if len(noms) != 1:
        if facultatif: return None
        raise SystemExit(f'{motif} absent de {dossier}')
    with open(os.path.join(dossier, noms[0]), encoding='latin-1', newline='') as f:
        lignes = list(csv.reader(f, delimiter=';'))
    tete = [c.lower() for c in lignes[0]]
    if any(l and len(l) != len(tete) for l in lignes[1:]): raise SystemExit(f'ligne incomplète dans {noms[0]}')
    return [dict(zip(tete, l)) for l in lignes[1:] if l]

def n(v):
    try: return float(str(v).replace(',', '.'))
    except (TypeError, ValueError): return 0.0

# activité : (table, filtre de ligne, facultative, { indicateur : variables additionnées })
ACTIVITES = {
    'mco': ('MCO', None, False, {'sejours_hc': ['sejhc_mco'], 'dont_sejours_0_jour': ['sej0_mco'], 'journees_hc': ['jou_mco'], 'sejours_hp': ['sejhp_mco'], 'seances': ['sea_mco']}),
    'smr': ('(SSR|SMR)', ('gde', 'SSR_TOT'), False, {'sejours_hc': ['sejhc'], 'journees_hc': ['jouhc'], 'journees_hp': ['jouhp']}),
    'psy': ('PSY', ('dis', 'TOT'), False, {'sejours_htp': ['sej_htp'], 'journees_htp': ['jou_htp'], 'venues_hp': ['ven_hdj', 'ven_hdn']}),
    'had': ('HAD', None, True, {'sejours': ['sej_had'], 'journees': ['jou_had']}),
}

sortie, dossiers = sys.argv[1], sys.argv[2:]
t = collections.defaultdict(float)
for d in dossiers:
    ident = {}
    for r in lire(d, 'ID'):
        ident[r['fi']] = (r['an'], DOM.get(r['dep'], r['dep']), categorie(r))
    for act, (table, filtre, facultatif, indicateurs) in ACTIVITES.items():
        lignes = lire(d, table, facultatif)
        if lignes is None: continue
        vus = set()
        for r in lignes:
            if filtre and r[filtre[0]] != filtre[1]: continue
            if r['fi'] in vus: raise SystemExit(f'{table} : établissement {r["fi"]} en double')
            vus.add(r['fi'])
            if r['fi'] not in ident: raise SystemExit(f'{table} : établissement {r["fi"]} absent de la table ID')
            an, dep, cat = ident[r['fi']]
            for ind, variables in indicateurs.items():
                t[(an, dep, cat, act, ind)] += sum(n(r[v]) for v in variables)
with open(sortie, 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, delimiter=';', lineterminator='\n')
    w.writerow(['annee', 'departement', 'categorie', 'activite', 'indicateur', 'valeur'])
    for k in sorted(t):
        if t[k]: w.writerow([*k, round(t[k])])
tot = collections.defaultdict(float)
for (an, _, _, act, ind), v in t.items(): tot[(an, act, ind)] += v
for k in sorted(tot): print(*k, round(tot[k]))
