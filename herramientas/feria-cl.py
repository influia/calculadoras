#!/usr/bin/env python3
"""Compara feria, supermercado, carnicería y panadería con los precios semanales de ODEPA (Chile) para cl/feria-o-super.html.

Uso: python3 herramientas/feria-cl.py --archivos <package_show.json>     muestra las direcciones de los CSV que hacen falta
     python3 herramientas/feria-cl.py <carpeta con los CSV> <carpeta de salida>

Lo corre .github/workflows/chile.yml, que deja la salida en la rama "datos-cl".
Salida: feria.json {semana: [desde, hasta], regiones: [[nombre, [[producto, unidad, grupo, súper, feria, carnicería, panadería, cambio % en la feria en 4 semanas]]]]}
"""
import collections, csv, datetime, glob, json, os, re, statistics, sys

LUGARES = ('Supermercado', 'Feria libre', 'Carnicería', 'Panadería')
REGIONES = {'Región de Arica y Parinacota': 'Arica y Parinacota', 'Región de Coquimbo': 'Coquimbo', 'Región de Valparaíso': 'Valparaíso',
            'Región Metropolitana de Santiago': 'Metropolitana', 'Región del Maule': 'Maule', 'Región de Ñuble': 'Ñuble', 'Región del Biobío': 'Biobío',
            'Región de La Araucanía': 'La Araucanía', 'Región de Los Lagos': 'Los Lagos'}
GRUPOS = {'Frutas': 0, 'Hortalizas': 1, 'Lácteos - Huevos - Margarinas': 2, 'Carne bovina': 3, 'Carne de Cerdo - Ave - Cordero': 4, 'Pan': 5, 'Abarrotes y otros': 6}
# Variedades que en la compra dan lo mismo: se promedian. Las demás llevan la variedad en el nombre
JUNTAR = {'Cereza', 'Limón', 'Cebolla', 'Poroto verde', 'Naranja', 'Ajo', 'Mandarina', 'Kiwi', 'Pera', 'Damasco', 'Espinaca', 'Arándano (blue)', 'Coliflor', 'Alcachofa', 'Apio', 'Repollo', 'Tomate'}
NOMBRES = {'Arándano (blue)': 'Arándano', 'Lechuga Conconina(o)': 'Lechuga costina', 'Choclo Lluteño': 'Choclo lluteño', 'Choclo Dulce o Americano': 'Choclo americano',
           'Choclo Choclero': 'Choclo choclero', 'Pepino ensalada': 'Pepino', 'Sandia': 'Sandía', 'Lentejas 6 mm': 'Lentejas', 'Pimiento Cuatro cascos verde': 'Pimiento verde de cuatro cascos',
           'Ciruela Amarillas': 'Ciruela amarilla', 'Ciruela Negras': 'Ciruela negra', 'Ciruela Rojas': 'Ciruela roja',
           'Estomaguillo (Tapabarriga)': 'Tapabarriga', 'Cerdo Pulpa c/hueso': 'Pulpa de cerdo con hueso', 'Cerdo Pulpa s/hueso': 'Pulpa de cerdo sin hueso',
           'Cerdo Costillar': 'Costillar de cerdo', 'Cerdo Lomo': 'Lomo de cerdo', 'Chuleta (Parrillera)': 'Chuleta de cerdo parrillera', 'Chuleta (centro)': 'Chuleta de cerdo de centro',
           'Pavo Osobuco': 'Osobuco de pavo', 'Pavo Pechuga s/hueso': 'Pechuga de pavo sin hueso', 'Pavo Trutro Ala': 'Trutro ala de pavo', 'Pavo Trutro Corto': 'Trutro corto de pavo',
           'Pollo Entero': 'Pollo entero', 'Pollo Pechuga': 'Pechuga de pollo', 'Pollo Pechuga Deshuesada': 'Pechuga de pollo deshuesada', 'Pollo Trutro Entero': 'Trutro entero de pollo'}
NUEVAS, ATRAS = 3, 4  # semanas que se miran para el precio de hoy y para el cambio


