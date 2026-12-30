#!/usr/bin/env python3
"""Resume los precios que publica Acodeco (Panamá) en PDF para pa/gasolina.html y pa/super.html.

Uso: python3 herramientas/acodeco-pa.py --archivos <estadistica-precio.html>      lista los PDF más nuevos: «nombre dirección»
     python3 herramientas/acodeco-pa.py <carpeta con los PDF> <carpeta de salida> [carpeta con la salida anterior]

Lo corre .github/workflows/panama.yml, que deja la salida en la rama "datos-pa". Necesita pdfplumber.
gasolina.json: zonas[{id, nombre, fecha, tope: [91, 95, diésel], est: [[nombre, marca, dirección, sector, 91, 95, diésel]]}] e historia [[mes, 91, 95, diésel]].
super.json: tiendas[[nombre, cadena, sector, 0 súper | 1 mercadito]] y productos[[nombre, medida, grupo, [precio por tienda o 0]]].
"""
import datetime, json, os, re, statistics, sys, urllib.parse

SITIO = 'https://www.acodeco.gob.pa'
MESES = {m: i + 1 for i, m in enumerate('ene feb mar abr may jun jul ago sep oct nov dic'.split())}
ZONAS = {'Panama': 'Ciudad de Panamá', 'PEste': 'Tocumen y Panamá Este', 'POeste': 'Panamá Oeste', 'Colon': 'Colón', 'Cocle': 'Coclé', 'Herrera': 'Herrera',
         'LSantos': 'Los Santos', 'Veraguas': 'Veraguas', 'Chiriqui': 'Chiriquí', 'Bocas': 'Bocas del Toro'}
CADENAS = ['El Machetazo', 'Super 99', 'Riba Smith', 'El Fuerte', 'Jumbo Market', 'Xtra', 'Rey']
# Nombre en el PDF (el comienzo): nombre claro y grupo
PRODUCTOS = [('Babilla', 'Babilla de res', 0), ('Bistec', 'Bistec de cinta', 0), ('Carne Molida', 'Carne molida de primera', 0), ('Carne para Sopa', 'Carne para sopa (costilla)', 0), ('Puerco', 'Puerco liso', 0),
             ('Pulpa', 'Pulpa negra', 0), ('Muslo', 'Muslo de pollo con piel', 0), ('Pechuga', 'Pechuga de pollo con piel', 0), ('Pollo Entero', 'Pollo entero', 0), ('Pescado', 'Corvina', 0),
             ('Jamón', 'Jamón cocido', 0), ('Mortadela', 'Mortadela', 0), ('Salchichas', 'Salchichas', 0),
             ('Ají', 'Ají dulce', 1), ('Ajo', 'Ajo', 1), ('Cebolla', 'Cebolla amarilla', 1), ('Lechuga', 'Lechuga', 1), ('Ñame', 'Ñame diamante', 1), ('Papa', 'Papa nacional', 1), ('Plátano', 'Plátano verde', 1),
             ('Repollo', 'Repollo verde', 1), ('Tomate', 'Tomate nacional', 1), ('Yuca', 'Yuca', 1), ('Zanahoria', 'Zanahoria', 1), ('Guineos', 'Guineos', 1), ('Manzana', 'Manzana roja mediana', 1), ('Naranja', 'Naranja de jugo', 1), ('Piña', 'Piña', 1),
             ('Arroz', 'Arroz de primera', 2), ('Codito', 'Coditos', 2), ('Crema de Maíz', 'Crema de maíz', 2), ('Hojuelas', 'Hojuelas de maíz (corn flakes)', 2), ('Macarrones', 'Espagueti', 2), ('Pan de Michita', 'Pan de michita', 2),
             ('Pan Molde', 'Pan de molde', 2), ('Tortilla', 'Tortillas de maíz', 2), ('Frijoles', 'Frijoles chiricanos', 2), ('Lentejas', 'Lentejas', 2), ('Porotos', 'Porotos rojos', 2),
             ('Leche Evaporada', 'Leche evaporada', 3), ('Leche Fresca', 'Leche fresca', 3), ('Leche en Polvo', 'Leche en polvo', 3), ('Queso Amarillo', 'Queso amarillo', 3), ('Queso Blanco', 'Queso blanco prensado', 3), ('Huevos', 'Huevos medianos', 3), ('Margarina', 'Margarina en barra', 3),
             ('Aceite', 'Aceite vegetal', 4), ('Sardina', 'Sardina en salsa de tomate', 4), ('Tuna', 'Tuna en agua', 4), ('Azúcar', 'Azúcar morena', 4), ('Café', 'Café molido', 4), ('Jugo', 'Jugo de naranja', 4), ('Mayonesa', 'Mayonesa', 4),
             ('Pasta de Tomate', 'Pasta de tomate', 4), ('Sal ', 'Sal', 4), ('Salsa', 'Salsa de tomate', 4), ('Soda', 'Soda en envase plástico', 4), ('Sopa', 'Sopa deshidratada de pollo', 4), ('Te ', 'Té negro', 4)]
