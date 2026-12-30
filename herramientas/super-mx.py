#!/usr/bin/env python3
"""Resume «Quién es Quién en los Precios» de Profeco para mx/super.html.

Uso: python3 herramientas/super-mx.py <carpeta con los CSV del año> <carpeta de salida> [carpeta con la salida anterior]
     python3 herramientas/super-mx.py --archivo     muestra la dirección del archivo del año más nuevo

Profeco publica una vez por mes, con uno a dos meses de atraso. Se usan las dos últimas quincenas juntas.
De cada cadena y ciudad queda el precio del medio (mediana). La salida tiene la misma forma que la de changuito.py.
"""
import collections, csv, glob, hashlib, json, os, re, statistics, sys, unicodedata, urllib.request
from multiprocessing import Pool

SITIO = 'https://datos.profeco.gob.mx/'
CATALOGOS = {'basicos', 'frutas y legumbres', 'pacic', 'pescados y mariscos'}
NOMBRES = {'Hipermercado Soriana': 'Soriana Híper', 'Mega Soriana': 'Soriana Mega', 'Soriana Super': 'Soriana Súper', 'Mercado Soriana': 'Soriana Mercado',
           'Wal-mart': 'Walmart', 'Wal-mart Express': 'Walmart Express', 'H.e.b.': 'H-E-B', 'Superissste': 'SuperISSSTE', 'U.n.a.m.': 'Tienda UNAM',
           'Fresko la Comer': 'Fresko', 'Ley': 'Casa Ley', 'Super Chedraui': 'Súper Chedraui', 'S Mart': 'S-Mart', 'Alsuper Fresh Market': 'Alsuper',
           'Super Aki': 'Súper Akí', 'Super Aki Xtra': 'Súper Akí Xtra', 'Supermercado Gonzalez': 'Supermercado González', 'Farmacia Guadalajara': 'Farmacia Guadalajara'}
# Los municipios de una misma mancha urbana van juntos: con uno o dos supermercados por municipio no hay qué comparar
CIUDADES = {('Quintana Roo', 'Benito Juárez'): 'Cancún', ('Quintana Roo', 'Solidaridad'): 'Playa del Carmen', ('Tabasco', 'Centro'): 'Villahermosa',
            ('Chihuahua', 'Juárez'): 'Ciudad Juárez', ('Querétaro', 'Santiago de Querétaro'): 'Querétaro', ('Guerrero', 'Acapulco de Juárez'): 'Acapulco',
            ('Hidalgo', 'Pachuca de Soto'): 'Pachuca', ('Estado de México', 'Toluca'): 'Toluca y Metepec', ('Estado de México', 'Metepec'): 'Toluca y Metepec',
            ('Estado de México', 'Lerma'): 'Toluca y Metepec', ('Veracruz', 'Boca del Río'): 'Veracruz y Boca del Río', ('Veracruz', 'Veracruz'): 'Veracruz y Boca del Río'}
METRO = {'Ciudad de México': 'Ciudad de México', 'Estado de México': 'Valle de México (Estado de México)', 'Nuevo León': 'Monterrey', 'Jalisco': 'Guadalajara',
         'Oaxaca': 'Oaxaca', 'Zacatecas': 'Zacatecas', 'Tlaxcala': 'Tlaxcala'}
MIN_PRODUCTOS = 200


def llano(s):
    return re.sub(r'\s+', ' ', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()).strip()


def clave(prod, pres, marca):
    return hashlib.sha1('|'.join(map(llano, (prod, pres, marca))).encode()).hexdigest()[:8]


def zona(est, mun):
    return CIUDADES.get((est, mun)) or METRO.get(est) or mun


