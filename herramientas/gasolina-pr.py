#!/usr/bin/env python3
"""Precios de la gasolina y el diésel en Puerto Rico (DACO) para pr/gasolina.html.

Uso: python3 herramientas/gasolina-pr.py <página de recursos.html> <promedios mensuales.xlsx> <carpeta de salida> [carpeta con el resumen anterior]

Lo corre .github/workflows/puertorico.yml, que deja la salida en la rama "datos-pr".
La página trae el precio en bomba de cada marca (¢ por litro) y el Excel, el promedio mensual de la encuesta desde 2000 (¢ por galón).
Salida: gasolina.json {hoy: {fecha, marcas: {marca: [regular, premium, diésel]}}, historia: [[fecha, regular, premium, diésel]]}, todo en ¢ por litro.
La historia es la encuesta de cada mes y, después del último mes publicado, el promedio de las marcas de cada día.
"""
import datetime, html, json, os, re, sys, xml.etree.ElementTree as ET, zipfile

GALON = 3.785
MESES = 'ene feb mar abr may jun jul ago sep oct nov dic'.split()


def marcas(archivo):
    t = open(archivo, encoding='utf-8', errors='replace').read()
    trozo = t[t.index('Precio en bomba por marca</div></div>'):]
    trozo = trozo[:trozo.index('data-w-tab="Tab 2"')]
    salida = {}
    for item in trozo.split('role="listitem"')[1:]:
        p = [html.unescape(x).strip() for x in re.findall(r'>([^<>]+)<', item)]
        p = [x for x in p if x]
        # marca, número, Regular, número, Premium, número, Diésel, Actualizado:, fecha
        precio = {p[i + 1].lower()[:3]: float(p[i]) for i in range(1, len(p) - 1) if re.fullmatch(r'\d+(\.\d+)?', p[i])}
        f = next(re.fullmatch(r'(\d+)/(\d+)/(\d{4})', x) for x in p if re.fullmatch(r'\d+/\d+/\d{4}', x))
        fecha = datetime.date(int(f[3]), int(f[1]), int(f[2]))
        v = [x if x and 30 < x < 250 else None for x in (precio.get(k) for k in ('reg', 'pre', 'dié'))]
        if v[0]:
            salida[p[0]] = (fecha, v)
    if not salida:
        sys.exit('La página no trae marcas.')
    hoy = max(f for f, _ in salida.values())
    # Una marca que dejó de actualizarse no se mezcla con las demás
    return hoy, {m: v for m, (f, v) in sorted(salida.items()) if (hoy - f).days <= 7}


def mensual(archivo):
    ns = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
    z = zipfile.ZipFile(archivo)
    textos = [''.join(t.text or '' for t in s.iter('{%s}t' % ns['m'])) for s in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si', ns)]
    hoja = next(n for n in sorted(z.namelist()) if re.match(r'xl/worksheets/sheet\d+\.xml$', n))
    salida = []
    for f in ET.fromstring(z.read(hoja)).iter('{%s}row' % ns['m']):
        c = {}
        for x in f.findall('m:c', ns):
            v = x.find('m:v', ns)
            if v is not None:
                c[x.get('r')[0]] = textos[int(v.text)] if x.get('t') == 's' else v.text
        a = c.get('A', '')
        if re.fullmatch(r'\d{5}(\.0)?', a):
            d = datetime.date(1899, 12, 30) + datetime.timedelta(int(float(a)))
        elif re.match(r'[A-Za-z]{3}-\d\d', a) and a[:3].lower() in MESES:
            d = datetime.date(2000 + int(a[4:6]), MESES.index(a[:3].lower()) + 1, 1)
        else:
            continue
        try:
            v = [round(float(c[k]) / GALON, 1) for k in 'CDE']
        except (KeyError, ValueError):
            continue
        if all(20 < x < 250 for x in v):
            salida.append([d.replace(day=1).isoformat(), *v])
    return sorted(salida)


def main(pagina, excel, salida, antes=None):
    dia, m = marcas(pagina)
    h = mensual(excel)
    if len(m) < 8 or len(h) < 300 or len({f[0] for f in h}) != len(h):
        sys.exit(f'{len(m)} marcas y {len(h)} meses. No se publica.')
    prom = [round(sum(v[i] for v in m.values() if v[i]) / sum(1 for v in m.values() if v[i]), 1) for i in range(3)]
    viejo = os.path.join(antes or '', 'gasolina.json')
    previas = json.load(open(viejo, encoding='utf-8'))['historia'] if antes and os.path.exists(viejo) else []
    if previas and dia.isoformat() < previas[-1][0]:
        sys.exit(f'La página trae una fecha anterior a la publicada: {dia}. No se publica.')
    cerca = previas[-1] if previas else h[-1]
    if any(not 0.6 < a / b < 1.6 for a, b in zip(prom, cerca[1:])):
        sys.exit(f'El promedio de hoy no se parece al anterior: {prom} {cerca}. No se publica.')
    fin = datetime.date.fromisoformat(h[-1][0])
    sigue = (fin.replace(day=28) + datetime.timedelta(7)).replace(day=1).isoformat()
    diario = {f[0]: f for f in previas if f[0] >= sigue and f[0] > h[-1][0]}
    diario[dia.isoformat()] = [dia.isoformat(), *prom]
    h += [diario[k] for k in sorted(diario) if k >= sigue]
    os.makedirs(salida, exist_ok=True)
    json.dump({'hoy': {'fecha': dia.isoformat(), 'marcas': m}, 'historia': h}, open(os.path.join(salida, 'gasolina.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(dia, len(m), 'marcas', prom, len(h), 'puntos', h[0], h[-2])


if __name__ == '__main__':
    main(*sys.argv[1:])
