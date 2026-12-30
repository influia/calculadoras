#!/usr/bin/env python3
"""Resume las tasas de préstamos por banco del Banco Central do Brasil para br/juros-dos-bancos.html.

Uso: python3 herramientas/juros-br.py <semana.json> <mes.json> <carpeta de salida>
     python3 herramientas/juros-br.py --fechas <fechas-d.json> <fechas-m.json>   (imprime la última semana y el último mes)

Lo corre .github/workflows/brasil.yml, que deja la salida en la rama "datos-br".
Salida: juros.json {semana, mes, tipos: {clave: [[banco, % al mes, 1 si es banco de una marca de autos]]}}.
"""
import datetime, json, os, re, sys

DIARIAS = {'pessoal': 'Crédito pessoal não consignado - Prefixado', 'inss': 'Crédito pessoal consignado INSS - Prefixado',
           'privado': 'Crédito pessoal consignado privado - Prefixado', 'publico': 'Crédito pessoal consignado público - Prefixado',
           'veiculo': 'Aquisição de veículos - Prefixado', 'cheque': 'Cheque especial - Prefixado',
           'rotativo': 'Cartão de crédito - rotativo total - Prefixado', 'parcelado': 'Cartão de crédito - parcelado - Prefixado'}
MENSUALES = {'imovel': 'Financiamento imobiliário com taxas reguladas - Pós-fixado referenciado em TR',
             'imovelmercado': 'Financiamento imobiliário com taxas de mercado - Pós-fixado referenciado em TR'}
MESES = 'Jan Fev Mar Abr Mai Jun Jul Ago Set Out Nov Dez'.split()
# Los nombres del Banco Central vienen abreviados y en mayúsculas
NOMBRES = {'BCO DO BRASIL': 'Banco do Brasil', 'CAIXA ECONOMICA FEDERAL': 'Caixa', 'ITAÚ UNIBANCO': 'Itaú', 'ITAÚ UNIBANCO HOLDING': 'Itaú', 'BCO SANTANDER (BRASIL)': 'Santander',
           'SANTANDER': 'Santander Financeira', 'BCO BRADESCO': 'Bradesco', 'BCO BRADESCO FINANC.': 'Bradesco Financiamentos', 'NU FINANCEIRA': 'Nubank', 'BANCO INTER': 'Banco Inter', 'BCO C6': 'C6 Bank',
           'BCO C6 CONSIG': 'C6 Consig', 'PICPAY BANK - BANCO MÚLTIPLO': 'PicPay', 'MERCADO CRÉDITO': 'Mercado Pago', 'BCO BV': 'Banco BV', 'BCO VOTORANTIM': 'Banco Votorantim (BV)', 'BANCO PAN': 'Banco Pan', 'PAN FINAN': 'Pan Financeira',
           'BCO DO ESTADO DO RS': 'Banrisul', 'BRB - BCO DE BRASILIA': 'BRB', 'BRB': 'BRB Financeira', 'BCO DO EST. DE SE': 'Banese', 'BCO DO EST. DO PA': 'Banpará', 'BCO BANESTES': 'Banestes', 'BCO DO NORDESTE DO BRASIL': 'Banco do Nordeste',
           'BCO DA AMAZONIA': 'Banco da Amazônia', 'BANCO COOPERATIVO SICREDI': 'Sicredi', 'BANCO SICOOB': 'Sicoob', 'BCO CSF': 'Carrefour (Banco CSF)', 'MIDWAY': 'Riachuelo (Midway)', 
           'LUIZACRED': 'Luizacred (Magalu)', 'MAGALUPAY': 'MagaluPay', 'REALIZE': 'Realize (Renner)', 'PEFISA': 'Pefisa (Pernambucanas)', 'BANCO BRADESCARD': 'Bradescard', 'PORTOSEG': 'Porto Bank (Portoseg)',
           'MONEE': 'Monee (Shopee)', 'CLOUDWALK FINANCEIRA': 'CloudWalk (InfinitePay)', '99PAY': '99Pay', 'NEON FINANCEIRA': 'Neon', 'BCO XP': 'XP', 'BANCO BTG PACTUAL': 'BTG Pactual', 'BCO SAFRA': 'Safra', 'BCO. J.SAFRA': 'J. Safra', 'SAFRA': 'Safra Financeira',
           'BCO BMG': 'BMG', 'BCO AGIBANK': 'Agibank', 'BCO CREFISA': 'Banco Crefisa', 'CREFISA': 'Crefisa', 'BCO MERCANTIL DO BRASIL': 'Banco Mercantil', 'FIN. ITAU CBD': 'Itaú CBD (Extra e Pão de Açúcar)', 'SCFI EFÍ': 'Efí', 'BCO GM': 'Chevrolet (Banco GM)',
           'BCO RCI BRASIL': 'Renault e Nissan (Mobilize)', 'BMW': 'BMW', 'BCO STELLANTIS': 'Stellantis (Fiat, Jeep, Peugeot)', 'STELLANTIS FINANCIAMENTOS': 'Stellantis Financiamentos', 'BANCO HYUNDAI CAPITAL BRASIL': 'Hyundai', 'BCO TOYOTA DO BRASIL': 'Toyota', 'BCO HONDA': 'Honda',
           'BCO VOLKSWAGEN': 'Volkswagen', 'BCO YAMAHA MOTOR': 'Yamaha', 'BCO MERCEDES-BENZ': 'Mercedes-Benz', 'SUMUP': 'SumUp', 'MEUTUDO': 'meutudo', 'BANCO DIGIO': 'Digio', 'BANCO ORIGINAL': 'Banco Original', 'APE POUPEX': 'Poupex', 'BCO BRADESCO FINANC': 'Bradesco Financiamentos', 'BCO DO EST. DE SE': 'Banese', 'BCO TRIANGULO': 'Tribanco (Triângulo)', 'PARANA BCO': 'Paraná Banco', 'BCO DAYCOVAL': 'Daycoval', 'BANCOSEGURO': 'BancoSeguro (PagBank)'}
