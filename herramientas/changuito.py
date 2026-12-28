#!/usr/bin/env python3
"""Resume los precios de supermercados que publica el Estado (SEPA, CC BY 4.0) para ar/changuito.html.

Uso: python3 herramientas/changuito.py <zip del día> <carpeta de salida> [carpeta con la salida anterior]
     python3 herramientas/changuito.py --url      muestra la dirección del archivo más nuevo

Lo corre todos los días .github/workflows/changuito.yml, que deja la salida en la rama "datos".
De cada cadena y zona queda el precio de lista más repetido entre sus sucursales.
"""
import collections, csv, io, json, os, re, statistics, sys, unicodedata, urllib.request, zipfile
from multiprocessing import Pool

API = 'https://datos.produccion.gob.ar/api/3/action/package_show?id=sepa-precios'
# (comercio, bandera): (id, nombre). Quedan afuera estaciones de servicio, farmacias y Unicoop (datos de 2025).
TIENDAS = {
    ('10', '1'): ('carrefour', 'Carrefour Híper'), ('10', '2'): ('market', 'Carrefour Market'),
    ('10', '3'): ('express', 'Carrefour Express'), ('10', '4'): ('maxi', 'Carrefour Maxi'),
    ('15', '1'): ('dia', 'Día'), ('9', '3'): ('jumbo', 'Jumbo'), ('9', '2'): ('disco', 'Disco'), ('9', '1'): ('vea', 'Vea'),
    ('11', '1'): ('changomas', 'ChangoMás'), ('11', '2'): ('changomas', 'ChangoMás'), ('11', '3'): ('changomas', 'ChangoMás'),
    ('11', '4'): ('changomas', 'ChangoMás'), ('11', '5'): ('changomas', 'ChangoMás'),
    ('2', '1'): ('anonima', 'La Anónima'), ('13', '1'): ('obrera', 'Cooperativa Obrera'), ('21', '1'): ('toledo', 'Toledo'),
    ('5', '1'): ('california', 'California'), ('8', '1'): ('mariano', 'Mariano Max'),
    ('12', '1'): ('coto', 'Coto'),  # hoy no figura; si vuelve a informar, aparece solo
}
GRUPO = {'market': 'carrefour', 'express': 'carrefour', 'maxi': 'carrefour', 'disco': 'jumbo', 'vea': 'jumbo'}
ZONAS = {'C': 'Ciudad de Buenos Aires', 'GBA': 'Gran Buenos Aires y La Plata', 'B': 'Buenos Aires, resto de la provincia',
         'K': 'Catamarca', 'H': 'Chaco', 'U': 'Chubut', 'X': 'Córdoba', 'W': 'Corrientes', 'E': 'Entre Ríos', 'P': 'Formosa',
         'Y': 'Jujuy', 'L': 'La Pampa', 'F': 'La Rioja', 'M': 'Mendoza', 'N': 'Misiones', 'Q': 'Neuquén', 'R': 'Río Negro',
         'A': 'Salta', 'J': 'San Juan', 'D': 'San Luis', 'Z': 'Santa Cruz', 'S': 'Santa Fe', 'G': 'Santiago del Estero',
         'V': 'Tierra del Fuego', 'T': 'Tucumán'}
NOMBRES = ['changomas', 'anonima', 'carrefour', 'market', 'jumbo', 'vea', 'disco', 'obrera', 'dia']  # de quién se toma el nombre
MIN_CADENAS = 3


def zona(prov, lat, lon):
    z = prov.replace('AR-', '')
    if z == 'B':
        try:
            if -35.1 < float(lat) < -34.2 and -59.0 < float(lon) < -57.75:
                return 'GBA'
        except ValueError:
            pass
    return z if z in ZONAS else None


