#!/usr/bin/env python3
"""Resume los precios de gasolina que publica cada día la CNE de México para mx/gasolina.html.

Uso: python3 herramientas/gasolina-mx.py <places.xml> <prices.xml> <carpeta de salida> [carpeta con la salida anterior]

Lo corre todos los días .github/workflows/mexico.yml, que deja la salida en la rama "datos-mx".
Salida: gasolina.json (promedios, estados, ciudades, historia) y un archivo por cuadro de 1° x 1° (g/19_-100.json) con sus gasolineras.
La fuente no trae estado, municipio ni marca: el estado sale de la localidad más cercana (GeoNames, mx-ciudades.json).
"""
import collections, datetime, hashlib, json, math, os, re, statistics, sys, unicodedata
import xml.etree.ElementTree as ET

ESTADOS = {'01': 'Aguascalientes', '02': 'Baja California', '03': 'Baja California Sur', '04': 'Campeche', '05': 'Chiapas', '06': 'Chihuahua',
           '07': 'Coahuila', '08': 'Colima', '09': 'Ciudad de México', '10': 'Durango', '11': 'Guanajuato', '12': 'Guerrero', '13': 'Hidalgo',
           '14': 'Jalisco', '15': 'Estado de México', '16': 'Michoacán', '17': 'Morelos', '18': 'Nayarit', '19': 'Nuevo León', '20': 'Oaxaca',
           '21': 'Puebla', '22': 'Querétaro', '23': 'Quintana Roo', '24': 'San Luis Potosí', '25': 'Sinaloa', '26': 'Sonora', '27': 'Tabasco',
           '28': 'Tamaulipas', '29': 'Tlaxcala', '30': 'Veracruz', '31': 'Yucatán', '32': 'Zacatecas'}
TIPOS = ('regular', 'premium', 'diesel')
CORTAS = {'de', 'del', 'la', 'las', 'los', 'el', 'y', 'e', 'en'}


def km(a, b, c, d):
    p = math.pi / 180
    h = math.sin((c - a) * p / 2) ** 2 + math.cos(a * p) * math.cos(c * p) * math.sin((d - b) * p / 2) ** 2
    return 12742 * math.asin(math.sqrt(h))


def prolijo(s):
    s = re.sub(r'\s+', ' ', s).strip(' .,')
    # Fuera la forma legal: «SA de CV», «S. de R.L. de C.V.», «SAPI»...
    s = re.sub(r'[\s,]+sociedad an[oó]nima.*$', '', s, flags=re.I)
    s = re.sub(r'[\s,.]+S\.?\s*A\.?\s*(P\.?\s*I\.?\s*)?DE\s*C\.?\s*V\b.*$', '', s, flags=re.I)
    s = re.sub(r'[\s,]+S\.?\s*(A\.?\s*P\.?\s*I\.?|A\.?|(DE\s*)?R\.?\s*L\.?|P\.?\s*R\.?\s*(DE\s*)?R\.?\s*L\.?)(\s*DE\s*C\.?\s*V\.?)?$', '', s, flags=re.I)
    pal = [w.lower() if i and w.lower() in CORTAS else w if re.search(r'[\d.&]', w) or (len(w) <= 3 and not re.search('[aeiouáéíóú]', w, re.I)) else w.capitalize()
           for i, w in enumerate(s.split(' '))]
    return ' '.join(pal)[:70]


def leer(lugares, precios):
    donde = {}
    for p in ET.parse(lugares).getroot().iter('place'):
        try:
            lon, lat = float(p.findtext('location/x')), float(p.findtext('location/y'))
        except (TypeError, ValueError):
            continue
        if 14 < lat < 33 and -119 < lon < -86:
            donde[p.get('place_id')] = (prolijo(p.findtext('name') or 'Gasolinera'), round(lat, 5), round(lon, 5))
    vistos = collections.defaultdict(lambda: collections.defaultdict(set))
    for p in ET.parse(precios).getroot().iter('place'):
        for g in p.iter('gas_price'):
            try:
                v = float(g.text)
            except (TypeError, ValueError):
                continue
            if g.get('type') in TIPOS and v > 0:
                vistos[p.get('place_id')][g.get('type')].add(v)
    # Un precio muy lejos del resto es un error de carga; si una estación da dos distintos, no se sabe cuál vale
    medio = {t: statistics.median([v for e in vistos.values() for v in e.get(t, ())] or [0]) for t in TIPOS}
    sal = []
    for i, e in vistos.items():
        pr = [next(iter(e[t])) if len(e.get(t, ())) == 1 and 0.75 <= next(iter(e[t])) / medio[t] <= 1.35 else 0 for t in TIPOS]
        if i in donde and any(pr):
            sal.append([*donde[i], *pr])
    return sorted(sal, key=lambda x: x[1:3])


