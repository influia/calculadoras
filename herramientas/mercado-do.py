#!/usr/bin/env python3
"""Compara colmado, mercado y supermercado con los precios semanales del MICM (República Dominicana) para do/colmado-o-super.html.

Uso: python3 herramientas/mercado-do.py <carpeta con super.csv, mercado.csv y colmado.csv> <carpeta de salida>

Lo corre .github/workflows/dominicana.yml, que deja la salida en la rama "datos-do".
Salida: mercado.json {semanas: [desde, hasta], productos: [[producto, unidad, grupo, súper, mercado, colmado, cambio % en el súper en un año, [[lugar, última semana] de los precios que quedaron viejos]]]}
"""
import csv, datetime, io, json, os, re, statistics, sys, unicodedata

LUGARES = ('super', 'mercado', 'colmado')
MESES = {m: i for i, l in enumerate(('ene jan', 'feb', 'mar', 'abr apr', 'may', 'jun', 'jul', 'ago aug', 'sep set', 'oct', 'nov', 'dic dec'), 1) for m in l.split()}
LB = 453.592
g = lambda n: n / LB
VIVERES, FRUTAS, CARNES, GRANOS, LACTEOS, DESPENSA = range(6)
"""[nombre, unidad, grupo, súper, mercado, colmado]. Cada lugar: [(número de fila, comienzo del nombre, cuánto trae de la unidad)].
   Con varias marcas se toma la más barata. El nombre se controla: si la fila cambió de producto, no se usa."""
