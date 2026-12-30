"""Resume precios oficiales de Guatemala para gt/gasolina.html y gt/mercado.html. Lee los PDF con pdftotext (poppler-utils).

  python3 -I herramientas/precios-gt.py --lunes [n]                          los últimos n lunes, AAAA-MM-DD, del más nuevo al más viejo
  python3 -I herramientas/precios-gt.py --boletin pagina.html                dirección del último boletín mensual del MAGA
  python3 -I herramientas/precios-gt.py combustibles carpeta salida.json [anterior.json]
  python3 -I herramientas/precios-gt.py mercado boletin.pdf salida.json

En la carpeta de combustibles se esperan baratas.pdf, informe.pdf y gas.pdf, y las que haya de referencia-AAAA-MM-DD.pdf.
Si algo no cierra, el programa falla y el workflow deja publicado lo anterior."""
import datetime, json, os, re, subprocess, sys, unicodedata

DEPTOS = ['Alta Verapaz', 'Baja Verapaz', 'Chimaltenango', 'Chiquimula', 'El Progreso', 'Escuintla', 'Guatemala', 'Huehuetenango', 'Izabal', 'Jalapa', 'Jutiapa', 'Petén', 'Quetzaltenango', 'Quiché',
          'Retalhuleu', 'Sacatepéquez', 'San Marcos', 'Santa Rosa', 'Sololá', 'Suchitepéquez', 'Totonicapán', 'Zacapa']
MESES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split()
# [cómo empieza el título de su tabla en el boletín, id, nombre, unidad, grupo]
PRODUCTOS = [
    ['arroz', 'arroz', 'Arroz blanco', 'libra', 'granos'], ['maiz amarillo', 'maiz-amarillo', 'Maíz amarillo', 'libra', 'granos'], ['maiz blanco', 'maiz-blanco', 'Maíz blanco', 'libra', 'granos'], ['frijol negro', 'frijol', 'Frijol negro', 'libra', 'granos'],
    ['brocoli', 'brocoli', 'Brócoli mediano', 'unidad', 'verduras'], ['cebolla con tallo', 'cebolla-tallo', 'Cebolla con tallo', 'manojo de 10', 'verduras'], ['cebolla seca', 'cebolla', 'Cebolla seca', 'libra', 'verduras'], ['chile pimiento', 'chile', 'Chile pimiento', 'unidad', 'verduras'],
    ['guisquil', 'guisquil', 'Güisquil', '5 unidades', 'verduras'], ['papa', 'papa', 'Papa', 'libra', 'verduras'], ['pepino', 'pepino', 'Pepino', 'unidad', 'verduras'], ['repollo', 'repollo', 'Repollo', 'unidad', 'verduras'], ['tomate', 'tomate', 'Tomate', 'libra', 'verduras'], ['zanahoria', 'zanahoria', 'Zanahoria', 'unidad', 'verduras'],
    ['aguacate hass', 'aguacate-hass', 'Aguacate Hass', 'unidad', 'frutas'], ['aguacate criollo', 'aguacate', 'Aguacate criollo', 'unidad', 'frutas'], ['limon criollo', 'limon-criollo', 'Limón criollo', '5 unidades', 'frutas'], ['limon persa', 'limon', 'Limón persa', '5 unidades', 'frutas'],
    ['melon', 'melon', 'Melón', 'unidad', 'frutas'], ['naranja', 'naranja', 'Naranja', '5 unidades', 'frutas'], ['platano', 'platano', 'Plátano', '12 unidades', 'frutas'], ['sandia', 'sandia', 'Sandía', 'unidad', 'frutas'],
    ['bolovique', 'res', 'Carne de res, bolovique', 'libra', 'carnes'], ['huevo', 'huevo', 'Huevos', '12 unidades', 'carnes'], ['pollo importado', 'pollo-piezas', 'Pollo en piezas, importado', 'libra', 'carnes'], ['pollo entero', 'pollo', 'Pollo entero sin menudos', 'libra', 'carnes'], ['posta', 'cerdo', 'Posta de cerdo', 'libra', 'carnes'],
    ['aceite', 'aceite', 'Aceite', 'botella de 800 ml', 'abarrotes'], ['azucar', 'azucar', 'Azúcar', 'bolsa de 500 g', 'abarrotes'], ['miel', 'miel', 'Miel de abeja', 'litro', 'abarrotes']]


