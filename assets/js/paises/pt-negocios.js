/* Portugal: recibos verdes, empresas y ventas. Cifras compartidas en pt.js. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pt.util;
  const { $f, n, D, F, entero, pos, lerData, dias, data, irs, liquido, saida, erro, R, din, num, pct, op, dt, simNao, quando, COR } = U;
  const N = d => R(Object.assign({ cat: 'negocios' }, d));
  const m0 = h => h.montos[0];
  const F2 = {
    ti: { t: 'Segurança Social: trabalhadores independentes', url: 'https://www.seg-social.pt/trabalhadores-independentes' },
    iva53: { t: 'Regime de isenção do IVA (artigo 53.º)', url: 'https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/civa_rep/Pages/iva53.aspx' },
    irc: { t: 'Código do IRC', url: 'https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/CIRC_2R/Pages/codigo-do-irc-indice.aspx' },
    pwcIRC: { t: 'Guia Fiscal PwC: IRC', url: 'https://www.pwc.pt/pt/pwcinforfisco/guia-fiscal/2026/irc.html' },
    mora: { t: 'Aviso 16623/2026/2: juros comerciais do 2.º semestre de 2026', url: 'https://apcmc.pt/legislacao/juros-de-mora-comerciais-2-o-semestre-2026/' },
    km: { t: 'Ajudas de custo e quilómetros: valores em vigor', url: 'https://crncontabilidade.pt/blog/tabela-de-ajudas-de-cust-valores-em-portugal-estrangeiro-e-limites-isentos-de-irs/' }
  };
  /* Actividad: [coeficiente del IRS, base de la SS, retención] */
  const ATIV = { serv: [0.75, 0.7, 23], outros: [0.35, 0.7, 11.5], venda: [0.15, 0.2, 0] };
  const AT = op('at', 'Atividade', 'serv', [['serv', 'Profissão liberal ou da lista (programador, designer, médico…)'], ['outros', 'Outros serviços'], ['venda', 'Venda de produtos, restauração ou alojamento']]);
  const ssInd = (mes, at, taxa = 21.4) => Math.max(20, Math.min(mes * ATIV[at][1], 12 * D.ias) * taxa / 100);

  N({
    id: 'recibos-verdes', prioridad: -3, titulo: 'Recibos verdes: quanto fica limpo', corto: 'O que sobra depois da Segurança Social e do IRS.',
    desc: 'Calcule quanto ganha limpo a recibos verdes em Portugal: Segurança Social de 21,4 %, IRS do regime simplificado e comparação com a retenção.',
    fuentes: [F2.ti, F.cirs, F.taxas], ayuda: `Regime simplificado: o IRS incide sobre 75 % das profissões liberais, 35 % dos outros serviços ou 15 % das vendas. No primeiro ano essa parte desce para metade, e no segundo desce um quarto. A Segurança Social cobra 21,4 % sobre 70 % dos serviços ou 20 % das vendas. Parte do coeficiente de 0,75 exige justificar 15 % de despesas.`,
    campos: [din('mes', 'Faturação média por mês, sem IVA', 1800), num('m', 'Meses com trabalho', 12, 'meses'), AT, op('ano', 'Ano de atividade', '3', [['1', 'Primeiro ano'], ['2', 'Segundo ano'], ['3', 'Terceiro ou mais']]), din('desp', 'Despesas reais por mês', 100), num('dep', 'Dependentes', 0)],
    calcular(v) {
      if (!(v.mes > 0 && v.m > 0)) return erro('Indique a faturação e os meses.'); const F1 = v.mes * Math.min(12, v.m), a = ATIV[v.at], k = v.ano === '1' ? 0.5 : v.ano === '2' ? 0.75 : 1, coef = v.at === 'venda' ? 1 : k, ss = (v.ano === '1' ? 0 : ssInd(v.mes, v.at)) * Math.min(12, v.m), base = F1 * a[0] * coef, x = irs({ B: base, brutoB: F1, dep: v.dep, semAb: v.at !== 'serv' }), limpo = F1 - ss - x.imposto - pos(v.desp) * 12;
      return saida('Fica limpo por mês (média do ano)', limpo / 12, [['Faturação do ano', F1], ['Segurança Social', -ss], ['IRS do ano', -x.imposto], pos(v.desp) > 0 && ['Despesas', -pos(v.desp) * 12], ['Fica no ano', limpo], ['De cada 100 € faturados ficam', limpo / F1 * 100], a[2] > 0 && [`Retenção nos recibos (${a[2]} %)`, F1 > 15000 ? F1 * a[2] / 100 : 0]],
        [v.ano === '1' && 'Os primeiros 12 meses estão isentos de Segurança Social para quem abre atividade pela primeira vez.', F1 > 15000 ? 'Passa 15 000 € por ano: tem de cobrar IVA no ano seguinte, ou de imediato acima de 18 750 €.' : 'Até 15 000 € por ano pode ficar isento de IVA e pedir dispensa de retenção.', 'Não tem subsídio de férias, de Natal nem de refeição: conte com isso ao comparar com um salário.'],
        { barra: [['Fica', Math.max(0, limpo), COR.a], ['Segurança Social', ss, COR.c], ['IRS', x.imposto, COR.b]] });
    },
    claves: [/recibos? verdes?|independente|freelanc|fatura.?recibo/], desdeTexto: h => ({ mes: m0(h), m: h.meses || undefined })
  });

  N({
    id: 'seguranca-social-independentes', prioridad: 1, titulo: 'Segurança Social dos independentes', corto: 'A contribuição de cada trimestre.',
    desc: 'Calcule a contribuição mensal para a Segurança Social a recibos verdes com os rendimentos do trimestre e a opção de subir ou descer 25 %.',
    fuentes: [F2.ti, F.pwcSS], ayuda: `Rendimento relevante = 70 % dos serviços ou 20 % das vendas, a dividir por três. Taxa: 21,4 %, ou 25,2 % para empresários em nome individual. Mínimo de 20 € e base máxima de 12 IAS por mês. Usa o IAS de 2026.`,
    campos: [din('t1', 'Faturação do 1.º mês do trimestre', 1500), din('t2', 'Do 2.º mês', 1800), din('t3', 'Do 3.º mês', 1200), AT, op('taxa', 'Taxa', '21.4', [['21.4', 'Independente (21,4 %)'], ['25.2', 'Empresário em nome individual (25,2 %)']]), op('aj', 'Ajuste que escolhe', '0', [['-25', 'Menos 25 %'], ['0', 'Nenhum'], ['25', 'Mais 25 %']]), simNao('acum', 'Também trabalha por conta de outrem?', 'nao', 'Com salário de pelo menos 1 IAS.')],
    calcular(v) {
      const t = pos(v.t1) + pos(v.t2) + pos(v.t3), rel = t * ATIV[v.at][1] / 3; if (v.acum === 'sim') { const ex = pos(rel - 4 * D.ias); return saida('Contribuição por mês', ex * +v.taxa / 100, [['Rendimento relevante mensal', rel], ['Parte isenta (4 IAS)', 4 * D.ias]], ex ? 'Só paga sobre a parte que passa 4 IAS.' : 'Está isento: o seu rendimento não chega a 4 IAS por mês e já desconta no emprego.'); }
      const b = Math.min(rel * (1 + +v.aj / 100), 12 * D.ias), x = Math.max(20, b * +v.taxa / 100); return saida('Contribuição por mês', x, [['Faturação do trimestre', t], ['Rendimento relevante mensal', rel], ['Base com o ajuste', b], ['Total dos próximos três meses', x * 3], ['Parte da faturação', t ? x * 3 / t * 100 : 0, 'pct']], ['Paga este valor nos três meses seguintes, entre os dias 10 e 20.', x === 20 && 'Aplica-se a contribuição mínima de 20 €.', 'Declarar menos 25 % baixa a contribuição e também o subsídio de doença, o parental e a pensão.']);
    },
    claves: [/seguranca social.*(independ|recibo)|contribuicao trimestral|declaracao trimestral/], desdeTexto: h => ({ t1: m0(h), t2: m0(h), t3: m0(h) })
  });

  N({
    id: 'recibo-verde', prioridad: 0, titulo: 'Fazer um recibo verde: IVA e retenção', corto: 'O que cobra ao cliente e o que recebe.',
    desc: 'Calcule o valor de um recibo verde: IVA, retenção de IRS de 23 % ou 11,5 % e o que entra na conta. Também do líquido para o bruto.',
    fuentes: [F.cirs, F2.iva53], ayuda: 'O cliente com contabilidade organizada retém 23 % (profissões da lista) ou 11,5 % (outros serviços). Se fatura menos de 15 000 € por ano pode ficar dispensado de retenção e isento de IVA.',
    campos: [op('modo', 'O valor que indica é', 'base', [['base', 'O preço do serviço, sem IVA'], ['receber', 'O que quer receber depois da retenção, sem IVA']]), din('p', 'Valor', 500), op('ret', 'Retenção', '23', [['23', '23 %'], ['11.5', '11,5 %'], ['0', 'Dispensado ou cliente particular']]), op('iva', 'IVA', '0', [['0', 'Isento (artigo 53.º)'], ['23', '23 %'], ['22', 'Madeira, 22 %'], ['16', 'Açores, 16 %']])],
    calcular(v) { if (!(v.p > 0)) return erro('Indique o valor.'); const r = +v.ret / 100, b = v.modo === 'base' ? v.p : v.p / (1 - r), i = b * +v.iva / 100; return saida('Recebe do cliente', b + i - b * r, [['Preço do serviço', b], ['IVA', i], ['Total do recibo', b + i], ['Retenção que o cliente entrega ao Estado', -b * r], ['É seu, antes do IRS final e da Segurança Social', b - b * r]], [i > 0 && 'O IVA não é seu: entrega-o ao Estado, depois de tirar o IVA das suas compras.', r > 0 && 'A retenção é um adiantamento do IRS e acerta-se na declaração do ano.', !i && 'Escreva no recibo a menção «IVA – regime de isenção» do artigo 53.º.']); },
    claves: [/recibo.*(iva|retencao)|passar (um )?recibo|fatura/], desdeTexto: h => ({ p: m0(h) })
  });

  N({
    id: 'isencao-iva', prioridad: 3, titulo: 'Isenção de IVA: até quando posso ficar', corto: 'O limite de 15 000 euros por ano.',
    desc: 'Veja se mantém a isenção de IVA do artigo 53.º com a sua faturação, quanto falta para o limite e o que muda se o passar.',
    fuentes: [F2.iva53], ayuda: 'Limite de 15 000 € de volume de negócios por ano civil. Se passar 18 750 € (mais 25 %), a isenção acaba logo nesse momento. Se ficar entre os dois, acaba em janeiro seguinte. Quem começa a meio do ano usa o valor previsto proporcional.',
    campos: [din('fat', 'Faturado este ano até agora', 9500), num('m', 'Meses já passados', 8, 'meses'), num('mt', 'Meses de atividade no ano', 12, 'meses')],
    calcular(v) { if (!(v.m > 0)) return erro('Indique os meses.'); const p = pos(v.fat) / v.m * Math.max(v.m, v.mt || 12), sit = p > 18750 ? 'Perde a isenção este ano' : p > 15000 ? 'Perde a isenção em janeiro' : 'Mantém a isenção'; return saida('A este ritmo', sit, [['Faturação prevista no ano', p], ['Falta para 15 000 €', pos(15000 - pos(v.fat))], ['Média por mês até agora', pos(v.fat) / v.m], v.mt > v.m && ['Média máxima nos meses que faltam', pos(15000 - pos(v.fat)) / (v.mt - v.m)], ['IVA a cobrar se passar para 23 %, por mês', pos(v.fat) / v.m * 0.23]], ['Com clientes particulares, somar o IVA pode obrigá-lo a subir preços ou a ganhar menos.', 'Com empresas costuma dar igual, porque elas deduzem o IVA.', 'Tem 15 dias para entregar a declaração de alterações quando perde a isenção.'], { f: 'texto' }); },
    claves: [/isencao.*iva|artigo 53|limite.*iva/], desdeTexto: h => ({ fat: m0(h) })
  });

  N({
    id: 'iva-trimestral', prioridad: 2, titulo: 'IVA a entregar no trimestre', corto: 'O que cobrou menos o que pagou.',
    desc: 'Calcule o IVA trimestral ou mensal a entregar: IVA das vendas por taxa menos o IVA dedutível das compras, e o crédito anterior.',
    fuentes: [{ t: 'Código do IVA', url: 'https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/civa_rep/Pages/codigo-do-iva-indice.aspx' }], ayuda: 'Regime trimestral até 650 000 € de volume de negócios. Taxas do continente.',
    campos: [din('v23', 'Vendas a 23 %, sem IVA', 6000), din('v13', 'Vendas a 13 %', 0), din('v6', 'Vendas a 6 %', 0), din('ded', 'IVA das compras que pode deduzir', 420), din('cred', 'Crédito do período anterior', 0)],
    calcular(v) { const l = pos(v.v23) * 0.23 + pos(v.v13) * 0.13 + pos(v.v6) * 0.06, x = l - pos(v.ded) - pos(v.cred); return saida(x >= 0 ? 'IVA a entregar' : 'Crédito a seu favor', Math.abs(x), [['IVA cobrado', l], ['IVA dedutível', -pos(v.ded)], pos(v.cred) > 0 && ['Crédito anterior', -pos(v.cred)], ['Vendas sem IVA', pos(v.v23) + pos(v.v13) + pos(v.v6)]], ['A declaração entrega-se até ao dia 20 do segundo mês seguinte ao trimestre e paga-se até ao dia 25.', 'Não se deduz o IVA dos carros de passageiros e só parte do gasóleo.']); },
    claves: [/iva (do )?trimestr|entregar.*iva|declaracao.*iva/], desdeTexto: h => ({ v23: m0(h) })
  });

  N({
    id: 'recibos-ou-contrato', prioridad: 4, titulo: 'Recibos verdes ou contrato: comparar', corto: 'Que faturação equivale ao seu salário.',
    desc: 'Compare um salário com contrato com o que teria de faturar a recibos verdes para levar o mesmo dinheiro no fim do ano.',
    fuentes: [F2.ti, F.cirs, F.ret], ayuda: 'Junta 14 salários e o subsídio de refeição de 11 meses e procura a faturação de 12 meses que deixa o mesmo líquido, com atividade no terceiro ano ou mais. Sem outras deduções.',
    campos: [din('sal', 'Salário bruto com contrato', 1500), din('ref', 'Subsídio de refeição por mês', 170), AT, din('desp', 'Despesas por mês a recibos', 80)],
    calcular(v) {
      if (!(v.sal > 0)) return erro('Indique o salário.'); const A = v.sal * 14, liqC = A * (1 - D.ss) - irs({ A }).imposto + pos(v.ref) * 11, liq = f => f * 12 - ssInd(f, v.at) * 12 - irs({ B: f * 12 * ATIV[v.at][0], brutoB: f * 12, semAb: v.at !== 'serv' }).imposto - pos(v.desp) * 12; let a = 0, b = v.sal * 6 + 1000; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (liq(m) < liqC) a = m; else b = m; }
      return saida('Faturação mensal equivalente', b, [['Líquido anual com contrato', liqC], ['Faturação no ano', b * 12], ['Custo do contrato para a empresa', A * (1 + D.tsu) + pos(v.ref) * 11], ['Por dia de trabalho (220 dias)', b * 12 / 220]], ['Abaixo desta faturação ganha menos do que com contrato.', 'O contrato tem ainda férias pagas, compensação por despedimento e uma proteção maior no desemprego.', 'Se tem horário, chefe e só um cliente, pode ser um falso recibo verde: a ACT pode obrigar a empresa a fazer contrato.']);
    },
    claves: [/recibos?.*contrato|contrato.*recibos?/], desdeTexto: h => ({ sal: m0(h) })
  });

  N({
    id: 'preco-hora', prioridad: 3, titulo: 'Quanto cobrar por hora', corto: 'O preço que cobre impostos, férias e horas vazias.',
    desc: 'Calcule o preço por hora ou por dia para um trabalhador independente a partir do que quer ganhar limpo, com Segurança Social, IRS e despesas.',
    fuentes: [F2.ti, F.cirs], ayuda: 'Procura a faturação que deixa o líquido que quer e divide-a pelas horas que consegue mesmo cobrar. Regime simplificado, terceiro ano ou mais.',
    campos: [din('liq', 'Quanto quer limpo por mês', 1400), din('desp', 'Despesas por mês', 200), AT, num('sem', 'Semanas de trabalho por ano', 45), num('h', 'Horas por semana que consegue cobrar', 25, 'h')],
    calcular(v) { if (!(v.liq > 0 && v.sem > 0 && v.h > 0)) return erro('Preencha os dados.'); const alvo = (v.liq + pos(v.desp)) * 12, liq = f => f - ssInd(f / 12, v.at) * 12 - irs({ B: f * ATIV[v.at][0], brutoB: f, semAb: v.at !== 'serv' }).imposto; let a = 0, b = alvo * 4; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (liq(m) < alvo) a = m; else b = m; } const H = v.sem * v.h; return saida('Preço por hora, sem IVA', b / H, [['Preço por dia (8 horas)', b / H * 8], ['Faturação necessária por ano', b], ['Faturação por mês', b / 12], ['Horas que cobra por ano', H, 'num', 'h']], [`Das horas que trabalha só conta as que cobra: ${n(H)} por ano.`, b > 15000 && 'Com esta faturação tem de somar IVA aos seus preços.']); },
    claves: [/quanto cobrar|preco.*hora.*(cobr|freel|independ)/], desdeTexto: h => ({ liq: m0(h) })
  });

  N({
    id: 'custo-trabalhador', prioridad: 1, titulo: 'Quanto custa um trabalhador à empresa', corto: 'Salário, TSU, subsídios e seguro.',
    desc: 'Calcule o custo anual e mensal de um trabalhador em Portugal: 14 salários, TSU de 23,75 %, subsídio de refeição e seguro de acidentes.',
    fuentes: [F.pwcSS, F.ct], ayuda: 'A empresa paga 14 meses e 23,75 % de Segurança Social sobre todos. O seguro de acidentes de trabalho é obrigatório: o preço depende da profissão.',
    campos: [din('b', 'Salário bruto mensal', 1200), din('ref', 'Subsídio de refeição por dia', 8), num('d', 'Dias de refeição por ano', 230, 'dias'), pct('seg', 'Seguro de acidentes', 1.5), din('out', 'Outros custos por ano', 300, 'Medicina do trabalho, formação, equipamento.')],
    calcular(v) { if (!(v.b > 0)) return erro('Indique o salário.'); const s = v.b * 14, t = s * D.tsu, r = pos(v.ref) * pos(v.d), g = s * pos(v.seg) / 100, x = s + t + r + g + pos(v.out); return saida('Custo por ano', x, [['Salários (14 meses)', s], ['Segurança Social da empresa', t], ['Subsídio de refeição', r], ['Seguro de acidentes', g], ['Custo médio por mês', x / 12], ['Custo por hora trabalhada (1760 h)', x / 1760], ['O trabalhador recebe líquido por mês', liquido({ bruto: v.b }).liquido + r / 12]], `Custa ${n(x / s, 2)} vezes o salário bruto anual.`, { barra: [['Salários', s, COR.a], ['Segurança Social', t, COR.b], ['Refeição e outros', x - s - t, COR.c]] }); },
    claves: [/custo.*(trabalhador|empregad|funcionari)|\btsu\b|contratar/], desdeTexto: h => ({ b: m0(h) })
  });

  function ircDe(l, y, pme, reg) { const k = reg === 'ilhas' ? 0.7 : 1, t = (y === 2027 ? 0.18 : 0.19) * k, b = pos(l); return pme ? Math.min(b, 50000) * 0.15 * k + pos(b - 50000) * t : b * t; }
  const derramaE = l => pos(Math.min(l, 7.5e6) - 1.5e6) * 0.03 + pos(Math.min(l, 35e6) - 7.5e6) * 0.05 + pos(l - 35e6) * 0.09;
  N({
    id: 'irc', prioridad: 2, titulo: 'IRC: quanto paga a empresa', corto: 'A taxa de 18 % em 2027, PME e derramas.',
    desc: 'Calcule o IRC de 2026 ou 2027 com a taxa reduzida das PME, a derrama municipal e a estadual, no continente e nas ilhas.',
    fuentes: [F2.irc, F2.pwcIRC, F.oe], ayuda: 'Taxa geral de 19 % em 2026 e 18 % em 2027. As PME pagam 15 % sobre os primeiros 50 000 €. Nas ilhas as taxas são 30 % mais baixas. A derrama municipal vai até 1,5 %. A estadual começa em 1,5 milhões; aqui usa-se a do continente.',
    campos: [din('l', 'Lucro tributável', 80000), op('y', 'Ano', '2027', [['2026', '2026'], ['2027', '2027']]), op('pme', 'É PME ou de pequena capitalização?', 'sim', [['sim', 'Sim'], ['nao', 'Não']]), pct('dm', 'Derrama municipal', 1.5), op('reg', 'Sede', 'cont', [['cont', 'Continente'], ['ilhas', 'Açores ou Madeira']]), din('ppc', 'Pagamentos por conta já feitos', 0)],
    calcular(v) { if (!(v.l > 0)) return erro('Indique o lucro tributável.'); const i = ircDe(v.l, +v.y, v.pme === 'sim', v.reg), m = v.l * pos(v.dm) / 100, e = derramaE(v.l), t = i + m + e; return saida('Imposto total', t, [['IRC', i], ['Derrama municipal', m], e > 0 && ['Derrama estadual', e], ['Taxa efetiva', t / v.l * 100, 'pct'], pos(v.ppc) > 0 && ['Falta pagar', t - v.ppc], ['Lucro depois do imposto', v.l - t], ['Se o distribuir, paga mais 28 % de dividendos', (v.l - t) * 0.28]], ['Falta somar a tributação autónoma de carros, representação e ajudas de custo.', 'Entrega-se no Modelo 22, até 31 de maio.']); },
    claves: [/\birc\b|derrama|imposto.*empresa/], desdeTexto: h => ({ l: m0(h) })
  });

  N({
    id: 'tributacao-autonoma', prioridad: 6, titulo: 'Tributação autónoma', corto: 'Carros, representação e ajudas de custo.',
    desc: 'Calcule a tributação autónoma sobre carros da empresa, despesas de representação e ajudas de custo, com a taxa conforme o preço do carro.',
    fuentes: [F2.irc, F2.pwcIRC], ayuda: 'Carros a gasolina ou gasóleo: 8 %, 25 % e 32 % conforme custem até 37 500 €, até 45 000 € ou mais. Híbridos plug-in: 2,5 %, 7,5 % e 15 %. Elétricos: 0 %, ou 10 % acima de 62 500 €. Representação: 10 %. Ajudas de custo e quilómetros não faturados: 5 %.',
    campos: [op('c', 'Carro', 'comb', [['comb', 'Gasolina, gasóleo ou híbrido simples'], ['phev', 'Híbrido plug-in'], ['ev', 'Elétrico'], ['nao', 'Sem carro']]), quando(din('p', 'Preço de compra do carro', 32000), v => v.c !== 'nao'), quando(din('e', 'Encargos do ano (rendas, combustível, seguro, amortização)', 9500), v => v.c !== 'nao'), din('r', 'Despesas de representação', 1500), din('a', 'Ajudas de custo e quilómetros', 2000), simNao('pr', 'A empresa teve prejuízo fiscal?')],
    calcular(v) { const ag = v.pr === 'sim' ? 10 : 0, i = pos(v.p) <= 37500 ? 0 : pos(v.p) <= 45000 ? 1 : 2, t = v.c === 'nao' ? 0 : v.c === 'ev' ? (v.p > 62500 ? 10 : 0) : (v.c === 'phev' ? [2.5, 7.5, 15] : [8, 25, 32])[i], tt = t ? t + ag : 0, a = v.c === 'nao' ? 0 : pos(v.e) * tt / 100, b = pos(v.r) * (10 + ag) / 100, c = pos(v.a) * (5 + ag) / 100; return saida('Tributação autónoma', a + b + c, [['Carro', a], ['Taxa do carro', tt, 'pct'], ['Representação', b], ['Ajudas de custo e quilómetros', c]], [ag > 0 && 'Com prejuízo fiscal as taxas sobem 10 pontos, salvo as exceções das empresas novas ou com lucro num dos anos anteriores.', 'Paga-se mesmo sem lucro.']); },
    claves: [/tributacao autonoma|carro.*empresa/], desdeTexto: h => ({ p: m0(h) })
  });

  N({
    id: 'pagamentos-por-conta', prioridad: 8, titulo: 'Pagamentos por conta do IRC', corto: 'Três prestações, em julho, setembro e dezembro.',
    desc: 'Calcule os três pagamentos por conta do IRC: 80 % da coleta do ano anterior, ou 95 % para empresas que faturam mais de 500 mil euros.',
    fuentes: [F2.irc], ayuda: 'Artigos 104.º a 107.º do Código do IRC. Base: coleta do ano anterior menos retenções. Se a coleta foi inferior a 200 €, não há pagamentos.',
    campos: [din('c', 'Coleta de IRC do ano anterior', 9000), din('r', 'Retenções na fonte do ano anterior', 0), din('vn', 'Volume de negócios', 320000)],
    calcular(v) { const b = pos(pos(v.c) - pos(v.r)), k = v.vn > 5e5 ? 0.95 : 0.8, t = v.c < 200 ? 0 : b * k; return saida('Cada pagamento', t / 3, [['Total dos três', t], ['Percentagem', k * 100, 'pct'], ['Primeiro', 'Julho', 'texto'], ['Segundo', 'Setembro', 'texto'], ['Terceiro', 'Até 15 de dezembro', 'texto']], 'Se vir que já pagou o suficiente, pode não fazer o terceiro. Se errar por mais de 20 %, paga juros.'); },
    claves: [/pagamentos? por conta/], desdeTexto: h => ({ c: m0(h) })
  });

  N({
    id: 'socio-gerente', prioridad: 6, titulo: 'Sócio-gerente: salário ou dividendos', corto: 'Como tirar dinheiro da empresa com menos imposto.',
    desc: 'Compare tirar o lucro da empresa como salário de gerente ou como dividendos, com IRC, Segurança Social e IRS.',
    fuentes: [F2.irc, F.pwcSS, F.pwcIRS], ayuda: 'O salário do gerente desconta 11 % e 23,75 % (com direito a desemprego: 11 % e 23,75 %) e paga IRS por escalões. O dividendo paga primeiro IRC de PME de 2027 e depois 28 %. Conta simples, sem derrama nem outras deduções.',
    campos: [din('d', 'Dinheiro disponível na empresa por ano', 45000), pct('s', 'Parte paga como salário', 50)],
    calcular(v) { if (!(v.d > 0)) return erro('Indique o valor.'); const f = p => { const c = v.d * p / 100, A = c / (1 + D.tsu), a = A * (1 - D.ss) - irs({ A, ano: 2027 }).imposto, l = v.d - c, div = l - ircDe(l, 2027, true); return { t: a + div * 0.72, a, div: div * 0.72 }; }, x = f(Math.min(100, pos(v.s))); let m = 0; for (let p = 0; p <= 100; p += 5) if (f(p).t > f(m).t) m = p; return saida('Recebe por ano, limpo', x.t, [['Do salário', x.a], ['Dos dividendos', x.div], ['Impostos e descontos', v.d - x.t], ['Tudo em salário', f(100).t], ['Tudo em dividendos', f(0).t], ['Parte de salário que mais rende', m, 'pct']], ['O salário dá pensão, baixa e outros apoios; o dividendo não.', 'Um gerente pode estar dispensado de descontar se já descontar noutro lado. Veja o seu caso com o contabilista.']); },
    claves: [/dividendo|gerente|socio/], desdeTexto: h => ({ d: m0(h) })
  });

  N({
    id: 'ajudas-de-custo', prioridad: 5, titulo: 'Ajudas de custo e quilómetros', corto: 'Quanto pode receber sem imposto por viagem.',
    desc: 'Calcule as ajudas de custo e os quilómetros em carro próprio que ficam isentos de IRS e de Segurança Social numa deslocação de trabalho.',
    fuentes: [F2.km], ayuda: 'Limites em vigor no fim de 2026: 65,89 € por dia em Portugal e 148,91 € no estrangeiro para trabalhadores, 72,65 € e 167,07 € para gerentes, e 0,40 € por quilómetro. O Governo anunciou uma subida de 5 % das ajudas para 2027, ainda sem diploma.',
    campos: [op('q', 'Quem viaja', 't', [['t', 'Trabalhador'], ['g', 'Gerente ou administrador']]), op('o', 'Destino', 'pt', [['pt', 'Portugal'], ['fora', 'Estrangeiro']]), num('d', 'Dias completos', 2, 'dias'), num('km', 'Quilómetros em carro próprio', 300, 'km'), din('pago', 'O que a empresa paga no total', 260)],
    calcular(v) { const l = { t: { pt: 65.89, fora: 148.91 }, g: { pt: 72.65, fora: 167.07 } }[v.q][v.o], a = l * pos(v.d), k = pos(v.km) * 0.4, x = a + k; return saida('Limite sem imposto', x, [['Ajudas de custo', a], ['Quilómetros', k], ['Parte com imposto', pos(pos(v.pago) - x)]], [pos(v.pago) > x ? 'O que passa do limite paga IRS e Segurança Social como salário.' : 'O que a empresa paga cabe no limite.', 'É preciso um mapa com datas, locais e motivo. Se a empresa pagar as refeições ou o hotel, a ajuda desce.']); },
    claves: [/ajudas de custo|quilometros|\bkms?\b.*(empresa|trabalho)/], desdeTexto: h => ({ d: h.dias || undefined })
  });

  N({
    id: 'margem-lucro', prioridad: 4, titulo: 'Margem de lucro e preço de venda', corto: 'O preço com IVA e quanto ganha em cada venda.',
    desc: 'Calcule o preço de venda a partir do custo e da margem que quer, com IVA, e perceba a diferença entre margem e aumento sobre o custo.',
    fuentes: [{ t: 'IAPMEI: preço e margem', url: 'https://www.iapmei.pt/' }], ayuda: 'Preço sem IVA = custo ÷ (1 − margem). A margem mede-se sobre o preço de venda, não sobre o custo.',
    campos: [din('c', 'Custo por unidade, sem IVA', 12), pct('m', 'Margem que quer', 35), op('iva', 'IVA', '23', [['23', '23 %'], ['13', '13 %'], ['6', '6 %'], ['0', 'Isento']]), pct('com', 'Comissão de venda (cartão, plataforma)', 1.5), num('u', 'Unidades por mês', 100)],
    calcular(v) { const k = 1 - v.m / 100 - pos(v.com) / 100; if (!(v.c > 0)) return erro('Indique o custo.'); if (k <= 0) return erro('A margem e a comissão juntas têm de ser inferiores a 100 %.'); const p = v.c / k; return saida('Preço de venda com IVA', p * (1 + +v.iva / 100), [['Preço sem IVA', p], ['Ganho por unidade', p * v.m / 100], ['Aumento sobre o custo', (p / v.c - 1) * 100, 'pct'], ['Comissão por unidade', p * pos(v.com) / 100], ['Ganho por mês', p * v.m / 100 * pos(v.u)]], `Somar ${n(v.m)} % ao custo não chega: dava uma margem de só ${n((1 - 1 / (1 + v.m / 100)) * 100, 1)} %.`); },
    claves: [/margem|preco de venda|lucro/], desdeTexto: h => ({ c: m0(h), m: h.pct || undefined })
  });

  N({
    id: 'ponto-equilibrio', prioridad: 5, titulo: 'Ponto de equilíbrio do negócio', corto: 'Quanto tem de vender para não perder.',
    desc: 'Calcule quantas unidades ou euros tem de vender por mês para cobrir os custos fixos e para chegar ao lucro que quer.',
    fuentes: [{ t: 'IAPMEI: gestão financeira', url: 'https://www.iapmei.pt/' }], ayuda: 'Unidades = custos fixos ÷ (preço − custo variável). Tudo sem IVA.',
    campos: [din('f', 'Custos fixos por mês', 2500), din('p', 'Preço por unidade', 15), din('c', 'Custo variável por unidade', 6), din('l', 'Lucro que quer por mês', 1500)],
    calcular(v) { const m = v.p - pos(v.c); if (!(m > 0)) return erro('O preço tem de ser maior do que o custo variável.'); const u = Math.ceil(pos(v.f) / m), w = Math.ceil((pos(v.f) + pos(v.l)) / m); return saida('Vendas para não perder', u, [['Em euros por mês', u * v.p], ['Por dia (26 dias)', Math.ceil(u / 26), 'num', 'un.'], ['Para ter o lucro que quer', w, 'num', 'un.'], ['Em euros', w * v.p], ['Deixa cada unidade', m]], `Cada venda deixa ${$f(m)} para pagar os custos fixos. A partir da unidade ${n(u)} começa a ganhar.`, { f: 'num', u: 'unidades' }); },
    claves: [/ponto de equilibrio|break.?even/], desdeTexto: h => ({ f: m0(h) })
  });

  N({
    id: 'juros-mora-comerciais', prioridad: 7, titulo: 'Juros por faturas em atraso', corto: 'Quanto pode cobrar a um cliente que paga tarde.',
    desc: 'Calcule os juros de mora comerciais de uma fatura em atraso, com a taxa em vigor, e a indemnização mínima de 40 euros.',
    fuentes: [F2.mora, { t: 'Decreto-Lei 62/2013: atrasos de pagamento', url: 'https://diariodarepublica.pt/dr/detalhe/decreto-lei/62-2013-261083' }], ayuda: 'Taxa do segundo semestre de 2026: 10,40 % ao ano entre empresas (Decreto-Lei 62/2013) e 9,40 % nas outras dívidas comerciais. A do primeiro semestre de 2027 sai em janeiro. Conta juros simples com uma só taxa: se o atraso apanhar vários semestres, cada um tem a sua.',
    campos: [din('f', 'Valor da fatura', 3000), dt('v', 'Data de vencimento', '2026-09-30'), dt('p', 'Data de pagamento', '2026-12-30'), pct('t', 'Taxa anual', 10.4)],
    calcular(v) { const a = lerData(v.v), b = lerData(v.p); if (!a || !b || b <= a) return erro('A data de pagamento tem de ser depois do vencimento.'); if (!(v.f > 0)) return erro('Indique o valor.'); const d = dias(a, b), j = v.f * v.t / 100 * d / 365; return saida('Pode cobrar a mais', j + 40, [['Juros', j], ['Indemnização mínima', 40], ['Dias de atraso', d, 'num', 'dias'], ['Total com a fatura', v.f + j + 40]], ['Não precisa de avisar o cliente: os juros começam no dia a seguir ao vencimento.', 'Sem prazo no contrato, contam-se 30 dias desde a fatura.', 'Para dívidas até 15 000 € ou entre empresas pode usar uma injunção.']); },
    claves: [/juros de mora|fatura.*atraso|cliente.*nao paga/], desdeTexto: h => ({ f: m0(h) })
  });

  N({
    id: 'alojamento-local', prioridad: 6, titulo: 'Alojamento local: quanto rende', corto: 'Receita, comissões, custos e imposto.',
    desc: 'Estime quanto rende uma casa em alojamento local em Portugal: ocupação, comissões, limpeza, IRS e Segurança Social, e compare com arrendar.',
    fuentes: [F.cirs, F2.ti], ayuda: 'Regime simplificado: conta 35 % da receita em moradias e apartamentos, ou 50 % nas zonas de contenção. A taxa turística do município não está incluída.',
    campos: [din('p', 'Preço por noite', 75), pct('oc', 'Ocupação', 60), pct('com', 'Comissão da plataforma', 15), din('lim', 'Limpeza e consumíveis por noite', 12), din('fix', 'Custos fixos por mês', 220), op('z', 'Zona', '35', [['35', 'Fora de zona de contenção'], ['50', 'Zona de contenção']]), pct('marg', 'A sua taxa marginal de IRS', 23.6), din('renda', 'Renda se arrendasse', 850)],
    calcular(v) { const no = 365 * pos(v.oc) / 100, r = no * pos(v.p); if (!r) return erro('Indique o preço e a ocupação.'); const c = r * pos(v.com) / 100 + no * pos(v.lim) + pos(v.fix) * 12, x = r * +v.z / 100 * pos(v.marg) / 100, g = r - c - x, al = pos(v.renda) * 12 * 0.75; return saida('Fica por ano', g, [['Receita do ano', r], ['Noites ocupadas', Math.round(no), 'num'], ['Custos', -c], ['IRS aproximado', -x], ['Fica por mês', g / 12], ['A arrendar ficava por ano (25 % de IRS)', al], ['Diferença', g - al]], [g > al ? 'Rende mais do que arrendar, mas dá mais trabalho e risco.' : 'Com estes números, arrendar rende o mesmo ou mais e dá menos trabalho.', r > 15000 && 'Passa 15 000 € por ano: tem de cobrar IVA de 6 %.', 'Quem só tem rendimentos de alojamento local em moradia ou apartamento está fora da Segurança Social dos independentes.']); },
    claves: [/alojamento local|airbnb|booking/], desdeTexto: h => ({ p: m0(h) })
  });
})();