PRODUCTOS = [
    ['Plátano verde', 'unidad', VIVERES, [(234, 'platanos', 1)], [(86, 'platanos', 1)], [(41, 'platano', 1)]],
    ['Yuca', 'libra', VIVERES, [(230, 'yuca', 1)], [(82, 'yuca', 1)], []],
    ['Papa', 'libra', VIVERES, [(229, 'papa', 1)], [(81, 'papa', 1)], [(39, 'papa', 1)]],
    ['Batata', 'libra', VIVERES, [(232, 'batata', 1)], [(84, 'batata', 1)], [(43, 'batata', 1)]],
    ['Ñame', 'libra', VIVERES, [(233, 'name', 1)], [(85, 'name', 1)], [(44, 'name', 1)]],
    ['Yautía blanca', 'libra', VIVERES, [(231, 'yautia', 1)], [(83, 'yautia', 1)], [(40, 'yautia', 1)]],
    ['Auyama', 'libra', VIVERES, [(213, 'auyama', 1)], [(65, 'auyama', 1)], []],
    ['Cebolla roja', 'libra', VIVERES, [(220, 'cebolla', 1)], [(72, 'cebolla', 1)], [(38, 'cebolla', 1)]],
    ['Ajo importado', 'libra', VIVERES, [(217, 'ajo', 1)], [(69, 'ajo', 1)], [(37, 'ajo', 1)]],
    ['Tomate de ensalada', 'libra', VIVERES, [(221, 'tomate', 1)], [(73, 'tomate', 1)], []],
    ['Tomate bugalú', 'libra', VIVERES, [(222, 'tomates', 1)], [(74, 'tomates', 1)], []],
    ['Ají cubanela', 'libra', VIVERES, [(215, 'aji cubanela', 1)], [(67, 'aji cubanela', 1)], []],
    ['Ají morrón', 'libra', VIVERES, [(214, 'aji morron', 1)], [(66, 'aji morron', 1)], []],
    ['Zanahoria', 'libra', VIVERES, [(227, 'zanahoria', 1)], [(79, 'zanahoria', 1)], []],
    ['Tayota', 'libra', VIVERES, [(223, 'tayota', 1)], [(75, 'tayota', 1)], []],
    ['Lechuga repollada', 'libra', VIVERES, [(224, 'lechuga', 1)], [(76, 'lechuga', 1)], []],
    ['Repollo', 'unidad', VIVERES, [(225, 'repollo', 1)], [(77, 'repollo', 1)], []],
    ['Remolacha', 'libra', VIVERES, [(228, 'remolacha', 1)], [(80, 'remolacha', 1)], []],
    ['Apio', 'libra', VIVERES, [(216, 'apio', 1)], [(68, 'apio', 1)], []],
    ['Aguacate', 'unidad', FRUTAS, [(236, 'aguacate', 1)], [(88, 'aguacate', 1)], [(46, 'aguacate', 1)]],
    ['Piña', 'unidad', FRUTAS, [(251, 'pina', 1)], [(97, 'pina', 1)], []],
    ['Melón', 'unidad', FRUTAS, [(243, 'melon', 1)], [(93, 'melon', 1)], []],
    ['Coco seco', 'unidad', FRUTAS, [(237, 'coco', 1)], [(89, 'coco', 1)], []],
    ['Tamarindo', 'libra', FRUTAS, [(253, 'tamarindo', 1)], [(95, 'tamarindo', 1)], []],
    ['Pollo fresco', 'libra', CARNES, [(75, 'pollo procesado fresco', 1), (76, 'pollo procesado fresco', 1), (78, 'pollo procesado fresco', 1)], [(37, 'pollo fresco', 1)], [(10, 'pollo procesado fresco', 1)]],
    ['Carne de res molida de primera', 'libra', CARNES, [(39, 'carne molida de primera', 1)], [(19, 'carne molida de primera', 1)], []],
    ['Carne de res número 7', 'libra', CARNES, [(34, 'carne de res no', 1)], [(14, 'carne de res no', 1)], []],
    ['Pecho de res', 'libra', CARNES, [(35, 'carne de res pecho', 1)], [(15, 'carne de res pecho', 1)], []],
    ['Paleta de res', 'libra', CARNES, [(37, 'paleta de res', 1)], [(17, 'paleta de res', 1)], []],
    ['Cerdo para guisar', 'libra', CARNES, [(41, 'carne de cerdo para guisar', 1)], [(21, 'carne de cerdo para guisar', 1)], []],
    ['Pierna de cerdo', 'libra', CARNES, [(44, 'pierna de cerdo', 1)], [(24, 'pierna de cerdo', 1)], []],
    ['Chuleta ahumada', 'libra', CARNES, [(46, 'chuleta ahumada', 1)], [(26, 'chuleta ahumada', 1)], [(11, 'chuleta ahumada', 1)]],
    ['Salami Induveca de mallita', 'libra', CARNES, [(87, 'salami mallita induveca', 1)], [(38, 'salami mallita induveca', 1)], [(12, 'salami mallita induveca', 1)]],
    ['Arenque', 'libra', CARNES, [(91, 'arenque', 1)], [(39, 'arenque', 1)], [(13, 'arenque', 1)]],
    ['Bacalao noruego con espinas', 'libra', CARNES, [(92, 'bacalao', 1)], [(40, 'bacalao', 1)], [(14, 'bacalao', 1)]],
    ['Tilapia roja importada', 'libra', CARNES, [(95, 'tilapia importada roja', 1)], [(43, 'tilapia importada roja', 1)], []],
    ['Arroz selecto', 'libra', GRANOS, [(n, 'arroz selecto', 10) for n in (26, 27, 28, 29, 30, 33)], [(n, 'arroz selecto', 10) for n in (11, 12, 13)], [(4, 'arroz selecto', 1)]],
    ['Habichuelas rojas', 'libra', GRANOS, [(n, 'habichuelas rojas', g(800)) for n in (48, 50, 53)], [(27, 'habichuelas rojas', 1)], [(5, 'habichuelas rojas', 1)]],
    ['Habichuelas negras', 'libra', GRANOS, [(54, 'habichuelas negras', g(800))], [(30, 'habichuelas negras', 1)], [(7, 'habichuelas negra', 1)]],
    ['Habichuelas pintas', 'libra', GRANOS, [(n, 'habichuelas pintas', g(800)) for n in (47, 49, 52)], [(29, 'habichuelas pintas', 1)], []],
    ['Guandules secos', 'libra', GRANOS, [(57, 'gandules secos', g(800))], [(33, 'gandules secos', 1)], []],
    ['Huevos económicos', 'cartón de 30', LACTEOS, [(69, 'huevos economicos', 1)], [(34, 'huevos economicos', 1)], [(8, 'huevos economico', 1 / 30)]],
    ['Leche líquida Listamilk', 'litro', LACTEOS, [(196, 'leche liquida listamilk', 1)], [(59, 'leche liquida listamilk', 1)], [(32, 'leche liquida listamilk', 1)]],
    ['Leche evaporada Carnation', 'lata de 315 ml', LACTEOS, [(202, 'leche liquida evaporada carnation', 1)], [(60, 'leche liquida evaporada carnation', 1)], [(34, 'leche liquida evaporada carnation', 1)]],
    ['Leche en polvo Milex', 'sobre de 125 g', LACTEOS, [(155, 'leche en polvo milex', 1)], [], [(33, 'leche en polvo milex', 1)]],
    ['Queso amarillo Sosúa', 'libra', LACTEOS, [(210, 'queso amarillo', 1)], [], [(36, 'queso amarillo', 1)]],
    ['Queso de freír Sosúa', 'libra', LACTEOS, [(212, 'queso blanco', 1)], [(64, 'queso blanco', 1)], [(35, 'queso blanco', 1)]],
    ['Margarina Manicera', 'tarro de 16 oz', LACTEOS, [(209, 'margarina manicera', 1)], [(63, 'margarina manicera', 1)], []],
    ['Margarina Dorina', 'tarro de 16 oz', LACTEOS, [(208, 'margarina dorina', 1)], [(62, 'margarina dorina', 1)], []],
    ['Aceite de soya Crisol', 'botella de 16 oz', DESPENSA, [(18, 'aceite de soya crisol', 1)], [(7, 'aceite de soya crisol', 1)], [(2, 'aceite de soya crisol', 1)]],
    ['Aceite de soya Crisol grande', 'galón', DESPENSA, [(1, 'aceite de soya crisol', 1)], [(1, 'aceite de soya crisol', 1)], []],
    ['Aceite El Gallo', 'galón', DESPENSA, [(3, 'aceite el gallo', 1)], [(3, 'aceite el gallo', 1)], []],
    ['Azúcar crema', 'libra', DESPENSA, [(100, 'azucar crema', 5)], [(46, 'azucar crema', 1)], [(16, 'azucar crema', 1)]],
    ['Azúcar blanca', 'libra', DESPENSA, [(99, 'azucar blanca', 5)], [(45, 'azucar blanca', 1)], [(15, 'azucar blanca', 1)]],
    ['Café Santo Domingo', 'sobre', DESPENSA, [(103, 'cafe santo domingo', 1)], [(47, 'cafe santo domingo', 1)], [(18, 'cafe santo domingo', 1)]],
    ['Café Santo Domingo grande', 'funda de 1 libra', DESPENSA, [(104, 'cafe santo domingo', 1)], [(48, 'cafe santo domingo', 1)], []],
    ['Chocolate Embajador', 'tableta', DESPENSA, [(105, 'chocolate embajador', 1)], [(49, 'chocolate embajador', 1)], [(20, 'chocolate embajador', 1)]],
    ['Avena Quaker', 'funda de 650 g', DESPENSA, [(98, 'avena quaker', 1)], [(44, 'avena quaker', 1)], []],
    ['Espaguetis Milano', 'funda de 400 g', DESPENSA, [(70, 'espaguetis milano', 1)], [(35, 'espaguetis milano', 1)], [(9, 'espaguetis milano', LB / 400)]],
    ['Harina de maíz Mazorca', 'libra', DESPENSA, [(107, 'harina de maiz mazorca', 14 / 16)], [(50, 'harina de maiz mazorca', 14 / 16)], [(21, 'harina de maiz mazorca', 1)]],
    ['Harina de trigo Blanquita', 'libra', DESPENSA, [(109, 'harina de trigo blanquita', 2)], [(52, 'harina de trigo blanquita', 2)], [(22, 'harina de trigo blanquita', 1)]],
    ['Pasta de tomate Victorina', 'lata de 8 oz', DESPENSA, [(126, 'pasta de tomate victorina', 1)], [], [(28, 'pasta de tomate victorina', 1)]],
    ['Pasta de tomate Victorina grande', 'lata de 900 g', DESPENSA, [(123, 'pasta de tomate victorina', 1)], [(52, 'pasta de tomate victorina', 1)], []],
    ['Sal Refrisal', 'pote de 510 g', DESPENSA, [(135, 'sal molida refrisal', 1)], [(56, 'sal molida refrisal', 1)], [(31, 'sal molida refrisal', 1)]],
    ['Vinagre Ranchero Baldom', 'botella de 16 oz', DESPENSA, [(131, 'vinagre ranchero', 1)], [(55, 'vinagre ranchero', 1)], []],
    ['Sardina Paco Fish', 'lata de 7 oz', DESPENSA, [(142, 'sardina paco fish', 1)], [(59, 'sardina paco fish', 1)], []],
    ['Pan de agua', '10 unidades', DESPENSA, [(111, 'pan de agua', 1)], [], [(24, 'pan de agua', 1 / 10)]],
    ['Pan sobao', '10 unidades', DESPENSA, [(112, 'pan sobao', 1)], [], [(25, 'pan sobao', 1 / 10)]],
]


