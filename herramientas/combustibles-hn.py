#!/usr/bin/env python3
"""Arma combustibles.json para hn/combustibles.html con lo que publica la Secretaría de Energía de Honduras (sen.hn).

  python3 -I herramientas/combustibles-hn.py <bajado> <salida.json> [anterior.json]

Hay dos fuentes oficiales. Un PDF por semana con el precio máximo de cada municipio, que sale con días o semanas de atraso, y una
imagen semanal con Tegucigalpa y San Pedro Sula, que sale al empezar la semana. Si la semana en curso todavía no tiene PDF, la
página estima: último precio del municipio más lo que cambiaron esas dos ciudades. Aquí solo se juntan los datos.
Necesita pdftotext (poppler-utils), tesseract-ocr y Pillow."""
import datetime as dt, io, json, os, re, subprocess, sys, unicodedata, urllib.request

API = 'https://sen.hn/wp-json/wp/v2/media?per_page=100&orderby=date&order=desc&_fields=date,source_url'
MESES = {m: i + 1 for i, m in enumerate('ene feb mar abr may jun jul ago sep oct nov dic'.split())}
CIUDADES = [('Distrito Central', 'Francisco Morazán'), ('San Pedro Sula', 'Cortés')]
TIPOS = ['super', 'regular', 'diesel', 'kerosene', 'glpv']   # orden de salida


def bajar(url, destino=None):
    if destino and os.path.exists(destino) and os.path.getsize(destino):
        return open(destino, 'rb').read()
    for intento in range(4):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; todacuenta)'}), timeout=120)
            b = r.read()
            break
        except Exception as e:
            if intento == 3 or getattr(e, 'code', 0) in (400, 404):
                raise
    if destino:
        open(destino, 'wb').write(b)
    return b


def lista(filtro, desde, tope):
    """Archivos de la biblioteca de medios, del más nuevo al más viejo."""
    r = []
    for p in range(1, tope + 1):
        try:
            x = json.loads(bajar(f'{API}&after={desde}T00:00:00&page={p}&{filtro}'))
        except Exception as e:
            if getattr(e, 'code', 0) == 400:   # no hay más páginas
                break
            raise
        r += [(a['date'][:10], a['source_url']) for a in x if a['source_url'].startswith('https://sen.hn/wp-content/uploads/')]
        if len(x) < 100:
            break
    return r


def lunes(f):
    return f - dt.timedelta(days=f.weekday())


def semana(texto):
    """'VIGENTES DESDE EL 30 DE NOVIEMBRE AL 06 DE DICIEMBRE DE 2026': interesa el último día, que siempre trae mes y año."""
    t = ' '.join(texto.upper().split())
    m = re.search(r'DESDE EL .{0,45}?(\d{1,2})\s+(?:DE\s+)?(ENE|FEB|MAR|ABR|MAY|JUN|JUL|AGO|SEP|OCT|NOV|DIC)[A-Z.]*\s+(?:DE\s+)?(20\d\d)(?!\s+AL)', t)
    if not m:
        return None
    fin = dt.date(int(m[3]), MESES[m[2].lower()], int(m[1]))
    return lunes(fin) if fin.weekday() == 6 else None


def leer_pdf(b, ruta):
    open(ruta, 'wb').write(b)
    t = subprocess.run(['pdftotext', '-layout', ruta, '-'], capture_output=True, text=True, check=True).stdout
    cab = t.split('\nLa Ceiba')[0].splitlines()
    trozos = [re.split(r'\s{2,}', l.strip()) for l in cab]
    vig = [x for l in trozos for x in l if re.search(r'VIGENTES|^(ENE|FEB|MAR|ABR|MAY|JUN|JUL|AGO|SEP|OCT|NOV|DIC)[A-Z.]* DE 20\d\d$', x)]
    ini = semana(' '.join(vig))
    filas = {}
    for l in t.splitlines():
        c = re.split(r'\s{2,}', l.strip())
        if len(c) < 14:
            continue
        v = [None if 'NO' in x else re.sub(r'[L,\s]', '', x) for x in c[-11:-5]]
        try:
            v = [None if x is None else float(x) for x in v]
        except ValueError:
            continue
        s97, sup, reg, ker, die, glp = v
        filas[(c[0], c[-12])] = [sup, reg, die, ker, glp, s97]
    return ini, filas


