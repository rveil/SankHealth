# Extraction des effectifs salariés en ETP des établissements de santé par
# statut juridique et grande catégorie de personnel (DREES, Statistique
# annuelle des établissements de santé, bases statistiques, tables
# ID, Q20, Q21 et Q23, version 0.75.0, onglet « Effectifs » des offreurs).
#
# Usage : python3 -I outils/extraire-sae.py sortie.csv dossier_2021 [dossier_2022 ...]
# Chaque dossier contient les fichiers de la base statistique d'une année
# (« Bases CSV » de l'archive SAE AAAA Bases statistiques - formats SAS-CSV.7z) :
# ID_AAAAr.csv, Q20_AAAAr.csv, Q21_AAAAr.csv, Q23_AAAAr.csv ; pour 2022, dont le
# CSV Q23 de l'archive est tronqué, les mêmes tables au format SAS (« Bases SAS »,
# lues avec pandas).
#
# Statut : variable « stjr » de la table ID (1 public, 2 privé à but lucratif,
# 3 privé à but non lucratif). Catégories, en ETP moyens annuels rémunérés des
# salariés :
#   - personnel médical : Q20, ligne M9999, ETPSAL (médecins, pharmaciens et
#     chirurgiens-dentistes salariés, hors internes) ;
#   - internes : Q21, discipline 9999, ETP_INT (internes et docteurs juniors) ;
#   - sages-femmes : Q23, N2800, ETPPNM ;
#   - infirmiers : Q23, N2120 (cadres infirmiers), N2210, N2220, N2310, N2320,
#     N2340, N2350 ;
#   - aides-soignants : Q23, N2510, N2520, N2530 (aides-soignants, aides
#     médico-psychologiques et accompagnants, auxiliaires de puériculture) ;
#   - autres soignants : Q23, N2000 moins les trois lignes précédentes, plus
#     N3000 (éducatifs et sociaux) et N4000 (médico-techniques) ;
#   - administratifs et techniques : Q23, N1000 et N5000 ;
#   - ensemble : somme des catégories (contrôle : N9999 + M9999 + internes).
# Effectif au 31 décembre des praticiens libéraux exerçant dans
# l'établissement : Q20, M9999, EFFLIB.
import sys, csv, os, re, collections

STATUTS = {'1': 'public', '3': 'prive_non_lucratif', '2': 'prive_lucratif'}
INF = ['N2120', 'N2210', 'N2220', 'N2310', 'N2320', 'N2340', 'N2350']
AS = ['N2510', 'N2520', 'N2530']

def lire(dossier, table):
    # format SAS si présent (le CSV de 2022 de l'archive est tronqué), sinon CSV
    sas = [f for f in os.listdir(dossier) if re.fullmatch(r'%s_\d{4}r\.sas7bdat' % table, f, re.I)]
    if sas:
        import pandas as pd
        t = pd.read_sas(os.path.join(dossier, sas[0]), encoding='latin-1')
        for r in t.to_dict('records'):
            yield {k.lower(): ('' if v is None or v != v else (str(int(v)) if isinstance(v, float) and v.is_integer() and k.lower() in ('an', 'stjr', 'disci') else str(v))) for k, v in r.items()}
        return
    noms = [f for f in os.listdir(dossier) if re.fullmatch(r'%s_\d{4}r\.csv' % table, f, re.I)]
    if len(noms) != 1: raise SystemExit(f'{table} absent de {dossier}')
    with open(os.path.join(dossier, noms[0]), encoding='latin-1', newline='') as f:
        lignes = list(csv.reader(f, delimiter=';'))
    tete = [c.lower() for c in lignes[0]]
    complet = [l for l in lignes[1:] if len(l) == len(tete)]
    # une ligne incomplète (fin de fichier tronquée) arrête l'extraction : utiliser le format SAS
    if len(complet) != len([l for l in lignes[1:] if l]): raise SystemExit(f'{table} : ligne incomplète dans {noms[0]} ; utiliser la base au format SAS')
    for l in complet: yield dict(zip(tete, l))

def nombre(v):
    try: return float(str(v).replace(',', '.'))
    except (TypeError, ValueError): return 0.0

def annee(dossier):
    statut = {r['fi']: STATUTS.get(r['stjr']) for r in lire(dossier, 'ID')}
    an = next(lire(dossier, 'ID'))['an']
    t = collections.defaultdict(float)
    nb = collections.Counter(s for s in statut.values() if s)
    for r in lire(dossier, 'Q20'):
        s = statut.get(r['fi'])
        if s and r['perso'] == 'M9999':
            t[s, 'personnel_medical'] += nombre(r.get('etpsal'))
            t[s, 'liberaux_effectif'] += nombre(r.get('efflib'))
    for r in lire(dossier, 'Q21'):
        s = statut.get(r['fi'])
        if s and r['disci'] == '9999': t[s, 'internes'] += nombre(r.get('etp_int'))
    pnm = collections.defaultdict(float)
    for r in lire(dossier, 'Q23'):
        s = statut.get(r['fi'])
        if s: pnm[s, r['perso']] += nombre(r.get('etppnm'))
    for s in set(statut.values()) - {None}:
        g = lambda codes: sum(pnm[s, c] for c in codes)
        t[s, 'sages_femmes'] = g(['N2800'])
        t[s, 'infirmiers'] = g(INF)
        t[s, 'aides_soignants'] = g(AS)
        t[s, 'autres_soignants'] = g(['N2000']) - g(INF) - g(AS) - g(['N2800']) + g(['N3000', 'N4000'])
        t[s, 'administratifs_techniques'] = g(['N1000', 'N5000'])
        cats = ['personnel_medical', 'internes', 'sages_femmes', 'infirmiers', 'aides_soignants', 'autres_soignants', 'administratifs_techniques']
        t[s, 'ensemble'] = sum(t[s, c] for c in cats)
        controle = g(['N9999']) + t[s, 'personnel_medical'] + t[s, 'internes']
        if abs(controle - t[s, 'ensemble']) > 1: raise SystemExit(f'{an} {s} : somme des catégories {t[s, "ensemble"]:.1f} ≠ total {controle:.1f}')
        t[s, 'etablissements'] = nb[s]
    return an, t

sortie, dossiers = sys.argv[1], sys.argv[2:]
lignes = []
for d in dossiers:
    an, t = annee(d)
    for (s, c), v in sorted(t.items()):
        lignes.append([an, s, c, round(v, 1) if c != 'etablissements' else int(v)])
with open(sortie, 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, delimiter=';', lineterminator='\n')
    w.writerow(['annee', 'statut', 'categorie', 'valeur'])
    w.writerows(lignes)
print(sortie, len(lignes), 'lignes')