def llano(s):
    return re.sub(r'\s+', ' ', ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c))).strip().lower()


def texto(ruta):
    return subprocess.run(['pdftotext', '-layout', ruta, '-'], check=True, capture_output=True, text=True).stdout


def precio(s):
    m = re.fullmatch(r'Q?\s*(\d+\.\d\d)', s.strip())
    return float(m[1]) if m and 5 < float(m[1]) < 2000 else None


def iso(d, m, a):
    return datetime.date(int(a), int(m), int(d)).isoformat()


MINUSCULAS = {'de', 'del', 'la', 'las', 'los', 'el', 'y', 'a', 'al', 'en'}


def bonito(s, nombre=False):
    """Pasa de MAYÚSCULAS a texto común; deja como están las rutas (CA-9) y los números"""
    s = re.sub(r'\s+', ' ', s).strip()
    if nombre:
        s = re.sub(r'^(ESTACI[OÓ]N DE SERVICIO|SOCIO)\s+', '', s, flags=re.I)
    r = [p if re.fullmatch('I{1,3}|IV|VI*', p) or re.search(r'\d', p) and not re.search(r'[A-Z]{3}', p) else p.lower() if i and p.lower() in MINUSCULAS else p[:1].upper() + p[1:].lower() for i, p in enumerate(s.split(' '))]
    return re.sub(r'(?<=\w)zona(?=\d)', 'zona', re.sub(r'\bZona\s*(?=\d)', 'zona ', ' '.join(r)))


def baratas(t):
    """Las 15 estaciones más baratas en autoservicio y en servicio completo. Un nombre o una dirección largos ocupan los renglones de arriba y de abajo"""
    f = re.search(r'Fecha de recolección:\s*\w+,?\s*(\d+) de (\w+) de (\d{4})', t)
    partes = re.split(r'MODALIDAD:\s*(AUTOSERVICIO|SERVICIO COMPLETO)', t)
    res = {'fecha': iso(f[1], MESES.index(f[2].lower()) + 1, f[3])}
    for clase, cuerpo in zip(partes[1::2], partes[2::2]):
        L = cuerpo.split('\n')
        cab = next(x for x in L if 'LICENCIA' in x and 'MUNICIPIO' in x)
        filas, sueltos = [], []
        for x in L[L.index(cab) + 1:]:
            if 'N/V' in x or 'Fuente' in x:
                break
            p = [(m.start(), m.group().strip()) for m in re.finditer(r'\S+(?: \S+)*', x)]
            if re.match(r'\s*\d+\s+[A-Z]{2}-\d+', x):
                filas.append({'p': p, 'y': len(sueltos) + len(filas)})
                sueltos.append(None)
            elif p and not re.search(r'SUPERIOR\s+REGULAR', x):
                sueltos.append((p, len(filas)))
        dirs = [f['p'][4][0] for f in filas if len(f['p']) == 9]
        corte = min(dirs) - 3  # donde empieza la columna de la dirección
        lista = []
        for i, f in enumerate(filas):
            p = [x[1] for x in f['p']]
            sup, reg, die = (precio(x) for x in p[-3:])
            nom = [x for q, x in f['p'][3:-4] if q < corte]
            dire = [x for q, x in f['p'][3:-4] if q >= corte]
            for falta, dentro in ((nom, lambda q: q < corte), (dire, lambda q: q >= corte)):
                if not falta:
                    falta += [x for s in sueltos if s and s[1] in (i, i + 1) for q, x in s[0] if dentro(q)]
            if not (nom and dire and (sup or reg)):
                raise SystemExit(f'Fila sin leer en {clase}: {p}')
            lista.append([bonito(p[2]) if len(p[2]) > 3 else p[2], bonito(' '.join(nom), True), bonito(' '.join(dire)), bonito(p[-4]), sup, reg, die])
        if len(lista) < 8:
            raise SystemExit(f'{clase}: solo {len(lista)} estaciones')
        res['auto' if clase == 'AUTOSERVICIO' else 'completo'] = lista
    return res