def ocr(im, permitidos=None):
    b = io.BytesIO()
    im.save(b, 'PNG')
    a = ['tesseract', '-', '-', '--dpi', '300', '--psm', '7' if permitidos else '11'] + (['-c', 'tessedit_char_whitelist=' + permitidos] if permitidos else [])
    return subprocess.run(a, input=b.getvalue(), capture_output=True, check=True).stdout.decode()


def leer_imagen(b, subida):
    """Tegucigalpa y San Pedro Sula. Las celdas están siempre en el mismo lugar; quien llama comprueba que los números tengan sentido."""
    from PIL import Image, ImageOps
    im = Image.open(io.BytesIO(b)).convert('L')
    W, H = im.size
    if abs(W / H - .75) > .01:
        return None
    Y = [.463, .527, .595, .670, .821, .733]   # súper, regular, diésel, kerosene, GLP vehicular, cilindro

    def celda(x0, x1, y, corrimientos, patron):
        v = []   # si entra un pedazo de la «L» o del dibujo, se lee otro dígito: se prueban varios recortes y decide elegir()
        for corre in corrimientos:
            c = im.crop((int((x0 + corre) * W), int((y - .017) * H), int(x1 * W), int((y + .017) * H)))
            c = ImageOps.autocontrast(c.resize((int(c.width * 160 / c.height), 160), Image.LANCZOS))
            for corte in (110, 140):
                m = re.fullmatch(patron, ocr(ImageOps.expand(c, 30, 255).point(lambda p: 0 if p < corte else 255), '0123456789.').strip())
                if m:
                    v.append(float(m[1]))
        return v
    r = [[(celda(x0, x1, y, (0, .012, .02, -.008), r'\.?(\d{2,3}\.\d\d)'), celda(z0, z1, y, (0, .008, -.008), r'\.?(\d{1,2}\.\d\d)')) for y in Y]
         for x0, x1, z0, z1 in [(.272, .392, .447, .535), (.584, .71, .770, .855)]]
    t = unicodedata.normalize('NFD', ocr(im.resize((1200, 1600))).upper()).encode('ascii', 'ignore').decode()
    m = re.search(r'PARTIR\s+DEL?\s+(\d{1,2})\s+DE\s+([A-Z]{3})', ' '.join(t.split()))
    cerca = lunes(subida + dt.timedelta(days=3))   # la suben entre el viernes anterior y el jueves
    ini = cerca
    if m and m[2].lower() in MESES:
        for a in (subida.year, subida.year + 1, subida.year - 1):
            try:
                f = dt.date(a, MESES[m[2].lower()], int(m[1]))
            except ValueError:
                continue
            if f.weekday() == 0 and abs((f - subida).days) <= 21:
                ini = f
    return ini, r


def elegir(leido, antes):
    """La imagen trae el precio nuevo y cuánto cambió. Un precio es seguro si da la cuenta con el de la semana anterior.
    Si no, vale el que salió en casi todos los recortes, pero queda sin confirmar."""
    r = []
    for (precios, cambios), a in zip(leido, antes):
        seguro = next((p for p in precios for c in cambios if min(abs(a + c - p), abs(a - c - p)) < .015), None)
        comun = max(set(precios), key=precios.count) if precios else None
        r.append((seguro or (comun if precios.count(comun) >= .7 * len(precios) else None), bool(seguro)))
    return r


def creible(nuevo, antes):
    """Las dos ciudades se mueven juntas. En un año, la diferencia entre ellas nunca cambió más de un lempira de una semana a otra."""
    for j in range(5):
        (a, sa), (b, sb), pa, pb = nuevo[0][j], nuevo[1][j], antes[0][j], antes[1][j]
        if None in (a, b) or abs(a / pa - 1) > .15 or abs(b / pb - 1) > .15 or (not (sa and sb) and abs((a - b) - (pa - pb)) > 1):
            return False
    return nuevo[0][0][0] > nuevo[0][1][0]


