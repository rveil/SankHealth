# Extraction des effectifs salariés en ETP des établissements de santé par
# statut juridique et grande catégorie de personnel (DREES, Statistique
# annuelle des établissements de santé, bases statistiques, tables
# ID, Q20, Q21 et Q23, version 0.75.0, onglet « Effectifs » des offreurs).
#
# Usage : python3 -I outils/extraire-sae.py sortie.csv dossier_2021 [dossier_2022 ...]
#         python3 -I outils/extraire-sae.py --mft sortie.csv dossier_2021 [...]
# Option --mft (version 0.78.0, option C de docs/etude-statut-juridique.md) : blocs
# par mode de fixation des tarifs (variable « mft » de la table ID : 1 dotation
# globale ou ex-DG, 3 tarif d'autorité, 4 ex-OQN, 5 autres, 9 indéterminé),
# comme le découpage des comptes de la santé : privé non lucratif aux tarifs
# publics (non lucratifs ex-DG, CLCC et hors CLCC) ; privé aux tarifs privés
# (tous les lucratifs, non lucratifs ex-OQN, non lucratifs à tarif d'autorité,
# « autres » ou indéterminés : classement proposé, à valider) ; ventilation par
# statut juridique et par qualité d'ESPIC (variable « espic » : 6 ESPIC,
# 7 non ESPIC) à l'intérieur de chaque bloc. Catégories supplémentaires :
# administratifs (N1000) et techniques (N5000), séparés.
# Chaque dossier contient les fichiers de la base statistique d'une année
# (« Bases CSV » de l'archive SAE AAAA Bases statistiques - formats SAS-CSV.7z) :
# ID_AAAAr.csv, Q20_AAAAr.csv, Q21_AAAAr.csv, Q23_AAAAr.csv ; pour 2022, dont le
# CSV Q23 de l'archive est tronqué, les mêmes tables au format SAS (« Bases SAS »,
# lues avec pandas).
#
# Statut : variable « stjr » de la table ID (1 public, 2 privé à but lucratif,
# 3 privé à but non lucratif) ; blocs du site : voir blocs(). Catégories, en ETP moyens annuels rémunérés des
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
import importlib.util as _iu
_spec = _iu.spec_from_file_location('categorie_sae', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'categorie_sae.py'))
_m = _iu.module_from_spec(_spec); _spec.loader.exec_module(_m)
categorie = _m.categorie  # règle commune (outils/categorie_sae.py)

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

# Blocs du site (version 0.76.1) : un établissement (FINESS géographique) compte dans
# chaque bloc dont il relève. Catégorie regroupée « catr » de la table ID : PUB1 (CHR
# et CHU), PNL6 (centres de lutte contre le cancer). FINESS juridiques des CHU que le
# site isole (vérifiés par les raisons sociales de la table ID).
CHU = {'750712184': 'chu_aphp', '690781810': 'chu_hcl', '130786049': 'chu_aphm', '590780193': 'chu_lille',
       '330781196': 'chu_bordeaux', '340780477': 'chu_montpellier', '060785011': 'chu_nice', '210780581': 'chu_dijon'}
def blocs(r):
    s = STATUTS.get(r['stjr'])
    if s == 'public':
        b = ['public', 'chu_chr' if r['catr'] == 'PUB1' else 'ch']
        if r['catr'] == 'PUB1': b.append(CHU.get(r['fi_ej'], 'autres_chu_chr'))
        elif r['fi_ej'] in CHU: b.append(CHU[r['fi_ej']])
        return b
    if s == 'prive_non_lucratif': return ['prive_non_lucratif', 'clcc' if r['catr'] == 'PNL6' else 'espic_hors_clcc']
    if s == 'prive_lucratif': return ['prive_lucratif']
    return []

# Blocs par mode de fixation des tarifs (option --mft) : catégorie commune (outils/categorie_sae.py), puis
# ventilation par statut juridique, qualité d'ESPIC et mode de fixation des tarifs à l'intérieur de chaque bloc.
def blocs_mft(r):
    c, m, e = categorie(r), r.get('mft', ''), r.get('espic', '')
    if c in ('clcc', 'pnl_tarifs_publics_autres'):
        return ['tp_non_lucratif', 'tp_clcc' if c == 'clcc' else 'tp_hors_clcc', 'tp_espic' if e == '6' else 'tp_non_espic']
    if c == 'pnl_tarifs_prives':
        if m == '4': return ['tpr', 'tpr_non_lucratif_ex_oqn', 'tpr_non_lucratif_ex_oqn_espic' if e == '6' else 'tpr_non_lucratif_ex_oqn_non_espic']
        return ['tpr', 'tpr_non_lucratif_autres']
    if c == 'lucratif': return ['tpr', 'tpr_lucratif'] + (['tpr_lucratif_ex_dg'] if m == '1' else [])
    return []