SECTORES = {'Villa Zaita/las Cumbres': 'Villa Zaita y Las Cumbres', 'Villa Zaita': 'Villa Zaita y Las Cumbres', 'Santa Ana': 'Santa Ana y Calidonia'}
MEDIDA = {'1 Kilogramo': 'kilo', '1 Unidades': 'unidad', '1 Docena': 'docena', '1 Litros': 'litro'}


def dia(s):
    """'16Oct2026', '2daNov2026' o '16 DE OCTUBRE DE 2026' -> fecha. La quincena va al día 1 o 16."""
    m = re.search(r'(\d{1,2})(ra|da)?(?: DE )?([A-Za-z]{3})[A-Za-z]*(?: DE )?(20\d\d)', s)
    if not m:
        return None
    mes = MESES.get(m[3].lower().replace('jan', 'ene').replace('apr', 'abr').replace('aug', 'ago').replace('dec', 'dic').replace('set', 'sep'))
    n = {'1': 1, '2': 16}.get(m[1], 1) if m[2] else int(m[1])
    try:
        return datetime.date(int(m[4]), mes, n)
    except (TypeError, ValueError):
        return None


def archivos(pagina):
    mejor = {}
    for u in re.findall(r'href="([^"]+\.pdf)"', open(pagina, encoding='utf-8').read()):
        n = urllib.parse.unquote(u).rsplit('/', 1)[-1]
        m = re.match(r'(?:Precio)?Combustible_(\w+?)_(\d.*)\.pdf$', n)
        if m and m[1] in ZONAS:
            k, f = 'c-' + m[1], dia(m[2])
        elif n.startswith('CBA_PreciosSupermercadosXRutas'):
            k, f = 'super', dia(n.split('Rutas_')[-1])
        elif re.match(r'Historico_Combustible_\d{4}', n):
            k, f = 'historia', datetime.date(int(re.search(r'20\d\d', n)[0]), 1, 1)
        else:
            continue
        u = urllib.parse.urljoin(SITIO, u)
        # A igual fecha gana el último de la página
        if f and u.startswith(SITIO + '/') and (k not in mejor or f >= mejor[k][0]):
            mejor[k] = (f, u)
    for k, (_, u) in sorted(mejor.items()):
        print(k, u)


def titulo(s):
    s = re.sub(r'\s+', ' ', s).strip(' ,')
    if s != s.upper():
        return s
    chicas = {'DE', 'DEL', 'LA', 'LAS', 'LOS', 'EL', 'Y'}
    s = ' '.join(w.lower() if i and w in chicas else w.capitalize() for i, w in enumerate(s.split(' ')))
    for a, b in (('Jose', 'José'), ('Josè', 'José'), ('Tocúmen', 'Tocumen'), ('Dìaz', 'Díaz'), ('Via ', 'Vía '), ('Transistmica', 'Transístmica'), ('Tocùmen', 'Tocumen'), ('Diaz', 'Díaz'), ('Panama ', 'Panamá '), ('Americas', 'Américas')):
        s = s.replace(a, b)
    return s


def renglones(pag, tol=3):
    filas = []
    for w in sorted(pag.extract_words(), key=lambda w: (w['top'], w['x0'])):
        if filas and abs(filas[-1][0]['top'] - w['top']) < tol:
            filas[-1].append(w)
        else:
            filas.append([w])
    return [sorted(f, key=lambda w: w['x0']) for f in filas]


def bordes(pag, y=None):
    """Posiciones de las líneas verticales de la tabla (todas, o las que cruzan la altura y)."""
    b = []
    for x in sorted(e['x0'] for e in pag.edges if e['orientation'] == 'v' and (y is None or e['top'] <= y <= e['bottom'])):
        if not b or x - b[-1] > 8:
            b.append(x)
    return b


