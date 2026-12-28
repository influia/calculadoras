/* Brasil: MEI, empresas e vendas. Usa os valores de br.js. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.br.util;
  const { $f, n, D, F, inss, irrf, liquido, inteiro, saida, erro, R, din, num, pct, op, simNao, COR } = U;
  const G = {
    mei: { t: 'LC 238/2026: novos limites do MEI', url: 'https://www.normaslegais.com.br/legislacao/lei-complementar-238-2026.htm' },
    sn: { t: 'LC 123/2006 (Simples Nacional, anexos)', url: 'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp123.htm' },
    isento: { t: 'Lei 9.249/1995, art. 15 (percentuais de presunção)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l9249.htm' },
    lp: { t: 'LC 224/2025 (acréscimo na presunção)', url: 'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp224.htm' },
    folha: { t: 'Lei 8.212/1991 (contribuições sobre a folha)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l8212cons.htm' },
    cbs: { t: 'CBS e IBS a partir de 1º/03/2027', url: 'https://oqcontabil.com.br/blog/cbs-ibs-1-marco-2027-acordo-stf-homologado' },
    reforma: { t: 'LC 214/2025 (CBS e IBS)', url: 'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp214.htm' },
    iss: { t: 'LC 116/2003 (ISS)', url: 'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp116.htm' }
  };
  const N = d => R(Object.assign({ cat: 'negocios' }, d));

  /* Simples Nacional: [limite, alíquota %, parcela a deduzir] por anexo */
  const L = [180e3, 360e3, 720e3, 1.8e6, 3.6e6, 4.8e6];
  const ANEXOS = {
    I: [[4, 0], [7.3, 5940], [9.5, 13860], [10.7, 22500], [14.3, 87300], [19, 378000]],
    II: [[4.5, 0], [7.8, 5940], [10, 13860], [11.2, 22500], [14.7, 85500], [30, 720000]],
    III: [[6, 0], [11.2, 9360], [13.5, 17640], [16, 35640], [21, 125640], [33, 648000]],
    IV: [[4.5, 0], [9, 8100], [10.2, 12420], [14, 39780], [22, 183780], [33, 828000]],
    V: [[15.5, 0], [18, 4500], [19.5, 9900], [20.5, 17100], [23, 62100], [30.5, 540000]]
  };
  const OP_ANEXO = [['I', 'Comércio (Anexo I)'], ['II', 'Indústria (Anexo II)'], ['III', 'Serviços do Anexo III'], ['IV', 'Limpeza, obras, vigilância e advocacia (Anexo IV)'], ['V', 'Serviços sujeitos ao fator R']];
  function simples(anexo, rbt) { const k = L.findIndex(x => rbt <= x); if (k < 0) return null; const [a, d] = ANEXOS[anexo][k]; return { faixa: k + 1, nominal: a, efetiva: rbt > 0 ? (rbt * a / 100 - d) / rbt * 100 : a }; }
  const PATRONAL = 0.278; // 20 % INSS + 2 % RAT + 5,8 % terceiros

  N({
    id: 'das-mei', prioridad: 9, titulo: 'Valor do DAS do MEI em 2027', corto: 'Quanto o MEI paga por mês, por atividade.',
    desc: 'Veja o valor da guia mensal do MEI em 2027 para comércio, indústria, serviços e caminhoneiro, e quanto dá no ano.',
    fuentes: [F.sm, G.sn, G.mei], ayuda: `São 5 % do salário mínimo de INSS (12 % para caminhoneiro), mais R$ 1 de ICMS no comércio e na indústria, R$ 5 de ISS nos serviços e cerca de R$ 1 de CBS e IBS. A primeira guia com o valor novo é a de janeiro, que vence em fevereiro. Vence sempre no dia 20.`,
    campos: [op('at', 'Atividade', 'serv', [['com', 'Comércio ou indústria'], ['serv', 'Serviços'], ['amb', 'Comércio e serviços'], ['cam', 'Caminhoneiro']]), num('atr', 'Guias em atraso', 0, 'guias')],
    calcular(v) { const i = D.sm * (v.at === 'cam' ? 0.12 : 0.05), t = v.at === 'com' ? 1 : v.at === 'serv' ? 5 : 6, m = i + t + 1, k = inteiro(v.atr); return saida('DAS por mês', m, [['INSS', i], ['ICMS e ISS', t], ['CBS e IBS (estimativa)', 1], ['No ano', m * 12], k && ['Atrasadas, com multa máxima de 20 %', m * k * 1.2]], [`Você paga <strong>${$f(m)}</strong> por mês, tenha vendido ou não.`, k ? `Às guias atrasadas soma-se também a Selic. ${k >= 12 ? 'Cuidado: 12 meses sem pagar pode levar ao cancelamento do CNPJ.' : ''}` : 'Com o DAS em dia você tem direito a auxílio-doença, salário-maternidade e aposentadoria por idade.']); },
    claves: [/\bdas\b|quanto (paga|custa) .*mei|\bmei\b/], desdeTexto: h => ({ at: /caminhon/.test(h.texto) ? 'cam' : /servic/.test(h.texto) ? 'serv' : /comerc|loja|venda/.test(h.texto) ? 'com' : undefined })
  });

  const LIM = { 2026: 81000, 2027: 110000, 2028: 140000 };
  N({
    id: 'limite-mei', prioridad: 9, titulo: 'Limite de faturamento do MEI', corto: 'Quanto ainda pode vender e o que acontece se passar.',
    desc: 'Calcule o limite do MEI em 2026, 2027 ou 2028, proporcional ao mês de abertura, e projete se você vai passar.',
    fuentes: [G.mei, G.sn], ayuda: 'O limite anual é de R$ 81 mil em 2026, R$ 110 mil em 2027 e R$ 140 mil a partir de 2028 (R$ 251.600 para caminhoneiros). No ano da abertura é proporcional aos meses. Até 20 % acima, você vira microempresa no ano seguinte; mais de 20 %, desde janeiro ou desde a abertura.',
    campos: [op('ano', 'Ano', '2027', ['2026', '2027', '2028'].map(x => [x, x])), num('m0', 'Mês em que o CNPJ abriu', 1, 'mês', '1 se já existia em janeiro.'), num('m1', 'Último mês já faturado', 6, 'mês'), din('fat', 'Faturado no ano até agora', 48000), simNao('cam', 'É MEI caminhoneiro?')],
    calcular(v) { const m0 = inteiro(v.m0), m1 = inteiro(v.m1); if (m0 < 1 || m0 > 12 || m1 < m0 || m1 > 12) return erro('Os meses vão de 1 a 12, e o último não pode ser antes da abertura.'); const lim = (v.cam === 'sim' ? 251600 : LIM[v.ano]) / 12 * (13 - m0), f = v.fat || 0, pr = f / (m1 - m0 + 1) * (13 - m0), resta = 12 - m1; return saida('Ainda pode faturar', Math.max(0, lim - f), [['Limite do ano', lim], ['Limite com tolerância de 20 %', lim * 1.2], ['Projeção no ritmo atual', pr], resta && ['Máximo por mês até dezembro', Math.max(0, lim - f) / resta]], pr <= lim ? `No ritmo atual você fecha o ano com ${$f(pr)} e <strong>fica dentro do limite</strong>.` : pr <= lim * 1.2 ? `No ritmo atual você chega a ${$f(pr)}: passa do limite, mas <strong>dentro dos 20 %</strong>. Pagaria imposto sobre o excesso e sairia do MEI em janeiro.` : `No ritmo atual você chega a ${$f(pr)}, <strong>mais de 20 % acima</strong>. O desenquadramento é retroativo e os impostos são refeitos: fale com um contador antes.`); },
    claves: [/limite .*mei|teto .*mei|mei .*(limite|teto|faturamento)/], desdeTexto: h => ({ fat: h.montos[0] })
  });

  N({
    id: 'lucro-isento-mei', prioridad: 9, titulo: 'Lucro isento do MEI no Imposto de Renda', corto: 'Que parte do lucro é isenta e quanto declarar.',
    desc: 'O MEI pode ter que declarar Imposto de Renda como pessoa física. Separe o lucro isento do tributável.',
    fuentes: [G.isento, F.ir, G.sn], ayuda: 'Sem contabilidade, a parte isenta é um percentual da receita: 8 % no comércio, indústria e transporte de carga, 16 % no transporte de passageiros e 32 % nos serviços. O resto do lucro é rendimento tributável. Com contabilidade feita por contador, todo o lucro pode ser isento.',
    campos: [din('rec', 'Receita bruta do ano', 81000), din('desp', 'Despesas comprovadas do negócio', 30000, 'Compras, aluguel, luz, DAS…'), op('at', 'Atividade', '32', [['8', 'Comércio, indústria ou carga (8 %)'], ['16', 'Transporte de passageiros (16 %)'], ['32', 'Serviços (32 %)']]), din('out', 'Outros rendimentos tributáveis no ano', 0)],
    calcular(v) { if (!(v.rec > 0)) return erro('Informe a receita do ano.'); const l = Math.max(0, v.rec - (v.desp || 0)), i = Math.min(l, v.rec * +v.at / 100), t = l - i, tot = t + (v.out || 0), ir = U.irAnual(tot, tot - Math.min(tot * 0.2, D.irAnual.simplificado)).imposto; return saida('Lucro tributável', t, [['Lucro total', l], ['Lucro isento', i], ['Imposto estimado no ano (simplificada)', ir]], [`Declare <strong>${$f(i)}</strong> como lucro isento e ${$f(t)} como rendimento recebido do seu CNPJ.`, ir ? '' : 'Com esses números não há imposto a pagar, mas a declaração pode ser obrigatória.', 'Essa declaração é separada da DASN-SIMEI, que todo MEI entrega até 31 de maio.']); },
    claves: [/mei .*(imposto de renda|lucro|declara)|lucro isento/], desdeTexto: h => ({ rec: h.montos[0] })
  });

  N({
    id: 'simples-nacional', prioridad: 8, titulo: 'Calculadora do Simples Nacional', corto: 'Alíquota efetiva e valor do DAS do mês.',
    desc: 'Calcule a alíquota efetiva do Simples Nacional e o DAS do mês pelos cinco anexos, com o fator R.',
    fuentes: [G.sn], ayuda: 'Alíquota efetiva = (receita de 12 meses × alíquota da faixa − parcela a deduzir) ÷ receita de 12 meses. Nas atividades do fator R, com folha de 28 % ou mais da receita vale o Anexo III; com menos, o V. Acima de R$ 3,6 milhões o ICMS e o ISS são pagos por fora. A reforma tributária pode mudar a repartição da 6ª faixa em 2027.',
    campos: [op('ax', 'Atividade', 'I', OP_ANEXO), din('rbt', 'Receita dos últimos 12 meses', 480000), din('mes', 'Receita do mês', 42000), din('folha', 'Folha de 12 meses, com pró-labore', 100000, 'Só conta nas atividades do fator R.')],
    calcular(v) { if (!(v.rbt > 0) || !(v.mes >= 0)) return erro('Informe a receita de 12 meses e a do mês.'); const fr = (v.folha || 0) / v.rbt, ax = v.ax === 'V' && fr >= 0.28 ? 'III' : v.ax, r = simples(ax, v.rbt); if (!r) return erro('Acima de R$ 4,8 milhões por ano a empresa sai do Simples Nacional.'); const x = v.mes * r.efetiva / 100; return saida('DAS do mês', x, [['Anexo e faixa', `Anexo ${ax}, ${r.faixa}ª faixa`, 'texto'], ['Alíquota da tabela', r.nominal, 'pct'], ['Alíquota efetiva', r.efetiva, 'pct'], v.ax === 'V' && ['Fator R', fr * 100, 'pct']], [`Você paga <strong>${$f(x)}</strong>, ou ${n(r.efetiva)} % do que faturou no mês.`, v.ax === 'IV' ? 'No Anexo IV a contribuição de 20 % sobre a folha é paga à parte.' : '', v.rbt > 3.6e6 ? 'Você passou do sublimite: ICMS e ISS saem do DAS e são pagos por fora.' : '']); },
    claves: [/simples nacional|\bsimples\b|anexo/], desdeTexto: h => ({ mes: h.montos[0], rbt: h.montos[1] || (h.montos[0] ? h.montos[0] * 12 : undefined) })
  });

  N({
    id: 'fator-r', prioridad: 10, titulo: 'Fator R: Anexo III ou V?', corto: 'O pró-labore que faz você pagar menos imposto.',
    desc: 'Calcule o fator R e descubra se vale aumentar o pró-labore para passar do Anexo V para o Anexo III.',
    fuentes: [G.sn, F.inss, F.ir], ayuda: 'Fator R = folha de 12 meses (salários, pró-labore, 13º e FGTS) ÷ receita de 12 meses. Com 28 % ou mais a empresa usa o Anexo III, que começa em 6 %, no lugar do V, que começa em 15,5 %. Aumentar o pró-labore também aumenta o INSS (11 %) e o IR do sócio.',
    campos: [din('mes', 'Receita média por mês', 15000), din('sal', 'Folha dos funcionários por mês', 0), din('pl', 'Pró-labore atual', 1743)],
    calcular(v) { if (!(v.mes > 0)) return erro('Informe a receita mensal.'); const rb = v.mes * 12, f = ((v.sal || 0) + (v.pl || 0)) / v.mes, a3 = simples('III', rb), a5 = simples('V', rb); if (!a3) return erro('Acima de R$ 4,8 milhões por ano a empresa sai do Simples.'); const plN = Math.max(D.sm, v.mes * 0.28 - (v.sal || 0)), t = p => { const i = Math.min(p, D.teto) * 0.11; return i + irrf(p, i).imposto; }, c5 = v.mes * a5.efetiva / 100 + t(v.pl || 0), c3 = v.mes * a3.efetiva / 100 + t(Math.max(plN, v.pl || 0)); return saida('Seu fator R', f * 100, [['Anexo que você usa', f >= 0.28 ? 'III' : 'V', 'texto'], ['Imposto pelo Anexo III', v.mes * a3.efetiva / 100], ['Imposto pelo Anexo V', v.mes * a5.efetiva / 100], ['Pró-labore para chegar a 28 %', plN], ['Custo total no V, com INSS e IR do sócio', c5], ['Custo total no III, com INSS e IR do sócio', c3]], f >= 0.28 ? 'Você já está no <strong>Anexo III</strong>. Acompanhe todo mês: o cálculo usa os 12 meses anteriores.' : c3 < c5 ? `Com pró-labore de <strong>${$f(plN)}</strong> você passaria ao Anexo III e economizaria ${$f(c5 - c3)} por mês, já contando INSS e IR.` : 'No seu caso, subir o pró-labore <strong>não compensa</strong>: o INSS e o IR custam mais que a economia.', { f: 'pct' }); },
    claves: [/fator ?-? ?r\b/], desdeTexto: h => ({ mes: h.montos[0], pl: h.montos[1] })
  });

  /* Lucro presumido no trimestre. at: 'com' | 'serv' */
  function presumido(q, at) {
    const [pi, pc] = at === 'com' ? [0.08, 0.12] : [0.32, 0.32], ex = Math.max(0, q - 1.25e6), bi = q * pi + ex * pi * 0.2, bc = q * pc + ex * pc * 0.2;
    return { bi, bc, irpj: bi * 0.15 + Math.max(0, bi - 60000) * 0.1, csll: bc * 0.09, pis: q * 0.0365 };
  }
  N({
    id: 'lucro-presumido', prioridad: 7, titulo: 'Calculadora de lucro presumido', corto: 'IRPJ, CSLL, PIS e Cofins do trimestre.',
    desc: 'Calcule os impostos federais do trimestre no lucro presumido, com o adicional de 10 % e o acréscimo acima de R$ 5 milhões por ano.',
    fuentes: [G.isento, G.lp, G.cbs], ayuda: 'Presunção de 8 % (IRPJ) e 12 % (CSLL) no comércio e na indústria e de 32 % nos serviços. IRPJ de 15 %, mais 10 % sobre o lucro acima de R$ 60 mil no trimestre; CSLL de 9 %. O que passa de R$ 1,25 milhão no trimestre tem presunção 20 % maior em 2027 (na CSLL, até fevereiro, 10 %). PIS e Cofins de 3,65 % valem até 28/02/2027: depois entra a CBS.',
    campos: [op('at', 'Atividade', 'serv', [['com', 'Comércio ou indústria'], ['serv', 'Serviços em geral']]), din('q', 'Receita do trimestre', 150000), pct('iss', 'ISS ou ICMS efetivo', 3)],
    calcular(v) { if (!(v.q > 0)) return erro('Informe a receita do trimestre.'); const r = presumido(v.q, v.at), iss = v.q * (v.iss || 0) / 100, t = r.irpj + r.csll + r.pis + iss; return saida('Impostos do trimestre', t, [['IRPJ', r.irpj], ['CSLL', r.csll], ['PIS e Cofins', r.pis], ['ISS ou ICMS', iss], ['Carga sobre a receita', t / v.q * 100, 'pct']], `De cada R$ 100 faturados, <strong>${$f(t / v.q * 100)}</strong> vão para impostos. Sobre salários há ainda cerca de 27,8 % de contribuição patronal.`, { barra: [['IRPJ', r.irpj, COR.b], ['CSLL', r.csll, COR.c], ['PIS e Cofins', r.pis, COR.a], ['ISS ou ICMS', iss, COR.d]] }); },
    claves: [/lucro presumido|irpj|csll/], desdeTexto: h => ({ q: h.montos[0] ? (h.mensual ? h.montos[0] * 3 : h.montos[0]) : undefined })
  });

  N({
    id: 'simples-ou-presumido', prioridad: 8, titulo: 'Simples Nacional ou lucro presumido?', corto: 'Compare quanto sua empresa paga em cada regime.',
    desc: 'Compare o imposto do ano no Simples Nacional e no lucro presumido, com a contribuição sobre a folha.',
    fuentes: [G.sn, G.isento, G.folha], ayuda: 'No presumido soma IRPJ, CSLL, PIS e Cofins, ISS ou ICMS e 27,8 % sobre a folha (20 % de INSS, 2 % de risco e 5,8 % para terceiros). Não considera créditos, substituição tributária nem a troca do PIS e da Cofins pela CBS em março de 2027. A opção pelo regime é feita em janeiro.',
    campos: [op('ax', 'Atividade', 'V', OP_ANEXO), din('ano', 'Receita do ano', 600000), din('folha', 'Folha do ano, com pró-labore', 120000), pct('iss', 'ISS ou ICMS efetivo fora do Simples', 3)],
    calcular(v) { if (!(v.ano > 0)) return erro('Informe a receita do ano.'); const f = v.folha || 0, ax = v.ax === 'V' && f / v.ano >= 0.28 ? 'III' : v.ax, s = simples(ax, v.ano); if (!s) return erro('Acima de R$ 4,8 milhões por ano não é possível ficar no Simples.'); if (v.ano > 3.6e6) return erro('Acima de R$ 3,6 milhões o ICMS e o ISS saem do Simples e a comparação precisa de um contador.'); const cs = v.ano * s.efetiva / 100 + (ax === 'IV' ? f * 0.22 : 0), p = presumido(v.ano / 4, ax === 'I' || ax === 'II' ? 'com' : 'serv'), cp = (p.irpj + p.csll + p.pis) * 4 + v.ano * (v.iss || 0) / 100 + f * PATRONAL; return saida(cs <= cp ? 'Simples sai mais barato por' : 'Presumido sai mais barato por', Math.abs(cs - cp), [[`Simples (Anexo ${ax})`, cs], ['Lucro presumido', cp], ['Carga no Simples', cs / v.ano * 100, 'pct'], ['Carga no presumido', cp / v.ano * 100, 'pct']], `Com esses números compensa o <strong>${cs <= cp ? 'Simples Nacional' : 'lucro presumido'}</strong>: ${$f(Math.abs(cs - cp))} a menos por ano.`); },
    claves: [/simples ou (lucro )?presumido|regime tributario/], desdeTexto: h => ({ ano: h.montos[0] })
  });

  N({
    id: 'custo-funcionario', prioridad: 8, titulo: 'Quanto custa um funcionário', corto: 'O salário mais encargos, 13º, férias e benefícios.',
    desc: 'Calcule o custo mensal real de contratar pela CLT no Simples, no lucro presumido ou como MEI.',
    fuentes: [G.folha, F.fgts, G.sn, G.mei], ayuda: 'MEI: 3 % de INSS e 8 % de FGTS, com até dois empregados desde 2027. Simples (menos Anexo IV): só FGTS. Presumido ou real: 20 % de INSS, 2 % de risco médio, 5,8 % para terceiros e FGTS. As provisões guardam todo mês 1/12 do 13º e das férias com 1/3, com os encargos.',
    campos: [din('sal', 'Salário bruto', 2500), op('reg', 'Regime da empresa', 'sn', [['sn', 'Simples Nacional'], ['iv', 'Simples, Anexo IV'], ['lp', 'Lucro presumido ou real'], ['mei', 'MEI']]), din('ben', 'Benefícios por mês', 600, 'Vale-refeição, transporte (já sem os 6 % do funcionário), plano de saúde.')],
    calcular(v) { if (!(v.sal > 0)) return erro('Informe o salário.'); const e = { sn: 0, iv: 0.22, lp: PATRONAL, mei: 0.03 }[v.reg], enc = v.sal * (e + D.fgts), prov = v.sal / 12 * (1 + 4 / 3) * (1 + e + D.fgts), t = v.sal + enc + prov + (v.ben || 0); return saida('Custo mensal', t, [['Salário', v.sal], ['Encargos do mês', enc], ['Provisão de 13º e férias', prov], ['Benefícios', v.ben || 0], ['Custo sobre o salário', t / v.sal * 100, 'pct'], ['Custo por ano', t * 12]], `Um salário de ${$f(v.sal)} custa <strong>${$f(t)}</strong> por mês. O funcionário recebe ${$f(liquido(v.sal).liquido)} líquidos.`, { barra: [['Salário', v.sal, COR.a], ['Encargos', enc, COR.b], ['Provisões', prov, COR.c], ['Benefícios', v.ben || 0, COR.d]] }); },
    claves: [/custo .*(funcionario|empregado)|contratar|quanto custa .*funcionario/], desdeTexto: h => ({ sal: h.montos[0], reg: /\bmei\b/.test(h.texto) ? 'mei' : undefined })
  });

  N({
    id: 'clt-ou-pj', cat: 'trabajo', prioridad: 9, titulo: 'CLT ou PJ: o que compensa?', corto: 'Compare o ganho do ano nas duas propostas.',
    desc: 'Compare uma proposta CLT com uma PJ no Simples: líquido do ano, FGTS, 13º, férias, imposto e contador.',
    fuentes: [G.sn, F.inss, F.ir, F.fgts], ayuda: 'CLT: 12 salários com as férias, mais 1/3, 13º, FGTS e benefícios. PJ: fatura os meses que você trabalhar, paga Simples, contador, INSS e IR sobre o pró-labore; o lucro restante é isento até R$ 50 mil por mês. Como PJ você não tem aviso, seguro-desemprego nem estabilidade.',
    campos: [din('clt', 'Salário CLT bruto', 8000), din('ben', 'Benefícios CLT por mês', 1000), din('pj', 'Proposta PJ por mês', 12000), num('m', 'Meses faturados por ano como PJ', 12, 'meses', 'Desconte o que você vai parar de férias.'), din('cont', 'Contador por mês', 300), op('ax', 'Anexo do Simples', 'R', [['R', 'Fator R: o melhor entre III e V'], ['III', 'Anexo III'], ['V', 'Anexo V']])],
    calcular(v) {
      if (!(v.clt > 0) || !(v.pj > 0)) return erro('Informe as duas propostas.');
      const l = liquido(v.clt), f = liquido(v.clt * 4 / 3), clt = l.liquido * 11 + f.liquido + l.liquido + v.clt * D.fgts * (13 + 1 / 3) + (v.ben || 0) * 12;
      const m = Math.min(12, inteiro(v.m) || 12), rb = v.pj * m, conta = ax => { const s = simples(ax, rb); if (!s) return null; const pl = ax === 'III' && v.ax === 'R' ? Math.max(D.sm, v.pj * 0.28) : D.sm, i = Math.min(pl, D.teto) * 0.11, das = rb * s.efetiva / 100, soc = (i + irrf(pl, i).imposto) * 12; return { ax, das, soc, liq: rb - das - soc - (v.cont || 0) * 12 }; };
      const c = (v.ax === 'R' ? ['III', 'V'] : [v.ax]).map(conta).filter(Boolean).sort((a, b) => b.liq - a.liq)[0]; if (!c) return erro('A receita passa do limite do Simples.');
      return saida(c.liq >= clt ? 'PJ rende a mais por ano' : 'CLT rende a mais por ano', Math.abs(c.liq - clt), [['CLT: total do ano, com FGTS e benefícios', clt], ['PJ: total do ano', c.liq], [`PJ: Simples (Anexo ${c.ax})`, -c.das], ['PJ: INSS e IR do pró-labore', -c.soc], ['CLT por mês, em média', clt / 12], ['PJ por mês, em média', c.liq / 12]], [`No ano, a proposta <strong>${c.liq >= clt ? 'PJ' : 'CLT'}</strong> deixa ${$f(Math.abs(c.liq - clt))} a mais.`, c.liq >= clt && c.liq < clt * 1.15 ? 'A diferença é pequena para o que você perde em proteção: multa do FGTS, aviso e seguro-desemprego.' : '']);
    },
    claves: [/clt ou pj|pj ou clt|\bpj\b/], desdeTexto: h => ({ clt: h.montos[0], pj: h.montos[1] })
  });

  N({
    id: 'pro-labore', prioridad: 8, titulo: 'Calculadora de pró-labore', corto: 'O que o sócio recebe e o que a empresa paga.',
    desc: 'Calcule o INSS e o Imposto de Renda sobre o pró-labore, o líquido do sócio e o custo da empresa.',
    fuentes: [G.folha, F.inss, F.ir], ayuda: `O sócio paga 11 % de INSS até o teto de ${$f(D.teto)} e IR pela tabela. A empresa paga mais 20 % no lucro presumido, no real e no Anexo IV; nos outros anexos do Simples, não. Não há 13º, férias nem FGTS obrigatórios.`,
    campos: [din('pl', 'Pró-labore', 5000), op('reg', 'Regime da empresa', 'sn', [['sn', 'Simples Nacional'], ['lp', 'Presumido, real ou Anexo IV']]), num('dep', 'Dependentes', 0)],
    calcular(v) { if (!(v.pl > 0)) return erro('Informe o pró-labore.'); const i = Math.min(v.pl, D.teto) * 0.11, r = irrf(v.pl, i + inteiro(v.dep) * D.ir.dependente).imposto, p = v.reg === 'lp' ? v.pl * 0.2 : 0; return saida('Líquido do sócio', v.pl - i - r, [['INSS do sócio', -i], ['Imposto de Renda', 0 - r], ['INSS da empresa', p], ['Custo total da empresa', v.pl + p]], [`O sócio recebe <strong>${$f(v.pl - i - r)}</strong> e a empresa gasta ${$f(v.pl + p)}.`, v.pl < D.sm ? 'O pró-labore não deve ser menor que o salário mínimo.' : 'O resto do lucro pode ser distribuído sem INSS e, até R$ 50 mil por mês, sem retenção de IR.']); },
    claves: [/pro ?-? ?labore/], desdeTexto: h => ({ pl: h.montos[0] })
  });

  N({
    id: 'recibo-autonomo-rpa', cat: 'trabajo', prioridad: 8, titulo: 'Calculadora de RPA (recibo de autônomo)', corto: 'INSS, IR e ISS descontados do seu serviço.',
    desc: 'Calcule o líquido de um RPA e quanto a empresa gasta ao pagar um autônomo.',
    fuentes: [G.folha, F.irrf, G.iss], ayuda: `Desconta 11 % de INSS até o teto de ${$f(D.teto)}, IR pela tabela mensal e ISS conforme a cidade (de 2 % a 5 %, ou zero se você paga ISS fixo). A empresa contratante paga mais 20 %, exceto no Simples dos Anexos I, II, III e V.`,
    campos: [din('v', 'Valor do serviço', 4000), pct('iss', 'ISS da cidade', 5), num('dep', 'Dependentes', 0), simNao('pat', 'A empresa paga os 20 %?', 'sim')],
    calcular(v) { if (!(v.v > 0)) return erro('Informe o valor do serviço.'); const i = Math.min(v.v, D.teto) * 0.11, r = irrf(v.v, i + inteiro(v.dep) * D.ir.dependente).imposto, s = v.v * (v.iss || 0) / 100, l = v.v - i - r - s, p = v.pat === 'sim' ? v.v * 0.2 : 0; return saida('Você recebe', l, [['INSS', -i], ['Imposto de Renda', 0 - r], ['ISS', -s], ['Custo da empresa', v.v + p]], `De ${$f(v.v)} você recebe <strong>${$f(l)}</strong>. Para receber ${$f(v.v)} limpos, cobre cerca de ${$f(v.v * v.v / l)}.`); },
    claves: [/\brpa\b|recibo .*autonomo/], desdeTexto: h => ({ v: h.montos[0] })
  });

  N({
    id: 'preco-de-venda', prioridad: 9, titulo: 'Preço de venda e markup', corto: 'Quanto cobrar para sobrar o lucro que você quer.',
    desc: 'Calcule o preço de venda a partir do custo, dos impostos, das taxas e da margem de lucro.',
    fuentes: [], ayuda: 'Preço = custo ÷ (1 − impostos − taxas − despesas − lucro). Os percentuais são sobre o preço final, por isso somar a margem direto ao custo dá um lucro menor do que parece.',
    campos: [din('c', 'Custo do produto, com frete', 50), pct('imp', 'Impostos', 6), pct('tx', 'Cartão, marketplace e comissões', 12), pct('fix', 'Despesas fixas (aluguel, luz, salários)', 15), pct('luc', 'Lucro desejado', 20)],
    calcular(v) { const s = ['imp', 'tx', 'fix', 'luc'].reduce((a, k) => a + (v[k] || 0), 0); if (!(v.c > 0)) return erro('Informe o custo.'); if (s >= 100) return erro('Os percentuais somam 100 % ou mais: não há preço que feche essa conta.'); const p = v.c / (1 - s / 100), x = k => p * (v[k] || 0) / 100; return saida('Preço de venda', p, [['Impostos', x('imp')], ['Taxas', x('tx')], ['Despesas fixas', x('fix')], ['Lucro por unidade', x('luc')], ['Markup sobre o custo', p / v.c, 'num', 'vezes']], `Venda por <strong>${$f(p)}</strong> para ganhar ${$f(x('luc'))} por unidade. Abaixo de ${$f(v.c / (1 - (s - (v.luc || 0)) / 100))} você tem prejuízo.`, { barra: [['Custo', v.c, COR.a], ['Impostos e taxas', x('imp') + x('tx'), COR.b], ['Despesas', x('fix'), COR.c], ['Lucro', x('luc'), COR.d]] }); },
    claves: [/preco de venda|markup|margem de lucro|quanto cobrar/], desdeTexto: h => ({ c: h.montos[0], luc: h.pct || undefined })
  });

  N({
    id: 'taxa-maquininha', prioridad: 9, titulo: 'Taxa da maquininha: quanto recebo', corto: 'O líquido da venda e o preço para repassar a taxa.',
    desc: 'Calcule quanto cai na conta em vendas no débito, no crédito ou parceladas e quanto cobrar para não perder.',
    fuentes: [{ t: 'Lei 13.455/2017 (preço diferente por meio de pagamento)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2017/lei/l13455.htm' }], ayuda: 'Cada empresa cobra uma taxa por venda e, se você quer receber na hora, outra por parcela antecipada. Copie as suas do contrato ou do aplicativo: os valores iniciais são só um exemplo. A lei permite cobrar preços diferentes conforme o meio de pagamento, desde que esteja à vista do cliente.',
    campos: [din('v', 'Valor da venda', 300), pct('t', 'Taxa por venda', 3.5), num('k', 'Parcelas', 3), pct('a', 'Taxa de antecipação ao mês', 1.8, '0 se você recebe cada parcela no mês dela.')],
    calcular(v) { const k = Math.max(1, inteiro(v.k)); if (!(v.v > 0)) return erro('Informe o valor da venda.'); const b = 1 - (v.t || 0) / 100, ant = (v.a || 0) / 100 * (k + 1) / 2, f = b * (1 - ant), l = v.v * f; if (f <= 0) return erro('As taxas passam do valor da venda.'); return saida('Você recebe', l, [['Taxa da venda', -(v.v * (1 - b))], ['Antecipação', -(v.v * b * ant)], ['Custo total', (1 - f) * 100, 'pct'], ['Cobre isto para receber o valor cheio', v.v / f]], `De ${$f(v.v)} caem <strong>${$f(l)}</strong>. Para receber ${$f(v.v)} limpos, a venda tem que ser de ${$f(v.v / f)}, em ${k} de ${$f(v.v / f / k)}.`); },
    claves: [/maquininha|taxa .*cartao|vender .*cartao/], desdeTexto: h => ({ v: h.montos[0], k: h.meses || undefined })
  });

  N({
    id: 'valor-hora-pj', cat: 'trabajo', prioridad: 9, titulo: 'Quanto cobrar por hora como autônomo ou PJ', corto: 'A hora que paga férias, impostos e dias sem cliente.',
    desc: 'Calcule o valor da sua hora de trabalho a partir de quanto quer ganhar, das despesas, dos impostos e das férias.',
    fuentes: [], ayuda: 'Divide o que você precisa faturar no ano pelas horas que realmente dá para cobrar. Em geral, entre 60 % e 75 % do tempo é faturável: o resto vai para orçamentos, reuniões e administração.',
    campos: [din('liq', 'Quanto quer ganhar por mês', 6000), din('desp', 'Despesas do trabalho por mês', 800), pct('imp', 'Impostos sobre o faturamento', 8), num('h', 'Horas de trabalho por semana', 40, 'horas'), num('fer', 'Semanas de férias e feriados por ano', 6, 'semanas'), pct('fat', 'Tempo que dá para cobrar', 70)],
    calcular(v) { const h = (v.h || 0) * (52 - (v.fer || 0)) * (v.fat || 0) / 100; if (!(v.liq > 0) || h <= 0 || v.imp >= 100) return erro('Confira os valores.'); const a = (v.liq + (v.desp || 0)) * 12 / (1 - (v.imp || 0) / 100), x = a / h; return saida('Cobre por hora', x, [['Diária de 8 horas', x * 8], ['Faturamento por mês', a / 12], ['Horas cobradas por ano', h, 'entero']], `Para ganhar ${$f(v.liq)} por mês, cobre pelo menos <strong>${$f(x)}</strong> por hora. Dividir o salário por 160 horas daria ${$f(v.liq / 160)}, e faltaria dinheiro.`); },
    claves: [/(cobrar|valor|preco) .*hora|hora .*(freela|pj|autonomo)/], desdeTexto: h => ({ liq: h.montos[0] })
  });

  N({
    id: 'antecipacao-recebiveis', prioridad: 8, titulo: 'Antecipação de recebíveis', corto: 'O custo real de adiantar boletos, duplicatas e cartão.',
    desc: 'Calcule quanto você recebe ao antecipar vendas a prazo e qual é a taxa de juros verdadeira.',
    fuentes: [], ayuda: 'O desconto comercial cobra a taxa sobre o valor futuro, por isso a taxa real é maior que a anunciada. Compare a taxa real com a de um empréstimo de capital de giro.',
    campos: [din('v', 'Valor a receber', 10000), pct('t', 'Taxa de desconto ao mês', 2.5), num('d', 'Dias que faltam para receber', 60, 'dias'), din('tar', 'Tarifas', 0)],
    calcular(v) { const d = inteiro(v.d); if (!(v.v > 0) || !d) return erro('Informe o valor e os dias.'); const x = v.v * (v.t || 0) / 100 * d / 30 + (v.tar || 0), l = v.v - x; if (l <= 0) return erro('Os custos passam do valor a receber.'); const i = (Math.pow(v.v / l, 30 / d) - 1) * 100; return saida('Você recebe hoje', l, [['Desconto e tarifas', x], ['Taxa real ao mês', i, 'pct'], ['Taxa real ao ano', U.aoAno(i / 100), 'pct']], `Adiantar custa <strong>${$f(x)}</strong>. A taxa anunciada é de ${n(v.t || 0)} %, mas a real é de ${n(i)} % ao mês.`); },
    claves: [/antecipa|duplicata|recebive/], desdeTexto: h => ({ v: h.montos[0], d: h.dias || undefined })
  });

  N({
    id: 'cbs-ibs', cat: 'impuestos', prioridad: 8, titulo: 'CBS e IBS em 2027: simulador da reforma', corto: 'Quanto o novo imposto soma ao preço e o crédito.',
    desc: 'Simule a CBS e o IBS que começam a ser cobrados em março de 2027, com as reduções por setor e os créditos.',
    fuentes: [G.cbs, G.reforma], ayuda: 'CBS de 10,4 % mais IBS de 0,1 %, cobrados por fora do preço a partir de 1º de março de 2027, conforme o acordo no STF ainda sujeito à confirmação do plenário. A CBS substitui o PIS e a Cofins; o ICMS e o ISS continuam até 2032. Redução de 30 % para profissões regulamentadas e de 60 % para saúde, educação e outros da lista.',
    campos: [din('p', 'Preço de venda sem o imposto', 1000), op('red', 'Redução do setor', '0', [['0', 'Sem redução'], ['30', '30 %: profissionais liberais'], ['60', '60 %: saúde, educação, alimentos da lista'], ['100', 'Cesta básica: alíquota zero']]), din('cmp', 'Compras com crédito', 400), pct('ant', 'PIS e Cofins que pagava', 3.65)],
    calcular(v) { if (!(v.p > 0)) return erro('Informe o preço.'); const a = 0.105 * (1 - +v.red / 100), t = v.p * a, c = (v.cmp || 0) * 0.105, l = t - c; return saida('Imposto a recolher', l, [['Imposto na nota', t], ['Crédito das compras', -c], ['Preço para o cliente', v.p + t], ['Alíquota do setor', a * 100, 'pct'], ['PIS e Cofins no sistema antigo', v.p * (v.ant || 0) / 100]], [l >= 0 ? `Você recolhe <strong>${$f(l)}</strong>.` : `Você fica com <strong>crédito de ${$f(-l)}</strong>.`, `O cliente vê ${$f(t)} de imposto separado na nota. Se ele for uma empresa do regime regular, usa esse valor como crédito.`]); },
    claves: [/\bcbs\b|\bibs\b|reforma tributaria|\biva\b/], desdeTexto: h => ({ p: h.montos[0] })
  });

  N({
    id: 'iss', cat: 'impuestos', prioridad: 8, titulo: 'Calculadora de ISS', corto: 'O imposto da nota de serviço e o valor para repassar.',
    desc: 'Calcule o ISS da nota fiscal de serviço e quanto cobrar para que o valor líquido seja o combinado.',
    fuentes: [G.iss], ayuda: 'Cada cidade define a alíquota, entre 2 % e 5 %, conforme o serviço. O imposto é calculado sobre o preço cheio da nota. Se há retenção, quem paga ao município é o cliente e você recebe já descontado.',
    campos: [din('v', 'Valor do serviço', 2000), pct('a', 'Alíquota da cidade', 5), op('modo', 'O valor informado é', 'nota', [['nota', 'O total da nota'], ['liq', 'O que quero receber']])],
    calcular(v) { if (!(v.v > 0)) return erro('Informe o valor.'); if (!(v.a >= 0 && v.a <= 5)) return erro('A alíquota do ISS vai até 5 %.'); const nota = v.modo === 'liq' ? v.v / (1 - v.a / 100) : v.v, i = nota * v.a / 100; return saida('ISS', i, [['Total da nota', nota], ['Você recebe depois do ISS', nota - i]], `Emita a nota de <strong>${$f(nota)}</strong>: o ISS é de ${$f(i)} e sobram ${$f(nota - i)}, antes dos outros impostos.`); },
    claves: [/\biss\b|nota (fiscal )?de servico/], desdeTexto: h => ({ v: h.montos[0], a: h.pct || undefined })
  });
})();
