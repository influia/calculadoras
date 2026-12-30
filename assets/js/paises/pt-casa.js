/* Portugal: casa, coche, energía, fechas y vida diaria. Cifras compartidas en pt.js. Necesita pt-impostos.js (IMT). */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pt.util;
  const { $f, n, D, F, entero, pos, lerData, mais, maisMeses, dias, data, mesesEntre, anosMeses, cuota, capital, imt, selo, TIPO, IMTFonte, saida, erro, R, din, num, pct, op, dt, simNao, quando, COR } = U;
  const H = d => R(Object.assign({ cat: 'hogar' }, d)), Q = d => R(Object.assign({ cat: 'fechas' }, d));
  const m0 = h => h.montos[0];
  const F2 = {
    renda: { t: 'Aviso 24199/2026/2: coeficiente das rendas de 2027', url: 'https://diariodarepublica.pt/' },
    iuc: { t: 'Código do IUC', url: 'https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/ciuc/Pages/codigo-do-iuc-indice.aspx' },
    isv: { t: 'Código do ISV', url: 'https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cisv/Pages/codigo-do-isv-indice.aspx' },
    erse: { t: 'ERSE: tarifas e preços', url: 'https://www.erse.pt/atividade/regulacao/tarifas-e-precos-eletricidade/' },
    dgeg: { t: 'DGEG: preços dos combustíveis', url: 'https://precoscombustiveis.dgeg.gov.pt/' },
    irn: { t: 'Casa Pronta (Instituto dos Registos e do Notariado)', url: 'https://justica.gov.pt/Servicos/Casa-Pronta' },
    estrada: { t: 'Código da Estrada', url: 'https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-lei/1994-34537575' }
  };
  const PRECO = { gasolina: D.gasolina, gasoleo: D.gasoleo };

  /* ==================== CASA ==================== */
  H({
    id: 'custos-compra-casa', prioridad: -2, titulo: 'Custos de comprar casa', corto: 'IMT, selo, escritura e a entrada que precisa.',
    desc: 'Some todos os custos de comprar casa em Portugal: IMT, imposto do selo, escritura e registo, custos do crédito e entrada.',
    fuentes: [IMTFonte, F2.irn], ayuda: 'IMT e selo de 2027 para o continente. Escritura e registos: 375 € no Casa Pronta sem crédito ou 700 € com crédito; num notário pode custar mais. Avaliação e comissões do banco são estimativas: mude-as.',
    campos: [din('p', 'Preço da casa', 230000), TIPO, din('c', 'Crédito', 190000), din('b', 'Avaliação e comissões do banco', 850, 'Só se pedir crédito.'), din('o', 'Outros (mudança, obras, móveis)', 3000)],
    calcular(v) { if (!(v.p > 0)) return erro('Indique o preço.'); const cr = Math.min(v.p, pos(v.c)), i = imt(v.p, v.tipo), s = selo(v.p, v.tipo === 'jovem'), e = cr ? 700 : 375, sc = cr * 0.006, b = cr ? pos(v.b) : 0, t = i + s + e + sc + b + pos(v.o); return saida('Dinheiro que precisa de ter', v.p - cr + t, [['Entrada', v.p - cr], ['IMT', i], ['Imposto do selo da compra', s], cr > 0 && ['Imposto do selo do crédito (0,6 %)', sc], ['Escritura e registos', e], b > 0 && ['Banco', b], pos(v.o) > 0 && ['Outros', pos(v.o)], ['Custos sem a entrada', t], ['Custos sobre o preço', t / v.p * 100, 'pct']], [cr / v.p > 0.9 && 'O crédito passa 90 % do preço: só é possível com a garantia do Estado para jovens ou em casas do próprio banco.', 'Quem compra não paga a comissão da agência: paga quem vende, salvo acordo diferente.']); },
    claves: [/custos?.*(comprar|compra).*casa|comprar casa|escritura/], desdeTexto: h => ({ p: m0(h) })
  });

  H({
    id: 'atualizacao-renda', prioridad: 0, titulo: 'Atualização da renda em 2027', corto: 'Quanto pode subir a renda da casa.',
    desc: `Calcule a nova renda em 2027 com o coeficiente oficial de ${n(D.rendas, 4)} (mais 2,56 %), e quando o senhorio a pode aplicar.`,
    fuentes: [F2.renda], ayuda: 'Aviso 24199/2026/2: coeficiente de 1,0256 para 2027. Vale para rendas de habitação, comércio e rústicas quando o contrato não diz outra coisa. O senhorio avisa por escrito com 30 dias de antecedência e só depois de um ano de contrato ou da última atualização.',
    campos: [din('r', 'Renda atual', 750), pct('c', 'Atualização', 2.56), dt('u', 'Última atualização ou início', '2026-03-01')],
    calcular(v) { if (!(v.r > 0)) return erro('Indique a renda.'); const x = Math.ceil(v.r * (1 + pos(v.c) / 100) * 100 - 1e-6) / 100, u = lerData(v.u); let d = u && maisMeses(u, 12); if (d && d < new Date(2027, 0, 1)) d = new Date(2027, 0, 1); return saida('Nova renda', x, [['Aumento por mês', x - v.r], ['Aumento por ano', (x - v.r) * 12], d && ['Não antes de', data(d), 'texto'], d && ['Aviso até', data(mais(d, -30)), 'texto']], ['O aumento não é automático: sem carta do senhorio, continua a pagar o mesmo.', 'Se o senhorio não atualizou nos anos anteriores, pode somar os coeficientes que não usou nos últimos três anos.']); },
    claves: [/(atualiza|aumento|subi).*renda|renda.*(subi|aument)/], desdeTexto: h => ({ r: m0(h) })
  });

  H({
    id: 'quanto-renda-posso-pagar', prioridad: 2, titulo: 'Que renda posso pagar', corto: 'E quanto precisa para entrar na casa.',
    desc: 'Calcule a renda que cabe no seu rendimento, a taxa de esforço e o dinheiro de que precisa para entrar: rendas adiantadas e caução.',
    fuentes: [{ t: 'Portal da Habitação', url: 'https://www.portaldahabitacao.pt/' }], ayuda: 'Regra habitual: até 35 % do rendimento líquido. A lei em vigor no fim de 2026 permite pedir até duas rendas adiantadas e até duas de caução; há uma proposta no Parlamento para mudar estes limites.',
    campos: [din('r', 'Rendimento líquido da família', 1900), pct('e', 'Esforço máximo', 35), din('a', 'Renda que viu', 800), num('ad', 'Rendas adiantadas, com a do mês', 2), num('ca', 'Meses de caução', 2)],
    calcular(v) { if (!(v.r > 0)) return erro('Indique o rendimento.'); const x = v.r * pos(v.e) / 100, i = pos(v.a) * (pos(v.ad) + pos(v.ca)); return saida('Renda máxima', x, [v.a > 0 && ['Esforço com a renda que viu', v.a / v.r * 100, 'pct'], ['Fica-lhe para o resto', v.r - pos(v.a)], ['Para entrar na casa', i], ['Rendimento para essa renda', pos(v.a) / Math.max(0.01, pos(v.e) / 100)]], [v.a > x ? `A renda que viu passa o seu limite em ${$f(v.a - x)}.` : 'A renda que viu cabe no seu limite.', 'Se tiver até 35 anos, veja o Porta 65. Registe o contrato: sem ele não pode deduzir a renda no IRS.']); },
    claves: [/renda.*(posso|pagar)|arrendar/], desdeTexto: h => ({ r: m0(h) })
  });

  H({
    id: 'comprar-ou-arrendar', prioridad: 3, titulo: 'Comprar ou arrendar casa', corto: 'O que sai mais barato ao fim de uns anos.',
    desc: 'Compare o património ao fim de uns anos se comprar casa ou se arrendar e investir a entrada, com juros, IMT, obras e valorização.',
    fuentes: [IMTFonte, F2.renda], ayuda: 'Se arrenda, investe a entrada e a diferença mensal quando a renda for mais baixa. Se compra, conta o valor da casa menos a dívida. É uma simulação: a valorização e a rentabilidade não estão garantidas.',
    campos: [din('p', 'Preço da casa', 230000), din('e', 'Entrada', 40000), pct('t', 'Taxa do crédito', 4.1), num('k', 'Prazo do crédito', 30, 'anos'), din('r', 'Renda de uma casa igual', 950), num('a', 'Anos a comparar', 10, 'anos'), pct('vz', 'Valorização da casa por ano', 2.5), pct('sr', 'Subida da renda por ano', 2.5), pct('ri', 'Rentabilidade líquida do dinheiro', 2.5), din('m', 'IMI, condomínio e obras por ano', 1500)],
    calcular(v) {
      if (!(v.p > 0 && v.a > 0 && v.k > 0 && v.r > 0)) return erro('Preencha os dados.'); const c = pos(v.p - pos(v.e)), i = pos(v.t) / 1200, q = cuota(c, i, v.k * 12), ini = pos(v.e) + imt(v.p, 'hpp') + selo(v.p) + c * 0.006 + 1500, r = Math.pow(1 + (v.ri || 0) / 100, 1 / 12) - 1; let inv = ini, casaInv = 0, renda = v.r, div = c; const M = Math.round(v.a * 12);
      for (let m = 1; m <= M; m++) { const q1 = m <= v.k * 12 ? q : 0, gc = q1 + pos(v.m) / 12, d = gc - renda; inv = inv * (1 + r) + Math.max(0, d); casaInv = casaInv * (1 + r) + Math.max(0, -d); if (q1) div = Math.max(0, div * (1 + i) - q1); if (m % 12 === 0) renda *= 1 + (v.sr || 0) / 100; }
      const casa = v.p * Math.pow(1 + (v.vz || 0) / 100, v.a), A = casa - div + casaInv, x = A - inv;
      return saida(x >= 0 ? 'Comprar deixa mais' : 'Arrendar deixa mais', Math.abs(x), [['Património se comprar', A], ['Património se arrendar', inv], ['Prestação do crédito', q], ['Valor da casa no fim', casa], ['Dívida que resta', div]], ['Quanto mais anos ficar na casa, melhor sai comprar, porque os custos iniciais se diluem.', 'Experimente mudar a valorização: é o que mais altera o resultado.']);
    },
    claves: [/comprar ou arrendar|arrendar ou comprar/], desdeTexto: h => ({ p: h.montos[0], r: h.montos[1] })
  });

  H({
    id: 'rentabilidade-arrendamento', prioridad: 6, titulo: 'Rentabilidade de uma casa para arrendar', corto: 'Bruta, líquida e depois do IRS.',
    desc: 'Calcule a rentabilidade de comprar uma casa para arrendar em Portugal, com IMT de segunda habitação, despesas, meses vazios e IRS.',
    fuentes: [IMTFonte, F.cirs], ayuda: 'Rentabilidade líquida = (rendas − despesas − IRS) ÷ (preço + impostos + obras). IRS de 25 %, ou menos se o contrato for de cinco anos ou mais.',
    campos: [din('p', 'Preço', 160000), din('o', 'Obras e móveis', 8000), din('r', 'Renda mensal', 850), num('v', 'Meses vazios por ano', 0.5, 'meses'), din('d', 'IMI, condomínio, seguro e reparações por ano', 1300), op('t', 'IRS', '25', [['25', '25 % (menos de 5 anos)'], ['15', '15 % (5 a 10 anos)'], ['10', '10 % (10 a 20 anos)']])],
    calcular(v) { if (!(v.p > 0 && v.r > 0)) return erro('Indique o preço e a renda.'); const im = imt(v.p, 'sec') + selo(v.p) + 375, I = v.p + im + pos(v.o), b = v.r * pos(12 - pos(v.v)), l = b - pos(v.d), x = pos(l) * +v.t / 100, g = l - x; return saida('Rentabilidade líquida por ano', g / I * 100, [['Rentabilidade bruta', v.r * 12 / v.p * 100, 'pct'], ['Investimento total', I], ['Impostos e escritura', im], ['Fica por ano', g], ['Anos para recuperar o investimento', g > 0 ? I / g : 0, 'num', 'anos']], [`Compare com um depósito ou com os Certificados de Aforro, que não têm obras nem inquilinos.`], { f: 'pct' }); },
    claves: [/rentabilidade.*(casa|arrend|imove)|investir.*casa/], desdeTexto: h => ({ p: h.montos[0], r: h.montos[1] })
  });

  H({
    id: 'vender-casa', prioridad: 6, titulo: 'Vender casa: quanto fica', corto: 'Depois da dívida, da agência e das mais-valias.',
    desc: 'Calcule quanto dinheiro lhe fica ao vender a casa em Portugal: comissão da agência com IVA, dívida ao banco, certificados e IRS.',
    fuentes: [F.cirs, F2.irn], ayuda: 'A comissão da agência costuma ser de 5 % mais IVA. Calcule o IRS na calculadora de mais-valias e escreva-o aqui.',
    campos: [din('p', 'Preço de venda', 250000), pct('c', 'Comissão da agência', 5), din('d', 'Dívida ao banco', 80000), pct('a', 'Comissão de amortização', 0, '0 % na taxa variável; até 2 % na fixa.'), din('o', 'Certificado energético e documentos', 350), din('i', 'IRS das mais-valias', 0)],
    calcular(v) { if (!(v.p > 0)) return erro('Indique o preço.'); const c = v.p * pos(v.c) / 100 * 1.23, a = pos(v.d) * pos(v.a) / 100, x = v.p - c - pos(v.d) - a - pos(v.o) - pos(v.i); return saida('Fica para si', x, [['Agência com IVA', -c], ['Dívida ao banco', -pos(v.d)], a > 0 && ['Comissão de amortização', -a], ['Certificado e documentos', -pos(v.o)], pos(v.i) > 0 && ['IRS', -v.i], ['Poupança se vender sem agência', c]], 'O IRS só se paga no ano seguinte: guarde esse dinheiro.'); },
    claves: [/vender (a )?casa|comissao.*(agencia|imobiliaria)/], desdeTexto: h => ({ p: m0(h) })
  });

  H({
    id: 'condominio', prioridad: 8, titulo: 'Quota do condomínio', corto: 'A sua parte por permilagem e o fundo de reserva.',
    desc: 'Calcule a sua quota mensal do condomínio pela permilagem, com o fundo comum de reserva de pelo menos 10 % e a parte de uma obra.',
    fuentes: [{ t: 'Código Civil, artigo 1424.º, e Decreto-Lei 268/94', url: 'https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-lei/1994-114245100' }], ayuda: 'As despesas repartem-se pela permilagem, salvo se o regulamento disser outra coisa. O fundo de reserva é de pelo menos 10 % da quota.',
    campos: [din('o', 'Orçamento anual do prédio', 9600), num('p', 'A sua permilagem', 85, '‰'), pct('f', 'Fundo de reserva', 10), din('ob', 'Obra a dividir', 0)],
    calcular(v) { if (!(v.o > 0 && v.p > 0)) return erro('Indique o orçamento e a permilagem.'); const q = v.o * v.p / 1000, f = q * pos(v.f) / 100; return saida('Quota por mês', (q + f) / 12, [['Despesas correntes por ano', q], ['Fundo de reserva por ano', f], ['Total por ano', q + f], v.ob > 0 && ['A sua parte da obra', v.ob * v.p / 1000]], [pos(v.f) < 10 && 'O fundo de reserva tem de ser de pelo menos 10 %.', 'As quotas em atraso prescrevem ao fim de cinco anos.']); },
    claves: [/condominio|permilagem/], desdeTexto: h => ({ o: m0(h) })
  });

  /* ==================== ENERGIA ==================== */
  /* Diretiva ERSE 7/2026, preços de 2027 sem IVA: potência por dia (regulada, acesso às redes, desconto da tarifa social) */
  const POT = { '3.45': [0.1981, 0.1618, 0.1100], '4.6': [0.2583, 0.2157, 0.1467], '5.75': [0.3138, 0.2697, 0.1834], '6.9': [0.3720, 0.3236, 0.2201], '10.35': [0.5468, 0.4854, 0], '13.8': [0.7216, 0.6472, 0] }, SOCIAL_KWH = 0.0499;
  H({
    id: 'fatura-luz', prioridad: 1, titulo: 'Fatura da luz: calcular e comparar', corto: 'Energia, potência, taxas e IVA, linha a linha.',
    desc: 'Calcule a sua fatura de eletricidade com o preço do kWh, a potência contratada, a contribuição audiovisual e as duas taxas de IVA.',
    fuentes: [F2.erse], ayuda: 'Os preços iniciais são os da tarifa regulada de 2027 (0,1740 € por kWh), que se aplica desde 1 de janeiro. IVA: 6 % nos primeiros 200 kWh de cada 30 dias até 6,9 kVA e 23 % no resto. Nas ilhas muda o IVA.',
    campos: [num('k', 'Consumo', 220, 'kWh'), num('d', 'Dias da fatura', 30, 'dias'), op('p', 'Potência contratada', '4.6', [['3.45', '3,45 kVA'], ['4.6', '4,6 kVA'], ['5.75', '5,75 kVA'], ['6.9', '6,9 kVA'], ['10.35', '10,35 kVA'], ['13.8', '13,8 kVA']]), num('pk', 'Preço do kWh, sem IVA', 0.174, '€'), num('pp', 'Preço da potência por dia, sem IVA', '', '€', 'Em branco usa o da tarifa regulada de 2027.'), simNao('soc', 'Tem tarifa social?')],
    calcular(v) {
      if (!(v.k >= 0 && v.d > 0 && v.pk > 0)) return erro('Indique o consumo, os dias e o preço.'); const P = POT[v.p], pot = (v.pp > 0 ? v.pp : P[0]) * v.d, en = v.k * v.pk, soc = v.soc === 'sim' && +v.p <= 6.9, dk = soc ? Math.min(SOCIAL_KWH, v.pk) : 0, dp = soc ? Math.min(P[2] * v.d, pot) : 0, desc = dk * v.k + dp, red = +v.p <= 6.9 ? Math.min(v.k, 200 * v.d / 30) : 0, enR = red * (v.pk - dk), enL = v.k * (v.pk - dk), potL = pot - dp, tarR = +v.p <= 3.45 ? Math.min(Math.max(0, P[1] * v.d - dp), potL) : 0;
      const iec = v.k * 0.001, dgeg = 0.07 * v.d / 30, cav = 2.85 * v.d / 30 * (soc ? 0.351 : 1), b6 = enR + tarR + cav, b23 = enL - enR + potL - tarR + iec + dgeg, iva = b6 * 0.06 + b23 * 0.23, t = b6 + b23 + iva;
      return saida('Total da fatura', t, [['Energia', en], ['Potência', pot], desc > 0 && ['Desconto da tarifa social', -desc], ['Contribuição audiovisual', cav], ['Imposto especial e taxa DGEG', iec + dgeg], ['IVA', iva], v.k > 0 && ['Custo por kWh, com tudo', `${n(t / v.k, 3)} €`, 'texto'], ['Por ano, com este consumo', t / v.d * 365]], [v.soc === 'sim' && !soc && 'A tarifa social só existe até 6,9 kVA: não descontámos nada.', red < v.k && +v.p <= 6.9 && `Passa os 200 kWh por mês: ${n(v.k - red)} kWh pagam IVA de 23 %.`, 'Compare com outra oferta mudando o preço do kWh e o da potência. O simulador da ERSE mostra todas.'], { barra: [['Energia', enL, COR.a], ['Potência', potL, COR.d], ['Impostos e taxas', iva + iec + dgeg + cav, COR.b]] });
    },
    claves: [/fatura.*(luz|eletricidade)|\bluz\b|eletricidade|\bkwh\b/], desdeTexto: () => ({})
  });

  const APAR = { aquecedor: ['Aquecedor elétrico', 2000, 4], ac: ['Ar condicionado', 900, 5], forno: ['Forno', 2200, 0.5], maquina: ['Máquina de lavar roupa (por ciclo)', 900, 1], secador: ['Máquina de secar', 2000, 1], frigorifico: ['Frigorífico', 35, 24], tv: ['Televisão', 100, 5], termo: ['Termoacumulador', 1500, 2.5] };
  H({
    id: 'consumo-eletrodomesticos', prioridad: 4, titulo: 'Quanto gasta cada eletrodoméstico', corto: 'O custo por dia, por mês e por ano.',
    desc: 'Calcule quanto gastam na fatura da luz o aquecedor, o ar condicionado, o forno e outros aparelhos, por hora e por mês.',
    fuentes: [F2.erse], ayuda: 'Consumo = potência × horas. Escreva a potência da etiqueta para maior precisão. O preço inclui IVA de 23 %, com o kWh regulado de 2027.',
    campos: [op('a', 'Aparelho', 'aquecedor', [...Object.entries(APAR).map(([k, x]) => [k, x[0]]), ['outro', 'Outro']]), num('w', 'Potência', '', 'W', 'Em branco usa um valor típico.'), num('h', 'Horas por dia', '', 'h', 'Em branco usa um valor típico.'), num('p', 'Preço do kWh, com IVA', 0.21, '€')],
    calcular(v) { const x = APAR[v.a] || ['Aparelho', 0, 0], w = v.w > 0 ? v.w : x[1], h = v.h > 0 ? v.h : x[2]; if (!(w && h && v.p > 0)) return erro('Indique a potência, as horas e o preço.'); const d = w * h / 1000 * v.p; return saida('Custo por mês', d * 30, [['Por hora', w / 1000 * v.p], ['Por dia', d], ['Por ano, se o usar todos os dias', d * 365], ['Consumo por mês', w * h / 1000 * 30, 'num', 'kWh']], `Contas com ${n(w)} W durante ${n(h)} horas por dia.`, { ranking: { titulo: 'Custo por mês com o uso típico', filas: Object.entries(APAR).map(([k, y]) => ({ id: k, l: y[0], v: y[1] * y[2] / 1000 * v.p * 30 })), actual: v.a } }); },
    claves: [/eletrodomestico|aquecedor|ar condicionado|forno|frigorifico/], desdeTexto: () => ({})
  });

  H({
    id: 'bi-horario', prioridad: 5, titulo: 'Tarifa simples ou bi-horária', corto: 'A parte do consumo de noite que faz compensar.',
    desc: 'Compare a tarifa simples com a bi-horária e descubra que parte do consumo tem de passar para as horas de vazio para poupar na luz.',
    fuentes: [F2.erse], ayuda: 'Preços sem IVA da tarifa regulada de 2027: simples 0,1740 €, fora de vazio 0,2064 € e vazio 0,1181 €. No ciclo diário o vazio vai das 22h às 8h.',
    campos: [num('k', 'Consumo por mês', 220, 'kWh'), pct('v', 'Consumo em horas de vazio', 45), num('s', 'Preço simples', 0.174, '€'), num('f', 'Preço fora de vazio', 0.2064, '€'), num('z', 'Preço no vazio', 0.1181, '€')],
    calcular(v) { if (!(v.k > 0 && v.f > v.z)) return erro('Confira o consumo e os preços.'); const a = v.k * v.s, b = v.k * (v.v / 100 * v.z + (1 - v.v / 100) * v.f), m = (v.f - v.s) / (v.f - v.z) * 100; return saida(b <= a ? 'A bi-horária poupa por mês' : 'A simples poupa por mês', Math.abs(a - b), [['Energia com a simples', a], ['Energia com a bi-horária', b], ['Vazio a partir do qual compensa', m, 'pct'], ['Diferença por ano', Math.abs(a - b) * 12]], ['Máquinas de lavar, termoacumulador e carregar o carro à noite são o que mais ajuda.', 'Valores sem IVA. A potência custa o mesmo nas duas.']); },
    claves: [/bi.?horari|vazio/], desdeTexto: () => ({})
  });

  H({
    id: 'tarifa-social-energia', cat: 'utiles', prioridad: 5, titulo: 'Tarifa social da luz e do gás', corto: 'Se tem direito e quanto desconta.',
    desc: 'Veja se tem direito à tarifa social da eletricidade pelo rendimento anual da família e quanto pouparia na fatura.',
    fuentes: [F2.erse, { t: 'Tarifa social: o limite sobe em 2027', url: 'https://economiafinancas.com/2026/limite-do-rendimento-com-acesso-as-tarifas-sociais-da-eletricidade-agua-e-gas-aumenta-50-em-2027/' }], ayuda: 'Rendimento anual até 8640 € para uma pessoa desde 1 de janeiro de 2027 (era 6272,64 €), mais 50 % por cada elemento sem rendimentos, até dez; ou quem recebe certos apoios sociais. O desconto na luz é de 33,8 %. A potência não pode passar 6,9 kVA. É automática.',
    campos: [din('r', 'Rendimento anual da família', 8500), num('d', 'Pessoas sem rendimentos em casa', 1), num('f', 'Fatura mensal sem taxas nem IVA', 42, '€'), simNao('ap', 'Recebe CSI, prestação social, desemprego, abono ou pensão social?')],
    calcular(v) { const l = 8640 * (1 + 0.5 * Math.min(10, entero(v.d))), ok = v.ap === 'sim' || pos(v.r) <= l; return saida(ok ? 'Desconto por mês' : 'Sem direito pelo rendimento', ok ? pos(v.f) * 0.338 : 0, [['Limite de rendimento da sua família', l], ['O seu rendimento', pos(v.r)], ok && ['Desconto por ano', pos(v.f) * 0.338 * 12]], [ok ? 'O desconto aplica-se sozinho. Se não aparece na fatura, peça-o ao seu fornecedor.' : `Passa o limite em ${$f(pos(v.r) - l)}.`, 'O contrato tem de estar em seu nome e ser da casa onde vive.']); },
    claves: [/tarifa social/], desdeTexto: h => ({ r: m0(h) })
  });

  /* ==================== CARRO ==================== */
  const COMB = [['gasolina', 'Gasolina 95'], ['gasoleo', 'Gasóleo']];
  H({
    id: 'custo-viagem', prioridad: 3, titulo: 'Quanto custa uma viagem de carro', corto: 'Combustível, portagens e a parte de cada um.',
    desc: 'Calcule o combustível e as portagens de uma viagem de carro em Portugal e quanto paga cada passageiro.',
    fuentes: [F2.dgeg], ayuda: `Preços médios de 29 de dezembro de 2026: gasolina 95 a ${n(D.gasolina, 3)} € e gasóleo a ${n(D.gasoleo, 3)} € por litro.`,
    campos: [num('km', 'Quilómetros por sentido', 313, 'km', 'De Lisboa ao Porto são cerca de 313 km.'), op('iv', 'Percurso', '2', [['2', 'Ida e volta'], ['1', 'Só ida']]), op('c', 'Combustível', 'gasolina', COMB), num('l', 'Consumo aos 100 km', 6.5, 'l'), num('p', 'Preço por litro', '', '€', 'Em branco usa a média do país.'), din('po', 'Portagens por sentido', 26, 'Lisboa–Porto pela A1: cerca de 26 € em 2027.'), num('q', 'Pessoas', 2)],
    calcular(v) { if (!(v.km > 0 && v.l > 0)) return erro('Indique os quilómetros e o consumo.'); const p = v.p > 0 ? v.p : PRECO[v.c], k = v.km * +v.iv, c = k * v.l / 100 * p, t = c + pos(v.po) * +v.iv, q = Math.max(1, entero(v.q)); return saida('Custo da viagem', t, [['Combustível', c], ['Portagens', pos(v.po) * +v.iv], ['Litros', k * v.l / 100, 'num', 'l'], q > 1 && ['Cada pessoa', t / q], ['Combustível por quilómetro', c / k]], `São ${n(k)} km. O desgaste do carro não está incluído.`); },
    claves: [/viagem|combustivel|gasolina|gasoleo/], desdeTexto: () => ({})
  });

  /* IUC categoría B: cilindrada y CO2 */
  const CC = [[1250, 31.77, 5.02], [1750, 63.74, 10.07], [2500, 127.35, 20.12], [Infinity, 435.84, 68.85]];
  const CO2 = [[120, 140, 65.15, 0], [180, 205, 97.63, 0], [250, 260, 212.04, 31.77], [Infinity, Infinity, 363.25, 63.74]];
  const IUCA = [[1000, 1500, 19.9, 12.55, 8.8], [1300, 2000, 39.95, 22.45, 12.55], [1750, 3000, 62.4, 34.87, 17.49], [2600, Infinity, 158.31, 83.49, 36.09], [3500, Infinity, 287.49, 156.54, 79.72], [Infinity, Infinity, 512.23, 263.11, 120.9]];
  H({
    id: 'iuc', prioridad: 0, titulo: 'IUC: imposto do seu carro', corto: 'Pela matrícula, cilindrada e CO2.',
    desc: 'Calcule o IUC do seu carro de passageiros pela data da matrícula, a cilindrada e as emissões de CO2, e quando o paga em 2027.',
    fuentes: [F2.iuc, { t: 'Decreto-Lei 161/2026: novas datas do IUC', url: 'https://diariodarepublica.pt/' }], ayuda: 'Matrículas desde julho de 2007 (categoria B): soma da parte da cilindrada e do CO2, vezes um coeficiente pelo ano. Nas anteriores (categoria A) conta só a cilindrada e a idade, e falta somar o adicional do gasóleo, de poucos euros. Os elétricos não pagam.',
    campos: [dt('m', 'Data da primeira matrícula', '2018-05-15', 'Conta a primeira na União Europeia.'), op('c', 'Combustível', 'gasolina', [...COMB, ['eletrico', 'Elétrico']]), num('cc', 'Cilindrada', 1199, 'cm³'), num('co2', 'Emissões de CO2', 115, 'g/km'), op('n', 'Medição do CO2', 'nedc', [['nedc', 'NEDC (até 2018)'], ['wltp', 'WLTP (depois)']])],
    calcular(v) {
      const d = lerData(v.m); if (!d) return erro('Indique a data da matrícula.'); if (v.c === 'eletrico') return saida('IUC por ano', 0, [], 'Os carros elétricos estão isentos.'); if (!(v.cc > 0)) return erro('Indique a cilindrada.'); const y = d.getFullYear(), quando27 = x => x > 500 ? 'Em 2027 paga em duas partes: julho e outubro.' : 'Em 2027 paga-se em outubro. A partir de 2028 passa para abril.';
      if (d < new Date(2007, 6, 1)) { if (y < 1981) return saida('IUC por ano', 0, [], 'Os carros anteriores a 1981 não pagam.'); const l = IUCA.find(x => v.cc <= x[v.c === 'gasoleo' ? 1 : 0]), x = l[y >= 1996 ? 2 : y >= 1990 ? 3 : 4]; return saida('IUC por ano', x, [['Categoria', 'A', 'texto']], [quando27(x), v.c === 'gasoleo' && 'Falta somar o adicional do gasóleo.']); }
      const a = CC.find(x => v.cc <= x[0]), b = CO2.find(x => pos(v.co2) <= x[v.n === 'wltp' ? 1 : 0]), k = y >= 2010 ? 1.15 : y === 2009 ? 1.1 : y === 2008 ? 1.05 : 1, ad = y >= 2017 ? b[3] : 0, g = v.c === 'gasoleo' ? a[2] : 0, x = (a[1] + b[2] + ad) * k + g;
      return saida('IUC por ano', x, [['Parte da cilindrada', a[1]], ['Parte do CO2', b[2]], ad > 0 && ['Taxa adicional de CO2 (desde 2017)', ad], ['Coeficiente do ano', k, 'num'], g > 0 && ['Adicional do gasóleo', g], ['Categoria', 'B', 'texto']], [quando27(x), 'O valor de CO2 está no Documento Único, no campo V.7.', 'Pessoas com incapacidade de 60 % ou mais podem estar isentas.']);
    },
    claves: [/\biuc\b|imposto.*(carro|circulacao)|selo do carro/], desdeTexto: () => ({})
  });

  const ISV = {
    gasolina: { wltp: [[110, 0.44, 43.02], [115, 1.1, 115.8], [120, 1.38, 147.79], [130, 5.27, 619.17], [145, 6.38, 762.73], [175, 41.54, 5819.56], [195, 51.38, 7247.39], [235, 193.01, 34190.52], [Infinity, 233.81, 41910.96]], nedc: [[99, 4.62, 427], [115, 8.09, 750.99], [145, 52.56, 5903.94], [175, 61.24, 7140.17], [195, 155.97, 23627.27], [Infinity, 205.65, 33390.12]] },
    gasoleo: { wltp: [[110, 1.72, 11.5], [120, 18.96, 1906.19], [140, 65.04, 7360.85], [150, 127.4, 16080.57], [160, 160.81, 21176.06], [170, 221.69, 29227.38], [190, 274.08, 36987.98], [Infinity, 282.35, 38271.32]], nedc: [[79, 5.78, 439.04], [95, 23.45, 1848.58], [120, 79.22, 7195.63], [140, 175.73, 18924.92], [160, 195.43, 21720.92], [Infinity, 268.42, 33447.9]] }
  };
  const REDU = [10, 20, 28, 35, 43, 52, 60, 65, 70, 75, 80];
  H({
    id: 'isv', prioridad: 1, titulo: 'ISV: importar ou legalizar um carro', corto: 'Carro novo ou usado da União Europeia.',
    desc: 'Calcule o ISV de um carro de passageiros novo ou usado importado da União Europeia pela cilindrada, o CO2, a idade e o combustível.',
    fuentes: [F2.isv], ayuda: 'Tabela A do Código do ISV: componente da cilindrada mais componente ambiental, com mínimo de 100 €. Os usados da União Europeia têm uma redução pela idade. Plug-in com 50 km ou mais de autonomia elétrica e menos de 50 g pagam 25 %; híbridos com as mesmas condições, 60 %. Faça a simulação oficial antes de comprar.',
    campos: [op('c', 'Motor', 'gasolina', [...COMB, ['eletrico', 'Elétrico']]), num('cc', 'Cilindrada', 1498, 'cm³'), num('co2', 'CO2', 128, 'g/km'), op('n', 'Medição', 'wltp', [['wltp', 'WLTP'], ['nedc', 'NEDC']]), num('id', 'Idade do carro', 4, 'anos', 'Zero se for novo.'), op('h', 'Híbrido', '1', [['1', 'Não, ou sem as condições'], ['0.6', 'Híbrido com 50 km elétricos e menos de 50 g'], ['0.25', 'Plug-in com 50 km elétricos e menos de 50 g']]), simNao('part', 'Gasóleo com partículas de 0,001 g/km ou mais?')],
    calcular(v) {
      if (v.c === 'eletrico') return saida('ISV', 0, [], 'Os carros elétricos não pagam ISV.'); if (!(v.cc > 0)) return erro('Indique a cilindrada.');
      const a = pos(v.cc <= 1000 ? v.cc * 1.09 - 849.03 : v.cc <= 1250 ? v.cc * 1.18 - 850.69 : v.cc * 5.61 - 6194.88), t = ISV[v.c][v.n].find(x => pos(v.co2) <= x[0]), b = pos(pos(v.co2) * t[1] - t[2]), id = pos(v.id), r = id > 0 ? REDU[Math.min(10, Math.ceil(id) - 1)] : 0, ag = v.c === 'gasoleo' && v.part === 'sim' ? 500 : 0, x = Math.max(100, (a + b + ag) * (1 - r / 100) * +v.h);
      return saida('ISV a pagar', x, [['Parte da cilindrada', a], ['Parte ambiental', b], ag > 0 && ['Agravamento por partículas', ag], r > 0 && ['Redução pela idade', r, 'pct'], ['Seria, se fosse novo', Math.max(100, (a + b + ag) * +v.h)]], [id === 1 || id < 0.5 ? 'Um carro com menos de seis meses ou 6000 km paga IVA em Portugal como novo.' : 'Um usado comprado a um particular na União Europeia não paga IVA cá.', 'Some a inspeção, a matrícula e o transporte. Tem 20 dias úteis para declarar a entrada do carro.']);
    },
    claves: [/\bisv\b|importar.*carro|legalizar/], desdeTexto: () => ({})
  });

  H({
    id: 'custo-carro', prioridad: 5, titulo: 'Quanto custa ter carro', corto: 'Por mês e por quilómetro, com a desvalorização.',
    desc: 'Some combustível, seguro, IUC, inspeção, oficina, estacionamento e desvalorização e veja quanto custa o seu carro por mês.',
    fuentes: [F2.dgeg, { t: 'IMT: inspeções', url: 'https://www.imt-ip.pt/' }], ayuda: `Inspeção de um ligeiro em 2027: 38,54 €. Combustível às médias de 29 de dezembro de 2026.`,
    campos: [num('km', 'Quilómetros por ano', 12000, 'km'), op('c', 'Combustível', 'gasolina', COMB), num('l', 'Consumo aos 100 km', 6.5, 'l'), din('v', 'Valor do carro', 12000), pct('d', 'Perda de valor por ano', 12), din('s', 'Seguro por ano', 330), din('i', 'IUC', 110), din('o', 'Oficina, pneus e inspeção por ano', 500), din('e', 'Estacionamento e portagens por mês', 25)],
    calcular(v) { if (!(v.km > 0)) return erro('Indique os quilómetros.'); const c = v.km * pos(v.l) / 100 * PRECO[v.c], d = pos(v.v) * pos(v.d) / 100, f = pos(v.s) + pos(v.i) + pos(v.o) + pos(v.e) * 12, t = c + d + f; return saida('Custo por mês', t / 12, [['Combustível por ano', c], ['Desvalorização por ano', d], ['Outros gastos por ano', f], ['Total por ano', t], ['Por quilómetro', t / v.km]], `Cada dia de carro custa ${$f(t / 365)}, mesmo parado paga ${$f((d + f) / 365)}.`, { barra: [['Combustível', c, COR.a], ['Desvalorização', d, COR.b], ['Outros', f, COR.c]] }); },
    claves: [/custo.*carro|carro.*(custa|gasta)/], desdeTexto: h => ({ v: m0(h) })
  });

  H({
    id: 'carro-eletrico', prioridad: 6, titulo: 'Carro elétrico ou a gasolina', corto: 'Em quantos anos recupera a diferença de preço.',
    desc: 'Compare o custo por quilómetro de um carro elétrico e de um a gasolina ou gasóleo, e em quantos anos recupera a diferença de preço.',
    fuentes: [F2.dgeg, F2.erse], ayuda: 'O elétrico não paga IUC nem ISV. Os preços da luz incluem IVA: em casa 0,21 € e na rua 0,50 € são estimativas, mude-as pelas suas.',
    campos: [num('km', 'Quilómetros por ano', 15000, 'km'), din('pe', 'Preço do elétrico', 32000), din('pc', 'Preço do outro', 25000), op('c', 'O outro usa', 'gasolina', COMB), num('l', 'Consumo do outro aos 100 km', 6.2, 'l'), num('k', 'Consumo do elétrico aos 100 km', 16.5, 'kWh'), pct('ca', 'Carregamentos em casa', 80), num('lc', 'Preço em casa', 0.21, '€/kWh'), num('lr', 'Preço na rua', 0.5, '€/kWh'), din('m', 'Poupança em IUC e oficina por ano', 250)],
    calcular(v) { if (!(v.km > 0)) return erro('Indique os quilómetros.'); const e = v.km * pos(v.k) / 100 * (v.ca / 100 * v.lc + (1 - v.ca / 100) * v.lr), c = v.km * pos(v.l) / 100 * PRECO[v.c], p = c - e + pos(v.m), d = pos(v.pe) - pos(v.pc); return saida('Poupança por ano com o elétrico', p, [['Energia do elétrico', e], ['Combustível do outro', c], ['Elétrico aos 100 km', e / v.km * 100], ['Outro aos 100 km', c / v.km * 100], ['Diferença de preço', d], p > 0 && d > 0 && ['Anos para a recuperar', d / p, 'num', 'anos']], [p > 0 ? 'Quanto mais carregar em casa, mais poupa.' : 'Com estes dados o elétrico não poupa.', 'A bateria perde alguma autonomia com os anos: veja a garantia, que costuma ser de oito anos.']); },
    claves: [/eletrico/], desdeTexto: () => ({})
  });

  H({
    id: 'coima-velocidade', prioridad: 7, titulo: 'Coima por excesso de velocidade', corto: 'O valor, os pontos e a inibição de conduzir.',
    desc: 'Veja a coima por excesso de velocidade em Portugal, os pontos que perde na carta e o tempo de inibição, dentro e fora das localidades.',
    fuentes: [F2.estrada], ayuda: 'Artigos 27.º, 145.º a 148.º do Código da Estrada, para carros ligeiros e motos. A tolerância do radar já costuma vir descontada na notificação.',
    campos: [op('z', 'Onde', 'dentro', [['dentro', 'Dentro da localidade'], ['fora', 'Fora da localidade ou autoestrada']]), num('l', 'Limite', 50, 'km/h'), num('v', 'Velocidade registada', 74, 'km/h')],
    calcular(v) { const x = v.v - v.l; if (!(x > 0)) return saida('Excesso', 0, [], 'Não passou o limite.', { f: 'num', u: 'km/h' }); const L = v.z === 'dentro' ? [20, 40, 60] : [30, 60, 80], i = x <= L[0] ? 0 : x <= L[1] ? 1 : x <= L[2] ? 2 : 3, M = [[60, 300], [120, 600], [300, 1500], [500, 2500]][i], T = ['Leve', 'Grave', 'Muito grave', 'Muito grave'][i], P = [0, 2, 4, 4][i], I = ['Não há', 'De 1 mês a 1 ano', 'De 2 meses a 2 anos', 'De 2 meses a 2 anos'][i]; return saida('Coima mínima', M[0], [['Coima máxima', M[1]], ['Excesso', x, 'num', 'km/h'], ['Gravidade', T, 'texto'], ['Pontos que perde', P, 'num'], ['Inibição de conduzir', I, 'texto']], ['Se pagar voluntariamente em 15 dias úteis, paga o mínimo.', P > 0 && 'Começa com 12 pontos. Ao fim de três anos sem infrações graves ganha três.', 'Em zonas de coexistência as regras são mais duras.']); },
    claves: [/coima|excesso de velocidade|radar|multa/], desdeTexto: () => ({})
  });

  H({
    id: 'dividir-despesas-casal', prioridad: 7, titulo: 'Dividir as despesas do casal', corto: 'A meias ou conforme o que cada um ganha.',
    desc: 'Divida as despesas da casa em proporção ao que cada um ganha, compare com pagar a meias e veja quanto fica a cada pessoa.',
    fuentes: [{ t: 'Todos Contam: orçamento familiar', url: 'https://www.todoscontam.pt/' }], ayuda: 'Cada um paga a mesma percentagem do seu rendimento.',
    campos: [din('a', 'Rendimento líquido de um', 1600), din('b', 'Rendimento líquido do outro', 1050), din('g', 'Despesas comuns por mês', 1300)],
    calcular(v) { const t = pos(v.a) + pos(v.b); if (!t) return erro('Indique os rendimentos.'); const x = pos(v.g) * pos(v.a) / t, y = pos(v.g) - x; return saida('Paga o primeiro', x, [['Paga o segundo', y], ['Esforço de cada um', pos(v.g) / t * 100, 'pct'], ['Fica ao primeiro', pos(v.a) - x], ['Fica ao segundo', pos(v.b) - y], ['A meias seria', pos(v.g) / 2]], 'Pagar em proporção deixa os dois com o mesmo esforço. O importante é combinarem antes.'); },
    claves: [/dividir.*despesas|despesas.*(casal|dividir)/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });

  /* ==================== DATAS ==================== */
  Q({
    id: 'dias-entre-datas', prioridad: 6, titulo: 'Dias entre duas datas', corto: 'E que dia será daqui a uns dias.',
    desc: 'Conte os dias, as semanas e os meses entre duas datas e descubra que dia da semana é cada uma.',
    fuentes: [{ t: 'Calendário gregoriano', url: 'https://www.oal.ul.pt/' }], ayuda: 'Conta os dias de calendário. O dia final só conta se o escolher.',
    campos: [dt('a', 'De', '2026-12-30'), dt('b', 'Até', '2027-06-30'), simNao('i', 'Contar também o último dia?')],
    calcular(v) { const a = lerData(v.a), b = lerData(v.b); if (!a || !b) return erro('Indique as duas datas.'); const [x, y] = a <= b ? [a, b] : [b, a], d = dias(x, y) + (v.i === 'sim' ? 1 : 0), s = q => q.toLocaleDateString('pt-PT', { weekday: 'long' }); return saida('Dias', d, [['Em semanas', `${Math.floor(d / 7)} semanas e ${d % 7} dias`, 'texto'], ['Em meses completos', mesesEntre(x, y), 'num', 'meses'], ['Primeiro dia', s(x), 'texto'], ['Último dia', s(y), 'texto']], `De ${data(x)} a ${data(y)}.`, { f: 'num' }); },
    claves: [/dias (entre|faltam)|quantos dias/], desdeTexto: () => ({})
  });

  Q({
    id: 'idade-exata', prioridad: 7, titulo: 'Idade exata', corto: 'Em anos, meses e dias, numa data à escolha.',
    desc: 'Calcule a idade exata em anos, meses e dias numa data à escolha e quanto falta para o próximo aniversário.',
    fuentes: [{ t: 'Código Civil, artigo 279.º', url: 'https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-lei/1966-34509075' }], ayuda: 'Quem nasceu a 29 de fevereiro faz anos a 28 nos anos comuns.',
    campos: [dt('n', 'Data de nascimento', '1990-08-14'), dt('d', 'Na data', '2027-01-01')],
    calcular(v) { const a = lerData(v.n), b = lerData(v.d); if (!a || !b || b < a) return erro('Confira as datas.'); const m = mesesEntre(a, b), y = Math.floor(m / 12); let p = maisMeses(a, (y + 1) * 12); return saida('Idade', `${y} anos, ${m % 12} meses e ${dias(maisMeses(a, m), b)} dias`, [['Dias vividos', dias(a, b), 'num'], ['Próximo aniversário', data(p), 'texto'], ['Faltam', dias(b, p), 'num', 'dias']], `Nasceu numa ${a.toLocaleDateString('pt-PT', { weekday: 'long' })}.`.replace('numa sábado', 'num sábado').replace('numa domingo', 'num domingo'), { f: 'texto' }); },
    claves: [/\bidade\b|aniversario/], desdeTexto: () => ({})
  });

  Q({
    id: 'prazo-uteis', prioridad: 7, titulo: 'Contar um prazo em dias úteis', corto: 'Quando termina o prazo de uma carta ou recurso.',
    desc: 'Descubra em que dia termina um prazo em dias úteis ou seguidos em Portugal, sem contar fins de semana nem feriados nacionais.',
    fuentes: [{ t: 'Código do Procedimento Administrativo, artigo 87.º', url: 'https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-lei/2015-105602322' }], ayuda: 'Nos prazos administrativos não conta o dia da notificação, e contam-se dias úteis. Nos tribunais contam-se dias seguidos, com férias judiciais: esta conta não as inclui.',
    campos: [dt('d', 'Data da notificação', '2027-01-11'), num('n', 'Prazo', 15, 'dias'), op('t', 'Tipo de dias', 'uteis', [['uteis', 'Úteis'], ['seg', 'Seguidos']]), simNao('reg', 'Carta registada?', 'nao', 'Conta como recebida no terceiro dia útil depois do envio.')],
    calcular(v) { let d = lerData(v.d); if (!d || !(v.n > 0)) return erro('Indique a data e o prazo.'); if (v.n > 2000) return erro('Escreva um prazo até 2000 dias.'); const util = x => x.getDay() % 6 && !U.feriados(x.getFullYear()).some(f => U.chave(f[0]) === U.chave(x)), anda = (x, k) => { while (k > 0) { x = mais(x, 1); if (util(x)) k--; } return x; }; if (v.reg === 'sim') d = anda(d, 3); let f = v.t === 'uteis' ? anda(d, entero(v.n)) : mais(d, entero(v.n)); while (!util(f)) f = mais(f, 1); return saida('O prazo termina em', data(f), [v.reg === 'sim' && ['Considera-se recebida a', data(d), 'texto'], ['Dia da semana', f.toLocaleDateString('pt-PT', { weekday: 'long' }), 'texto'], ['Dias seguidos', dias(d, f), 'num']], 'Não deixe para o último dia: confirme se há um feriado municipal.', { f: 'texto' }); },
    claves: [/prazo/], desdeTexto: h => ({ n: h.dias || undefined })
  });
})();