def informe(t):
    """Promedio de la ciudad en las dos modalidades y las últimas semanas en autoservicio"""
    prom = {}
    for clave, bloque in (('auto', r'Modalidad:\s*AutoServicio(.*?)Modalidad'), ('completo', r'Modalidad:\s*Servicio Completo(.*?)Otros Combustibles')):
        b = re.search(bloque, t, re.S)[1]
        prom[clave] = [float(re.search(n + r'\s+\S+\s+Q(\d+\.\d\d)', b)[1]) for n in ('Superior', 'Regular', 'Diesel')]
    b = re.search(r'ÚLTIMAS SEMANAS(.*?)Precios promedio semanales', t, re.S)[1]
    fechas = [iso(*x) for x in re.findall(r'(\d\d)/(\d\d)/(\d{4})', b)]
    filas = [[float(x) for x in re.findall(r'Q(\d+\.\d\d)', re.search(n + r'(.*)', b)[1])] for n in ('Superior', 'Regular', 'Diesel')]
    if not fechas or any(len(f) != len(fechas) for f in filas):
        raise SystemExit('El cuadro de las últimas semanas no cierra')
    return prom, [[f, *(x[i] for x in filas)] for i, f in enumerate(fechas)]


def gas(t):
    filas = [(iso(*f.split('-')), e.strip(), [precio(x) for x in re.split(r'\s+', r.strip())]) for f, e, r in re.findall(r'^\s*(\d\d-\d\d-\d{4})\s+(Gas Zeta|Tropigas|Dagas)\s+(.*)$', t, re.M)]
    ult = max(f[0] for f in filas)
    hoy = [[e, *p] for f, e, p in filas if f == ult and len(p) == 5]
    if len(hoy) < 2:
        raise SystemExit('Faltan empresas de gas')
    # Historia: el cilindro de 25 libras más barato, solo cuando cambia
    hist = []
    for f in sorted({x[0] for x in filas}):
        v = min(p[0] for g, _, p in filas if g == f and p[0])
        if not hist or hist[-1][1] != v:
            hist.append([f, v])
    return {'fecha': ult, 'empresas': hoy, 'historia': hist}


def referencia(t):
    f = re.search(r'Fecha:\s*(\d\d)/(\d\d)/(\d{4})', t)
    if not f:
        return None  # algunas semanas el PDF es una imagen
    d = {k: [] for k in DEPTOS}
    for m in re.finditer(r'^\s*(' + '|'.join(DEPTOS) + r')\s{2,}(.+?)\s{2,}(Q[\d.]+)\s+(Q[\d.]+)\s+(Q[\d.]+)\s*$', t, re.M):
        d[m[1]].append([re.sub(r'\s+', ' ', m[2]), *(precio(x) for x in m.groups()[2:])])
    if sum(map(len, d.values())) < 300 or any(not x or None in sum(x, []) for x in d.values()):
        return None
    return {'fecha': iso(*f.groups()), 'deptos': d}


