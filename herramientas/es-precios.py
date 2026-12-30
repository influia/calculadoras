#!/usr/bin/env python3
"""Resume los precios de España para es/gasolineras.html y es/luz-por-horas.html.

  es-precios.py gasolina <json del Ministerio> <salida> [<salida anterior>]
  es-precios.py luz <salida> [<salida anterior>] <ficheros marginalpdbc de OMIE...>

Gasolineras: servicio REST del Ministerio para la Transición Ecológica (reutilización libre citando la fuente).
Luz: precio del mercado diario, OMIE (uso libre citando la fuente). No se usan los datos de Red Eléctrica:
su aviso legal solo permite publicarlos con fines no comerciales.
Si los datos no cuadran, termina con error y queda publicado lo anterior.
"""
import json, os, statistics, sys
from datetime import date, datetime, timedelta

PRODUCTOS = [('g95', 'Gasolina 95', 'Precio Gasolina 95 E5'), ('g98', 'Gasolina 98', 'Precio Gasolina 98 E5'),
             ('diesel', 'Diésel', 'Precio Gasoleo A'), ('premium', 'Diésel premium', 'Precio Gasoleo Premium'),
             ('glp', 'GLP (autogás)', 'Precio Gases licuados del petróleo')]
NOMBRES = {'01': 'Álava', '02': 'Albacete', '03': 'Alicante', '04': 'Almería', '05': 'Ávila', '06': 'Badajoz', '07': 'Illes Balears', '08': 'Barcelona',
           '09': 'Burgos', '10': 'Cáceres', '11': 'Cádiz', '12': 'Castellón', '13': 'Ciudad Real', '14': 'Córdoba', '15': 'A Coruña', '16': 'Cuenca',
           '17': 'Girona', '18': 'Granada', '19': 'Guadalajara', '20': 'Gipuzkoa', '21': 'Huelva', '22': 'Huesca', '23': 'Jaén', '24': 'León', '25': 'Lleida',
           '26': 'La Rioja', '27': 'Lugo', '28': 'Madrid', '29': 'Málaga', '30': 'Murcia', '31': 'Navarra', '32': 'Ourense', '33': 'Asturias', '34': 'Palencia',
           '35': 'Las Palmas', '36': 'Pontevedra', '37': 'Salamanca', '38': 'Santa Cruz de Tenerife', '39': 'Cantabria', '40': 'Segovia', '41': 'Sevilla',
           '42': 'Soria', '43': 'Tarragona', '44': 'Teruel', '45': 'Toledo', '46': 'Valencia', '47': 'Valladolid', '48': 'Bizkaia', '49': 'Zamora',
           '50': 'Zaragoza', '51': 'Ceuta', '52': 'Melilla'}


def num(s):
    try:
        return float(str(s).replace(',', '.'))
    except ValueError:
        return None


def leer(carpeta, nombre):
    try:
        with open(os.path.join(carpeta, nombre), encoding='utf-8') as f:
            return json.load(f)
    except (OSError, TypeError, ValueError):
        return None


def guardar(carpeta, nombre, datos):
    ruta = os.path.join(carpeta, nombre)
    os.makedirs(os.path.dirname(ruta), exist_ok=True)
    with open(ruta, 'w', encoding='utf-8') as f:
        json.dump(datos, f, ensure_ascii=False, separators=(',', ':'))


