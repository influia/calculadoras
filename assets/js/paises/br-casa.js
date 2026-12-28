/* Brasil: casa, carro, família e datas. Usa os valores de br.js. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.br.util;
  const { $f, n, D, F, inss, irrf, liquido, inteiro, parse, mais, dias, data, feriados, pontos, saida, erro, R, din, num, pct, op, dt, simNao, COR } = U;
  const G = {
    aneel: { t: 'Aneel: bandeiras tarifárias', url: 'https://www.gov.br/aneel/pt-br/assuntos/tarifas/bandeiras-tarifarias' },
    ctb: { t: 'Código de Trânsito Brasileiro', url: 'https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm' },
    inq: { t: 'Lei 8.245/1991 (Lei do Inquilinato)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l8245.htm' },
    cc: { t: 'Código Civil', url: 'https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm' },
    cpc: { t: 'Código de Processo Civil, arts. 219, 220 e 224', url: 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13105.htm' },
    fer: { t: 'Lei 14.759/2023 e Lei 662/1949 (feriados)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2023/lei/l14759.htm' }
  };
  const H = d => R(Object.assign({ cat: 'hogar' }, d)), DT = d => R(Object.assign({ cat: 'fechas' }, d));
  const pos = x => Math.max(0, x || 0);
  const chave = d => d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate();
  const memo = {}, setF = (y, p) => memo[y + (p || '')] || (memo[y + (p || '')] = new Set(feriados(y).concat(p ? pontos(y) : []).map(x => chave(x[0]))));
  const util = (d, p) => d.getDay() % 6 !== 0 && !setF(d.getFullYear(), p).has(chave(d));

  const BAND = { verde: 0, amarela: 1.885, v1: 4.463, v2: 7.877 };
  H({
    id: 'conta-de-luz', prioridad: 9, titulo: 'Calculadora da conta de luz', corto: 'Consumo, bandeira tarifária e iluminação pública.',
    desc: 'Estime a conta de luz do mês com a tarifa da sua distribuidora e o acréscimo da bandeira amarela ou vermelha.',
    fuentes: [G.aneel], ayuda: 'A cada 100 kWh a bandeira amarela soma R$ 1,885, a vermelha 1 R$ 4,463 e a vermelha 2 R$ 7,877, antes dos impostos. Em janeiro de 2027 a bandeira é verde. Use a tarifa com impostos da sua conta: divida o valor da energia pelos kWh.',
    campos: [num('k', 'Consumo do mês', 200, 'kWh'), num('t', 'Tarifa com impostos por kWh', 0.95, 'R$'), op('b', 'Bandeira', 'verde', [['verde', 'Verde'], ['amarela', 'Amarela'], ['v1', 'Vermelha 1'], ['v2', 'Vermelha 2']]), din('ip', 'Iluminação pública', 15), pct('ic', 'Impostos sobre a bandeira', 25)],
    calcular(v) { if (!(v.k > 0) || !(v.t > 0)) return erro('Informe o consumo e a tarifa.'); const e = v.k * v.t, b = x => v.k / 100 * BAND[x] / (1 - Math.min(90, pos(v.ic)) / 100), t = e + b(v.b) + pos(v.ip); return saida('Conta estimada', t, [['Energia', e], ['Bandeira', b(v.b)], ['Iluminação pública', pos(v.ip)], ['Se fosse vermelha 2', e + b('v2') + pos(v.ip)], ['Por dia', t / 30]], `Você pagaria cerca de <strong>${$f(t)}</strong>. Cortar 10 % do consumo economiza ${$f((e + b(v.b)) * 0.1)} por mês.`); },
    claves: [/conta de luz|energia eletrica|\bkwh\b|bandeira/], desdeTexto: () => ({})
  });

  H({
    id: 'consumo-aparelho', prioridad: 8, titulo: 'Quanto gasta um aparelho elétrico', corto: 'Chuveiro, ar-condicionado, geladeira: o custo por mês.',
    desc: 'Calcule quanto um aparelho consome por mês e quanto pesa na conta de luz.',
    fuentes: [G.aneel], ayuda: 'kWh = potência em watts ÷ 1.000 × horas. Aparelhos com termostato, como geladeira e ar-condicionado, não trabalham o tempo todo: por isso as horas da lista já são equivalentes. A potência exata está na etiqueta.',
    campos: [op('a', 'Aparelho', '5500', [['5500', 'Chuveiro elétrico (5.500 W)'], ['1000', 'Ar-condicionado de 9.000 BTU (1.000 W)'], ['150', 'Geladeira (150 W)'], ['1200', 'Ferro, airfryer ou micro-ondas (1.200 W)'], ['100', 'Televisão (100 W)'], ['80', 'Ventilador (80 W)'], ['0', 'Outro']]), num('w', 'Potência, se for outro', 0, 'W'), num('h', 'Horas por dia', 0.5, 'horas'), num('d', 'Dias por mês', 30, 'dias'), num('t', 'Tarifa por kWh', 0.95, 'R$')],
    calcular(v) { const w = +v.a || pos(v.w), k = w / 1000 * pos(v.h) * pos(v.d); if (!k || !(v.t > 0)) return erro('Informe a potência, o tempo de uso e a tarifa.'); return saida('Custo por mês', k * v.t, [['Consumo', k, 'num', 'kWh'], ['Por hora de uso', w / 1000 * v.t], ['Por ano', k * v.t * 12]], `O aparelho gasta ${n(k, 1)} kWh por mês, ou <strong>${$f(k * v.t)}</strong>. ${v.a === '5500' ? `Cinco minutos a menos de banho por dia economizam ${$f(5.5 * 5 / 60 * 30 * v.t)} por mês.` : ''}`); },
    claves: [/chuveiro|ar ?-? ?condicionado|geladeira|aparelho/], desdeTexto: h => ({ a: /ar ?-? ?cond/.test(h.texto) ? '1000' : /gelad/.test(h.texto) ? '150' : undefined, h: h.horas || undefined })
  });

  H({
    id: 'etanol-ou-gasolina', prioridad: 9, titulo: 'Etanol ou gasolina?', corto: 'Qual combustível compensa hoje no seu carro.',
    desc: 'Compare o preço do etanol e da gasolina com o consumo do seu carro e veja quanto economiza por tanque.',
    fuentes: [], ayuda: 'A regra dos 70 % é uma média. Com o consumo real do seu carro (na etiqueta do Inmetro ou no painel) a conta é mais certa: o que importa é quanto custa cada quilômetro.',
    campos: [num('e', 'Preço do etanol por litro', 4.3, 'R$'), num('g', 'Preço da gasolina por litro', 6.2, 'R$'), num('ce', 'Consumo com etanol', 8.5, 'km/l'), num('cg', 'Consumo com gasolina', 12, 'km/l'), num('km', 'Quilômetros por mês', 1000, 'km')],
    calcular(v) { if (!(v.e > 0 && v.g > 0 && v.ce > 0 && v.cg > 0)) return erro('Informe os preços e o consumo.'); const a = v.e / v.ce, b = v.g / v.cg, x = Math.abs(a - b) * pos(v.km), lim = v.ce / v.cg * 100; return saida('Compensa abastecer com', a < b ? 'Etanol' : 'Gasolina', [['Etanol por km', a], ['Gasolina por km', b], ['Relação de preços', v.e / v.g * 100, 'pct'], ['Limite para o seu carro', lim, 'pct'], ['Economia por mês', x]], `Com <strong>${a < b ? 'etanol' : 'gasolina'}</strong> você economiza ${$f(x)} por mês. O etanol compensa até ${$f(v.g * lim / 100)} por litro.`, { f: 'texto' }); },
    claves: [/etanol|alcool|gasolina/], desdeTexto: h => { const p = h.montos.filter(x => x > 2 && x < 15).sort((a, b) => a - b); return { e: p.length > 1 ? p[0] : undefined, g: p[1] }; }
  });

  H({
    id: 'multa-transito', prioridad: 9, titulo: 'Valor de multa de trânsito e pontos', corto: 'Quanto custa, com desconto, e os pontos na CNH.',
    desc: 'Veja o valor da multa, os pontos e o desconto de 20 % ou 40 %, e quanto falta para a suspensão da CNH.',
    fuentes: [G.ctb], ayuda: 'Leve R$ 88,38 (3 pontos), média R$ 130,16 (4), grave R$ 195,23 (5) e gravíssima R$ 293,47 (7). Algumas gravíssimas são multiplicadas. Desconto de 20 % até o vencimento, ou 40 % pelo SNE sem recorrer. O limite em 12 meses é de 40 pontos sem gravíssima, 30 com uma e 20 com duas; para motorista profissional, sempre 40.',
    campos: [op('g', 'Gravidade', '195.23', [['88.38', 'Leve'], ['130.16', 'Média'], ['195.23', 'Grave'], ['293.47', 'Gravíssima']]), op('x', 'Multiplicador (só gravíssimas)', '1', [['1', 'Nenhum'], ['2', '2 vezes'], ['3', '3 vezes (velocidade 50 % acima)'], ['5', '5 vezes'], ['10', '10 vezes (álcool, racha)'], ['20', '20 vezes']]), num('p', 'Pontos que já tem', 7), num('gg', 'Gravíssimas nos últimos 12 meses, com esta', 1)],
    calcular(v) { const b = +v.g, gr = b === 293.47, m = b * (gr ? +v.x : 1), pt = { 88.38: 3, 130.16: 4, 195.23: 5, 293.47: 7 }[b], t = inteiro(v.p) + pt, k = Math.max(gr ? 1 : 0, inteiro(v.gg)), lim = k >= 2 ? 20 : k === 1 ? 30 : 40; return saida('Valor da multa', m, [['Com 20 % de desconto, até o vencimento', m * 0.8], ['Com 40 %, pelo SNE e sem recorrer', m * 0.6], ['Pontos desta multa', pt, 'entero'], ['Total de pontos', t, 'entero'], ['Limite antes da suspensão', lim, 'entero']], [`Você paga <strong>${$f(m * 0.6)}</strong> se aderir ao SNE e abrir mão do recurso.`, t >= lim ? 'Você chegou ao limite: pode ser aberto um processo de suspensão da CNH.' : `Faltam ${lim - t} pontos para o limite.`, gr && +v.x >= 10 ? 'Infrações como dirigir depois de beber suspendem a CNH diretamente, sem contar pontos.' : '']); },
    claves: [/multa .*(transito|velocidade|cnh)|pontos na (cnh|carteira)/], desdeTexto: () => ({})
  });

  H({
    id: 'custo-mensal-carro', prioridad: 8, titulo: 'Quanto custa manter um carro por mês', corto: 'IPVA, seguro, combustível, manutenção e desvalorização.',
    desc: 'Some todos os gastos do carro, inclusive os que não aparecem todo mês, e compare com aplicativos.',
    fuentes: [], ayuda: 'O IPVA e o seguro são divididos por 12. A desvalorização costuma ser o gasto maior e quase ninguém conta: de 8 % a 15 % ao ano. Veja a alíquota do IPVA na página do seu estado.',
    campos: [din('v', 'Valor do carro', 60000), pct('ip', 'IPVA', 4), din('s', 'Seguro por ano', 3000), num('km', 'Quilômetros por mês', 1000, 'km'), num('c', 'Consumo', 11, 'km/l'), num('g', 'Combustível por litro', 6.2, 'R$'), din('m', 'Manutenção, pneus e lavagem por mês', 250), din('e', 'Estacionamento e pedágio por mês', 150), pct('d', 'Desvalorização ao ano', 10)],
    calcular(v) { if (!(v.v > 0) || !(v.c > 0)) return erro('Informe o valor do carro e o consumo.'); const a = [['IPVA', v.v * pos(v.ip) / 1200], ['Seguro', pos(v.s) / 12], ['Combustível', pos(v.km) / v.c * pos(v.g)], ['Manutenção', pos(v.m)], ['Estacionamento e pedágio', pos(v.e)], ['Desvalorização', v.v * pos(v.d) / 1200]], t = a.reduce((x, y) => x + y[1], 0); return saida('Custo por mês', t, [...a, v.km > 0 && ['Custo por quilômetro', t / v.km]], `Seu carro custa <strong>${$f(t)}</strong> por mês, ou ${$f(t * 12)} por ano.`, { barra: [['Combustível', a[2][1], COR.b], ['Desvalorização', a[5][1], COR.c], ['IPVA e seguro', a[0][1] + a[1][1], COR.a], ['Outros', a[3][1] + a[4][1], COR.d]] }); },
    claves: [/manter .*carro|custo .*carro|gasto .*carro/], desdeTexto: h => ({ v: h.montos[0] })
  });

  H({
    id: 'pensao-alimenticia', prioridad: 9, titulo: 'Calculadora de pensão alimentícia', corto: 'O valor por percentual do salário ou do mínimo.',
    desc: 'Calcule a pensão alimentícia sobre o salário líquido, o bruto ou o salário mínimo, por filho.',
    fuentes: [G.cc, F.sm, F.inss], ayuda: `A lei não fixa percentual: o juiz pesa a necessidade do filho e a possibilidade de quem paga. O "30 %" é costume, não regra. Se a base é o salário mínimo, o valor sobe quando ele sobe (${$f(D.sm)} em 2027). Em geral incide também sobre o 13º e o terço de férias.`,
    campos: [din('s', 'Salário bruto de quem paga', 4000), op('b', 'Base definida', 'liq', [['liq', 'Salário líquido (bruto − INSS − IR)'], ['bru', 'Salário bruto'], ['sm', 'Salário mínimo']]), pct('p', 'Percentual', 30), num('f', 'Filhos', 1)],
    calcular(v) { const k = Math.max(1, inteiro(v.f)); if (!(v.p > 0) || (v.b !== 'sm' && !(v.s > 0))) return erro('Informe o salário e o percentual.'); const base = v.b === 'sm' ? D.sm : v.b === 'bru' ? v.s : liquido(v.s).liquido, x = base * v.p / 100, l = v.s > 0 ? liquido(v.s).liquido : 0; return saida('Pensão por mês', x, [['Base de cálculo', base], k > 1 && ['Por filho', x / k], l && ['Sobra para quem paga', l - x], ['Com 13º, por ano', x * 13]], [`A pensão seria de <strong>${$f(x)}</strong> por mês.`, l && x > l / 2 ? 'Passa da metade do líquido: em desconto em folha esse costuma ser o limite, mesmo com atrasados.' : 'Quem recebe a pensão não paga Imposto de Renda sobre ela.']); },
    claves: [/pensao aliment|alimentos/], desdeTexto: h => ({ s: h.montos[0], f: h.hijos || undefined, p: h.pct || undefined })
  });

  H({
    id: 'partilha-heranca', prioridad: 9, titulo: 'Partilha de herança entre cônjuge e filhos', corto: 'Meação, herança e a parte de cada um.',
    desc: 'Calcule a parte do cônjuge e de cada filho na herança conforme o regime de casamento, sem testamento.',
    fuentes: [G.cc], ayuda: 'Regras do Código Civil em vigor em dezembro de 2026, com cônjuge ou companheiro e filhos. Bens comuns são os comprados durante o casamento; particulares, os anteriores, herdados ou doados. Quando o cônjuge concorre só com filhos comuns do casal, recebe pelo menos 1/4. Testamento, dívidas e doações em vida mudam a conta. O imposto (ITCMD) está na página de cada estado.',
    campos: [op('r', 'Regime', 'par', [['par', 'Comunhão parcial ou união estável'], ['uni', 'Comunhão universal'], ['sep', 'Separação convencional (com pacto)'], ['obr', 'Separação obrigatória'], ['nao', 'Sem cônjuge']]), din('co', 'Bens comuns do casal', 500000), din('pa', 'Bens particulares do falecido', 200000), num('f', 'Filhos', 2), simNao('c', 'Todos são filhos do casal?', 'sim')],
    calcular(v) {
      const k = inteiro(v.f), co = pos(v.co), pa = pos(v.pa); if (!k) return erro('Esta conta é para quem deixou filhos. Sem filhos, herdam o cônjuge e os pais, com outras frações.'); if (!(co + pa)) return erro('Informe os bens.');
      const casado = v.r !== 'nao', mea = v.r === 'par' ? co / 2 : v.r === 'uni' ? (co + pa) / 2 : v.r === 'obr' ? co / 2 : v.r === 'sep' ? co / 2 : 0, her = co + pa - mea, base = v.r === 'par' ? pa : v.r === 'sep' ? her : 0;
      const fr = casado && base ? (v.c === 'sim' ? Math.max(0.25, 1 / (k + 1)) : 1 / (k + 1)) : 0, hc = base * fr, filho = (her - hc) / k;
      return saida('Cada filho recebe', filho, [casado && ['Meação do cônjuge (já era dele)', mea], ['Herança a dividir', her], casado && ['Herança do cônjuge', hc], casado && ['Total do cônjuge', mea + hc]], [`Cada um dos ${k} filhos recebe <strong>${$f(filho)}</strong>${casado ? ` e o cônjuge fica com ${$f(mea + hc)}` : ''}.`, v.r === 'uni' || v.r === 'obr' ? 'Nesse regime o cônjuge não concorre com os filhos na herança, mas mantém a meação e o direito de morar na casa da família.' : '', v.r === 'sep' && co ? 'Na separação total não há bens comuns por lei: consideramos o valor informado como bens em nome dos dois, metade de cada um.' : '']);
    },
    claves: [/heranca|partilha|inventario|herdeiro/], desdeTexto: h => ({ co: h.montos[0], f: h.hijos || undefined })
  });

  H({
    id: 'custo-inventario', prioridad: 8, titulo: 'Quanto custa um inventário', corto: 'Imposto, cartório, advogado e registro.',
    desc: 'Estime os gastos do inventário: ITCMD, custas ou cartório, honorários do advogado e registro dos imóveis.',
    fuentes: [G.cc, { t: 'Lei 11.441/2007 (inventário em cartório)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2007/lei/l11441.htm' }], ayuda: 'O ITCMD vai de 2 % a 8 % conforme o estado: calcule o seu na página do estado e copie a alíquota. Cartório e honorários são estimativas: as tabelas mudam por estado. O prazo para abrir é de 2 meses; depois, muitos estados cobram multa.',
    campos: [din('b', 'Valor dos bens a inventariar', 600000, 'Sem a metade que já é do cônjuge.'), pct('i', 'ITCMD do seu estado', 4), pct('a', 'Honorários do advogado', 6), pct('c', 'Cartório ou custas judiciais', 1), pct('r', 'Registro dos imóveis', 0.7)],
    calcular(v) { if (!(v.b > 0)) return erro('Informe o valor dos bens.'); const x = k => v.b * pos(v[k]) / 100, t = x('i') + x('a') + x('c') + x('r'); return saida('Custo estimado', t, [['ITCMD', x('i')], ['Advogado', x('a')], ['Cartório ou custas', x('c')], ['Registro', x('r')], ['Sobre o valor dos bens', t / v.b * 100, 'pct']], `Reserve cerca de <strong>${$f(t)}</strong>. Com todos os herdeiros de acordo, o inventário pode ser feito em cartório, mais rápido, sempre com advogado.`); },
    claves: [/custo .*inventario|quanto custa .*inventario/], desdeTexto: h => ({ b: h.montos[0] })
  });

  H({
    id: 'reajuste-aluguel', prioridad: 9, titulo: 'Reajuste de aluguel pelo IGP-M ou IPCA', corto: 'O novo valor e a diferença entre os índices.',
    desc: 'Calcule o aluguel reajustado pelo índice do contrato e compare IGP-M e IPCA para negociar.',
    fuentes: [G.inq, { t: 'FGV: IGP-M', url: 'https://portalibre.fgv.br/igp-m' }], ayuda: `O reajuste só pode ser anual e pelo índice do contrato. Em 12 meses, o IGP-M acumulou ${n(D.igpm12)} % (até novembro de 2026) e o IPCA ${n(D.ipca12)} % (até outubro). Se o índice é negativo, o contrato costuma manter o valor.`,
    campos: [din('a', 'Aluguel atual', 2000), op('i', 'Índice', 'igpm', [['igpm', `IGP-M (${n(D.igpm12)} %)`], ['ipca', `IPCA (${n(D.ipca12)} %)`], ['x', 'Outro percentual']]), pct('p', 'Percentual, se for outro', 5)],
    calcular(v) { if (!(v.a > 0)) return erro('Informe o aluguel.'); const p = v.i === 'igpm' ? D.igpm12 : v.i === 'ipca' ? D.ipca12 : v.p || 0, x = v.a * (1 + p / 100); return saida('Novo aluguel', x, [['Aumento por mês', x - v.a], ['Aumento em um ano', (x - v.a) * 12], ['Pelo IGP-M', v.a * (1 + D.igpm12 / 100)], ['Pelo IPCA', v.a * (1 + D.ipca12 / 100)]], `Com ${n(p)} % de reajuste, o aluguel passa de ${$f(v.a)} para <strong>${$f(x)}</strong>.`); },
    claves: [/(reajuste|aumento) .*aluguel|aluguel .*(reajuste|aumento|igp)|igp ?-? ?m/], desdeTexto: h => ({ a: h.montos[0], p: h.pct || undefined, i: h.pct ? 'x' : undefined })
  });

  H({
    id: 'multa-rescisao-aluguel', prioridad: 9, titulo: 'Multa por sair do aluguel antes do prazo', corto: 'O valor proporcional ao tempo que falta.',
    desc: 'Calcule a multa proporcional por devolver o imóvel alugado antes do fim do contrato.',
    fuentes: [G.inq], ayuda: 'A multa é proporcional ao tempo que falta (art. 4º da Lei do Inquilinato): multa do contrato × meses restantes ÷ meses do contrato. Não há multa se o seu empregador transferiu você para outra cidade e você avisou com 30 dias, nem depois do prazo do contrato, com aviso de 30 dias.',
    campos: [din('a', 'Aluguel', 1800), num('m', 'Multa do contrato', 3, 'aluguéis'), num('t', 'Prazo do contrato', 30, 'meses'), num('c', 'Meses já cumpridos', 14, 'meses')],
    calcular(v) { if (!(v.a > 0) || !(v.t > 0) || !(v.m > 0)) return erro('Informe o aluguel, a multa e o prazo.'); const r = Math.max(0, v.t - pos(v.c)), x = v.a * v.m * r / v.t; return saida('Multa a pagar', x, [['Multa cheia do contrato', v.a * v.m], ['Meses que faltam', r, 'num'], ['Em aluguéis', x / v.a, 'num']], r ? `Você deve <strong>${$f(x)}</strong>, não a multa cheia. Algumas cláusulas liberam a saída sem multa depois de 12 meses: confira o contrato.` : 'O prazo terminou: <strong>não há multa</strong>, só o aviso de 30 dias.'); },
    claves: [/multa .*aluguel|aluguel .*(multa|sair|rescis)|devolver .*imovel/], desdeTexto: h => ({ a: h.montos[0] })
  });

  DT({
    id: 'dias-uteis', prioridad: 9, titulo: 'Calculadora de dias úteis no Brasil', corto: 'Dias úteis entre datas ou a data final.',
    desc: 'Conte os dias úteis entre duas datas ou some dias úteis a uma data, com os feriados nacionais.',
    fuentes: [G.fer], ayuda: 'Desconta sábados, domingos e os feriados nacionais, inclusive a Sexta-feira Santa e 20 de novembro. Carnaval e Corpus Christi são ponto facultativo: você escolhe. Feriados estaduais e municipais não entram.',
    campos: [dt('a', 'Data inicial', '2027-01-04'), op('q', 'Quero', 'e', [['e', 'Contar até outra data'], ['s', 'Somar dias úteis']]), dt('b', 'Data final', '2027-02-26'), num('k', 'Dias úteis para somar', 10, 'dias'), simNao('p', 'Carnaval e Corpus Christi não contam?', 'sim')],
    calcular(v) { const a = parse(v.a), b = parse(v.b), p = v.p === 'sim'; if (!a) return erro('Informe a data inicial.'); if (v.q === 's') { let k = inteiro(v.k), d = a; if (!k || k > 5000) return erro('Informe quantos dias somar, até 5.000.'); while (k) { d = mais(d, 1); if (util(d, p)) k--; } return saida('Data final', data(d), [['Dias corridos', dias(a, d), 'entero'], ['Dia da semana', d.toLocaleDateString('pt-BR', { weekday: 'long' }), 'texto']], `Somando ${inteiro(v.k)} dias úteis a ${data(a)}, sem contar o dia inicial, chegamos a <strong>${data(d)}</strong>.`, { f: 'texto' }); } if (!b || b < a || dias(a, b) > 20000) return erro('A data final deve ser depois da inicial.'); let u = 0, f = 0; for (let d = a; d <= b; d = mais(d, 1)) { if (util(d, p)) u++; else if (d.getDay() % 6) f++; } return saida('Dias úteis', u, [['Dias corridos', dias(a, b) + 1, 'entero'], ['Feriados em dia de semana', f, 'entero'], ['Fins de semana', dias(a, b) + 1 - u - f, 'entero']], `De ${data(a)} a ${data(b)}, contando os dois dias, há <strong>${u} dias úteis</strong>.`, { f: 'entero' }); },
    claves: [/dias uteis/], desdeTexto: h => h.dias ? { k: h.dias, q: 's' } : {}
  });

  DT({
    id: 'prazo-processual', prioridad: 9, titulo: 'Calculadora de prazo processual (CPC)', corto: 'O último dia do prazo em dias úteis, com recesso.',
    desc: 'Calcule o fim de um prazo processual em dias úteis pelo CPC, com o recesso de 20 de dezembro a 20 de janeiro.',
    fuentes: [G.cpc, G.fer], ayuda: 'Prazos em dias úteis, sem contar o dia do começo e contando o do fim. A publicação é o primeiro dia útil depois da disponibilização no Diário. De 20/12 a 20/1 os prazos ficam suspensos. Carnaval, Corpus Christi, feriados do estado e da cidade e suspensões do tribunal: some-os no campo próprio.',
    campos: [dt('a', 'Disponibilização no Diário de Justiça', '2027-02-15'), num('k', 'Prazo', 15, 'dias úteis'), simNao('dob', 'Prazo em dobro? (Fazenda, Defensoria, MP)'), num('x', 'Dias sem expediente a somar', 0, 'dias')],
    calcular(v) { const a = parse(v.a), k = inteiro(v.k) * (v.dob === 'sim' ? 2 : 1) + inteiro(v.x); if (!a || !k || k > 1000) return erro('Informe a data e o prazo.'); const rec = d => (d.getMonth() === 11 && d.getDate() >= 20) || (d.getMonth() === 0 && d.getDate() <= 20); let p = mais(a, 1); while (!util(p)) p = mais(p, 1); let d = p, c = 0, ini = null; while (c < k) { d = mais(d, 1); if (util(d) && !rec(d)) { c++; ini = ini || d; } } return saida('Último dia do prazo', data(d), [['Data da publicação', data(p), 'texto'], ['Primeiro dia contado', data(ini), 'texto'], ['Dias úteis contados', k, 'entero'], ['Dias corridos desde a publicação', dias(p, d), 'entero']], `O prazo termina em <strong>${data(d)}</strong>. Confira sempre os feriados locais e as suspensões no site do tribunal.`, { f: 'texto' }); },
    claves: [/prazo processual|\bcpc\b|prazo .*dias uteis|contestacao|apelacao/], desdeTexto: h => ({ k: h.dias || undefined })
  });

  DT({
    id: 'feriados', prioridad: 8, titulo: 'Feriados nacionais e próximos feriadões', corto: 'A lista do ano e quantos caem em dia de semana.',
    desc: 'Veja os feriados nacionais de qualquer ano, o dia da semana de cada um e o próximo feriado prolongado.',
    fuentes: [G.fer], ayuda: 'São dez feriados nacionais, com a Sexta-feira Santa e a Consciência Negra (20 de novembro). Carnaval e Corpus Christi são ponto facultativo: em muitas cidades e estados há lei própria.',
    campos: [num('y', 'Ano', 2027), simNao('p', 'Incluir Carnaval e Corpus Christi?', 'sim')],
    calcular(v) { const y = inteiro(v.y); if (y < 2024 || y > 2100) return erro('Informe um ano entre 2024 e 2100.'); const l = feriados(y).concat(v.p === 'sim' ? pontos(y) : []).sort((a, b) => a[0] - b[0]), s = l.filter(x => x[0].getDay() % 6), pr = s.filter(x => [1, 5].includes(x[0].getDay())).length; return saida('Feriados em dia de semana', s.length, l.map(([d, t]) => [t, d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' }), 'texto']), `Em ${y}, <strong>${s.length}</strong> das ${l.length} datas caem de segunda a sexta, e ${pr} delas emendam com o fim de semana.`, { f: 'entero' }); },
    claves: [/feriad/], desdeTexto: () => ({})
  });
})();
