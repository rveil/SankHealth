# Lecture du reste à charge après AMC (non étiqueté) dans le graphique 1 de la
# fiche 15 (p. 112 de l'ouvrage, p. 11 du PDF « CS26 - Fiches 14-15-16 »).
# Échelle étalonnée sur les segments étiquetés (financement de l'AMO) ;
# contrôle : chaque segment étiqueté est retrouvé à 0,03 point près.
# Usage : python3 -I extraire-fiche15-graphique1.py <PDF des fiches 14 à 16>
import sys, collections
import pdfplumber
pg = pdfplumber.open(sys.argv[1]).pages[10]
YAX = 266.1
w = pg.extract_words()
cats = sorted([x for x in w if x['text'] in ['Ensemble'] + [f'D{i}' for i in range(1, 11)] and abs(x['top'] - YAX) < 3], key=lambda x: x['x0'])
centres = [((c['x0'] + c['x1']) / 2, c['text']) for c in cats]
NOM = {'(0.41, 0.0, 1.0, 0.0)': 'rac', '(1.0, 0.96, 0.0, 0.22)': 'primes', '(0.96, 0.04, 0.39, 0.07)': 'amo'}
h = collections.defaultdict(dict)
for r in pg.rects:
    if 100 < r['top'] < YAX and r['width'] < 40 and r['height'] > 0.2:
        c = min(centres, key=lambda k: abs(k[0] - (r['x0'] + r['width'] / 2)))
        h[c[1]][NOM[str(r.get('non_stroking_color'))]] = r['height']
AMO = {'Ensemble': 11.1, 'D1': 9.0, 'D2': 8.5, 'D3': 9.1, 'D4': 9.5, 'D5': 10.0, 'D6': 10.5, 'D7': 11.0, 'D8': 11.8, 'D9': 12.4, 'D10': 12.6}
ech = sum(h[k]['amo'] for k in AMO) / sum(AMO.values())
print('categorie;amo;primes;rac_amc')
for k in AMO: print(f"{k};{h[k]['amo'] / ech:.2f};{h[k]['primes'] / ech:.2f};{h[k]['rac'] / ech:.2f}")
