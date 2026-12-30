#!/usr/bin/env python3
"""Resume los precios de Portugal para pt/luz-hora-a-hora.html y pt/combustivel-mais-barato.html.

  pt-precos.py luz <salida> <salida anterior> <ficheros marginalpdbc de OMIE...>
  pt-precos.py combustivel <salida> <salida anterior> <json de la DGEG, uno por combustible: CLAVE.json...>

Luz: precio del mercado diario, OMIE, columna de Portugal (uso libre citando la fuente).
Combustible: DGEG, Preços dos Combustíveis (información gratuita y de uso libre, citando a la DGEG, con la fecha y sin alterarla).
Si los datos no cuadran, termina con error y queda publicado lo anterior.
"""
import json, os, re, statistics, sys
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

COL_PT = 4  # Año;Mes;Día;Periodo;MarginalPT;MarginalES
MADRID, LISBOA = ZoneInfo('Europe/Madrid'), ZoneInfo('Europe/Lisbon')
PRODUTOS = [('g95', 'Gasolina simples 95'), ('g98', 'Gasolina 98'), ('gasoleo', 'Gasóleo simples'), ('gasoleoesp', 'Gasóleo especial'), ('gpl', 'GPL Auto')]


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


def luz(salida, antes, ficheros):
    """El día de OMIE empieza a medianoche en Madrid: en Portugal continental son las 23 h del día anterior.
    Se guarda por día y hora de Lisboa, así que la hora de las 23 llega con el fichero del día siguiente."""
    horas = {}
    for dia, l in ((leer(antes, 'luz.json') or {}).get('dias', {})).items():
        for h, p, u in l:
            horas[(dia, u)] = (h, p)
    for ruta in ficheros:
        with open(ruta, encoding='latin-1') as f:
            filas = [x.split(';') for x in f.read().splitlines()]
        filas = [x for x in filas if len(x) >= 6 and x[0].isdigit()]
        if not filas:
            sys.exit(f'{ruta}: sin precios')
        d = date(*map(int, filas[0][:3]))
        ini = datetime(d.year, d.month, d.day, tzinfo=MADRID).timestamp()
        sig = d + timedelta(days=1)
        n = round((datetime(sig.year, sig.month, sig.day, tzinfo=MADRID).timestamp() - ini) / 3600)  # 23, 24 o 25
        precios = [float(x[COL_PT].replace(',', '.')) for x in sorted(filas, key=lambda x: int(x[3]))]
        paso = len(precios) // n
        if paso not in (1, 4) or len(precios) != paso * n or not all(-600 < p < 5000 for p in precios):
            sys.exit(f'{ruta}: {len(precios)} precios no cuadran con el {d}')
        for i in range(n):
            t = datetime.fromtimestamp(ini + i * 3600, LISBOA)
            horas[(t.date().isoformat(), int(ini + i * 3600))] = (t.hour, round(sum(precios[i * paso:(i + 1) * paso]) / paso / 1000, 5))
    dias = {}
    for (dia, u), (h, p) in sorted(horas.items(), key=lambda x: x[0][1]):
        dias.setdefault(dia, []).append([h, p, u])
    dias = {k: v for k, v in dias.items() if len(v) > 1}  # la hora suelta de la víspera del primer fichero
    if not dias:
        sys.exit('No hay ningún día')
    ult = sorted(dias)[-60:]
    guardar(salida, 'luz.json', {'dias': {k: dias[k] for k in ult}})
    print('luz:', len(ult), 'días, hasta', ult[-1])


def numero(s):
    m = re.search(r'\d+(?:[.,]\d+)?', str(s or ''))
    return float(m.group().replace(',', '.')) if m else None


def combustivel(salida, antes, ficheros):
    postos = {}
    for ruta in ficheros:
        clave = os.path.splitext(os.path.basename(ruta))[0]
        i = [k for k, _ in PRODUTOS].index(clave)
        with open(ruta, encoding='utf-8-sig') as f:
            d = json.load(f)
        if not d.get('status') or not isinstance(d.get('resultado'), list):
            sys.exit(f'{ruta}: la DGEG no devolvió resultados')
        for e in d['resultado']:
            lat, lon, p = numero(e.get('Latitude')), e.get('Longitude'), numero(e.get('Preco'))
            try:
                lon = float(str(lon).replace(',', '.'))
            except ValueError:
                continue
            if not lat or not p or not (32 < lat < 43 and -32 < lon < -6):
                continue
            x = postos.setdefault(e['Id'], {'nome': (e.get('Nome') or '').strip(), 'marca': (e.get('Marca') or '').strip(), 'morada': ', '.join(t.strip() for t in (e.get('Morada'), e.get('Localidade')) if t and t.strip()),
                                            'mun': (e.get('Municipio') or '').strip(), 'dis': (e.get('Distrito') or '').strip(), 'lat': round(lat, 5), 'lon': round(lon, 5), 'p': [None] * len(PRODUTOS), 'f': ''})
            if x['p'][i] is None or p < x['p'][i]:
                x['p'][i] = p
            x['f'] = max(x['f'], str(e.get('DataAtualizacao') or '')[:16])
    zonas = {}
    for x in postos.values():
        zonas.setdefault(x['dis'], []).append(x)
    distritos, todos = [], [[] for _ in PRODUTOS]
    for nome, l in sorted(zonas.items()):
        medias = []
        for i in range(len(PRODUTOS)):
            v = [x['p'][i] for x in l if x['p'][i]]
            centro = statistics.median(v) if v else 0
            for x in l:  # un precio disparatado es un error de quien lo informó: no se muestra
                if x['p'][i] and not 0.7 * centro <= x['p'][i] <= 1.5 * centro:
                    x['p'][i] = None
            v = [x['p'][i] for x in l if x['p'][i]]
            todos[i] += v
            medias.append(round(statistics.mean(v), 3) if v else None)
        l = [x for x in l if any(x['p'])]
        if not nome or not l:
            continue
        id_ = re.sub(r'[^a-z]+', '-', nome.lower().translate(str.maketrans('áàâãéêíóôõúç', 'aaaaeeiooouc'))).strip('-')
        guardar(salida, f'combustivel/{id_}.json', {'postos': [[x['marca'] or x['nome'], x['morada'], x['mun'], x['lat'], x['lon'], x['f'], x['p']] for x in l]})
        distritos.append([id_, nome, len(l), medias, [min(x['lat'] for x in l), min(x['lon'] for x in l), max(x['lat'] for x in l), max(x['lon'] for x in l)]])
    total = sum(d[2] for d in distritos)
    if total < 1500 or len(distritos) < 18 or not todos[0] or not todos[2]:
        sys.exit(f'Muy pocos postos: {total} en {len(distritos)} distritos')
    agora = datetime.now(LISBOA)
    media, hoje = [round(statistics.mean(v), 3) if v else None for v in todos], agora.date().isoformat()
    historia = [h for h in (leer(antes, 'combustivel/resumo.json') or {}).get('historia', []) if h[0] != hoje][-399:] + [[hoje, media[0], media[2]]]
    guardar(salida, 'combustivel/resumo.json', {'data': agora.isoformat(timespec='minutes'), 'produtos': [list(p) for p in PRODUTOS], 'media': media, 'total': total, 'distritos': distritos, 'historia': historia})
    print(total, 'postos,', hoje, media)


if __name__ == '__main__':
    a = sys.argv[1:]
    {'luz': luz, 'combustivel': combustivel}[a[0]](a[1], a[2], a[3:])
