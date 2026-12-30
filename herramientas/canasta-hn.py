#!/usr/bin/env python3
"""Arma canasta.json para hn/feria-o-super.html con los monitoreos del OBSAN-UNAH (obsan.unah.edu.hn).

  python3 -I herramientas/canasta-hn.py <bajado> <salida.json> [anterior.json]

Cada monitoreo es un PDF con 30 productos y el precio promedio en ferias, mercados y supermercados en dos fechas. Se toma la
segunda. Los precios los releva la Secretaría de Desarrollo Económico. Salen cada una o varias semanas. Necesita pdftotext."""
import datetime as dt, json, os, re, subprocess, sys, urllib.request

SITIO = 'https://obsan.unah.edu.hn'
LISTA = SITIO + '/dashboard-san/pilar-acceso/canasta-basica-alimentaria-y-salario-minimo/'
MESES = {m: i + 1 for i, m in enumerate('enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split())}
# comienzo del nombre en el PDF: nombre en la página, grupo, medida
PRODUCTOS = [('pescado blanco', 'Pescado blanco', 0, 'libra'), ('costilla de cerdo', 'Costilla de cerdo', 0, 'libra'), ('costilla de res', 'Costilla de res', 0, 'libra'),
             ('pollo entero', 'Pollo entero', 0, 'libra'), ('tajo de res', 'Tajo de res', 0, 'libra'), ('huevos', 'Huevos medianos', 0, 'cartón de 30'),
             ('leche integra', 'Leche en polvo', 1, '360 g'), ('leche pasteurizada', 'Leche en bolsa', 1, '946 ml'), ('mantequilla', 'Mantequilla crema', 1, 'libra'), ('queso', 'Queso fresco', 1, 'libra'),
             ('cebolla', 'Cebolla amarilla', 2, 'libra'), ('papa', 'Papa', 2, 'libra'), ('repollo', 'Repollo', 2, 'libra'), ('tomate', 'Tomate pera', 2, 'libra'), ('yuca', 'Yuca', 2, 'libra'),
             ('banano', 'Banano maduro', 2, 'unidad'), ('naranja', 'Naranja dulce', 2, 'unidad'), ('plátano', 'Plátano maduro', 2, 'unidad'),
             ('arroz', 'Arroz a granel', 3, 'libra'), ('frijol', 'Frijol rojo', 3, 'libra'), ('maíz', 'Maíz blanco', 3, 'libra'), ('tortilla', 'Tortilla de maíz', 3, 'unidad'), ('pan', 'Pan de molde', 3, '540 g'), ('espagueti', 'Espagueti', 3, '200 g'),
             ('aceite', 'Aceite vegetal', 4, '443 ml'), ('manteca', 'Manteca vegetal', 4, 'libra'), ('azúcar', 'Azúcar blanca', 4, 'libra'), ('café', 'Café molido', 4, 'libra'), ('sal ', 'Sal', 4, '227 g'),
             ('salsa', 'Salsa de tomate', 4, '400 g'), ('jugo', 'Jugo natural', 4, 'bolsa')]


def bajar(url, destino=None):
    if destino and os.path.exists(destino) and os.path.getsize(destino):
        return open(destino, 'rb').read()
    for intento in range(4):
        try:
            b = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; todacuenta)'}), timeout=120).read()
            break
        except Exception:
            if intento == 3:
                raise
    if destino:
        open(destino, 'wb').write(b)
    return b


def periodo(t):
    """Las dos fechas del título. Los resúmenes de varios meses traen promedios y no sirven."""
    m = re.search(r'PER[IÍ]ODO:?\s*(.+)', t, re.I)
    x = m[1].split('   ')[0].lower() if m else ''
    anios, mes, r = re.findall(r'20\d\d', x), None, []
    for d, n in reversed(re.findall(r'(\d{1,2})(?!\d)\s*(?:de\s+)?(' + '|'.join(MESES) + ')?', re.sub(r'20\d\d', '', x))):
        mes = MESES.get(n, mes)
        if mes and anios:
            r.insert(0, (mes, int(d)))
    if len(r) != 2:
        return None
    fin = dt.date(int(anios[-1]), *r[1])
    ini = dt.date(fin.year - (r[0] > r[1]), *r[0])
    return fin if 0 < (fin - ini).days <= 60 else None


def leer(ruta):
    t = subprocess.run(['pdftotext', '-layout', ruta, '-'], capture_output=True, text=True, check=True).stdout
    lugares = [m for m in re.findall(r'FERIAS|SUPERMERCADOS|MERCADOS', t.upper().split('PESCADO')[0])]
    if lugares[-3:] != ['FERIAS', 'MERCADOS', 'SUPERMERCADOS']:
        return None, {}
    r = {}
    for l in t.splitlines():
        p = [float(x.replace(',', '')) for x in re.findall(r'\b[a-zñ]{1,2}\.\s+L\s?[\d,.]+\s+L\s?([\d,]+\.\d\d)', l)]
        n = re.match(r'\s*[a-zñ]{1,2}\.\s+(.+?)\s{2,}', l)
        if len(p) != 3 or not n:
            continue
        x = next((q for q in PRODUCTOS if n[1].lower().startswith(q[0])), None)
        if x and min(p) > 0 and max(p) / min(p) < 6:
            r[x[1]] = p
        else:
            print('Sin usar:', ruta, n[1], p)
    return periodo(t), r


def main(bajado, salida, anterior=None):
    os.makedirs(bajado, exist_ok=True)
    antes = json.load(open(anterior)) if anterior and os.path.exists(anterior) else {}
    leidos, serie = antes.get('leidos', []), {s[0]: s[1] for s in antes.get('serie', [])}
    pagina = bajar(LISTA).decode('utf-8', 'replace')
    hoy = dt.date.today()
    urls = sorted(set(re.findall(r'/dmsdocument/\d+-monitoreo-no-20\d\d-\d\d-\d\d-\d+-pdf', pagina)), key=lambda u: int(u.split('-')[-2]))
    urls = [u for u in urls if hoy.year - int(re.search(r'-(20\d\d)-', u)[1]) <= 1 and u not in leidos]
    for u in urls:
        ruta = os.path.join(bajado, u.rsplit('/', 1)[1] + '.pdf')
        bajar(SITIO + u, ruta)
        f, p = leer(ruta)
        leidos.append(u)
        if not f or len(p) < 25 or f > hoy:
            print('Se saltea:', u, f, len(p))
            continue
        serie[f.isoformat()] = p
    if not serie:
        sys.exit('No hay ningún monitoreo que se entienda')
    claves = sorted(serie)[-60:]
    ult = serie[claves[-1]]
    json.dump({'fecha': claves[-1], 'productos': [[n, u, g, *ult[n]] for _, n, g, u in PRODUCTOS if n in ult], 'serie': [[k, serie[k]] for k in claves], 'leidos': leidos}, open(salida, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(f'{len(ult)} productos al {claves[-1]}; {len(claves)} fechas desde {claves[0]}')


if __name__ == '__main__':
    main(*sys.argv[1:])