def main(bajado, salida, anterior=None):
    os.makedirs(bajado, exist_ok=True)
    antes = json.load(open(anterior)) if anterior and os.path.exists(anterior) else {}
    hoy = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(hours=6)).date()
    vistos = antes.get('leidos', [])
    # semanas: lunes -> [tegucigalpa, san pedro, fuente]; el PDF manda sobre la imagen
    sem = {s[0]: s[1:] for s in antes.get('semanas', [])}
    muni = antes.get('municipios')
    desde = (hoy - dt.timedelta(days=60 if antes else 372)).isoformat()
    pdfs = [x for x in lista('mime_type=application/pdf', desde, 8) if re.match(r'(?i)s(emana)?[-_ ]?\d([-_ .]|$)', x[1].rsplit('/', 1)[1])]
    for fecha, u in sorted(pdfs):
        if u in vistos:
            continue
        nombre = os.path.join(bajado, re.sub(r'[^\w.-]', '_', u.split('/uploads/')[1]))
        ini, filas = leer_pdf(bajar(u, nombre), nombre)
        ciu = [filas.get(c) for c in CIUDADES]
        if not ini or len(filas) < 250 or None in ciu or not (dt.date(2025, 1, 1) <= ini <= hoy + dt.timedelta(days=10)):
            print('PDF que no se entiende, se saltea:', u, ini, len(filas))
            continue
        k = ini.isoformat()
        sem[k] = [ciu[0][:5], ciu[1][:5], 'pdf']
        if not muni or k >= muni['semana']:
            muni = {'semana': k, 'filas': [[d, m, *v] for (m, d), v in filas.items()]}
        vistos.append(u)
    # La imagen semanal se llama distinto cada vez
    fotos = [x for x in lista('media_type=image', (hoy - dt.timedelta(days=40)).isoformat(), 4)
             if re.match(r'(?i)(precios?-(de-los-)?combustibles|\d{1,2}-de-[a-z]+)[^/]*\.(jpe?g|png)$', x[1].rsplit('/', 1)[1])]
    cil = antes.get('cilindro')
    for fecha, u in sorted(fotos):
        if u in vistos or (muni and fecha < muni['semana'] and cil):   # esa semana ya tiene su PDF
            continue
        r = leer_imagen(bajar(u, os.path.join(bajado, re.sub(r'[^\w.-]', '_', u.split('/uploads/')[1]))), dt.date.fromisoformat(fecha))
        if not r:
            continue
        k = r[0].isoformat()
        previas = [x for x in sorted(sem) if x < k]
        if not previas:
            continue
        t, s = (elegir(r[1][i], sem[previas[-1]][i] + [cil[1 + i] if cil else [249.62, 228.47][i]]) for i in (0, 1))
        bien = creible([t, s], sem[previas[-1]])
        t, s = [x for x, _ in t], [x for x, _ in s]
        if sem.get(k, [0, 0, 0])[2] == 'pdf' or bien:
            if sem.get(k, [0, 0, 0])[2] != 'pdf':
                sem[k] = [t[:5], s[:5], 'imagen']
            if t[5] and s[5] and 150 < s[5] < t[5] < 400 and (not cil or (k >= cil[0] and abs(t[5] / cil[1] - 1) < .1 and abs(s[5] / cil[2] - 1) < .1)):
                cil = [k, t[5], s[5]]
            vistos.append(u)
        else:
            print('Imagen que no se pudo leer bien, se saltea:', u, k, t, s)
    if not muni:
        sys.exit('No hay ningún PDF por municipio')
    corte = (hoy - dt.timedelta(days=760)).isoformat()
    semanas = [[k, *sem[k]] for k in sorted(sem) if k >= corte]
    ult = dt.date.fromisoformat(semanas[-1][0])
    json.dump({'tipos': TIPOS, 'municipios': muni, 'semanas': semanas, 'cilindro': cil, 'leidos': vistos[-150:]}, open(salida, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(f"{len(muni['filas'])} municipios de la semana del {muni['semana']}; {len(semanas)} semanas, la última {ult} ({semanas[-1][3]}); cilindro {cil}")
    if (hoy - ult).days > 13:
        sys.exit('La última semana publicada ya es vieja')


if __name__ == '__main__':
    main(*sys.argv[1:])
