#!/usr/bin/env python3
"""Resume el informe mensual de tasas de la Superintendencia del Sistema Financiero de El Salvador
(https://ssf.gob.sv/descargas/tasas_int/tasas_MMAA.pdf) en assets/datos/sv-tasas.json.
Uso, una vez por mes: python3 -I herramientas/tasas-sv.py informe.pdf assets/datos/sv-tasas.json (necesita pdfplumber)

El orden de las páginas y las columnas cambian de un mes a otro: cada tabla se busca por su encabezado,
y cuando un banco trae tasa nominal y efectiva se toma la efectiva. Si algo no cierra, termina con error
y no escribe nada, para que queden los datos del mes anterior."""
import json, re, sys, unicodedata
import pdfplumber

MESES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split()
# Cómo reconocer a cada entidad en el encabezado, sin espacios ni tildes. El orden importa
NOMBRES = [('AGRICOLA', 'Banco Agrícola'), ('CUSCATLAN', 'Banco Cuscatlán'), ('DAVIVIENDA', 'Davivienda'), ('HIPOTECARIO', 'Banco Hipotecario'), ('CITIBANK', None),  # Citibank no atiende personas
           ('FOMENTO', 'Fomento Agropecuario'), ('PROMERICA', 'Banco Promérica'), ('AMERICACENTRAL', 'BAC'), ('ABANK', 'Abank'), ('INDUSTRIAL', 'Banco Industrial'), ('AZUL', 'Banco Azul'),
           ('INTEGRAL', 'Apoyo Integral'), ('ATLANTIDA', 'Banco Atlántida'), ('CREDICOMER', 'Credicomer'), ('MULTIMONEY', 'Multimoney'), ('OPTIMA', 'Optima'), ('LAFISE', 'LAFISE'),
           ('FEDECREDITO', 'Fedecrédito'), ('MULTIINVERSIONES', 'Multi Inversiones'), ('BANCOVI', 'Bancovi'), ('PRIMERBANCO', 'Primer Banco de los Trabajadores'), ('COMEDICA', 'Comédica')]
PLAZOS = [30, 60, 90, 120, 150, 180, 360]
SALDOS = [0, 1000, 2000, 5000, 10000, 20000, 60000, 120000]  # escalones de las cuentas de ahorro


def plano(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s or '') if unicodedata.category(c) != 'Mn')


def clave(s):
    return re.sub(r'[^A-Z0-9]', '', plano(s).upper())


def tasa(s):
    m = re.search(r'(\d+(?:\.\d+)?)\s*%', (s or '').replace('\n', ' '))
    return float(m[1]) if m else None


def monto(s):
    m = re.search(r'\d[\d,]*(?:\.\d+)?', s or '')
    return float(m[0].replace(',', '')) if m else None


def columnas(cab, desde):
    """[(nombre, columna)]. Si el banco ocupa dos columnas (nominal y efectiva), vale la última."""
    ini = [i for i in range(desde, len(cab)) if clave(cab[i])]
    r = []
    for j, i in enumerate(ini):
        k = clave(cab[i])
        n = next((n for c, n in NOMBRES if c in k), '')
        if n == '':
            print('::warning::Entidad desconocida:', re.sub(r'\s+', ' ', cab[i])[:60])
        if n:
            r.append((n, (ini[j + 1] if j + 1 < len(ini) else len(cab)) - 1))
    return r


