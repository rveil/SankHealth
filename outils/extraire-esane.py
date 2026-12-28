#!/usr/bin/env python3
"""Extraits d'Ésane (Insee) d'une année, au format de ceux de 2023 (version 0.92).

Usage : python3 -I outils/extraire-esane.py <année> <caractéristiques.xlsx> <CR secteur Q.xlsx> <CR secteur G.xlsx> <dossier>
Écrit esane-<année>-caracteristiques-extrait.csv et esane-<année>-cr-groupes-extrait.csv : valeurs des
fichiers, sans modification, précédées de leur numéro de ligne dans la feuille.
"""
import os
import sys
import warnings
import openpyxl

warnings.filterwarnings('ignore')
CODES = {'4773Z', '4774Z', '4778A', '8610Z', '8621Z', '8622', '8622A', '8622B', '8622C', '8623Z', '8690A', '8690B', '8690D', '8690E'}


def lignes(chemin, feuille=None):
    wb = openpyxl.load_workbook(chemin, data_only=True)
    ws = wb[feuille] if feuille and feuille in wb.sheetnames else wb[wb.sheetnames[0]]
    return [[c for c in r] for r in ws.iter_rows(values_only=True)]


def texte(x):
    return '' if x is None else ' '.join(str(x).split())


def main(annee, carac, sante, commerce, dossier):
    sortie = []
    for i, r in enumerate(lignes(carac, 'princ_caract'), 1):
        v = [texte(x) for x in r]
        while v and not v[-1]:
            v.pop()
        if len(v) > 2 and v[0] == 'NIVEAU NAF':
            sortie.append(['ligne'] + v)
        elif len(v) > 2 and v[1] in CODES and v[0] in ('a732', 'a615'):
            sortie.append([str(i)] + v)
    with open(os.path.join(dossier, f'esane-{annee}-caracteristiques-extrait.csv'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(';'.join(x) for x in sortie) + '\n')
    sortie = []
    for chemin, groupes in ((sante, ('861', '862', '869')), (commerce, ('464', '477'))):
        R = lignes(chemin, 'resultat')  # le classeur de 2021 garde des feuilles de brouillon
        e = next(i for i, r in enumerate(R) if {texte(x) for x in r} >= set(groupes))
        cols = [[texte(x) for x in R[e]].index(g) for g in groupes]
        sortie.append(['fichier', os.path.basename(chemin)])
        for i, r in enumerate(R[e:], e + 1):
            if texte(r[0]) and texte(r[cols[0]]):
                sortie.append([str(i), texte(r[0])] + [texte(r[c]) for c in cols])
    with open(os.path.join(dossier, f'esane-{annee}-cr-groupes-extrait.csv'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(';'.join(x) for x in sortie) + '\n')


if __name__ == '__main__':
    main(*sys.argv[1:6])
