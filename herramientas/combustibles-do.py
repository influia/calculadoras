#!/usr/bin/env python3
"""Precios semanales de los combustibles de República Dominicana (MICM) para do/combustibles.html.

Uso: python3 herramientas/combustibles-do.py <precios-de-combustibles.csv> <portada de micm.gob.do.html> <carpeta de salida> [carpeta con el resumen anterior]

Lo corre .github/workflows/dominicana.yml, que deja la salida en la rama "datos-do".
El CSV trae la historia desde 2010 sin centavos y llega con semanas de atraso; la portada del ministerio trae la semana vigente con centavos.
Salida: combustibles.json {hoy: {desde, hasta, precios: [premium, regular, gasoil óptimo, gasoil regular, GLP], gnv}, historia: [[sábado, …los cinco]]}
"""
import csv, datetime, html, io, json, os, re, statistics, sys

COLUMNAS = ('GASOLINA PREMIUM', 'GASOLINA REGULAR', 'GASOIL OPTIMO', 'GASOIL REGULAR', 'GLP')
NOMBRES = (r'Gasolina Premium', r'Gasolina Regular', r'Gasoil [ÓO]ptimo', r'Gasoil Regular', r'Gas Licuado')
MESES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split()
UNA = datetime.timedelta(7)


def fecha(d, m, a):
    return datetime.date(int(a), MESES.index(m.lower()) + 1, int(d))


def historia(archivo):
    """El mes y el año de cada fila vienen con errores: el sábado se busca por el día, contando de a una semana."""
    r = [[c.strip() for c in x] for x in csv.reader(io.StringIO(open(archivo, 'rb').read().decode('latin-1')), delimiter=';')]
    r = [x for x in r if x and x[0]]
    ix = [r[0].index(c) for c in COLUMNAS]
    salida, d = [], None
    for x in r[1:]:
        if d is None:
            d = fecha(x[0], x[2], x[3])
        else:
            dias = [d + datetime.timedelta(n) for n in range(1, 40)]
            cerca = [c for c in dias if c.day == int(x[0]) and (c.weekday() == 5 or 4 <= (c - d).days <= 9)]
            if not cerca:  # una semana repetida o con el día mal escrito
                print('Salteada', *x[:4])
                continue
            d = min(cerca, key=lambda c: abs((c - d - UNA).days))
        v = [float(x[i].replace(',', '') or 0) or None for i in ix]
        salida.append([d.isoformat(), *v])
    for c in range(1, 6):  # un número suelto muy lejos de sus vecinos es un error de carga
        for i, f in enumerate(salida):
            cerca = [y[c] for y in salida[max(0, i - 4):i + 5] if y[c]]
            if f[c] and not 0.7 < f[c] / statistics.median(cerca) < 1.4:
                print('Descartado', f[0], COLUMNAS[c - 1], f[c])
                f[c] = None
    return salida


def vigente(archivo):
    t = html.unescape(open(archivo, encoding='utf-8', errors='replace').read())
    t = re.sub(r'\s+', ' ', re.sub(r'(?s)<(script|style).*?</\1>|<[^>]+>', ' ', t))
    m = re.search(r'semana del (\d+)(?: de (\w+))?(?: del? (\d{4}))? al (\d+) de (\w+)(?: del?)? (\d{4})', t, re.I)
    hasta = fecha(m[4], m[5], m[6])
    desde = fecha(m[1], m[2] or m[5], m[3] or m[6])
    if desde > hasta:
        desde = desde.replace(year=desde.year - 1)
    trozo = t[m.end():m.end() + 600]
    p = [float(re.search(r'\$\s*([\d,.]+\d) ' + n, trozo, re.I)[1].replace(',', '')) for n in NOMBRES]
    g = re.search(r'\$\s*([\d.]+\d) Gas Natural', trozo, re.I)
    if not (3 <= (hasta - desde).days <= 8 and all(40 < x < 900 for x in p)):
        sys.exit(f'La portada no trae una semana válida: {desde} {hasta} {p}')
    return {'desde': desde.isoformat(), 'hasta': hasta.isoformat(), 'precios': p, 'gnv': float(g[1]) if g else None}


def main(archivo, portada, salida, antes=None):
    h, hoy = historia(archivo), vigente(portada)
    if len(h) < 800:
        sys.exit(f'Solo {len(h)} semanas. No se publica.')
    ultimo = next(f for f in reversed(h) if all(f[1:]))
    if any(not 0.7 < a / b < 1.4 for a, b in zip(hoy['precios'], ultimo[1:])):
        sys.exit(f'La semana vigente no se parece a la anterior: {hoy} {ultimo}. No se publica.')
    # Las semanas que el CSV todavía no trae salen de los resúmenes anteriores
    viejo = os.path.join(antes or '', 'combustibles.json')
    nuevas = [f for f in json.load(open(viejo))['historia'] if f[0] > h[-1][0]] if antes and os.path.exists(viejo) else []
    h += [f for f in nuevas if f[0] < hoy['desde']] + ([[hoy['desde'], *hoy['precios']]] if hoy['desde'] > h[-1][0] else [])
    os.makedirs(salida, exist_ok=True)
    json.dump({'hoy': hoy, 'historia': h}, open(os.path.join(salida, 'combustibles.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(hoy, len(h), 'semanas', h[0], h[-2])


if __name__ == '__main__':
    main(*sys.argv[1:])