def leer(ruta):
    with pdfplumber.open(ruta) as pdf:
        tablas = [t for p in pdf.pages for t in p.extract_tables() if t and t[0]]
        texto = re.sub(r'\s+', ' ', ' '.join(p.extract_text() or '' for p in pdf.pages))
    dep, pre, tar = {}, {}, {}
    for t in tablas:
        titulo = clave(t[0][0])
        if titulo == 'TIPODECUENTA':
            for n, c in columnas(t[0], 2):
                e = dep.setdefault(n, {'n': n, 't': {}, 'ah': []})
                for f in t[1:]:
                    dias = re.fullmatch(r'(\d+)\s*d[ií]as', (f[1] or '').strip())
                    if dias:
                        if int(dias[1]) in PLAZOS and tasa(f[c]):  # 0% quiere decir que no lo ofrece
                            e['t'][dias[1]] = tasa(f[c])
                    elif '$' in (f[1] or ''):
                        piso = monto(f[1]) if not clave(f[1]).startswith('HASTA') else 0
                        if len(e['ah']) >= len(SALDOS) or int(piso) != SALDOS[len(e['ah'])]:
                            raise SystemExit('Cambiaron los escalones de las cuentas de ahorro: ' + f[1])
                        e['ah'].append(tasa(f[c]) or 0)
        elif titulo == 'TASASACTIVAS':
            for n, c in columnas(t[0], 2):
                e, grupo = pre.setdefault(n, {'n': n}), ''
                for f in t[1:]:
                    if clave(f[0]):
                        grupo = clave(f[0])
                    g = 'viv' if 'VIVIENDA' in grupo else 'con' if grupo == 'CONSUMO' else 'mic' if grupo.startswith('MICROCREDITO') else ''
                    d = clave(f[1])
                    i = 0 if re.match(r'A(UN|1)ANO', d) else 1 if re.match(r'MASDE(UN|1)ANO', d) else None
                    if g and i is not None and tasa(f[c]):
                        e.setdefault(g, [None, None])[i] = tasa(f[c])
        elif titulo.startswith('LIMITEMINIMO'):
            for n, c in columnas(t[0], 1):
                l = tar.setdefault(n, [])
                for f in t[1:]:
                    x, y = monto(f[0]), tasa(f[c])
                    if x and y and y >= 5:  # hay alguna tasa de promoción suelta (2%) que confunde
                        l.append([x + 0.01 if clave(f[0]).startswith('MASDE') else x, y])
    m = re.search(r'Vigen(?:te|tes|cia) del? *(?:0?1 al )?\d+ de (\w+)(?: de)? (20\d\d)', texto, re.I)
    if not m or m[1].lower() not in MESES:
        raise SystemExit('No encontré el mes del informe')
    plata = r'\$ ?([\d,]+\.\d\d),? no exceder\S* (?:el|del) ([\d.]+)%'
    con = re.search(r'consumo sin orden de descuento y con montos mayores a ' + plata, texto)
    viv = re.search(r'vivienda para adquisici.n y construcci.n para uso del adquiriente, y con rango de m.s de ' + plata, texto)
    if not con or not viv:
        raise SystemExit('No encontré las tasas máximas legales')
    return {
        'mes': f'{m[2]}-{MESES.index(m[1].lower()) + 1:02d}',
        'topes': {'con': [monto(con[1]), float(con[2])], 'viv': [monto(viv[1]), float(viv[2])]},
        'depositos': [e for e in dep.values() if e['t']],
        'prestamos': [e for e in pre.values() if len(e) > 1],
        'tarjetas': [{'n': n, 'l': l} for n, l in tar.items() if l]
    }


def revisar(d):
    t = [x for e in d['depositos'] for x in [*e['t'].values(), *e['ah']]]
    p = [x for e in d['prestamos'] for k in ('viv', 'con', 'mic') for x in e.get(k, []) if x]
    c = [x[1] for e in d['tarjetas'] for x in e['l']]
    fallas = [m for m, mal in [
        ('faltan depósitos', len(d['depositos']) < 13), ('faltan plazos', any(len(e['t']) < 4 for e in d['depositos'])), ('faltan saldos', any(len(e['ah']) != len(SALDOS) for e in d['depositos'])),
        ('tasas de depósito raras', not t or max(t) > 15), ('faltan préstamos de consumo', sum('con' in e for e in d['prestamos']) < 13), ('faltan préstamos de vivienda', sum('viv' in e for e in d['prestamos']) < 10),
        ('tasas de préstamo raras', not p or min(p) < 3 or max(p) > 150), ('faltan tarjetas', len(d['tarjetas']) < 11), ('tasas de tarjeta raras', not c or max(c) > 120),
        ('topes raros', not all(1000 < m < 200000 and 5 < x < 80 for m, x in d['topes'].values()))] if mal]
    if fallas:
        raise SystemExit('No escribo nada: ' + ', '.join(fallas))


if __name__ == '__main__':
    datos = leer(sys.argv[1])
    revisar(datos)
    with open(sys.argv[2], 'w', encoding='utf-8') as f:
        json.dump(datos, f, ensure_ascii=False, separators=(',', ':'))
    print(datos['mes'], len(datos['depositos']), 'depósitos,', len(datos['prestamos']), 'préstamos,', len(datos['tarjetas']), 'tarjetas')