def celdas(palabras, b):
    r = [[] for _ in range(len(b) - 1)]
    for w in palabras:
        c = (w['x0'] + w['x1']) / 2
        i = next((i for i in range(len(b) - 1) if b[i] <= c < b[i + 1]), None)
        if i is not None:
            r[i].append(w['text'])
    return [' '.join(x) for x in r]


def precio(s, lo, hi):
    m = re.fullmatch(r'\d{1,2}\.\d{1,3}', s.replace(' ', ''))
    v = float(m[0]) if m else 0
    return v if lo <= v <= hi else 0


def estaciones(abrir, ruta, k):
    est, sector, fecha, tope = [], '', None, None
    with abrir(ruta) as pdf:
        for pag in pdf.pages:
            b = bordes(pag)
            for f in renglones(pag):
                t = ' '.join(w['text'] for w in f)
                if t.startswith('FECHA'):
                    fecha = dia(t)
                n = re.findall(r'\b\d\.\d{3}\b', t)
                if len(n) == 3 and re.fullmatch(r'[\d. ]+', t):
                    tope = [float(x) for x in n]
                    continue
                if len(n) < 2:
                    if not re.search(r'FECHA|PRECIO|AUTORIDAD|DEPARTAMENTO|PROVINCIA|GASOLINA|ESTACION|CONCESIONARIA|COMBUSTIBLE|FUENTE|OCTANOS|PROMEDIO|ACTUALIZAD|NOTA', t.upper()) and re.search('[A-Za-z]{3}', t):
                        sector = titulo(t)
                    continue
                c = celdas(f, b)
                if len(c) != 6 or t.startswith('PROMEDIO'):
                    continue
                p = [precio(x, .5, 3) for x in c[3:]]
                if c[0] and any(p):
                    marca = c[1].replace('Texáco', 'Texaco') or 'Independiente'
                    est.append([re.sub(r'^Estación ', '', titulo(c[0])), marca, re.sub('^Latera ', 'Lateral al ', titulo(c[2])), sector, *p])
    if not est or not fecha:
        sys.exit(f'{ruta}: no se pudo leer')
    # Sin tope escrito, es el precio más alto que se repite (uno suelto puede ser un error de tipeo)
    alto = lambda v: max([x for x in v if v.count(x) > 1] or v)
    tope = tope or [alto([e[i] for e in est]) for i in (4, 5, 6)]
    for e in est:
        for i in range(3):
            # Más caro que el tope es un error de tipeo (o una infracción): no se publica como dato
            if e[4 + i] > tope[i] + .0005 or e[4 + i] < tope[i] * .8:
                e[4 + i] = 0
    return {'id': k, 'nombre': ZONAS[k], 'fecha': fecha.isoformat(), 'tope': tope, 'est': [e for e in est if any(e[4:])]}


def historia(abrir, ruta):
    r, b = {}, []
    with abrir(ruta) as pdf:
        for pag in pdf.pages:
            # La última hoja trae un gráfico que confunde las líneas: usa las columnas de la anterior
            n = bordes(pag)
            b = n if len(n) == 11 or not b else b
            for f in renglones(pag):
                m = re.fullmatch(r'(20\d\d)/(\d\d)', f[0]['text'])
                if m and int(m[1]) >= 2021:
                    c = celdas(f, b)
                    if len(c) == 10:
                        r[f'{m[1]}-{m[2]}'] = [precio(c[i], .3, 3) for i in (3, 4, 8)]
    return [[k, *v] for k, v in sorted(r.items()) if all(v)]


def tienda(s):
    s = re.sub(r'\b(El|La|Los|Las)\b', lambda m: m[1].capitalize(), titulo(s), flags=re.I)
    for a, b in (('Abt.', 'Abarrotería'), ('Aba ', 'Abarrotería '), ('M/s', 'Minisúper'), ('Minisuper', 'Minisúper'), ('Miinimarket', 'Minimarket'), ('Nvo.', 'Nuevo'), (',', ''), ('24 Diciembre', '24 de Diciembre')):
        s = s.replace(a, b)
    return s


def cadena(n):
    return next((c for c in CADENAS if c.upper() in n.upper()), '')


