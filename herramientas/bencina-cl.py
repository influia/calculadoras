#!/usr/bin/env python3
"""Resume los precios de Bencina en Línea (CNE de Chile) para cl/bencina.html.

Uso: python3 herramientas/bencina-cl.py <estaciones.json> <marcas.json> <carpeta de salida> [carpeta con la salida anterior]

Lo corre .github/workflows/chile.yml, que deja la salida en la rama "datos-cl".
Salida: bencina.json (promedios, regiones, comunas, historia) y un archivo por cuadro de 1° x 1° (g/-34_-71.json) con sus estaciones:
[marca, latitud, longitud, 5 precios, dirección, comuna, 5 días de antigüedad, máscara de «es el precio de autoservicio»].
"""
import collections, datetime, json, math, os, re, statistics, sys

REGIONES = {'Arica y Parinacota': 'Arica y Parinacota', 'Tarapacá': 'Tarapacá', 'Antofagasta': 'Antofagasta', 'Atacama': 'Atacama', 'Coquimbo': 'Coquimbo',
            'Valparaíso': 'Valparaíso', 'Metropolitana de Santiago': 'Metropolitana', 'Del Libertador Gral. Bernardo O’Higgins': "O'Higgins", 'Del Maule': 'Maule',
            'Ñuble': 'Ñuble', 'Del Biobío': 'Biobío', 'De la Araucanía': 'La Araucanía', 'De los Ríos': 'Los Ríos', 'De los Lagos': 'Los Lagos',
            'Aysén del Gral. Carlos Ibáñez del Campo': 'Aysén', 'Magallanes y de la Antártica Chilena': 'Magallanes'}
TIPOS = ('93', '95', '97', 'DI', 'KE')
VIEJO = 30  # días: un precio más viejo casi seguro ya cambió


def prolijo(s):
    s = re.sub(r'\s+', ' ', s or '').strip(' .,')
    if s.upper() != s:
        return s[:80]
    chicas = {'DE', 'DEL', 'LA', 'LAS', 'LOS', 'EL', 'Y', 'CON'}
    return ' '.join(w.lower() if i and w in chicas else w if re.search(r'\d', w) else w.capitalize() for i, w in enumerate(s.split(' ')))[:80]


def numero(s):
    try:
        return float(str(s).replace(',', '.'))
    except ValueError:
        return 0


def leer(estaciones, marcas, hoy):
    marca = {m['id']: m['nombre'].strip() for m in marcas}
    dato = lambda f: (hoy - datetime.date.fromisoformat(f['precio_fecha'][:10])).days if f.get('precio_fecha') else 999
    bruto = []
    for e in estaciones:
        lat, lon = numero(e['latitud']), numero(e['longitud'])
        if str(e.get('en_mantenimiento_bandera')) == '1' or e['region'] not in REGIONES or not (-56 < lat < -17 and (-76 < lon < -66 or -110 < lon < -109)):
            continue
        op = {}
        for f in e['combustibles']:
            t = f['nombre_corto']
            p, dias = numero(f['precio']), dato(f)
            if t.removeprefix('A') in TIPOS and str(f.get('suministra')) == '1' and p > 0 and dias <= VIEJO:
                op[t] = (p, max(0, dias))
        bruto.append((e, lat, lon, op))
    medio = {t: statistics.median([o[t][0] for *_, o in bruto if t in o]) for t in TIPOS}
    sal = []
    for e, lat, lon, op in bruto:
        precios, dias, mascara = [], [], 0
        for i, t in enumerate(TIPOS):
            # Un precio muy lejos del resto es un error de carga
            ok = lambda k: op.get(k) if k in op and 0.7 <= op[k][0] / medio[t] <= 1.4 else None
            auto, asistido = ok(t), ok('A' + t)
            v = min([x for x in (auto, asistido) if x], default=None)
            precios.append(round(v[0]) if v else 0); dias.append(v[1] if v else 0)
            if v and auto and asistido and auto[0] < asistido[0]:
                mascara |= 1 << i
        if any(precios):
            n = marca.get(e['marca'], '')
            n = 'Estación sin marca' if not n or 'sin bandera' in n.lower() else n.capitalize() if len(n) > 3 and n.upper() == n and ' ' not in n and '.' not in n else prolijo(n) if ' ' in n else n
            sal.append(([n, round(lat, 5), round(lon, 5), *precios, prolijo(e['direccion']), e['comuna'], dias, mascara], REGIONES[e['region']]))
    return sorted(sal, key=lambda x: x[0][1:3])


def resumir(estaciones, marcas, salida, anterior=None):
    abrir = lambda f: json.load(open(f, encoding='utf-8'))
    hoy = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=3)).date()
    est = leer(abrir(estaciones)['data'], abrir(marcas)['data'], hoy)
    regiones, comunas, baldosas = (collections.defaultdict(list) for _ in range(3))
    for e, r in est:
        regiones[r].append(e); comunas[e[9], r].append(e)
        baldosas[f'{math.floor(e[1])}_{math.floor(e[2])}'].append(e)
    viejo = None
    if anterior and os.path.exists(os.path.join(anterior, 'bencina.json')):
        viejo = abrir(os.path.join(anterior, 'bencina.json'))
    # Mejor dejar lo de ayer que publicar un día incompleto
    if len(est) < 1200 or len(regiones) < 16 or (viejo and len(est) < 0.7 * viejo['total']):
        sys.exit(f'Datos incompletos: {len(est)} estaciones, {len(regiones)} regiones. No se publica.')

    def cifras(l):
        r = []
        for i in range(3, 8):
            v = [e[i] for e in l if e[i]]
            r.append([round(statistics.mean(v)), min(v), max(v), len(v)] if v else None)
        return r
    todas, fecha = [e for e, _ in est], hoy.isoformat()
    nacional = cifras(todas)
    historia = sorted([h for h in (viejo['historia'] if viejo else []) if h[0] != fecha] + [[fecha, *(x[0] if x else 0 for x in nacional)]])[-400:]
    centro = lambda l, i: round(statistics.median(e[i] for e in l), 3)
    os.makedirs(os.path.join(salida, 'g'), exist_ok=True)
    guardar = lambda n, d: json.dump(d, open(os.path.join(salida, n), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    for k, l in baldosas.items():
        guardar(f'g/{k}.json', l)
    guardar('bencina.json', {'fecha': fecha, 'total': len(est), 'nacional': nacional, 'cuadros': sorted(baldosas),
                             'estados': [[r, r, *cifras(regiones[r])] for r in REGIONES.values()],
                             'ciudades': [[c, r, centro(l, 1), centro(l, 2)] for (c, r), l in sorted(comunas.items(), key=lambda x: -len(x[1]))], 'historia': historia})
    print(fecha, len(est), 'estaciones,', len(comunas), 'comunas,', 'promedios:', [x[0] for x in nacional])


if __name__ == '__main__':
    resumir(*sys.argv[1:5])
