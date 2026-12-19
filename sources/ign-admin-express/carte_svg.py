# Usage : python3 -I carte_svg.py fichier.gpkg sortie_dir tolerance_m
# Lit les couches departement et region d'un GeoPackage (WKB), simplifie (Douglas-Peucker),
# quantifie au km près et écrit un SVG + un JSON {code: chemin}. Mesure les tailles.
import sqlite3, struct, sys, json, os, math
gpkg, out, tol = sys.argv[1], sys.argv[2], float(sys.argv[3])
os.makedirs(out, exist_ok=True)
db = sqlite3.connect(gpkg)
tabs = [r[0] for r in db.execute("select table_name from gpkg_contents")]
srs = dict(db.execute("select table_name, srs_id from gpkg_geometry_columns"))
def wkb_polys(b):
    # en-tête GPKG
    flags = b[3]; env = (flags >> 1) & 7; n = {0:0,1:32,2:48,3:48,4:64}[env]
    w = memoryview(b)[8+n:]
    pos = 0
    def rd(fmt, le):
        nonlocal pos
        s = struct.calcsize(fmt); v = struct.unpack(('<' if le else '>') + fmt, w[pos:pos+s]); pos += s; return v
    def geom():
        nonlocal pos
        le = w[pos] == 1; pos += 1
        t, = rd('I', le); t %= 1000
        if t == 3:
            nr, = rd('I', le); rings = []
            for _ in range(nr):
                np_, = rd('I', le); rings.append([rd('dd', le) for _ in range(np_)])
            return [rings]
        if t == 6:
            ng, = rd('I', le); ps = []
            for _ in range(ng): ps += geom()
            return ps
        raise ValueError(t)
    return geom()
def dp(pts, eps):
    if len(pts) < 3: return pts
    keep = [False]*len(pts); keep[0] = keep[-1] = True; st = [(0, len(pts)-1)]
    while st:
        a, b = st.pop(); ax, ay = pts[a]; bx, by = pts[b]; dx, dy = bx-ax, by-ay; L = math.hypot(dx, dy) or 1e-9
        m, im = -1, -1
        for i in range(a+1, b):
            d = abs(dy*(pts[i][0]-ax) - dx*(pts[i][1]-ay)) / L if L > 1e-6 else math.hypot(pts[i][0]-ax, pts[i][1]-ay)
            if d > m: m, im = d, i
        if m > eps: keep[im] = True; st += [(a, im), (im, b)]
    return [p for p, k in zip(pts, keep) if k]
DROM = {'971': (-61.55, 16.2, 0), '972': (-61.0, 14.65, 1), '973': (-53.0, 4.0, 2), '974': (55.5, -21.1, 3), '976': (45.15, -12.8, 4)}
DROM_REG = {'01': '971', '02': '972', '03': '973', '04': '974', '06': '976'}
ECH_DROM = {0: 1.0, 1: 1.0, 2: 0.25, 3: 1.0, 4: 1.0}
def proj(code):
    if code in DROM:
        lo0, la0, k = DROM[code]; e = ECH_DROM[k]
        ox, oy = -560 + 0, 60 - 130 * k   # encarts empilés à gauche, en km
        return lambda lo, la: (ox + e * (lo - lo0) * 111.32 * math.cos(math.radians(la0)), oy + e * (la - la0) * 110.57)
    return lambda lo, la: ((lo - 2.5) * 111.32 * math.cos(math.radians(46.5)), (la - 46.5) * 110.57)
def layer(name, code):
    res = {}
    for row in db.execute(f"select {code}, nom, geom from '{name}'"):
        f = proj(DROM_REG.get(row[0], row[0]) if name == 'region' else row[0])
        res[row[0]] = (row[1], [[[f(x, y) for x, y in ring] for ring in poly] for poly in wkb_polys(row[2])])
    return res
print('tables', tabs, srs)
dep = layer('departement', 'insee_dep') if 'departement' in tabs else None
reg = layer('region', 'insee_reg') if 'region' in tabs else None
def chemin(polys, ech):
    s = []
    for poly in polys:
        for ring in poly:
            r = dp(ring, tol)
            q = []
            for x, y in r:
                p = (round(x/ech), round(-y/ech))
                if not q or q[-1] != p: q.append(p)
            if len(q) < 4: continue
            s.append('M' + ' '.join(f'{x},{y}' for x, y in q) + 'Z')
    return ''.join(s)
ech = 1.0  # 1 unité = 1 km
for nom, L in (('departements', dep), ('regions', reg)):
    if not L: continue
    d = {k: {'nom': v[0], 'd': chemin(v[1], ech)} for k, v in L.items()}
    js = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    open(f'{out}/{nom}.json', 'w').write(js)
    print(nom, len(d), 'objets', len(js.encode()), 'octets')

# aperçu SVG
for nom in ('departements', 'regions'):
    d = json.load(open(f'{out}/{nom}.json'))
    paths = ''.join(f'<path d="{v["d"]}" fill="#cfe0f0" stroke="#345" stroke-width="0.8"><title>{v["nom"]}</title></path>' for v in d.values())
    open(f'{out}/{nom}.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-620 -560 1250 1150">{paths}</svg>')