def gasolina(entrada, salida, antes=None):
    with open(entrada, encoding='utf-8-sig') as f:
        d = json.load(f)
    if d.get('ResultadoConsulta') != 'OK':
        sys.exit('El Ministerio no devolvió OK')
    cuando = datetime.strptime(d['Fecha'], '%d/%m/%Y %H:%M:%S')
    zonas = {k: [] for k in NOMBRES}
    for e in d['ListaEESSPrecio']:
        z, lat, lon = e['IDProvincia'], num(e['Latitud']), num(e['Longitud (WGS84)'])
        if z not in zonas or e['Tipo Venta'].upper() != 'P' or not lat or not lon:  # P: venta al público; las demás son solo para socios
            continue
        precios = [num(e.get(campo, '')) for _, _, campo in PRODUCTOS]
        if any(precios):
            zonas[z].append([e['Rótulo'].strip(), e['Dirección'].strip(), e['Municipio'].strip(), round(lat, 5), round(lon, 5), e['Horario'].strip(), precios])
    provincias, todos = [], [[] for _ in PRODUCTOS]
    for z, l in zonas.items():
        medias = []
        for i in range(len(PRODUCTOS)):
            v = [x[6][i] for x in l if x[6][i]]
            centro = statistics.median(v) if v else 0
            for x in l:  # un precio disparatado es un error de quien lo informó
                if x[6][i] and not 0.7 * centro <= x[6][i] <= 1.5 * centro:
                    x[6][i] = None
            v = [x[6][i] for x in l if x[6][i]]
            todos[i] += v
            medias.append(round(statistics.mean(v), 3) if v else None)
        l = [x for x in l if any(x[6])]
        if not l:
            continue
        guardar(salida, f'gasolina/{z}.json', {'fecha': cuando.isoformat(timespec='minutes'), 'estaciones': l})
        caja = [min(x[3] for x in l), min(x[4] for x in l), max(x[3] for x in l), max(x[4] for x in l)]
        provincias.append([z, NOMBRES[z], len(l), medias, caja])
    total = sum(p[2] for p in provincias)
    if total < 8000 or len(provincias) < 50:
        sys.exit(f'Muy pocas estaciones: {total} en {len(provincias)} provincias')
    media = [round(statistics.mean(v), 3) if v else None for v in todos]
    hoy = cuando.date().isoformat()
    historia = [h for h in (leer(antes, 'gasolina/resumen.json') or {}).get('historia', []) if h[0] != hoy][-399:]
    historia.append([hoy, media[0], media[2]])
    guardar(salida, 'gasolina/resumen.json', {'fecha': cuando.isoformat(timespec='minutes'), 'productos': [[k, n] for k, n, _ in PRODUCTOS], 'media': media,
                                              'total': total, 'provincias': sorted(provincias, key=lambda p: p[1].replace('Á', 'A')), 'historia': historia})
    print(total, 'estaciones,', hoy, media)


def ultimo_domingo(y, m):
    d = date(y, m, 31)
    return d - timedelta(days=(d.weekday() + 1) % 7)


def horas_del_dia(d):
    """Hora local de cada hora del día: 23 al adelantar el reloj en marzo, 25 al atrasarlo en octubre."""
    if d == ultimo_domingo(d.year, 3):
        return [h for h in range(24) if h != 2]
    if d == ultimo_domingo(d.year, 10):
        return sorted([*range(24), 2])
    return list(range(24))


def luz(salida, antes, ficheros):
    dias = dict((leer(antes, 'luz.json') or {}).get('dias', {}))
    for ruta in ficheros:
        with open(ruta, encoding='latin-1') as f:
            filas = [x.split(';') for x in f.read().splitlines()]
        filas = [x for x in filas if len(x) >= 6 and x[0].isdigit()]
        if not filas:
            sys.exit(f'{ruta}: sin precios')
        d = date(*map(int, filas[0][:3]))
        horas = horas_del_dia(d)
        precios = [float(x[COL_ES].replace(',', '.')) for x in sorted(filas, key=lambda x: int(x[3]))]
        paso = len(precios) // len(horas)  # desde octubre de 2025 hay un precio cada cuarto de hora
        if paso not in (1, 4) or len(precios) != paso * len(horas) or not all(-600 < p < 5000 for p in precios):
            sys.exit(f'{ruta}: {len(precios)} precios no cuadran con el {d}')
        dias[d.isoformat()] = [[h, round(sum(precios[i * paso:(i + 1) * paso]) / paso / 1000, 5)] for i, h in enumerate(horas)]
    if not dias:
        sys.exit('No hay ningún día')
    ult = sorted(dias)[-60:]
    guardar(salida, 'luz.json', {'dias': {k: dias[k] for k in ult}})
    print('luz:', len(ult), 'días, hasta', ult[-1])


COL_ES = 5  # Año;Mes;Día;Periodo;MarginalPT;MarginalES

if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'gasolina':
        gasolina(*a[1:])
    else:
        luz(a[1], a[2], a[3:])