def combustibles(carpeta, salida, anterior=None):
    ant = json.load(open(anterior)) if anterior and os.path.exists(anterior) else {}
    r = baratas(texto(os.path.join(carpeta, 'baratas.pdf')))
    r['promedio'], semanas = informe(texto(os.path.join(carpeta, 'informe.pdf')))
    r['semanas'] = sorted(({x[0]: x for x in ant.get('semanas', [])} | {x[0]: x for x in semanas}).values())[-160:]
    r['gas'] = gas(texto(os.path.join(carpeta, 'gas.pdf')))
    refs = [x for x in (referencia(texto(os.path.join(carpeta, a))) for a in os.listdir(carpeta) if a.startswith('referencia-')) if x] + ([ant['referencia']] if ant.get('referencia') else [])
    if not refs:
        raise SystemExit('Ningún PDF de referencia por municipio se puede leer')
    r['referencia'] = max(refs, key=lambda x: x['fecha'])
    if r['fecha'] < ant.get('fecha', ''):
        raise SystemExit('Los datos bajados son más viejos que los publicados')
    json.dump(r, open(salida, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(r['fecha'], len(r['auto']), len(r['completo']), r['promedio'], 'referencia', r['referencia']['fecha'], sum(map(len, r['referencia']['deptos'].values())), 'municipios')


def mercado(pdf, salida):
    t = texto(pdf)
    num = lambda s: float(s) if re.fullmatch(r'\d+\.\d+', s) else None
    # Cada cuadro empieza en "Tabla N." seguido de los departamentos; el índice repite los títulos y no trae filas
    cortes = [m.start() for m in re.finditer(r'^\s*Tabla \d+\.', t, re.M)] + [len(t)]
    res, mercados, mes = [], {}, None
    for a, b in zip(cortes, cortes[1:]):
        bloque = t[a:b]
        nombre = llano(re.sub(r'^.*?variaciones mensuales de', '', bloque[:300].replace('\n', ' '), flags=re.S))
        q = next((p for p in PRODUCTOS if nombre.startswith(p[0])), None)
        filas = {}
        for m in re.finditer(r'^\s*(' + '|'.join(DEPTOS) + r')\s+(\S.*)$', bloque, re.M):
            x = m[2].split()
            if len(x) >= 10:
                filas.setdefault(m[1], x)
        if not q or len(filas) < 15:
            continue
        m = re.search(r'\b(' + '|'.join(MESES) + r')\s+(20\d\d)', llano(bloque))
        mes = mes or m and f'{m[2]}-{MESES.index(m[1]) + 1:02d}'
        for d, x in filas.items():
            mercados.setdefault(d, ' '.join(x[:-9]))
        # Precio promedio de este mes, del mes anterior y de un año antes, en el orden de DEPTOS
        res.append({'id': q[1], 'n': q[2], 'u': q[3], 'g': q[4], 'p': [[num(v) for v in filas[d][-7:-4]] if d in filas else [None] * 3 for d in DEPTOS]})
    con = [sum(1 for x in p['p'] if x[0]) for p in res]
    if len(res) < 25 or min(con) < 8 or not mes:
        raise SystemExit(f'Boletín incompleto: {len(res)} productos, {con}, {mes}')
    json.dump({'mes': mes, 'deptos': DEPTOS, 'mercados': [mercados.get(d, '') for d in DEPTOS], 'productos': res}, open(salida, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(mes, len(res), 'productos;', 'departamentos con precio:', min(con), 'a', max(con))


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['--lunes']:
        hoy = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-6))).date()
        for k in range(int(a[1]) if len(a) > 1 else 4):
            print((hoy - datetime.timedelta(days=hoy.weekday() + 7 * k)).isoformat())
    elif a[:1] == ['--boletin']:
        L = re.findall(r'href="(https://precios\.maga\.gob\.gt/archivos/departamentales/(20\d\d)/(\d\d)[^"]*\.pdf)"', open(a[1]).read())
        print(max(L, key=lambda x: (x[1], x[2]))[0])
    elif a[:1] == ['combustibles']:
        combustibles(*a[1:])
    elif a[:1] == ['mercado']:
        mercado(*a[1:])
    else:
        raise SystemExit(__doc__)
