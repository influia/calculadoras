#!/usr/bin/env python3
"""Arma canasta.json para ni/canasta.html: los 53 productos de la canasta básica de Nicaragua, mes a mes desde 2007.
Lee la página del INIDE, baja las planillas que falten (y las tres últimas, por si las corrigieron) y las une con lo que ya había.
Uso: canasta-ni.py <carpeta de planillas> <carpeta de salida> [carpeta con el canasta.json anterior]
Necesita openpyxl y xlrd (hay planillas .xls viejas)."""
import datetime as dt, html, json, os, re, sys, time, unicodedata, urllib.parse, urllib.request
import openpyxl, xlrd

PAGINA = 'https://www.inide.gob.ni/Home/canasta'
MESES = {m: i + 1 for i, m in enumerate(['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'])}


def bajar(url):
    for i in range(4):
        try:
            r = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; todacuenta)'})
            return urllib.request.urlopen(r, timeout=60).read()
        except Exception as e:
            if i == 3: raise
            time.sleep(5 * (i + 1))


def enlaces(pagina):
    """[(mes 'AAAA-MM', url)] según la carpeta del año y el nombre del archivo, que cambia de estilo a cada rato"""
    r = {}
    for u in re.findall(r'href="([^"]*CanastaB[^"]*\.xlsx?)"', pagina, re.I):
        u = html.unescape(u)
        a, m = re.search(r'/CB(20\d\d)/', u, re.I), re.search(r'(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)', u.rsplit('/', 1)[1].lower())
        if a and m: r.setdefault(f'{a[1]}-{MESES[m[1]]:02d}', urllib.parse.urljoin(PAGINA, urllib.parse.quote(u, safe='/:%')))
    return sorted(r.items())


def filas(datos, nombre):
    if datos[:2] == b'PK':
        with open(nombre, 'rb') as f: libro = openpyxl.load_workbook(f, data_only=True)
        return [list(x) for x in libro.worksheets[0].iter_rows(values_only=True)]
    h = xlrd.open_workbook(file_contents=datos, logfile=open(os.devnull, 'w')).sheet_by_index(0)
    return [h.row_values(i) for i in range(h.nrows)]


def leer(datos, nombre, mes):
    """({número: (nombre, unidad, cantidad, precio)}, [alimentos, hogar, vestuario]). Falla si algo no cierra."""
    prod, tot, fecha = {}, {}, None
    for f in filas(datos, nombre):
        c = [x for x in f if x not in (None, '') and not (isinstance(x, str) and not x.strip())]
        if not c: continue
        if fecha is None and 'cantidad' in ' '.join(str(x).lower() for x in c):
            v = c[-1]
            fecha = v if isinstance(v, dt.datetime) else xlrd.xldate_as_datetime(v, 0) if isinstance(v, float) else None
        n = str(c[0]).strip()
        if re.fullmatch(r'\d+(\.0)?', n) and len(c) >= 5:
            if len(c) == 5: c.append(float(c[4]) * float(c[3]))  # al alquiler a veces le falta la última columna
            prod[int(float(n))] = (re.sub(r'\s+', ' ', str(c[1])).strip(), re.sub(r'\s+', ' ', str(c[2])).strip(), *map(float, c[3:6]))
        elif n.upper().startswith('TOTAL') and len(c) > 1:
            t = unicodedata.normalize('NFD', n.upper())
            tot['a' if 'ALIM' in t else 'h' if 'HOGAR' in t else 'v' if 'VEST' in t else 't'] = float(c[-1])
    if sorted(prod) != list(range(1, 54)): raise ValueError(f'esperaba 53 productos y hay {len(prod)}')
    if fecha and f'{fecha:%Y-%m}' != mes: raise ValueError(f'la planilla dice {fecha:%Y-%m}')
    partes = [sum(p[4] for n, p in prod.items() if a <= n <= b) for a, b in ((1, 23), (24, 38), (39, 53))]
    for p, k in zip(partes, 'ahv'):
        if abs(p - tot.get(k, p)) > max(1, p * .002): raise ValueError(f'el total {k} no cierra: {p:.2f} y {tot[k]:.2f}')
    if abs(sum(partes) - tot['t']) > 2: raise ValueError('el total general no cierra')
    if any(p[3] <= 0 or abs(p[2] * p[3] - p[4]) > max(1, p[4] * .01) for p in prod.values()): raise ValueError('hay un precio por cantidad que no da el costo')
    return prod, [round(x, 2) for x in partes]


def redondo(x): return round(x, 2) if x >= 1 else round(x, 4)


def main(carpeta, salida, antes=None):
    os.makedirs(carpeta, exist_ok=True)
    previo = {}
    try:
        with open(os.path.join(antes, 'canasta.json'), encoding='utf8') as f: j = json.load(f)
        previo = {m: (j['totales'][i], [p[4][i] for p in j['productos']]) for i, m in enumerate(j['meses'])}
        base = [p[:4] for p in j['productos']]
    except Exception: base = None
    lista = enlaces(bajar(PAGINA).decode('utf8', 'replace'))
    if len(lista) < 200: raise SystemExit(f'La página del INIDE cambió: solo {len(lista)} planillas')
    malas = []
    for i, (mes, url) in enumerate(lista):
        if mes in previo and i < len(lista) - 3: continue
        nombre = os.path.join(carpeta, mes + '.' + url.rsplit('.', 1)[1])
        try:
            if not os.path.exists(nombre):
                datos = bajar(url)
                with open(nombre, 'wb') as f: f.write(datos)
                time.sleep(.5)
            with open(nombre, 'rb') as f: datos = f.read()
            prod, partes = leer(datos, nombre, mes)
        except Exception as e:
            malas.append(mes); print(f'::warning::{mes}: {e}'); continue
        previo[mes] = (partes, [redondo(prod[n][3]) for n in range(1, 54)])
        if mes == lista[-1][0] or base is None:
            base = [[*prod[n][:2], round(prod[n][2], 2), 0 if n < 24 else 1 if n < 39 else 2] for n in range(1, 54)]
    meses = sorted(previo)
    if len(malas) > 10 or len(meses) < 200: raise SystemExit(f'Demasiadas planillas con problemas: {malas}')
    with open(os.path.join(salida, 'canasta.json'), 'w', encoding='utf8') as f:
        json.dump({'fuente': PAGINA, 'meses': meses, 'totales': [previo[m][0] for m in meses],
                   'productos': [[*b, [previo[m][1][i] for m in meses]] for i, b in enumerate(base)]}, f, ensure_ascii=False, separators=(',', ':'))
    print(len(meses), 'meses, último', meses[-1], 'total', round(sum(previo[meses[-1]][0]), 2), 'con problemas', malas)


if __name__ == '__main__': main(*sys.argv[1:])