def supermercados(abrir, ruta):
    tiendas, prod, fecha = [], {}, None
    with abrir(ruta) as pdf:
        for pag in pdf.pages:
            fs = renglones(pag)
            t0 = ' '.join(w['text'] for w in fs[0])
            m = re.search(r'\b(I{1,2})\s+Quinc\.?\s+(\w+)\s+(20\d\d)', t0)
            if not m:
                continue
            fecha = (1 if m[1] == 'I' else 2, m[2].lower(), int(m[3]))
            ini = next(f[0]['top'] for f in fs if f[0]['text'] == 'Babilla')
            b, ruta_ = bordes(pag, ini - 6), 'en Rutas' in t0  # las columnas están dibujadas solo en el encabezado
            arriba = [w for w in pag.extract_words() if fs[0][0]['top'] + 8 < w['top'] < ini - 3]
            ys = min(w['top'] for w in arriba)
            zonas = [w for w in arriba if w['top'] - ys < 3]
            bz = bordes(pag, zonas[0]['top'] + 3)
            nz = celdas(zonas, bz)
            nom = celdas(sorted([w for w in arriba if w not in zonas], key=lambda w: (round(w['top']), w['x0'])), b)
            base = len(tiendas)
            for i, n in enumerate(nom[2:], 2):
                x = (b[i] + b[i + 1]) / 2
                z = next((nz[j] for j in range(len(nz)) if bz[j] <= x < bz[j + 1] and nz[j]), '')
                tiendas.append([tienda(n), '' if ruta_ else cadena(n), SECTORES.get(titulo(z.upper()), titulo(z.upper())), int(ruta_)])
            for f in fs:
                if f[0]['top'] < ini - 3:
                    continue
                c = celdas(f, b)
                k = next((q for q in PRODUCTOS if (c[0] + ' ').startswith(q[0])), None)
                if k:
                    e = prod.setdefault(k[1], [k[1], c[1], k[2], {}])
                    for i, x in enumerate(c[2:]):
                        v = precio(x, .05, 60)
                        if v:
                            e[3][base + i] = v
    lista = []
    for _, n, _g in PRODUCTOS:
        if n in prod:
            p = prod[n]
            med = statistics.median(p[3].values()) if p[3] else 0
            # Un precio a menos de un tercio o más del triple de lo común es otra medida o un error
            fila = [p[3].get(i, 0) if med and med / 3 <= p[3].get(i, 0) <= med * 3 else 0 for i in range(len(tiendas))]
            u = p[1].replace('1,42 Litros', '1.42 litros')
            lista.append([n, MEDIDA.get(u, u.replace('Gramos', 'g').replace('Mililitros', 'ml').replace('Onzas', 'onzas').replace('Unidades', 'unidades')), p[2], fila])
    return {'quincena': fecha, 'tiendas': tiendas, 'productos': lista}


def resumir(entrada, salida, anterior=None):
    import pdfplumber
    abrir, ruta = pdfplumber.open, lambda n: os.path.join(entrada, n + '.pdf')
    viejo = lambda n: json.load(open(os.path.join(anterior, n), encoding='utf-8')) if anterior and os.path.exists(os.path.join(anterior, n)) else None
    os.makedirs(salida, exist_ok=True)
    guardar = lambda n, d: json.dump(d, open(os.path.join(salida, n), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    v, zonas = viejo('gasolina.json'), []
    for k in ZONAS:
        antes = next((z for z in v['zonas'] if z['id'] == k), None) if v else None
        z = estaciones(abrir, ruta('c-' + k), k) if os.path.exists(ruta('c-' + k)) else None
        # Si un PDF viene cortado, queda lo anterior de esa zona
        zonas.append(antes if not z or (antes and len(z['est']) < .6 * len(antes['est'])) else z)
    zonas = [z for z in zonas if z]
    h = historia(abrir, ruta('historia')) if os.path.exists(ruta('historia')) else (v or {}).get('historia', [])
    if len(zonas) < 8 or sum(len(z['est']) for z in zonas) < 120:
        sys.exit('Gasolina: datos incompletos')
    guardar('gasolina.json', {'zonas': zonas, 'historia': h})
    s = supermercados(abrir, ruta('super'))
    llenos = sum(1 for p in s['productos'] for x in p[3] if x)
    if len(s['tiendas']) < 40 or len(s['productos']) < 50 or llenos < 1500:
        sys.exit(f"Súper: datos incompletos ({len(s['tiendas'])} tiendas, {len(s['productos'])} productos, {llenos} precios)")
    guardar('super.json', s)
    print('Gasolina:', {z['nombre']: (z['fecha'], len(z['est'])) for z in zonas}, len(h), 'meses')
    print('Súper:', s['quincena'], len(s['tiendas']), 'tiendas,', len(s['productos']), 'productos,', llenos, 'precios')


if __name__ == '__main__':
    archivos(sys.argv[2]) if sys.argv[1] == '--archivos' else resumir(*sys.argv[1:4])