def leer(args):
    """Un comercio: precios y ofertas repetidos por tienda, zona y producto."""
    archivo, nombre = args
    with zipfile.ZipFile(archivo) as grande:
        z = zipfile.ZipFile(io.BytesIO(grande.read(nombre)))
    dentro = {n.split('/')[-1].lower(): n for n in z.namelist()}
    filas = lambda a: csv.reader(io.TextIOWrapper(z.open(dentro[a]), encoding='utf-8-sig', errors='replace', newline=''),
                                 delimiter='|', quoting=csv.QUOTE_NONE)
    suc, cuantas = {}, collections.Counter()
    for r in filas('sucursales.csv'):
        t = len(r) > 13 and TIENDAS.get((r[0], r[1]))
        zn = t and zona(r[13].strip(), r[7], r[8])
        if zn:
            suc[r[0], r[1], r[2]] = (t[0], zn)
            cuantas[t[0], zn] += 1
    precios, ofertas = collections.defaultdict(collections.Counter), collections.defaultdict(collections.Counter)
    nombres = {}
    for r in filas('productos.csv'):
        if len(r) < 13 or r[4].strip() != '1':
            continue
        s = suc.get((r[0], r[1], r[2]))
        ean = r[3].lstrip('0')
        if not s or len(ean) < 8:
            continue
        try:
            p = float(r[9])
        except ValueError:
            continue
        if p <= 1:
            continue
        k = s + (ean,)
        precios[k][p] += 1
        if len(r) > 14 and r[13].strip():
            try:
                o = float(r[13])
            except ValueError:
                o = 0
            if 0 < o < p:
                ofertas[k][o, r[14].strip()] += 1
        nombres.setdefault((ean, s[0]), (r[5], r[6], r[7], r[8]))
    # Una oferta cuenta si está en la mitad o más de las sucursales
    sal = {}
    for k, c in precios.items():
        o = ofertas.get(k)
        sal[k] = (c.most_common(1)[0][0], o.most_common(1)[0][0] if o and sum(o.values()) * 2 >= sum(c.values()) else None)
    return sal, nombres, cuantas


def simple(s):
    return unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()


def prolijo(d):
    nombre, cant, uni, marca = (x.strip() for x in d)
    nombre = re.sub(r'\s+', ' ', nombre)
    if len(marca) > 1 and not set(simple(marca).split()) & set(re.split(r'\W+', simple(nombre))) and simple(marca) not in ('s/m', 'sin marca'):
        nombre += ' ' + marca
    if not re.search(r'\d', nombre) and uni.lower() not in ('unidad', 'ea', 'un', ''):
        try:
            n = float(cant)
            nombre += f' {n:g} {uni.lower()}' if n >= 1 else f' {n * 1000:g} ' + {'kg': 'g', 'l': 'ml', 'lt': 'ml'}[uni.lower()]
        except (ValueError, KeyError):
            pass
    pal = [w.lower() if re.search(r'\d', w) or w.lower() in ('de', 'con', 'sin', 'y', 'para', 'en', 'la', 'el', 'x', 'a', 'al', 'del') else w.capitalize() for w in nombre.split(' ')]
    n = ' '.join(pal)
    return n[:1].upper() + n[1:]


