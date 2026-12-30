#!/usr/bin/env python3
"""Resume las tarifas de la Aresep para cr/buses.html y cr/luz.html.
Uso: aresep-cr.py buses ENTRADA.json CARPETA   |   aresep-cr.py luz CARPETA ENTRADA_AÑO.json [ENTRADA_AÑO.json…]
buses.json: {rutas: [[código, empresa]], filas: [[ruta, ramal, tramo, tarifa, adulto mayor, km, vigencia]]}. Adulto mayor 0 = no paga.
luz.json: {empresas: {id: [[desde AAAA-MM, [[hasta kWh, cargo fijo, colones por kWh], …]], …]}}, un renglón por cada cambio de tarifa."""
import json, re, sys, datetime, pathlib

HOY = datetime.date.today().isoformat()
# Los nombres llegan en mayúsculas y muchas veces sin tilde
TILDE = {'Jose': 'José', 'Limon': 'Limón', 'Jaco': 'Jacó', 'Tilaran': 'Tilarán', 'Belen': 'Belén', 'Escazu': 'Escazú', 'Guapiles': 'Guápiles', 'Aserri': 'Aserrí', 'Poas': 'Poás', 'Sarapiqui': 'Sarapiquí', 'Tibas': 'Tibás', 'Ramon': 'Ramón', 'Guacimo': 'Guácimo', 'Minima': 'Mínima', 'Maria': 'María', 'Volcan': 'Volcán', 'Martin': 'Martín', 'Joaquin': 'Joaquín', 'Colon': 'Colón', 'Cartin': 'Cartín', 'Angeles': 'Ángeles', 'Jimenez': 'Jiménez', 'Perez': 'Pérez', 'Zeledon': 'Zeledón', 'Paraiso': 'Paraíso', 'Cañon': 'Cañón', 'Rio': 'Río', 'Moín': 'Moín', 'Jesus': 'Jesús', 'Tarcoles': 'Tárcoles', 'Bribri': 'Bribri', 'Atlantico': 'Atlántico', 'Tomas': 'Tomás', 'Sebastian': 'Sebastián'}
MENOR = {'de', 'del', 'la', 'las', 'los', 'el', 'y', 'por', 'a', 'en', 'con', 'e', 'x'}

def nombre(s):
    s = re.sub(r'\s+Y\s+VICEVERSA\b', '', re.sub(r'\s+', ' ', s or '').strip(), flags=re.I)
    s = re.sub(r'\s*[–-]\s*', ' - ', s).strip(' -')
    def una(m):
        p = m.group(0)
        if m.start() and p.lower() in MENOR and not s[:m.start()].endswith('- '): return p.lower()
        return p[0].upper() + p[1:].lower()
    s = re.sub(r"[^\W\d_]+", una, s)
    s = re.sub(r'\bx\b', 'por', s)
    s = re.sub(r'\bS\. ?a\b\.?', 'S.A.', s)
    return re.sub(r'\w+', lambda m: TILDE.get(m[0], m[0]), s)

def leer(f):
    d = json.load(open(f, encoding='utf-8'))
    if not d.get('value'): raise SystemExit(f'{f}: la respuesta no trae datos')
    return d['value']

def buses(entrada, salida):
    rutas, filas, vistas = {}, [], set()
    for x in leer(entrada):
        t, a, km = (float(x[k] or 0) for k in ('tarifaRegular', 'tarifaAdultoMayor', 'promedioKmViaje'))
        if t <= 0 or a > t or 'NO OPERAN' in (x['nombreRamal'] or '').upper(): continue
        ops = [nombre(re.sub(r'^[\d-]+:', '', o)) for o in (x['operadores'] or '').split('/') if re.match(r'3-\d+-\d+:.*[A-Za-z]{3}', o) and not re.search(r':[\d-]+$', o)]  # sin personas físicas
        ops = [re.sub(r',? ?(S\. ?A\.?|Limitada|S\.a\.?|L\.t\.d\.a\.?)$', '', o, flags=re.I).strip(' ,.') for o in ops]
        r = (x['codigoRuta'].strip(), ' y '.join(ops[:2]) + (' y otras' if len(ops) > 2 else ''))
        fila = [rutas.setdefault(r, len(rutas)), nombre(x['nombreRamal']), nombre(x['nombreFraccionamiento']), round(t), round(a), round(km, 1), (x['fechaVigencia'] or '')[:10]]
        k = tuple(fila[:4])
        if k not in vistas: vistas.add(k); filas.append(fila)
    if len(filas) < 3000: raise SystemExit(f'Solo {len(filas)} tarifas de bus: no se publica')
    escribir(salida, 'buses.json', {'fecha': HOY, 'rutas': list(rutas), 'filas': filas})
    print(len(rutas), 'rutas,', len(filas), 'tarifas')

def tramos(l):
    """Hay dos formas. CNFL y otras cuatro: un pago fijo por los primeros 30 o 40 kWh y después por kWh. ICE, ESPH y Coopelesca: cargo fijo según el bloque del consumo, más cada kWh."""
    g = {}
    for x in l:
        b = x['bloque']
        if 'Por consumo' in b: continue  # clientes grandes, con medición de potencia
        m = re.search(r'(\d+)\s*-\s*(\d+)', b)
        h = int(m[2]) if m else None
        if not m and 'mayor' not in b: raise SystemExit('Bloque desconocido: ' + b)
        g.setdefault(h, []).append(float(x['tarifaPromedio']))
    r = [[h, max(v), min(v)] if len(v) == 2 else [h, None, v[0]] for h, v in sorted(g.items(), key=lambda t: t[0] or 9e9)]
    if r[0][1] is None: fijo = r[0][2]; r = [[r[0][0], fijo, 0]] + [[h, fijo, p] for h, _, p in r[1:]]
    if any(x[1] is None for x in r) or r[-1][0] is not None: raise SystemExit('Tarifa incompleta')
    return r

def luz(salida, entradas):
    g = {}
    for f in entradas:
        for x in leer(f):
            if x['tipoTarifa'].strip() == 'T-RE': g.setdefault(x['empresa'].strip(), {}).setdefault(f"{x['anho']}-{int(x['id_Mes']):02d}", []).append(x)
    emp = {}
    for e, meses in sorted(g.items()):
        for m in sorted(meses):
            t = tramos(meses[m])
            if not emp.get(e) or emp[e][-1][1] != t: emp.setdefault(e, []).append([m, t])
    if len(emp) != 8: raise SystemExit(f'Se esperaban 8 empresas: {list(emp)}')
    escribir(salida, 'luz.json', {'fecha': HOY, 'hasta': max(m for e in g.values() for m in e), 'empresas': emp})
    print({e: [m for m, _ in v] for e, v in emp.items()})

def escribir(carpeta, n, d):
    pathlib.Path(carpeta).mkdir(parents=True, exist_ok=True)
    (pathlib.Path(carpeta) / n).write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')

if sys.argv[1] == 'buses': buses(sys.argv[2], sys.argv[3])
else: luz(sys.argv[2], sys.argv[3:])
