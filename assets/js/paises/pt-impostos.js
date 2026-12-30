/* Portugal: IRS, IVA, casa (IMT, IMI, AIMI, plusvalías) y ahorro. Cifras compartidas en pt.js. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pt.util;
  const { $f, n, D, F, entero, pos, lerData, irs, saida, erro, R, din, num, pct, op, dt, simNao, quando, COR } = U;
  const I = d => R(Object.assign({ cat: 'impuestos' }, d));
  const m0 = h => h.montos[0];
  const ANO = op('ano', 'Rendimentos de', '2026', [['2026', '2026 (entrega em 2027)'], ['2027', '2027 (entrega em 2028)']]);
  const REG = op('regiao', 'Residência', 'continente', [['continente', 'Continente'], ['madeira', 'Madeira'], ['acores', 'Açores']]);
  const nota27 = 'Os escalões de 2027 vêm do Orçamento do Estado, promulgado a 23 de dezembro de 2026 e à espera de publicação.';
  const F2 = {
    civa: { t: 'Código do IVA', url: 'https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/civa_rep/Pages/codigo-do-iva-indice.aspx' },
    imt: { t: 'Tabelas do IMT para 2027', url: 'https://bemendividado.pt/artigos/imt-2027' },
    cimi: { t: 'Código do IMI', url: 'https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cimi/Pages/codigo-do-imi-indice.aspx' },
    vc: { t: 'Portaria 581/2026: valor médio de construção', url: 'https://diariodarepublica.pt/' },
    coef: { t: 'Portaria 457/2026/1: coeficientes de desvalorização', url: 'https://diariodarepublica.pt/' },
    ebf: { t: 'Estatuto dos Benefícios Fiscais', url: 'https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/bf_rep/Pages/estatuto-dos-beneficios-fiscais-indice.aspx' },
    selo: { t: 'Código do Imposto do Selo', url: 'https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/selo/Pages/codigo-do-is-indice.aspx' }
  };

  I({
    id: 'simulador-irs', prioridad: -3, titulo: 'Simulador de IRS: a pagar ou a receber', corto: 'O imposto do ano e o acerto final.',
    desc: 'Simule o IRS de 2026 ou 2027: escalões, dedução específica, mínimo de existência, dependentes, deduções à coleta e o reembolso ou valor a pagar.',
    fuentes: [F.cirs, F.taxas, F.oe, F.existencia, F.pwcIRS], ayuda: `Para salários e pensões. Subtrai a dedução específica (${$f(D.especifica)} ou os descontos, se forem mais altos), aplica os escalões e depois as deduções. Nos Açores e na Madeira as taxas são 30 % mais baixas. ${nota27}`,
    campos: [ANO, din('A', 'Salário bruto do ano', 21000, 'Com os subsídios de férias e de Natal.'), din('H', 'Pensões do ano', 0), op('conj', 'Declaração', 'nao', [['nao', 'Individual'], ['sim', 'Conjunta com o cônjuge']]), quando(din('A2', 'Salário bruto do cônjuge no ano', 14000), v => v.conj === 'sim'), num('dep', 'Dependentes', 0), quando(num('dep3', 'Dependentes até 3 anos', 0), v => v.dep > 0), din('ded', 'Deduções de saúde, educação, renda e outras', 150, 'Já com as percentagens aplicadas. Os 250 € por pessoa de despesas gerais somam-se à parte.'), din('ret', 'IRS já retido no ano', 2300), REG],
    calcular(v) {
      if (!(pos(v.A) + pos(v.H) > 0)) return erro('Indique o salário ou as pensões do ano.');
      const cj = v.conj === 'sim', x = irs({ ano: +v.ano, A: v.A, H: v.H, A2: cj ? v.A2 : 0, conjunta: cj, dep: v.dep, dep3: v.dep3, deducoes: v.ded, regiao: v.regiao }), s = pos(v.ret) - x.imposto;
      return saida(s >= 0 ? 'Reembolso estimado' : 'IRS a pagar', Math.abs(s), [['Imposto do ano', x.imposto], ['Já retido', pos(v.ret)], ['Rendimento coletável', x.coletavel], x.ab > 0 && ['Redução pelo mínimo de existência', x.ab], ['Coleta (escalões)', x.coleta + x.sol], ['Deduções aplicadas', -Math.min(x.ded, x.coleta)], ['Escalão', `${x.escalao}.º (${n(x.taxa, 1)} %)`, 'texto'], ['Taxa efetiva sobre o bruto', x.imposto / (pos(v.A) + pos(v.H) + (cj ? pos(v.A2) : 0)) * 100, 'pct']],
        [s >= 0 ? 'Reteve mais do que o imposto do ano e recebe a diferença.' : 'Reteve menos do que o imposto do ano.', cj && 'Compare com duas declarações individuais: a conjunta costuma compensar quando os salários são muito diferentes.', 'As despesas gerais contam com o máximo de 250 € por pessoa. O município pode devolver-lhe até 5 % do imposto.', v.ano === '2027' && nota27]);
    },
    claves: [/\birs\b/, /reembolso/], desdeTexto: h => ({ A: h.montos[0] ? h.montos[0] * (h.montos[0] < 5000 ? 14 : 1) : undefined, dep: h.hijos || undefined })
  });

  I({
    id: 'escaloes-irs', prioridad: 1, titulo: 'Escalões de IRS 2026 e 2027', corto: 'Em que escalão está e quanto paga em cada um.',
    desc: 'Veja o seu escalão de IRS em 2026 e 2027, a taxa marginal, a taxa média e quanto paga em cada degrau, no continente e nas ilhas.',
    fuentes: [F.taxas, F.oe], ayuda: `Subir de escalão só muda a taxa da parte que passa o limite. ${nota27}`,
    campos: [din('rc', 'Rendimento coletável', 18000, 'O bruto do ano menos a dedução específica.'), ANO, REG],
    calcular(v) {
      if (!(v.rc > 0)) return erro('Indique o rendimento coletável.'); const y = +v.ano, k = v.regiao === 'continente' ? 1 : 0.7, L = D.limites[y], i = U.escalao(v.rc, y), t = U.porEscaloes(v.rc, y, k), s = U.taxaSolidaria(v.rc, y); let de = 0;
      return saida('Coleta de IRS', t + s, [['Escalão', `${i + 1}.º de 9`, 'texto'], ['Taxa do último euro', D.taxas[i] * k * 100, 'pct'], ['Taxa média', (t + s) / v.rc * 100, 'pct'], ...L.slice(0, i + 1).map((l, j) => { const x = (Math.min(v.rc, l) - de) * D.taxas[j] * k, r = [`${j + 1}.º escalão a ${n(D.taxas[j] * k * 100, 2)} %`, x]; de = l; return r; }), s > 0 && ['Taxa adicional de solidariedade', s], isFinite(L[i]) && ['Falta para o escalão seguinte', L[i] - v.rc]],
        ['A este valor ainda se tiram as deduções: dependentes, saúde, educação, renda e outras.', y === 2027 && nota27]);
    },
    claves: [/escalao|escaloes/], desdeTexto: h => ({ rc: m0(h) })
  });

  I({
    id: 'deducoes-irs', prioridad: 4, titulo: 'Deduções à coleta no IRS', corto: 'Quanto vale cada fatura e se já chegou ao máximo.',
    desc: 'Calcule as deduções de IRS por saúde, educação, renda, lares, despesas gerais e faturas com IVA, com o limite de cada uma.',
    fuentes: [F.cirs, F.pwcIRS], ayuda: 'Percentagens: saúde 15 % (máx. 1000 €), educação 30 % (800 €), rendas 15 % (900 € em 2026 e 1000 € em 2027), lares 25 % (403,75 €), despesas gerais 35 % (250 € por pessoa), IVA de restaurantes, oficinas, cabeleireiros e outros 15 % (250 €). Há um limite global para rendimentos coletáveis acima do primeiro escalão.',
    campos: [ANO, din('rc', 'Rendimento coletável', 18000), din('sau', 'Despesas de saúde', 900), din('edu', 'Educação', 600), din('ren', 'Rendas da casa', 0), din('lar', 'Lares', 0), din('ger', 'Despesas gerais (supermercado, luz, roupa)', 2500), din('iva', 'IVA pago em restaurantes, oficinas e outros', 120), num('dep', 'Dependentes', 1)],
    calcular(v) {
      const y = +v.ano, l = [['Saúde', Math.min(1000, pos(v.sau) * 0.15)], ['Educação', Math.min(800, pos(v.edu) * 0.3)], ['Rendas', Math.min(y === 2027 ? 1000 : 900, pos(v.ren) * 0.15)], ['Lares', Math.min(403.75, pos(v.lar) * 0.25)], ['IVA das faturas', Math.min(250, pos(v.iva) * 0.15)]], g = Math.min(250, pos(v.ger) * 0.35), dep = entero(v.dep) * 600, s = l.reduce((a, x) => a + x[1], 0);
      const L0 = D.limites[y][0], T = D.solidariedade[y], teto = v.rc <= L0 ? Infinity : v.rc >= T ? 1000 : 1000 + 1500 * (T - v.rc) / (T - L0), nd = entero(v.dep), tt = nd >= 3 ? teto * (1 + 0.05 * nd) : teto, u = Math.min(s, tt);
      return saida('Desconto no imposto', u + g + dep, [...l.filter(x => x[1] > 0), ['Despesas gerais', g], dep > 0 && ['Dependentes (600 € cada)', dep], isFinite(tt) && ['Limite global para si', tt], s > tt && ['Perdido pelo limite global', s - tt]], [g < 250 && `Faltam ${$f((250 - g) / 0.35)} em despesas gerais para chegar ao máximo.`, 'As deduções só baixam o imposto até zero: não dão dinheiro a quem não paga IRS.', 'Confirme as faturas no e-Fatura até ao fim de fevereiro.']);
    },
    claves: [/deduc|e.?fatura|despesas de saude/], desdeTexto: h => ({ sau: m0(h) })
  });

  I({
    id: 'irs-conjunto', prioridad: 6, titulo: 'IRS em conjunto ou separado', corto: 'Qual das duas declarações paga menos.',
    desc: 'Compare o IRS de um casal com declaração conjunta e com declarações separadas e veja quanto poupa com a melhor opção.',
    fuentes: [F.cirs, F.taxas], ayuda: `Só com salários e a dedução por dependente repartida ao meio. ${nota27}`,
    campos: [ANO, din('a', 'Salário bruto anual de um', 32000), din('b', 'Salário bruto anual do outro', 9000), num('dep', 'Dependentes', 1), REG],
    calcular(v) {
      if (!(pos(v.a) + pos(v.b) > 0)) return erro('Indique os salários.'); const o = { ano: +v.ano, regiao: v.regiao }, d = entero(v.dep) * 600, um = x => irs(Object.assign({ A: x, gerais: 250 + d / 2 }, o)).imposto, s = um(v.a) + um(v.b), j = irs(Object.assign({ A: v.a, A2: v.b, conjunta: true, gerais: 500 + d }, o)).imposto;
      return saida('Poupança da melhor opção', Math.abs(s - j), [['Melhor opção', Math.abs(s - j) < 1 ? 'Dá igual' : j < s ? 'Declaração conjunta' : 'Declarações separadas', 'texto'], ['Imposto em conjunto', j], ['Imposto em separado', s]], ['A conjunta ajuda quando um ganha muito mais do que o outro.', 'Podem fazê-la casados e unidos de facto. A escolha repete-se todos os anos.']);
    },
    claves: [/conjunt|separad|casal/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });

  I({
    id: 'consignacao-irs', prioridad: 9, titulo: 'Consignação de 1 % do IRS', corto: 'Quanto doa a uma instituição sem pagar mais.',
    desc: 'Calcule quanto pode entregar a uma instituição com a consignação de 1 % do IRS e 15 % do IVA das faturas.',
    fuentes: [F.cirs], ayuda: 'O Estado entrega 1 % do imposto liquidado à instituição que escolher. Não paga mais nem recebe menos. A consignação do IVA sai do seu benefício.',
    campos: [din('col', 'IRS liquidado (coleta)', 2400), din('iva', 'Benefício do IVA das faturas', 0, 'Só se também o quiser doar.')],
    calcular(v) { if (!(v.col >= 0)) return erro('Indique o imposto.'); return saida('Valor doado', pos(v.col) * 0.01 + pos(v.iva), [['Do IRS (1 %)', pos(v.col) * 0.01], ['Do IVA', pos(v.iva)], ['Custo para si', pos(v.iva)]], 'Escolha a instituição no Portal das Finanças até 31 de março, ou na declaração de IRS.'); },
    claves: [/consigna/], desdeTexto: h => ({ col: m0(h) })
  });

  const IVA = { continente: [23, 13, 6], madeira: [22, 12, 4], acores: [16, 9, 4] };
  I({
    id: 'iva', prioridad: -1, titulo: 'Calculadora de IVA', corto: 'Somar ou tirar o IVA, no continente e nas ilhas.',
    desc: 'Some ou tire o IVA a um preço com as taxas normal, intermédia e reduzida do continente, da Madeira e dos Açores.',
    fuentes: [F2.civa], ayuda: 'Continente: 23 %, 13 % e 6 %. Madeira: 22 %, 12 % e 4 %. Açores: 16 %, 9 % e 4 %. Para tirar o IVA divide-se por 1 + taxa.',
    campos: [din('p', 'Preço', 250), op('modo', 'O que fazer', 'somar', [['somar', 'Somar o IVA'], ['tirar', 'Tirar o IVA']]), op('t', 'Taxa', '0', [['0', 'Normal'], ['1', 'Intermédia'], ['2', 'Reduzida']]), REG],
    calcular(v) { if (!(v.p > 0)) return erro('Indique o preço.'); const t = IVA[v.regiao][+v.t], b = v.modo === 'somar' ? v.p : v.p / (1 + t / 100), i = b * t / 100; return saida(v.modo === 'somar' ? 'Preço com IVA' : 'Preço sem IVA', v.modo === 'somar' ? b + i : b, [['Preço sem IVA', b], [`IVA (${t} %)`, i], ['Preço com IVA', b + i]], v.modo === 'tirar' && `Num preço com IVA de ${t} %, o imposto é ${n(t / (100 + t) * 100, 2)} % do total, não ${t} %.`); },
    claves: [/\biva\b/], desdeTexto: h => ({ p: m0(h), modo: /sem|tirar|retirar|incluid/.test(h.texto) ? 'tirar' : 'somar' })
  });

  /* IMT 2027, continente: [hasta, tasa, parcela]; las dos últimas son tasa única */
  const HPP = [[108792, 0, 0], [148816, 2, 2175.84], [202909, 5, 6640.32], [338141, 7, 10698.5], [676185, 8, 14079.91], [1177323, 6, 0], [Infinity, 7.5, 0]];
  const SEC = [[108792, 1, 0], [148816, 2, 1087.92], [202909, 5, 5552.4], [338141, 7, 9610.58], [676185, 8, 12991.99], [1177323, 6, 0], [Infinity, 7.5, 0]];
  function imt(p, tipo) {
    if (tipo === 'rustico') return p * 0.05; if (tipo === 'outro') return p * 0.065;
    if (tipo === 'jovem') return p <= 338141 ? 0 : p <= 676185 ? (p - 338141) * 0.08 : imt(p, 'hpp');
    const x = (tipo === 'hpp' ? HPP : SEC).find(l => p <= l[0]); return pos(p * x[1] / 100 - x[2]);
  }
  const selo = (p, jovem) => jovem ? pos(p <= 676185 ? p - 338141 : p) * 0.008 : p * 0.008;
  const TIPO = op('tipo', 'Que imóvel compra', 'hpp', [['hpp', 'Casa para viver (habitação própria e permanente)'], ['jovem', 'Primeira casa, até aos 35 anos (IMT Jovem)'], ['sec', 'Segunda casa ou para arrendar'], ['outro', 'Loja, escritório ou terreno para construção'], ['rustico', 'Terreno rústico']]);
  Object.assign(U, { imt, selo, TIPO, IMTFonte: F2.imt });
  I({
    id: 'imt', prioridad: 0, titulo: 'IMT 2027: imposto na compra de casa', corto: 'Primeira casa, IMT Jovem, segunda casa ou terreno.',
    desc: 'Calcule o IMT e o imposto do selo na compra de casa em 2027 em Portugal continental, com a isenção do IMT Jovem até aos 35 anos.',
    fuentes: [F2.imt, F2.selo, F.oe], ayuda: `Tabelas de 2027 para o continente. ${nota27.replace('Os escalões de 2027 vêm', 'Vêm')} O imposto conta sobre o maior valor entre o preço e o valor patrimonial. Nos Açores e na Madeira os limites dos escalões são mais altos e aqui não estão incluídos.`,
    campos: [din('p', 'Preço de compra', 250000), din('vpt', 'Valor patrimonial (caderneta)', '', 'Se for maior do que o preço, conta este.'), TIPO],
    calcular(v) { const b = Math.max(pos(v.p), pos(v.vpt)); if (!b) return erro('Indique o preço.'); const i = imt(b, v.tipo), s = selo(b, v.tipo === 'jovem'), h = imt(b, 'hpp') + selo(b); return saida('IMT e imposto do selo', i + s, [['IMT', i], ['Imposto do selo (0,8 %)', s], ['Percentagem do preço', (i + s) / b * 100, 'pct'], v.tipo === 'jovem' && ['Poupança do IMT Jovem', h - i - s], v.tipo === 'sec' && ['A mais do que numa casa para viver', i + s - h]], ['Paga-se antes da escritura.', v.tipo === 'jovem' && 'Não pode ter tido casa própria nos três anos anteriores, nem ser dependente de outra pessoa.', (v.tipo === 'hpp' || v.tipo === 'jovem') && 'Tem de ir viver para a casa em seis meses e mantê-la como habitação própria durante seis anos, salvo exceções.']); },
    claves: [/\bimt\b|sisa/], desdeTexto: h => ({ p: m0(h), tipo: /jovem/.test(h.texto) ? 'jovem' : 'hpp' })
  });

  I({
    id: 'imi', prioridad: 1, titulo: 'IMI: quanto paga pela casa', corto: 'Valor, desconto por filhos e prestações.',
    desc: 'Calcule o IMI da sua casa com a taxa do município, o desconto do IMI familiar e as prestações de maio, agosto e novembro.',
    fuentes: [F2.cimi, { t: 'Taxas do IMI por concelho', url: 'https://academiafinancas.com/imi-2027-taxa-concelho/' }], ayuda: 'IMI = valor patrimonial × taxa. Nas casas a taxa vai de 0,3 % a 0,45 %; nos terrenos rústicos é 0,8 %. O IMI familiar tira 30 €, 70 € ou 140 € por um, dois ou três filhos ou mais, se o município o aprovou. A taxa das capitais de distrito está no mapa.',
    campos: [din('vpt', 'Valor patrimonial tributário', 95000, 'Está na caderneta predial, no Portal das Finanças.'), pct('t', 'Taxa do município', 0.35), op('f', 'Filhos (IMI familiar)', '0', [['0', 'Nenhum, ou o município não aderiu'], ['30', 'Um'], ['70', 'Dois'], ['140', 'Três ou mais']])],
    calcular(v) { if (!(v.vpt > 0 && v.t > 0)) return erro('Indique o valor patrimonial e a taxa.'); const b = v.vpt * v.t / 100, x = pos(b - +v.f), q = x <= 100 ? 1 : x <= 500 ? 2 : 3; return saida('IMI por ano', x, [['Antes do desconto', b], +v.f > 0 && ['IMI familiar', -Math.min(b, +v.f)], ['Prestações', q, 'num'], ['Cada prestação', x / q], ['Com a taxa mínima (0,3 %)', v.vpt * 0.003], ['Com a taxa máxima (0,45 %)', v.vpt * 0.0045]], [q === 1 ? 'Paga-se todo em maio.' : q === 2 ? 'Paga-se em maio e novembro.' : 'Paga-se em maio, agosto e novembro.', v.vpt <= 125000 && 'Pode ter três anos de isenção se comprou a casa para viver e o rendimento da família não passa 153 300 € por ano.', 'Paga quem era dono a 31 de dezembro do ano anterior.']); },
    claves: [/\bimi\b/], desdeTexto: h => ({ vpt: m0(h), t: h.pct || undefined })
  });

  I({
    id: 'valor-patrimonial', prioridad: 7, titulo: 'Valor patrimonial da casa e novo cálculo', corto: 'Veja se compensa pedir uma nova avaliação.',
    desc: 'Estime o valor patrimonial tributário com os coeficientes de 2027 e veja se compensa pedir às Finanças uma nova avaliação para pagar menos IMI.',
    fuentes: [F2.vc, F2.cimi], ayuda: 'VPT = Vc × área × afetação × localização × qualidade e conforto × vetustez. O Vc de 2027 é 750 € por m² (600 € de construção mais 25 % do terreno). A área é aproximada: conta a bruta privativa e 30 % da dependente, sem os ajustes por escalões.',
    campos: [num('ap', 'Área bruta privativa', 90, 'm²'), num('ad', 'Área bruta dependente', 15, 'm²', 'Garagem, arrecadação, varandas fechadas.'), num('cl', 'Coeficiente de localização', 1.2, '', 'Está na caderneta, ou no simulador das Finanças.'), num('cq', 'Coeficiente de qualidade e conforto', 1), num('id', 'Idade do prédio', 30, 'anos'), din('atual', 'Valor patrimonial atual', 95000), pct('t', 'Taxa do IMI', 0.35)],
    calcular(v) { if (!(v.ap > 0 && v.cl > 0 && v.cq > 0)) return erro('Preencha os dados da casa.'); const cv = [[2, 1], [9, 0.9], [16, 0.85], [26, 0.8], [41, 0.75], [51, 0.65], [61, 0.55], [Infinity, 0.4]].find(x => pos(v.id) < x[0])[1], x = Math.ceil(750 * (v.ap + pos(v.ad) * 0.3) * v.cl * v.cq * cv / 10) * 10, d = (pos(v.atual) - x) * v.t / 100; return saida('Valor patrimonial estimado', x, [['Coeficiente de vetustez', cv, 'num'], ['Valor atual', pos(v.atual)], [d > 0 ? 'Poupança de IMI por ano' : 'IMI a mais por ano', Math.abs(d)]], [d > 0 ? 'Pode compensar pedir a avaliação. O pedido é gratuito e pode fazer-se três anos depois da última.' : 'Pedir uma nova avaliação pode subir o IMI.', 'Confirme no simulador do Portal das Finanças antes de pedir.']); },
    claves: [/valor patrimonial|\bvpt\b|caderneta|avaliacao/], desdeTexto: h => ({ atual: m0(h) })
  });

  I({
    id: 'aimi', prioridad: 9, titulo: 'Adicional ao IMI (AIMI)', corto: 'O imposto de quem tem mais de 600 mil euros em casas.',
    desc: 'Calcule o AIMI para uma pessoa ou um casal: 0,7 % acima de 600 mil euros de valor patrimonial, 1 % acima de um milhão e 1,5 % acima de dois.',
    fuentes: [F2.cimi], ayuda: 'Conta a soma dos valores patrimoniais das casas e terrenos para construção. Não contam lojas, escritórios, indústria e serviços. Em conjunto, os limites do casal duplicam.',
    campos: [din('vpt', 'Soma dos valores patrimoniais', 850000), op('q', 'Quem declara', '1', [['1', 'Uma pessoa'], ['2', 'Casal em conjunto']])],
    calcular(v) { if (!(v.vpt > 0)) return erro('Indique o valor.'); const q = +v.q, b = v.vpt / q, x = (pos(Math.min(b, 1e6) - 6e5) * 0.007 + pos(Math.min(b, 2e6) - 1e6) * 0.01 + pos(b - 2e6) * 0.015) * q; return saida('AIMI por ano', x, [['Parte isenta', Math.min(v.vpt, 6e5 * q)], ['Parte com imposto', pos(v.vpt - 6e5 * q)]], [x ? 'Paga-se em setembro, além do IMI.' : 'Está abaixo do limite: não paga AIMI.', 'A opção pela tributação conjunta faz-se de 1 de abril a 31 de maio.']); },
    claves: [/aimi|adicional ao imi/], desdeTexto: h => ({ vpt: m0(h) })
  });

  const COEF = [[2025, 1], [2024, 1.02], [2023, 1.04], [2022, 1.08], [2021, 1.19], [2018, 1.2], [2017, 1.21], [2016, 1.22], [2012, 1.23], [2011, 1.27], [2010, 1.31], [2009, 1.33], [2008, 1.31], [2007, 1.35], [2006, 1.37], [2005, 1.43], [2004, 1.46], [2003, 1.48], [2002, 1.52], [2001, 1.58], [2000, 1.71], [1999, 1.74], [1998, 1.76], [1997, 1.81], [1996, 1.84], [1995, 1.88], [1994, 1.96], [1993, 2.05], [1992, 2.23], [1991, 2.43], [1990, 2.75], [1989, 3.07]];
  I({
    id: 'mais-valias-imoveis', prioridad: 2, titulo: 'Mais-valias na venda de casa', corto: 'Quanto imposto paga e o efeito do reinvestimento.',
    desc: 'Calcule o IRS das mais-valias na venda de uma casa: correção pela inflação, despesas, metade do ganho e o reinvestimento noutra habitação.',
    fuentes: [F2.coef, F.cirs], ayuda: 'Ganho = venda − compra × coeficiente − despesas. Só metade conta para o IRS, somada aos outros rendimentos. Coeficientes para vendas de 2026; os das vendas de 2027 saem durante o ano. Com reinvestimento na nova casa própria fica isenta a parte correspondente.',
    campos: [din('venda', 'Preço de venda', 260000), din('compra', 'Preço de compra', 140000), num('ano', 'Ano da compra', 2014), din('desp', 'Despesas (IMT, escritura, comissão, obras dos últimos 12 anos)', 18000), din('outros', 'Outros rendimentos coletáveis do ano', 18000), op('hpp', 'Era a sua habitação própria e vai reinvestir?', 'nao', [['nao', 'Não'], ['sim', 'Sim']]), quando(din('reinv', 'Quanto reinveste na nova casa', 150000), v => v.hpp === 'sim'), quando(din('div', 'Crédito que pagou com a venda', 60000), v => v.hpp === 'sim')],
    calcular(v) {
      if (!(v.venda > 0 && v.compra > 0)) return erro('Indique os preços.'); const a = entero(v.ano); if (a < 1989) return saida('Imposto', 0, [], 'As casas compradas antes de 1989 não pagam mais-valias, pelo regime transitório.');
      const c = (COEF.find(x => a >= x[0]) || [0, 1])[1], corr = v.compra * (a >= 2025 ? 1 : c), g = v.venda - corr - pos(v.desp); if (g <= 0) return saida('Imposto', 0, [['Resultado', g], ['Compra corrigida', corr]], 'Não há ganho: não paga imposto. Mesmo assim tem de declarar a venda no anexo G.');
      const liq = pos(v.venda - (v.hpp === 'sim' ? pos(v.div) : 0)), k = v.hpp === 'sim' && liq ? Math.min(1, pos(v.reinv) / liq) : 0, tr = g * (1 - k), m = tr / 2, x = U.porEscaloes(pos(v.outros) + m, 2026) - U.porEscaloes(pos(v.outros), 2026) + U.taxaSolidaria(pos(v.outros) + m, 2026) - U.taxaSolidaria(pos(v.outros), 2026);
      return saida('IRS da venda', x, [['Coeficiente', c, 'num'], ['Compra corrigida', corr], ['Ganho', g], k > 0 && ['Isento por reinvestimento', g - tr], ['Metade que conta para o IRS', m], ['Ganho depois do imposto', g - x], ['Imposto sobre o ganho', x / g * 100, 'pct']], ['O ganho soma-se aos seus rendimentos e paga as taxas dos escalões.', 'O reinvestimento tem de ser feito entre 24 meses antes e 36 meses depois da venda.', k === 0 && v.hpp === 'nao' && 'Se tem 65 anos ou é reformado, pode haver isenção ao aplicar o valor num fundo de pensões ou PPR.']);
    },
    claves: [/mais.?valia.*(casa|imove)|venda de casa|vender.*casa|mais.?valias?$/], desdeTexto: h => ({ venda: h.montos[0], compra: h.montos[1] })
  });

  I({
    id: 'mais-valias-acoes', prioridad: 4, titulo: 'Mais-valias de ações, ETF e criptomoedas', corto: 'O imposto de 28 % e os descontos pelo prazo.',
    desc: 'Calcule o imposto sobre a venda de ações, ETF ou criptomoedas em Portugal: 28 %, com menos imposto a partir dos dois anos nos títulos cotados.',
    fuentes: [F.cirs, F.pwcIRS], ayuda: 'Taxa de 28 %. Nas ações e ETF cotados fica de fora 10 % do ganho entre dois e cinco anos, 20 % entre cinco e oito e 30 % a partir de oito. As criptomoedas com 365 dias ou mais estão isentas, com exceções.',
    campos: [op('tipo', 'O que vendeu', 'acoes', [['acoes', 'Ações ou ETF cotados'], ['cripto', 'Criptomoedas']]), din('venda', 'Valor da venda', 12000), din('compra', 'Custo da compra', 8000), din('com', 'Comissões', 30), num('anos', 'Anos que teve o investimento', 3, 'anos')],
    calcular(v) { if (!(v.venda > 0)) return erro('Indique a venda.'); const g = v.venda - pos(v.compra) - pos(v.com); if (g <= 0) return saida('Imposto', 0, [['Resultado', g]], 'Teve prejuízo: declare-o. Pode descontá-lo aos ganhos de outros títulos do ano.'); const k = v.tipo === 'cripto' ? (v.anos >= 1 ? 1 : 0) : v.anos >= 8 ? 0.3 : v.anos >= 5 ? 0.2 : v.anos >= 2 ? 0.1 : 0, x = g * (1 - k) * 0.28; return saida('Imposto a pagar', x, [['Ganho', g], ['Parte excluída', g * k], ['Ganho líquido', g - x], ['Taxa sobre o ganho', x / g * 100, 'pct']], [v.tipo === 'cripto' && k === 1 ? 'Passou de 365 dias: está isento, mas tem de declarar.' : 'Se os seus rendimentos forem baixos, pode compensar englobar.', 'Quem vende títulos com menos de um ano e está no último escalão tem de englobar o ganho.']); },
    claves: [/acoes|\betfs?\b|cripto|bitcoin|bolsa/], desdeTexto: h => ({ venda: h.montos[0], compra: h.montos[1], tipo: /cripto|bitcoin/.test(h.texto) ? 'cripto' : 'acoes' })
  });

  I({
    id: 'irs-rendas', prioridad: 5, titulo: 'IRS das rendas para senhorios', corto: 'Quanto paga e quanto fica do arrendamento.',
    desc: 'Calcule o IRS das rendas de uma casa arrendada em Portugal: taxa conforme a duração do contrato, despesas aceites e ganho líquido.',
    fuentes: [F.cirs, F.oe], ayuda: 'Habitação: 25 % de base, 15 % nos contratos de cinco a menos de dez anos, 10 % de dez a menos de vinte e 5 % a partir de vinte. Outros usos: 28 %. A taxa de 10 % para rendas moderadas acabou a 1 de janeiro de 2027 com o novo Orçamento.',
    campos: [din('r', 'Renda mensal', 800), num('m', 'Meses arrendados', 12, 'meses'), din('d', 'Despesas do ano (IMI, condomínio, obras, seguro)', 1200, 'Sem juros do crédito, móveis nem eletrodomésticos.'), op('t', 'Contrato', '25', [['25', 'Habitação, menos de 5 anos'], ['15', 'Habitação, de 5 a menos de 10 anos'], ['10', 'Habitação, de 10 a menos de 20 anos'], ['5', 'Habitação, 20 anos ou mais'], ['28', 'Loja, escritório ou outro uso']]), din('juros', 'Juros do crédito no ano', 0)],
    calcular(v) { if (!(v.r > 0)) return erro('Indique a renda.'); const b = v.r * pos(v.m), l = pos(b - pos(v.d)), x = l * +v.t / 100, g = b - pos(v.d) - pos(v.juros) - x; return saida('IRS sobre as rendas', x, [['Rendas do ano', b], ['Despesas', -pos(v.d)], ['Rendimento com imposto', l], ['Fica para si por ano', g], ['Fica para si por mês', g / 12]], ['Pode englobar as rendas nos outros rendimentos: compensa se a sua taxa marginal for mais baixa.', 'Tem de comunicar o contrato às Finanças e pagar o imposto do selo de 10 % de uma renda.']); },
    claves: [/senhorio|irs.*renda|arrendamento.*imposto|imposto.*renda/], desdeTexto: h => ({ r: m0(h) })
  });

  I({
    id: 'heranca-selo', prioridad: 6, titulo: 'Imposto numa herança ou doação', corto: 'Quem está isento e quanto pagam os outros.',
    desc: 'Calcule o imposto do selo de uma herança ou doação em Portugal: isento para cônjuge, filhos e pais; 10 % para irmãos, sobrinhos e outros.',
    fuentes: [F2.selo], ayuda: 'Verba 1.2 da Tabela Geral: 10 % sobre heranças e doações. Cônjuge, unido de facto, descendentes e ascendentes estão isentos. Nas doações de casas há ainda 0,8 % da verba 1.1, também para a família próxima.',
    campos: [op('tipo', 'É', 'heranca', [['heranca', 'Uma herança'], ['doacao', 'Uma doação']]), op('par', 'Parentesco', 'irmao', [['prox', 'Cônjuge, unido de facto, filhos, netos ou pais'], ['irmao', 'Irmãos, sobrinhos, amigos ou outros']]), din('imo', 'Valor patrimonial dos imóveis', 90000), din('out', 'Dinheiro e outros bens', 20000), din('div', 'Dívidas', 0)],
    calcular(v) { const b = pos(pos(v.imo) + pos(v.out) - pos(v.div)); if (!b) return erro('Indique o valor dos bens.'); const a = v.par === 'prox' ? 0 : b * 0.1, c = v.tipo === 'doacao' ? pos(v.imo) * 0.008 : 0; return saida('Imposto do selo', a + c, [['Valor recebido', b], ['Verba 1.2 (10 %)', a], v.tipo === 'doacao' && ['Verba 1.1 sobre imóveis (0,8 %)', c], ['Recebe depois do imposto', b - a - c]], [v.par === 'prox' && 'A família próxima não paga os 10 %, mas tem de participar os bens às Finanças.', v.tipo === 'heranca' && 'A participação entrega-se até ao fim do terceiro mês depois da morte.', 'As doações de dinheiro até 500 € não pagam. Quem herda só responde pelas dívidas até ao valor da herança.']); },
    claves: [/heranca|herdar|doacao|doar/], desdeTexto: h => ({ out: m0(h) })
  });

  I({
    id: 'ppr-beneficio', prioridad: 5, titulo: 'PPR: benefício no IRS', corto: 'Quanto lhe devolve o que investe num PPR.',
    desc: 'Calcule a dedução no IRS de um PPR: 20 % do que investe, até 400, 350 ou 300 euros conforme a idade, e quanto investir para o máximo.',
    fuentes: [F2.ebf], ayuda: 'Artigo 21.º do Estatuto dos Benefícios Fiscais: 20 % com máximo de 400 € até aos 35 anos, 350 € dos 35 aos 50 e 300 € acima dos 50. Conta para o limite global das deduções, que é menor nos rendimentos altos. Só vale para planos feitos antes da reforma.',
    campos: [din('inv', 'Investimento no ano', 1500), num('id', 'Idade a 1 de janeiro', 40, 'anos'), din('rc', 'Rendimento coletável', 18000), din('outras', 'Outras deduções (saúde, educação, renda)', 300)],
    calcular(v) { if (!(v.inv > 0)) return erro('Indique o investimento.'); const max = v.id < 35 ? 400 : v.id <= 50 ? 350 : 300, L0 = D.limites[2026][0], T = 80000, global = v.rc <= L0 ? Infinity : v.rc >= T ? 1000 : 1000 + 1500 * (T - v.rc) / (T - L0), teto = pos(global - pos(v.outras)), x = Math.min(max, v.inv * 0.2, teto); return saida('Dedução no IRS', x, [['20 % do investimento', v.inv * 0.2], ['Máximo pela idade', max], isFinite(global) && ['Limite global das deduções para si', global], ['Investimento que esgota a dedução', Math.min(max, teto) / 0.2]], [x < Math.min(v.inv * 0.2, max) && 'As outras deduções já enchem o limite global: não compensa investir mais só pelo IRS.', 'Se levantar o dinheiro fora das condições da lei tem de devolver o benefício, com 10 % por cada ano.', 'Na reforma, o ganho paga 8 % em vez de 28 %.']); },
    claves: [/\bppr\b/], desdeTexto: h => ({ inv: m0(h), id: h.anios || undefined })
  });

  I({
    id: 'atraso-entrega-irs', prioridad: 9, titulo: 'Coimas e juros por entregar o IRS tarde', corto: 'O custo de cada mês de atraso.',
    desc: 'Estime a coima mínima e os juros por entregar o IRS fora do prazo, conforme os dias de atraso e o imposto em falta.',
    fuentes: [{ t: 'Regime Geral das Infrações Tributárias', url: 'https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/rgit/Pages/regime-geral-das-infraccoes-tributarias-indice.aspx' }], ayuda: 'A falta de entrega tem coima de 150 € a 3750 €. Se a regularizar por sua iniciativa, paga 12,5 % do mínimo nos primeiros 30 dias e 50 % depois, com um mínimo de 25 €. Aos juros compensatórios aplica-se 4 % ao ano.',
    campos: [num('d', 'Dias de atraso', 20, 'dias'), din('imp', 'Imposto em falta', 600)],
    calcular(v) { if (!(v.d > 0)) return erro('Indique os dias de atraso.'); const c = Math.max(25, 150 * (v.d <= 30 ? 0.125 : 0.5)), j = pos(v.imp) * 0.04 * v.d / 365; return saida('Custo do atraso', c + j, [['Coima reduzida mínima', c], ['Juros', j], ['Imposto em falta', pos(v.imp)], ['Total a pagar', c + j + pos(v.imp)]], ['Se entregar antes de as Finanças o notificarem, paga a coima reduzida.', 'Pode perder a dedução automática e a opção pela tributação conjunta tem regras próprias: confirme nas Finanças.']); },
    claves: [/atraso|coima|multa.*irs|fora do prazo/], desdeTexto: h => ({ d: h.dias || undefined, imp: m0(h) })
  });
})();