def annee(dossier, blocs=blocs, mft=False):
    bl = {r['fi']: blocs(r) for r in lire(dossier, 'ID')}
    an = next(lire(dossier, 'ID'))['an']
    t = collections.defaultdict(float)
    nb = collections.Counter(b for l in bl.values() for b in l)
    for r in lire(dossier, 'Q20'):
        if r['perso'] == 'M9999':
            for b in bl.get(r['fi'], []):
                t[b, 'personnel_medical'] += nombre(r.get('etpsal'))
                t[b, 'liberaux_effectif'] += nombre(r.get('efflib'))
    for r in lire(dossier, 'Q21'):
        if r['disci'] == '9999':
            for b in bl.get(r['fi'], []): t[b, 'internes'] += nombre(r.get('etp_int'))
    pnm = collections.defaultdict(float)
    for r in lire(dossier, 'Q23'):
        for b in bl.get(r['fi'], []): pnm[b, r['perso']] += nombre(r.get('etppnm'))
    for s in nb:
        g = lambda codes: sum(pnm[s, c] for c in codes)
        t[s, 'sages_femmes'] = g(['N2800'])
        t[s, 'infirmiers'] = g(INF)
        t[s, 'aides_soignants'] = g(AS)
        t[s, 'autres_soignants'] = g(['N2000']) - g(INF) - g(AS) - g(['N2800']) + g(['N3000', 'N4000'])
        t[s, 'administratifs_techniques'] = g(['N1000', 'N5000'])
        if mft: t[s, 'administratifs'], t[s, 'techniques'] = g(['N1000']), g(['N5000'])
        cats = ['personnel_medical', 'internes', 'sages_femmes', 'infirmiers', 'aides_soignants', 'autres_soignants', 'administratifs_techniques']
        t[s, 'ensemble'] = sum(t[s, c] for c in cats)
        controle = g(['N9999']) + t[s, 'personnel_medical'] + t[s, 'internes']
        if abs(controle - t[s, 'ensemble']) > 1: raise SystemExit(f'{an} {s} : somme des catégories {t[s, "ensemble"]:.1f} ≠ total {controle:.1f}')
        t[s, 'etablissements'] = nb[s]
    if mft:
        for tout, parties in (('tp_non_lucratif', ['tp_clcc', 'tp_hors_clcc']), ('tp_non_lucratif', ['tp_espic', 'tp_non_espic']), ('tpr', ['tpr_lucratif', 'tpr_non_lucratif_ex_oqn', 'tpr_non_lucratif_autres']),
                              ('tpr_non_lucratif_ex_oqn', ['tpr_non_lucratif_ex_oqn_espic', 'tpr_non_lucratif_ex_oqn_non_espic'])):
            if abs(t[tout, 'ensemble'] - sum(t[p, 'ensemble'] for p in parties)) > 1: raise SystemExit(f'{an} {tout} ≠ somme de {parties}')
        return an, t
    # contrôle : les parties égalent le tout
    for tout, parties in (('public', ['chu_chr', 'ch']), ('chu_chr', ['autres_chu_chr'] + [c for c in CHU.values() if (c, 'ensemble') in t and c != 'chu_montpellier']), ('prive_non_lucratif', ['clcc', 'espic_hors_clcc'])):
        if tout == 'chu_chr': continue
        if abs(t[tout, 'ensemble'] - sum(t[p, 'ensemble'] for p in parties)) > 1: raise SystemExit(f'{an} {tout} ≠ somme de {parties}')
    return an, t

mft = sys.argv[1] == '--mft'
args = sys.argv[2:] if mft else sys.argv[1:]
sortie, dossiers = args[0], args[1:]
lignes = []
for d in dossiers:
    an, t = annee(d, blocs_mft, True) if mft else annee(d)
    for (s, c), v in sorted(t.items()):
        lignes.append([an, s, c, round(v, 1) if c != 'etablissements' else int(v)])
with open(sortie, 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, delimiter=';', lineterminator='\n')
    w.writerow(['annee', 'bloc', 'categorie', 'valeur'])
    w.writerows(lignes)
print(sortie, len(lignes), 'lignes')
