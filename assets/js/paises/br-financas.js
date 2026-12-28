/* Brasil: investimentos, empréstimos e financiamentos. Usa os valores de br.js. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.br.util;
  const { $f, n, D, F, irAnual, inteiro, parse, dias, price, taxaDe, aoMes, aoAno, saida, erro, R, din, num, pct, op, dt, simNao, COR } = U;
  const G = {
    copom: { t: 'Banco Central: Selic', url: 'https://www.bcb.gov.br/controleinflacao/taxaselic' },
    ir: { t: 'Lei 11.033/2004 (IR regressivo)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2004/lei/l11033.htm' },
    lci: { t: 'Lei 15.588/2026 (IR de 5 % em LCI e LCA)', url: 'https://www12.senado.leg.br/noticias/materias' },
    poup: { t: 'Lei 12.703/2012 (rendimento da poupança)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2012/lei/l12703.htm' },
    iof: { t: 'Tabela do IOF', url: 'https://www.barbieriadvogados.com/iof/' },
    rot: { t: 'Lei 14.690/2023 (limite da dívida do cartão)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2023/lei/l14690.htm' },
    chq: { t: 'Resolução CMN 4.765/2019 (cheque especial)', url: 'https://www.bcb.gov.br/estabilidadefinanceira/exibenormativo?tipo=Resolu%C3%A7%C3%A3o&numero=4765' },
    cdc: { t: 'Código de Defesa do Consumidor, art. 52', url: 'https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm' },
    prev: { t: 'Lei 11.053/2004 (previdência, tabela regressiva)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2004/lei/l11053.htm' },
    mcmv: { t: 'Minha Casa, Minha Vida: faixas de 2026', url: 'https://www.gov.br/cidades/pt-br/acesso-a-informacao/acoes-e-programas/habitacao/programa-minha-casa-minha-vida' },
    cons: { t: 'Lei 11.795/2008 (consórcios)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2008/lei/l11795.htm' }
  };
  const Z = d => R(Object.assign({ cat: 'finanzas' }, d));
  const irRF = d => d <= 180 ? 22.5 : d <= 360 ? 20 : d <= 720 ? 17.5 : 15;
  const IOF30 = [96, 93, 90, 86, 83, 80, 76, 73, 70, 66, 63, 60, 56, 53, 50, 46, 43, 40, 36, 33, 30, 26, 23, 20, 16, 13, 10, 6, 3, 0];
  const pos = x => Math.max(0, x || 0);
  const anosTxt = m => { const a = Math.floor(m / 12), r = Math.round(m % 12); return [a && `${a} ${a === 1 ? 'ano' : 'anos'}`, r && `${r} ${r === 1 ? 'mês' : 'meses'}`].filter(Boolean).join(' e ') || '0 meses'; };
  /* Rendimento líquido de renda fixa em d dias corridos */
  function cdb(v, anual, d) { const b = v * (Math.pow(1 + anual / 100, d / 365) - 1), iof = d < 30 ? b * IOF30[d - 1] / 100 : 0, a = irRF(d), ir = (b - iof) * a / 100; return { b, iof, a, ir, liq: b - iof - ir }; }
  /* Tabelas de amortização: devolve as parcelas, os juros e o prazo */
  function sac(pv, i, k) { const am = pv / k; let s = pv, j = 0; const p = []; for (let m = 0; m < k; m++) { p.push(am + s * i); j += s * i; s -= am; } return { p, juros: j }; }

  Z({
    id: 'rendimento-cdb', prioridad: 9, titulo: 'Quanto rende um CDB', corto: 'O rendimento líquido de um CDB do CDI, com IR e IOF.',
    desc: 'Calcule quanto rende um CDB de 100 %, 110 % ou outro percentual do CDI, já com Imposto de Renda e IOF.',
    fuentes: [G.copom, G.ir, G.iof], ayuda: `CDI de ${n(D.cdi)} % ao ano (dezembro de 2026). IR sobre o rendimento: 22,5 % até 180 dias, 20 % até 360, 17,5 % até 720 e 15 % depois. Antes de 30 dias também há IOF. O CDI muda com a Selic, então o resultado é uma estimativa.`,
    campos: [din('v', 'Valor aplicado', 10000), pct('p', 'Percentual do CDI', 100), num('m', 'Prazo', 12, 'meses'), pct('cdi', 'CDI ao ano', D.cdi)],
    calcular(v) { const d = Math.round(pos(v.m) * 365 / 12); if (!(v.v > 0) || !d) return erro('Informe o valor e o prazo.'); const r = cdb(v.v, v.cdi * v.p / 100, d); return saida('Você terá', v.v + r.liq, [['Rendimento bruto', r.b], r.iof && ['IOF', -r.iof], [`Imposto de Renda (${n(r.a)} %)`, -r.ir], ['Rendimento líquido', r.liq], ['Média por mês', r.liq / v.m], ['Rendimento líquido no período', r.liq / v.v * 100, 'pct']], `Em ${anosTxt(v.m)}, ${$f(v.v)} viram <strong>${$f(v.v + r.liq)}</strong>. O FGC cobre até R$ 250 mil por pessoa e por instituição.`, { barra: [['Aplicado', v.v, COR.a], ['Rendimento', r.liq, COR.c], ['Imposto', r.ir + r.iof, COR.b]] }); },
    claves: [/\bcdb\b|\bcdi\b|quanto rende/], desdeTexto: h => ({ v: h.montos[0], m: h.meses || undefined })
  });

  Z({
    id: 'rendimento-poupanca', prioridad: 8, titulo: 'Quanto rende a poupança', corto: 'O rendimento por mês e a comparação com o CDB.',
    desc: 'Calcule o rendimento da poupança com depósitos mensais e compare com um CDB de 100 % do CDI.',
    fuentes: [G.poup, G.copom], ayuda: `Com a Selic acima de 8,5 % ao ano, a poupança rende 0,5 % ao mês mais a TR: em dezembro de 2026, cerca de ${n(D.poupancaMes)} % ao mês. Não paga IR, mas só rende no dia do aniversário do depósito: quem saca antes perde o mês.`,
    campos: [din('v', 'Valor inicial', 5000), din('d', 'Depósito por mês', 200), num('m', 'Prazo', 12, 'meses'), pct('i', 'Rendimento ao mês', D.poupancaMes)],
    calcular(v) { const m = inteiro(v.m), i = pos(v.i) / 100; if (!m || !(pos(v.v) + pos(v.d))) return erro('Informe um valor e o prazo.'); let s = pos(v.v), c = cdb(pos(v.v), D.cdi, m * 365 / 12).liq + pos(v.v); for (let k = 1; k <= m; k++) { s = s * (1 + i) + pos(v.d); const r = m - k; c += pos(v.d) + (r ? cdb(pos(v.d), D.cdi, Math.round(r * 365 / 12)).liq : 0); } const dep = pos(v.v) + pos(v.d) * m; return saida('Você terá', s, [['Depositado', dep], ['Rendimento', s - dep], ['No CDB de 100 % do CDI, líquido', c], ['Diferença', c - s]], `Na poupança você juntaria <strong>${$f(s)}</strong>. ${c > s ? `Um CDB de 100 % do CDI deixaria ${$f(c - s)} a mais, mesmo pagando imposto.` : ''}`); },
    claves: [/poupanca/], desdeTexto: h => ({ v: h.montos[0], m: h.meses || undefined })
  });

  Z({
    id: 'onde-investir', prioridad: 9, titulo: 'Poupança, CDB, LCI ou Tesouro: qual rende mais?', corto: 'O valor líquido de cada um no mesmo prazo.',
    desc: 'Compare poupança, CDB, LCI, LCA e Tesouro Selic no mesmo prazo, já com os impostos e taxas.',
    fuentes: [G.copom, G.ir, G.lci, G.poup], ayuda: `Usa CDI de ${n(D.cdi)} % e Selic de ${n(D.selic)} % ao ano. As LCI e LCA emitidas desde 2027 pagam 5 % de IR sobre o rendimento; as emitidas até 31/12/2026 continuam isentas. No Tesouro Selic, a taxa da B3 (0,20 % ao ano) só vale para o que passa de R$ 10 mil.`,
    campos: [din('v', 'Valor', 10000), num('m', 'Prazo', 24, 'meses'), pct('cdb', 'CDB: % do CDI', 105), pct('lci', 'LCI ou LCA: % do CDI', 90), op('em', 'A LCI foi emitida', '27', [['27', 'Em 2027 ou depois'], ['26', 'Até 31/12/2026']])],
    calcular(v) { const m = inteiro(v.m), d = Math.round(m * 365 / 12); if (!(v.v > 0) || !m) return erro('Informe o valor e o prazo.'); const a = [['Poupança', v.v * (Math.pow(1 + D.poupancaMes / 100, m) - 1)], [`CDB de ${n(v.cdb)} % do CDI`, cdb(v.v, D.cdi * v.cdb / 100, d).liq], [`LCI ou LCA de ${n(v.lci)} % do CDI`, v.v * (Math.pow(1 + D.cdi * v.lci / 1e4, d / 365) - 1) * (v.em === '27' ? 0.95 : 1)], ['Tesouro Selic', cdb(v.v, D.selic, d).liq - pos(v.v - 10000) * 0.002 * d / 365]].sort((x, y) => y[1] - x[1]); return saida('Maior rendimento líquido', a[0][1], a.map(([l, x]) => [l, x]), [`O que mais rende é <strong>${a[0][0].replace(/^Poup/, 'a poup').replace(/^(CDB|Tes)/, 'o $1').replace(/^LCI/, 'a LCI')}</strong>: ${$f(a[0][1])} em ${anosTxt(m)}, ${$f(a[0][1] - a[3][1])} a mais que o último.`, 'LCI e LCA têm carência: confira se pode deixar o dinheiro parado.']); },
    claves: [/onde investir|qual rende mais|(cdb|lci|tesouro|poupanca) ou/], desdeTexto: h => ({ v: h.montos[0], m: h.meses || undefined })
  });

  Z({
    id: 'lci-ou-cdb', prioridad: 8, titulo: 'LCI e LCA: a quanto de CDB equivale?', corto: 'O CDB que empata com a sua LCI depois do imposto.',
    desc: 'Descubra qual percentual do CDI um CDB precisa pagar para empatar com uma LCI ou LCA no mesmo prazo.',
    fuentes: [G.lci, G.ir], ayuda: 'CDB equivalente = LCI × (1 − IR da LCI) ÷ (1 − IR do CDB). A LCI emitida até 2026 é isenta; desde 2027 paga 5 %. O CDB paga de 22,5 % a 15 %, conforme o prazo. O resultado é uma aproximação, válida para o mesmo prazo.',
    campos: [pct('lci', 'LCI ou LCA: % do CDI', 92), num('m', 'Prazo', 12, 'meses'), op('em', 'Emissão da LCI', '27', [['27', 'Em 2027 ou depois (5 % de IR)'], ['26', 'Até 31/12/2026 (isenta)']])],
    calcular(v) { const m = inteiro(v.m); if (!(v.lci > 0) || !m) return erro('Informe a taxa e o prazo.'); const a = irRF(Math.round(m * 365 / 12)), t = v.em === '27' ? 0.05 : 0, x = v.lci * (1 - t) / (1 - a / 100); return saida('CDB equivalente', x, [['IR do CDB nesse prazo', a, 'pct'], ['IR da LCI', t * 100, 'pct'], ['Se a LCI fosse isenta', v.lci / (1 - a / 100), 'pct']], `Uma LCI de ${n(v.lci)} % do CDI rende como um CDB de <strong>${n(x, 1)} % do CDI</strong>. Se achar um CDB melhor que isso, o CDB ganha.`, { f: 'pct' }); },
    claves: [/\blci\b|\blca\b/], desdeTexto: h => ({ lci: h.pct || undefined, m: h.meses || undefined })
  });

  Z({
    id: 'tesouro-ipca', prioridad: 8, titulo: 'Simulador do Tesouro IPCA+', corto: 'O valor no vencimento e o ganho acima da inflação.',
    desc: 'Simule o Tesouro IPCA+ até o vencimento: valor líquido e quanto ele rende acima da inflação.',
    fuentes: [G.ir, { t: 'Tesouro Direto', url: 'https://www.tesourodireto.com.br' }], ayuda: 'Rendimento = (1 + inflação) × (1 + taxa contratada) − 1. Desconta 15 % a 22,5 % de IR e a taxa de custódia da B3, de 0,20 % ao ano. A taxa contratada só é garantida até o vencimento: vendendo antes, o preço pode subir ou cair. Confira a taxa do dia no site do Tesouro.',
    campos: [din('v', 'Valor aplicado', 10000), pct('t', 'Taxa acima do IPCA ao ano', 7), pct('ip', 'Inflação média esperada', D.ipca12), num('a', 'Anos até o vencimento', 8, 'anos')],
    calcular(v) { if (!(v.v > 0) || !(v.a > 0)) return erro('Informe o valor e os anos.'); const g = (1 + pos(v.ip) / 100) * (1 + v.t / 100), b = v.v * Math.pow(g * 0.998, v.a), al = irRF(v.a * 365), ir = (b - v.v) * al / 100, l = b - ir, hoje = l / Math.pow(1 + pos(v.ip) / 100, v.a), real = (Math.pow(hoje / v.v, 1 / v.a) - 1) * 100; return saida('No vencimento, líquido', l, [['Rendimento líquido', l - v.v], [`Imposto (${n(al)} %)`, -ir], ['Valor em dinheiro de hoje', hoje], ['Ganho real por ano, depois do IR', real, 'pct']], `Você receberia ${$f(l)}, que compram o mesmo que <strong>${$f(hoje)}</strong> hoje. É ${n(real)} % ao ano acima da inflação.`); },
    claves: [/tesouro|ipca ?\+/], desdeTexto: h => ({ v: h.montos[0], a: h.anios || undefined })
  });

  Z({
    id: 'juros-compostos', prioridad: 8, titulo: 'Calculadora de juros compostos', corto: 'Quanto você junta com aportes mensais.',
    desc: 'Calcule quanto rende um valor inicial com depósitos por mês, e quanto desse total são juros.',
    fuentes: [], ayuda: 'Os depósitos entram no fim de cada mês. A taxa anual é convertida pela conta composta, não dividida por 12. Não desconta imposto nem inflação.',
    campos: [din('v', 'Valor inicial', 1000), din('d', 'Depósito por mês', 300), pct('i', 'Taxa', 11), op('u', 'A taxa é', 'a', [['a', 'ao ano'], ['m', 'ao mês']]), num('a', 'Prazo', 10, 'anos')],
    calcular(v) { const m = Math.round(pos(v.a) * 12), i = v.u === 'a' ? aoMes(v.i) : v.i / 100; if (!m || !(pos(v.v) + pos(v.d))) return erro('Informe os valores e o prazo.'); const f = Math.pow(1 + i, m), t = pos(v.v) * f + pos(v.d) * (i ? (f - 1) / i : m), dep = pos(v.v) + pos(v.d) * m; return saida('Total acumulado', t, [['Você depositou', dep], ['Juros', t - dep], ['Taxa ao mês', i * 100, 'pct'], ['Juros no último mês, aproximado', t * i / (1 + i)]], `Em ${anosTxt(m)} você teria <strong>${$f(t)}</strong>, dos quais ${n((t - dep) / t * 100, 0)} % são juros.`, { barra: [['Depositado', dep, COR.a], ['Juros', t - dep, COR.c]] }); },
    claves: [/juros compostos|juntar|guardar .*por mes/], desdeTexto: h => ({ d: h.montos[0], a: h.anios || undefined })
  });

  Z({
    id: 'viver-de-renda', prioridad: 8, titulo: 'Quanto preciso para viver de renda', corto: 'O patrimônio necessário e quanto guardar por mês.',
    desc: 'Calcule quanto dinheiro precisa ter para receber uma renda mensal sem gastar o principal.',
    fuentes: [], ayuda: 'Usa o rendimento real, isto é, acima da inflação e depois do imposto. Assim a renda mantém o poder de compra e o principal não diminui. Todos os valores estão em dinheiro de hoje.',
    campos: [din('r', 'Renda mensal desejada', 5000), pct('i', 'Rendimento real ao ano', 4.5), din('t', 'Já tenho guardado', 50000), num('a', 'Quero chegar em', 20, 'anos')],
    calcular(v) { const i = aoMes(v.i), m = Math.round(pos(v.a) * 12); if (!(v.r > 0) || !(v.i > 0)) return erro('Informe a renda e um rendimento maior que zero.'); const c = v.r / i, f = Math.pow(1 + i, m), ap = m ? Math.max(0, (c - pos(v.t) * f) * i / (f - 1)) : 0; return saida('Patrimônio necessário', c, [['Falta juntar', Math.max(0, c - pos(v.t))], m && ['Guardar por mês', ap], ['Com rendimento real de 3 %', v.r / aoMes(3)], ['Com rendimento real de 6 %', v.r / aoMes(6)]], `Para receber ${$f(v.r)} por mês você precisa de <strong>${$f(c)}</strong>.${m ? ` Guardando ${$f(ap)} por mês, corrigidos pela inflação, chega lá em ${anosTxt(m)}.` : ''}`); },
    claves: [/viver de renda|independencia financeira/], desdeTexto: h => ({ r: h.montos[0], a: h.anios || undefined })
  });

  const aliqReg = a => a <= 2 ? 35 : a <= 4 ? 30 : a <= 6 ? 25 : a <= 8 ? 20 : a <= 10 ? 15 : 10;
  Z({
    id: 'previdencia-privada', prioridad: 8, titulo: 'Previdência privada: PGBL ou VGBL, progressiva ou regressiva', corto: 'O valor do resgate e o imposto em cada tabela.',
    desc: 'Simule um plano de previdência com aportes mensais e compare o imposto da tabela regressiva com o da progressiva.',
    fuentes: [G.prev], ayuda: 'Na regressiva, cada aporte paga de 35 % (até 2 anos) a 10 % (mais de 10 anos). Na progressiva, vale a alíquota da sua declaração. No PGBL o imposto é sobre o total; no VGBL, só sobre o rendimento. A escolha pode ser feita até o primeiro resgate. VGBL acima de R$ 600 mil por ano paga 5 % de IOF.',
    campos: [din('d', 'Aporte por mês', 500), num('a', 'Tempo', 15, 'anos'), pct('i', 'Rendimento ao ano, já sem a taxa do fundo', 10), op('p', 'Plano', 'v', [['v', 'VGBL'], ['p', 'PGBL']]), pct('al', 'Sua alíquota na declaração, no resgate', 15)],
    calcular(v) { const m = Math.round(pos(v.a) * 12), i = aoMes(v.i); if (!(v.d > 0) || !m) return erro('Informe o aporte e o tempo.'); let s = 0, reg = 0, base = 0; for (let k = 0; k < m; k++) { const x = v.d * Math.pow(1 + i, k), b = v.p === 'p' ? x : x - v.d; s += x; base += b; reg += b * aliqReg(k / 12) / 100; } const pro = base * pos(v.al) / 100; return saida('Melhor resgate líquido', s - Math.min(reg, pro), [['Saldo bruto', s], ['Você depositou', v.d * m], ['Líquido na regressiva', s - reg], ['Líquido na progressiva', s - pro], ['Imposto médio na regressiva', reg / base * 100, 'pct']], [`Nesse caso compensa a tabela <strong>${reg <= pro ? 'regressiva' : 'progressiva'}</strong>: ${$f(Math.abs(reg - pro))} de diferença.`, v.p === 'p' ? 'O PGBL só vale a pena se você faz a declaração completa e deduz os aportes.' : 'O VGBL é o indicado para quem usa a declaração simplificada ou é isento.']); },
    claves: [/previdencia privada|vgbl|regressiva/], desdeTexto: h => ({ d: h.montos[0], a: h.anios || undefined })
  });

  Z({
    id: 'pgbl-deducao', prioridad: 8, titulo: 'PGBL: quanto economizo no Imposto de Renda', corto: 'O limite de 12 % e a restituição a mais.',
    desc: 'Calcule quanto aportar em PGBL até dezembro para usar o limite de 12 % da renda e quanto isso reduz do imposto.',
    fuentes: [F.ir, G.prev], ayuda: 'Até 12 % da renda tributável do ano pode ser deduzida, só na declaração completa e para quem contribui ao INSS ou a um regime próprio. O imposto não desaparece: é pago no resgate, sobre o total. O ganho está em adiar e, com o tempo, pagar 10 %.',
    campos: [din('r', 'Renda tributável do ano', 150000), din('ded', 'Outras deduções', 18000, 'INSS, dependentes, saúde, educação.'), din('ja', 'Já aportado em PGBL neste ano', 0)],
    calcular(v) { if (!(v.r > 0)) return erro('Informe a renda.'); const l = v.r * 0.12, x = irAnual(v.r, v.r - pos(v.ded) - Math.min(l, pos(v.ja))).imposto, s = irAnual(v.r, v.r - Math.min(v.r * 0.2, D.irAnual.simplificado)).imposto, y = irAnual(v.r, v.r - pos(v.ded) - l).imposto, eco = Math.max(0, Math.min(x, s) - y), f = Math.max(0, l - pos(v.ja)); return saida('Aporte que ainda cabe', f, [['Limite de 12 %', l], ['Imposto hoje, no melhor modelo', Math.min(x, s)], ['Imposto usando todo o limite', Math.min(y, s)], ['Economia no imposto', eco]], eco ? `Aportando ${$f(f)} você paga <strong>${$f(eco)}</strong> a menos na próxima declaração. É como se o aporte custasse ${$f(f - eco)}.` : 'Com esses números o modelo simplificado continua melhor, e o PGBL <strong>não reduz</strong> seu imposto.'); },
    claves: [/pgbl/], desdeTexto: h => ({ r: h.montos[0] ? (h.mensual ? h.montos[0] * 12 : h.montos[0]) : undefined })
  });

  Z({
    id: 'financiamento-imovel', prioridad: 9, titulo: 'Simulador de financiamento imobiliário', corto: 'SAC ou Price: parcelas, juros e renda exigida.',
    desc: 'Compare SAC e Price em um financiamento de imóvel: primeira e última parcela, total de juros e renda necessária.',
    fuentes: [], ayuda: 'SAC: amortização igual todo mês, a parcela começa maior e vai caindo. Price: parcela fixa, com mais juros no total. Não inclui seguros obrigatórios (MIP e DFI), tarifa mensal nem a TR, que podem somar de 3 % a 8 % à parcela. Os bancos costumam aceitar parcela de até 30 % da renda.',
    campos: [din('im', 'Valor do imóvel', 400000), din('en', 'Entrada, com FGTS', 80000), num('m', 'Prazo', 360, 'meses'), pct('i', 'Juros ao ano', 11.5), op('s', 'Sistema', 'sac', [['sac', 'SAC'], ['price', 'Price']])],
    calcular(v) { const pv = v.im - pos(v.en), k = inteiro(v.m), i = aoMes(v.i); if (!(pv > 0) || !k) return erro('Confira o valor, a entrada e o prazo.'); const s = sac(pv, i, k), p = price(pv, i, k), S = v.s === 'sac', x = S ? s.p[0] : p; return saida('Primeira parcela', x, [['Valor financiado', pv], ['Última parcela', S ? s.p[k - 1] : p], ['Total de juros', S ? s.juros : p * k - pv], ['Total pago com a entrada', (S ? s.juros + pv : p * k) + pos(v.en)], ['Renda necessária (30 %)', x / 0.3], [S ? 'No Price: parcela fixa' : 'No SAC: primeira parcela', S ? p : s.p[0]], [S ? 'No Price: juros' : 'No SAC: juros', S ? p * k - pv : s.juros]], [`Você pagaria <strong>${$f(x)}</strong> na primeira parcela${S ? `, caindo até ${$f(s.p[k - 1])}` : ', sempre igual'}.`, `O SAC economiza ${$f(p * k - pv - s.juros)} de juros em comparação com o Price.`], { barra: [['Financiado', pv, COR.a], ['Juros', S ? s.juros : p * k - pv, COR.b]] }); },
    claves: [/financiamento .*(imovel|casa|apartamento)|\bsac\b|\bprice\b|financiar|financiamento/], desdeTexto: h => ({ im: h.montos[0], en: h.montos.length ? h.montos[1] || 0 : undefined, m: h.meses || undefined })
  });

  const MCMV = [[3200, 5.25, 'Faixa 1', 275000], [5000, 7, 'Faixa 2', 275000], [9600, 8.16, 'Faixa 3', 400000], [13000, 10, 'Classe Média', 600000]];
  Z({
    id: 'minha-casa-minha-vida', prioridad: 9, titulo: 'Simulador Minha Casa, Minha Vida', corto: 'Sua faixa, os juros e o imóvel que cabe na renda.',
    desc: 'Veja em que faixa do Minha Casa, Minha Vida sua família entra, os juros e o valor de imóvel que consegue financiar.',
    fuentes: [G.mcmv], ayuda: 'Faixas pela renda bruta familiar: até R$ 3.200, R$ 5.000, R$ 9.600 e R$ 13.000. Usamos os juros mais altos de cada faixa; quem tem 3 anos de FGTS ou mora no Norte e Nordeste paga menos. Nas faixas 1 e 2 pode haver desconto de até R$ 55 mil (R$ 65 mil no Norte). O limite do imóvel nas faixas 1 e 2 varia de R$ 210 mil a R$ 275 mil conforme a cidade.',
    campos: [din('r', 'Renda bruta da família', 4500), din('en', 'Entrada e FGTS', 20000), din('sub', 'Desconto (subsídio) estimado', 15000, 'Só nas faixas 1 e 2. O valor exato sai na simulação da Caixa.'), num('m', 'Prazo', 420, 'meses')],
    calcular(v) { const f = MCMV.find(x => v.r <= x[0]), k = inteiro(v.m); if (!(v.r > 0) || !k) return erro('Informe a renda e o prazo.'); if (!f) return erro('Com renda acima de R$ 13.000 o programa não se aplica. Use o simulador de financiamento comum.'); if (k > 420) return erro('O prazo máximo é de 420 meses.'); const i = aoMes(f[1]), p = v.r * 0.3, pv = p * (1 - Math.pow(1 + i, -k)) / i, sub = f[0] <= 5000 ? Math.min(65000, pos(v.sub)) : 0, t = pv + pos(v.en) + sub, x = Math.min(t, f[3]); return saida('Imóvel de até', x, [['Sua faixa', f[2], 'texto'], ['Juros ao ano, até', f[1], 'pct'], ['Parcela máxima (30 % da renda)', p], ['Valor que o banco financiaria', pv], ['Teto do imóvel na faixa', f[3]]], [`Sua família entra na <strong>${f[2]}</strong> e poderia comprar um imóvel de até ${$f(x)}.`, t > f[3] ? 'Pela renda daria mais, mas o programa limita o valor do imóvel.' : '']); },
    claves: [/minha casa|mcmv/], desdeTexto: h => ({ r: h.montos[0] })
  });

  Z({
    id: 'financiamento-veiculo', prioridad: 9, titulo: 'Simulador de financiamento de veículo', corto: 'A parcela do carro ou moto e o custo efetivo total.',
    desc: 'Calcule a parcela de um carro ou moto financiado, com IOF e tarifas, e o custo efetivo total (CET).',
    fuentes: [G.iof], ayuda: 'O IOF e as tarifas são somados ao valor financiado. O CET junta juros, imposto e tarifas: é o número certo para comparar bancos e lojas. A taxa inicial é só um exemplo: use a da sua proposta.',
    campos: [din('v', 'Preço do veículo', 60000), din('en', 'Entrada', 18000), num('k', 'Parcelas', 48), pct('i', 'Juros ao mês', 1.9), din('t', 'Tarifas (cadastro, registro, avaliação)', 1500)],
    calcular(v) { const b = v.v - pos(v.en) + pos(v.t), k = inteiro(v.k), i = pos(v.i) / 100; if (!(v.v > pos(v.en)) || !k) return erro('Confira o preço, a entrada e as parcelas.'); const f = b / (1 - U.iofCredito(1, i, k, 0.000082)), p = price(f, i, k), c = taxaDe(v.v - pos(v.en), p, k); return saida('Parcela', p, [['Valor financiado com IOF e tarifas', f], ['IOF', f - b], ['Total das parcelas', p * k], ['Custo total do veículo', p * k + pos(v.en)], ['CET ao mês', c * 100, 'pct'], ['CET ao ano', aoAno(c), 'pct']], `São ${k} parcelas de <strong>${$f(p)}</strong>. O veículo de ${$f(v.v)} sai por ${$f(p * k + pos(v.en))}.`); },
    claves: [/financ.*(carro|moto|veiculo)|(carro|moto|veiculo).*financ/], desdeTexto: h => ({ v: h.montos[0], k: h.meses || undefined })
  });

  Z({
    id: 'emprestimo-pessoal', prioridad: 9, titulo: 'Empréstimo pessoal: parcela e CET', corto: 'Quanto vai pagar e a taxa verdadeira.',
    desc: 'Calcule a parcela de um empréstimo com IOF e tarifas, ou descubra a taxa escondida a partir da parcela oferecida.',
    fuentes: [G.iof], ayuda: 'O IOF (0,38 % mais 0,0082 % por dia) é somado à dívida. Se você já tem a proposta, preencha a parcela e calculamos a taxa que está pagando de verdade.',
    campos: [din('v', 'Valor que cai na conta', 5000), num('k', 'Parcelas', 24), pct('i', 'Juros ao mês', 4), din('t', 'Tarifas e seguros', 0), din('p', 'Parcela oferecida (opcional)', 0, 'Se preencher, ignoramos os juros.')],
    calcular(v) { const k = inteiro(v.k), i = pos(v.i) / 100; if (!(v.v > 0) || !k) return erro('Informe o valor e as parcelas.'); let p = v.p, f = null; if (p > 0) { if (p * k <= v.v) return erro('Com essa parcela você devolveria menos do que recebeu. Confira os dados.'); } else { f = (v.v + pos(v.t)) / (1 - U.iofCredito(1, i, k, 0.000082)); p = price(f, i, k); } const c = taxaDe(v.v, p, k); return saida('Parcela', p, [f && ['IOF', f - v.v - pos(v.t)], ['Total a pagar', p * k], ['Juros e custos', p * k - v.v], ['CET ao mês', c * 100, 'pct'], ['CET ao ano', aoAno(c), 'pct']], `Por ${$f(v.v)} você devolve <strong>${$f(p * k)}</strong> em ${k} vezes: ${$f(p * k - v.v)} a mais.`, { barra: [['Recebido', v.v, COR.a], ['Juros e custos', p * k - v.v, COR.b]] }); },
    claves: [/emprestimo|\bcet\b|credito pessoal/], desdeTexto: h => ({ v: h.montos[0], k: h.meses || undefined, i: h.pct || undefined })
  });

  Z({
    id: 'rotativo-cartao', prioridad: 9, titulo: 'Rotativo do cartão de crédito', corto: 'O custo de pagar só o mínimo da fatura.',
    desc: 'Calcule quanto sobe a dívida quando você não paga a fatura inteira e até onde ela pode chegar.',
    fuentes: [G.rot, G.iof], ayuda: 'O rotativo só pode durar até a próxima fatura; depois o banco deve oferecer parcelamento com juros menores. Juros e encargos não podem passar de 100 % da dívida original. O IOF fica fora desse limite. Confira as taxas na sua fatura.',
    campos: [din('f', 'Valor da fatura', 2000), din('p', 'Quanto vai pagar', 300), pct('i', 'Juros do rotativo ao mês', 15), num('k', 'Parcelas para quitar depois', 12), pct('ip', 'Juros do parcelamento ao mês', 9)],
    calcular(v) { const s = v.f - pos(v.p), k = Math.max(1, inteiro(v.k)); if (!(s > 0)) return erro('Se você paga a fatura inteira, não há rotativo.'); const j = s * pos(v.i) / 100, iof = s * (0.0038 + 0.000082 * 30), d = s + j, t = price(d, pos(v.ip) / 100, k) * k, lim = Math.min(t, s * 2), p = lim / k; return saida('Dívida na próxima fatura', d + iof, [['Saldo não pago', s], ['Juros de um mês', j], ['IOF', iof], [`Depois, em ${k} parcelas de`, p], ['Total pago no parcelamento', lim], ['Máximo permitido por lei', s * 2]], [`Deixar ${$f(s)} para depois custa <strong>${$f(j + iof)}</strong> já no primeiro mês.`, t > s * 2 ? 'Os juros passariam do limite legal, por isso o total para no dobro da dívida.' : 'Um empréstimo pessoal ou consignado costuma custar bem menos: compare antes de parcelar a fatura.']); },
    claves: [/rotativo|pagar o minimo|fatura do cartao|divida do cartao/], desdeTexto: h => ({ f: h.montos[0] })
  });

  Z({
    id: 'cheque-especial', prioridad: 8, titulo: 'Juros do cheque especial', corto: 'Quanto custa ficar no vermelho por alguns dias.',
    desc: 'Calcule os juros e o IOF de usar o limite do cheque especial pelos dias que você precisar.',
    fuentes: [G.chq, G.iof], ayuda: 'Os juros são limitados a 8 % ao mês para pessoa física. O IOF é de 0,38 % mais 0,0082 % por dia. Ao ano, 8 % ao mês equivale a mais de 150 %.',
    campos: [din('v', 'Valor usado', 1000), num('d', 'Dias no vermelho', 15, 'dias'), pct('i', 'Juros ao mês', 8)],
    calcular(v) { const d = inteiro(v.d); if (!(v.v > 0) || !d) return erro('Informe o valor e os dias.'); const j = v.v * (Math.pow(1 + pos(v.i) / 100, d / 30) - 1), iof = v.v * (0.0038 + 0.000082 * Math.min(365, d)); return saida('Custo total', j + iof, [['Juros', j], ['IOF', iof], ['Total para zerar', v.v + j + iof], ['Taxa equivalente ao ano', aoAno(pos(v.i) / 100), 'pct']], [`Usar ${$f(v.v)} por ${d} dias custa <strong>${$f(j + iof)}</strong>.`, v.i > 8 ? 'Atenção: o Banco Central limita os juros a 8 % ao mês.' : '']); },
    claves: [/cheque especial|vermelho|limite da conta/], desdeTexto: h => ({ v: h.montos[0], d: h.dias || undefined })
  });

  Z({
    id: 'quitacao-antecipada', prioridad: 8, titulo: 'Quitação antecipada de empréstimo', corto: 'O desconto dos juros se você pagar tudo hoje.',
    desc: 'Calcule quanto deve pagar para quitar um empréstimo ou financiamento antes do prazo e quanto economiza.',
    fuentes: [G.cdc], ayuda: 'O Código de Defesa do Consumidor garante a redução proporcional dos juros ao antecipar o pagamento, no todo ou em parte. O valor justo é o das parcelas que faltam trazidas a hoje pela taxa do contrato. Vale para parcelas fixas.',
    campos: [din('p', 'Valor da parcela', 650), num('k', 'Parcelas que faltam', 18), pct('i', 'Juros do contrato ao mês', 2.5)],
    calcular(v) { const k = inteiro(v.k), i = pos(v.i) / 100; if (!(v.p > 0) || !k) return erro('Informe a parcela e quantas faltam.'); const pv = i ? v.p * (1 - Math.pow(1 + i, -k)) / i : v.p * k; return saida('Valor para quitar hoje', pv, [['Se pagar até o fim', v.p * k], ['Economia', v.p * k - pv], ['Desconto', (1 - pv / (v.p * k)) * 100, 'pct'], ['Antecipar só a última parcela', v.p / Math.pow(1 + i, k)]], `Quitando hoje você paga <strong>${$f(pv)}</strong> e economiza ${$f(v.p * k - pv)}. Se o banco pedir mais que isso, solicite o cálculo por escrito.`); },
    claves: [/quitar|quitacao|antecipar parcela/], desdeTexto: h => ({ p: h.montos[0], k: h.meses || undefined })
  });

  Z({
    id: 'amortizacao-extra', prioridad: 8, titulo: 'Amortização extra do financiamento', corto: 'Reduzir o prazo ou a parcela? Quanto economiza.',
    desc: 'Veja quantos juros você deixa de pagar ao amortizar o financiamento com FGTS ou dinheiro, reduzindo prazo ou parcela.',
    fuentes: [F.fgts], ayuda: 'Reduzir o prazo economiza mais juros; reduzir a parcela alivia o mês. O FGTS pode ser usado a cada dois anos em imóvel do SFH. Não inclui TR nem seguros.',
    campos: [din('s', 'Saldo devedor', 250000), num('k', 'Meses que faltam', 300, 'meses'), pct('i', 'Juros ao ano', 10.5), din('x', 'Valor a amortizar', 20000), op('sis', 'Sistema', 'sac', [['sac', 'SAC'], ['price', 'Price']])],
    calcular(v) { const k = inteiro(v.k), i = aoMes(v.i), s = v.s, x = pos(v.x), S = v.sis === 'sac'; if (!(s > 0) || !k || !i) return erro('Informe o saldo, os meses e os juros.'); if (x >= s) return erro('Com esse valor você quita a dívida inteira.'); const jur = (pv, m) => S ? sac(pv, i, m).juros : price(pv, i, m) * m - pv, p0 = S ? s / k + s * i : price(s, i, k), j0 = jur(s, k); let nk, jp; if (S) { nk = (s - x) / (s / k); jp = 0; let q = s - x; while (q > 0.01) { jp += q * i; q -= s / k; } nk = Math.ceil(nk - 1e-9); } else { const e = -Math.log(1 - (s - x) * i / p0) / Math.log(1 + i); nk = Math.ceil(e - 1e-9); jp = p0 * e - (s - x); } const j2 = jur(s - x, k), p2 = S ? (s - x) / k + (s - x) * i : price(s - x, i, k); return saida('Economia reduzindo o prazo', j0 - jp, [['Meses a menos', k - nk, 'entero'], ['Economia reduzindo a parcela', j0 - j2], ['Parcela atual', p0], ['Nova parcela, se mantiver o prazo', p2], ['Juros que faltam hoje', j0]], `Reduzindo o prazo, você termina <strong>${anosTxt(k - nk)}</strong> antes e deixa de pagar ${$f(j0 - jp)} de juros. Reduzindo a parcela, ela cai ${$f(p0 - p2)} por mês.`); },
    claves: [/amortiza/], desdeTexto: h => ({ x: h.montos[0], s: h.montos[1] })
  });

  Z({
    id: 'consorcio', prioridad: 9, titulo: 'Consórcio ou financiamento?', corto: 'A parcela do consórcio e a comparação do custo.',
    desc: 'Calcule a parcela de um consórcio com taxa de administração e fundo de reserva e compare com financiar.',
    fuentes: [G.cons], ayuda: 'O consórcio não cobra juros, mas tem taxa de administração, fundo de reserva e, às vezes, seguro. A parcela é reajustada conforme o valor do bem. A contemplação é por sorteio ou lance: pode levar todo o prazo. O valor pago antes de receber o bem não rende.',
    campos: [din('c', 'Carta de crédito', 80000), num('k', 'Prazo', 72, 'meses'), pct('adm', 'Taxa de administração total', 16), pct('fr', 'Fundo de reserva', 2), pct('i', 'Juros do financiamento ao mês', 1.8)],
    calcular(v) { const k = inteiro(v.k); if (!(v.c > 0) || !k) return erro('Informe a carta e o prazo.'); const t = v.c * (1 + (pos(v.adm) + pos(v.fr)) / 100), p = t / k, f = price(v.c, pos(v.i) / 100, k); return saida('Parcela do consórcio', p, [['Total do consórcio, sem reajustes', t], ['Taxas', t - v.c], ['Parcela do financiamento', f], ['Total do financiamento', f * k], ['Diferença', f * k - t]], `O consórcio sai ${$f(f * k - t)} mais barato, mas você <strong>não sabe quando recebe</strong> o bem. O financiamento entrega na hora.`); },
    claves: [/consorcio/], desdeTexto: h => ({ c: h.montos[0], k: h.meses || undefined })
  });

  Z({
    id: 'vista-ou-parcelado', prioridad: 9, titulo: 'À vista com desconto ou parcelado?', corto: 'Compare o desconto com o rendimento do dinheiro.',
    desc: 'Descubra se vale mais pagar à vista com desconto ou parcelar sem juros e deixar o dinheiro rendendo.',
    fuentes: [G.copom], ayuda: `Traz as parcelas para o valor de hoje usando o rendimento líquido do seu dinheiro. O valor inicial, 0,85 % ao mês, é parecido com o de um CDB de 100 % do CDI depois do imposto.`,
    campos: [din('p', 'Preço parcelado, total', 1200), num('k', 'Parcelas', 10), pct('d', 'Desconto à vista', 5), pct('i', 'Rendimento do seu dinheiro ao mês', 0.85), op('q', 'Primeira parcela', '1', [['1', 'Em 30 dias'], ['0', 'No ato']])],
    calcular(v) { const k = inteiro(v.k), i = pos(v.i) / 100; if (!(v.p > 0) || !k) return erro('Informe o preço e as parcelas.'); let pv = i ? v.p / k * (1 - Math.pow(1 + i, -k)) / i : v.p; if (v.q === '0') pv *= 1 + i; const a = v.p * (1 - pos(v.d) / 100), e = (1 - pv / v.p) * 100; return saida(a <= pv ? 'Pagando à vista você ganha' : 'Parcelando você ganha', Math.abs(a - pv), [['Preço à vista', a], ['Parcelado, em dinheiro de hoje', pv], ['Desconto que empata', e, 'pct'], ['Valor da parcela', v.p / k]], `Compensa <strong>${a <= pv ? 'pagar à vista' : 'parcelar e investir a diferença'}</strong>. À vista só vale a pena com mais de ${n(e, 1)} % de desconto.`); },
    claves: [/a vista|parcelar|parcelado/], desdeTexto: h => ({ p: h.montos[0], k: h.meses || undefined, d: h.pct || undefined })
  });

  Z({
    id: 'correcao-inflacao', prioridad: 8, titulo: 'Correção de valor pela inflação', corto: 'Quanto um valor antigo ou futuro vale em dinheiro de hoje.',
    desc: 'Corrija um valor pela inflação acumulada ou veja quanto ele perderá de poder de compra nos próximos anos.',
    fuentes: [{ t: 'IBGE: IPCA', url: 'https://www.ibge.gov.br/estatisticas/economicas/precos-e-custos/9256-indice-nacional-de-precos-ao-consumidor-amplo.html' }], ayuda: `Usa uma inflação média por ano. O IPCA de 12 meses até outubro de 2026 foi de ${n(D.ipca12)} %. Para uma data exata, consulte o acumulado na calculadora do IBGE e preencha o tempo com 1 ano.`,
    campos: [din('v', 'Valor', 1000), pct('i', 'Inflação média ao ano', D.ipca12), num('a', 'Tempo', 5, 'anos'), op('q', 'Quero saber', 'c', [['c', 'Quanto seria o valor corrigido'], ['p', 'Quanto valerá no futuro']])],
    calcular(v) { if (!(v.v > 0) || !(v.a > 0)) return erro('Informe o valor e o tempo.'); const f = Math.pow(1 + pos(v.i) / 100, v.a), x = v.q === 'c' ? v.v * f : v.v / f; return saida(v.q === 'c' ? 'Valor corrigido' : 'Poder de compra', x, [['Inflação acumulada', (f - 1) * 100, 'pct'], ['Diferença', x - v.v]], v.q === 'c' ? `Para comprar o mesmo que ${$f(v.v)} compravam há ${n(v.a)} anos, hoje são necessários <strong>${$f(x)}</strong>.` : `Guardados sem render, ${$f(v.v)} comprarão daqui a ${n(v.a)} anos o que hoje custa <strong>${$f(x)}</strong>.`); },
    claves: [/inflacao|corrigir|correcao|ipca/], desdeTexto: h => ({ v: h.montos[0], a: h.anios || undefined, i: h.pct || undefined })
  });

  Z({
    id: 'boleto-atrasado', prioridad: 8, titulo: 'Boleto atrasado: multa e juros', corto: 'Quanto pagar em uma conta vencida.',
    desc: 'Calcule a multa de até 2 % e os juros de mora de um boleto, conta ou mensalidade em atraso.',
    fuentes: [G.cdc], ayuda: 'Em relações de consumo a multa é de no máximo 2 % do valor. Os juros de mora mais comuns são de 1 % ao mês, por dia de atraso. Condomínio e aluguel seguem o que está na convenção ou no contrato.',
    campos: [din('v', 'Valor do boleto', 450), dt('a', 'Vencimento', '2026-12-10'), dt('b', 'Pagamento', '2027-01-05'), pct('m', 'Multa', 2), pct('j', 'Juros ao mês', 1)],
    calcular(v) { const a = parse(v.a), b = parse(v.b); if (!(v.v > 0) || !a || !b || b < a) return erro('Confira o valor e as datas.'); const d = dias(a, b), m = d ? v.v * pos(v.m) / 100 : 0, j = v.v * pos(v.j) / 100 * d / 30; return saida('Total a pagar', v.v + m + j, [['Dias de atraso', d, 'entero'], ['Multa', m], ['Juros', j], ['Por dia a mais', v.v * pos(v.j) / 3000]], [`O atraso de ${d} dias custa <strong>${$f(m + j)}</strong>.`, v.m > 2 ? 'Atenção: em contas de consumo a multa não pode passar de 2 %.' : '']); },
    claves: [/boleto|conta (vencida|atrasada)|juros de mora/], desdeTexto: h => ({ v: h.montos[0] })
  });
})();