def resumir(lugares, precios, salida, anterior=None):
    est = leer(lugares, precios)
    ciudades = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mx-ciudades.json'), encoding='utf-8'))
    cuadro = collections.defaultdict(list)
    for c in ciudades:
        cuadro[math.floor(c[2] * 2), math.floor(c[3] * 2)].append(c)
    vecinas = lambda lat, lon: (c for i in (-1, 0, 1) for j in (-1, 0, 1) for c in cuadro.get((math.floor(lat * 2) + i, math.floor(lon * 2) + j), ()))
    por_estado, con = collections.defaultdict(list), set()
    for e in est:
        l = [(km(e[1], e[2], c[2], c[3]), c) for c in vecinas(e[1], e[2])]
        if l:
            por_estado[min(l, key=lambda x: x[0])[1][1]].append(e)
            con.update((c[0], c[1], c[2], c[3]) for d, c in l if d <= 8)

    viejo = None
    if anterior and os.path.exists(os.path.join(anterior, 'gasolina.json')):
        viejo = json.load(open(os.path.join(anterior, 'gasolina.json'), encoding='utf-8'))
    # Mejor dejar lo de ayer que publicar un día incompleto
    if len(est) < 8000 or len(por_estado) < 32 or (viejo and len(est) < 0.7 * viejo['total']):
        sys.exit(f'Datos incompletos: {len(est)} gasolineras, {len(por_estado)} estados. No se publica.')

    def cifras(l):
        r = []
        for i in (3, 4, 5):
            v = [e[i] for e in l if e[i]]
            r.append([round(statistics.mean(v), 2), min(v), max(v), len(v)] if v else None)
        return r
    # La fuente no dice de qué día es: si es idéntica a la última, los precios siguen siendo los de aquel día
    huella = hashlib.sha256(json.dumps(est).encode()).hexdigest()[:16]
    hoy = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=6)).date().isoformat()
    fecha = viejo['fecha'] if viejo and viejo['huella'] == huella else hoy
    nacional = cifras(est)
    historia = sorted([h for h in (viejo['historia'] if viejo else []) if h[0] != fecha] + [[fecha, *(x[0] if x else 0 for x in nacional)]])[-400:]

    llano = lambda s: unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()
    lista, ya = [], set()
    for n, z, lat, lon, _ in ciudades:  # vienen de mayor a menor
        n = 'Ciudad de México' if n == 'Mexico City' else n
        if ((n, z, lat, lon) in con or n == 'Ciudad de México') and (llano(n), z) not in ya:
            ya.add((llano(n), z)); lista.append([n, z, round(lat, 3), round(lon, 3)])

    os.makedirs(os.path.join(salida, 'g'), exist_ok=True)
    guardar = lambda n, d: json.dump(d, open(os.path.join(salida, n), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    baldosas = collections.defaultdict(list)
    for e in est:
        baldosas[f'{math.floor(e[1])}_{math.floor(e[2])}'].append(e)
    for k, l in baldosas.items():
        guardar(f'g/{k}.json', l)
    guardar('gasolina.json', {'fecha': fecha, 'huella': huella, 'total': len(est), 'nacional': nacional, 'cuadros': sorted(baldosas),
                              'estados': [[z, ESTADOS[z], *cifras(l)] for z, l in sorted(por_estado.items())], 'ciudades': lista, 'historia': historia})
    print(fecha, len(est), 'gasolineras,', len(baldosas), 'cuadros,', len(lista), 'ciudades,', 'promedios:', [x and x[0] for x in nacional])


if __name__ == '__main__':
    resumir(*sys.argv[1:5])