def simple(s):
    s = unicodedata.normalize('NFD', s.lower())
    return re.sub(r'\s+', ' ', ''.join(c for c in s if not unicodedata.combining(c))).strip()


def leer(archivo):
    """{(número, nombre): {semana: precio}} sin los precios que no se parecen a la historia de ese producto."""
    r = list(csv.reader(io.StringIO(open(archivo, 'rb').read().decode('latin-1')), delimiter=';'))
    cols = []
    for i, c in enumerate(r[0][3:], 3):
        m = re.fullmatch(r'(\d+)-(\w{3})\w*-(\d\d)', c.strip().lower())
        if m and m[2] in MESES:
            cols.append((i, datetime.date(2000 + int(m[3]), MESES[m[2]], int(m[1]))))
    filas = {}
    for x in r[1:]:
        if x and x[0].strip().isdigit():
            v = {}
            for i, d in cols:
                t = x[i].strip().replace(',', '') if i < len(x) else ''
                if re.fullmatch(r'\d+(\.\d+)?', t) and float(t):
                    v[d] = float(t)
            filas[int(x[0]), simple(x[1])] = v
    buenos = {k: {} for k in filas}
    for _, d in cols:
        raros = []
        for k, v in filas.items():
            antes = [p for f, p in buenos[k].items() if (d - f).days <= 280][-26:]
            if d in v and len(antes) >= 6 and not 0.6 < v[d] / statistics.median(antes) < 1.65:
                raros.append(k)
        # Varias filas seguidas con precios de otro producto: se corrieron las filas, y las del medio tampoco sirven
        desde, hasta = (min(raros)[0], max(raros)[0]) if 4 <= len(raros) <= len(filas) and max(raros)[0] - min(raros)[0] < 4 * len(raros) else (0, -1)
        for k, v in filas.items():
            if d in v and k not in raros and not desde <= k[0] <= hasta:
                buenos[k][d] = v[d]
    return buenos, cols[-1][1]


