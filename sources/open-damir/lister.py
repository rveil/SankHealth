"""Produit fichiers-AAAA.tsv (taille annoncée, taille reçue, SHA-256, lignes lues) à partir des fichiers
A<AAAAMM>.{entetes,octets,sha256,journal} écrits par lancer.sh.

Usage : python3 lister.py DOSSIER_DES_AGREGATS_MENSUELS DOSSIER_DE_SORTIE ANNEE
"""
import glob
import os
import re
import sys

ENTREE, SORTIE, ANNEE = sys.argv[1:4]
lig = ['fichier\ttaille_annoncee\ttaille_recue\tsha256\tlignes_lues']
for e in sorted(glob.glob(os.path.join(ENTREE, f'A{ANNEE}??.entetes'))):
    base = e[:-len('.entetes')]
    lu = lambda x: open(f'{base}.{x}', encoding='utf-8', errors='replace').read()
    annonce = [l for l in lu('entetes').splitlines() if l.lower().startswith('content-length')][-1]
    annonce = re.sub(r'\D', '', annonce)
    recu = re.sub(r'\D', '', lu('octets'))
    n = re.search(r'lignes lues : (\d+)', lu('journal')).group(1)
    lig.append('\t'.join([os.path.basename(base) + '.csv.gz', annonce, recu, lu('sha256').strip(), n]))
open(os.path.join(SORTIE, f'fichiers-{ANNEE}.tsv'), 'w', encoding='utf-8').write('\n'.join(lig) + '\n')
