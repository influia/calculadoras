/* Portugal: crédito, ahorro e inversión. Cifras compartidas en pt.js. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pt.util;
  const { $f, n, D, F, entero, pos, cuota, capital, taxaDe, anosMeses, saida, erro, R, din, num, pct, op, simNao, quando, COR } = U;
  const Z = d => R(Object.assign({ cat: 'finanzas' }, d));
  const m0 = h => h.montos[0], E = D.euribor, meses = p => Math.round(p * 12);
  const F2 = {
    bdp: { t: 'Banco de Portugal: crédito à habitação', url: 'https://clientebancario.bportugal.pt/pt-pt/credito-habitacao' },
    lim: { t: 'Banco de Portugal: limites ao crédito', url: 'https://clientebancario.bportugal.pt/pt-pt/limites-ao-credito' },
    eur: { t: 'Euribor: médias mensais', url: 'https://www.euribor-rates.eu/pt/' },
    taeg: { t: 'TAEG máximas do 1.º trimestre de 2027', url: 'https://impensavel.pt/financas/taeg-maxima-credito-2027/' },
    aforro: { t: 'IGCP: Certificados de Aforro', url: 'https://www.igcp.pt/pt/menu-lateral/particulares/' },
    todos: { t: 'Todos Contam: literacia financeira', url: 'https://www.todoscontam.pt/' }
  };
  const notaE = `Euribor média de novembro de 2026: ${n(E[3], 3)} % a 3 meses, ${n(E[6], 3)} % a 6 e ${n(E[12], 3)} % a 12.`;

  Z({
    id: 'credito-habitacao', prioridad: -3, titulo: 'Prestação do crédito à habitação', corto: 'Com a Euribor de hoje e o seu spread.',
    desc: 'Calcule a prestação do crédito à habitação em Portugal com Euribor e spread ou taxa fixa, os juros totais e o que muda se a Euribor subir.',
    fuentes: [F2.eur, F2.bdp], ayuda: `Prestações iguais durante todo o prazo. ${notaE} Na compra de habitação própria não há imposto do selo sobre os juros, mas há 0,6 % sobre o capital.`,
    campos: [din('c', 'Quanto pede', 180000), num('p', 'Prazo', 30, 'anos'), op('t', 'Taxa', '12', [['3', 'Euribor 3 meses'], ['6', 'Euribor 6 meses'], ['12', 'Euribor 12 meses'], ['fixa', 'Fixa']]), quando(pct('s', 'Spread', 0.8), v => v.t !== 'fixa'), quando(pct('f', 'Taxa fixa', 3.4), v => v.t === 'fixa'), din('seg', 'Seguros por mês', 35)],
    calcular(v) { if (!(v.c > 0 && v.p > 0)) return erro('Indique o valor e o prazo.'); const t = v.t === 'fixa' ? pos(v.f) : E[v.t] + (v.s || 0), k = meses(v.p), q = x => cuota(v.c, x / 1200, k), c = q(t); return saida('Prestação por mês', c, [['Com seguros', c + pos(v.seg)], ['Taxa anual (TAN)', t, 'pct'], ['Juros no total', c * k - v.c], ['Total a pagar ao banco', c * k], v.t !== 'fixa' && ['Se a Euribor subir 1 ponto', q(t + 1)], v.t !== 'fixa' && ['Se descer 1 ponto', q(Math.max(0, t - 1))], ['Imposto do selo do crédito (0,6 %)', v.c * 0.006]], [`Por cada 100 € emprestados devolve ${$f(c * k / v.c * 100)}.`, v.t !== 'fixa' && 'A prestação é revista a cada 3, 6 ou 12 meses, conforme o indexante.', notaE], { barra: [['Capital', v.c, COR.a], ['Juros', c * k - v.c, COR.b]] }); },
    claves: [/credito.*(habitacao|casa)|hipoteca|prestacao/], desdeTexto: h => ({ c: m0(h), p: h.anios || undefined, s: h.pct || undefined })
  });

  Z({
    id: 'quanto-posso-pedir', prioridad: 0, titulo: 'Quanto me empresta o banco', corto: 'Com as regras do Banco de Portugal.',
    desc: 'Calcule o crédito máximo para comprar casa com o seu rendimento, a sua idade e a entrada, seguindo os limites do Banco de Portugal.',
    fuentes: [F2.lim, F2.eur], ayuda: `Limites: prestações até 50 % do rendimento líquido, com a taxa a subir 1,5 pontos no teste; crédito até 90 % do valor da casa própria; prazo máximo de 40 anos até aos 30 de idade, 37 até aos 35 e 35 acima. Os jovens com garantia do Estado podem chegar a 100 %. ${notaE}`,
    campos: [din('r', 'Rendimento líquido mensal da família', 2400), din('o', 'Outras prestações por mês', 100), num('id', 'Idade do mais velho', 34, 'anos'), din('ent', 'Dinheiro para a entrada', 25000), pct('s', 'Spread', 0.8), pct('es', 'Esforço máximo que aceita', 35)],
    calcular(v) { if (!(v.r > 0 && v.id > 0)) return erro('Indique o rendimento e a idade.'); const pr = Math.min(v.id <= 30 ? 40 : v.id <= 35 ? 37 : 35, 75 - v.id); if (pr < 5) return erro('A maioria dos bancos não empresta para lá dos 75 anos.'); const t = E[12] + pos(v.s), leg = capital(pos(v.r * 0.5 - pos(v.o)), (t + 1.5) / 1200, pr * 12), seu = capital(pos(v.r * pos(v.es) / 100 - pos(v.o)), t / 1200, pr * 12), c = Math.min(leg, seu), casa = Math.min(c + pos(v.ent), pos(v.ent) / 0.1); return saida('Crédito que pode pedir', c, [['Prazo máximo', pr, 'num', 'anos'], ['Prestação', cuota(c, t / 1200, pr * 12)], ['Máximo pelas regras do Banco de Portugal', leg], ['Casa que pode comprar com a sua entrada', casa]], [c + pos(v.ent) > casa + 1 && 'A entrada é o que mais o limita: tem de pôr pelo menos 10 % do preço.', 'Guarde também dinheiro para o IMT, o selo e a escritura.', 'O banco pode emprestar menos, conforme o seu emprego e o seu histórico.']); },
    claves: [/quanto.*(pedir|empresta)|taxa de esforco/], desdeTexto: h => ({ r: m0(h) })
  });

  Z({
    id: 'revisao-euribor', prioridad: 1, titulo: 'Revisão da prestação com a Euribor', corto: 'Quanto muda a sua prestação na próxima revisão.',
    desc: 'Calcule a nova prestação da casa na próxima revisão da Euribor a partir do capital em dívida, do prazo que falta e do spread.',
    fuentes: [F2.eur, F2.bdp], ayuda: `Usa a média do mês anterior à revisão. ${notaE}`,
    campos: [din('c', 'Capital em dívida', 120000), num('p', 'Prazo que falta', 24, 'anos'), pct('s', 'Spread', 1), pct('a', 'Euribor da última revisão', 2.2), op('t', 'Indexante', '6', [['3', '3 meses'], ['6', '6 meses'], ['12', '12 meses']])],
    calcular(v) { if (!(v.c > 0 && v.p > 0)) return erro('Indique o capital e o prazo.'); const k = meses(v.p), q = e => cuota(v.c, Math.max(0, e + (v.s || 0)) / 1200, k), a = q(v.a || 0), b = q(E[v.t]); return saida('Nova prestação', b, [['Prestação atual', a], [b >= a ? 'Sobe por mês' : 'Desce por mês', Math.abs(b - a)], ['Diferença até à revisão seguinte', (b - a) * +v.t], ['Nova taxa (Euribor + spread)', E[v.t] + (v.s || 0), 'pct']], [`A Euribor a ${v.t} meses está em ${n(E[v.t], 3)} %.`, b > a && 'Se o esforço ficar pesado, o banco tem de analisar o seu pedido de renegociação sem lhe cobrar comissão.']); },
    claves: [/euribor|revisao.*prestacao/], desdeTexto: h => ({ c: m0(h), p: h.anios || undefined })
  });

  Z({
    id: 'amortizar-credito', prioridad: 2, titulo: 'Amortizar o crédito da casa', corto: 'Reduzir a prestação ou o prazo: o que poupa.',
    desc: 'Calcule quanto poupa em juros se amortizar o crédito à habitação e compare baixar a prestação com encurtar o prazo.',
    fuentes: [F2.bdp], ayuda: 'Nos créditos de taxa variável para habitação própria a comissão de amortização continua suspensa em 2027. Na taxa fixa pode ir até 2 %.',
    campos: [din('c', 'Capital em dívida', 120000), num('p', 'Prazo que falta', 25, 'anos'), pct('t', 'Taxa anual', 4.1), din('a', 'Quanto amortiza', 10000), op('tx', 'Tipo de taxa', 'var', [['var', 'Variável'], ['fix', 'Fixa']])],
    calcular(v) { if (!(v.c > 0 && v.p > 0 && v.a > 0 && v.t > 0)) return erro('Preencha os dados.'); if (v.a >= v.c) return erro('A amortização tem de ser menor do que a dívida.'); const i = v.t / 1200, k = meses(v.p), q = cuota(v.c, i, k), d = v.c - v.a, q2 = cuota(d, i, k), k2 = Math.log(q / (q - d * i)) / Math.log(1 + i), com = v.tx === 'fix' ? v.a * 0.02 : 0, J = q * k - v.c, a = J - (q2 * k - d) - com, b = J - (q * k2 - d) - com; return saida('Poupança se encurtar o prazo', b, [['Prazo que tira', anosMeses(k - k2), 'texto'], ['Poupança se baixar a prestação', a], ['Prestação atual', q], ['Prestação nova, se a baixar', q2], com > 0 && ['Comissão máxima', com]], ['Encurtar o prazo poupa mais juros; baixar a prestação dá folga todos os meses.', `Compare com o que o dinheiro lhe rende: amortizar equivale a ganhar ${n(v.t, 2)} % sem imposto e sem risco.`]); },
    claves: [/amortiza/], desdeTexto: h => ({ a: m0(h) })
  });

  Z({
    id: 'taxa-fixa-ou-variavel', prioridad: 4, titulo: 'Taxa fixa, mista ou variável', corto: 'A Euribor a partir da qual a fixa compensa.',
    desc: 'Compare a taxa fixa com a variável no crédito à habitação e descubra a que Euribor média a fixa passa a compensar.',
    fuentes: [F2.eur, F2.bdp], ayuda: `Compara o custo nos anos que indicar, com a Euribor média que espera. ${notaE}`,
    campos: [din('c', 'Quanto pede', 180000), num('p', 'Prazo', 30, 'anos'), pct('f', 'Taxa fixa', 3.4), pct('s', 'Spread da variável', 0.8), pct('e', 'Euribor média que espera', 2.8), num('a', 'Anos a comparar', 5, 'anos')],
    calcular(v) { if (!(v.c > 0 && v.p > 0 && v.a > 0)) return erro('Preencha os dados.'); const k = meses(v.p), m = Math.min(k, meses(v.a)), f = t => { const i = t / 1200, q = cuota(v.c, i, k); return { q, j: q * m - (v.c - capital(q, i, k - m)) }; }, a = f(pos(v.f)), b = f(pos(v.e) + pos(v.s)); return saida(a.j <= b.j ? 'A fixa poupa' : 'A variável poupa', Math.abs(a.j - b.j), [['Prestação com a fixa', a.q], ['Prestação com a variável', b.q], ['Juros com a fixa', a.j], ['Juros com a variável', b.j], ['Euribor em que ficam iguais', v.f - pos(v.s), 'pct']], [`A fixa compensa se a Euribor média ficar acima de ${n(v.f - pos(v.s), 2)} %.`, 'A fixa dá sossego: a prestação não muda. A mista é fixa nos primeiros anos e depois passa a variável.']); },
    claves: [/fixa.*variavel|variavel.*fixa|taxa mista/], desdeTexto: h => ({ c: m0(h) })
  });

  Z({
    id: 'credito-pessoal', prioridad: 3, titulo: 'Crédito pessoal e automóvel', corto: 'Prestação, custo total e se a TAEG é legal.',
    desc: 'Calcule a prestação de um crédito pessoal ou automóvel, a TAEG com comissões e impostos, e se passa o máximo do Banco de Portugal.',
    fuentes: [F2.taeg, { t: 'Código do Imposto do Selo', url: 'https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/selo/Pages/codigo-do-is-indice.aspx' }], ayuda: `Junta o imposto do selo: 1,76 % do capital em prazos de um ano ou mais (0,141 % por mês nos mais curtos) e 4 % sobre os juros. TAEG máximas do primeiro trimestre de 2027: ${n(D.taeg.pessoal)} % no pessoal, ${n(D.taeg.educacao)} % em educação, saúde e energia, ${n(D.taeg.autoNovo)} % em carro novo e ${n(D.taeg.autoUsado)} % em usado.`,
    campos: [din('c', 'Quanto pede', 8000), num('m', 'Prazo', 60, 'meses'), pct('t', 'Taxa anual (TAN)', 8), din('com', 'Comissões iniciais', 100), op('tipo', 'Tipo', 'pessoal', [['pessoal', 'Pessoal'], ['educacao', 'Educação, saúde ou energia'], ['autoNovo', 'Carro novo'], ['autoUsado', 'Carro usado']])],
    calcular(v) { if (!(v.c > 0 && v.m > 0)) return erro('Indique o valor e o prazo.'); const i = pos(v.t) / 1200, i2 = i * 1.04, selo = v.c * (v.m >= 12 ? 0.0176 : 0.00141 * v.m), q = cuota(v.c, i2, v.m), taeg = (Math.pow(1 + taxaDe(v.c - pos(v.com) - selo, q, v.m), 12) - 1) * 100, max = D.taeg[v.tipo], tot = q * v.m + pos(v.com) + selo; return saida('Prestação por mês', q, [['TAEG', taeg, 'pct'], ['TAEG máxima permitida', max, 'pct'], ['Total a pagar', tot], ['Custo do crédito', tot - v.c], ['Imposto do selo inicial', selo]], [taeg > max ? '<strong>Passa a TAEG máxima</strong>: confirme os dados e desconfie da proposta.' : 'Está dentro do máximo permitido.', 'Compare sempre pela TAEG, que inclui todos os custos.', 'Tem 14 dias para desistir sem dar motivos.']); },
    claves: [/credito pessoal|emprestimo|credito.*(carro|automovel)/], desdeTexto: h => ({ c: m0(h), m: h.meses || (h.anios ? h.anios * 12 : undefined), t: h.pct || undefined })
  });

  Z({
    id: 'cartao-credito', prioridad: 5, titulo: 'Dívida do cartão de crédito', corto: 'Quanto tempo demora se pagar o mínimo.',
    desc: 'Calcule quantos meses e quantos juros custa pagar uma dívida de cartão de crédito com o pagamento mínimo ou com um valor fixo.',
    fuentes: [F2.taeg], ayuda: `A TAEG máxima dos cartões no primeiro trimestre de 2027 é ${n(D.taeg.cartao)} %. Os juros pagam ainda 4 % de imposto do selo, já incluídos.`,
    campos: [din('d', 'Dívida', 2000), pct('t', 'Taxa anual (TAN)', 15), pct('mi', 'Pagamento mínimo', 5), din('f', 'Se pagar um valor fixo por mês', 150)],
    calcular(v) { if (!(v.d > 0 && v.f > 0)) return erro('Indique a dívida e o pagamento.'); const i = pos(v.t) / 1200 * 1.04, s = pag => { let d = v.d, m = 0, j = 0; while (d > 0.01 && m < 1200) { const x = d * i, p = Math.min(d + x, pag(d + x)); if (p <= x) return null; j += x; d += x - p; m++; } return { m, j }; }, a = s(() => v.f), b = s(d => Math.max(25, d * pos(v.mi) / 100)); if (!a) return erro('Com esse pagamento a dívida nunca baixa. Tem de pagar mais.'); return saida('Tempo com pagamento fixo', anosMeses(a.m), [['Juros com pagamento fixo', a.j], b && ['Tempo com o mínimo', anosMeses(b.m), 'texto'], b && ['Juros com o mínimo', b.j], b && ['Poupança', b.j - a.j]], ['O pagamento mínimo parece leve, mas prolonga a dívida durante anos.', 'Se puder, troque a dívida do cartão por um crédito pessoal mais barato.'], { f: 'texto' }); },
    claves: [/cartao/], desdeTexto: h => ({ d: m0(h), t: h.pct || undefined })
  });

  Z({
    id: 'juros-compostos', prioridad: 1, titulo: 'Juros compostos', corto: 'Quanto cresce o que poupa todos os meses.',
    desc: 'Calcule quanto terá daqui a uns anos com um valor inicial e entregas mensais, depois do imposto de 28 % e em preços de hoje.',
    fuentes: [F2.todos, F.pwcIRS], ayuda: 'Capitaliza todos os meses. O imposto de 28 % aplica-se ao ganho no fim. É uma simulação: a rentabilidade não está garantida.',
    campos: [din('i', 'Valor inicial', 5000), din('m', 'Entrega por mês', 150), pct('t', 'Rentabilidade por ano', 5), num('a', 'Anos', 20, 'anos'), pct('inf', 'Inflação por ano', 2)],
    calcular(v) { if (!(v.a > 0)) return erro('Indique os anos.'); const r = Math.pow(1 + (v.t || 0) / 100, 1 / 12) - 1, k = meses(v.a), T = pos(v.i) * Math.pow(1 + r, k) + pos(v.m) * (r ? (Math.pow(1 + r, k) - 1) / r : k), p = pos(v.i) + pos(v.m) * k, l = T - pos(T - p) * 0.28; return saida('Terá no fim', T, [['O que pôs', p], ['Ganho', T - p], ['Depois do imposto de 28 %', l], ['Em preços de hoje', l / Math.pow(1 + pos(v.inf) / 100, v.a)]], `Dos ${$f(T)}, ${$f(T - p)} vêm dos juros.`, { barra: [['O que pôs', p, COR.a], ['Ganho', pos(T - p), COR.c]] }); },
    claves: [/juros? compostos?|investir|poupar/], desdeTexto: h => ({ i: h.mensual ? 0 : m0(h), m: h.mensual ? m0(h) : undefined, a: h.anios || undefined, t: h.pct || undefined })
  });

  Z({
    id: 'deposito-prazo', prioridad: 2, titulo: 'Depósito a prazo: ganho líquido', corto: 'Os juros depois do imposto e da inflação.',
    desc: 'Calcule os juros líquidos de um depósito a prazo em Portugal, já com a retenção de 28 %, e se ganha à inflação.',
    fuentes: [F.pwcIRS, { t: 'Fundo de Garantia de Depósitos', url: 'https://www.fgd.pt/' }], ayuda: 'Os juros pagam 28 % na fonte (menos nos Açores). Os depósitos estão garantidos até 100 000 € por pessoa e por banco.',
    campos: [din('c', 'Capital', 10000), pct('t', 'Taxa anual bruta (TANB)', 2), num('m', 'Prazo', 12, 'meses'), pct('inf', 'Inflação por ano', D.inflacao)],
    calcular(v) { if (!(v.c > 0 && v.m > 0)) return erro('Indique o capital e o prazo.'); const j = v.c * pos(v.t) / 100 * v.m / 12, l = j * 0.72, perde = v.c * (Math.pow(1 + pos(v.inf) / 100, v.m / 12) - 1); return saida('Juros líquidos', l, [['Juros brutos', j], ['Imposto (28 %)', -j * 0.28], ['Taxa líquida anual', pos(v.t) * 0.72, 'pct'], ['Recebe no fim', v.c + l], [l >= perde ? 'Ganha à inflação' : 'Perde para a inflação', Math.abs(l - perde)]], [`Para empatar com a inflação precisava de uma taxa bruta de ${n(pos(v.inf) / 0.72, 2)} %.`, v.c > 1e5 && 'O que passa de 100 000 € no mesmo banco não está garantido.']); },
    claves: [/deposito|a prazo|\btanb\b/], desdeTexto: h => ({ c: m0(h), t: h.pct || undefined, m: h.meses || undefined })
  });

  const PREMIO = a => a < 1 ? 0 : a < 5 ? 0.25 : a < 9 ? 0.5 : a < 11 ? 1 : a < 13 ? 1.5 : 1.75;
  Z({
    id: 'certificados-aforro', prioridad: 0, titulo: 'Certificados de Aforro: quanto rendem', corto: 'A série F, com prémios e imposto.',
    desc: 'Calcule quanto rendem os Certificados de Aforro da série F em 2027: taxa base de 2,5 %, prémios de permanência e imposto de 28 %.',
    fuentes: [F2.aforro], ayuda: 'Série F: a taxa base segue a Euribor a 3 meses, com um máximo de 2,5 %, que é a de janeiro de 2027. Prémios: 0,25 pontos do 2.º ao 5.º ano, 0,5 do 6.º ao 9.º, 1 no 10.º e 11.º, 1,5 no 12.º e 13.º e 1,75 no 14.º e 15.º. Os juros somam-se ao capital de três em três meses, já sem imposto.',
    campos: [din('c', 'Quanto investe', 10000), num('a', 'Anos', 10, 'anos'), pct('b', 'Taxa base', D.aforro, 'Muda todos os trimestres; não passa de 2,5 %.')],
    calcular(v) { if (!(v.c >= 100)) return erro('O mínimo é 100 €.'); if (!(v.a > 0) || v.a > 15) return erro('A série F dura até 15 anos.'); let x = v.c; const b = Math.min(2.5, pos(v.b)); for (let q = 0; q < Math.round(v.a * 4); q++) x *= 1 + (b + PREMIO(Math.floor(q / 4))) / 400 * 0.72; const tx = (Math.pow(x / v.c, 1 / v.a) - 1) * 100; return saida('Terá no fim', x, [['Ganho líquido', x - v.c], ['Rendimento líquido por ano', tx, 'pct'], ['Taxa bruta no último ano', b + PREMIO(Math.ceil(v.a) - 1), 'pct'], ['Num depósito a 2 % brutos teria', v.c * Math.pow(1 + 0.02 * 0.72, v.a)]], ['Pode levantar depois dos primeiros três meses, sem perder capital.', 'O máximo é de 250 000 € por pessoa na série F. O Estado garante o capital.', 'Supõe que a taxa base não muda.']); },
    claves: [/aforro/], desdeTexto: h => ({ c: m0(h), a: h.anios || undefined })
  });

  Z({
    id: 'objetivo-poupanca', prioridad: 4, titulo: 'Quanto poupar para um objetivo', corto: 'A entrada da casa, um carro, uma viagem.',
    desc: 'Calcule quanto tem de poupar por mês para juntar um valor numa data, com juros, ou em quantos meses lá chega.',
    fuentes: [F2.todos], ayuda: 'Capitaliza todos os meses à taxa líquida que indicar.',
    campos: [din('o', 'Quanto precisa', 25000), din('t', 'Já tem', 4000), num('m', 'Em quantos meses', 48, 'meses'), pct('r', 'Rendimento líquido por ano', 1.5), din('p', 'Se só puder poupar por mês', 300)],
    calcular(v) { if (!(v.o > 0 && v.m > 0)) return erro('Indique o objetivo e o prazo.'); const i = pos(v.r) / 1200, f = pos(v.o - pos(v.t) * Math.pow(1 + i, v.m)), q = i ? f * i / (Math.pow(1 + i, v.m) - 1) : f / v.m; let s = pos(v.t), k = 0; while (v.p > 0 && s < v.o && k < 1200) { s = s * (1 + i) + v.p; k++; } return saida('Poupança por mês', q, [['Falta juntar', pos(v.o - pos(v.t))], v.p > 0 && [`Com ${$f(v.p)} por mês demora`, anosMeses(k), 'texto'], ['Por semana', q * 12 / 52]], q === 0 ? 'Com o que tem já lá chega.' : 'Programe a transferência para o dia em que recebe o salário: é a forma mais fácil de cumprir.'); },
    claves: [/juntar|objetivo|quanto poupar/], desdeTexto: h => ({ o: m0(h), m: h.meses || (h.anios ? h.anios * 12 : undefined) })
  });

  Z({
    id: 'inflacao', prioridad: 5, titulo: 'Inflação: o que o dinheiro perde', corto: 'Quanto valerá daqui a uns anos.',
    desc: 'Calcule quanto perde de valor o dinheiro parado com a inflação e quanto precisará no futuro para comprar o mesmo.',
    fuentes: [{ t: 'Inflação em Portugal: 3,4 % em novembro de 2026', url: 'https://simula.pt/artigos/inflacao-ipc/' }], ayuda: 'A inicial é a variação homóloga de novembro de 2026. A média dos últimos 12 meses foi 3,0 %.',
    campos: [din('v', 'Valor hoje', 10000), pct('i', 'Inflação por ano', 3), num('a', 'Anos', 10, 'anos')],
    calcular(v) { if (!(v.v > 0)) return erro('Indique o valor.'); const k = Math.pow(1 + (v.i || 0) / 100, pos(v.a)); return saida('Poder de compra no fim', v.v / k, [['Perde', v.v - v.v / k], ['Precisará para comprar o mesmo', v.v * k], ['Perda', (1 - 1 / k) * 100, 'pct']], `O que hoje custa ${$f(v.v)} custará ${$f(v.v * k)} dentro de ${n(pos(v.a))} anos.`); },
    claves: [/inflacao|poder de compra/], desdeTexto: h => ({ v: m0(h), i: h.pct || undefined, a: h.anios || undefined })
  });

  Z({
    id: 'orcamento-familiar', prioridad: 6, titulo: 'Orçamento familiar 50/30/20', corto: 'Quanto gastar, quanto desfrutar e quanto poupar.',
    desc: 'Divida o rendimento da família em necessidades, vontades e poupança com a regra 50/30/20 e veja onde está a gastar a mais.',
    fuentes: [F2.todos], ayuda: 'É uma regra prática: 50 % para casa, comida, transportes e contas, 30 % para o resto e 20 % para poupar ou pagar dívidas.',
    campos: [din('r', 'Rendimento líquido por mês', 1900), din('c', 'Casa (renda ou prestação)', 650), din('n', 'Comida, transportes e contas', 600), din('l', 'Lazer, compras e subscrições', 350)],
    calcular(v) { if (!(v.r > 0)) return erro('Indique o rendimento.'); const nec = pos(v.c) + pos(v.n), s = v.r - nec - pos(v.l); return saida(s >= 0 ? 'Sobra por mês' : 'Falta por mês', Math.abs(s), [['Necessidades: gasta', nec / v.r * 100, 'pct'], ['Lazer: gasta', pos(v.l) / v.r * 100, 'pct'], ['Poupança possível', s / v.r * 100, 'pct'], ['Referência para necessidades (50 %)', v.r * 0.5], ['Referência para lazer (30 %)', v.r * 0.3], ['Referência para poupar (20 %)', v.r * 0.2], ['Casa sobre o rendimento', pos(v.c) / v.r * 100, 'pct']], [v.c / v.r > 0.35 && 'A casa leva mais de 35 % do rendimento: é o gasto que mais aperta.', s < v.r * 0.2 && `Para chegar aos 20 % faltam ${$f(v.r * 0.2 - s)}.`], { barra: [['Necessidades', nec, COR.a], ['Lazer', pos(v.l), COR.c], ['Poupança', pos(s), COR.d]] }); },
    claves: [/orcamento|50.?30.?20/], desdeTexto: h => ({ r: m0(h) })
  });

  Z({
    id: 'fundo-emergencia', prioridad: 7, titulo: 'Fundo de emergência', corto: 'Quanto guardar e em quanto tempo.',
    desc: 'Calcule o seu fundo de emergência conforme as despesas e a estabilidade do emprego, e em quantos meses o consegue juntar.',
    fuentes: [F2.todos], ayuda: 'Referência habitual: três meses de despesas com emprego estável, seis com filhos ou um só rendimento, e nove a doze a recibos verdes.',
    campos: [din('g', 'Despesas indispensáveis por mês', 1100), op('s', 'A sua situação', '3', [['3', 'Emprego estável, sem filhos'], ['6', 'Com filhos ou um só rendimento'], ['9', 'Recibos verdes ou rendimentos irregulares']]), din('t', 'Já tem', 800), din('p', 'Pode poupar por mês', 150)],
    calcular(v) { if (!(v.g > 0)) return erro('Indique as despesas.'); const o = v.g * +v.s, f = pos(o - pos(v.t)); return saida('Fundo recomendado', o, [['Falta juntar', f], ['Hoje aguenta', `${n(pos(v.t) / v.g, 1)} meses`, 'texto'], v.p > 0 && ['Tempo para o completar', anosMeses(Math.ceil(f / v.p)), 'texto']], 'Guarde-o num sítio de onde o possa tirar em poucos dias, sem risco: uma conta à parte ou Certificados de Aforro.'); },
    claves: [/fundo de emergencia|imprevisto/], desdeTexto: h => ({ g: m0(h) })
  });
})();
