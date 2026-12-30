#!/usr/bin/env python3
"""Resume la encuesta semanal de precios de la ANP para br/combustivel.html.

Uso: python3 herramientas/combustivel-br.py <carpeta de salida> <csv...>

Lo corre .github/workflows/brasil.yml, que deja la salida en la rama "datos-br".
Salida: combustivel.json {fechas, postos, cidades: [[nombre, estado, archivo, cantidad]], estados: [[sigla, [promedio, mínimo, máximo] por producto]], pais}
y un archivo por ciudad (p/sp-campinas.json): [[nombre, marca, dirección, barrio, [precio por producto], [días de antigüedad por producto]]].
"""
import collections, csv, datetime, json, os, re, shutil, statistics, sys, unicodedata

PRODUCTOS = ('GASOLINA', 'ETANOL', 'GASOLINA ADITIVADA', 'DIESEL S10', 'DIESEL', 'GNV', 'GLP')
MARCAS = {'BRANCA': 'Bandeira branca', 'VIBRA': 'Petrobras (Vibra)', 'RAIZEN': 'Shell (Raízen)', 'IPIRANGA': 'Ipiranga', 'ALE': 'Ale', 'SABBÁ': 'Shell (Sabbá)', "ATEM' S": 'Atem', 'NACIONAL GÁS BUTANO': 'Nacional Gás', 'RAIZEN MIME': 'Shell (Raízen Mime)', 'SUPERGASBRAS ENERGIA': 'Supergasbras'}
CHICAS = {'DE', 'DO', 'DA', 'DOS', 'DAS', 'E', 'EM', 'COM', 'D'}

sin = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c))
# La ANP escribe sin acentos: se ponen los de las palabras más comunes
ACENTOS = {sin(w).upper(): w for w in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'br-acentos.txt'), encoding='utf-8').read().split()}


def prolijo(s, largo=70):
    s = re.sub(r'\s+', ' ', s or '').strip(' .,-')
    s = re.sub(r'[\s-]+(LTDA|EIRELI|EPP|ME|S/?A|S\.A\.?)\.?$', '', re.sub(r'[\s-]+(LTDA|EIRELI|EPP|ME)\.?$', '', s))
    return ' '.join(w.lower() if i and w in CHICAS else w if re.search(r'\d', w) or re.fullmatch(r'[IVX]+|BR|SP|KM|[A-Z]\.?|([A-Z]\.)+[A-Z]?', w) else ACENTOS.get(w.strip(',').upper(), re.sub(r'(?<=..)coes$', 'ções', re.sub(r'(?<=..)ao$', 'ão', re.sub(r'(?<=..)cao$', 'ção', w.capitalize())))) + (',' if w.endswith(',') and w.strip(',').upper() in ACENTOS else '') for i, w in enumerate(s.split(' ')))[:largo]


def clave(uf, ciudad):
    return uf.lower() + '-' + re.sub(r'[^a-z0-9]+', '-', sin(ciudad.lower())).strip('-')


def main():
    salida, *archivos = sys.argv[1:]
    postos, crudos = {}, collections.defaultdict(list)
    for f in archivos:
        with open(f, encoding='utf-8-sig', newline='') as a:
            for x in csv.DictReader(a, delimiter=';'):
                p = x['Produto'].strip()
                if p not in PRODUCTOS:
                    continue
                precio, dia = float(x['Valor de Venda'].replace(',', '.')), datetime.datetime.strptime(x['Data da Coleta'], '%d/%m/%Y').date()
                uf, ciudad = x['Estado - Sigla'].strip(), re.sub(r'\s+', ' ', x['Municipio']).strip()
                e = postos.setdefault((uf, ciudad, x['CNPJ da Revenda'].strip(), p == 'GLP'), {'x': x, 'p': {}})
                i = PRODUCTOS.index(p)
                if i not in e['p'] or dia > e['p'][i][1]:
                    e['p'][i] = (precio, dia)
    if len(postos) < 3000:
        sys.exit(f'Vinieron muy pocos puestos: {len(postos)}')
    hoy = max(d for e in postos.values() for _, d in e['p'].values())
    if (datetime.date.today() - hoy).days > 45:
        sys.exit(f'Los datos son viejos: {hoy}')
    for (uf, *_), e in postos.items():
        for i, (v, _) in e['p'].items():
            crudos[uf, i].append(v)
    medio, sacados = {k: statistics.median(l) for k, l in crudos.items()}, 0
    ciudades, estados = collections.defaultdict(list), collections.defaultdict(list)
    for (uf, ciudad, _, _), e in sorted(postos.items(), key=lambda p: p[0][:3]):
        # Un precio muy lejos del resto del estado casi siempre es un error de carga
        for i in [i for i, (v, _) in e['p'].items() if not 0.6 < v / medio[uf, i] < 1.6]:
            del e['p'][i]; sacados += 1
        if not e['p']:
            continue
        x, numero = e['x'], e['x']['Numero Rua'].strip()
        calle = prolijo(x['Nome da Rua']) + (f', {numero}' if numero and numero.upper() not in ('S/N', 'SN', '0') else '')
        marca = x['Bandeira'].strip()
        ciudades[uf, ciudad].append([prolijo(x['Revenda']), MARCAS.get(marca, prolijo(marca)), calle, prolijo(x['Bairro']), [e['p'][i][0] if i in e['p'] else 0 for i in range(len(PRODUCTOS))], [(hoy - e['p'][i][1]).days if i in e['p'] else 0 for i in range(len(PRODUCTOS))]])
        for i, (v, _) in e['p'].items():
            estados[uf, i].append(v); estados['', i].append(v)
    shutil.rmtree(os.path.join(salida, 'p'), ignore_errors=True); os.makedirs(os.path.join(salida, 'p'))
    guardar = lambda n, d: json.dump(d, open(os.path.join(salida, n), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    lista = []
    for (uf, c), l in sorted(ciudades.items(), key=lambda p: (-len(p[1]), p[0])):
        k = clave(uf, c); guardar(f'p/{k}.json', l); lista.append([prolijo(c), uf, k, len(l)])
    resumen = lambda uf: [[round(statistics.mean(l), 2), min(l), max(l)] if len(l := estados[uf, i]) >= 3 else 0 for i in range(len(PRODUCTOS))]
    desde = min(d for e in postos.values() for _, d in e['p'].values())
    guardar('combustivel.json', {'fechas': [desde.isoformat(), hoy.isoformat()], 'postos': len(postos), 'cidades': lista, 'estados': [[u, resumen(u)] for u in sorted({k[0] for k in ciudades})], 'pais': resumen('')})
    print(f'{len(postos)} puestos, {len(lista)} ciudades, {sacados} precios sacados por raros, hasta {hoy}')


if __name__ == '__main__':
    main()