FABRICA = {'Chevrolet (Banco GM)', 'Renault e Nissan (Mobilize)', 'BMW', 'Stellantis (Fiat, Jeep, Peugeot)', 'Stellantis Financiamentos', 'Hyundai', 'Toyota', 'Honda', 'Volkswagen', 'Yamaha', 'Mercedes-Benz'}
CAMIONES = re.compile(r'SCANIA|VOLVO|TRATON|CNH|CATERPILLAR|LAGE LANDEN|JOHN DEERE|KOMATSU|PACCAR|STARA')


def nombre(s):
    s = re.sub(r'\s+', ' ', s).strip()
    if s in NOMBRES:
        return NOMBRES[s]
    c = s  # se sacan S.A., CFI, SCFI y BM del final, una por una
    while c not in NOMBRES:
        d = re.sub(r'[\s-]+(S\.?\s?/?A\.?|S\.?C\.?F\.?I\.?|C\.?F\.?I\.?|BM|LTDA)$', '', c).strip(' -.,')
        if d == c:
            break
        c = d
    if c in NOMBRES:
        return NOMBRES[c]
    c = re.sub(r'\bBCO\b\.?', 'Banco', c)
    chicas = {'DE', 'DO', 'DA', 'DOS', 'DAS', 'E'}
    return ' '.join(w.lower() if i and w in chicas else w if (len(w) <= 3 and w != 'VIA') or any(x.islower() for x in w) else w.capitalize() for i, w in enumerate(c.split(' ')))


def tasas(filas, modalidad):
    mejor = {}
    for x in filas:
        if x['Modalidade'] != modalidad or 'JUR' in (x.get('Segmento') or '').upper() or CAMIONES.search(x['InstituicaoFinanceira']):
            continue
        t = float(x['TaxaJurosAoMes'] or 0)
        if t > 0:
            n = nombre(x['InstituicaoFinanceira'])
            mejor[n] = min(t, mejor.get(n, 1e9))
    return [[n, t, *([1] if n in FABRICA else [])] for n, t in sorted(mejor.items(), key=lambda p: (p[1], p[0]))]


def main():
    if sys.argv[1] == '--fechas':
        d, m = (json.load(open(f, encoding='utf-8'))['value'] for f in sys.argv[2:4])
        f = max(x['inicioPeriodo'] for x in d if x['tipoModalidade'] == 'D')
        g = max(x['inicioPeriodo'] for x in m if x['tipoModalidade'] == 'M')
        print(f, f'{MESES[int(g[5:7]) - 1]}-{g[:4]}')
        return
    semana, mes = (json.load(open(f, encoding='utf-8'))['value'] for f in sys.argv[1:3])
    tipos = {**{k: tasas(semana, m) for k, m in DIARIAS.items()}, **{k: tasas(mes, m) for k, m in MENSUALES.items()}}
    pocos = {k: len(l) for k, l in tipos.items() if len(l) < (3 if k in MENSUALES else 8)}
    if pocos or len(tipos['pessoal']) < 30:
        sys.exit(f'Vinieron muy pocos bancos: {pocos}')
    fin = semana[0]['FimPeriodo']
    if (datetime.date.today() - datetime.date.fromisoformat(fin)).days > 60:
        sys.exit(f'Los datos son viejos: {fin}')
    os.makedirs(sys.argv[3], exist_ok=True)
    salida = {'semana': [semana[0]['InicioPeriodo'], fin], 'mes': mes[0].get('anoMes', ''), 'tipos': tipos}
    json.dump(salida, open(os.path.join(sys.argv[3], 'juros.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print({k: len(l) for k, l in tipos.items()}, salida['semana'], salida['mes'])


if __name__ == '__main__':
    main()
