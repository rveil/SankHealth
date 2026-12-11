# Lecture du graphique 3 de la fiche 29 (« DCSi en 2024 et 2025 », p. 187 de
# l'ouvrage, p. 189 du PDF) de « Les dépenses de santé en 2025 », édition 2026.
# Le graphique ne porte pas d'étiquettes : on lit la géométrie du PDF.
# Barres (2025) : rectangles pleins ; losanges (2024) : centre du tracé.
# Échelle : lignes de quadrillage tous les 3 points, 15 pt d'écart, zéro à y = 187,8.
# Usage : python3 -I extraire-fiche29-graphique3.py <PDF complet> > valeurs.csv
import sys, collections
import pdfplumber
pg = pdfplumber.open(sys.argv[1]).pages[188]
Y0, PX = 187.8, 5.0
g = collections.defaultdict(list)
for c in pg.chars:
    if 188 < c['top'] < 260: g[round(c['x0'])].append(c)
libelles = [(x, ''.join(c['text'] for c in sorted(l, key=lambda c: -c['top']))) for x, l in sorted(g.items()) if len(l) > 3]
def pays(cx):
    x, t = min(libelles, key=lambda l: abs(l[0] + 3 - cx))
    assert abs(x + 3 - cx) < 4, (cx, x, t)
    return t
res = collections.defaultdict(dict)
for r in pg.rects:
    if 92 < r['top'] < 188.5 and r['width'] < 6 and str(r.get('non_stroking_color')) == '(0.184, 0.251, 0.467)':
        res[pays(r['x0'] + r['width'] / 2)]['2025'] = round((Y0 - r['top']) / PX, 2)
for c in pg.curves:
    if 92 < c['top'] < 188.5 and c['x0'] < 400:
        res[pays((c['x0'] + c['x1']) / 2)]['2024'] = round((Y0 - (c['top'] + c['bottom']) / 2) / PX, 2)
print('pays;dcsi_pib_2024;dcsi_pib_2025')
for k, v in res.items(): print(f"{k};{v.get('2024', '')};{v.get('2025', '')}")
