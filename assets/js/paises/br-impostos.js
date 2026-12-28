/* Brasil: impostos da pessoa física e sobre compras. Usa os valores de br.js. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.br.util;
  const { $f, n, D, F, inss, irrf, irAnual, inteiro, parse, saida, erro, R, din, num, pct, op, dt, simNao, COR } = U;
  const G = {
    iof: { t: 'Decreto 12.499/2025: tabela do IOF', url: 'https://www.barbieriadvogados.com/iof/' },
    blusinha: { t: 'Lei das compras internacionais (PLV 13/2026)', url: 'https://adoroimportar.com.br/blog/taxa-das-blusinhas-sancionada/' },
    remessa: { t: 'ICMS das remessas por estado (Convênio 81/2023)', url: 'https://www.martello.com.br/post/post15052026' },
    gcap: { t: 'Lei 13.259/2016 (ganho de capital)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2016/lei/l13259.htm' },
    bem: { t: 'Lei 11.196/2005, arts. 39 e 40', url: 'https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2005/lei/l11196.htm' },
    bolsa: { t: 'Lei 11.033/2004 (renda variável)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2004/lei/l11033.htm' },
    deduc: { t: 'Limites de dedução do IR', url: 'https://simulair.com.br/tabela-ir-2026' },
    itbi: { t: 'ITBI nas capitais', url: 'https://conexaoimoveis.com.br/tabelas/itbi-por-cidade' },
    itbi2: { t: 'ITBI nas 27 capitais', url: 'https://estimei.com.br/itbi/' },
    multa: { t: 'Lei 9.430/1996, art. 61 (multa de mora)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l9430.htm' }
  };
  const T = d => R(Object.assign({ cat: 'impuestos' }, d));
  /* Ganho de capital por faixas (Lei 13.259/2016) */
  const gcap = g => U.porFaixas(Math.max(0, g), [[5e6, 0.15], [1e7, 0.175], [3e7, 0.2], [Infinity, 0.225]]);

  T({
    id: 'imposto-de-renda-anual', prioridad: 9, titulo: 'Calculadora do Imposto de Renda 2027', corto: 'Completa ou simplificada? Quanto pagar ou receber.',
    desc: 'Simule a declaração de 2027 (renda de 2026) nos dois modelos e veja se você paga ou recebe restituição.',
    fuentes: [F.ir, G.deduc], ayuda: `Simplificada: desconto de 20 % até ${$f(D.irAnual.simplificado)}. Completa: INSS, ${$f(D.irAnual.dependente)} por dependente, até ${$f(D.irAnual.educacao)} de educação por pessoa, saúde sem limite e PGBL até 12 % da renda. Renda de até R$ 60.000 no ano fica com imposto zero e até R$ 88.200 há redução.`,
    campos: [din('renda', 'Renda tributável do ano', 90000, 'Salários, aluguéis e outros. Não inclua o 13º.'), din('inss', 'INSS pago no ano', 9500), num('dep', 'Dependentes', 1), din('edu', 'Gastos com educação que podem ser deduzidos', 3500), din('saude', 'Gastos com saúde', 4000), din('pgbl', 'Contribuição ao PGBL', 0), din('pago', 'Imposto já retido ou pago', 9000)],
    calcular(v) {
      if (!(v.renda > 0)) return erro('Informe a renda do ano.'); const A = D.irAnual, k = inteiro(v.dep), z = x => Math.max(0, x || 0);
      const s = irAnual(v.renda, v.renda - Math.min(v.renda * 0.2, A.simplificado)), ded = z(v.inss) + k * A.dependente + Math.min(z(v.edu), A.educacao * (k + 1)) + z(v.saude) + Math.min(z(v.pgbl), v.renda * 0.12), c = irAnual(v.renda, v.renda - ded), m = Math.min(s.imposto, c.imposto), dif = z(v.pago) - m;
      return saida(dif >= 0 ? 'Restituição estimada' : 'Imposto a pagar', Math.abs(dif), [['Imposto no modelo completo', c.imposto], ['Imposto no modelo simplificado', s.imposto], ['Suas deduções no completo', ded], ['Desconto do simplificado', Math.min(v.renda * 0.2, A.simplificado)], ['Alíquota efetiva', m / v.renda * 100, 'pct']], [Math.abs(c.imposto - s.imposto) < 0.01 ? 'Os dois modelos dão o mesmo imposto.' : `Para você compensa o modelo <strong>${c.imposto < s.imposto ? 'completo' : 'simplificado'}</strong>: a diferença é de ${$f(Math.abs(c.imposto - s.imposto))}.`, dif >= 0 ? `Você pagou ${$f(z(v.pago))} e devia ${$f(m)}.` : `Faltam ${$f(-dif)}, que podem ser parcelados em até 8 vezes.`]);
    },
    claves: [/imposto de renda|\birpf\b|declaracao|restituicao/], desdeTexto: h => ({ renda: h.montos[0] ? (h.mensual ? h.montos[0] * 12 : h.montos[0]) : undefined, dep: h.hijos || undefined })
  });

  T({
    id: 'carne-leao', prioridad: 10, titulo: 'Calculadora de carnê-leão', corto: 'O imposto mensal de quem recebe de pessoas físicas ou do exterior.',
    desc: 'Autônomos, profissionais liberais e quem recebe do exterior pagam o Imposto de Renda todo mês. Calcule o DARF.',
    fuentes: [F.irrf, F.ir], ayuda: `Usa a tabela mensal, com o maior entre as deduções (INSS, dependentes e livro-caixa) e o desconto simplificado de ${$f(D.ir.simplificado)}. O DARF 0190 vence no último dia útil do mês seguinte.`,
    campos: [din('rec', 'Recebido no mês', 9000), din('inss', 'INSS pago no mês', 800), din('livro', 'Despesas do livro-caixa', 1000, 'Aluguel do consultório, material, energia, secretária…'), num('dep', 'Dependentes', 0)],
    calcular(v) { if (!(v.rec > 0)) return erro('Informe quanto recebeu.'); const d = (v.inss || 0) + (v.livro || 0) + inteiro(v.dep) * D.ir.dependente, r = irrf(v.rec, d); return saida('Carnê-leão do mês', r.imposto, [['Deduções usadas', Math.max(d, D.ir.simplificado)], ['Base de cálculo', r.base], r.reducao && ['Redução da Lei 15.270', -r.reducao], ['Alíquota efetiva', r.imposto / v.rec * 100, 'pct']], r.imposto ? `Pague <strong>${$f(r.imposto)}</strong> até o último dia útil do mês seguinte, pelo Carnê-Leão Web.` : 'Nesse mês <strong>não há imposto</strong>, mas registre o valor no Carnê-Leão Web.'); },
    claves: [/carne ?-? ?leao/], desdeTexto: h => ({ rec: h.montos[0] })
  });

  T({
    id: 'ir-aluguel', prioridad: 10, titulo: 'Imposto de Renda sobre aluguel', corto: 'Quanto o proprietário paga por mês do que recebe.',
    desc: 'Calcule o Imposto de Renda sobre o aluguel recebido, com os gastos que podem ser descontados.',
    fuentes: [F.irrf, F.ir], ayuda: 'Do aluguel se descontam IPTU, condomínio e taxa da imobiliária, se o proprietário é quem paga. Se o inquilino é pessoa física, paga-se por carnê-leão; se é empresa, ela retém. Se você tem outras rendas, o valor é somado na declaração anual e a alíquota final pode ser maior.',
    campos: [din('al', 'Aluguel recebido no mês', 6000), din('desp', 'IPTU, condomínio e administração pagos por você', 700), pct('mar', 'Sua alíquota na declaração anual', 27.5, 'A da sua última faixa, se você também tem salário.')],
    calcular(v) { if (!(v.al > 0)) return erro('Informe o aluguel.'); const t = Math.max(0, v.al - (v.desp || 0)), r = irrf(t, 0), a = t * (v.mar || 0) / 100; return saida('Imposto por mês', r.imposto, [['Aluguel tributável', t], ['Líquido no mês', v.al - (v.desp || 0) - r.imposto], ['Imposto final se somar a outras rendas', a]], [r.imposto ? `Só com esse aluguel, você paga <strong>${$f(r.imposto)}</strong> por mês.` : 'Só com esse aluguel, <strong>não há imposto</strong> no mês.', a > r.imposto ? `Se você também tem salário, reserve até ${$f(a - r.imposto)} por mês para o ajuste anual.` : '']); },
    claves: [/alugue(l|is).*(imposto|\bir\b)|imposto .*alugue/], desdeTexto: h => ({ al: h.montos[0] })
  });

  T({
    id: 'ganho-capital-imovel', prioridad: 9, titulo: 'Imposto sobre a venda de imóvel', corto: 'Ganho de capital com os redutores e as isenções.',
    desc: 'Calcule o Imposto de Renda sobre o lucro na venda de casa, apartamento ou terreno, com os fatores de redução.',
    fuentes: [G.gcap, G.bem], ayuda: 'Alíquota de 15 % até R$ 5 milhões de ganho e até 22,5 % acima. O ganho diminui 0,60 % por mês de posse entre janeiro de 1996 e novembro de 2005 e 0,35 % por mês depois. É isento quem vende o único imóvel por até R$ 440 mil, sem outra venda em 5 anos, ou compra outro imóvel residencial em 180 dias.',
    campos: [din('compra', 'Valor de compra, com reformas e ITBI', 200000), dt('dc', 'Data da compra', '2010-03-15'), din('venda', 'Valor da venda', 500000), dt('dv', 'Data da venda', '2027-01-20'), din('com', 'Comissão do corretor paga por você', 25000), op('is', 'Situação', 'nao', [['nao', 'Nenhuma isenção'], ['unico', 'É meu único imóvel, até R$ 440 mil'], ['reinv', 'Vou comprar outro em 180 dias']]), din('nova', 'Quanto vai usar na nova compra', 0)],
    calcular(v) {
      const a = parse(v.dc), b = parse(v.dv); if (!(v.venda > 0) || !a || !b || b < a) return erro('Confira os valores e as datas.');
      const liq = v.venda - (v.com || 0), g0 = liq - (v.compra || 0); if (g0 <= 0) return saida('Imposto', 0, [['Resultado da venda', g0]], 'Não houve lucro, então <strong>não há imposto</strong>.');
      if (v.is === 'unico' && v.venda <= 440000) return saida('Imposto', 0, [['Lucro', g0]], '<strong>Isento</strong>: único imóvel vendido por até R$ 440 mil. Vale se você não vendeu outro nos últimos 5 anos.');
      const mes = d => d.getFullYear() * 12 + d.getMonth(), i96 = 1996 * 12, n05 = 2005 * 12 + 10, m1 = Math.max(0, Math.min(mes(b), n05) - Math.max(mes(a), i96)), m2 = Math.max(0, mes(b) - Math.max(mes(a), n05)); const f = Math.pow(1.006, -m1) * Math.pow(1.0035, -m2); let g = g0 * f; const g1 = g;
      if (v.is === 'reinv') g *= 1 - Math.min(1, (v.nova || 0) / liq); const ir = gcap(g);
      return saida('Imposto de Renda', ir, [['Lucro', g0], ['Redução pelo tempo de posse', g1 - g0], g1 - g > 0 && ['Parte isenta pela nova compra', g - g1], ['Lucro tributável', g], ['Sobra da venda', liq - ir]], [ir ? `O imposto é de <strong>${$f(ir)}</strong>, com vencimento no último dia útil do mês seguinte à venda.` : 'Com a nova compra você fica <strong>isento</strong>.', v.is === 'unico' ? 'A venda passa de R$ 440 mil, por isso a isenção do único imóvel não vale.' : '']);
    },
    claves: [/ganho de capital|vend(a|er|i) .*(imovel|casa|apartamento|terreno)/], desdeTexto: h => ({ compra: h.montos.length > 1 ? Math.min(...h.montos) : undefined, venda: h.montos.length ? Math.max(...h.montos) : undefined })
  });

  T({
    id: 'ir-acoes', prioridad: 9, titulo: 'Imposto sobre ações, FIIs e day trade', corto: 'O DARF do mês com a isenção de R$ 20 mil.',
    desc: 'Calcule o Imposto de Renda sobre a venda de ações, fundos imobiliários e operações de day trade.',
    fuentes: [G.bolsa], ayuda: 'Ações: 15 %, com isenção se as vendas do mês somarem até R$ 20 mil. Day trade: 20 %, sem isenção. FIIs: 20 %, sem isenção. ETFs de ações: 15 %, sem isenção. Prejuízos só compensam lucros do mesmo tipo. O DARF 6015 vence no último dia útil do mês seguinte.',
    campos: [op('tipo', 'Operação', 'acao', [['acao', 'Ações (comum)'], ['etf', 'ETF de ações'], ['fii', 'Fundo imobiliário'], ['day', 'Day trade']]), din('vendas', 'Total vendido no mês', 35000), din('lucro', 'Lucro, já sem custos', 4000), din('prej', 'Prejuízo de meses anteriores', 0), din('irrf', 'IR já retido pela corretora', 1.75)],
    calcular(v) { if (!(v.lucro > 0)) return saida('Imposto', 0, [], 'Sem lucro não há imposto. Guarde o prejuízo para descontar de lucros futuros do mesmo tipo.'); if (v.tipo === 'acao' && v.vendas <= 20000) return saida('Imposto', 0, [['Lucro isento', v.lucro]], 'Você vendeu até R$ 20 mil em ações no mês: o lucro é <strong>isento</strong>. Informe na declaração anual.'); const a = v.tipo === 'day' || v.tipo === 'fii' ? 0.2 : 0.15, b = Math.max(0, v.lucro - (v.prej || 0)), t = Math.max(0, b * a - (v.irrf || 0)); return saida('DARF a pagar', t, [['Base depois do prejuízo', b], ['Alíquota', a * 100, 'pct'], ['Lucro líquido', v.lucro - b * a]], t >= 10 || !t ? `Você paga <strong>${$f(t)}</strong> até o último dia útil do mês seguinte.` : `São ${$f(t)}, menos que o mínimo de R$ 10 do DARF: some ao imposto do próximo mês.`); },
    claves: [/\bacoes\b|day ?trade|\bfiis?\b|bolsa de valores|\betf\b/], desdeTexto: h => ({ lucro: h.montos[0], tipo: /day/.test(h.texto) ? 'day' : /fii|imobili/.test(h.texto) ? 'fii' : undefined })
  });

  T({
    id: 'imposto-dividendos', prioridad: 10, titulo: 'Imposto sobre dividendos', corto: 'Os 10 % na fonte acima de R$ 50 mil por mês.',
    desc: 'Desde 2026, dividendos acima de R$ 50 mil no mês da mesma empresa pagam 10 % na fonte. Calcule quanto.',
    fuentes: [F.ir], ayuda: 'O limite é por empresa e por mês. Se passar de R$ 50 mil, os 10 % valem sobre tudo, não só sobre o excesso. Lucros apurados até 2025 com distribuição aprovada até 31/12/2025 ficam de fora. O valor retido é descontado do imposto mínimo na declaração anual.',
    campos: [din('div', 'Dividendos da mesma empresa no mês', 60000), din('ant', 'Quanto é lucro de até 2025, já aprovado', 0)],
    calcular(v) { if (!(v.div > 0)) return erro('Informe os dividendos.'); const b = Math.max(0, v.div - (v.ant || 0)), t = b > 50000 ? b * 0.1 : 0; return saida('Imposto na fonte', t, [['Valor sujeito à regra', b], ['Você recebe', v.div - t]], t ? [`São <strong>${$f(t)}</strong> retidos.`, b < 55556 ? `Repare: recebendo ${$f(50000)} neste mês e o resto no outro, não haveria retenção.` : ''] : 'Até R$ 50 mil por mês da mesma empresa <strong>não há retenção</strong>.'); },
    claves: [/dividendo|distribuicao de lucro/], desdeTexto: h => ({ div: h.montos[0] })
  });

  T({
    id: 'imposto-minimo-alta-renda', prioridad: 10, titulo: 'Imposto mínimo da alta renda (IRPFM)', corto: 'Para quem soma mais de R$ 600 mil por ano.',
    desc: 'Calcule o imposto mínimo de quem tem renda total acima de R$ 600 mil por ano e quanto falta pagar além do que já foi retido.',
    fuentes: [F.ir], ayuda: 'A alíquota mínima sobe de 0 % em R$ 600 mil até 10 % em R$ 1,2 milhão: renda ÷ 60.000 − 10. Entram salários, dividendos e quase todas as rendas; ficam de fora poupança, alguns títulos isentos, heranças e parte dos ganhos de capital. Não inclui o redutor ligado ao imposto pago pela empresa, que pode baixar o valor.',
    campos: [din('renda', 'Renda total do ano, com dividendos', 900000), din('ir', 'IR da declaração e retenções definitivas', 25000), din('div', '10 % já retidos sobre dividendos', 0)],
    calcular(v) { if (!(v.renda > 0)) return erro('Informe a renda total.'); if (v.renda <= 600000) return saida('Imposto mínimo', 0, [], 'Até R$ 600 mil por ano <strong>a regra não se aplica</strong>.'); const a = Math.min(10, v.renda / 60000 - 10), m = v.renda * a / 100, f = Math.max(0, m - (v.ir || 0)); return saida('Imposto mínimo do ano', m, [['Alíquota mínima', a, 'pct'], ['Já pago na declaração', -(v.ir || 0)], ['Diferença devida', f], ['Falta pagar, depois do retido', f - (v.div || 0)]], f ? `A sua alíquota mínima é de ${n(a)} %. Faltam <strong>${$f(Math.max(0, f - (v.div || 0)))}</strong> além do que já pagou.` : 'O imposto que você já paga <strong>supera o mínimo</strong>: não há diferença.'); },
    claves: [/imposto minimo|alta renda|irpfm/], desdeTexto: h => ({ renda: h.montos[0] })
  });

  T({
    id: 'compra-internacional', prioridad: 10, titulo: 'Imposto de compra internacional', corto: 'Quanto custa de verdade na Shein, AliExpress, Amazon ou Temu.',
    desc: 'Calcule o imposto de importação e o ICMS de uma compra do exterior, com a regra nova até US$ 50.',
    fuentes: [G.blusinha, G.remessa], ayuda: 'Em sites do Remessa Conforme: até US$ 50 o imposto de importação é zero; de US$ 50 a US$ 3.000 é de 60 % menos US$ 30. Em outros sites são 60 % sobre tudo. O ICMS, de 17 % a 20 % conforme o estado, é cobrado sempre e "por dentro", ou seja, sobre o total já com ele. Conta produto, frete e seguro.',
    campos: [num('usd', 'Compra com frete', 45, 'US$'), num('cot', 'Cotação do dólar', D.dolar, 'R$'), op('site', 'O site está no Remessa Conforme?', 'sim', [['sim', 'Sim'], ['nao', 'Não']]), op('icms', 'ICMS do seu estado', '17', [['17', '17 %'], ['18', '18 % (AP)'], ['19', '19 % (PA)'], ['20', '20 % (AC, AL, BA, CE, PB, PI, RN, RR, SE)']])],
    calcular(v) { if (!(v.usd > 0) || !(v.cot > 0)) return erro('Informe o valor e a cotação.'); if (v.usd > 3000) return erro('Acima de US$ 3.000 a compra segue a importação comum, com outros impostos.'); const ii = v.site === 'sim' ? (v.usd <= 50 ? 0 : v.usd * 0.6 - 30) : v.usd * 0.6, b = (v.usd + ii) * v.cot, a = +v.icms / 100, ic = b / (1 - a) * a, p = v.usd * v.cot; return saida('Custo total', b + ic, [['Produto e frete', p], ['Imposto de importação', ii * v.cot], ['ICMS', ic], ['Impostos sobre o preço', (b + ic - p) / p * 100, 'pct']], [`Você paga <strong>${$f(b + ic)}</strong>, dos quais ${$f(b + ic - p)} são impostos.`, v.usd > 50 && v.usd <= 60 && v.site === 'sim' ? 'Passando de US$ 50, o imposto de importação passa a valer sobre tudo: se puder, divida em compras de até US$ 50.' : ''], { barra: [['Produto', p, COR.a], ['Importação', ii * v.cot, COR.b], ['ICMS', ic, COR.c]] }); },
    claves: [/shein|shopee|aliexpress|temu|blusinha|importa|compra internacional|exterior/], desdeTexto: h => ({ usd: h.montos[0] })
  });

  T({
    id: 'iof-cambio', prioridad: 9, titulo: 'IOF no cartão internacional e na compra de dólar', corto: 'Compare cartão, conta global e dinheiro vivo.',
    desc: 'Calcule quanto você paga em reais por uma compra no exterior com cartão, conta global ou dólar em espécie.',
    fuentes: [G.iof], ayuda: 'O IOF é de 3,5 % no cartão de crédito, débito e pré-pago, na compra de moeda em espécie e na remessa para conta própria. Para investir no exterior é de 1,1 %. O spread é a margem do banco sobre a cotação comercial: varia muito e pode ser maior que o imposto.',
    campos: [num('usd', 'Gasto', 200, 'US$'), num('cot', 'Dólar comercial', D.dolar, 'R$'), pct('sp', 'Spread do banco ou da casa de câmbio', 4), op('iof', 'Operação', '3.5', [['3.5', 'Cartão, espécie ou conta global'], ['1.1', 'Remessa para investir']])],
    calcular(v) { if (!(v.usd > 0) || !(v.cot > 0)) return erro('Informe o gasto e a cotação.'); const b = v.usd * v.cot, s = b * (v.sp || 0) / 100, i = (b + s) * +v.iof / 100, t = b + s + i; return saida('Total em reais', t, [['Pela cotação comercial', b], ['Spread', s], ['IOF', i], ['Dólar que você paga de verdade', t / v.usd]], `Cada dólar sai por <strong>${$f(t / v.usd)}</strong>. Entre spread e IOF você paga ${$f(s + i)} a mais.`); },
    claves: [/\biof\b.*(cartao|dolar|cambio|viagem)|comprar dolar|cartao .*(internacional|exterior)|dolar/], desdeTexto: h => ({ usd: h.montos[0] })
  });

  T({
    id: 'iof-emprestimo', prioridad: 9, titulo: 'IOF em empréstimos', corto: 'Quanto de imposto entra no seu crédito.',
    desc: 'Calcule o IOF de um empréstimo de pessoa física ou empresa, conforme o prazo.',
    fuentes: [G.iof], ayuda: 'São 0,38 % fixos mais 0,0082 % por dia, até 365 dias. Para Simples e MEI, em operações de até R$ 30 mil, a taxa diária é de 0,00274 %. Em empréstimo parcelado cada parcela paga pelos dias até o vencimento.',
    campos: [din('v', 'Valor do empréstimo', 10000), num('k', 'Número de parcelas', 12), pct('i', 'Juros ao mês', 3), op('q', 'Quem pega', 'pf', [['pf', 'Pessoa física ou empresa'], ['mei', 'MEI ou Simples, até R$ 30 mil']])],
    calcular(v) { const k = inteiro(v.k); if (!(v.v > 0) || !k) return erro('Informe o valor e as parcelas.'); const t = U.iofCredito(v.v, (v.i || 0) / 100, k, v.q === 'mei' && v.v <= 30000 ? 0.0000274 : 0.000082); return saida('IOF total', t, [['Parte fixa (0,38 %)', v.v * 0.0038], ['Parte por dia', t - v.v * 0.0038], ['Sobre o valor emprestado', t / v.v * 100, 'pct']], `O IOF é de <strong>${$f(t)}</strong>. Em geral ele é somado à dívida, e você paga juros também sobre ele.`); },
    claves: [/\biof\b/], desdeTexto: h => ({ v: h.montos[0], k: h.meses || undefined })
  });
  U.iofCredito = (pv, i, k, dia) => { const p = U.price(pv, i, k); let s = pv, t = pv * 0.0038; for (let m = 1; m <= k; m++) { const am = p - s * i; t += am * dia * Math.min(365, 30 * m); s -= am; } return t; };

  /* [capital, UF, alíquota %, observação] */
  const ITBI = [['Aracaju', 'SE', 2], ['Belém', 'PA', 3], ['Belo Horizonte', 'MG', 3], ['Boa Vista', 'RR', 1.5], ['Brasília', 'DF', 2, 'Na primeira transmissão de imóvel novo é 1 %.'], ['Campo Grande', 'MS', 2, 'No SFH, 0,5 % sobre a parte financiada.'], ['Cuiabá', 'MT', 2, 'No SFH, 0,5 % sobre a parte financiada.'], ['Curitiba', 'PR', 2.7], ['Florianópolis', 'SC', 2, 'No SFH, 0,5 % sobre a parte financiada, até um limite.'], ['Fortaleza', 'CE', 4, 'Cai para 2 % se for pago antes da escritura.'], ['Goiânia', 'GO', 2], ['Natal', 'RN', 3], ['Porto Alegre', 'RS', 3, 'Há 0,5 % sobre a parte financiada e o FGTS, até um limite.'], ['Porto Velho', 'RO', 2], ['Recife', 'PE', 3, 'Com pagamento antecipado é 1,8 %.'], ['Rio de Janeiro', 'RJ', 3], ['Salvador', 'BA', 3], ['São Paulo', 'SP', 3, 'No SFH, 0,5 % sobre a parte financiada, até um limite.'], ['Teresina', 'PI', 2], ['Vitória', 'ES', 2]];
  C.paises.br.itbi = ITBI;
  T({
    id: 'custos-compra-imovel', prioridad: 9, titulo: 'ITBI e custos da compra de imóvel', corto: 'Imposto, escritura e registro por cidade.',
    desc: 'Calcule o ITBI na sua cidade e quanto guardar para escritura e registro além do preço do imóvel.',
    fuentes: [G.itbi, G.itbi2], ayuda: 'O ITBI é municipal e o comprador paga antes do registro. Incluímos as capitais com alíquota confirmada; em outra cidade, digite a alíquota. Escritura e registro têm tabela em cada estado: 1,5 % é uma estimativa. Com financiamento bancário o contrato substitui a escritura.',
    campos: [din('v', 'Valor do imóvel', 400000), op('cid', 'Cidade', 'São Paulo', [...ITBI.map(x => [x[0], `${x[0]} (${n(x[2])} %)`]), ['outra', 'Outra cidade']]), pct('al', 'Alíquota, se for outra cidade', 2), pct('cart', 'Escritura e registro (estimativa)', 1.5), din('ent', 'Entrada', 80000)],
    calcular(v) { if (!(v.v > 0)) return erro('Informe o valor do imóvel.'); const c = ITBI.find(x => x[0] === v.cid), a = c ? c[2] : v.al || 0, i = v.v * a / 100, r = v.v * (v.cart || 0) / 100; return saida('Custos além do preço', i + r, [['ITBI', i], ['Escritura e registro', r], ['Dinheiro necessário com a entrada', i + r + (v.ent || 0)]], [`Além do preço, reserve <strong>${$f(i + r)}</strong>, ${n((i + r) / v.v * 100)} % do valor.`, c && c[3] ? c[3] : '', 'No primeiro imóvel residencial pelo SFH há 50 % de desconto nas taxas de cartório: é preciso pedir.']); },
    claves: [/\bitbi\b|escritura|registro de imovel/], desdeTexto: h => ({ v: h.montos[0] })
  });

  T({
    id: 'darf-atrasado', prioridad: 9, titulo: 'Multa e juros de DARF atrasado', corto: 'Quanto fica um imposto federal pago depois do prazo.',
    desc: 'Calcule a multa de mora e os juros Selic de um DARF ou DAS vencido.',
    fuentes: [G.multa], ayuda: `Multa de 0,33 % por dia de atraso, até 20 %. Juros: Selic acumulada dos meses seguintes ao vencimento, mais 1 % no mês do pagamento. A Selic está em ${n(D.selic)} % ao ano, cerca de 1,08 % ao mês. O valor exato sai no Sicalc.`,
    campos: [din('v', 'Valor do imposto', 1000), dt('ven', 'Vencimento', '2026-10-30'), dt('pag', 'Pagamento', '2027-01-15'), pct('sel', 'Selic média ao mês', 1.08)],
    calcular(v) { const a = parse(v.ven), b = parse(v.pag); if (!(v.v > 0) || !a || !b || b < a) return erro('Confira o valor e as datas.'); const d = U.dias(a, b), m = Math.min(20, d * 0.33), k = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth(), j = k > 0 ? (k - 1) * (v.sel || 0) + 1 : 0; return saida('Total a pagar', v.v * (1 + (m + j) / 100), [['Dias de atraso', d, 'entero'], [`Multa (${n(m)} %)`, v.v * m / 100], [`Juros (${n(j)} %)`, v.v * j / 100]], `O atraso custa <strong>${$f(v.v * (m + j) / 100)}</strong>. A multa chega ao máximo de 20 % com 61 dias.`); },
    claves: [/darf|imposto atrasad|das atrasad/], desdeTexto: h => ({ v: h.montos[0] })
  });
})();
