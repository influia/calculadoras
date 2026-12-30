/* Portugal: cifras oficiales, cuentas compartidas y calculadoras de trabajo. Textos en portugués de Portugal.
   Siguen pt-apoios.js (Segurança Social y pensiones), pt-impostos.js, pt-negocios.js, pt-financas.js, pt-casa.js y pt-distritos.js.
   Al actualizar una cifra, cambiar también REVISADO.
   ENERO: IAS (portaria), tablas de retención (despacho), subsidio de comida, pensiones, tablas de ISV e IUC, tarifas de luz. */
(function () {
  'use strict';
  const C = window.Calc;
  const $f = (n, f) => C.fmt(n, f || 'dinero', 'pt');
  const n = (x, d = 2) => x.toLocaleString('pt-PT', { maximumFractionDigits: d });
  const REVISADO = '2026-12-30';

  /* ---------- Cifras vigentes ---------- */
  const D = {
    /* 2027: decreto-lei aprobado en Consejo de Ministros el 16/12/2026. Açores suma 5 %; Madeira, aprobado por el Gobierno Regional */
    smn: 970, smnRegiao: { continente: 970, acores: 1018.5, madeira: 1050 }, smn26: 920,
    /* Portaria 480-A/2025/1. El IAS de 2027 (previsto: 555,39) todavía no se publicó: cambiarlo acá mueve todos los apoyos */
    ias: 537.13, iasPrevisto: 555.39,
    ss: 0.11, tsu: 0.2375,
    refeicao: { dinheiro: 6.15, cartao: 10.46 }, // límites de 2026; el OE2027 los sube, falta la versión publicada
    /* IRS: rates del DL 212/2026; límites de 2026 y de 2027 (OE2027, promulgado el 23/12/2026) */
    taxas: [0.122, 0.152, 0.207, 0.236, 0.306, 0.346, 0.431, 0.446, 0.48],
    limites: { 2026: [8342, 12587, 17838, 23089, 29397, 43090, 46566, 86634, Infinity], 2027: [8666, 13075, 18530, 23985, 30538, 44762, 48373, 89995, Infinity] },
    solidariedade: { 2026: 80000, 2027: 89995 },
    minExist: { 2026: 12880, 2027: 13580 },
    especifica: 4587.09, // 8,54 × IAS
    /* Retención 2026 (Despacho 233-A/2026), continente: [hasta, tasa, parcela] o [hasta, tasa, factor, tope] */
    retencao: {
      1: { dep: 21.43, t: [[920, 0, 0], [1042, 0.125, 2.6, 1273.85], [1108, 0.157, 1.35, 1554.83], [1154, 0.157, 94.71], [1212, 0.212, 158.18], [1819, 0.241, 193.33], [2119, 0.311, 320.66], [2499, 0.349, 401.19], [3305, 0.3836, 487.66], [5547, 0.3969, 531.62], [20221, 0.4495, 823.40], [Infinity, 0.4717, 1272.31]] },
      3: { dep: 42.86, t: [[991, 0, 0], [1042, 0.125, 2.6, 1372.15], [1108, 0.125, 1.35, 1677.85], [1119, 0.125, 96.17], [1432, 0.1272, 98.64], [1962, 0.157, 141.32], [2240, 0.1938, 213.53], [2773, 0.2277, 289.47], [3389, 0.257, 370.72], [5965, 0.2881, 476.12], [20265, 0.3843, 1049.96], [Infinity, 0.4717, 2821.13]] },
      8: { dep: 0, t: [[920, 0, 0], [1042, 0.125, 2.6, 1320.92], [1100, 0.157, 1.35, 1627.01], [1133, 0.157, 111.70], [1239, 0.212, 174.02], [1869, 0.241, 209.96], [2114, 0.311, 340.79], [2361, 0.349, 421.13], [3462, 0.431, 614.74], [5833, 0.446, 666.67], [18332, 0.505, 1010.82], [Infinity, 0.53, 1469.12]] }
    },
    jovem: [1, 0.75, 0.75, 0.75, 0.5, 0.5, 0.5, 0.25, 0.25, 0.25],
    euribor: { 3: 2.787, 6: 3.033, 12: 3.314 }, // medias de noviembre de 2026
    inflacao: 3.4, rendas: 1.0256, aforro: 2.5,
    taeg: { educacao: 8.1, pessoal: 15.1, autoNovo: 11, autoUsado: 14.3, cartao: 18.5 },
    gasolina: 1.843, gasoleo: 1.92 // DGEG, 29/12/2026
  };

  const F = {
    ct: { t: 'Código do Trabalho (Diário da República)', url: 'https://diariodarepublica.pt/dr/legislacao-consolidada/lei/2009-34546475' },
    cirs: { t: 'Código do IRS (Portal das Finanças)', url: 'https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cirs_rep/Pages/codigo-do-irs-indice.aspx' },
    ret: { t: 'Despacho 233-A/2026: tabelas de retenção', url: 'https://diariodarepublica.pt/dr/detalhe/despacho/233-a-2026-998488151' },
    taxas: { t: 'Redução das taxas de IRS de 2026 (Dinheiro Vivo)', url: 'https://dinheirovivo.dn.pt/economia/publicado-em-dr-decreto-lei-que-reduz-taxas-de-irs-de-2026' },
    oe: { t: 'Orçamento do Estado 2027: o que muda (CGD)', url: 'https://www.cgd.pt/Site/Saldo-Positivo/leis-e-impostos/Pages/orcamento_estado.aspx' },
    oePromulgado: { t: 'OE2027 promulgado: resumo das medidas (Executive Digest)', url: 'https://executivedigest.sapo.pt/presidente-promulga-oe2027-hoje-recorde-tudo-o-que-muda-nos-salarios-pensoes-irs-casas-e-apoios-as-familias/' },
    smn: { t: 'Salário mínimo de 2027 no continente, Açores e Madeira', url: 'https://despacho.pt/guias/salario-minimo-2027' },
    smnMad: { t: 'Madeira: 1050 € em 2027 (Dnotícias)', url: 'https://www.dnoticias.pt/2026/12/17/516712-conselho-de-governo-aprova-salario-minimo-regional-de-1050-euros-para-2027/' },
    ss: { t: 'Segurança Social', url: 'https://www.seg-social.pt/' },
    pwcSS: { t: 'Guia Fiscal PwC: Segurança Social', url: 'https://www.pwc.pt/pt/pwcinforfisco/guia-fiscal/2026/seguranca-social.html' },
    pwcIRS: { t: 'Guia Fiscal PwC: IRS', url: 'https://www.pwc.pt/pt/pwcinforfisco/guia-fiscal/2026/irs.html' },
    existencia: { t: 'Mínimo de existência: como se calcula (Santander)', url: 'https://www.santander.pt/salto/minimo-de-existencia' },
    ias: { t: 'IAS: valor em vigor e previsão para 2027', url: 'https://www.literaciafinanceira.pt/artigos/ias' },
    act: { t: 'Autoridade para as Condições do Trabalho', url: 'https://portal.act.gov.pt/' },
    refeicao: { t: 'Subsídio de refeição em 2027', url: 'https://www.comparaja.pt/financas-pessoais/noticias/subsidio-refeicao-isencao-irs-sobe-para-2027' }
  };

  /* ---------- Cuentas compartidas ---------- */
  const entero = x => Math.max(0, Math.floor(x || 0));
  const pos = x => Math.max(0, x || 0);
  const lerData = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const mais = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
  const maisMeses = (d, k) => { const r = new Date(d.getFullYear(), d.getMonth() + k, 1), fim = new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate(); return new Date(r.getFullYear(), r.getMonth(), Math.min(d.getDate(), fim)); };
  const dias = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const data = d => d.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });
  const mesesEntre = (a, b) => { let m = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth(); if (b.getDate() < a.getDate()) m--; return m; };
  const anosMeses = m => { const a = Math.floor(m / 12), r = Math.round(m % 12); return [a ? `${a} ano${a > 1 ? 's' : ''}` : '', r ? `${r} ${r > 1 ? 'meses' : 'mês'}` : ''].filter(Boolean).join(' e ') || '0 meses'; };
  /* Años de servicio con decimales, contando el último día */
  const antiguidade = (a, b) => { const f = mais(b, 1), m = Math.max(0, mesesEntre(a, f)); return m / 12 + dias(maisMeses(a, m), f) / 365; };

  /* Feriados nacionales de un año */
  function pascoa(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), p = h + l - 7 * m + 114; return new Date(y, Math.floor(p / 31) - 1, p % 31 + 1); }
  const feriados = y => { const p = pascoa(y), f = (m, d, t) => [new Date(y, m - 1, d), t]; return [f(1, 1, 'Ano Novo'), [mais(p, -2), 'Sexta-feira Santa'], [p, 'Páscoa'], f(4, 25, 'Dia da Liberdade'), f(5, 1, 'Dia do Trabalhador'), [mais(p, 60), 'Corpo de Deus'], f(6, 10, 'Dia de Portugal'), f(8, 15, 'Assunção de Nossa Senhora'), f(10, 5, 'Implantação da República'), f(11, 1, 'Todos os Santos'), f(12, 1, 'Restauração da Independência'), f(12, 8, 'Imaculada Conceição'), f(12, 25, 'Natal')]; };
  const chave = d => d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate();
  /* Días hábiles (lunes a viernes sin feriados nacionales) entre dos fechas, incluidas las dos. extra: chaves de feriados locales */
  function uteis(a, b, extra = []) { const F1 = new Set(extra); for (let y = a.getFullYear(); y <= b.getFullYear(); y++) feriados(y).forEach(x => F1.add(chave(x[0]))); let k = 0; for (let d = a; d <= b; d = mais(d, 1)) if (d.getDay() % 6 && !F1.has(chave(d))) k++; return k; }

  /* Retención mensual. tabela: 1 (no casado o dos titulares), 3 (casado, único titular), 8 (pensión). dep: dependientes.
     Hasta el salario mínimo de 2027 no se retiene: las tablas nuevas arrancan ahí */
  function retencao(R, tabela = 1, dep = 0, monoparental = false) {
    const T = D.retencao[tabela]; if (!(R > 0) || R <= D.smn) return 0;
    const x = T.t.find(l => R <= l[0]), abate = x.length === 4 ? x[1] * x[2] * (x[3] - R) : x[2];
    return Math.max(0, R * x[1] - abate - dep * (tabela === 1 && monoparental && dep ? 34.29 : T.dep));
  }
  /* Neto de un mes: { bruto, tabela, dep, mono, jovem (parte exenta 0 a 1), regiao } */
  function liquido(o) {
    const ss = o.bruto * D.ss, cheia = retencao(o.bruto, o.tabela || 1, entero(o.dep), o.mono);
    const isento = Math.min(o.bruto * (o.jovem || 0), 55 * D.ias / 14), irs = o.bruto > 0 ? cheia * (o.bruto - isento) / o.bruto : 0;
    return { ss, irs, taxa: o.bruto > 0 ? irs / o.bruto * 100 : 0, isento, liquido: o.bruto - ss - irs };
  }
  function brutoPara(liq, o) { let a = 0, b = liq * 2.5 + 500; for (let i = 0; i < 70; i++) { const m = (a + b) / 2; if (liquido(Object.assign({}, o, { bruto: m })).liquido < liq) a = m; else b = m; } return b; }

  const porEscaloes = (v, ano, k = 1) => { let s = 0, de = 0; const L = D.limites[ano]; for (let i = 0; i < L.length && v > de; i++) { s += (Math.min(v, L[i]) - de) * D.taxas[i] * k; de = L[i]; } return s; };
  const escalao = (v, ano) => D.limites[ano].findIndex(l => v <= l);
  const taxaSolidaria = (v, ano) => pos(Math.min(v, 250000) - D.solidariedade[ano]) * 0.025 + pos(v - 250000) * 0.05;
  /* Mínimo de existencia: lo que se resta al rendimiento de una persona (art. 70 del CIRS) */
  function abatimento(bruto, ano) {
    const V = D.minExist[ano], DE = D.especifica, T = D.taxas[0], K = DE + 250 / T, LE = D.limites[ano][0], L = V - 250 / (T * 3.6) + LE / 3.6;
    const a = bruto <= V ? V - K : bruto <= L ? V - 2.6 * (bruto - V) - K : L - LE - 1.35 * (bruto - L) - DE;
    return Math.min(pos(a), pos(bruto - DE));
  }
  /* IRS de un año: { A: salario, H: pensión, B: rendimiento líquido de recibos verdes, brutoB, ano, conjunta, A2, dep, dep3 (hasta 3 años), dep6 (segundo y siguientes hasta 6), deducoes, jovem, regiao } */
  function irs(o) {
    const ano = o.ano || 2026, q = o.conjunta ? 2 : 1, k = o.regiao === 'acores' || o.regiao === 'madeira' ? 0.7 : 1;
    const liq = (b, jov) => { const e = Math.min(b * (jov || 0), 55 * D.ias), r = b - e; return { r: pos(r - Math.min(r, Math.max(D.especifica, r * D.ss))), e }; };
    const a = liq(pos(o.A), o.jovem), a2 = liq(pos(o.A2), 0), h = pos(pos(o.H) - D.especifica);
    const brutoTotal = pos(o.A) - a.e + pos(o.H) + pos(o.brutoB);
    let base = a.r + a2.r + h + pos(o.B);
    /* Art. 70, n.º 4: no se aplica si los rendimientos brutos pasan 2,2 × 14 × IAS por sujeto pasivo */
    const ab = o.semAb || brutoTotal + pos(o.A2) > 2.2 * 14 * D.ias * q ? 0 : (brutoTotal > 0 ? abatimento(brutoTotal, ano) : 0) + (o.A2 > 0 ? abatimento(o.A2, ano) : 0);
    const coletavel = pos(base - ab), porPessoa = coletavel / q;
    const coleta = porEscaloes(porPessoa, ano, k) * q, sol = taxaSolidaria(porPessoa, ano) * q;
    const nd = entero(o.dep), n3 = Math.min(nd, entero(o.dep3)), dDep = nd * 600 + (n3 ? (nd > 1 && n3 > 1 ? 126 + (n3 - 1) * 300 : 126) : 0);
    const L = D.limites[ano], tetoDed = porPessoa <= L[0] ? Infinity : porPessoa >= D.solidariedade[ano] ? 1000 : 1000 + 1500 * (D.solidariedade[ano] - porPessoa) / (D.solidariedade[ano] - L[0]);
    const ded = Math.min(pos(o.deducoes), tetoDed * (nd >= 3 ? 1 + 0.05 * nd : 1)) + pos(o.gerais == null ? 250 * q : o.gerais) + dDep;
    const imposto = pos(coleta - ded) + sol;
    return { base, ab, coletavel, coleta, sol, ded, dDep, imposto, escalao: escalao(porPessoa, ano) + 1, taxa: D.taxas[escalao(porPessoa, ano)] * 100 * k, isento: a.e };
  }

  const cuota = (pv, i, k) => i ? pv * i / (1 - Math.pow(1 + i, -k)) : pv / k;
  const capital = (c, i, k) => i ? c * (1 - Math.pow(1 + i, -k)) / i : c * k;
  function taxaDe(pv, c, k) { let a = 0, b = 1; for (let j = 0; j < 80; j++) { const m = (a + b) / 2; if (cuota(pv, m, k) > c) b = m; else a = m; } return a; }

  /* ---------- Montaje de las calculadoras ---------- */
  const fila = f => Array.isArray(f) ? { l: f[0], v: f[1], f: f[2], u: f[3] } : f;
  const erro = t => ({ error: t });
  /* saida(rótulo, valor, filas, explicación, { f, u, barra, ranking }) */
  const saida = (l, v, filas, explicacion, o = {}) => {
    const fs = (filas || []).filter(Boolean).map(fila);
    if ([v, ...fs.map(f => f.v)].some(x => typeof x === 'number' && !isFinite(x))) return erro('Confira os dados: falta preencher algum campo.');
    return { principal: { l, v, f: o.f, u: o.u }, filas: fs, explicacion: [].concat(explicacion).filter(Boolean), barra: o.barra && o.barra.map(([l, v, c]) => ({ l, v, c })), ranking: o.ranking };
  };
  const R = d => C.registrar(Object.assign({ pais: 'pt', actualizado: REVISADO }, d));
  const din = (id, label, valor, nota) => ({ id, label, tipo: 'dinero', valor, nota });
  const num = (id, label, valor, u, nota) => ({ id, label, tipo: 'num', valor, u, nota });
  const pct = (id, label, valor, nota) => ({ id, label, tipo: 'pct', valor, nota });
  const op = (id, label, valor, opciones, nota) => ({ id, label, tipo: 'opciones', valor, opciones, nota });
  const dt = (id, label, valor, nota) => ({ id, label, tipo: 'fecha', valor, nota });
  const simNao = (id, label, valor, nota) => op(id, label, valor || 'nao', [['nao', 'Não'], ['sim', 'Sim']], nota);
  const quando = (c, f) => Object.assign(c, { cuando: f });
  const COR = { a: '#4fc1c6', b: '#e8452c', c: '#f7e463', d: '#8c9bff', e: '#ff9f6b' };
  const proxDia = (dia, meses) => hoy => { for (let k = 0; k < 24; k++) { const d = new Date(hoy.getFullYear(), hoy.getMonth() + k, dia); if (meses && !meses.includes(d.getMonth())) continue; if (d >= hoy) return d; } return null; };

  C.datosPais('pt', {
    datos: D,
    temas: 'salário, férias, IRS, crédito à habitação, recibos verdes, reforma, IMI',
    ejemplos: ['quanto recebo líquido com 1500 euros', 'subsídio de desemprego com 1200', 'crédito habitação de 180 mil a 30 anos', 'IMT de uma casa de 250 mil', 'recibos verdes de 1800 por mês', 'IVA de 250 euros'],
    perfiles: {
      trabalhador: { nombre: 'Trabalho por conta de outrem', calcs: ['pt/salario-liquido', 'pt/subsidio-ferias', 'pt/subsidio-natal', 'pt/dias-ferias', 'pt/cessacao-contrato', 'pt/simulador-irs'] },
      desempregado: { nombre: 'Estou desempregado', calcs: ['pt/subsidio-desemprego', 'pt/prestacao-social-unica', 'pt/indemnizacao-despedimento', 'pt/recibos-verdes'] },
      independente: { nombre: 'Passo recibos verdes', calcs: ['pt/recibos-verdes', 'pt/seguranca-social-independentes', 'pt/isencao-iva', 'pt/iva-trimestral', 'pt/preco-hora'] },
      empresa: { nombre: 'Tenho uma empresa', calcs: ['pt/custo-trabalhador', 'pt/irc', 'pt/tributacao-autonoma', 'pt/margem-lucro', 'pt/juros-mora-comerciais'] },
      reformado: { nombre: 'Sou reformado', calcs: ['pt/pensao-liquida', 'pt/aumento-pensoes', 'pt/complemento-idosos'] },
      reforma: { nombre: 'Penso na reforma', calcs: ['pt/idade-reforma', 'pt/pensao-velhice', 'pt/reforma-antecipada', 'pt/poupanca-reforma'] },
      casa: { nombre: 'Quero comprar ou arrendar casa', calcs: ['pt/credito-habitacao', 'pt/quanto-posso-pedir', 'pt/custos-compra-casa', 'pt/imt', 'pt/atualizacao-renda', 'pt/comprar-ou-arrendar'] },
      familia: { nombre: 'Tenho filhos', calcs: ['pt/abono-familia', 'pt/licenca-parental', 'pt/deducoes-irs', 'pt/amamentacao'] },
      carro: { nombre: 'Tenho carro', calcs: ['pt/iuc', 'pt/isv', 'pt/custo-carro', 'pt/custo-viagem'] }
    },
    notaVencimientos: 'Datas gerais. Se o último dia não for útil, confirme no Portal das Finanças se o prazo passa para o dia seguinte.',
    vencimientos: [
      { perfiles: ['independente'], titulo: 'Contribuição para a Segurança Social', detalle: 'Trabalhadores independentes: entre os dias 10 e 20 de cada mês.', proxima: proxDia(20) },
      { perfiles: ['independente'], titulo: 'Declaração trimestral à Segurança Social', detalle: 'Rendimentos do trimestre anterior: janeiro, abril, julho e outubro.', proxima: hoy => { for (let k = 0; k < 16; k++) { const m = hoy.getMonth() + k; if (m % 3 === 0) { const d = new Date(hoy.getFullYear(), m + 1, 0); if (d >= hoy) return d; } } return null; } },
      { perfiles: ['trabalhador', 'independente', 'familia', 'reformado'], titulo: 'Confirmar faturas no e-Fatura', detalle: 'Faturas de 2026 com o seu NIF.', proxima: proxDia(25, [1]) },
      { perfiles: ['trabalhador', 'independente', 'familia', 'reformado', 'desempregado'], titulo: 'Entrega do IRS', detalle: 'De 1 de abril a 30 de junho, pela internet.', proxima: proxDia(30, [5]) },
      { perfiles: ['casa'], titulo: 'Primeira prestação do IMI', detalle: 'Durante o mês de maio.', proxima: proxDia(31, [4]) },
      { perfiles: ['carro'], titulo: 'IUC de 2027', detalle: 'Em 2027 paga-se em outubro, com novas regras. Acima de 500 € há uma parte em julho.', proxima: proxDia(31, [9]) },
      { perfiles: ['empresa'], titulo: 'Modelo 22 do IRC', detalle: 'Exercício igual ao ano civil.', proxima: proxDia(31, [4]) }
    ],
    avisos: hoy => [
      [new Date(2027, 1, 28), `Salário mínimo de 2027: ${$f(D.smn)} brutos no continente`, 'pt/salario-minimo.html'],
      [new Date(2027, 1, 28), 'Rendas podem subir até 2,56 % em 2027', 'pt/atualizacao-renda.html'],
      [new Date(2027, 0, 31), `Euribor a 12 meses em novembro: ${n(D.euribor[12], 3)} %`, 'pt/credito-habitacao.html'],
      [new Date(2027, 2, 31), 'O IUC passa a pagar-se em outubro em 2027', 'pt/iuc.html']
    ].filter(a => hoy <= a[0]).map(a => ({ texto: a[1], url: a[2] })),
    util: { $f, n, D, F, entero, pos, lerData, mais, maisMeses, dias, data, mesesEntre, anosMeses, antiguidade, feriados, chave, uteis, retencao, liquido, brutoPara, porEscaloes, escalao, taxaSolidaria, abatimento, irs, cuota, capital, taxaDe, saida, erro, R, din, num, pct, op, dt, simNao, quando, COR, REVISADO }
  });

  /* ==================== TRABALHO E SALÁRIO ==================== */
  const T = d => R(Object.assign({ cat: 'trabajo' }, d));
  const m0 = h => h.montos[0];
  const ESTADO = op('estado', 'Situação familiar', '1', [['1', 'Não casado, ou casado e os dois têm rendimentos'], ['3', 'Casado e só um tem rendimentos'], ['mono', 'Não casado, com filhos a cargo']]);
  const DEP = num('dep', 'Dependentes', 0);
  const fam = v => ({ tabela: v.estado === '3' ? 3 : 1, mono: v.estado === 'mono', dep: entero(v.dep) });
  const avisoRet = 'As tabelas de retenção de 2027 ainda não foram publicadas: usamos as de 2026 para o continente. Até ao salário mínimo de 2027 não descontamos IRS. Nos Açores e na Madeira a retenção é mais baixa.';
  const mediaMes = 52 / 12;
  const hora = (sal, h) => sal * 12 / (52 * (h || 40)); // art. 271

  T({
    id: 'salario-liquido', prioridad: -4, titulo: 'Salário líquido 2027', corto: 'O que recebe depois da Segurança Social e do IRS.',
    desc: 'Calcule o salário líquido em Portugal a partir do bruto: Segurança Social, retenção de IRS, subsídio de refeição e subsídios em duodécimos.',
    fuentes: [F.ret, F.pwcSS, F.refeicao], ayuda: `${avisoRet} O subsídio de refeição está isento até ${$f(D.refeicao.dinheiro)} por dia em dinheiro ou ${$f(D.refeicao.cartao)} em cartão (limites de 2026).`,
    campos: [din('bruto', 'Salário bruto mensal', 1500), ESTADO, DEP, op('tipoRef', 'Subsídio de refeição', 'cartao', [['cartao', 'Em cartão'], ['dinheiro', 'Em dinheiro'], ['nao', 'Não recebo']]), quando(din('ref', 'Valor por dia', 8), v => v.tipoRef !== 'nao'), quando(num('dias', 'Dias por mês', 22, 'dias'), v => v.tipoRef !== 'nao'), op('duo', 'Subsídios de férias e Natal', '0', [['0', 'Por inteiro'], ['0.5', 'Metade em duodécimos'], ['1', 'Tudo em duodécimos']])],
    calcular(v) {
      if (!(v.bruto > 0)) return erro('Indique o salário bruto mensal.');
      const o = fam(v), refT = v.tipoRef === 'nao' ? 0 : pos(v.ref) * pos(v.dias), excesso = v.tipoRef === 'nao' ? 0 : pos(pos(v.ref) - D.refeicao[v.tipoRef]) * pos(v.dias);
      const x = liquido(Object.assign({ bruto: v.bruto + excesso }, o)), s = liquido(Object.assign({ bruto: v.bruto }, o)), duo = s.liquido * 2 / 12 * +v.duo;
      const mes = x.liquido + refT - excesso + duo;
      return saida('Salário líquido por mês', mes, [['Segurança Social (11 %)', -x.ss], [`Retenção de IRS (${n(x.taxa, 1)} %)`, -x.irs], refT > 0 && ['Subsídio de refeição', refT], duo > 0 && ['Duodécimos líquidos', duo], ['Cada subsídio por inteiro, líquido', s.liquido], ['Líquido no ano (com 11 meses de refeição)', x.liquido * 11 + s.liquido * 3 + (refT - excesso) * 11]],
        [`De cada 100 € brutos ficam-lhe ${n(s.liquido / v.bruto * 100, 1)} €, sem contar o subsídio de refeição.`, excesso > 0 && `O subsídio de refeição passa o limite isento: ${$f(excesso)} por mês pagam IRS e Segurança Social.`, avisoRet],
        { barra: [['Líquido', x.liquido, COR.a], ['Segurança Social', x.ss, COR.c], ['IRS', x.irs, COR.b]] });
    },
    claves: [/liquido/, /salario|ordenado|vencimento/, /recebo|quanto fico/], desdeTexto: h => ({ bruto: m0(h), dep: h.hijos || undefined })
  });

  T({
    id: 'liquido-para-bruto', prioridad: 3, titulo: 'Do líquido ao bruto: que salário pedir', corto: 'O bruto de que precisa para levar um certo líquido.',
    desc: 'Escreva quanto quer receber líquido por mês e veja o salário bruto a negociar em Portugal, com o total do ano em 14 meses.',
    fuentes: [F.ret, F.pwcSS], ayuda: avisoRet,
    campos: [din('liq', 'Líquido que quer por mês', 1200, 'Sem contar o subsídio de refeição.'), ESTADO, DEP],
    calcular(v) {
      if (!(v.liq > 0)) return erro('Indique o valor líquido.');
      const o = fam(v), b = brutoPara(v.liq, o), x = liquido(Object.assign({ bruto: b }, o));
      return saida('Salário bruto a pedir', b, [['Segurança Social', -x.ss], ['Retenção de IRS', -x.irs], ['Bruto anual (14 meses)', b * 14], ['Custo para a empresa por ano', b * 14 * (1 + D.tsu)]],
        [`Para levar ${$f(v.liq)} limpos precisa de cerca de ${$f(Math.ceil(b / 10) * 10)} brutos.`, avisoRet]);
    },
    claves: [/(liquido|limpo).*(bruto|pedir)|bruto.*(para|de).*liquido/, /quanto pedir/], desdeTexto: h => ({ liq: m0(h) })
  });

  T({
    id: 'retencao-irs', prioridad: 2, titulo: 'Retenção na fonte de IRS', corto: 'Quanto lhe descontam todos os meses para o IRS.',
    desc: 'Veja a retenção de IRS sobre o seu salário bruto, a taxa efetiva e a taxa marginal, conforme a situação familiar e os dependentes.',
    fuentes: [F.ret, F.cirs], ayuda: `Retenção = salário × taxa marginal − parcela a abater − parcela por dependente. ${avisoRet}`,
    campos: [din('bruto', 'Salário bruto mensal', 1800), ESTADO, DEP],
    calcular(v) {
      if (!(v.bruto > 0)) return erro('Indique o salário bruto.');
      const o = fam(v), r = retencao(v.bruto, o.tabela, o.dep, o.mono), m = v.bruto <= D.smn ? 0 : D.retencao[o.tabela].t.find(l => v.bruto <= l[0])[1] * 100;
      return saida('Retenção por mês', r, [['Taxa efetiva', r / v.bruto * 100, 'pct'], ['Taxa marginal da tabela', m, 'pct'], ['Retenção em 14 meses', r * 14], ['Aumento de 100 € brutos: IRS a mais', retencao(v.bruto + 100, o.tabela, o.dep, o.mono) - r]],
        [r === 0 ? 'Com estes dados não há retenção.' : `Desconta ${n(r / v.bruto * 100, 1)} % do salário. É um adiantamento: o imposto final acerta-se na declaração de IRS.`, avisoRet]);
    },
    claves: [/retencao|retem|retido/], desdeTexto: h => ({ bruto: m0(h), dep: h.hijos || undefined })
  });

  T({
    id: 'irs-jovem', cat: 'impuestos', prioridad: 9, titulo: 'IRS Jovem: quanto poupa', corto: 'A isenção até aos 35 anos, ano a ano.',
    desc: 'Calcule a isenção do IRS Jovem no seu salário: 100 % no primeiro ano, 75 %, 50 % e 25 % nos seguintes, e o que fica a mais por mês.',
    fuentes: [F.pwcIRS, F.oe, F.ret], ayuda: `Vale até aos 35 anos, em 10 anos de rendimentos, sem estar como dependente. A parte isenta tem um teto de 55 IAS por ano: ${$f(55 * D.ias)} com o IAS de 2026. ${avisoRet}`,
    campos: [din('bruto', 'Salário bruto mensal', 1400), op('ano', 'Ano em que está', '1', [['1', '1.º ano (100 %)'], ['2', '2.º ao 4.º ano (75 %)'], ['5', '5.º ao 7.º ano (50 %)'], ['8', '8.º ao 10.º ano (25 %)']]), ESTADO, DEP],
    calcular(v) {
      if (!(v.bruto > 0)) return erro('Indique o salário bruto.');
      const o = fam(v), k = D.jovem[+v.ano - 1], a = liquido(Object.assign({ bruto: v.bruto }, o)), b = liquido(Object.assign({ bruto: v.bruto, jovem: k }, o));
      return saida('Poupança por mês', a.irs - b.irs, [['Líquido com IRS Jovem', b.liquido], ['Líquido sem IRS Jovem', a.liquido], ['Retenção com IRS Jovem', b.irs], ['Poupança em 14 meses', (a.irs - b.irs) * 14], ['Parte isenta do salário', b.isento]],
        [`Com ${n(k * 100, 0)} % de isenção, o IRS desce de ${$f(a.irs)} para ${$f(b.irs)} por mês.`, 'Peça à empresa para aplicar o IRS Jovem já na retenção. Se não pedir, recebe a diferença quando entregar o IRS.', v.bruto * 14 * k > 55 * D.ias && 'O seu salário passa o teto da isenção: a parte acima paga IRS normal.']);
    },
    claves: [/irs jovem|jovem/], desdeTexto: h => ({ bruto: m0(h) })
  });

  T({
    id: 'salario-minimo', prioridad: 6, titulo: 'Salário mínimo 2027 em Portugal', corto: 'Bruto, líquido e por hora, no continente e nas ilhas.',
    desc: `Salário mínimo de 2027: ${$f(970)} no continente. Veja o líquido, o valor por hora e o que cabe ao trabalho a tempo parcial, também nos Açores e na Madeira.`,
    fuentes: [F.smn, F.smnMad, F.ct], ayuda: 'O valor do continente foi aprovado em Conselho de Ministros a 16 de dezembro de 2026. Nos Açores soma-se 5 %. Na Madeira, o Governo Regional aprovou 1050 €. Falta a publicação dos diplomas.',
    campos: [op('regiao', 'Onde trabalha', 'continente', [['continente', 'Continente'], ['acores', 'Açores'], ['madeira', 'Madeira']]), num('horas', 'Horas por semana', 40, 'h'), din('atual', 'O seu salário bruto, para comparar (opcional)', '')],
    calcular(v) {
      if (!(v.horas > 0)) return erro('Indique as horas de trabalho.');
      const k = Math.min(1, v.horas / 40), b = D.smnRegiao[v.regiao] * k, ss = b * D.ss;
      return saida('Salário mínimo bruto por mês', b, [['Líquido, sem retenção de IRS', b - ss], ['Segurança Social', -ss], ['Valor por hora', hora(b, 40 * k)], ['Bruto no ano (14 meses)', b * 14], ['Custo para a empresa por mês', b * (1 + D.tsu)], v.atual > 0 && [v.atual >= b ? 'Recebe acima do mínimo' : 'Falta-lhe para o mínimo', Math.abs(v.atual - b)]],
        [k < 1 ? `Trabalha ${n(k * 100, 1)} % do horário completo e cabe-lhe essa parte.` : 'A tempo inteiro ninguém pode receber menos do que isto.', v.regiao === 'continente' && `Sobe ${$f(D.smn - D.smn26)} em relação a 2026.`, 'O subsídio de refeição paga-se à parte.']);
    },
    claves: [/salario minimo|ordenado minimo|\bsmn\b|\brmmg\b/], desdeTexto: h => ({ horas: h.horas })
  });

  T({
    id: 'valor-hora', prioridad: 4, titulo: 'Valor por hora de trabalho', corto: 'Quanto vale cada hora do seu salário.',
    desc: 'Calcule o valor da hora com a fórmula do Código do Trabalho, para horas extra, faltas e trabalho a tempo parcial.',
    fuentes: [F.ct], ayuda: 'Fórmula do artigo 271.º do Código do Trabalho: (salário mensal × 12) ÷ (52 × horas por semana).',
    campos: [din('bruto', 'Salário bruto mensal', 1300), num('horas', 'Horas por semana', 40, 'h')],
    calcular(v) { if (!(v.bruto > 0 && v.horas > 0)) return erro('Indique o salário e as horas.'); const h = hora(v.bruto, v.horas); return saida('Valor por hora', h, [['Valor por dia (8 horas)', h * 8], ['Valor por hora, líquido', liquido({ bruto: v.bruto }).liquido * 12 / (52 * v.horas)], ['Contando 14 meses, por hora', v.bruto * 14 / (52 * v.horas)]], `Com ${n(v.horas)} horas por semana, a sua hora vale <strong>${$f(h)}</strong> brutos.`); },
    claves: [/valor.*hora|por hora|preco da hora/], desdeTexto: h => ({ bruto: m0(h), horas: h.horas })
  });

  T({
    id: 'horas-extra', prioridad: 7, titulo: 'Horas extra: quanto lhe devem pagar', corto: 'Trabalho suplementar em dia útil, descanso ou feriado.',
    desc: 'Calcule o pagamento das horas extra em Portugal: 25 % na primeira hora, 37,5 % nas seguintes e 50 % em descanso ou feriado, e o dobro a partir das 100 horas.',
    fuentes: [F.ct, F.act], ayuda: 'Artigo 268.º do Código do Trabalho. Até 100 horas por ano: +25 % na primeira hora, +37,5 % nas seguintes e +50 % em descanso ou feriado. Acima de 100 horas: +50 %, +75 % e +100 %. O contrato coletivo pode prever mais.',
    campos: [din('bruto', 'Salário bruto mensal', 1200), num('hs', 'Horário semanal', 40, 'h'), num('primeiras', 'Primeiras horas em dias úteis', 5, 'h', 'Uma por cada dia em que fez horas extra.'), num('outras', 'Horas seguintes em dias úteis', 5, 'h'), num('descanso', 'Horas em descanso ou feriado', 0, 'h'), simNao('mais', 'Já passou as 100 horas este ano?')],
    calcular(v) {
      if (!(v.bruto > 0 && v.hs > 0)) return erro('Indique o salário e o horário.');
      const h = hora(v.bruto, v.hs), k = v.mais === 'sim' ? [1.5, 1.75, 2] : [1.25, 1.375, 1.5], a = pos(v.primeiras) * h * k[0], b = pos(v.outras) * h * k[1], c = pos(v.descanso) * h * k[2], t = a + b + c;
      return saida('Horas extra a receber (bruto)', t, [['Valor da hora normal', h], ['Primeiras horas', a], ['Horas seguintes', b], c > 0 && ['Descanso e feriados', c], ['Menos Segurança Social (11 %)', -t * D.ss]],
        [`São ${n(pos(v.primeiras) + pos(v.outras) + pos(v.descanso))} horas a uma média de ${$f(t / Math.max(0.01, pos(v.primeiras) + pos(v.outras) + pos(v.descanso)))}.`, 'As horas extra também pagam IRS, com uma taxa própria mais baixa do que juntá-las ao salário.', 'Em regra, há um limite de 150 a 200 horas por ano, conforme o tamanho da empresa e o contrato coletivo.']);
    },
    claves: [/horas? extra|suplementar/], desdeTexto: h => ({ bruto: m0(h) })
  });

  T({
    id: 'trabalho-noturno', prioridad: 7, titulo: 'Trabalho noturno e turnos', corto: 'O acréscimo de 25 % entre as 22h e as 7h.',
    desc: 'Calcule o acréscimo por trabalho noturno: 25 % sobre cada hora feita de noite, e o que isso soma ao fim do mês.',
    fuentes: [F.ct], ayuda: 'Artigos 223.º e 266.º do Código do Trabalho. Na falta de contrato coletivo, o período noturno vai das 22h às 7h e paga mais 25 %.',
    campos: [din('bruto', 'Salário bruto mensal', 1100), num('hs', 'Horário semanal', 40, 'h'), num('noite', 'Horas noturnas por mês', 60, 'h'), pct('extra', 'Acréscimo', 25)],
    calcular(v) { if (!(v.bruto > 0 && v.hs > 0)) return erro('Indique o salário e o horário.'); const h = hora(v.bruto, v.hs), t = pos(v.noite) * h * pos(v.extra) / 100, o = liquido({ bruto: v.bruto + t }).liquido - liquido({ bruto: v.bruto }).liquido; return saida('Acréscimo por mês (bruto)', t, [['Valor da hora normal', h], ['Valor da hora noturna', h * (1 + pos(v.extra) / 100)], ['Acréscimo líquido aproximado', o]], ['O acréscimo soma-se ao salário normal dessas horas.', 'Se o contrato já diz que o salário inclui a noite, ou se o trabalho só pode ser feito de noite, pode não haver acréscimo.']); },
    claves: [/noturn|turnos?\b|de noite/], desdeTexto: h => ({ bruto: m0(h), noite: h.horas })
  });

  T({
    id: 'subsidio-refeicao', prioridad: 8, titulo: 'Subsídio de refeição: cartão ou dinheiro', corto: 'Quanto recebe por mês e que parte paga imposto.',
    desc: 'Compare o subsídio de refeição em cartão e em dinheiro: total do mês, parte isenta e quanto perde em IRS e Segurança Social.',
    fuentes: [F.refeicao, F.pwcIRS], ayuda: `Limites isentos de 2026: ${$f(D.refeicao.dinheiro)} por dia em dinheiro e ${$f(D.refeicao.cartao)} em cartão. O Orçamento de 2027 sobe-os; a versão final ainda não foi publicada.`,
    campos: [din('ref', 'Subsídio por dia', 9), num('dias', 'Dias por mês', 22, 'dias'), din('bruto', 'Salário bruto mensal', 1400)],
    calcular(v) {
      if (!(v.ref > 0 && v.dias > 0)) return erro('Indique o valor por dia e os dias.');
      const t = v.ref * v.dias, liq = tipo => { const e = pos(v.ref - D.refeicao[tipo]) * v.dias; return t - (e > 0 ? e - (liquido({ bruto: pos(v.bruto) + e }).liquido - liquido({ bruto: pos(v.bruto) }).liquido) : 0); }, a = liq('cartao'), b = liq('dinheiro');
      return saida('Recebe em cartão por mês', a, [['Recebe em dinheiro por mês', b], ['Diferença a favor do cartão', a - b], ['Subsídio total', t], ['Parte com imposto, em cartão', pos(v.ref - D.refeicao.cartao) * v.dias], ['Parte com imposto, em dinheiro', pos(v.ref - D.refeicao.dinheiro) * v.dias], ['No ano (11 meses, cartão)', a * 11]],
        [a - b > 0.5 ? `Em cartão ficam-lhe mais ${$f((a - b) * 11)} por ano.` : 'Com este valor é igual receber em cartão ou em dinheiro.', 'Nas férias e nas faltas não se paga subsídio de refeição.']);
    },
    claves: [/refeicao|alimentacao|cartao refeicao/], desdeTexto: h => ({ ref: m0(h), dias: h.dias || undefined })
  });

  T({
    id: 'subsidio-ferias', prioridad: 6, titulo: 'Subsídio de férias', corto: 'O valor bruto e líquido, também no ano de entrada.',
    desc: 'Calcule o subsídio de férias: um salário por inteiro ou a parte que cabe aos meses trabalhados no ano em que entrou.',
    fuentes: [F.ct, F.ret], ayuda: `Artigos 239.º e 264.º do Código do Trabalho. No ano da admissão ganha 2 dias úteis de férias por mês, até 20. ${avisoRet}`,
    campos: [din('bruto', 'Salário base e diuturnidades', 1300), op('ano', 'Em que ano está na empresa', 'normal', [['normal', 'Segundo ano ou seguintes'], ['entrada', 'No ano em que entrou']]), quando(num('meses', 'Meses completos este ano', 7, 'meses'), v => v.ano === 'entrada'), ESTADO, DEP],
    calcular(v) {
      if (!(v.bruto > 0)) return erro('Indique o salário.');
      const d = v.ano === 'entrada' ? Math.min(20, entero(v.meses) * 2) : 22, b = v.bruto * d / 22, irs = liquido(Object.assign({ bruto: b }, fam(v)));
      return saida('Subsídio de férias líquido', irs.liquido, [['Subsídio bruto', b], ['Dias de férias', d, 'num', 'dias úteis'], ['Segurança Social', -irs.ss], ['IRS', -irs.irs]],
        ['Paga-se antes de começar as férias, a não ser que haja um acordo escrito em contrário.', v.ano === 'entrada' && 'No primeiro ano só pode gozar as férias depois de seis meses de contrato.', 'O IRS calcula-se à parte do salário do mês.']);
    },
    claves: [/subsidio de ferias/], desdeTexto: h => ({ bruto: m0(h) })
  });

  T({
    id: 'subsidio-natal', prioridad: 6, titulo: 'Subsídio de Natal', corto: 'O 13.º mês, inteiro ou proporcional.',
    desc: 'Calcule o subsídio de Natal bruto e líquido conforme os meses trabalhados no ano. Tem de ser pago até 15 de dezembro.',
    fuentes: [F.ct, F.ret], ayuda: `Artigo 263.º do Código do Trabalho: um mês de salário, ou a parte proporcional ao tempo trabalhado no ano. ${avisoRet}`,
    campos: [din('bruto', 'Salário bruto mensal', 1300), num('meses', 'Meses trabalhados no ano', 12, 'meses'), ESTADO, DEP],
    calcular(v) { if (!(v.bruto > 0)) return erro('Indique o salário.'); const m = Math.min(12, pos(v.meses)), b = v.bruto * m / 12, x = liquido(Object.assign({ bruto: b }, fam(v))); return saida('Subsídio de Natal líquido', x.liquido, [['Subsídio bruto', b], ['Segurança Social', -x.ss], ['IRS', -x.irs]], ['A empresa tem de pagar até 15 de dezembro.', m < 12 && `Trabalhou ${n(m)} de 12 meses e recebe essa parte.`, 'Baixas longas podem reduzir o subsídio. Nesse caso, a Segurança Social pode pagar uma parte.']); },
    claves: [/subsidio de natal|13.? mes|decimo terceiro/], desdeTexto: h => ({ bruto: m0(h), meses: h.meses || undefined })
  });

  T({
    id: 'duodecimos', prioridad: 7, titulo: 'Subsídios em duodécimos', corto: 'Quanto sobe o salário do mês se os dividir.',
    desc: 'Veja quanto recebe por mês com os subsídios de férias e de Natal divididos por doze, e quanto fica para receber por inteiro.',
    fuentes: [F.ct, F.ret], ayuda: `Os duodécimos dividem cada subsídio por 12. O IRS do subsídio é calculado à parte, sobre o valor total. ${avisoRet}`,
    campos: [din('bruto', 'Salário bruto mensal', 1400), op('fer', 'Subsídio de férias', '0.5', [['0', 'Inteiro'], ['0.5', 'Metade'], ['1', 'Todo em duodécimos']]), op('nat', 'Subsídio de Natal', '0.5', [['0', 'Inteiro'], ['0.5', 'Metade'], ['1', 'Todo em duodécimos']]), ESTADO, DEP],
    calcular(v) { if (!(v.bruto > 0)) return erro('Indique o salário.'); const x = liquido(Object.assign({ bruto: v.bruto }, fam(v))).liquido, k = +v.fer + +v.nat, d = x * k / 12; return saida('Líquido por mês com duodécimos', x + d, [['Salário líquido sem duodécimos', x], ['Duodécimos líquidos', d], ['Fica para receber nas férias', x * (1 - +v.fer)], ['Fica para receber no Natal', x * (1 - +v.nat)], ['Líquido no ano', x * 14]], 'O total do ano não muda. Só recebe mais cedo uma parte dos subsídios.'); },
    claves: [/duodecimo/], desdeTexto: h => ({ bruto: m0(h) })
  });

  T({
    id: 'dias-ferias', prioridad: 5, titulo: 'Dias de férias a que tem direito', corto: '22 dias por ano, ou 2 por mês no ano de entrada.',
    desc: 'Calcule os dias úteis de férias pela data de entrada na empresa e pelo ano, com os que já gozou e o que vale cada dia.',
    fuentes: [F.ct], ayuda: 'Artigos 238.º, 239.º e 245.º do Código do Trabalho. No ano da admissão: 2 dias úteis por mês completo, até 20. Nos seguintes: 22 dias a 1 de janeiro. Contratos com menos de seis meses: 2 dias por mês.',
    campos: [dt('ini', 'Data de entrada', '2026-09-01'), num('ano', 'Ano das férias', 2027), num('goz', 'Dias já gozados', 0, 'dias'), din('bruto', 'Salário bruto mensal', 1300)],
    calcular(v) {
      const a = lerData(v.ini), y = entero(v.ano); if (!a || y < a.getFullYear()) return erro('Confira a data de entrada e o ano.');
      const entrada = a.getFullYear() === y, meses = 12 - a.getMonth() - (a.getDate() > 1 ? 1 : 0), d = entrada ? Math.min(20, meses * 2) : 22, transita = !entrada && a.getFullYear() === y - 1 ? Math.min(20, meses * 2) : 0;
      return saida('Dias por gozar', pos(d - pos(v.goz)), [['Dias a que tem direito nesse ano', d, 'num', 'dias úteis'], transita > 0 && [`Ganhos em ${y - 1}, se não os gozou`, transita, 'num', 'dias úteis'], ['Valor de cada dia (bruto)', pos(v.bruto) / 22]],
        [entrada ? 'No ano de entrada só pode gozar férias após seis meses de contrato. Se o ano acabar antes, goza-as até 30 de junho do ano seguinte.' : 'As férias vencem a 1 de janeiro e gozam-se no próprio ano. Pode passar uma parte para o ano seguinte, até 30 de abril.', transita > 0 && 'Os dois anos juntos não podem passar 30 dias úteis de férias no mesmo ano, salvo se o contrato coletivo disser outra coisa.'], { f: 'num', u: 'dias úteis' });
    },
    claves: [/dias de ferias|ferias/], desdeTexto: h => ({ bruto: m0(h) })
  });

  const COMPENSA = 'Contratos desde 1 de maio de 2023: 14 dias de salário base e diuturnidades por ano no despedimento coletivo ou por extinção do posto, e 24 dias no fim de um contrato a termo. Para o trabalho anterior contam 12 dias por ano (contrato sem termo) ou 18 (a termo). O salário tem um teto de 20 salários mínimos e o total, de 12 meses.';
  T({
    id: 'indemnizacao-despedimento', prioridad: 8, titulo: 'Compensação por despedimento', corto: 'Coletivo, extinção do posto, fim de contrato a termo ou ilícito.',
    desc: 'Calcule a compensação por despedimento em Portugal: coletivo, extinção do posto de trabalho, fim do contrato a termo ou despedimento ilícito.',
    fuentes: [F.ct, { t: 'Reforma laboral rejeitada: regras em vigor', url: 'https://as-tuas-ajudas.pt/emprego/pacote-laboral' }],
    ayuda: `${COMPENSA} No despedimento ilícito, o tribunal fixa entre 15 e 45 dias por ano ou fração, com um mínimo de três meses. A reforma laboral de 2026 foi rejeitada no Parlamento e não mudou estas regras.`,
    campos: [op('tipo', 'Motivo', 'coletivo', [['coletivo', 'Coletivo, extinção do posto ou inadaptação'], ['termo', 'Fim do contrato a termo certo'], ['ilicito', 'Despedimento ilícito (sem reintegração)'], ['causa', 'Com justa causa, por culpa do trabalhador']]), din('base', 'Salário base e diuturnidades', 1300), dt('ini', 'Início do contrato', '2020-03-01', 'Para contratos desde outubro de 2013.'), dt('fim', 'Fim do contrato', '2027-02-28'), quando(num('diasI', 'Dias por ano fixados pelo tribunal', 30, 'dias', 'De 15 a 45.'), v => v.tipo === 'ilicito')],
    calcular(v) {
      const a = lerData(v.ini), b = lerData(v.fim); if (!a || !b || b <= a) return erro('Confira as datas.'); if (!(v.base > 0)) return erro('Indique o salário base.');
      if (a < new Date(2013, 9, 1)) return erro('Os contratos anteriores a outubro de 2013 têm regras de transição que esta conta não inclui. Peça o cálculo à ACT ou a um advogado.');
      if (v.tipo === 'causa') return saida('Compensação', 0, [], ['No despedimento com justa causa não há compensação. Mantém o direito às férias e aos subsídios proporcionais.', 'Tem 60 dias para contestar o despedimento em tribunal.']);
      const tot = antiguidade(a, b);
      if (v.tipo === 'ilicito') { const d = Math.min(45, Math.max(15, v.diasI || 30)), x = Math.max(3 * v.base, v.base / 30 * d * Math.ceil(tot - 1e-6)); return saida('Indemnização', x, [['Anos ou frações', Math.ceil(tot - 1e-6), 'num'], ['Mínimo legal (três meses)', 3 * v.base], ['Com 15 dias por ano', Math.max(3 * v.base, v.base / 2 * Math.ceil(tot - 1e-6))], ['Com 45 dias por ano', Math.max(3 * v.base, v.base * 1.5 * Math.ceil(tot - 1e-6))]], ['Além disto, tem direito aos salários que deixou de receber desde o despedimento até à decisão, com descontos.', 'O tribunal decide os dias conforme o salário e a gravidade.']); }
      const corte = new Date(2023, 4, 1), antes = a < corte ? antiguidade(a, mais(b < corte ? mais(b, 1) : corte, -1)) : 0, depois = tot - antes, k = v.tipo === 'termo' ? [18, 24] : [12, 14];
      const dia = Math.min(v.base, 20 * D.smn) / 30, bruto = dia * (antes * k[0] + depois * k[1]), x = Math.min(bruto, 12 * v.base, 240 * D.smn);
      return saida('Compensação', x, [['Antiguidade', anosMeses(tot * 12), 'texto'], antes > 0 && [`Até abril de 2023 (${k[0]} dias por ano)`, dia * antes * k[0]], [`Desde maio de 2023 (${k[1]} dias por ano)`, dia * depois * k[1]], ['Valor de um dia', dia]],
        ['A compensação paga-se além das férias, dos subsídios proporcionais e do aviso prévio.', v.tipo === 'termo' ? 'Só há compensação se for a empresa a não renovar.' : 'Se aceitar a compensação, presume-se que aceita o despedimento.', 'Em regra, está isenta de IRS até um mês de salário médio por cada ano de casa.']);
    },
    claves: [/despedi|indemniza|compensacao|extincao do posto/], desdeTexto: h => ({ base: m0(h) })
  });

  T({
    id: 'cessacao-contrato', prioridad: 7, titulo: 'Contas finais ao sair da empresa', corto: 'Salário, férias e subsídios proporcionais.',
    desc: 'Calcule o que a empresa lhe deve quando o contrato acaba: dias trabalhados, férias por gozar e proporcionais de férias e de Natal.',
    fuentes: [F.ct], ayuda: 'Artigos 245.º e 263.º do Código do Trabalho. Recebe as férias vencidas e não gozadas com o subsídio, e a parte de férias, subsídio de férias e subsídio de Natal do ano em que sai.',
    campos: [din('bruto', 'Salário bruto mensal', 1300), dt('ini', 'Início do contrato', '2023-05-01'), dt('fim', 'Último dia', '2027-03-31'), num('venc', 'Férias vencidas a 1 de janeiro por gozar', 22, 'dias úteis'), simNao('subPago', 'Já recebeu o subsídio dessas férias?')],
    calcular(v) {
      const a = lerData(v.ini), b = lerData(v.fim); if (!a || !b || b < a) return erro('Confira as datas.'); if (!(v.bruto > 0)) return erro('Indique o salário.');
      const jan = new Date(b.getFullYear(), 0, 1), de = a > jan ? a : jan, total = dias(jan, new Date(b.getFullYear() + 1, 0, 1)), k = (dias(de, b) + 1) / total, diaU = v.bruto / 22, ultimo = mais(b, 1).getDate() === 1;
      const sal = ultimo ? v.bruto : v.bruto / 30 * b.getDate(), venc = pos(v.venc) * diaU, sv = v.subPago === 'sim' ? 0 : venc, prop = v.bruto * k, t = sal + venc + sv + prop * 3;
      return saida('Total bruto a receber', t, [['Salário do último mês', sal], ['Férias vencidas por gozar', venc], sv > 0 && ['Subsídio dessas férias', sv], ['Férias proporcionais', prop], ['Subsídio de férias proporcional', prop], ['Subsídio de Natal proporcional', prop]],
        [`No ano em que sai trabalhou ${n(k * 100, 1)} % do ano, e é essa a parte dos proporcionais.`, 'Estas contas pagam-se em qualquer caso, mesmo que seja o trabalhador a sair. A compensação por despedimento é à parte.', 'Sobre o total há descontos de Segurança Social e IRS.'],
        { barra: [['Salário', sal, COR.a], ['Férias', venc + prop, COR.c], ['Subsídios', sv + prop * 2, COR.d]] });
    },
    claves: [/contas finais|cessacao|sair da empresa|fim do contrato|rescisao|acerto/], desdeTexto: h => ({ bruto: m0(h) })
  });

  T({
    id: 'aviso-previo', prioridad: 7, cat: 'fechas', titulo: 'Aviso prévio para se despedir', corto: 'Quantos dias tem de dar e quando pode sair.',
    desc: 'Veja quantos dias de aviso prévio tem de dar à empresa conforme a antiguidade e o contrato, a última data de trabalho e o que paga se falhar.',
    fuentes: [F.ct], ayuda: 'Artigo 400.º do Código do Trabalho: 30 dias até dois anos de casa e 60 dias acima. No contrato a termo: 15 dias se durar menos de seis meses e 30 dias se for mais longo. Cargos de direção podem ter até seis meses, se estiver no contrato.',
    campos: [op('tipo', 'Contrato', 'sem', [['sem', 'Sem termo'], ['termoC', 'A termo, com menos de 6 meses'], ['termoL', 'A termo, de 6 meses ou mais']]), quando(num('anos', 'Antiguidade', 3, 'anos'), v => v.tipo === 'sem'), dt('carta', 'Entrega da carta', '2027-02-01'), din('bruto', 'Salário base mensal', 1300), num('dados', 'Dias de aviso que vai cumprir', 60, 'dias')],
    calcular(v) {
      const c = lerData(v.carta); if (!c) return erro('Indique a data da carta.');
      const d = v.tipo === 'sem' ? ((v.anos || 0) > 2 ? 60 : 30) : v.tipo === 'termoC' ? 15 : 30, falta = pos(d - pos(v.dados));
      return saida('Último dia de trabalho', data(mais(c, d)), [['Aviso prévio', d, 'num', 'dias'], ['Dias que ficam por cumprir', falta, 'num', 'dias'], ['O que a empresa pode descontar', pos(v.bruto) / 30 * falta]],
        [`São ${d} dias seguidos, contados desde o dia a seguir à entrega.`, 'Pode gozar férias durante o aviso, se a empresa aceitar.', 'Pode desistir da saída até sete dias depois de a comunicar, por escrito, se a assinatura não foi reconhecida.'], { f: 'texto' });
    },
    claves: [/aviso previo|despedir.?me|demitir|denuncia/], desdeTexto: h => ({ anos: h.anios || undefined })
  });

  T({
    id: 'aumento-salario', prioridad: 6, titulo: 'Aumento de salário e inflação', corto: 'O que fica do aumento e se ganha à inflação.',
    desc: 'Calcule quanto sobe o seu líquido com um aumento e se ganhou ou perdeu poder de compra face à inflação em Portugal.',
    fuentes: [{ t: 'Inflação em Portugal: 3,4 % em novembro de 2026', url: 'https://simula.pt/artigos/inflacao-ipc/' }, F.ret], ayuda: `Ganho real = (1 + aumento) ÷ (1 + inflação) − 1. A inflação inicial é a variação homóloga de novembro de 2026. ${avisoRet}`,
    campos: [din('bruto', 'Salário bruto atual', 1300), pct('aum', 'Aumento', 4.6), pct('inf', 'Inflação', D.inflacao)],
    calcular(v) { if (!(v.bruto > 0) || !isFinite(v.aum)) return erro('Indique o salário e o aumento.'); const b = v.bruto * (1 + v.aum / 100), l = liquido({ bruto: b }).liquido - liquido({ bruto: v.bruto }).liquido, r = ((1 + v.aum / 100) / (1 + (v.inf || 0) / 100) - 1) * 100; return saida('Novo salário bruto', b, [['Aumento bruto', b - v.bruto], ['Aumento líquido por mês', l], ['Ganho acima da inflação', r, 'pct'], ['Salário que só acompanha a inflação', v.bruto * (1 + (v.inf || 0) / 100)]], [`Do aumento bruto de ${$f(b - v.bruto)} ficam-lhe ${$f(l)} líquidos.`, r >= 0 ? 'O aumento acompanhou os preços.' : `Perdeu ${n(-r, 1)} % de poder de compra.`]); },
    claves: [/aumento (de |do )?(salario|ordenado)|inflacao/], desdeTexto: h => ({ bruto: m0(h), aum: h.pct || undefined })
  });

  T({
    id: 'penhora-salario', prioridad: 8, titulo: 'Penhora de salário', corto: 'Quanto lhe podem tirar e quanto tem de ficar.',
    desc: 'Calcule a parte do salário líquido que pode ser penhorada: em regra um terço, deixando sempre pelo menos um salário mínimo.',
    fuentes: [{ t: 'Código de Processo Civil, art. 738.º', url: 'https://diariodarepublica.pt/dr/legislacao-consolidada/lei/2013-34580575' }, F.smn], ayuda: 'Artigo 738.º do Código de Processo Civil: dois terços do líquido são impenhoráveis, com um mínimo de um salário mínimo e um máximo de três. Nas dívidas de alimentos o mínimo protegido é menor e esta conta não serve.',
    campos: [din('liq', 'Salário líquido (sem descontos voluntários)', 1200), din('div', 'Dívida total', 4000)],
    calcular(v) { if (!(v.liq > 0)) return erro('Indique o salário líquido.'); const prot = Math.min(v.liq, Math.max(D.smn, Math.min(v.liq * 2 / 3, 3 * D.smn))), p = v.liq - prot; return saida('Penhora máxima por mês', p, [['Fica consigo', prot], ['Parte penhorada', p / v.liq * 100, 'pct'], p > 0 && v.div > 0 && ['Meses até pagar a dívida, sem juros', Math.ceil(v.div / p), 'num', 'meses']], [p === 0 ? 'Com este salário não há penhora: está protegido o valor do salário mínimo.' : `Têm de lhe deixar pelo menos ${$f(prot)}.`, 'Pode pedir ao juiz uma redução se a penhora o deixar sem o necessário para viver.']); },
    claves: [/penhora/], desdeTexto: h => ({ liq: m0(h) })
  });

  T({
    id: 'faltas-desconto', prioridad: 6, titulo: 'Desconto por faltas ao trabalho', corto: 'O que perde por dias ou horas de ausência.',
    desc: 'Calcule quanto lhe descontam no salário por faltas injustificadas ou faltas justificadas sem pagamento, em dias ou horas.',
    fuentes: [F.ct], ayuda: 'Usa o valor da hora do artigo 271.º. As faltas injustificadas perdem o salário e contam na antiguidade. Uma falta injustificada junto a um dia de descanso ou feriado pode levar ao desconto desses dias.',
    campos: [din('bruto', 'Salário bruto mensal', 1200), num('hs', 'Horário semanal', 40, 'h'), num('d', 'Dias de falta', 2, 'dias'), num('h', 'Horas de falta', 0, 'h'), din('ref', 'Subsídio de refeição por dia', 8)],
    calcular(v) { if (!(v.bruto > 0 && v.hs > 0)) return erro('Indique o salário e o horário.'); const h = hora(v.bruto, v.hs), a = (pos(v.d) * v.hs / 5 + pos(v.h)) * h, r = pos(v.d) * pos(v.ref); return saida('Perde no salário bruto', a + r, [['Salário descontado', a], ['Subsídio de refeição', r], ['Valor de cada dia', h * v.hs / 5]], ['Casamento, luto, consultas dos filhos ou provas escolares são faltas justificadas e muitas são pagas.', 'Cinco faltas injustificadas seguidas ou dez interpoladas num ano podem ser justa causa de despedimento.']); },
    claves: [/faltas?|faltei/], desdeTexto: h => ({ bruto: m0(h), d: h.dias || undefined })
  });

  const dias2 = (y) => feriados(y);
  T({
    id: 'dias-uteis', cat: 'fechas', prioridad: 5, titulo: 'Dias úteis entre duas datas', corto: 'Sem fins de semana nem feriados nacionais.',
    desc: 'Conte os dias úteis entre duas datas em Portugal, com os feriados nacionais de cada ano, e some dias úteis a uma data.',
    fuentes: [F.ct], ayuda: 'Conta de segunda a sexta sem os 13 feriados nacionais, incluindo o primeiro e o último dia. O feriado municipal muda em cada concelho: indique-o se o quiser descontar.',
    campos: [dt('a', 'De', '2027-01-04'), dt('b', 'Até', '2027-03-31'), dt('m', 'Feriado municipal (opcional)', '')],
    calcular(v) { const a = lerData(v.a), b = lerData(v.b), m = lerData(v.m); if (!a || !b || b < a) return erro('Confira as datas.'); if (dias(a, b) > 7400) return erro('Escolha um período de até 20 anos.'); const u = uteis(a, b, m ? [chave(m)] : []), t = dias(a, b) + 1; let f = 0; for (let y = a.getFullYear(); y <= b.getFullYear(); y++) f += dias2(y).filter(x => x[0] >= a && x[0] <= b && x[0].getDay() % 6).length; return saida('Dias úteis', u, [['Dias seguidos', t, 'num'], ['Feriados em dia de semana', f, 'num'], ['Horas de trabalho (8 por dia)', u * 8, 'num', 'h']], `Entre ${data(a)} e ${data(b)} há ${n(u)} dias úteis.`, { f: 'num' }); },
    claves: [/dias uteis/], desdeTexto: () => ({})
  });

  T({
    id: 'feriados-pontes', cat: 'fechas', prioridad: 5, titulo: 'Feriados e pontes de 2027', corto: 'Quantos calham à semana e que pontes dão.',
    desc: 'Veja os feriados nacionais de Portugal em 2027 ou noutro ano, quantos calham em dias de semana e quantas pontes pode fazer.',
    fuentes: [F.ct], ayuda: 'São os 13 feriados obrigatórios do artigo 234.º do Código do Trabalho. O Carnaval e o feriado municipal dependem do contrato ou do concelho.',
    campos: [num('ano', 'Ano', 2027)],
    calcular(v) { const y = entero(v.ano); if (y < 1950 || y > 2150) return erro('Escreva um ano entre 1950 e 2150.'); const l = feriados(y).sort((a, b) => a[0] - b[0]), s = l.filter(x => x[0].getDay() % 6), p = l.filter(x => [2, 4].includes(x[0].getDay())), DS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']; return saida('Feriados em dias de semana', s.length, l.map(x => [x[1], `${x[0].toLocaleDateString('pt-PT', { day: 'numeric', month: 'long' })}, ${DS[x[0].getDay()]}`, 'texto']), [p.length ? `Dão ponte à terça ou à quinta: ${p.map(x => x[1]).join(', ')}.` : 'Nenhum feriado calha à terça ou à quinta.', `Com ${p.length} dias de férias bem escolhidos faz ${p.length} fins de semana de quatro dias.`], { f: 'num', u: 'de 13' }); },
    claves: [/feriado|pontes?\b/], desdeTexto: () => ({})
  });
})();