def precio(filas, pedidos, fin, atraso=63):
    """Promedio de las últimas cuatro semanas con dato, de la marca más barata: (precio por unidad, última semana)."""
    mejor = None
    for n, nombre, trae in pedidos:
        for (num, texto), v in filas.items():
            if num != n or not texto.startswith(nombre):
                continue
            s = sorted(d for d in v if 0 <= (fin - d).days <= atraso)[-4:]
            if len(s) >= 2:
                p = statistics.mean(v[d] for d in s) / trae
                if not mejor or p < mejor[0]:
                    mejor = (p, s[-1])
    return mejor or (None, None)


def main(entrada, salida):
    datos = [leer(os.path.join(entrada, l + '.csv')) for l in LUGARES]
    fin, lista = max(d[1] for d in datos), []
    if min(d[1] for d in datos) < fin - datetime.timedelta(35):
        sys.exit(f'Un archivo quedó atrasado: {[str(d[1]) for d in datos]}. No se publica.')
    for nombre, unidad, grupo, *lugares in PRODUCTOS:
        p = [precio(d[0], l, fin) for d, l in zip(datos, lugares)]
        if not p[0][0] or not (p[1][0] or p[2][0]):
            print('Sin precio:', nombre, p)
            continue
        antes = precio(datos[0][0], lugares[0], fin - datetime.timedelta(364), 42)[0]
        viejo = [[i, x[1].isoformat()] for i, x in enumerate(p) if x[1] and (fin - x[1]).days > 14]
        lista.append([nombre, unidad, grupo, *(round(x[0], 1) if x[0] else 0 for x in p), round((p[0][0] / antes - 1) * 100) if antes else None, viejo])
    if len(lista) < 45 or sum(1 for x in lista if x[4]) < 40 or sum(1 for x in lista if x[5]) < 20:
        sys.exit(f'Datos incompletos: {len(lista)} productos. No se publica.')
    os.makedirs(salida, exist_ok=True)
    json.dump({'semanas': [(fin - datetime.timedelta(21)).isoformat(), fin.isoformat()], 'productos': lista},
              open(os.path.join(salida, 'mercado.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(fin, len(lista), 'productos')


if __name__ == '__main__':
    main(*sys.argv[1:3])
