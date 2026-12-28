/* Brasil: valores oficiais e calculadoras de trabalho e salário.
   Ao atualizar um valor, mudar também REVISADO. As outras calculadoras ficam em br-inss.js, br-impostos.js,
   br-negocios.js, br-financas.js e br-casa.js; o que depende do estado, em br-estados-dados.js e br-estados.js.
   JANEIRO: portaria do INSS (faixas, teto, salário-família), tabela do seguro-desemprego e limite do abono. */
(function () {
  'use strict';
  const C = window.Calc;
  const $f = (n, f) => C.fmt(n, f || 'dinero', 'br');
  const n = (x, d = 2) => x.toLocaleString('pt-BR', { maximumFractionDigits: d });
  const REVISADO = '2026-12-28';

  /* ---------- Valores em vigor ---------- */
  const D = {
    sm: 1743, // Decreto 13.219/2026, desde 1º/01/2027
    /* Portaria Interministerial MPS/MF 13/2026 [até, alíquota]. A tabela de 2027 sai em janeiro */
    inss: [[1621, 0.075], [2902.84, 0.09], [4354.27, 0.12], [8475.55, 0.14]], teto: 8475.55,
    salarioFamilia: { cota: 67.54, limite: 1980.38 },
    /* Lei 15.191/2025 e Lei 15.270/2025: tabela mensal [até, alíquota, parcela a deduzir] */
    irrf: [[2428.80, 0, 0], [2826.65, 0.075, 182.16], [3751.05, 0.15, 394.16], [4664.68, 0.225, 675.49], [Infinity, 0.275, 908.73]],
    ir: { dependente: 189.59, simplificado: 607.20, idoso: 1903.98 },
    irAnual: { faixas: [[29145.60, 0], [33919.80, 0.075], [45012.60, 0.15], [55976.16, 0.225], [Infinity, 0.275]], dependente: 2275.08, educacao: 3561.50, simplificado: 17640 },
    plr: [[8214.40, 0], [9922.28, 0.075], [13167, 0.15], [16380.38, 0.225], [Infinity, 0.275]],
    seguro: { f1: 2222.17, f2: 3703.99, base2: 1777.74, teto: 2518.65 },
    fgts: 0.08,
    /* EC 141/2026: 42 horas por semana desde 16/12/2026 e 40 desde 16/12/2027 */
    jornadas: [['42', '42 horas por semana'], ['40', '40 horas'], ['36', '36 horas'], ['30', '30 horas']],
    /* Copom e B3, dezembro de 2026; poupança do mês */
    selic: 13.75, cdi: 13.65, poupancaMes: 0.67, ipca12: 4.63, igpm12: 6.26, dolar: 5.65
  };

  const F = {
    sm: { t: 'Decreto 13.219/2026 (salário mínimo)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/d13219.htm' },
    inss: { t: 'Portaria MPS/MF 13/2026 (tabela do INSS)', url: 'https://www.normaslegais.com.br/legislacao/portaria-interministerial-mps-mf-13-2026.htm' },
    ir: { t: 'Lei 15.270/2025 (redução do IR)', url: 'https://www2.camara.leg.br/legin/fed/lei/2025/lei-15270-26-novembro-2025-798354-publicacaooriginal-177117-pl.html' },
    irrf: { t: 'Tabela do IRRF', url: 'https://www.portaltributario.com.br/guia/tabelairf.html' },
    clt: { t: 'CLT', url: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm' },
    jornada: { t: 'EC 141/2026: jornada de 42 e 40 horas', url: 'https://www.barbieriadvogados.com/escala-6x1/' },
    seguro: { t: 'Ministério do Trabalho: seguro-desemprego', url: 'https://agenciagov.ebc.com.br/noticias/202601/mte-reajusta-valores-do-beneficio-seguro-desemprego' },
    lei13: { t: 'Lei 4.090/1962 (13º salário)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l4090.htm' },
    fgts: { t: 'Lei 8.036/1990 (FGTS)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l8036consol.htm' },
    aviso: { t: 'Lei 12.506/2011 (aviso prévio)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12506.htm' },
    dsr: { t: 'Lei 605/1949 (repouso semanal)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l0605.htm' },
    plr: { t: 'Tabela da PLR (Receita Federal)', url: 'https://www.contabeis.com.br/noticias/72949/receita-federal-divulga-nova-tabela-de-tributacao-para-plr/' },
    saque: { t: 'Saque-aniversário: faixas e calendário de 2027', url: 'https://meutudo.com.br/blog/tabelas/calendario-saque-aniversario-fgts/' },
    vt: { t: 'Lei 7.418/1985 (vale-transporte)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l7418.htm' },
    estagio: { t: 'Lei 11.788/2008 (estágio)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2008/lei/l11788.htm' },
    domestica: { t: 'Lei Complementar 150/2015 (trabalho doméstico)', url: 'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp150.htm' }
  };

  /* ---------- Contas compartilhadas ---------- */
  /* Soma por faixas: [[até, alíquota], …] */
  const porFaixas = (v, t) => { let s = 0, de = 0; for (const [ate, a] of t) { if (v <= de) break; s += (Math.min(v, ate) - de) * a; de = ate; } return s; };
  const inss = v => porFaixas(Math.min(Math.max(0, v), D.teto), D.inss);
  /* IR mensal na fonte. deducoes: INSS, dependentes, pensão… (compara com o desconto simplificado) */
  function irrf(tributavel, deducoes) {
    const ded = Math.max(D.ir.simplificado, deducoes || 0), base = Math.max(0, tributavel - ded);
    const f = D.irrf.find(x => base <= x[0]), tabela = Math.max(0, base * f[1] - f[2]);
    const reducao = tributavel <= 5000 ? tabela : tributavel <= 7350 ? Math.min(tabela, Math.max(0, 978.62 - 0.133145 * tributavel)) : 0;
    return { base, tabela, reducao, imposto: tabela - reducao, aliq: f[1], simplificado: ded === D.ir.simplificado };
  }
  function irAnual(tributavel, base) {
    const tabela = porFaixas(Math.max(0, base), D.irAnual.faixas);
    const reducao = tributavel <= 60000 ? Math.min(tabela, 2694.15) : tributavel <= 88200 ? Math.min(tabela, Math.max(0, 8429.73 - 0.095575 * tributavel)) : 0;
    return { tabela, reducao, imposto: tabela - reducao };
  }
  function liquido(bruto, dep, outros) {
    const i = inss(bruto), r = irrf(bruto, i + (dep || 0) * D.ir.dependente);
    return { inss: i, ir: r.imposto, r, liquido: bruto - i - r.imposto - (outros || 0) };
  }
  const horasMes = j => +j * 5; // 42 h → 210, 40 h → 200
  const inteiro = x => Math.max(0, Math.floor(x || 0));
  const parse = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const mais = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
  const dias = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const data = d => d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
  /* Prestação da tabela Price */
  const price = (pv, i, k) => i ? pv * i / (1 - Math.pow(1 + i, -k)) : pv / k;
  /* Taxa mensal que iguala o valor recebido às parcelas */
  function taxaDe(pv, pmt, k) { let a = 0, b = 1; for (let j = 0; j < 80; j++) { const m = (a + b) / 2; if (price(pv, m, k) > pmt) b = m; else a = m; } return a; }
  const aoMes = a => Math.pow(1 + a / 100, 1 / 12) - 1, aoAno = i => (Math.pow(1 + i, 12) - 1) * 100;

  /* Feriados nacionais */
  function pascoa(y) { const a = y % 19, b = y / 100 | 0, c = y % 100, d = b / 4 | 0, e = b % 4, g = ((8 * b + 13) / 25) | 0, h = (19 * a + b - d - g + 15) % 30, i = c / 4 | 0, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = ((a + 11 * h + 19 * l) / 433) | 0, mes = ((h + l - 7 * m + 90) / 25) | 0, dia = (h + l - 7 * m + 33 * mes + 19) % 32; return new Date(y, mes - 1, dia); }
  const feriados = y => { const p = pascoa(y); return [[new Date(y, 0, 1), 'Confraternização Universal'], [mais(p, -2), 'Sexta-feira Santa'], [new Date(y, 3, 21), 'Tiradentes'], [new Date(y, 4, 1), 'Dia do Trabalho'], [new Date(y, 8, 7), 'Independência'], [new Date(y, 9, 12), 'Nossa Senhora Aparecida'], [new Date(y, 10, 2), 'Finados'], [new Date(y, 10, 15), 'Proclamação da República'], [new Date(y, 10, 20), 'Consciência Negra'], [new Date(y, 11, 25), 'Natal']]; };
  const pontos = y => { const p = pascoa(y); return [[mais(p, -48), 'Carnaval (segunda)'], [mais(p, -47), 'Carnaval (terça)'], [mais(p, 60), 'Corpus Christi']]; };

  /* ---------- Montagem das calculadoras ---------- */
  const fila = f => Array.isArray(f) ? { l: f[0], v: f[1], f: f[2], u: f[3] } : f;
  /* saida(rótulo, valor, linhas, explicação, { f, u, barra }) */
  const saida = (l, v, filas, explicacion, o = {}) => {
    const fs = (filas || []).filter(Boolean).map(fila);
    if ([v, ...fs.map(f => f.v)].some(x => typeof x === 'number' && !isFinite(x))) return erro('Confira os dados: falta preencher algum campo.');
    return { principal: { l, v, f: o.f, u: o.u }, filas: fs, explicacion: [].concat(explicacion).filter(Boolean), barra: o.barra && o.barra.map(([l, v, c]) => ({ l, v, c })) };
  };
  const erro = t => ({ error: t });
  const R = d => C.registrar(Object.assign({ pais: 'br', actualizado: REVISADO }, d));
  const din = (id, label, valor, nota) => ({ id, label, tipo: 'dinero', valor, nota });
  const num = (id, label, valor, u, nota) => ({ id, label, tipo: 'num', valor, u, nota });
  const pct = (id, label, valor, nota) => ({ id, label, tipo: 'pct', valor, nota });
  const op = (id, label, valor, opciones, nota) => ({ id, label, tipo: 'opciones', valor, opciones, nota });
  const dt = (id, label, valor, nota) => ({ id, label, tipo: 'fecha', valor, nota });
  const simNao = (id, label, valor, nota) => op(id, label, valor || 'nao', [['nao', 'Não'], ['sim', 'Sim']], nota);
  const COR = { a: '#4fc1c6', b: '#e8452c', c: '#f7e463', d: '#8c9bff', e: '#ff9f6b' };

  const proxDia = (dia, mes) => hoje => { for (let k = 0; k < 24; k++) { const d = new Date(hoje.getFullYear(), hoje.getMonth() + k, dia); if (mes != null && d.getMonth() !== mes) continue; if (d >= hoje) return d; } return null; };

  C.datosPais('br', {
    datos: D,
    dolar: { url: 'https://br.dolarapi.com/v1/cotacoes', local: 'Reais', tipos: [['USD', 'Dólar comercial']], ejemplo: '5,65' },
    temas: 'salário, férias, rescisão, imposto de renda, aposentadoria, MEI, financiamento',
    ejemplos: ['quanto sobra de um salário de 4000', 'férias com salário de 3500', 'fui demitido e ganhava 3000', 'financiamento de 300 mil em 360 meses', 'quanto rende 10 mil no CDB em 12 meses', 'seguro-desemprego com salário de 2500'],
    perfiles: {
      empregado: { nombre: 'Trabalho com carteira assinada', calcs: ['br/salario-liquido', 'br/decimo-terceiro', 'br/ferias', 'br/horas-extras', 'br/rescisao', 'br/seguro-desemprego', 'br/saldo-fgts', 'br/imposto-de-renda-anual'] },
      autonomo: { nombre: 'Sou autônomo ou PJ', calcs: ['br/clt-ou-pj', 'br/inss-autonomo', 'br/carne-leao', 'br/recibo-autonomo-rpa', 'br/fator-r', 'br/valor-hora-pj'] },
      mei: { nombre: 'Sou MEI', calcs: ['br/das-mei', 'br/limite-mei', 'br/lucro-isento-mei', 'br/taxa-maquininha', 'br/preco-de-venda', 'br/simples-nacional'] },
      empresa: { nombre: 'Tenho empresa', calcs: ['br/simples-nacional', 'br/lucro-presumido', 'br/simples-ou-presumido', 'br/custo-funcionario', 'br/pro-labore', 'br/cbs-ibs'] },
      aposentado: { nombre: 'Sou aposentado ou pensionista', calcs: ['br/ir-aposentado', 'br/consignado-inss', 'br/bpc-loas', 'br/pensao-por-morte'] },
      futuro: { nombre: 'Quero me aposentar', calcs: ['br/quando-aposentar', 'br/valor-aposentadoria', 'br/pontos-aposentadoria', 'br/viver-de-renda', 'br/previdencia-privada'] },
      casa: { nombre: 'Quero comprar casa ou carro', calcs: ['br/financiamento-imovel', 'br/minha-casa-minha-vida', 'br/custos-compra-imovel', 'br/financiamento-veiculo', 'br/consorcio'] },
      familia: { nombre: 'Recebo ou busco benefícios sociais', calcs: ['br/bolsa-familia', 'br/pe-de-meia', 'br/salario-familia', 'br/abono-pis', 'br/tarifa-social-energia', 'br/bpc-loas'] }
    },
    notaVencimientos: 'Datas gerais. Se o dia cair em fim de semana ou feriado, confira se o prazo antecipa ou adia.',
    vencimientos: [
      { perfiles: ['mei'], titulo: 'DAS do MEI', detalle: 'Guia mensal do MEI, referente ao mês anterior.', proxima: proxDia(20) },
      { perfiles: ['mei'], titulo: 'Declaração anual do MEI (DASN-SIMEI)', detalle: 'Informe o faturamento do ano anterior até 31 de maio.', proxima: proxDia(31, 4) },
      { perfiles: ['empresa'], titulo: 'DAS do Simples Nacional', detalle: 'Referente ao faturamento do mês anterior.', proxima: proxDia(20) },
      { perfiles: ['autonomo'], titulo: 'INSS do contribuinte individual (GPS)', detalle: 'Referente ao mês anterior, até o dia 15.', proxima: proxDia(15) },
      { perfiles: ['empregado'], titulo: '13º salário: primeira parcela', detalle: 'A empresa paga até 30 de novembro.', proxima: proxDia(30, 10) },
      { perfiles: ['empregado'], titulo: '13º salário: segunda parcela', detalle: 'A empresa paga até 20 de dezembro.', proxima: proxDia(20, 11) },
      { perfiles: ['empregado', 'autonomo', 'empresa'], titulo: 'Declaração do Imposto de Renda', detalle: 'O prazo costuma terminar em 31 de maio. A Receita confirma a cada ano.', proxima: proxDia(31, 4) }
    ],
    util: { $f, n, D, F, porFaixas, inss, irrf, irAnual, liquido, horasMes, inteiro, parse, mais, dias, data, price, taxaDe, aoMes, aoAno, feriados, pontos, saida, erro, R, din, num, pct, op, dt, simNao, COR, REVISADO }
  });

  /* ==================== TRABALHO E SALÁRIO ==================== */
  const avisoTabela = 'Usa a tabela do INSS em vigor, de 2026: a de 2027 é publicada em janeiro.';
  const T = d => R(Object.assign({ cat: 'trabajo' }, d));

  T({
    id: 'salario-liquido', prioridad: 9, titulo: 'Calculadora de salário líquido', corto: 'Quanto cai na conta depois do INSS e do Imposto de Renda.',
    desc: 'Informe o salário bruto e veja o desconto do INSS, o Imposto de Renda e quanto você recebe na mão.',
    fuentes: [F.inss, F.irrf, F.ir],
    ayuda: `O INSS é calculado por faixas, de 7,5% a 14%, até o teto de ${$f(D.teto)}. O IR usa a tabela mensal, com o maior desconto entre as suas deduções e o simplificado de ${$f(D.ir.simplificado)}, e depois a redução da Lei 15.270/2025, que zera o imposto até R$ 5.000. ${avisoTabela}`,
    campos: [din('bruto', 'Salário bruto', 4000), num('dep', 'Dependentes no Imposto de Renda', 0), din('outros', 'Outros descontos', 0, 'Vale-transporte, plano de saúde, pensão descontada em folha…')],
    calcular(v) {
      if (!(v.bruto > 0)) return erro('Informe o salário bruto.');
      const o = Math.max(0, v.outros || 0), r = liquido(v.bruto, inteiro(v.dep), o);
      return saida('Salário líquido', r.liquido, [['Salário bruto', v.bruto], ['INSS', -r.inss], ['Imposto de Renda', 0 - r.ir], o && ['Outros descontos', -o], ['FGTS (a empresa deposita à parte)', v.bruto * D.fgts]],
        [`De ${$f(v.bruto)} você recebe <strong>${$f(r.liquido)}</strong>, ou ${n(r.liquido / v.bruto * 100, 1)}% do bruto.`, r.ir === 0 ? 'Você não paga Imposto de Renda na fonte com esse salário.' : r.r.reducao ? `A redução da nova lei diminui seu imposto em ${$f(r.r.reducao)} por mês.` : 'Acima de R$ 7.350 por mês não há redução do imposto.'],
        { barra: [['Líquido', r.liquido, COR.a], ['INSS', r.inss, COR.c], ['Imposto de Renda', r.ir, COR.b]] });
    },
    claves: [/salario liquido|quanto (sobra|recebo|cai|fica)|liquido|na mao|ganho/], desdeTexto: h => ({ bruto: h.montos[0], dep: h.hijos || undefined })
  });

  T({
    id: 'salario-bruto', prioridad: 10, titulo: 'Do salário líquido ao bruto', corto: 'Que salário bruto pedir para receber o que você quer.',
    desc: 'Diga quanto quer receber na mão e calculamos o salário bruto que precisa negociar, já com INSS e Imposto de Renda.',
    fuentes: [F.inss, F.irrf, F.ir], ayuda: `Procura o salário bruto que, depois do INSS e do IR, deixa o líquido informado. ${avisoTabela}`,
    campos: [din('liq', 'Salário líquido desejado', 5000), num('dep', 'Dependentes no Imposto de Renda', 0)],
    calcular(v) {
      if (!(v.liq > 0)) return erro('Informe quanto você quer receber.');
      let a = v.liq, b = v.liq * 2 + 2000; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (liquido(m, inteiro(v.dep)).liquido < v.liq) a = m; else b = m; }
      const r = liquido(b, inteiro(v.dep));
      return saida('Salário bruto necessário', b, [['INSS', -r.inss], ['Imposto de Renda', 0 - r.ir], ['Salário líquido', r.liquido], ['Custo do FGTS para a empresa', b * D.fgts]], `Para receber ${$f(v.liq)} na mão, peça um salário bruto de <strong>${$f(b)}</strong>. A diferença de ${$f(b - v.liq)} vai para o INSS e o Imposto de Renda.`);
    },
    claves: [/salario bruto|bruto para|quero receber/], desdeTexto: h => ({ liq: h.montos[0], dep: h.hijos || undefined })
  });

  T({
    id: 'desconto-inss', prioridad: 6, titulo: 'Desconto do INSS no salário', corto: 'O INSS faixa por faixa e a alíquota que você paga de verdade.',
    desc: 'Veja quanto do seu salário vai para o INSS, em cada faixa, e qual é a sua alíquota efetiva.',
    fuentes: [F.inss], ayuda: `Cada parte do salário paga a alíquota da sua faixa: 7,5%, 9%, 12% e 14%. Acima do teto de ${$f(D.teto)} não há desconto. ${avisoTabela}`,
    campos: [din('sal', 'Salário bruto', 3500), op('tipo', 'Seu vínculo', 'clt', [['clt', 'CLT, doméstico ou avulso'], ['pro', 'Sócio ou autônomo que presta serviço a empresa']])],
    calcular(v) {
      if (!(v.sal > 0)) return erro('Informe o salário.');
      if (v.tipo === 'pro') { const x = Math.min(v.sal, D.teto) * 0.11; return saida('Desconto do INSS', x, [['Base de cálculo', Math.min(v.sal, D.teto)], ['Alíquota', 11, 'pct']], `Quem recebe pró-labore ou presta serviço a uma empresa paga 11% até o teto: <strong>${$f(x)}</strong>.`); }
      let de = 0; const fs = D.inss.map(([ate, a]) => { const p = Math.max(0, Math.min(v.sal, ate) - de); const r = [`${n(a * 100, 1)}% sobre ${$f(p)}`, p * a]; de = ate; return p > 0 && r; }), t = inss(v.sal);
      return saida('Desconto do INSS', t, [...fs, ['Alíquota efetiva', t / v.sal * 100, 'pct']], [`Você paga <strong>${$f(t)}</strong> por mês, o que equivale a ${n(t / v.sal * 100)}% do salário.`, v.sal >= D.teto ? `Você já está no teto: o desconto não sobe mais, mesmo com aumento.` : `O desconto máximo é de ${$f(inss(D.teto))}.`]);
    },
    claves: [/desconto (do |de )?inss|\binss\b/], desdeTexto: h => ({ sal: h.montos[0] })
  });

  T({
    id: 'imposto-renda-salario', prioridad: 7, titulo: 'Imposto de Renda no salário (IRRF)', corto: 'O IR descontado na folha, com a redução até R$ 7.350.',
    desc: 'Calcule o Imposto de Renda retido na fonte, compare com o desconto simplificado e veja quanto a nova lei reduz.',
    fuentes: [F.irrf, F.ir], ayuda: `Compara as deduções legais (INSS, ${$f(D.ir.dependente)} por dependente e pensão alimentícia) com o desconto simplificado de ${$f(D.ir.simplificado)} e usa a maior. Até R$ 5.000 de rendimento o imposto é zero; daí até R$ 7.350 a redução diminui aos poucos.`,
    campos: [din('bruto', 'Rendimento tributável do mês', 6500), num('dep', 'Dependentes', 0), din('pensao', 'Pensão alimentícia judicial paga', 0)],
    calcular(v) {
      if (!(v.bruto > 0)) return erro('Informe o rendimento do mês.');
      const i = inss(v.bruto), ded = i + inteiro(v.dep) * D.ir.dependente + Math.max(0, v.pensao || 0), r = irrf(v.bruto, ded);
      return saida('Imposto retido no mês', r.imposto, [['INSS', i], [r.simplificado ? 'Desconto simplificado usado' : 'Deduções usadas', Math.max(ded, D.ir.simplificado)], ['Base de cálculo', r.base], ['Imposto pela tabela', r.tabela], ['Redução da Lei 15.270', 0 - r.reducao], ['Alíquota efetiva', r.imposto / v.bruto * 100, 'pct']],
        [r.imposto > 0 ? `Seu desconto é de <strong>${$f(r.imposto)}</strong>, ${n(r.imposto / v.bruto * 100, 1)}% do que você ganha.` : 'Com esse rendimento <strong>você não paga IR</strong> na fonte.', r.imposto && r.aliq ? `A alíquota de ${n(r.aliq * 100, 1)}% vale só para a parte da base que está na última faixa.` : '']);
    },
    claves: [/irrf|imposto de renda (no|do) salario|ir na fonte|retido/], desdeTexto: h => ({ bruto: h.montos[0], dep: h.hijos || undefined })
  });

  T({
    id: 'decimo-terceiro', prioridad: 9, titulo: 'Calculadora de 13º salário', corto: 'Primeira e segunda parcela, com os descontos.',
    desc: 'Calcule o 13º inteiro ou proporcional, quanto vem em cada parcela e quanto é descontado de INSS e IR.',
    fuentes: [F.lei13, F.inss, F.ir], ayuda: `É 1/12 do salário por mês trabalhado; vale o mês com 15 dias ou mais. A primeira parcela, até 30 de novembro, é metade do bruto sem descontos. O INSS e o IR saem todos da segunda, até 20 de dezembro. ${avisoTabela}`,
    campos: [din('sal', 'Salário bruto', 3500), num('meses', 'Meses trabalhados no ano', 12, 'meses'), din('media', 'Média mensal de horas extras e comissões', 0), num('dep', 'Dependentes', 0)],
    calcular(v) {
      const m = Math.min(12, inteiro(v.meses)); if (!(v.sal > 0) || !m) return erro('Informe o salário e os meses trabalhados.');
      const b = (v.sal + Math.max(0, v.media || 0)) * m / 12, r = liquido(b, inteiro(v.dep)), p1 = b / 2;
      return saida('13º líquido', r.liquido, [['13º bruto', b], ['Primeira parcela', p1], ['INSS', -r.inss], ['Imposto de Renda', 0 - r.ir], ['Segunda parcela', r.liquido - p1]], `Por ${m} ${m === 1 ? 'mês' : 'meses'} de trabalho você recebe <strong>${$f(r.liquido)}</strong>: ${$f(p1)} até 30 de novembro e ${$f(r.liquido - p1)} até 20 de dezembro.`,
        { barra: [['Primeira', p1, COR.a], ['Segunda', r.liquido - p1, COR.d], ['Descontos', r.inss + r.ir, COR.b]] });
    },
    claves: [/13|decimo/], desdeTexto: h => ({ sal: h.montos.filter(x => x !== 13)[0], meses: h.meses || undefined })
  });

  T({
    id: 'ferias', prioridad: 9, titulo: 'Calculadora de férias', corto: 'Férias com 1/3, venda de dias e descontos.',
    desc: 'Calcule quanto você recebe de férias, com o terço constitucional, a venda de até 10 dias e os descontos de INSS e IR.',
    fuentes: [F.clt, F.inss, F.ir], ayuda: `Férias = salário ÷ 30 × dias + 1/3. O abono (venda de até 1/3 dos dias) também leva 1/3 e não paga INSS nem IR. O valor deve ser pago até dois dias antes do descanso. ${avisoTabela}`,
    campos: [din('sal', 'Salário bruto', 3500), num('dias', 'Dias de descanso', 30, 'dias'), op('venda', 'Vender dias (abono)', '0', [['0', 'Não'], ['10', '10 dias']]), num('dep', 'Dependentes', 0)],
    calcular(v) {
      const ab = +v.venda, d = Math.min(30 - ab, inteiro(v.dias)); if (!(v.sal > 0) || !d) return erro('Informe o salário e os dias de férias.');
      const fer = v.sal / 30 * d, terco = fer / 3, r = liquido(fer + terco, inteiro(v.dep)), abono = v.sal / 30 * ab * 4 / 3, t = r.liquido + abono;
      return saida('Férias líquidas', t, [[`Férias (${d} dias)`, fer], ['Terço constitucional', terco], ab && ['Abono de 10 dias com 1/3', abono], ['INSS', -r.inss], ['Imposto de Renda', 0 - r.ir]],
        [`Você recebe <strong>${$f(t)}</strong> antes de sair de férias.`, 'Lembre que esse valor já inclui o salário dos dias de descanso: no mês seguinte o pagamento vem menor.', ab ? `Vender 10 dias rende ${$f(abono)} sem descontos, e você trabalha esses dias recebendo o salário normal.` : '']);
    },
    claves: [/ferias/], desdeTexto: h => ({ sal: h.montos[0], dias: h.dias || undefined, venda: /vend|abono/.test(h.texto) ? '10' : undefined })
  });

  /* Meses com 15 dias ou mais entre duas datas, dentro do mesmo ano */
  function avos13(ini, fim) { let k = 0; const a = new Date(Math.max(+ini, +new Date(fim.getFullYear(), 0, 1))); for (let m = a.getMonth(); m <= fim.getMonth(); m++) { const p = new Date(Math.max(+a, +new Date(fim.getFullYear(), m, 1))), u = new Date(Math.min(+fim, +new Date(fim.getFullYear(), m + 1, 0))); if (dias(p, u) + 1 >= 15) k++; } return k; }
  function avosFerias(ini, fim) { let a = new Date(ini); while (new Date(a.getFullYear() + 1, a.getMonth(), a.getDate()) <= fim) a = new Date(a.getFullYear() + 1, a.getMonth(), a.getDate()); let k = 0; while (k < 12) { const p = new Date(a.getFullYear(), a.getMonth() + k + 1, a.getDate()); if (p <= mais(fim, 1)) { k++; continue; } if (dias(new Date(a.getFullYear(), a.getMonth() + k, a.getDate()), fim) + 1 >= 15) k++; break; } return k; }
  const anosDe = (a, b) => { let y = b.getFullYear() - a.getFullYear(); if (new Date(a.getFullYear() + y, a.getMonth(), a.getDate()) > b) y--; return Math.max(0, y); };
  const diasAviso = anos => Math.min(90, 30 + 3 * anos);

  T({
    id: 'rescisao', prioridad: 10, titulo: 'Calculadora de rescisão', corto: 'Quanto você recebe ao sair do emprego, em cada tipo de demissão.',
    desc: 'Calcule saldo de salário, aviso prévio, 13º, férias e multa do FGTS na demissão sem justa causa, no acordo, no pedido de demissão e na justa causa.',
    fuentes: [F.clt, F.aviso, F.fgts, F.inss], ayuda: `Saldo = salário ÷ 30 × dias trabalhados no mês. O aviso é de 30 dias mais 3 por ano completo, até 90, e quando é indenizado conta para o 13º e as férias. A multa é de 40% do FGTS (20% no acordo). Se não souber o saldo, deixe zero e estimamos 8% do salário atual por mês. ${avisoTabela}`,
    campos: [din('sal', 'Último salário bruto', 3000), op('tipo', 'Tipo de saída', 'sem', [['sem', 'Demissão sem justa causa'], ['acordo', 'Acordo entre as partes'], ['pedido', 'Pedido de demissão'], ['com', 'Demissão por justa causa']]), dt('ini', 'Data de admissão', '2023-03-01'), dt('fim', 'Último dia de trabalho', '2027-01-15'), op('aviso', 'Aviso prévio', 'ind', [['ind', 'Indenizado (não trabalhado)'], ['trab', 'Trabalhado ou dispensado']]), num('venc', 'Períodos de férias vencidas', 0), din('fgts', 'Saldo do FGTS desta empresa', 0, 'Está no aplicativo FGTS. Com zero, fazemos uma estimativa.')],
    calcular(v) {
      const a = parse(v.ini), b = parse(v.fim); if (!(v.sal > 0) || !a || !b || b <= a) return erro('Confira o salário e as datas.');
      const s = v.sal, anos = anosDe(a, b), sem = v.tipo === 'sem', acordo = v.tipo === 'acordo', justa = v.tipo === 'com', ind = v.aviso === 'ind' && !justa;
      const saldo = s / 30 * Math.min(30, b.getMonth() === a.getMonth() && b.getFullYear() === a.getFullYear() ? dias(a, b) + 1 : b.getDate());
      const da = (sem || acordo) && ind ? diasAviso(anos) * (acordo ? 0.5 : 1) : 0, aviso = s / 30 * da, desc = v.tipo === 'pedido' && ind ? s : 0;
      const proj = mais(b, Math.round(da)), k13 = justa ? 0 : avos13(new Date(Math.max(+a, +new Date(proj.getFullYear(), 0, 1))), proj), virou = !justa && proj.getFullYear() > b.getFullYear() ? avos13(a, new Date(b.getFullYear(), 11, 31)) : 0;
      const t13 = s / 12 * (k13 + virou), kf = justa ? 0 : avosFerias(a, proj) % 12, fp = s / 12 * kf * 4 / 3, fv = s * inteiro(v.venc) * 4 / 3;
      const mesesTot = Math.max(1, Math.round(dias(a, b) / 30.44)), sf = v.fgts > 0 ? v.fgts : s * D.fgts * (mesesTot + mesesTot / 12), dep = (saldo + aviso + t13) * D.fgts;
      const taxa = sem ? 0.4 : acordo ? 0.2 : 0, multa = (sf + dep) * taxa, i1 = inss(saldo), i2 = inss(t13), ir = irrf(saldo, i1).imposto + irrf(t13, i2).imposto;
      const tot = saldo + aviso + t13 + fp + fv - i1 - i2 - ir - desc;
      const saque = sem ? sf + dep : acordo ? (sf + dep) * 0.8 : 0;
      return saida('Rescisão líquida, com a multa do FGTS', tot + multa, [['Saldo de salário', saldo], aviso && [`Aviso prévio indenizado (${n(da, 0)} dias)`, aviso], desc && ['Desconto do aviso não cumprido', -desc], !justa && [`13º proporcional (${k13 + virou}/12)`, t13], kf && [`Férias proporcionais com 1/3 (${kf}/12)`, fp], fv && ['Férias vencidas com 1/3', fv], ['INSS e Imposto de Renda', 0 - i1 - i2 - ir], ['Total pago pela empresa', tot], taxa && [`Multa de ${taxa * 100}% do FGTS`, multa], saque && [`Saldo do FGTS que você pode sacar${v.fgts > 0 ? '' : ' (estimado)'}`, saque]],
        [`Você recebe <strong>${$f(tot + multa)}</strong>: ${$f(tot)} da empresa${taxa ? ` e ${$f(multa)} de multa, depositados na conta do FGTS` : ''}.`, 'A empresa tem 10 dias corridos depois do fim do contrato para pagar.', sem ? 'Se você aderiu ao saque-aniversário, em regra saca só a multa, não o saldo.' : acordo ? 'No acordo você saca 80% do FGTS e não tem seguro-desemprego.' : 'Nesse tipo de saída não há multa, saque do FGTS nem seguro-desemprego.']);
    },
    claves: [/rescis|demit|demiss|mandad[oa] embora|justa causa/], desdeTexto: h => ({ sal: h.montos[0], tipo: /pedi|pedido/.test(h.texto) ? 'pedido' : /acordo/.test(h.texto) ? 'acordo' : /justa causa/.test(h.texto) && !/sem justa/.test(h.texto) ? 'com' : undefined })
  });

  T({
    id: 'aviso-previo', prioridad: 10, titulo: 'Calculadora de aviso prévio', corto: 'Quantos dias são, até quando vai e quanto vale.',
    desc: 'Veja quantos dias de aviso prévio correspondem ao seu tempo de casa, a data final e o valor se for indenizado.',
    fuentes: [F.aviso, F.clt], ayuda: 'São 30 dias mais 3 por ano completo na mesma empresa, até 90. Os dias extras valem quando a empresa demite. Quem pede demissão cumpre 30 dias. No aviso trabalhado dado pela empresa, você pode sair 2 horas mais cedo ou faltar 7 dias seguidos.',
    campos: [din('sal', 'Salário bruto', 3000), dt('ini', 'Data de admissão', '2021-05-10'), dt('com', 'Data do aviso', '2027-01-11'), op('quem', 'Quem encerra o contrato', 'emp', [['emp', 'A empresa'], ['eu', 'Eu pedi demissão']])],
    calcular(v) {
      const a = parse(v.ini), b = parse(v.com); if (!a || !b || b <= a) return erro('Confira as datas.');
      const anos = anosDe(a, b), d = v.quem === 'eu' ? 30 : diasAviso(anos), fim = mais(b, d), val = (v.sal || 0) / 30 * d;
      return saida('Dias de aviso prévio', d, [['Anos completos na empresa', anos, 'entero'], ['Fim do aviso', data(fim), 'texto'], ['Valor do aviso indenizado', val]], [`O aviso começa a contar no dia seguinte e termina em <strong>${data(fim)}</strong>.`, v.quem === 'eu' ? `Se você não cumprir, a empresa pode descontar até ${$f(val)}.` : `Se a empresa dispensar o cumprimento, paga ${$f(val)}.`], { f: 'entero', u: 'dias' });
    },
    claves: [/aviso previo|aviso/], desdeTexto: h => ({ sal: h.montos[0] })
  });

  T({
    id: 'horas-extras', prioridad: 8, titulo: 'Calculadora de horas extras', corto: 'Horas extras a 50% e 100%, com o descanso semanal.',
    desc: 'Calcule o valor da sua hora com a jornada nova de 42 horas, das horas extras e do reflexo no descanso semanal.',
    fuentes: [F.clt, F.jornada, F.dsr], ayuda: 'Hora normal = salário ÷ horas do mês (210 para 42 horas por semana, 200 para 40). A extra vale pelo menos 50% a mais, e 100% em domingos e feriados não compensados. O reflexo no descanso é o total das extras ÷ dias úteis × dias de descanso. Sua convenção coletiva pode prever adicionais maiores.',
    campos: [din('sal', 'Salário bruto', 3000), op('jor', 'Jornada', '42', D.jornadas), num('h50', 'Horas extras a 50%', 10, 'horas'), num('h100', 'Horas extras a 100%', 0, 'horas'), num('uteis', 'Dias trabalhados no mês', 21, 'dias'), num('desc', 'Dias de descanso e feriados', 9, 'dias')],
    calcular(v) {
      if (!(v.sal > 0)) return erro('Informe o salário.');
      const h = v.sal / horasMes(v.jor), a = h * 1.5 * (v.h50 || 0), b = h * 2 * (v.h100 || 0), dsr = v.uteis > 0 ? (a + b) / v.uteis * (v.desc || 0) : 0, t = a + b + dsr;
      return saida('Total das horas extras', t, [['Valor da hora normal', h], ['Hora extra a 50%', h * 1.5], ['Horas a 50%', a], b && ['Horas a 100%', b], ['Reflexo no descanso semanal', dsr]], [`Você recebe <strong>${$f(t)}</strong> brutos a mais no mês.`, v.jor === '42' ? `Com a jornada de 42 horas sua hora vale ${$f(h)}. Antes, com 44 horas, valia ${$f(v.sal / 220)}.` : 'Esse valor entra no cálculo do INSS, do IR, do FGTS, das férias e do 13º.']);
    },
    claves: [/horas? extras?/], desdeTexto: h => ({ sal: h.montos[0], h50: h.horas })
  });

  T({
    id: 'valor-hora', prioridad: 5, titulo: 'Valor da hora e do dia de trabalho', corto: 'Quanto vale a sua hora com 42, 40 ou 36 horas semanais.',
    desc: 'Descubra quanto você ganha por hora, por dia e por minuto, e como fica com a mudança da jornada.',
    fuentes: [F.jornada, F.sm], ayuda: 'O divisor é a jornada semanal × 5: 210 horas para 42 por semana e 200 para 40. O dia vale o salário ÷ 30. A Emenda Constitucional 141/2026 proíbe reduzir o salário por causa da jornada menor.',
    campos: [din('sal', 'Salário bruto', 2500), op('jor', 'Jornada', '42', D.jornadas)],
    calcular(v) {
      if (!(v.sal > 0)) return erro('Informe o salário.');
      const h = v.sal / horasMes(v.jor), piso = D.sm / 210;
      return saida('Valor da hora', h, [['Horas por mês', horasMes(v.jor), 'entero'], ['Valor do dia', v.sal / 30], ['Hora com jornada de 40 (desde 16/12/2027)', v.sal / 200], ['Hora do salário mínimo (42 horas)', piso]], `Sua hora vale <strong>${$f(h)}</strong>. Uma compra de R$ 200 custa ${n(200 / h, 1)} horas do seu trabalho.`);
    },
    claves: [/valor (da|por) hora|quanto (vale|ganho por) .*hora|por hora/], desdeTexto: h => ({ sal: h.montos[0] })
  });

  T({
    id: 'adicional-noturno', prioridad: 8, titulo: 'Calculadora de adicional noturno', corto: 'Quanto você ganha a mais por trabalhar à noite.',
    desc: 'Calcule o adicional noturno urbano ou rural, com a hora reduzida de 52 minutos e 30 segundos.',
    fuentes: [F.clt, F.jornada], ayuda: 'Na cidade, o trabalho das 22h às 5h paga pelo menos 20% a mais, e cada 52 minutos e 30 segundos contam como uma hora. No campo o adicional é de 25% e a hora é normal.',
    campos: [din('sal', 'Salário bruto', 2500), op('jor', 'Jornada', '42', D.jornadas), num('h', 'Horas de relógio à noite no mês', 100, 'horas'), op('area', 'Trabalho', 'urb', [['urb', 'Urbano (20%)'], ['rur', 'Rural (25%)']])],
    calcular(v) {
      if (!(v.sal > 0) || !(v.h > 0)) return erro('Informe o salário e as horas.');
      const h = v.sal / horasMes(v.jor), urb = v.area === 'urb', ht = urb ? v.h * 60 / 52.5 : v.h, a = h * ht * (urb ? 0.2 : 0.25);
      return saida('Adicional noturno do mês', a, [['Hora normal', h], ['Adicional por hora', h * (urb ? 0.2 : 0.25)], ['Horas contadas', ht, 'num', 'horas']], [`Você recebe <strong>${$f(a)}</strong> a mais por mês.`, urb ? `As ${n(v.h)} horas de relógio viram ${n(ht, 1)} horas por causa da hora noturna reduzida. Se elas passarem da sua jornada, a diferença é hora extra.` : '']);
    },
    claves: [/noturn/], desdeTexto: h => ({ sal: h.montos[0], h: h.horas })
  });

  T({
    id: 'descanso-semanal-dsr', prioridad: 7, titulo: 'DSR sobre comissões e horas extras', corto: 'O descanso remunerado sobre o que varia no mês.',
    desc: 'Quem recebe comissões ou faz horas extras tem direito ao reflexo no descanso semanal. Calcule quanto é.',
    fuentes: [F.dsr, F.jornada], ayuda: 'DSR = total variável do mês ÷ dias trabalhados × dias de descanso e feriados. Desde 16 de dezembro de 2026 são dois descansos remunerados por semana, e por isso o reflexo ficou maior.',
    campos: [din('var', 'Comissões e horas extras do mês', 1200), num('uteis', 'Dias trabalhados', 21, 'dias'), num('desc', 'Descansos e feriados', 9, 'dias')],
    calcular(v) { if (!(v.var > 0) || !(v.uteis > 0)) return erro('Informe o valor e os dias trabalhados.'); const d = v.var / v.uteis * (v.desc || 0); return saida('DSR a receber', d, [['Média por dia trabalhado', v.var / v.uteis], ['Variável com DSR', v.var + d]], `Sobre ${$f(v.var)} você tem direito a mais <strong>${$f(d)}</strong> de descanso remunerado.`); },
    claves: [/\bdsr\b|descanso semanal|comiss/], desdeTexto: h => ({ var: h.montos[0] })
  });

  T({
    id: 'insalubridade', prioridad: 8, titulo: 'Adicional de insalubridade', corto: '10%, 20% ou 40% do salário mínimo, conforme o grau.',
    desc: 'Calcule o adicional de insalubridade de grau mínimo, médio ou máximo e compare com o de periculosidade.',
    fuentes: [F.clt, F.sm], ayuda: `A CLT prevê 10%, 20% ou 40% sobre o salário mínimo, hoje ${$f(D.sm)}. Algumas convenções coletivas usam o piso da categoria. O grau é definido por laudo. Não se acumula com periculosidade: o trabalhador escolhe o maior.`,
    campos: [op('grau', 'Grau', '0.2', [['0.1', 'Mínimo (10%)'], ['0.2', 'Médio (20%)'], ['0.4', 'Máximo (40%)']]), din('base', 'Base de cálculo', D.sm, 'Salário mínimo ou o piso da convenção.'), din('sal', 'Seu salário-base', 2500)],
    calcular(v) { if (!(v.base > 0)) return erro('Informe a base de cálculo.'); const a = v.base * +v.grau, p = (v.sal || 0) * 0.3; return saida('Adicional por mês', a, [['Salário com o adicional', (v.sal || 0) + a], ['Periculosidade (30% do salário), se fosse o caso', p]], [`Você recebe <strong>${$f(a)}</strong> a mais por mês.`, p > a ? 'Se a sua atividade também for perigosa, o adicional de periculosidade é maior: vale pedir a comparação.' : '']); },
    claves: [/insalubr/], desdeTexto: h => ({ sal: h.montos[0], grau: /maxim/.test(h.texto) ? '0.4' : /minim[oa] grau|grau minimo/.test(h.texto) ? '0.1' : undefined })
  });

  T({
    id: 'periculosidade', prioridad: 8, titulo: 'Adicional de periculosidade', corto: 'Os 30% sobre o salário e o efeito no líquido.',
    desc: 'Calcule o adicional de 30% para quem trabalha com risco e quanto dele chega na sua conta.',
    fuentes: [F.clt, F.inss, F.ir], ayuda: 'São 30% sobre o salário-base, sem gratificações, prêmios ou PLR. Vale para inflamáveis, explosivos, energia elétrica, segurança patrimonial e trabalho com moto, conforme as normas do Ministério do Trabalho.',
    campos: [din('sal', 'Salário-base', 2800)],
    calcular(v) { if (!(v.sal > 0)) return erro('Informe o salário.'); const a = v.sal * 0.3, l = liquido(v.sal + a).liquido - liquido(v.sal).liquido; return saida('Adicional por mês', a, [['Salário bruto com o adicional', v.sal + a], ['Aumento no líquido', l], ['No 13º e nas férias, por ano', a * 7 / 3 - a], ['FGTS a mais por mês', a * D.fgts]], `O adicional é de <strong>${$f(a)}</strong> brutos, e ${$f(l)} chegam na sua conta depois do INSS e do IR.`); },
    claves: [/periculos/], desdeTexto: h => ({ sal: h.montos[0] })
  });

  T({
    id: 'seguro-desemprego', prioridad: 11, titulo: 'Calculadora de seguro-desemprego', corto: 'O valor da parcela e quantas você recebe.',
    desc: 'Calcule o valor e o número de parcelas do seguro-desemprego a partir dos seus últimos salários e do tempo de trabalho.',
    fuentes: [F.seguro, F.sm], ayuda: `Usa a média dos três últimos salários. Até ${$f(D.seguro.f1)}: 80%. Até ${$f(D.seguro.f2)}: ${$f(D.seguro.base2)} mais 50% do que passar de ${$f(D.seguro.f1)}. Acima disso, ${$f(D.seguro.teto)}. Faixas de 2026: as de 2027 saem em janeiro. A parcela nunca é menor que o salário mínimo (${$f(D.sm)} em 2027).`,
    campos: [din('sal', 'Média dos 3 últimos salários', 2500), num('meses', 'Meses com carteira nos últimos 36', 24, 'meses'), op('ped', 'Qual é este pedido', '1', [['1', 'Primeiro'], ['2', 'Segundo'], ['3', 'Terceiro ou mais']])],
    calcular(v) {
      if (!(v.sal > 0)) return erro('Informe a média dos salários.');
      const s = D.seguro, m = inteiro(v.meses), min = { 1: 12, 2: 9, 3: 6 }[v.ped]; if (m < min) return erro(`No ${{ 1: 'primeiro', 2: 'segundo', 3: 'terceiro' }[v.ped]} pedido são necessários pelo menos ${min} meses de trabalho.`);
      const p = Math.max(D.sm, v.sal <= s.f1 ? v.sal * 0.8 : v.sal <= s.f2 ? s.base2 + (v.sal - s.f1) * 0.5 : s.teto), k = m >= 24 ? 5 : m >= 12 ? 4 : 3;
      return saida('Valor de cada parcela', p, [['Número de parcelas', k, 'entero'], ['Total', p * k], ['Parte do salário que ele repõe', p / v.sal * 100, 'pct']], [`Você tem direito a <strong>${k} parcelas de ${$f(p)}</strong>, ${$f(p * k)} no total.`, 'Peça entre 7 e 120 dias depois da demissão, pelo aplicativo Carteira de Trabalho Digital. Vale só para demissão sem justa causa.']);
    },
    claves: [/seguro ?-? ?desemprego/], desdeTexto: h => ({ sal: h.montos[0], meses: h.meses || (h.anios ? h.anios * 12 : undefined) })
  });

  T({
    id: 'saldo-fgts', prioridad: 7, titulo: 'Calculadora de FGTS', corto: 'Quanto você acumula no FGTS com o passar dos meses.',
    desc: 'Estime o saldo do seu FGTS com os depósitos mensais, o do 13º e das férias e o rendimento da conta.',
    fuentes: [F.fgts], ayuda: 'A empresa deposita 8% do salário, do 13º e do terço de férias (2% para aprendiz). A conta rende 3% ao ano mais TR. Não inclui a distribuição anual de lucros, que aumenta o rendimento.',
    campos: [din('sal', 'Salário bruto', 3000), num('meses', 'Meses de trabalho', 36, 'meses'), din('ini', 'Saldo que você já tem', 0), pct('tr', 'TR ao mês', 0.17), op('tipo', 'Contrato', '0.08', [['0.08', 'CLT (8%)'], ['0.02', 'Jovem aprendiz (2%)']])],
    calcular(v) {
      const k = Math.min(600, inteiro(v.meses)); if (!(v.sal > 0) || !k) return erro('Informe o salário e os meses.');
      const i = 0.03 / 12 + (v.tr || 0) / 100, dep = v.sal * +v.tipo; let s = Math.max(0, v.ini || 0), tot = 0; for (let m = 1; m <= k; m++) { const d = dep * (m % 12 === 0 ? 1 + 4 / 3 : 1); s = s * (1 + i) + d; tot += d; }
      return saida('Saldo estimado', s, [['Depósito mensal', dep], ['Total depositado', tot], ['Rendimento', s - tot - Math.max(0, v.ini || 0)], ['Multa de 40% se for demitido', s * 0.4]], `Em ${k} meses você teria cerca de <strong>${$f(s)}</strong>. O FGTS não é descontado do seu salário: a empresa paga à parte.`);
    },
    claves: [/fgts/], desdeTexto: h => ({ sal: h.montos[0], meses: h.meses || (h.anios ? h.anios * 12 : undefined) })
  });

  T({
    id: 'multa-fgts', prioridad: 9, titulo: 'Multa de 40% do FGTS', corto: 'Quanto a empresa paga de multa e quanto você saca.',
    desc: 'Calcule a multa de 40% na demissão sem justa causa ou de 20% no acordo e quanto dá para sacar.',
    fuentes: [F.fgts, F.clt], ayuda: 'A multa incide sobre tudo o que a empresa depositou durante o contrato, com correção, mesmo que você já tenha sacado uma parte. Quem está no saque-aniversário recebe a multa, mas em regra não saca o saldo na demissão.',
    campos: [din('dep', 'Total depositado pela empresa, corrigido', 12000), din('saldo', 'Saldo atual na conta', 12000), op('tipo', 'Tipo de saída', 'sem', [['sem', 'Sem justa causa'], ['acordo', 'Acordo']]), simNao('aniv', 'Aderiu ao saque-aniversário?')],
    calcular(v) { if (!(v.dep > 0)) return erro('Informe o total depositado.'); const t = v.tipo === 'sem' ? 0.4 : 0.2, m = v.dep * t, sq = v.aniv === 'sim' ? 0 : (v.saldo || 0) * (t === 0.4 ? 1 : 0.8); return saida('Multa do FGTS', m, [['Saldo que pode sacar', sq], ['Total na mão', m + sq], (v.saldo || 0) - sq > 0 && ['Fica na conta', v.saldo - sq]], [`A empresa deve <strong>${$f(m)}</strong> de multa.`, v.aniv === 'sim' ? 'O saldo continua na conta e segue rendendo.' : '']); },
    claves: [/multa .*fgts|40 ?% .*fgts|fgts .*multa/], desdeTexto: h => ({ dep: h.montos.filter(x => x !== 40)[0], saldo: h.montos.filter(x => x !== 40)[0] })
  });

  const SAQUE = [[500, 0.5, 0], [1000, 0.4, 50], [5000, 0.3, 150], [10000, 0.2, 650], [15000, 0.15, 1150], [20000, 0.1, 1900], [Infinity, 0.05, 2900]];
  T({
    id: 'saque-aniversario', prioridad: 10, titulo: 'Calculadora de saque-aniversário do FGTS', corto: 'Quanto você saca por ano e o que perde se for demitido.',
    desc: 'Calcule a parcela anual do saque-aniversário, os próximos anos e o que fica bloqueado em caso de demissão.',
    fuentes: [F.saque, F.fgts], ayuda: 'Cada faixa de saldo tem uma alíquota (de 50% a 5%) e uma parcela adicional fixa. O saque fica disponível do primeiro dia útil do mês do aniversário até o fim do segundo mês seguinte.',
    campos: [din('saldo', 'Saldo total do FGTS', 10000), din('sal', 'Salário bruto atual', 3000)],
    calcular(v) {
      if (!(v.saldo > 0)) return erro('Informe o saldo do FGTS.');
      const p = s => { const f = SAQUE.find(x => s <= x[0]); return s * f[1] + f[2]; }; let s = v.saldo; const anos = []; for (let k = 1; k <= 3; k++) { const q = p(s); anos.push([`${k}º ano`, q]); s = (s - q) * 1.05 + (v.sal || 0) * D.fgts * 13.33; }
      const q = p(v.saldo);
      return saida('Saque deste ano', q, [['Parte do saldo', q / v.saldo * 100, 'pct'], ['Fica na conta', v.saldo - q], ...anos.slice(1).map(a => [`Saque estimado no ${a[0]}`, a[1]])], [`Você pode sacar <strong>${$f(q)}</strong> no mês do seu aniversário.`, `Em troca, se for demitido sem justa causa recebe a multa de 40%, mas em regra os ${$f(v.saldo - q)} restantes ficam na conta. Para voltar ao saque-rescisão há uma espera de 25 meses.`]);
    },
    claves: [/saque ?-? ?aniversario/], desdeTexto: h => ({ saldo: h.montos[0] })
  });

  T({
    id: 'salario-familia', cat: 'utiles', prioridad: 9, titulo: 'Calculadora de salário-família', corto: 'A cota por filho de até 14 anos.',
    desc: 'Veja se você tem direito ao salário-família e quanto recebe por filho.',
    fuentes: [F.inss], ayuda: `São ${$f(D.salarioFamilia.cota)} por filho de até 14 anos incompletos, ou com deficiência de qualquer idade, para quem ganha até ${$f(D.salarioFamilia.limite)} por mês. Valores de 2026, reajustados em janeiro.`,
    campos: [din('sal', 'Remuneração do mês', 1743), num('f', 'Filhos com direito', 2)],
    calcular(v) { const k = inteiro(v.f), s = D.salarioFamilia; if (!(v.sal > 0) || !k) return erro('Informe a remuneração e o número de filhos.'); if (v.sal > s.limite) return erro(`Quem ganha mais de ${$f(s.limite)} no mês não recebe salário-família.`); return saida('Salário-família por mês', k * s.cota, [['Cota por filho', s.cota], ['Por ano', k * s.cota * 12]], [`Você recebe <strong>${$f(k * s.cota)}</strong> por mês junto com o salário.`, 'Se pai e mãe trabalham e cumprem o limite, os dois recebem.']); },
    claves: [/salario ?-? ?familia/], desdeTexto: h => ({ sal: h.montos[0], f: h.hijos || undefined })
  });

  T({
    id: 'plr', prioridad: 9, titulo: 'Imposto de Renda na PLR', corto: 'Quanto sobra da participação nos lucros.',
    desc: 'A PLR tem uma tabela própria de Imposto de Renda, anual e separada do salário. Calcule quanto você recebe.',
    fuentes: [F.plr], ayuda: `Isento até ${$f(D.plr[0][0])} por ano. Depois, 7,5%, 15%, 22,5% e 27,5% por faixas. A empresa soma todas as PLRs pagas no ano. Não há desconto de INSS nem FGTS. A redução do IR até R$ 7.350 vale para o salário, não para esta tabela.`,
    campos: [din('plr', 'PLR a receber agora', 12000), din('antes', 'PLR já recebida no mesmo ano', 0), din('pensao', 'Pensão alimentícia descontada da PLR', 0)],
    calcular(v) { if (!(v.plr > 0)) return erro('Informe o valor da PLR.'); const a = Math.max(0, v.antes || 0), t = x => porFaixas(Math.max(0, x), D.plr), pe = Math.max(0, v.pensao || 0), ir = t(a + v.plr - pe) - t(a); return saida('PLR líquida', v.plr - ir - pe, [['PLR bruta', v.plr], ['Imposto de Renda', 0 - ir], pe && ['Pensão', -pe], ['Alíquota efetiva', ir / v.plr * 100, 'pct']], ir > 0 ? `Dos ${$f(v.plr)}, <strong>${$f(ir)}</strong> ficam de imposto.` : 'Sua PLR está na faixa <strong>isenta</strong>.'); },
    claves: [/\bplr\b|participacao nos lucros/], desdeTexto: h => ({ plr: h.montos[0] })
  });

  T({
    id: 'vale-transporte', prioridad: 7, titulo: 'Desconto do vale-transporte', corto: 'Vale a pena receber? Compare os 6% com o gasto real.',
    desc: 'Calcule o desconto de até 6% do salário-base e veja se o vale-transporte compensa.',
    fuentes: [F.vt], ayuda: 'A empresa pode descontar até 6% do salário-base. Se a passagem custar menos que isso, desconta só o custo. O resto é pago pela empresa e não conta como salário.',
    campos: [din('sal', 'Salário-base', 2000), din('pas', 'Preço de cada passagem', 5), num('qtd', 'Passagens por dia', 2), num('dias', 'Dias de trabalho no mês', 21, 'dias')],
    calcular(v) { const g = (v.pas || 0) * (v.qtd || 0) * (v.dias || 0); if (!(v.sal > 0) || !(g > 0)) return erro('Informe o salário e o gasto com passagens.'); const d = Math.min(v.sal * 0.06, g); return saida('Desconto no salário', d, [['Custo das passagens', g], ['6% do salário', v.sal * 0.06], ['A empresa paga', g - d]], g > d ? `<strong>Vale a pena</strong>: você economiza ${$f(g - d)} por mês.` : 'Suas passagens custam menos que 6% do salário: <strong>dá no mesmo</strong> pagar por conta própria.'); },
    claves: [/vale ?-? ?transporte|\bvt\b/], desdeTexto: h => ({ sal: h.montos[0] })
  });

  T({
    id: 'faltas-atrasos', prioridad: 7, titulo: 'Desconto de faltas e atrasos', corto: 'Quanto uma falta tira do salário e das férias.',
    desc: 'Calcule o desconto por faltas sem justificativa e atrasos, com a perda do descanso semanal e o efeito nas férias.',
    fuentes: [F.clt, F.dsr], ayuda: 'Cada falta sem justificativa desconta um dia (salário ÷ 30) e pode fazer perder o descanso da semana; contamos um dia de descanso por semana com falta. Até 5 faltas no ano você mantém 30 dias de férias; de 6 a 14, 24 dias; de 15 a 23, 18; de 24 a 32, 12.',
    campos: [din('sal', 'Salário bruto', 3000), num('faltas', 'Faltas no mês', 1, 'dias'), num('sem', 'Semanas em que faltou', 1), num('h', 'Horas de atraso', 0, 'horas'), op('jor', 'Jornada', '42', D.jornadas), num('ano', 'Faltas no ano, contando estas', 1)],
    calcular(v) { if (!(v.sal > 0)) return erro('Informe o salário.'); const d = v.sal / 30, a = d * (v.faltas || 0), b = d * Math.min(v.sem || 0, v.faltas || 0), c = v.sal / horasMes(v.jor) * (v.h || 0), y = inteiro(v.ano), f = y <= 5 ? 30 : y <= 14 ? 24 : y <= 23 ? 18 : y <= 32 ? 12 : 0; return saida('Desconto no salário', a + b + c, [['Faltas', a], ['Descanso semanal perdido', b], ['Atrasos', c], ['Dias de férias com essas faltas', f, 'entero', 'dias']], [`O desconto é de <strong>${$f(a + b + c)}</strong>.`, f < 30 ? `Com ${y} faltas no período, suas férias caem para ${f} dias.` : 'Suas férias continuam com 30 dias.', 'Atestado médico, casamento, luto, doação de sangue e outros casos da CLT não são descontados.']); },
    claves: [/falt(a|ei)|atras(o|ei)/], desdeTexto: h => ({ sal: h.montos[0], faltas: h.dias || undefined })
  });

  T({
    id: 'estagio', prioridad: 8, titulo: 'Bolsa e recesso do estagiário', corto: 'Recesso proporcional e quanto recebe ao terminar o estágio.',
    desc: 'Calcule os dias de recesso remunerado do estágio e o valor a receber no fim do contrato.',
    fuentes: [F.estagio, F.irrf], ayuda: 'São 30 dias de recesso a cada 12 meses, proporcionais se o estágio durar menos. A lei não prevê o terço de férias, 13º nem FGTS. A bolsa não paga INSS, mas segue a tabela do Imposto de Renda.',
    campos: [din('bolsa', 'Bolsa mensal', 1500), num('meses', 'Meses de estágio', 8, 'meses'), num('usados', 'Dias de recesso já tirados', 0, 'dias')],
    calcular(v) { const m = Math.min(24, inteiro(v.meses)); if (!(v.bolsa > 0) || !m) return erro('Informe a bolsa e os meses.'); const d = Math.max(0, m * 2.5 - (v.usados || 0)), r = v.bolsa / 30 * d, ir = irrf(v.bolsa, 0).imposto; return saida('Recesso a receber', r, [['Dias de recesso', d, 'num', 'dias'], ['Imposto de Renda na bolsa', 0 - ir], ['Bolsa líquida', v.bolsa - ir]], `Com ${m} meses você tem ${n(d, 1)} dias de recesso. Se o contrato terminar antes, eles são pagos em dinheiro: <strong>${$f(r)}</strong>.`); },
    claves: [/estag/], desdeTexto: h => ({ bolsa: h.montos[0], meses: h.meses || undefined })
  });

  T({
    id: 'empregada-domestica', prioridad: 9, titulo: 'Empregada doméstica: guia do eSocial (DAE)', corto: 'O custo total e a guia mensal do empregador.',
    desc: 'Calcule a guia mensal do eSocial Doméstico, o salário líquido da trabalhadora e o custo total para a família.',
    fuentes: [F.domestica, F.inss, F.sm], ayuda: `O empregador paga 20%: 8% de INSS, 0,8% de seguro contra acidentes, 8% de FGTS e 3,2% de reserva para a demissão. O INSS da trabalhadora é descontado do salário e vai na mesma guia. ${avisoTabela}`,
    campos: [din('sal', 'Salário combinado', D.sm), din('vt', 'Gasto mensal com passagens', 200)],
    calcular(v) { if (!(v.sal > 0)) return erro('Informe o salário.'); const l = liquido(v.sal), p = v.sal * 0.2, dvt = Math.min(v.vt || 0, v.sal * 0.06), dae = p + l.inss + l.ir, prov = v.sal / 12 * (1 + 1 / 3) * 1.2, custo = v.sal + p + (v.vt || 0) - dvt; return saida('Guia mensal (DAE)', dae, [['Encargos do empregador (20%)', p], ['INSS da trabalhadora', l.inss], l.ir && ['Imposto de Renda', l.ir], ['Salário líquido a pagar', l.liquido - dvt], ['Custo mensal da família', custo], ['Reserva para 13º e terço de férias', prov]], [`A guia vence no dia 20 e soma <strong>${$f(dae)}</strong>.`, `O custo real, com a reserva para 13º e férias, é de cerca de ${$f(custo + prov)} por mês.`, v.sal < D.sm ? `Para jornada completa o salário não pode ser menor que ${$f(D.sm)}. Alguns estados têm piso maior.` : '']); },
    claves: [/domestica|\bdae\b|diarista/], desdeTexto: h => ({ sal: h.montos[0] })
  });

  T({
    id: 'reajuste-salarial', prioridad: 6, titulo: 'Reajuste salarial e inflação', corto: 'Seu aumento ganhou ou perdeu da inflação?',
    desc: 'Calcule seu novo salário com o reajuste, a diferença no líquido e se houve ganho real.',
    fuentes: [{ t: 'IBGE: IPCA e INPC', url: 'https://www.ibge.gov.br/estatisticas/economicas/precos-e-custos/9256-indice-nacional-de-precos-ao-consumidor-amplo.html' }, F.inss, F.ir], ayuda: 'Ganho real = (1 + reajuste) ÷ (1 + inflação) − 1. A inflação inicial é o IPCA de 12 meses até outubro de 2026 (4,63%): troque pelo índice da sua data-base.',
    campos: [din('sal', 'Salário atual', 3000), pct('aj', 'Reajuste', 6), pct('inf', 'Inflação do período', D.ipca12)],
    calcular(v) { if (!(v.sal > 0) || !isFinite(v.aj)) return erro('Informe o salário e o reajuste.'); const novo = v.sal * (1 + v.aj / 100), real = ((1 + v.aj / 100) / (1 + (v.inf || 0) / 100) - 1) * 100, l = liquido(novo).liquido - liquido(v.sal).liquido; return saida('Novo salário', novo, [['Aumento bruto', novo - v.sal], ['Aumento no líquido', l], ['Ganho acima da inflação', real, 'pct'], ['Salário que só repõe a inflação', v.sal * (1 + (v.inf || 0) / 100)]], real >= 0.005 ? `Você teve <strong>ganho real de ${n(real)}%</strong>.` : real > -0.005 ? 'O reajuste <strong>só repôs a inflação</strong>.' : `Você <strong>perdeu ${n(-real)}%</strong> do poder de compra: para empatar faltam ${$f(v.sal * (1 + v.inf / 100) - novo)} por mês.`); },
    claves: [/reajuste (do )?salari|aumento|dissidio/], desdeTexto: h => ({ sal: h.montos[0], aj: h.pct || undefined })
  });

  T({
    id: 'licenca-maternidade-paternidade', cat: 'fechas', prioridad: 8, titulo: 'Licença-maternidade e paternidade: datas e valor', corto: 'Quando volta ao trabalho e até quando tem estabilidade.',
    desc: 'Calcule o fim da licença de 120 ou 180 dias da mãe e dos 10 dias do pai em 2027, com a estabilidade e o valor.',
    fuentes: [{ t: 'Lei 15.371/2026 (licença-paternidade)', url: 'https://escritoriodreher.com.br/blog/licenca-paternidade-2027/' }, F.clt], ayuda: 'Mãe: 120 dias, ou 180 em Empresa Cidadã, a partir de 28 dias antes do parto ou do nascimento. Pai: 10 dias em 2027, 15 em 2028 e 20 em 2029 (este último depende da meta fiscal), com mais 15 em Empresa Cidadã. O salário é integral.',
    campos: [op('quem', 'Licença de', 'mae', [['mae', 'Mãe'], ['pai', 'Pai']]), dt('ini', 'Início da licença', '2027-03-10'), simNao('cid', 'A empresa está no Empresa Cidadã?'), din('sal', 'Salário bruto', 3000)],
    calcular(v) { const a = parse(v.ini); if (!a) return erro('Informe a data de início.'); const y = a.getFullYear(), c = v.cid === 'sim', mae = v.quem === 'mae', d = mae ? (c ? 180 : 120) : (y < 2027 ? 5 : y === 2027 ? 10 : y === 2028 ? 15 : 20) + (c ? 15 : 0), fim = mais(a, d - 1); const est = mae ? new Date(y, a.getMonth() + 5, a.getDate()) : new Date(fim.getFullYear(), fim.getMonth() + 1, fim.getDate()); return saida('Volta ao trabalho', data(mais(fim, 1)), [['Dias de licença', d, 'entero'], ['Último dia', data(fim), 'texto'], ['Estabilidade até', data(est), 'texto'], ['Valor no período', (v.sal || 0) / 30 * d]], [mae ? 'A estabilidade vai da confirmação da gravidez até cinco meses depois do parto. Se a licença começou antes, conte a partir do nascimento.' : 'O pai não pode ser demitido sem justa causa até um mês depois do fim da licença.', mae ? '' : 'Avise a empresa com pelo menos 30 dias de antecedência.'], { f: 'texto' }); },
    claves: [/licenca|maternidade|paternidade/], desdeTexto: h => ({ quem: /pai|patern/.test(h.texto) ? 'pai' : undefined, sal: h.montos[0] })
  });
})();