def leer(archivo):
    """Una quincena: {(ciudad, cadena, producto): [precios]}, nombres y sucursales."""
    precios, nombres, suc = collections.defaultdict(list), {}, collections.defaultdict(set)
    with open(archivo, encoding='utf-8-sig', errors='replace', newline='') as f:
        r = csv.reader(f)
        col = {c: i for i, c in enumerate(next(r))}
        P, R, M, K, V, C, G, N, E, U = (col[c] for c in ('producto', 'presentacion', 'marca', 'catalogo', 'precio', 'cadena_comercial', 'giro', 'nombre_comercial', 'estado', 'municipio'))
        ids, cats = {}, {}
        for x in r:
            if len(x) != len(col) or not x[G].startswith('Supermercado'):
                continue
            if x[K] not in cats:
                cats[x[K]] = llano(x[K]) in CATALOGOS
            if not cats[x[K]]:
                continue
            try:
                v = float(x[V])
            except ValueError:
                continue
            t = (x[P], x[R], x[M])
            i = ids.get(t)
            if i is None:
                i = ids[t] = clave(*t)
                nombres[i] = t
            z = zona(x[E], x[U])
            if v > 0:
                precios[z, x[C], i].append(v)
                suc[z, x[C]].add(x[N])
    return archivo, dict(precios), nombres, dict(suc)


def prolijo(t, largo=False):
    prod, pres, marca = (re.sub(r'\s+', ' ', x).strip(' .') for x in t)
    prod = re.sub(r'\bP/\s*', 'para ', prod, flags=re.I)
    prod = prod[:1].upper() + prod[1:].lower()
    prod = {'Carne res': 'Carne de res', 'Carne cerdo': 'Carne de cerdo', 'Carne pollo': 'Pollo', 'Jabon de pasta': 'Jabón de lavandería', 'Yoghurt': 'Yogur'}.get(prod, prod)
    if llano(marca) in ('s/m', 'sin marca', ''):
        marca = ''
    marca = re.sub(r'(?<=\d)_(?=\d)', '-', marca).replace('. ', ' ')
    pres = re.sub(r'(\d)\s*Kgs?\b\.?', r'\1 kg', pres, flags=re.I)
    pres = re.sub(r'(\d)\s*Grs?\b\.?', r'\1 g', pres, flags=re.I)
    pres = re.sub(r'(\d)\s*Mls?\b\.?', r'\1 ml', pres, flags=re.I)
    pres = re.sub(r'(\d)\s*Lts?\b\.?', r'\1 L', pres, flags=re.I)
    pres = re.sub(r'\bC/\s*', 'con ', pres, flags=re.I)
    pres = re.sub(r'^1 kg\.? Granel\b\.?', '1 kg.', pres, flags=re.I)
    pres = re.sub(r'\bNo\.\s*(\d)', r'nº \1', pres, flags=re.I)
    if not marca and not largo:  # a granel la fuente junta sinónimos: «Falda o Para Deshebrar o Deshebrada»
        pres = '. '.join(re.split(r'\s+o\s+|/', x)[0] for x in re.split(r'\.\s+', pres))
    pres = re.sub(r'\b\w+', lambda m: m[0] if m[0] == 'L' else m[0].lower(), pres)
    pres = ', '.join(x.strip(' .') for x in re.split(r'\.\s+', pres) if x.strip(' .'))
    pres = re.sub(r'^1 kg, (.*)$', r'\1, 1 kg', pres)
    return (prod + (' ' + marca if marca else '') + (', ' + pres if pres else ''))[:120]


def quincena(archivo):
    m = re.search(r'(\d\d)-(\d{4})_Q([12])', os.path.basename(archivo))
    return m and (int(m[2]), int(m[1]), int(m[3]))


