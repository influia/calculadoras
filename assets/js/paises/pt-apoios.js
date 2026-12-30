/* Portugal: Segurança Social, familia y pensiones. Cifras compartidas en pt.js. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pt.util;
  const { $f, n, D, F, entero, pos, lerData, mais, maisMeses, dias, data, mesesEntre, anosMeses, liquido, capital, saida, erro, R, din, num, pct, op, dt, simNao, quando, COR } = U;
  const A = d => R(Object.assign({ cat: 'utiles' }, d)), P = d => R(Object.assign({ cat: 'jubilacion' }, d));
  const m0 = h => h.montos[0], IAS = D.ias;
  const notaIAS = `Usa o IAS de 2026, ${$f(IAS)}. O de 2027 ainda não foi publicado (previsto: ${$f(D.iasPrevisto)}).`;
  const F2 = {
    desemprego: { t: 'Segurança Social: subsídio de desemprego', url: 'https://www.seg-social.pt/subsidio-de-desemprego' },
    psu: { t: 'Decreto-Lei 166/2026: Prestação Social Única', url: 'https://diariodarepublica.pt/' },
    abono: { t: 'Segurança Social: abono de família', url: 'https://www.seg-social.pt/abono-de-familia-para-criancas-e-jovens' },
    abonoV: { t: 'Abono de família 2026: escalões e valores', url: 'https://www.doutorfinancas.pt/vida-e-familia/abono-de-familia-quem-tem-direito-e-qual-o-valor/' },
    parental: { t: 'Segurança Social: subsídio parental', url: 'https://www.seg-social.pt/subsidio-parental' },
    doenca: { t: 'Segurança Social: subsídio de doença', url: 'https://www.seg-social.pt/subsidio-de-doenca' },
    idade: { t: 'Portaria 583/2026/1: idade da reforma e fator de sustentabilidade', url: 'https://diariodarepublica.pt/' },
    pensao: { t: 'Segurança Social: pensão de velhice', url: 'https://www.seg-social.pt/pensao-de-velhice' },
    csi: { t: 'Segurança Social: Complemento Solidário para Idosos', url: 'https://www.seg-social.pt/complemento-solidario-para-idosos' }
  };

  /* ==================== APOIOS E FAMÍLIA ==================== */
  /* Duración en días: [menos de 15, 15 a 23, 24 o más meses, extra por cada 5 años en los últimos 20] */
  const PRAZOS = [[30, 150, 210, 330, 30], [40, 180, 330, 420, 30], [50, 210, 360, 540, 45], [Infinity, 270, 480, 540, 60]];
  A({
    id: 'subsidio-desemprego', prioridad: -3, titulo: 'Subsídio de desemprego: valor e duração', corto: 'Quanto recebe por mês e durante quantos dias.',
    desc: 'Calcule o subsídio de desemprego em Portugal: 65 % da remuneração de referência, com mínimo, máximo e duração pela idade e pelos descontos.',
    fuentes: [F2.desemprego, F.ias], ayuda: `65 % da remuneração de referência, que soma os salários e os subsídios dos primeiros 12 dos últimos 14 meses, a dividir por 12. Máximo: 2,5 IAS e 75 % do valor líquido. Mínimo: 1 IAS, ou 1,15 IAS para quem ganhava pelo menos o salário mínimo. Precisa de 360 dias de descontos em 24 meses. ${notaIAS}`,
    campos: [din('bruto', 'Salário bruto mensal', 1300, 'Contamos 14 meses por ano.'), num('idade', 'Idade', 38, 'anos'), num('meses', 'Meses de descontos desde o último desemprego', 60, 'meses'), num('anos20', 'Anos de descontos nos últimos 20', 12, 'anos'), simNao('casal', 'O outro membro do casal também está desempregado, ou vive só com filhos com abono?')],
    calcular(v) {
      if (!(v.bruto > 0 && v.idade > 0)) return erro('Indique o salário e a idade.');
      if (!(v.meses >= 12)) return saida('Subsídio de desemprego', 0, [], ['Precisa de 360 dias de descontos nos últimos 24 meses.', 'Com 180 dias em 12 meses e poucos rendimentos pode ter outro apoio: veja a Prestação Social Única.']);
      const rr = v.bruto * 14 / 12, l = PRAZOS.find(x => v.idade < x[0]), min = v.bruto >= D.smn26 ? 1.15 * IAS : IAS, liqRef = rr - rr * D.ss - liquido({ bruto: v.bruto }).irs * 14 / 12;
      let s = Math.min(rr * 0.65, 2.5 * IAS, Math.max(liqRef * 0.75, IAS)); s = Math.max(s, Math.min(min, liqRef)); const base = s; if (v.casal === 'sim') s *= 1.1;
      const d = (v.meses < 15 ? l[1] : v.meses < 24 ? l[2] : l[3]) + (v.meses >= 24 ? Math.floor(Math.min(20, pos(v.anos20)) / 5) * l[4] : 0);
      return saida('Subsídio por mês', s, [['Duração', d, 'num', 'dias'], ['Duração aproximada', anosMeses(d / 30), 'texto'], ['Remuneração de referência', rr], ['65 % da referência', rr * 0.65], v.casal === 'sim' && ['Majoração de 10 %', s - base], ['Total aproximado', s / 30 * d]],
        ['Peça-o no centro de emprego até 90 dias depois de perder o trabalho. Cada dia de atraso desconta-se.', rr * 0.65 > 2.5 * IAS && `O seu cálculo passa o máximo de ${$f(2.5 * IAS)}.`, 'O subsídio não paga IRS. Se sair por sua vontade, em regra não tem direito.', notaIAS]);
    },
    claves: [/desemprego|desempregad/], desdeTexto: h => ({ bruto: m0(h), idade: h.anios || undefined })
  });

  A({
    id: 'prestacao-social-unica', prioridad: 6, titulo: 'Prestação Social Única: quanto pode receber', corto: 'O apoio que substitui o RSI e outras prestações.',
    desc: 'Estime a Prestação Social Única, que substitui o RSI e outros apoios desde 31 de dezembro de 2026, conforme a família e os rendimentos.',
    fuentes: [F2.psu, F.ias], ayuda: `Decreto-Lei 166/2026, em vigor desde 31 de dezembro de 2026. Valor de referência: metade do IAS para o primeiro adulto, 70 % disso por cada outro adulto e 50 % por cada menor. Dos rendimentos do trabalho ignoram-se os primeiros 20 % do IAS e conta metade do resto. É uma estimativa: há condições de residência e de património. ${notaIAS}`,
    campos: [num('ad', 'Adultos', 1), num('men', 'Menores', 1), din('trab', 'Rendimentos do trabalho por mês', 200), din('outros', 'Outros rendimentos por mês', 0), din('pat', 'Dinheiro e bens móveis', 1000)],
    calcular(v) {
      const ad = Math.max(1, entero(v.ad)), men = entero(v.men), ref = IAS * 0.5 * (1 + 0.7 * (ad - 1) + 0.5 * men), conta = pos(pos(v.trab) - 0.2 * IAS) * 0.5 + pos(v.outros), x = Math.min(6 * IAS, ref - conta);
      if (v.pat > 60 * IAS) return saida('Prestação por mês', 0, [['Limite de património', 60 * IAS]], 'O património móvel passa o limite permitido.');
      return saida('Prestação por mês', x >= 10 ? x : 0, [['Valor de referência da família', ref], ['Rendimentos que contam', -conta], ['Rendimento total com o apoio', pos(v.trab) + pos(v.outros) + (x >= 10 ? x : 0)]], [x < 10 ? 'Com estes rendimentos não chega ao mínimo de 10 € por mês.' : 'O apoio completa os rendimentos até ao valor de referência.', 'Se começar a trabalhar não perde tudo de uma vez.', notaIAS]);
    },
    claves: [/\bpsu\b|prestacao social|\brsi\b|rendimento social|insercao/], desdeTexto: h => ({ trab: m0(h), men: h.hijos || undefined })
  });

  /* Abono 2026: [hasta, 0-36 meses, 36-72, más de 72, extra hasta 36 meses con 2 hijos, con 3 o más] */
  const ABONO = [[3657.5, 190.98, 75.13, 75.13, 64.96, 106.96], [7315, 161.65, 75.13, 75.13, 57.64, 92.32], [12435.5, 132.07, 59.33, 54.35, 54.35, 85.76], [18287.5, 88.43, 44.77, 0, 39.28, 55.7]];
  A({
    id: 'abono-familia', prioridad: 2, titulo: 'Abono de família: escalão e valor', corto: 'Quanto recebe por filho conforme o rendimento.',
    desc: 'Descubra o seu escalão do abono de família e quanto recebe por cada filho, com a majoração das famílias monoparentais e numerosas.',
    fuentes: [F2.abono, F2.abonoV], ayuda: 'Rendimento de referência = rendimentos anuais da família ÷ (número de crianças com abono + 1). São os limites dos novos pedidos com rendimentos de 2025 e os valores de 2026.',
    campos: [din('rend', 'Rendimento bruto anual da família', 28000), num('f1', 'Filhos até 36 meses', 1), num('f2', 'Filhos de 3 a 6 anos', 1), num('f3', 'Filhos com mais de 6 anos', 0), simNao('mono', 'Família monoparental?')],
    calcular(v) {
      const a = entero(v.f1), b = entero(v.f2), c = entero(v.f3), t = a + b + c; if (!t) return erro('Indique pelo menos um filho.');
      const ref = pos(v.rend) / (t + 1), i = ABONO.findIndex(x => ref <= x[0]); if (i < 0) return saida('Abono por mês', 0, [['Rendimento de referência', ref], ['Limite do 4.º escalão', ABONO[3][0]]], 'O rendimento passa o 4.º escalão e não há abono. Se baixar, pode pedir a reavaliação.');
      const x = ABONO[i], base = a * x[1] + b * x[2] + c * x[3], extra = a * (t === 2 ? x[4] : t > 2 ? x[5] : 0), k = v.mono === 'sim' ? 1.5 : 1;
      return saida('Abono por mês', (base + extra) * k, [['Escalão', `${i + 1}.º`, 'texto'], ['Rendimento de referência', ref], ['Valor base', base], extra > 0 && ['Majoração por 2 ou mais filhos (até 36 meses)', extra], k > 1 && ['Majoração monoparental', (base + extra) * 0.5], ['Total por ano', (base + extra) * k * 12]],
        [`Com ${t} ${t > 1 ? 'crianças' : 'criança'}, o rendimento divide-se por ${t + 1}.`, i < 3 && `Passa ao escalão seguinte se o rendimento anual ultrapassar ${$f(x[0] * (t + 1))}.`, 'No 1.º escalão pode haver ainda a Garantia para a Infância. Os valores de 2027 ainda não foram publicados.']);
    },
    claves: [/abono/], desdeTexto: h => ({ rend: m0(h), f2: h.hijos || undefined })
  });

  A({
    id: 'licenca-parental', prioridad: 3, titulo: 'Licença parental: dias e valor', corto: '120, 150, 180 ou 210 dias, sozinho ou partilhada.',
    desc: 'Calcule o subsídio parental inicial com as regras de 2027: 150 dias a 100 %, 180 dias partilhados a 100 % e a nova opção de 210 dias.',
    fuentes: [F2.parental, F.oePromulgado], ayuda: 'Regras aprovadas para nascimentos a partir de 1 de janeiro de 2027: o diploma foi promulgado e aguarda publicação. Para nascimentos anteriores: 120 dias a 100 %, 150 a 80 % (100 % partilhada) e 180 partilhada a 83 %, ou 90 % com 60 dias do pai. A remuneração de referência usa os primeiros 6 dos últimos 8 meses.',
    campos: [din('bruto', 'Salário bruto mensal', 1400), op('quando', 'Nascimento', 'novo', [['novo', 'Desde 1 de janeiro de 2027'], ['antes', 'Antes de 2027']]), op('d', 'Duração', '150', [['120', '120 dias'], ['150', '150 dias'], ['180', '180 dias'], ['210', '210 dias']]), op('part', 'Partilha', 'nao', [['nao', 'Só um dos pais'], ['sim', 'Partilhada'], ['p60', 'Partilhada, com 60 dias do pai']])],
    calcular(v) {
      if (!(v.bruto > 0)) return erro('Indique o salário.'); const p = v.part !== 'nao', N = v.quando === 'novo', d = +v.d;
      let t = d === 120 ? 100 : d === 150 ? (N || p ? 100 : 80) : d === 180 ? (N ? (p ? 100 : 83) : p ? (v.part === 'p60' ? 90 : 83) : 0) : N && p ? (v.part === 'p60' ? 90 : 86) : 0;
      if (!t) return erro(d === 210 && !N ? 'A opção de 210 dias só existe para nascimentos desde 2027.' : 'Esta duração só é possível com partilha entre os pais.');
      const mes = Math.max(v.bruto * t / 100, IAS * 0.8);
      return saida('Subsídio por mês', mes, [['Percentagem do salário bruto', t, 'pct'], ['Total da licença', mes / 30 * d], ['Salário líquido atual, para comparar', liquido({ bruto: v.bruto }).liquido]],
        ['O subsídio não paga IRS nem Segurança Social, por isso pode receber mais do que o líquido habitual.', 'O pai tem ainda 28 dias obrigatórios e 14 facultativos, pagos a 100 %.', N && 'Estas regras aguardam publicação no Diário da República.', 'Os subsídios de férias e de Natal não contam nesta conta.']);
    },
    claves: [/licenca|parental|maternidade|paternidade/], desdeTexto: h => ({ bruto: m0(h) })
  });

  A({
    id: 'subsidio-doenca', prioridad: 3, titulo: 'Baixa médica: subsídio de doença', corto: 'Quanto recebe se ficar de baixa.',
    desc: 'Calcule o subsídio de doença: 55 % a 75 % da remuneração de referência, conforme os dias de baixa, sem os três primeiros dias.',
    fuentes: [F2.doenca], ayuda: 'Percentagens: 55 % até 30 dias, 60 % de 31 a 90, 70 % de 91 a 365 e 75 % depois. Nos trabalhadores por conta de outrem os três primeiros dias não se pagam, salvo internamento, cirurgia de ambulatório ou tuberculose. A referência são os primeiros 6 dos últimos 8 meses.',
    campos: [din('bruto', 'Salário bruto mensal', 1200), num('d', 'Dias de baixa', 20, 'dias'), simNao('int', 'Houve internamento ou cirurgia?')],
    calcular(v) {
      const d = entero(v.d); if (!(v.bruto > 0) || !d) return erro('Indique o salário e os dias de baixa.'); if (d > 1095) return erro('O subsídio paga-se até 1095 dias.');
      const e = v.int === 'sim' ? 0 : 3, dia = v.bruto / 30; let t = 0;
      [[30, 0.55], [90, 0.6], [365, 0.7], [1095, 0.75]].reduce((de, [ate, k]) => { t += pos(Math.min(d, ate) - Math.max(de, e)) * dia * Math.max(k * dia, Math.min(IAS / 30 * 0.3, dia)) / dia; return ate; }, 0);
      return saida('Subsídio total', t, [['Dias pagos', pos(d - e), 'num', 'dias'], ['Salário bruto desses dias', dia * d], ['Perda bruta', dia * d - t], ['Média por dia de baixa', t / d]], [e ? 'Os três primeiros dias não são pagos.' : 'Com internamento, recebe desde o primeiro dia.', 'Precisa de seis meses de descontos e de 12 dias de trabalho nos primeiros quatro meses dos últimos seis.', 'A empresa pode completar o salário se o contrato coletivo o disser. O subsídio não paga IRS.']);
    },
    claves: [/baixa|doenca|atestado/], desdeTexto: h => ({ bruto: m0(h), d: h.dias || undefined })
  });

  A({
    id: 'amamentacao', prioridad: 8, titulo: 'Dispensa para amamentação ou aleitação', corto: 'Duas horas por dia e quanto valem.',
    desc: 'Calcule as horas de dispensa para amamentação ou aleitação: duas por dia no horário completo, mais 30 minutos por cada gémeo além do primeiro.',
    fuentes: [F.ct], ayuda: 'Artigos 47.º e 48.º do Código do Trabalho: dois períodos de até uma hora por dia, sem perder salário. A aleitação vai até ao primeiro ano. No tempo parcial reduz-se na proporção, com um mínimo de 30 minutos.',
    campos: [dt('nasc', 'Data de nascimento', '2026-11-10'), dt('volta', 'Volta ao trabalho', '2027-04-12'), num('hs', 'Horas por semana', 40, 'h'), num('beb', 'Bebés nascidos', 1), din('bruto', 'Salário bruto mensal', 1300)],
    calcular(v) { const a = lerData(v.nasc), b = lerData(v.volta); if (!a || !b || b < a) return erro('Confira as datas.'); const fim = maisMeses(a, 12), h = Math.max(0.5, 2 * Math.min(1, (v.hs || 40) / 40) + 0.5 * pos(entero(v.beb) - 1)), u = b < fim ? U.uteis(b, mais(fim, -1)) : 0, vh = pos(v.bruto) * 12 / (52 * (v.hs || 40)); return saida('Dispensa por dia', h, [['Até ao primeiro ano', data(fim), 'texto'], ['Dias úteis com dispensa', u, 'num', 'dias'], ['Horas no total', u * h, 'num', 'h'], ['Valor das horas (pagas)', u * h * vh]], ['Avise a empresa com dez dias de antecedência.', 'Se amamentar depois de um ano, tem de entregar atestado médico.'], { f: 'num', u: 'horas' }); },
    claves: [/amamenta|aleita/], desdeTexto: h => ({ bruto: m0(h) })
  });

  A({
    id: 'data-parto', cat: 'fechas', prioridad: 7, titulo: 'Data prevista do parto e semanas', corto: 'E quando pode começar a licença.',
    desc: 'Calcule a data prevista do parto pela última menstruação, as semanas de gravidez e a data em que a licença da mãe pode começar.',
    fuentes: [F2.parental, { t: 'SNS 24: gravidez', url: 'https://www.sns24.gov.pt/tema/gravidez/' }], ayuda: 'Regra de Naegele: 280 dias desde o primeiro dia da última menstruação, para ciclos de 28 dias. A mãe pode gozar até 30 dias antes do parto e tem de gozar 42 depois.',
    campos: [dt('um', 'Primeiro dia da última menstruação', '2026-10-05'), num('ciclo', 'Duração do ciclo', 28, 'dias')],
    calcular(v) { const a = lerData(v.um); if (!a) return erro('Indique a data.'); const p = mais(a, 280 + ((v.ciclo || 28) - 28)), h = new Date(), s = dias(a, h); return saida('Data prevista do parto', data(p), [s >= 0 && s < 310 && ['Semanas hoje', `${Math.floor(s / 7)} semanas e ${s % 7} dias`, 'texto'], ['Início mais cedo da licença', data(mais(p, -30)), 'texto'], ['Fim dos 42 dias obrigatórios', data(mais(p, 41)), 'texto'], ['Fim de uma licença de 150 dias', data(mais(p, 149)), 'texto']], 'É uma estimativa: a ecografia do primeiro trimestre dá a data de referência.', { f: 'texto' }); },
    claves: [/parto|gravidez|gravida|semanas de/], desdeTexto: () => ({})
  });

  A({
    id: 'complemento-idosos', prioridad: 6, titulo: 'Complemento Solidário para Idosos', corto: 'Quanto falta para o valor garantido.',
    desc: 'Estime o Complemento Solidário para Idosos: a diferença entre os seus rendimentos e o valor de referência mensal.',
    fuentes: [F2.csi, F.oePromulgado], ayuda: 'Valor de referência de 2026: 670 € por mês. O Governo anunciou 720 € para 2027; confirme se já foi publicado. Para casais, o limite conjunto é 1,75 vezes o valor individual. Os rendimentos dos filhos já não contam.',
    campos: [din('ref', 'Valor de referência', 670), din('rend', 'Os seus rendimentos por mês', 480, 'Pensões e outros rendimentos.'), op('casal', 'Vive com cônjuge?', 'nao', [['nao', 'Não'], ['sim', 'Sim']]), quando(din('rend2', 'Rendimentos do cônjuge por mês', 500), v => v.casal === 'sim')],
    calcular(v) { const a = pos(v.ref - pos(v.rend)), t = v.casal === 'sim' ? pos(1.75 * v.ref - pos(v.rend) - pos(v.rend2)) : Infinity, x = Math.min(a, t); return saida('Complemento por mês', x, [['Diferença individual', a], v.casal === 'sim' && ['Diferença do casal', t], ['Rendimento com o complemento', pos(v.rend) + x], ['Por ano (12 meses)', x * 12]], [x ? 'O apoio completa os seus rendimentos até ao valor de referência.' : 'Com estes rendimentos não há complemento.', 'É preciso ter a idade normal da reforma e viver em Portugal há pelo menos seis anos.', 'Quem recebe o complemento também tem medicamentos com receita comparticipados a 100 %.']); },
    claves: [/complemento|\bcsi\b|idosos/], desdeTexto: h => ({ rend: m0(h) })
  });

  A({
    id: 'subsidio-funeral', prioridad: 9, titulo: 'Reembolso das despesas de funeral', corto: 'O máximo que a Segurança Social paga.',
    desc: 'Calcule quanto pode recuperar das despesas de funeral quando não há subsídio por morte: até três vezes o IAS.',
    fuentes: [{ t: 'Segurança Social: reembolso de despesas de funeral', url: 'https://www.seg-social.pt/reembolso-de-despesas-de-funeral' }], ayuda: `O subsídio por morte dos familiares é três vezes o IAS: ${$f(3 * IAS)}. Se ninguém tiver direito a ele, quem pagou o funeral recupera o que gastou até esse valor. ${notaIAS}`,
    campos: [din('gasto', 'Quanto custou o funeral', 1900), op('fam', 'Há cônjuge, filhos ou pais com direito ao subsídio por morte?', 'nao', [['nao', 'Não'], ['sim', 'Sim']])],
    calcular(v) { if (!(v.gasto > 0)) return erro('Indique a despesa.'); const max = 3 * IAS; return v.fam === 'sim' ? saida('Subsídio por morte', max, [['Despesa do funeral', v.gasto], ['Fica por pagar', pos(v.gasto - max)]], 'O subsídio é dos familiares e paga-se por inteiro, seja qual for o custo do funeral. Peça-o no prazo de 180 dias.') : saida('Reembolso', Math.min(v.gasto, max), [['Máximo', max], ['Fica por sua conta', pos(v.gasto - max)]], ['Tem 90 dias para o pedir, com as faturas originais.', notaIAS]); },
    claves: [/funeral|morte|falec/], desdeTexto: h => ({ gasto: m0(h) })
  });

  /* ==================== REFORMA E PENSÕES ==================== */
  const NORMAL = { 2025: 799, 2026: 801, 2027: 803, 2028: 804 }; // en meses: 66a7m, 66a9m, 66a11m y 67a
  const FATOR = 0.1804;
  const idadeNormal = y => NORMAL[Math.max(2025, Math.min(2028, y))];
  P({
    id: 'idade-reforma', prioridad: -3, titulo: 'Quando me posso reformar', corto: 'A sua idade e a data, com a carreira que tem.',
    desc: 'Calcule a data da reforma em Portugal sem cortes: idade normal de 66 anos e 11 meses em 2027, 67 em 2028, e a redução por carreiras longas.',
    fuentes: [F2.idade, F2.pensao], ayuda: 'Idade normal: 66 anos e 9 meses em 2026, 66 anos e 11 meses em 2027 e 67 anos em 2028. Depois de 2028 ainda não está fixada: usamos 67 e avisamos. Por cada ano completo de descontos acima de 40, a idade pessoal desce quatro meses, até aos 60 anos. Mínimo: 15 anos de descontos.',
    campos: [dt('nasc', 'Data de nascimento', '1962-05-20'), num('anos', 'Anos de descontos até hoje', 38, 'anos'), simNao('segue', 'Vai continuar a descontar?', 'sim')],
    calcular(v) {
      const a = lerData(v.nasc); if (!a || !(v.anos >= 0)) return erro('Indique a data de nascimento e os anos de descontos.');
      const h = new Date(), base = new Date(h.getFullYear(), h.getMonth(), h.getDate()); let m = 60 * 12, ok = null;
      for (; m <= 75 * 12; m++) { const d = maisMeses(a, m), extra = v.segue === 'sim' && d > base ? mesesEntre(base, d) / 12 : 0, c = Math.floor(v.anos + extra + 1e-9), nor = idadeNormal(d.getFullYear()), pes = Math.max(720, nor - 4 * Math.max(0, c - 40)); if (c >= 15 && m >= pes) { ok = { d, m, c, nor }; break; } }
      if (!ok) return erro('Não chega aos 15 anos de descontos exigidos. Fale com a Segurança Social.');
      const passou = ok.d <= base;
      return saida(passou ? 'Já se pode reformar desde' : 'Reforma sem cortes', data(ok.d), [['Idade nessa data', anosMeses(ok.m), 'texto'], ['Anos de descontos', ok.c, 'num', 'anos'], ['Idade normal nesse ano', anosMeses(ok.nor), 'texto'], !passou && ['Faltam', anosMeses(mesesEntre(base, ok.d)), 'texto']],
        [ok.m < ok.nor && `A sua carreira longa antecipa a reforma ${anosMeses(ok.nor - ok.m)}.`, ok.d.getFullYear() > 2028 && 'A idade normal depois de 2028 depende da esperança de vida e pode subir. É uma data provisória.', 'Pode reformar-se antes, com cortes, a partir dos 60 anos se tiver 40 de descontos.'], { f: 'texto' });
    },
    claves: [/quando.*reform|idade.*reforma|reformar/], desdeTexto: h => ({ anos: h.anios || undefined })
  });

  /* Tasa de formación: hasta 20 años 2 % por año; con 21 o más, de 2,3 % a 2 % según la remuneración */
  function pensaoEstatutaria(rr, anos) {
    const c = Math.min(40, Math.floor(anos)); if (c <= 20) return { p: rr * Math.max(0.3, 0.02 * c), t: Math.max(30, 2 * c) };
    let p = 0, de = 0; [[1.1, 0.023], [2, 0.0225], [4, 0.022], [8, 0.021], [Infinity, 0.02]].forEach(([k, t]) => { p += pos(Math.min(rr, k * IAS) - de) * t * c; de = k * IAS; }); return { p, t: rr ? p / rr * 100 : 0 };
  }
  const MIN = a => a < 15 ? 341.08 : a <= 20 ? 357.8 : a <= 30 ? 394.82 : 493.52;
  P({
    id: 'pensao-velhice', prioridad: -2, titulo: 'Quanto vou receber de pensão', corto: 'Estimativa pela carreira e pelo salário médio.',
    desc: 'Estime a pensão de velhice da Segurança Social com os anos de descontos e a remuneração média, com cortes ou bonificação pela idade.',
    fuentes: [F2.pensao, F2.idade], ayuda: `Usa a regra da carreira completa (Decreto-Lei 187/2007): entre 2 % e 2,3 % por ano de descontos, até 40 anos, sobre a média mensal das remunerações atualizadas a dividir por 14. Quem já descontava em 2001 pode ter outra fórmula, em regra mais favorável. ${notaIAS}`,
    campos: [din('rr', 'Salário bruto médio de toda a carreira, em preços de hoje', 1300), num('anos', 'Anos de descontos', 38, 'anos'), op('quando', 'Reforma', 'normal', [['normal', 'Na idade normal'], ['antes', 'Antes, com cortes'], ['depois', 'Mais tarde']]), quando(num('m', 'Meses de diferença', 12, 'meses'), v => v.quando !== 'normal')],
    calcular(v) {
      if (!(v.rr > 0)) return erro('Indique o salário médio.'); if (!(v.anos >= 15)) return erro('São precisos pelo menos 15 anos de descontos.');
      const e = pensaoEstatutaria(v.rr, v.anos), m = v.quando === 'normal' ? 0 : pos(v.m), bon = v.anos >= 40 ? 1 : v.anos >= 35 ? 0.65 : v.anos >= 25 ? 0.5 : 0.33;
      let p = v.quando === 'antes' ? e.p * Math.max(0, 1 - 0.005 * m) * (1 - FATOR) : v.quando === 'depois' ? Math.min(e.p * (1 + bon * m / 100), v.rr * 0.92) : e.p; const min = MIN(v.anos), sobe = p < min && v.quando !== 'antes'; if (sobe) p = min;
      const irs = U.retencao(p, 8, 0);
      return saida('Pensão bruta por mês', p, [['Pensão antes de cortes ou bónus', e.p], ['Taxa de formação', e.t, 'pct'], ['Percentagem do salário médio', p / v.rr * 100, 'pct'], ['Retenção de IRS', -irs], ['Pensão líquida', p - irs], ['Por ano (14 meses)', p * 14]],
        [v.quando === 'antes' && `Os cortes ficam para sempre: ${n(0.5 * m, 1)} % pela antecipação e ${n(FATOR * 100, 2)} % do fator de sustentabilidade. O fator não se aplica a quem usa o regime dos 60 anos com 40 de descontos.`, v.quando === 'depois' && `Ganha ${n(bon, 2)} % por cada mês a mais.`, sobe && `Aplica-se a pensão mínima de 2026 para a sua carreira: ${$f(min)}.`, 'A Segurança Social Direta tem um simulador com a sua carreira real: confirme lá.']);
    },
    claves: [/pensao|quanto.*reforma|reforma.*quanto/], desdeTexto: h => ({ rr: m0(h), anos: h.anios || undefined })
  });

  P({
    id: 'reforma-antecipada', prioridad: 2, titulo: 'Reforma antecipada: o corte', corto: 'Quanto perde por mês e se compensa esperar.',
    desc: 'Calcule o corte da reforma antecipada em Portugal: 0,5 % por cada mês e o fator de sustentabilidade, com a data em que esperar compensa.',
    fuentes: [F2.idade, F2.pensao], ayuda: 'Com 60 anos de idade e 40 de descontos nesse momento: perde 0,5 % por mês até à idade pessoal, sem fator de sustentabilidade. Nos outros regimes soma-se o fator de 2027: 18,04 %. Com 60 anos e 48 de descontos, ou 46 se começou antes dos 17, não há cortes.',
    campos: [din('p', 'Pensão sem cortes', 1000), num('idA', 'Idade ao pedir: anos', 63, 'anos'), num('idM', 'e meses', 0, 'meses'), num('anos', 'Anos de descontos', 42, 'anos'), simNao('sust', 'Aplica-se o fator de sustentabilidade?', 'nao', 'Não, se aos 60 anos já tinha 40 de descontos.')],
    calcular(v) {
      if (!(v.p > 0)) return erro('Indique a pensão sem cortes.'); const id = pos(v.idA) * 12 + pos(v.idM); if (id < 720 || v.anos < 40) return erro('Este regime exige 60 anos de idade e 40 anos de descontos.');
      const pes = Math.max(720, NORMAL[2027] - 4 * (Math.floor(v.anos) - 40)), longa = v.anos >= 48, m = longa ? 0 : pos(pes - id), k = (1 - 0.005 * m) * (v.sust === 'sim' && m ? 1 - FATOR : 1), x = v.p * k, corte = v.p - x;
      return saida('Pensão com o corte', x, [['Corte por mês', -corte], ['Corte', (1 - k) * 100, 'pct'], ['A sua idade pessoal sem cortes', anosMeses(pes), 'texto'], ['Meses de antecipação', m, 'num', 'meses'], corte > 0 && ['Recebe antes, no total', x * 14 / 12 * m]],
        [longa ? 'Com esta carreira pode reformar-se sem cortes.' : m ? 'O corte é para toda a vida.' : 'Já chegou à sua idade pessoal: não há cortes.', corte > 0 && `Se esperar, recupera o que deixou de receber ao fim de ${anosMeses(x * m / corte)}.`]);
    },
    claves: [/antecipad|corte.*reforma|reforma.*corte/], desdeTexto: h => ({ p: m0(h) })
  });

  P({
    id: 'aumento-pensoes', prioridad: 1, titulo: 'Aumento das pensões em 2027', corto: 'Quanto sobe a sua pensão em janeiro.',
    desc: 'Calcule o aumento previsto da sua pensão em 2027, conforme o valor atual e o IAS, e quanto recebe a mais no ano.',
    fuentes: [{ t: 'Pensões 2027: aumentos previstos', url: 'https://www.doutorfinancas.pt/carreira-e-negocios/reforma/' }, F.ias], ayuda: 'Percentagens calculadas com a fórmula da lei e a inflação conhecida: 3,4 % até 2 IAS, 2,89 % de 2 a 6 IAS e 2,64 % de 6 a 12. A portaria ainda não foi publicada: confirme antes de fazer contas certas.',
    campos: [din('p', 'Pensão bruta em dezembro de 2026', 650)],
    calcular(v) { if (!(v.p > 0)) return erro('Indique a pensão.'); const I = D.iasPrevisto, a = v.p <= 2 * I ? v.p * 0.034 : v.p <= 6 * I ? Math.max(v.p * 0.0289, 37.77) : v.p <= 12 * I ? Math.max(v.p * 0.0264, 96.3) : 0, l = x => x - U.retencao(x, 8, 0); return saida('Pensão prevista para 2027', v.p + a, [['Aumento por mês', a], ['Aumento', a / v.p * 100, 'pct'], ['Aumento líquido por mês', l(v.p + a) - l(v.p)], ['Aumento no ano (14 meses)', a * 14]], [a ? `Passa de ${$f(v.p)} para ${$f(v.p + a)}.` : 'As pensões acima de 12 IAS não têm aumento.', 'É uma previsão: a portaria com os aumentos ainda não foi publicada.', 'As pensões que começaram em 2026 podem só ser atualizadas no ano seguinte.']); },
    claves: [/aumento.*(pens|reform)|pens.*aumento/], desdeTexto: h => ({ p: m0(h) })
  });

  P({
    id: 'pensao-liquida', prioridad: 1, titulo: 'Pensão líquida: quanto fica depois do IRS', corto: 'A retenção na pensão, mês a mês.',
    desc: 'Calcule a pensão líquida em Portugal depois da retenção de IRS, com a tabela de pensões, e o total do ano com os subsídios.',
    fuentes: [F.ret], ayuda: `Tabela VIII do Despacho 233-A/2026, para pensionistas não casados ou casados com dois titulares, no continente. ${notaIAS}`,
    campos: [din('p', 'Pensão bruta mensal', 1200), pct('ads', 'Desconto para a ADSE', 0, '3,5 % se for beneficiário.')],
    calcular(v) { if (!(v.p > 0)) return erro('Indique a pensão.'); const r = U.retencao(v.p, 8, 0), a = v.p * pos(v.ads) / 100; return saida('Pensão líquida por mês', v.p - r - a, [['Retenção de IRS', -r], ['Taxa efetiva', r / v.p * 100, 'pct'], a > 0 && ['ADSE', -a], ['Líquido no ano (14 meses)', (v.p - r - a) * 14]], ['A pensão não desconta para a Segurança Social.', r === 0 ? 'Com este valor não há retenção de IRS.' : 'O IRS certo apura-se na declaração anual.', 'As tabelas de 2027 ainda não foram publicadas: usamos as de 2026.']); },
    claves: [/pensao liquida|pensao.*irs|reformad/], desdeTexto: h => ({ p: m0(h) })
  });

  P({
    id: 'pensao-sobrevivencia', prioridad: 4, titulo: 'Pensão de sobrevivência', corto: 'A parte do cônjuge e dos filhos.',
    desc: 'Calcule a pensão de sobrevivência: 60 % para o cônjuge, 70 % com ex-cônjuge, e 20 %, 30 % ou 40 % para os filhos.',
    fuentes: [{ t: 'Segurança Social: pensão de sobrevivência', url: 'https://www.seg-social.pt/pensao-de-sobrevivencia' }], ayuda: 'Percentagens da pensão de quem faleceu, ou da que teria direito. Filhos: 20 %, 30 % ou 40 % se forem um, dois ou três ou mais; o dobro se não houver cônjuge. São precisos 36 meses de descontos.',
    campos: [din('p', 'Pensão de quem faleceu', 900), op('conj', 'Cônjuge ou unido de facto', '1', [['1', 'Um'], ['2', 'Um e um ex-cônjuge com pensão'], ['0', 'Nenhum']]), num('f', 'Filhos com direito', 1)],
    calcular(v) { if (!(v.p > 0)) return erro('Indique a pensão.'); const c = [0, 0.6, 0.7][+v.conj], f = [0, 0.2, 0.3, 0.4][Math.min(3, entero(v.f))] * (c ? 1 : 2); if (!c && !f) return erro('Indique pelo menos um familiar.'); return saida('Total por mês', v.p * (c + f), [c && ['Cônjuge', v.p * c], f && ['Filhos, no conjunto', v.p * f], f && ['Cada filho', v.p * f / entero(v.f)], ['Por ano (14 meses)', v.p * (c + f) * 14]].filter(Boolean), ['O cônjuge com menos de 35 anos recebe só durante cinco anos, salvo exceções.', 'Os filhos têm direito até aos 18 anos, ou até aos 25 e 27 se estudarem.', 'Peça-a no prazo de seis meses para receber desde o mês seguinte à morte.']); },
    claves: [/sobreviv|viuv|viuvez/], desdeTexto: h => ({ p: m0(h), f: h.hijos || undefined })
  });

  P({
    id: 'poupanca-reforma', prioridad: 3, titulo: 'Quanto poupar para a reforma', corto: 'O capital e a poupança mensal de que precisa.',
    desc: 'Calcule quanto tem de poupar por mês para completar a pensão, conforme os anos que faltam, a rentabilidade e a inflação.',
    fuentes: [{ t: 'Todos Contam: planear a reforma', url: 'https://www.todoscontam.pt/' }], ayuda: 'Conta em preços de hoje: usa a rentabilidade acima da inflação. É uma simulação, sem comissões nem impostos.',
    campos: [din('gasto', 'Quanto quer gastar por mês', 1400), din('pensao', 'Pensão que espera', 950), num('faltam', 'Anos que faltam para a reforma', 25, 'anos'), num('dura', 'Anos de reforma', 22, 'anos'), din('tem', 'Já tem poupado', 10000), pct('rent', 'Rentabilidade por ano', 4.5), pct('inf', 'Inflação por ano', 2)],
    calcular(v) { if (!(v.gasto > 0 && v.faltam > 0 && v.dura > 0)) return erro('Preencha os dados.'); const i = Math.pow((1 + (v.rent || 0) / 100) / (1 + (v.inf || 0) / 100), 1 / 12) - 1, falta = pos(v.gasto - pos(v.pensao)), c = capital(falta, i, v.dura * 12), k = v.faltam * 12, tem = pos(v.tem) * Math.pow(1 + i, k), p = pos(c - tem) / (Math.abs(i) > 1e-9 ? (Math.pow(1 + i, k) - 1) / i : k); return saida('Poupança por mês', p, [['Falta-lhe por mês na reforma', falta], ['Capital necessário', c], ['O que já tem crescerá até', tem], ['Se começar cinco anos mais tarde', v.faltam > 5 ? (() => { const q = k - 60; return pos(c - pos(v.tem) * Math.pow(1 + i, k)) / (Math.abs(i) > 1e-9 ? (Math.pow(1 + i, q) - 1) / i : q); })() : p]], ['Todos os valores estão em euros de hoje.', p === 0 ? 'Com o que tem já chega, segundo esta simulação.' : 'Um PPR pode dar benefício no IRS: veja a calculadora do PPR.']); },
    claves: [/poupar.*reforma|poupanca reforma/], desdeTexto: h => ({ gasto: m0(h), faltam: h.anios || undefined })
  });
})();