def resumir(archivo, salida, anterior=None):
    with zipfile.ZipFile(archivo) as z:
        internos = [n for n in z.namelist() if n.endswith('.zip')]
    fecha = re.search(r'\d{4}-\d\d-\d\d', internos[0]).group()
    precios, nombres, cuantas = {}, {}, collections.Counter()
    with Pool() as pool:
        for p, n, c in pool.imap_unordered(leer, [(archivo, n) for n in internos], 1):
            precios.update(p); nombres.update(n); cuantas.update(c)

    por_ean = collections.defaultdict(list)
    for (t, zn, ean), (p, _) in precios.items():
        por_ean[ean].append((t, p))
    media, cadenas = {}, {}
    for ean, l in por_ean.items():
        cadenas[ean] = len({GRUPO.get(t, t) for t, _ in l})
        por_t = collections.defaultdict(list)
        for t, p in l:
            por_t[t].append(p)
        media[ean] = statistics.median(statistics.median(v) for v in por_t.values())
    canastas = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'changuito-canastas.json'), encoding='utf-8'))
    fijos = {e for c in canastas for e, *_ in c['productos']}
    eans = sorted((e for e in por_ean if cadenas[e] >= MIN_CADENAS or e in fijos), key=lambda e: (-cadenas[e], -len(por_ean[e]), e))
    lugar = {e: i for i, e in enumerate(eans)}

    def nombre(e):
        for t in NOMBRES:
            if (e, t) in nombres:
                return prolijo(nombres[e, t])
        return prolijo(next(v for (x, _), v in nombres.items() if x == e))

    orden = list(dict.fromkeys(t for t, _ in TIENDAS.values()))
    titulo = dict(TIENDAS.values())
    datos = {}
    for (t, zn, ean), (p, o) in precios.items():
        i = lugar.get(ean)
        # Un precio muy lejos del resto suele ser un error de carga
        if i is None or not 0.5 <= p / media[ean] <= 2:
            continue
        d = datos.setdefault(zn, {}).setdefault(t, ([0] * len(eans), {}))
        d[0][i] = round(p)
        if o:
            d[1][i] = o
    # Con menos de 200 productos no se puede comparar nada
    datos = {zn: {t: v for t, v in d.items() if len(v[0]) - v[0].count(0) >= 200} for zn, d in datos.items()}
    datos = {zn: d for zn, d in datos.items() if len(d) >= 2}

    viejo, historia = None, []
    if anterior and os.path.exists(os.path.join(anterior, 'catalogo.json')):
        viejo = json.load(open(os.path.join(anterior, 'catalogo.json'), encoding='utf-8'))
        historia = viejo['historia']
    grandes = {t for d in datos.values() for t in d}
    # Mejor dejar lo de ayer que publicar un día incompleto
    if len(grandes) < 6 or len(datos) < 15 or len(eans) < 4000 or (viejo and len(eans) < 0.6 * len(viejo['productos'])):
        sys.exit(f'Datos incompletos: {len(grandes)} cadenas, {len(datos)} zonas, {len(eans)} productos. No se publica.')

    # Evolución: costo de la primera canasta con el precio medio de cada producto; si falta uno, vale el último conocido
    medios = dict(viejo['medios']) if viejo else {}
    medios.update({e: round(media[e]) for e, *_ in canastas[0]['productos'] if e in media})
    if not any(e not in medios for e, *_ in canastas[0]['productos']):
        total = sum(medios[e] * n for e, n, *_ in canastas[0]['productos'])
        historia = sorted([h for h in historia if h[0] != fecha] + [[fecha, total]])[-400:]

    os.makedirs(salida, exist_ok=True)
    guardar = lambda n, d: json.dump(d, open(os.path.join(salida, n), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    guardar('catalogo.json', {
        'fecha': fecha, 'zonas': [[z, n] for z, n in ZONAS.items() if z in datos], 'productos': [[e, nombre(e)] for e in eans],
        'canastas': [{**c, 'productos': [[e, n] for e, n, *_ in c['productos'] if e in lugar]} for c in canastas],
        'historia': historia, 'medios': medios})
    for zn, d in datos.items():
        leyendas = {}
        guardar(f'zona-{zn}.json', {'fecha': fecha, 'tiendas': [
            {'id': t, 'nombre': titulo[t], 'sucursales': cuantas[t, zn], 'precios': d[t][0],
             'ofertas': {i: [round(o), leyendas.setdefault(l[:160], len(leyendas))] for i, (o, l) in d[t][1].items()}}
            for t in orden if t in d], 'leyendas': list(leyendas)})
    print(fecha, len(eans), 'productos,', len(datos), 'zonas,', 'cadenas:', ', '.join(sorted(grandes)))


def ultima():
    with urllib.request.urlopen(API, timeout=60) as r:
        rec = json.load(r)['result']['resources']
    return max((x for x in rec if re.search(r'/sepa_\w+\.zip$', x['url'])), key=lambda x: x['last_modified'])['url']


if __name__ == '__main__':
    if sys.argv[1:] == ['--url']:
        print(ultima())
    else:
        resumir(*sys.argv[1:4])
