"""Rémunération des CPTS (nature 1927) par année de soins et année de traitement, à partir de natures-AAAA.tsv.

Usage : python3 cpts-annee-soins.py            (lit natures-2021.tsv à natures-2025.tsv du dossier du script)
Sortie : cpts-annee-soins.tsv (M€, montant remboursé par l'Assurance maladie, toutes catégories d'exécutant).

Pour un forfait, l'année de soins (SOI_ANN) est l'exercice auquel le paiement se rattache : les paiements
traités une année mêlent l'avance de l'exercice en cours et le solde des exercices précédents.
"""
import csv
import os
from collections import defaultdict

ICI = os.path.dirname(os.path.abspath(__file__))
ANNEES = [str(a) for a in range(2021, 2026)]

m = defaultdict(float)
for t in ANNEES:
    with open(os.path.join(ICI, f'natures-{t}.tsv'), newline='') as f:
        for r in csv.DictReader(f, delimiter='\t'):
            if r['PRS_NAT'] == '1927':
                m[(r['SOI_ANN'], t)] += float(r['rembourse_amo'] or 0)

soins = sorted({s for s, _ in m})
with open(os.path.join(ICI, 'cpts-annee-soins.tsv'), 'w', newline='') as f:
    w = csv.writer(f, delimiter='\t', lineterminator='\n')
    w.writerow(['annee_soins'] + [f'traite_{t}' for t in ANNEES] + ['total_traite_2021_2025'])
    for s in soins:
        v = [m.get((s, t), 0.0) / 1e6 for t in ANNEES]
        w.writerow([s] + [f'{x:.2f}' for x in v] + [f'{sum(v):.2f}'])
    tot = [sum(m.get((s, t), 0.0) for s in soins) / 1e6 for t in ANNEES]
    w.writerow(['total_traite'] + [f'{x:.2f}' for x in tot] + [f'{sum(tot):.2f}'])