def resumir(carpeta, salida, anterior=None):
    archivos = sorted((a for a in glob.glob(os.path.join(carpeta, '**', '*.csv'), recursive=True) if quincena(a)), key=quincena)
    aqui = os.path.dirname(os.path.abspath(__file__))
    canastas = json.load(open(os.path.join(aqui, 'super-mx-canastas.json'), encoding='utf-8'))
    for c in canastas:
        c['productos'] = [[clave(*p[0].split(' | ')), p[1]] for p in c['productos']]
    viejo = None
    if anterior and os.path.exists(os.path.join(anterior, 'super', 'catalogo.json')):
        viejo = json.load(open(os.path.join(anterior, 'super', 'catalogo.json'), encoding='utf-8'))
    dia = lambda a: '{:04d}-{:02d}-{}'.format(*quincena(a)[:2], '15' if quincena(a)[2] == 1 else '28')
    historia = {f: v for f, v in (viejo['historia'] if viejo else [])}
    ultimos = archivos[-2:]
    hacer = [a for a in archivos if a in ultimos or dia(a) not in historia]

    precios, nombres, suc, fijos = collections.defaultdict(list), {}, collections.defaultdict(set), dict(canastas[0]['productos'])
    with Pool(min(4, os.cpu_count() or 1)) as pool:
        for a, p, n, s in pool.imap(leer, hacer, 1):
            # Evolución: la primera canasta con la mediana del país; una quincena sin algún producto no entra
            pais = collections.defaultdict(list)
            for (_, _, i), v in p.items():
                if i in fijos:
                    pais[i] += v
            if len(pais) == len(fijos):
                historia[dia(a)] = round(sum(statistics.median(pais[i]) * c for i, c in fijos.items()), 1)
            if a in ultimos:
                nombres.update(n)
                for k, v in p.items():
                    precios[k] += v
                for k, v in s.items():
                    suc[k] |= v

    por_prod = collections.defaultdict(list)
    for (z, c, i), v in precios.items():
        por_prod[i].append((c, statistics.median(v)))
    media = {i: statistics.median(p for _, p in l) for i, l in por_prod.items()}
    cadenas = {i: len({c for c, _ in l}) for i, l in por_prod.items()}
    ids = sorted((i for i in por_prod if cadenas[i] >= 3 and len(por_prod[i]) >= 8), key=lambda i: (-len(por_prod[i]), i))
    lugar = {i: k for k, i in enumerate(ids)}
    datos = collections.defaultdict(dict)
    for (z, c, i), v in precios.items():
        k, p = lugar.get(i), statistics.median(v)
        if k is not None and 0.4 <= p / media[i] <= 2.5:  # más lejos suele ser un error de captura
            datos[z].setdefault(c, [0] * len(ids))[k] = round(p, 2)
    datos = {z: {c: l for c, l in d.items() if len(l) - l.count(0) >= MIN_PRODUCTOS} for z, d in datos.items()}
    datos = {z: d for z, d in datos.items() if len(d) >= 3}
    if len(datos) < 20 or len(ids) < 800 or (viejo and len(ids) < 0.6 * len(viejo['productos'])):
        sys.exit(f'Datos incompletos: {len(datos)} ciudades, {len(ids)} productos. No se publica.')
    faltan = [i for c in canastas for i, _ in c['productos'] if i not in lugar]
    if faltan:
        print('Aviso: productos de las listas armadas que ya no están:', faltan)

    fecha = dia(ultimos[-1])
    os.makedirs(os.path.join(salida, 'super'), exist_ok=True)
    guardar = lambda n, d: json.dump(d, open(os.path.join(salida, 'super', n), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    zid = lambda z: re.sub(r'[^a-z]+', '-', llano(z)).strip('-')
    corto = {i: prolijo(nombres[i]) for i in ids}
    veces = collections.Counter(corto.values())
    corto = {i: n if veces[n] == 1 else prolijo(nombres[i], True) for i, n in corto.items()}
    guardar('catalogo.json', {
        'fecha': fecha, 'zonas': [[zid(z), z] for z in sorted(datos, key=llano)], 'productos': [[i, corto[i]] for i in ids],
        'canastas': [{'id': c['id'], 'nombre': c['nombre'], 'productos': [p for p in c['productos'] if p[0] in lugar]} for c in canastas],
        'historia': sorted(historia.items())[-60:]})
    for z, d in datos.items():
        guardar(f'zona-{zid(z)}.json', {'fecha': fecha, 'leyendas': [], 'tiendas': [
            {'id': re.sub(r'[^a-z]+', '-', llano(c)), 'nombre': NOMBRES.get(c, c), 'sucursales': len(suc[z, c]), 'precios': l, 'ofertas': {}} for c, l in sorted(d.items())]})
    print(fecha, len(ids), 'productos,', len(datos), 'ciudades,', len(historia), 'quincenas de historia')


def archivo():
    with urllib.request.urlopen(SITIO + 'index.php', timeout=60) as r:
        return SITIO + max(re.findall(r'docs/qqp/20\d\d\.rar', r.read().decode('utf-8', 'replace')))


if __name__ == '__main__':
    if sys.argv[1:] == ['--archivo']:
        print(archivo())
    else:
        resumir(*sys.argv[1:4])
