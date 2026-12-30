"""Series para bo/dolar.html, pe/dolar.html y pe/inflacion.html. Las corre .github/workflows/dolar.yml.
  dolar-datos.py bo SALIDA ANTERIOR HOY.json AÑO=planilla.txt [AÑO=planilla.txt]   Banco Central de Bolivia
  dolar-datos.py pe SALIDA dolar.json ipc.json                                     Banco Central de Reserva del Perú
Si algo no cierra, termina con error y quedan los datos anteriores."""
import datetime, json, os, re, sys

MESES = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE']
HOY = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-5))).date()


def guardar(ruta, d):
    with open(ruta, 'w') as f:
        json.dump(d, f, separators=(',', ':'))


def planilla(anio, ruta):
    """{fecha: venta} del PDF pasado por `pdftotext -layout`. Cada número va al mes que tiene más cerca en el renglón de títulos;
    si hay dos (venta y compra), vale el más alto. La planilla de cálculo que da el mismo sitio viene sin diciembre."""
    titulos, r = [], {}
    for renglon in open(ruta, encoding='utf-8'):
        if 'ENERO' in renglon:
            titulos = [((m.start() + m.end()) / 2, MESES.index(m.group()) + 1) for m in re.finditer(r'[A-Z]{4,}', renglon) if m.group() in MESES]
        dia = re.match(r'\s*(\d{1,2})\s', renglon)
        if titulos and dia:
            for m in re.finditer(r'\d+,\d+', renglon):
                centro = (m.start() + m.end()) / 2
                mes = min(titulos, key=lambda t: abs(t[0] - centro))[1]
                try:
                    f = datetime.date(anio, mes, int(dia.group(1))).isoformat()
                except ValueError:
                    sys.exit(f'Planilla corrida: día {dia.group(1)} del mes {mes}')
                r[f] = max(r.get(f, 0), float(m.group().replace(',', '.')))
    return r


def bolivia(salida, anterior, hoy, *planillas):
    serie = dict(json.load(open(anterior))['oficial']) if os.path.exists(anterior) else {}
    for p in planillas:
        anio, ruta = p.split('=', 1)
        serie.update({f: v for f, v in planilla(int(anio), ruta).items() if f <= HOY.isoformat()})
    oficial = next(x for x in json.load(open(hoy)) if x['casa'] == 'oficial')
    serie.setdefault(HOY.isoformat(), round(float(oficial['venta']), 2))
    l = sorted(serie.items())
    if len(l) < 200 or any(not 5 < v < 60 for _, v in l) or any(abs(b[1] / a[1] - 1) > 0.5 for a, b in zip(l, l[1:])):
        sys.exit('La serie de Bolivia no cierra')
    guardar(salida + '/bo.json', {'oficial': l})
    print('Bolivia', len(l), l[0], l[-1])


def periodo(t):
    """'28.Dic.26' o 'Nov.2026' a fecha"""
    p = t.split('.')
    mes = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'se', 'oct', 'nov', 'dic'].index(p[-2].lower()[:2] if p[-2].lower().startswith('se') else p[-2].lower()) + 1
    a = int(p[-1])
    a += 0 if a > 99 else 1900 if a > 90 else 2000
    return f'{a}-{mes:02d}' + (f'-{int(p[0]):02d}' if len(p) == 3 else '')


def peru(salida, dolar, ipc):
    def leer(ruta):
        d = json.load(open(ruta))
        nombres = [s['name'] for s in d['config']['series']]
        return nombres, [(periodo(p['name']), [None if v == 'n.d.' else float(v) for v in p['values']]) for p in d['periods']]
    n, l = leer(dolar)
    c, v = (next(i for i, x in enumerate(n) if x.endswith(t)) for t in ('Compra', 'Venta'))
    serie = [[f, round(x[v], 3)] for f, x in l if x[v]]
    compra = [round(x[c], 3) for f, x in l if x[v]][-1]
    n, m = leer(ipc)
    col = next(i for i, x in enumerate(n) if '100)' in x)
    indice = [[f, round(x[col], 4)] for f, x in m if x[col]]
    if len(serie) < 7000 or not all(2 < x[1] < 8 for x in serie) or (HOY - datetime.date.fromisoformat(serie[-1][0])).days > 20:
        sys.exit('El dólar de Perú no cierra')
    if len(indice) < 400 or any(b[1] / a[1] > 1.15 or b[1] / a[1] < 0.9 for a, b in zip(indice, indice[1:])) or indice[0][0] != '1992-01':
        sys.exit('La inflación de Perú no cierra')
    guardar(salida + '/pe.json', {'compra': compra, 'dolar': serie})
    guardar(salida + '/pe-ipc.json', {'ipc': indice})
    print('Perú', len(serie), serie[-1], compra, len(indice), indice[-1])


{'bo': bolivia, 'pe': peru}[sys.argv[1]](*sys.argv[2:])