def nombre(p):
    """«Palta|Hass|Primera» -> «Palta Hass». Solo primera calidad, para comparar lo mismo en los dos lados."""
    v = p.split('|')
    if len(v) == 3:
        if not re.match(r'(Primera|1a)', v[2]):
            return None
        p = v[0] if v[0] in JUNTAR or v[1] == 'Sin especificar' else f'{v[0]} {v[1]}'
        propio = {'Hass', 'Edranol', 'Fuji royal', 'Granny Smith', 'Asterix', 'Red Lady', 'Patagonia', 'Paine'}
        if v[0] not in JUNTAR and v[1] not in propio and p not in NOMBRES:
            p = p[0] + p[1:].lower()
    p = re.sub(r'^Huevo (\w+) .*\((\w+)\)$', lambda m: f'Huevos {"blancos" if m[1] == "blanco" else "de color"} de {"tamaño extra" if m[2] == "extra" else "primera"}', p)
    return {k.lower(): x for k, x in NOMBRES.items()}.get(p.lower(), p[0] + p[1:].lower() if len(v) == 1 else p)


def unidad(u):
    u = u.replace('$/', '').lower()
    return {'bandeja 12 unidades': 'docena', 'bandeja 20 unidades': 'bandeja de 20', 'bandeja 30 unidades': 'bandeja de 30'}.get(u, u)


def archivos(paquete):
    """El CSV de este año, y en enero y febrero también el del anterior."""
    hoy = datetime.date.today()
    urls = {m[1]: r['url'] for r in json.load(open(paquete, encoding='utf-8'))['result']['resources'] if (m := re.search(r'precio_consumidor_(20\d\d)\.csv$', r['url']))}
    l = [urls[a] for a in ([str(hoy.year - 1)] if hoy.month < 3 else []) + [str(hoy.year)] if a in urls]
    return l or [urls[max(urls)]]


def resumir(entrada, salida):
    filas = []
    for f in sorted(glob.glob(os.path.join(entrada, '*.csv'))):
        for x in csv.DictReader(open(f, encoding='utf-8-sig')):
            if x['Tipo de punto monitoreo'] in LUGARES and x['Region'] in REGIONES and x['Grupo'] in GRUPOS and (n := nombre(x['Producto'])):
                p = float(x['Precio promedio'].replace(',', '.') or 0)
                if p > 0:
                    filas.append((x['Fecha inicio'][:10], x['Fecha termino'][:10], REGIONES[x['Region']], n, unidad(x['Unidad']), 0 if n == 'Sandía' else GRUPOS[x['Grupo']], x['Tipo de punto monitoreo'], (x['Sector'], x['Producto']), p))
    semanas = sorted({f[0] for f in filas})
    # La última semana puede venir a medio cargar: el precio que falta sale de las dos anteriores
    hoy, antes = semanas[-NUEVAS:], semanas[-NUEVAS - ATRAS:-ATRAS]
    ahora, atras = (collections.defaultdict(lambda: collections.defaultdict(dict)) for _ in range(2))
    for desde, _, r, n, u, g, l, punto, p in sorted(filas):
        for lista, donde in ((hoy, ahora), (antes, atras)):
            if desde in lista:
                donde[r, n, u, g][l][punto] = p  # quedan ordenadas: gana la semana más nueva
    regiones = {r: {} for r in REGIONES.values()}
    for (r, n, u, g), d in ahora.items():
        if 'Supermercado' not in d or len(d) < 2:
            continue
        # Si se puede, se comparan los mismos barrios y variedades en todos los lugares
        comunes = set.intersection(*(set(v) for v in d.values()))
        media = lambda v, k: statistics.mean(v[i] for i in k)
        precios = [round(media(d[l], comunes or d[l])) if l in d else 0 for l in LUGARES]
        cambio, a, b = None, d.get('Feria libre', {}), atras.get((r, n, u, g), {}).get('Feria libre', {})
        if mismos := set(a) & set(b):
            cambio = round((media(a, mismos) / media(b, mismos) - 1) * 100)
        otra = regiones[r].get(n)
        # El mismo producto por kilo y por unidad: queda por kilo
        if not otra or u == 'kilo' or n.startswith('Huevos') and u == 'docena':
            regiones[r][n] = [n, u, g, *precios, cambio]
    lista = [[r, sorted(l.values(), key=lambda x: (x[2], x[0]))] for r, l in regiones.items() if len(l) >= 30]
    if len(lista) < 7:
        sys.exit(f'Datos incompletos: {[(r, len(l)) for r, l in regiones.items()]}. No se publica.')
    os.makedirs(salida, exist_ok=True)
    json.dump({'semana': [semanas[-1], max(f[1] for f in filas if f[0] == semanas[-1])], 'regiones': lista},
              open(os.path.join(salida, 'feria.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(semanas[-1], [(r, len(l)) for r, l in lista])


if __name__ == '__main__':
    if sys.argv[1] == '--archivos':
        print('\n'.join(archivos(sys.argv[2])))
    else:
        resumir(*sys.argv[1:3])
