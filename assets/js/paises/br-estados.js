/* Brasil: calculadoras de cada estado (IPVA e ITCMD) e as nacionais que dependem do estado (ICMS, comparador de IPVA,
   piso regional). Os valores ficam em br-estados-dados.js. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.br.util, Z = C.zonas.br;
  const { $f, n, D, porFaixas, inteiro, saida, erro, R, din, num, pct, op, simNao, COR } = U;
  const normal = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const claves = (p, re) => { const nome = new RegExp('\\b' + normal(p.nombre).replace(/ /g, '[ -]') + '\\b'); return [{ test: t => { const x = normal(t); return re.test(x) && nome.test(x) && !(p.id === 'mato-grosso' && /mato grosso do sul/.test(x)) && !(p.id === 'para' && !/\b(no|do) para\b/.test(x)); } }]; };
  const registrar = (p, id, d) => { R(Object.assign({ provincia: p, prioridad: 20, cat: 'impuestos' }, d, { id: p.id + '/' + id })); p.calcs.push('br/' + p.id + '/' + id); };
  const FI = { t: 'Alíquotas e descontos do IPVA 2027 por estado', url: 'https://guiadacotacao.com.br/ipva' }, FI2 = { t: 'Alíquotas do IPVA por estado', url: 'https://simularipva.com.br/aliquotas-ipva' };
  const FS = { t: 'Senado: Resolução 22/1989 e 9/1992', url: 'https://www2.camara.leg.br/legin/fed/ressen/1992/resolucao-9-5-maio-1992-451294-publicacaooriginal-1-pl.html' };
  const FG = { t: 'Alíquotas internas de ICMS 2026 e 2027', url: 'https://scholante.com/tabela-icms-2026-2027-aliquotas-por-estado/' };

  /* Alíquota do IPVA de um tipo de veículo para um valor */
  Z.aliqIpva = (t, v) => Array.isArray(t[2]) ? t[2].find(f => v <= f[0])[1] : t[2];
  const carro = Z.carro = (p, v) => Z.aliqIpva(p.ipva.tipos[0], v || 60000);
  const faixaTxt = a => Array.isArray(a) ? a.map(([lim, x], i, l) => lim === Infinity ? `${n(x)}% acima de ${$f(l[i - 1][0])}` : `${n(x)}% até ${$f(lim)}`).join(' e ') : `${n(a)}%`;
  Z.faixaTxt = faixaTxt;

  function ipva(p) {
    const i = p.ipva, exemplo = 60000;
    registrar(p, 'ipva', {
      titulo: `IPVA 2027 ${p.em}: calculadora`, tituloCorto: 'IPVA 2027', corto: `Carro a partir de ${n(Math.min(...i.tipos.filter(t => /^carro/.test(t[0])).map(t => Z.aliqIpva(t, 0))))}%. Veja o valor e as isenções.`,
      desc: `Calcule o IPVA 2027 ${p.de} com o valor do veículo na tabela Fipe, o tipo e o ano de fabricação${i.desc ? `, com desconto de ${n(i.desc[0])}% ${i.desc[1]}` : ''}.`,
      fuentes: [FI, FI2], ayuda: `Alíquotas ${p.de}: ${i.tipos.map(t => `${t[1].toLowerCase()}, ${faixaTxt(t[2])}`).join('; ')}. A base é o valor da tabela Fipe usado pelo estado, que costuma ser o do segundo semestre do ano anterior. ${i.obs}`,
      campos: [op('t', 'Veículo', i.tipos[0][0], i.tipos.map(t => [t[0], t[1]])), din('v', 'Valor na tabela Fipe', exemplo), num('ano', 'Ano de fabricação', 2020), ...(i.desc ? [simNao('d', `Vai pagar com o desconto de ${n(i.desc[0])}% (${i.desc[1]})?`, 'sim')] : [])],
      calcular(v) {
        if (!(v.v > 0)) return erro('Informe o valor do veículo.');
        if (v.ano && v.ano <= i.ate) return saida('IPVA 2027', 0, [], `Veículos fabricados até ${i.ate} <strong>não pagam IPVA</strong> ${p.em} em 2027. O licenciamento continua obrigatório.`);
        const t = i.tipos.find(x => x[0] === v.t) || i.tipos[0], a = Z.aliqIpva(t, v.v), x = v.v * a / 100, d = i.desc && v.d === 'sim' ? x * i.desc[0] / 100 : 0;
        return saida('IPVA 2027', x - d, [['Alíquota', a, 'pct'], i.desc && ['Sem desconto', x], d && ['Desconto', -d], ['Por mês, para guardar durante o ano', (x - d) / 12]], [`Você paga <strong>${$f(x - d)}</strong> de IPVA ${p.em}.`, v.ano ? `Pela regra atual, um veículo de ${inteiro(v.ano)} deixa de pagar em ${inteiro(v.ano) + 2027 - i.ate}.` : '']);
      },
      claves: claves(p, /ipva|imposto .*(carro|moto|veiculo)/), desdeTexto: h => ({ v: h.montos.filter(x => x !== 2027)[0], t: /moto/.test(h.texto) ? (i.tipos.find(t => /^moto/.test(t[0])) || [])[0] : undefined })
    });
  }

  function itcmd(p) {
    const t = p.itcmd; if (!t) return;
    const max = f => f[f.length - 1][1], unica = f => f.length === 1;
    registrar(p, 'itcmd', {
      titulo: `${t.nome} ${p.em}: imposto sobre herança e doação`, tituloCorto: `Herança e doação (${t.nome})`, corto: unica(t.h) ? `Alíquota única de ${n(max(t.h))}%.` : `Alíquotas de até ${n(max(t.h))}% na herança e ${n(max(t.d))}% na doação.`,
      desc: `Calcule o ${t.nome} ${p.de} sobre herança ou doação, com as alíquotas, as isenções e a parte de cada herdeiro.`,
      fuentes: [{ t: `${t.lei} (${p.uf})`, url: `https://sijur.com.br/itcmd-${p.uf.toLowerCase()}/` }], ayuda: `${t.modo === 'faixas' && !unica(t.h) ? 'Cada parte do valor paga a alíquota da sua faixa.' : unica(t.h) ? 'A alíquota é a mesma para qualquer valor.' : 'A alíquota da faixa vale para o valor inteiro.'} ${unica(t.h) ? '' : t.base === 'total' ? 'A faixa é definida pelo valor total transmitido.' : 'A faixa é definida pela parte de cada herdeiro.'} ${t.obs}`,
      campos: [op('q', 'O que recebeu', 'h', [['h', 'Herança'], ['d', 'Doação']]), din('v', 'Valor total dos bens', 600000, 'Sem a metade que já pertence ao cônjuge.'), num('k', 'Quantas pessoas recebem', 2, null, 'Dividimos em partes iguais.'), ...(t.antes ? [op('dt', 'Data do falecimento ou da doação', 'dep', [['dep', `Depois de ${t.antes.ate}`], ['ant', `Até ${t.antes.ate}`]])] : [])],
      calcular(v) {
        const k = Math.max(1, inteiro(v.k)), her = v.q !== 'd'; if (!(v.v > 0)) return erro('Informe o valor dos bens.');
        const parte = v.v / k, lim = her ? t.isenH : t.isenD, comp = her && t.isenBase === 'espolio' ? v.v : parte;
        if (lim && comp <= lim) return saida(`${t.nome} a pagar`, 0, [['Limite de isenção', lim], ['Valor comparado', comp]], `<strong>Isento</strong>: ${her && t.isenBase === 'espolio' ? 'a herança inteira' : 'a parte de cada pessoa'} não passa de ${$f(lim)}. Mesmo assim é preciso declarar à Secretaria da Fazenda.`);
        const base = t.base === 'total' ? v.v : parte, f = v.dt === 'ant' ? [[Infinity, her ? t.antes.h : t.antes.d]] : her ? t.h : t.d;
        const imp = t.modo === 'inteiro' ? base * f.find(x => base <= x[0])[1] / 100 : porFaixas(base, f.map(([l, a]) => [l, a / 100])), total = t.base === 'total' ? imp : imp * k;
        return saida(`${t.nome} total`, total, [['Parte de cada pessoa', parte], k > 1 && ['Imposto de cada pessoa', total / k], ['Alíquota efetiva', total / v.v * 100, 'pct'], ['Sobra, depois do imposto', v.v - total]], [`Sobre ${$f(v.v)} ${her ? 'de herança' : 'de doação'} ${p.em} o imposto é de <strong>${$f(total)}</strong>${k > 1 ? `, ${$f(total / k)} por pessoa` : ''}.`, her ? 'Dívidas do falecido podem ser descontadas antes do cálculo.' : 'Quem recebe a doação é quem costuma pagar.']);
      },
      claves: claves(p, /itcmd|itcd|\bitd\b|\bicd\b|heranca|doacao|inventario/), desdeTexto: h => ({ v: h.montos[0], k: h.hijos || undefined, q: /doa/.test(h.texto) ? 'd' : undefined })
    });
  }
  for (const p of Z.lista) { p.calcs = []; ipva(p); itcmd(p); }

  /* ---------- Nacionais com seletor de estado ---------- */
  const UFS = Z.lista.map(p => [p.id, `${p.nombre} (${p.uf})`]), por = Z.por, IMP = d => R(Object.assign({ cat: 'impuestos' }, d));
  const inter = Z.inter = (o, d) => o === d ? por[o].icms : ['sul', 'sudeste'].includes(por[o].region) && o !== 'espirito-santo' && (!['sul', 'sudeste'].includes(por[d].region) || d === 'espirito-santo') ? 7 : 12;
  const estadoEm = h => (Z.lista.filter(p => new RegExp('\\b' + normal(p.nombre) + '\\b').test(h.texto) && (p.id !== 'para' || /\b(no|do) para\b/.test(h.texto))).sort((a, b) => b.nombre.length - a.nombre.length)[0] || {}).id;

  IMP({
    id: 'icms', prioridad: 9, titulo: 'Calculadora de ICMS por estado', corto: 'O imposto por dentro, com a alíquota de cada estado.',
    desc: 'Calcule o ICMS embutido em um preço ou o preço final a partir do valor sem imposto, com a alíquota dos 27 estados.',
    fuentes: [FG, { t: 'LC 87/1996 (Lei Kandir)', url: 'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp87.htm' }], ayuda: 'O ICMS é "por dentro": faz parte da própria base. Com 18%, um produto de R$ 82 custa R$ 100, e R$ 18 são imposto (21,95% sobre o preço sem ICMS). Usamos a alíquota geral de cada estado: energia, combustíveis, alimentos e supérfluos têm outras.',
    campos: [op('e', 'Estado', 'sao-paulo', UFS), din('v', 'Valor', 1000), op('q', 'O valor informado', 'com', [['com', 'Já inclui o ICMS'], ['sem', 'Ainda não inclui']]), pct('a', 'Outra alíquota (opcional)', 0, 'Se o produto tem alíquota própria.')],
    calcular(v) { const p = por[v.e]; if (!(v.v > 0) || !p) return erro('Informe o valor e o estado.'); const a = v.a > 0 ? v.a : p.icms; if (a >= 100) return erro('Confira a alíquota.'); const t = v.q === 'com' ? v.v : v.v / (1 - a / 100), i = t * a / 100; return saida('ICMS', i, [['Alíquota', a, 'pct'], ['Preço com ICMS', t], ['Preço sem ICMS', t - i], ['Peso real sobre o preço sem imposto', i / (t - i) * 100, 'pct']], [`${p.em[0].toUpperCase() + p.em.slice(1)}, um produto de ${$f(t)} leva <strong>${$f(i)}</strong> de ICMS.`, v.a > 0 ? '' : p.icmsObs || '']); },
    claves: [/icms/], desdeTexto: h => ({ v: h.montos[0], e: estadoEm(h) })
  });
  IMP({
    id: 'difal', prioridad: 10, titulo: 'Calculadora de DIFAL', corto: 'A diferença de ICMS em vendas para outro estado.',
    desc: 'Calcule o DIFAL em vendas interestaduais para consumidor final, contribuinte ou não, com as alíquotas dos estados.',
    fuentes: [FG, FS, { t: 'LC 190/2022 (DIFAL)', url: 'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp190.htm' }], ayuda: 'Alíquota interestadual: 7% do Sul e Sudeste (menos ES) para Norte, Nordeste, Centro-Oeste e ES; 12% nos outros casos; 4% para importados. Para quem não é contribuinte usa base única, e quem recolhe é o vendedor. Para contribuinte (uso e consumo ou ativo), base dupla, paga pelo comprador. O fundo de pobreza de alguns estados não está incluído. Empresas do Simples não pagam o DIFAL nas vendas a não contribuinte.',
    campos: [op('o', 'Estado de origem', 'sao-paulo', UFS), op('d', 'Estado de destino', 'bahia', UFS), din('v', 'Valor da venda', 1000), op('c', 'Comprador', 'n', [['n', 'Não contribuinte (pessoa física)'], ['s', 'Contribuinte do ICMS']]), simNao('i', 'Produto importado?')],
    calcular(v) { const o = por[v.o], d = por[v.d]; if (!(v.v > 0) || !o || !d) return erro('Informe o valor e os estados.'); if (o === d) return erro('Dentro do mesmo estado não há DIFAL. Escolha outro destino.'); const a = v.i === 'sim' ? 4 : inter(v.o, v.d), b = d.icms, ia = v.v * a / 100, base = v.c === 's' ? (v.v - ia) / (1 - b / 100) : v.v, x = Math.max(0, base * b / 100 - ia); return saida('DIFAL', x, [['Alíquota interestadual', a, 'pct'], [`Alíquota interna ${d.de}`, b, 'pct'], ['ICMS da origem', ia], ['Base do destino', base]], [`Além do ICMS da origem, são <strong>${$f(x)}</strong> para o estado ${d.de}.`, d.icmsObs || '']); },
    claves: [/difal|diferencial de aliquota/], desdeTexto: h => ({ v: h.montos[0] })
  });
  IMP({
    id: 'icms-st', prioridad: 10, titulo: 'Calculadora de ICMS-ST', corto: 'Substituição tributária com MVA original ou ajustada.',
    desc: 'Calcule o ICMS por substituição tributária com a margem do produto (MVA), dentro do estado ou entre estados.',
    fuentes: [FG, { t: 'Convênio ICMS 142/2018', url: 'https://www.confaz.fazenda.gov.br/legislacao/convenios/2018/CV142_18' }], ayuda: 'ICMS-ST = (valor + IPI + frete) × (1 + MVA) × alíquota interna − ICMS próprio. Entre estados a MVA é ajustada: (1 + MVA) × (1 − interestadual) ÷ (1 − interna) − 1. A MVA de cada produto está na legislação do estado de destino, pelo CEST e NCM.',
    campos: [op('o', 'Estado de origem', 'sao-paulo', UFS), op('d', 'Estado de destino', 'minas-gerais', UFS), din('v', 'Valor dos produtos', 1000), din('x', 'IPI, frete e outras despesas', 0), pct('m', 'MVA original', 40), simNao('i', 'Produto importado?')],
    calcular(v) { const d = por[v.d]; if (!(v.v > 0) || !d || !(v.m >= 0)) return erro('Informe o valor e a MVA.'); const mesmo = v.o === v.d, b = d.icms, a = mesmo ? b : v.i === 'sim' ? 4 : inter(v.o, v.d), m = mesmo || a >= b ? v.m : ((1 + v.m / 100) * (1 - a / 100) / (1 - b / 100) - 1) * 100, pr = v.v * a / 100, base = (v.v + (v.x || 0)) * (1 + m / 100), st = Math.max(0, base * b / 100 - pr); return saida('ICMS-ST', st, [['ICMS próprio', pr], ['MVA usada', m, 'pct'], ['Base da substituição', base], ['Total da nota', v.v + (v.x || 0) + st]], `O vendedor cobra na nota mais <strong>${$f(st)}</strong> de ICMS-ST, que cobre o imposto até o consumidor final.`); },
    claves: [/icms ?-? ?st\b|substituicao tributaria|\bmva\b/], desdeTexto: h => ({ v: h.montos[0], m: h.pct || undefined })
  });
  IMP({
    id: 'comparar-ipva', prioridad: 8, titulo: 'IPVA por estado: onde o carro paga menos', corto: 'O mesmo carro nos 27 estados, do mais barato ao mais caro.',
    desc: 'Compare o IPVA 2027 do mesmo carro em todos os estados e no Distrito Federal, sem contar descontos.',
    fuentes: [FI, FI2], ayuda: 'Usa a categoria mais comum de carro em cada estado (a de menor potência, quando a alíquota depende do motor). O veículo deve ser registrado onde o dono mora: registrar em outro estado só para pagar menos é fraude e pode gerar multa e cobrança retroativa.',
    campos: [din('v', 'Valor na tabela Fipe', 60000), op('e', 'Seu estado', 'sao-paulo', UFS), num('ano', 'Ano de fabricação', 2020)],
    calcular(v) { const eu = por[v.e]; if (!(v.v > 0) || !eu) return erro('Informe o valor e o estado.'); const c = p => v.ano && v.ano <= p.ipva.ate ? 0 : v.v * carro(p, v.v) / 100, l = Z.lista.map(p => [p, c(p)]).sort((a, b) => a[1] - b[1] || a[0].nombre.localeCompare(b[0].nombre, 'pt')), x = c(eu), menos = l.filter(y => y[1] < x).length; return saida(`IPVA ${eu.em}`, x, l.filter(y => y[0] !== eu).map(([p, y]) => [p.nombre, y]), menos ? `Em <strong>${menos}</strong> ${menos === 1 ? 'estado' : 'estados'} o mesmo carro pagaria menos que ${eu.em}. A diferença para o mais caro é de ${$f(l[26][1] - x)}.` : `${eu.em[0].toUpperCase() + eu.em.slice(1)} está entre os estados <strong>mais baratos</strong> para esse carro.`); },
    claves: [/ipva/], desdeTexto: h => ({ v: h.montos.filter(x => x !== 2027)[0], e: estadoEm(h) })
  });

  const PISO = { sp: ['São Paulo', [['Faixa única', 1874.36]]], pr: ['Paraná', [['Faixa 1: agropecuária e pesca', 2105.34], ['Faixa 2: serviços, comércio e administração', 2181.63], ['Faixa 3: produção industrial', 2250.04], ['Faixa 4: técnicos de nível médio', 2407.90]]], sc: ['Santa Catarina', [['Faixa 1', 1842], ['Faixa 2', 1908], ['Faixa 3', 2022], ['Faixa 4', 2106]]], rs: ['Rio Grande do Sul', [['Faixa 1', 1884.75], ['Faixa 2', 1928.15], ['Faixa 3', 1971.89], ['Faixa 4', 2049.76], ['Faixa 5', 2388.50]]] };
  R({
    id: 'salario-minimo-regional', cat: 'trabajo', prioridad: 9, titulo: 'Salário mínimo regional: SP, PR, SC e RS', corto: 'O piso do seu estado comparado com o nacional de 2027.',
    desc: 'Veja o piso regional de São Paulo, Paraná, Santa Catarina e Rio Grande do Sul e calcule o valor para a sua jornada.',
    fuentes: [U.F.sm, { t: 'Pisos regionais de 2026', url: 'https://www.contabeis.com.br/tabelas/salario-minimo/' }], ayuda: `Vale para categorias sem piso em lei federal, convenção ou acordo coletivo. Valores estaduais de 2026: cada estado atualiza o seu durante o ano. Se o piso estadual ficar menor que o nacional (${$f(D.sm)}), vale o nacional. A profissão de cada faixa está na lei do estado.`,
    campos: [op('f', 'Estado e faixa', 'sp0', Object.entries(PISO).flatMap(([k, [e, l]]) => l.map(([t, x], i) => [k + i, `${e}: ${t}`]))), op('j', 'Jornada', '42', U.D.jornadas), din('s', 'Seu salário', 1900)],
    calcular(v) { const e = PISO[v.f.slice(0, 2)], x = Math.max(D.sm, e[1][+v.f.slice(2)][1]), pr = x * Math.min(1, +v.j / 40); return saida('Piso da sua jornada', pr, [['Piso cheio da faixa', x], ['Mínimo nacional', D.sm], ['Diferença para o nacional', x - D.sm], ['Valor da hora', x / 210]], v.s > 0 ? v.s + 0.005 >= pr ? `Seu salário de ${$f(v.s)} <strong>respeita o piso</strong>.` : `Seu salário está <strong>${$f(pr - v.s)} abaixo</strong> do piso. Confira se a sua categoria tem convenção própria.` : ''); },
    claves: [/(salario minimo|piso) .*(regional|sao paulo|parana|santa catarina|rio grande do sul|estad)|piso regional/], desdeTexto: h => ({ s: h.montos[0], f: /parana/.test(h.texto) ? 'pr0' : /catarina/.test(h.texto) ? 'sc0' : /grande do sul/.test(h.texto) ? 'rs0' : undefined })
  });
})();
