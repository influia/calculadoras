/* Brasil: aposentadoria, benefícios do INSS e benefícios sociais. Usa os valores de br.js. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.br.util;
  const { $f, n, D, F, inss, irrf, inteiro, parse, mais, dias, data, price, saida, erro, R, din, num, pct, op, dt, simNao } = U;
  const G = {
    regras: { t: 'Ministério da Previdência: regras de 2027', url: 'https://www.gov.br/previdencia/pt-br/noticias/2026/novembro/inss-2027-conheca-as-novas-regras-para-se-aposentar' },
    ec103: { t: 'Emenda Constitucional 103/2019', url: 'https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc103.htm' },
    l8213: { t: 'Lei 8.213/1991 (benefícios)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l8213cons.htm' },
    loas: { t: 'Lei 8.742/1993 (Loas)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l8742.htm' },
    cons: { t: 'Margem do consignado: MP 1.355/2026', url: 'https://www.correiobraziliense.com.br/economia/2026/08/7485927-margem-consignavel-do-inss-entenda-as-regras-de-2026.html' },
    consTeto: { t: 'Teto de juros do consignado', url: 'https://gazetamercantil.com/stf-teto-juros-consignado-inss' },
    bolsa: { t: 'Decreto 13.120/2026: valores do Bolsa Família', url: 'https://imprensa24h.com.br/bolsa-familia-2027-valor-691-piso-173-primeira-infancia-58/' },
    pdm: { t: 'Pé-de-Meia 2027', url: 'https://istoedinheiro.com.br/pe-de-meia-2027-mudancas-valores-consulta-saldo' },
    abono: { t: 'Abono salarial 2027: calendário e limite', url: 'https://seucreditodigital.com.br/pis-pasep-2027-calendario-limite-renda-quem-recebe/' },
    luz: { t: 'Lei 15.235/2025 (tarifa social)', url: 'https://www2.camara.leg.br/legin/fed/lei/2025/lei-15235-8-outubro-2025-798121-normaatualizada-pl.pdf' }
  };
  const sexo = op('sexo', 'Sexo no registro', 'm', [['m', 'Mulher'], ['h', 'Homem']]);
  const P = d => R(Object.assign({ cat: 'jubilacion' }, d)), B = d => R(Object.assign({ cat: 'utiles' }, d));
  const benef = x => Math.min(D.teto, Math.max(D.sm, x));
  const anosMes = m => { const a = Math.floor(m / 12), r = Math.round(m % 12); return `${a} ${a === 1 ? 'ano' : 'anos'}${r ? ` e ${r} ${r === 1 ? 'mês' : 'meses'}` : ''}`; };
  /* Pontos e idade progressiva exigidos em cada ano (EC 103/2019, arts. 15 e 16) */
  const pontosDe = (y, m, prof) => Math.min((m ? 100 : 105) - (prof ? (m ? 8 : 5) : 0), (m ? 86 : 96) - (prof ? 5 : 0) + (y - 2019));
  const idadeDe = (y, m, prof) => Math.min((m ? 62 : 65) - (prof ? 5 : 0), (m ? 56 : 61) - (prof ? 5 : 0) + (y - 2019) * 0.5);

  P({
    id: 'quando-aposentar', prioridad: 9, titulo: 'Quando posso me aposentar?', corto: 'A data em cada regra do INSS e qual chega primeiro.',
    desc: 'Informe sua idade e seu tempo de contribuição e veja em que ano você cumpre cada regra de aposentadoria do INSS.',
    fuentes: [G.regras, G.ec103], ayuda: 'Simula mês a mês, supondo que você continue contribuindo sem parar. Vale para quem já contribuía antes de 13/11/2019. Não considera tempo especial, rural, de professor nem de pessoa com deficiência, que têm regras próprias.',
    campos: [sexo, dt('nasc', 'Data de nascimento', '1969-06-15'), num('ta', 'Anos de contribuição hoje', 28, 'anos'), num('tm', 'Meses, além dos anos', 0, 'meses'), num('t19', 'Anos que tinha em novembro de 2019', 21, 'anos', 'Serve para calcular os pedágios. Está no extrato do Meu INSS.')],
    calcular(v) {
      const b = parse(v.nasc), hoje = new Date(); if (!b || !(v.ta >= 0)) return erro('Informe a data de nascimento e o tempo de contribuição.');
      const m = v.sexo === 'm', T = m ? 30 : 35, t0 = v.ta * 12 + (v.tm || 0), t19 = Math.min(v.t19 || 0, t0 / 12), falta19 = Math.max(0, T - t19), achou = {};
      if (t0 / 12 > (hoje - b) / 3.15576e10 - 10) return erro('O tempo de contribuição não combina com a idade. Confira os dados.');
      const regras = {
        'Por idade': (id, t) => id >= (m ? 62 : 65) && t >= 15,
        'Pontos': (id, t, y) => t >= T && id + t >= pontosDe(y, m),
        'Idade mínima progressiva': (id, t, y) => t >= T && id >= idadeDe(y, m),
        'Pedágio de 100 %': (id, t) => id >= (m ? 57 : 60) && t >= T + falta19,
        'Pedágio de 50 %': (id, t) => falta19 < 2 && t >= T + falta19 / 2
      };
      for (let k = 0; k <= 600; k++) { const d = new Date(hoje.getFullYear(), hoje.getMonth() + k, 1), id = ((d.getFullYear() - b.getFullYear()) * 12 + d.getMonth() - b.getMonth()) / 12, t = (t0 + k) / 12; for (const r in regras) if (!achou[r] && regras[r](id, t, d.getFullYear())) achou[r] = { d, k, id, t }; }
      const ord = Object.entries(achou).sort((x, y) => x[1].k - y[1].k); if (!ord.length) return erro('Com esses dados não encontramos uma data nos próximos 50 anos.');
      const mes = d => d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }), [nome, x] = ord[0];
      return saida('Primeira data possível', x.k ? mes(x.d) : 'Você já pode', [...ord.map(([r, a]) => [r, a.k ? `${mes(a.d)} · ${n(Math.floor(a.id), 0)} anos` : 'já cumpre', 'texto']), !achou['Pedágio de 50 %'] && falta19 >= 2 && ['Pedágio de 50 %', 'não se aplica', 'texto']],
        [x.k ? `A regra que chega primeiro é <strong>${nome.toLowerCase()}</strong>, em ${mes(x.d)}: faltam ${anosMes(x.k)}.` : `Você já cumpre a regra <strong>${nome.toLowerCase()}</strong>.`, 'A primeira regra nem sempre paga mais: compare os valores antes de pedir.'], { f: 'texto' });
    },
    claves: [/quando .*aposent|me aposentar|aposentar|aposentadoria/], desdeTexto: h => ({ ta: h.anios || undefined, sexo: /homem|\bsou o\b/.test(h.texto) ? 'h' : undefined })
  });

  P({
    id: 'valor-aposentadoria', prioridad: 10, titulo: 'Calculadora do valor da aposentadoria', corto: 'Quanto você receberia do INSS por mês.',
    desc: 'Calcule o valor da aposentadoria a partir da média dos seus salários e do tempo de contribuição.',
    fuentes: [G.ec103, F.sm, F.inss], ayuda: `Regra geral: 60 % da média de todos os salários desde julho de 1994, mais 2 % por ano que passar de 15 (mulheres) ou 20 (homens). No pedágio de 100 % o valor é a média inteira. O benefício fica entre o salário mínimo (${$f(D.sm)}) e o teto do INSS (${$f(D.teto)} em 2026).`,
    campos: [sexo, din('media', 'Média dos seus salários, corrigida', 3500, 'O Meu INSS mostra na simulação.'), num('t', 'Tempo de contribuição', 32, 'anos'), op('regra', 'Regra', 'geral', [['geral', 'Idade, pontos ou idade progressiva'], ['p100', 'Pedágio de 100 %']])],
    calcular(v) {
      if (!(v.media > 0) || !(v.t >= 15)) return erro('Informe a média e pelo menos 15 anos de contribuição.');
      const base = v.sexo === 'm' ? 15 : 20, c = v.regra === 'p100' ? 1 : 0.6 + 0.02 * Math.max(0, Math.floor(v.t) - base), val = benef(Math.min(v.media, D.teto) * c), mais1 = benef(Math.min(v.media, D.teto) * (c + 0.02));
      return saida('Aposentadoria estimada', val, [['Percentual da média', c * 100, 'pct'], v.regra !== 'p100' && ['Com mais um ano de contribuição', mais1], ['Por ano, com o 13º', val * 13]], [`Você receberia cerca de <strong>${$f(val)}</strong> por mês, ${n(c * 100)} % da sua média.`, v.regra !== 'p100' && c < 1 ? `Para chegar a 100 % da média são ${base + 20} anos de contribuição.` : '', val === D.sm ? 'O cálculo ficou abaixo do mínimo, então vale o salário mínimo.' : '']);
    },
    claves: [/valor da aposentadoria|quanto .*aposentadoria|quanto vou receber .*aposent/], desdeTexto: h => ({ media: h.montos[0], t: h.anios || undefined })
  });

  P({
    id: 'pontos-aposentadoria', prioridad: 10, titulo: 'Aposentadoria por pontos', corto: 'Quantos pontos você tem e quantos faltam.',
    desc: 'Some idade e tempo de contribuição e compare com os pontos exigidos em 2027: 94 para mulheres e 104 para homens.',
    fuentes: [G.regras, G.ec103], ayuda: 'Pontos = idade + anos de contribuição. Sobe um ponto por ano, até 100 (mulheres, em 2033) e 105 (homens, em 2028). Também são necessários 30 ou 35 anos de contribuição.',
    campos: [sexo, num('id', 'Idade', 60, 'anos'), num('t', 'Tempo de contribuição', 31, 'anos'), num('ano', 'Ano', 2027)],
    calcular(v) { if (!(v.id > 0) || !(v.t >= 0)) return erro('Informe a idade e o tempo.'); const m = v.sexo === 'm', T = m ? 30 : 35; let y = Math.max(2019, inteiro(v.ano)), k = 0; const p0 = v.id + v.t, x = pontosDe(y, m); while (k < 60 && !(v.t + k >= T && p0 + 2 * k >= pontosDe(y + k, m))) k++; return saida('Seus pontos', p0, [[`Pontos exigidos em ${y}`, x, 'num'], ['Faltam', Math.max(0, x - p0), 'num'], ['Tempo mínimo de contribuição', T, 'entero', 'anos'], ['Ano em que você cumpre', String(y + k), 'texto']], k ? `Continuando a contribuir, você soma 2 pontos por ano e cumpre a regra em <strong>${y + k}</strong>.` : `<strong>Você já cumpre</strong> a regra dos pontos em ${y}.`, { f: 'num', u: 'pontos' }); },
    claves: [/pontos/], desdeTexto: h => ({ t: h.anios || undefined })
  });

  P({
    id: 'aposentadoria-professor', prioridad: 11, titulo: 'Aposentadoria do professor', corto: 'Pontos e idade reduzidos para quem é do magistério.',
    desc: 'Professores da educação básica se aposentam com regras reduzidas. Veja quando você cumpre cada uma.',
    fuentes: [G.ec103, G.regras], ayuda: 'Vale para tempo exclusivo em educação infantil, ensino fundamental e médio, em sala, direção ou coordenação. São 25 anos (mulheres) ou 30 (homens). Os pontos e a idade progressiva têm 5 a menos que a regra comum. Supõe que você continue contribuindo.',
    campos: [sexo, num('id', 'Idade', 50, 'anos'), num('t', 'Tempo no magistério', 24, 'anos'), num('ano', 'Ano', 2027)],
    calcular(v) { if (!(v.id > 0) || !(v.t >= 0)) return erro('Informe a idade e o tempo.'); const m = v.sexo === 'm', T = m ? 25 : 30, y = Math.max(2019, inteiro(v.ano)), busca = f => { for (let k = 0; k < 60; k++) if (v.t + k >= T && f(v.id + k, v.t + k, y + k)) return y + k; }; const a = busca((i, t, z) => i + t >= pontosDe(z, m, true)), b = busca((i, t, z) => i >= idadeDe(z, m, true)); return saida('Primeiro ano possível', String(Math.min(a, b)), [['Pela regra dos pontos', String(a), 'texto'], ['Pela idade progressiva', String(b), 'texto'], [`Pontos exigidos em ${y}`, pontosDe(y, m, true), 'num'], [`Idade exigida em ${y}`, idadeDe(y, m, true), 'num', 'anos']], `Você poderia se aposentar como professor${m ? 'a' : ''} em <strong>${Math.min(a, b)}</strong>, pela regra ${a <= b ? 'dos pontos' : 'da idade progressiva'}.`, { f: 'texto' }); },
    claves: [/professor/], desdeTexto: h => ({ t: h.anios || undefined, sexo: /professora/.test(h.texto) ? 'm' : /professor\b/.test(h.texto) ? 'h' : undefined })
  });

  P({
    id: 'inss-autonomo', prioridad: 8, titulo: 'INSS do autônomo e do facultativo', corto: 'Quanto pagar por mês em cada plano e com qual código.',
    desc: 'Compare os planos de 20 %, 11 % e 5 % do INSS para autônomos, facultativos e donas de casa de baixa renda.',
    fuentes: [G.l8213, F.sm, F.inss], ayuda: `O plano de 20 % vale sobre qualquer valor entre o salário mínimo e o teto de ${$f(D.teto)}. O de 11 % e o de 5 % são só sobre o mínimo e dão direito à aposentadoria por idade, no valor de um salário mínimo. O de 5 % exige CadÚnico e não ter renda própria. Vence no dia 15.`,
    campos: [op('pl', 'Plano', '20', [['20', 'Normal (20 %)'], ['11', 'Simplificado (11 %)'], ['5', 'Baixa renda (5 %)']]), op('quem', 'Você é', 'aut', [['aut', 'Autônomo'], ['fac', 'Facultativo (sem renda de trabalho)']]), din('base', 'Sobre qual valor quer contribuir', 3000, 'Só conta no plano de 20 %.')],
    calcular(v) { const p = +v.pl, base = p === 20 ? Math.min(D.teto, Math.max(D.sm, v.base || 0)) : D.sm, x = base * p / 100, cod = p === 5 ? '1929' : p === 11 ? (v.quem === 'aut' ? '1163' : '1473') : (v.quem === 'aut' ? '1007' : '1406'); if (p === 5 && v.quem === 'aut') return erro('O plano de 5 % é só para facultativo de baixa renda ou para o MEI, que paga pelo DAS.'); return saida('Contribuição mensal', x, [['Base de contribuição', base], ['Código da guia', cod, 'texto'], ['Por ano', x * 12]], [`Você paga <strong>${$f(x)}</strong> por mês, com o código ${cod}.`, p === 20 ? 'Esse plano conta para todas as regras de aposentadoria e aumenta a sua média.' : 'Se depois quiser usar o tempo nas regras de transição, precisa completar a diferença até 20 %, com juros.']); },
    claves: [/autonomo|facultativ|\bgps\b|dona de casa|carne do inss/], desdeTexto: h => ({ base: h.montos[0], quem: /facultat|dona/.test(h.texto) ? 'fac' : undefined })
  });

  P({
    id: 'tempo-contribuicao', prioridad: 8, titulo: 'Tempo de contribuição', corto: 'Some até três períodos de trabalho em anos, meses e dias.',
    desc: 'Some seus períodos de trabalho, com ou sem atividade especial, e veja quanto falta para 15, 30 ou 35 anos.',
    fuentes: [G.l8213, G.ec103], ayuda: 'Conta os dias corridos de cada período, com 365 dias por ano e 30 por mês. O tempo especial de 25 anos trabalhado até 13/11/2019 é multiplicado por 1,2 (mulheres) ou 1,4 (homens). Não junte períodos que se sobrepõem.',
    campos: [sexo, dt('a1', 'Período 1: início', '1998-02-01'), dt('b1', 'Período 1: fim', '2008-06-30'), simNao('e1', 'Período 1 foi atividade especial?'), dt('a2', 'Período 2: início', '2010-01-15'), dt('b2', 'Período 2: fim', '2026-12-31'), dt('a3', 'Período 3: início', ''), dt('b3', 'Período 3: fim', '')],
    calcular(v) { const corte = new Date(2019, 10, 13), f = v.sexo === 'm' ? 0.2 : 0.4; let t = 0, extra = 0; for (const k of [1, 2, 3]) { const a = parse(v['a' + k]), b = parse(v['b' + k]); if (!a || !b) continue; if (b < a) return erro(`Confira as datas do período ${k}.`); t += dias(a, b) + 1; if (k === 1 && v.e1 === 'sim' && a <= corte) extra = (dias(a, b < corte ? b : corte) + 1) * f; } t += extra; if (!t) return erro('Informe pelo menos um período.'); const x = d => { const a = Math.floor(d / 365), m = Math.floor((d % 365) / 30), r = Math.round(d % 365 % 30); return `${a} anos, ${m} meses e ${r} dias`; }, alvo = v.sexo === 'm' ? 30 : 35; return saida('Tempo total', x(t), [extra && ['Acréscimo do tempo especial', x(extra), 'texto'], ['Falta para 15 anos', t >= 5475 ? 'cumprido' : x(5475 - t), 'texto'], [`Falta para ${alvo} anos`, t >= alvo * 365 ? 'cumprido' : x(alvo * 365 - t), 'texto']], `Você soma <strong>${x(t)}</strong>. Confira se todos os vínculos aparecem no extrato (CNIS) do Meu INSS.`, { f: 'texto' }); },
    claves: [/tempo de (contribuicao|servico)|\bcnis\b/], desdeTexto: () => ({})
  });

  P({
    id: 'pensao-por-morte', prioridad: 10, titulo: 'Calculadora de pensão por morte', corto: 'Valor, divisão entre dependentes e duração.',
    desc: 'Calcule a pensão por morte do INSS conforme o número de dependentes e quanto tempo dura para o cônjuge.',
    fuentes: [G.ec103, G.l8213, F.sm], ayuda: 'Paga 50 % da aposentadoria do falecido mais 10 % por dependente, até 100 %. Se ele não era aposentado, usa-se a aposentadoria por incapacidade a que teria direito. Com dependente inválido ou com deficiência grave o valor é de 100 %. A duração vale com 18 contribuições e 2 anos de união; sem isso são 4 meses, salvo acidente.',
    campos: [din('ap', 'Aposentadoria do falecido (ou a que teria)', 3000), num('dep', 'Número de dependentes', 2), num('id', 'Idade do cônjuge ou companheiro', 42, 'anos'), simNao('inv', 'Algum dependente é inválido ou tem deficiência grave?')],
    calcular(v) { const k = inteiro(v.dep); if (!(v.ap > 0) || !k) return erro('Informe o valor da aposentadoria e os dependentes.'); const c = v.inv === 'sim' ? 1 : Math.min(1, 0.5 + 0.1 * k), x = benef(v.ap * c), i = v.id || 0, d = i < 22 ? '3 anos' : i < 28 ? '6 anos' : i < 31 ? '10 anos' : i < 42 ? '15 anos' : i < 45 ? '20 anos' : 'vitalícia'; return saida('Pensão por morte', x, [['Percentual', c * 100, 'pct'], ['Parte de cada dependente', x / k], ['Duração para o cônjuge', d, 'texto']], [`A pensão total é de <strong>${$f(x)}</strong> por mês, dividida em partes iguais.`, 'Quando um dependente perde o direito, os 10 % dele acabam: não passam para os outros. Filhos recebem até os 21 anos.']); },
    claves: [/pensao por morte|viuv/], desdeTexto: h => ({ ap: h.montos[0], dep: h.hijos ? h.hijos + 1 : undefined })
  });

  P({
    id: 'auxilio-doenca', prioridad: 10, titulo: 'Calculadora de auxílio-doença', corto: 'O valor do benefício por incapacidade temporária.',
    desc: 'Calcule quanto o INSS paga quando você fica afastado por doença ou acidente por mais de 15 dias.',
    fuentes: [G.l8213, F.sm, F.inss], ayuda: 'São 91 % da média de todos os salários desde julho de 1994, limitados à média dos últimos 12. A empresa paga os primeiros 15 dias. São exigidas 12 contribuições, menos em acidente ou doença grave da lista.',
    campos: [din('media', 'Média de todos os seus salários', 2800), din('m12', 'Média dos últimos 12 salários', 3000), num('d', 'Dias de afastamento', 60, 'dias')],
    calcular(v) { if (!(v.media > 0)) return erro('Informe a média dos salários.'); const x = benef(Math.min(Math.min(v.media, D.teto) * 0.91, v.m12 > 0 ? v.m12 : Infinity)), d = Math.max(0, inteiro(v.d) - 15); return saida('Auxílio por mês', x, [['Dias pagos pela empresa', Math.min(15, inteiro(v.d)), 'entero'], ['Dias pagos pelo INSS', d, 'entero'], ['Total do INSS no período', x / 30 * d]], d ? `Você recebe <strong>${$f(x)}</strong> por mês a partir do 16º dia de afastamento.` : 'Até 15 dias quem paga é a empresa, com o salário normal.'); },
    claves: [/auxilio ?-? ?doenca|incapacidade temporaria|afastad/], desdeTexto: h => ({ media: h.montos[0], m12: h.montos[0], d: h.dias || undefined })
  });

  P({
    id: 'aposentadoria-invalidez', prioridad: 11, titulo: 'Aposentadoria por incapacidade permanente', corto: 'O valor na regra geral e em acidente de trabalho.',
    desc: 'Calcule a antiga aposentadoria por invalidez, com a diferença entre doença comum e acidente de trabalho.',
    fuentes: [G.ec103, F.sm], ayuda: 'Doença comum: 60 % da média mais 2 % por ano acima de 15 (mulheres) ou 20 (homens). Acidente de trabalho ou doença ocupacional: 100 % da média. Quem precisa de ajuda permanente de outra pessoa recebe mais 25 %, mesmo acima do teto.',
    campos: [sexo, din('media', 'Média dos salários', 3000), num('t', 'Tempo de contribuição', 18, 'anos'), op('causa', 'Causa', 'comum', [['comum', 'Doença ou acidente comum'], ['trab', 'Acidente ou doença do trabalho']]), simNao('ajuda', 'Precisa de ajuda permanente de outra pessoa?')],
    calcular(v) { if (!(v.media > 0)) return erro('Informe a média dos salários.'); const c = v.causa === 'trab' ? 1 : 0.6 + 0.02 * Math.max(0, Math.floor(v.t || 0) - (v.sexo === 'm' ? 15 : 20)), b = benef(Math.min(v.media, D.teto) * c), a = v.ajuda === 'sim' ? b * 0.25 : 0; return saida('Benefício por mês', b + a, [['Percentual da média', c * 100, 'pct'], ['Valor base', b], a && ['Acréscimo de 25 %', a]], `O benefício seria de <strong>${$f(b + a)}</strong>.${v.causa === 'comum' ? ` Se a causa fosse o trabalho, a base seria de ${$f(benef(Math.min(v.media, D.teto)))}.` : ''}`); },
    claves: [/invalidez|incapacidade permanente/], desdeTexto: h => ({ media: h.montos[0], t: h.anios || undefined })
  });

  P({
    id: 'salario-maternidade', prioridad: 10, titulo: 'Salário-maternidade do INSS', corto: 'Para autônoma, MEI, desempregada, doméstica e facultativa.',
    desc: 'Calcule quanto o INSS paga de salário-maternidade em 120 dias, conforme o seu vínculo.',
    fuentes: [G.l8213, F.sm], ayuda: 'Empregada e doméstica recebem o salário integral. Autônoma, facultativa e desempregada: a soma dos últimos 12 salários de contribuição, em até 15 meses, dividida por 12. MEI que paga só o DAS: um salário mínimo. O benefício nunca é menor que o mínimo.',
    campos: [op('v', 'Seu vínculo', 'aut', [['clt', 'Empregada ou doméstica'], ['aut', 'Autônoma ou facultativa'], ['mei', 'MEI'], ['des', 'Desempregada']]), din('sal', 'Salário ou média das contribuições', 2500, 'Se contribuiu menos de 12 meses, some o que pagou e divida por 12.')],
    calcular(v) { const x = v.v === 'mei' ? D.sm : v.v === 'clt' ? Math.max(D.sm, v.sal || 0) : benef(v.sal || 0); return saida('Por mês', x, [['Total em 120 dias', x * 4], ['INSS descontado por mês (empregada)', v.v === 'clt' ? -inss(x) : 0]], [`Você recebe <strong>${$f(x)}</strong> por mês durante 120 dias: ${$f(x * 4)} no total.`, v.v === 'clt' ? 'A empresa paga na folha e depois compensa com o governo.' : 'Peça pelo Meu INSS, a partir de 28 dias antes do parto e até 5 anos depois.']); },
    claves: [/salario ?-? ?maternidade/], desdeTexto: h => ({ sal: h.montos[0], v: /\bmei\b/.test(h.texto) ? 'mei' : /desempreg/.test(h.texto) ? 'des' : undefined })
  });

  P({
    id: 'ir-aposentado', prioridad: 10, titulo: 'Imposto de Renda do aposentado', corto: 'Com a isenção extra a partir dos 65 anos.',
    desc: 'Calcule o Imposto de Renda descontado da aposentadoria ou pensão, com a parcela isenta de quem tem 65 anos ou mais.',
    fuentes: [F.irrf, F.ir], ayuda: `A partir do mês em que completa 65 anos, ${$f(D.ir.idoso)} por mês ficam isentos, além da tabela normal. Aposentados não pagam INSS sobre o benefício do INSS. Quem tem doença grave prevista em lei é isento de todo o imposto sobre a aposentadoria.`,
    campos: [din('ben', 'Aposentadoria bruta', 7000), simNao('i65', 'Tem 65 anos ou mais?', 'sim'), num('dep', 'Dependentes', 0), simNao('grave', 'Tem doença grave com isenção reconhecida?')],
    calcular(v) { if (!(v.ben > 0)) return erro('Informe o valor da aposentadoria.'); const t = Math.max(0, v.ben - (v.i65 === 'sim' ? D.ir.idoso : 0)), d = inteiro(v.dep) * D.ir.dependente, r = v.grave === 'sim' ? 0 : irrf(t, d).imposto, sem = irrf(v.ben, d).imposto; return saida('Imposto por mês', r, [['Parte tributável', v.grave === 'sim' ? 0 : t], ['Você recebe', v.ben - r], sem - r > 0.005 && ['Economia com as isenções', sem - r]], r ? `O desconto é de <strong>${$f(r)}</strong> e você recebe ${$f(v.ben - r)}.` : '<strong>Você não paga</strong> Imposto de Renda na fonte sobre esse benefício.'); },
    claves: [/imposto .*aposentad|aposentad.*imposto|65 anos/], desdeTexto: h => ({ ben: h.montos[0] })
  });

  P({
    id: 'consignado-inss', prioridad: 10, titulo: 'Consignado do INSS: margem e valor', corto: 'Quanto dá para comprometer e quanto você recebe.',
    desc: 'Calcule a margem de 2027 do consignado para aposentados, pensionistas e BPC e o valor que ela libera de empréstimo.',
    fuentes: [G.cons, G.consTeto], ayuda: 'A margem total é de 40 % em 2026 e cai 2 pontos por ano: 38 % em 2027, até 30 % em 2031. No BPC é de 35 %, com 30 % para empréstimo. O teto de juros do empréstimo é de 1,85 % ao mês e o prazo vai até 108 meses.',
    campos: [din('ben', 'Benefício, já com o IR descontado', 2500), op('tipo', 'Tipo de benefício', '38', [['38', 'Aposentadoria ou pensão (38 %)'], ['30', 'BPC/Loas (30 %)']]), din('usa', 'Parcelas que já paga', 0), pct('i', 'Juros ao mês', 1.85), num('k', 'Prazo', 96, 'meses')],
    calcular(v) { const k = inteiro(v.k); if (!(v.ben > 0) || !k) return erro('Informe o benefício e o prazo.'); if (k > 108) return erro('O prazo máximo é de 108 meses.'); const m = Math.max(0, v.ben * +v.tipo / 100 - (v.usa || 0)), i = (v.i || 0) / 100, pv = i ? m * (1 - Math.pow(1 + i, -k)) / i : m * k; return saida('Parcela máxima', m, [['Empréstimo liberado, aproximado', pv], ['Total que você devolve', m * k], ['Juros', m * k - pv]], [m ? `Com ${$f(m)} por mês em ${k} parcelas você recebe cerca de <strong>${$f(pv)}</strong> e devolve ${$f(m * k)}. O IOF reduz um pouco o valor liberado.` : 'Sua margem já está toda comprometida.', v.i > 1.85 ? 'Atenção: essa taxa passa do teto de 1,85 % ao mês.' : 'Desconfie de ligações: o INSS não oferece empréstimo e você pode bloquear novos contratos no Meu INSS.']); },
    claves: [/consignado|margem/], desdeTexto: h => ({ ben: h.montos[0], k: h.meses || undefined })
  });

  /* ==================== BENEFÍCIOS SOCIAIS ==================== */
  B({
    id: 'bpc-loas', prioridad: 10, titulo: 'BPC/Loas: tenho direito?', corto: 'A renda por pessoa e o limite de 1/4 do salário mínimo.',
    desc: 'Calcule a renda por pessoa da família e veja se ela está no limite do Benefício de Prestação Continuada.',
    fuentes: [G.loas, F.sm], ayuda: `Para idosos de 65 anos ou mais e pessoas com deficiência com renda familiar por pessoa de até 1/4 do salário mínimo (${$f(D.sm / 4)}). Não conta outro BPC nem aposentadoria de até um salário mínimo de idoso ou pessoa com deficiência da família. Gastos com saúde podem ser considerados, e a Justiça aceita até meio salário mínimo em alguns casos.`,
    campos: [din('renda', 'Renda da família que conta', 1500), num('p', 'Pessoas na família', 4), op('quem', 'Quem pede', 'id', [['id', 'Idoso de 65 anos ou mais'], ['def', 'Pessoa com deficiência']])],
    calcular(v) { const p = inteiro(v.p); if (!p) return erro('Informe quantas pessoas moram na casa.'); const r = (v.renda || 0) / p, ok = r <= D.sm / 4; return saida('Renda por pessoa', r, [['Limite', D.sm / 4], ['Valor do benefício', D.sm]], [ok ? `A renda está <strong>dentro do limite</strong>. O benefício paga ${$f(D.sm)} por mês, sem 13º.` : r <= D.sm / 2 ? 'A renda <strong>passa de 1/4 do mínimo</strong>, mas é menor que a metade: com gastos altos de saúde ou outras provas ainda pode haver chance.' : 'A renda está <strong>acima do limite</strong>.', 'É preciso estar com o CadÚnico atualizado. Pessoas com deficiência passam por avaliação médica e social.']); },
    claves: [/\bbpc\b|\bloas\b/], desdeTexto: h => ({ renda: h.montos[0], quem: /defici/.test(h.texto) ? 'def' : undefined })
  });

  B({
    id: 'bolsa-familia', prioridad: 10, titulo: 'Calculadora do Bolsa Família', corto: 'Quanto sua família recebe com os valores reajustados.',
    desc: 'Some os benefícios por pessoa, criança, adolescente e gestante e veja quanto a sua família recebe do Bolsa Família.',
    fuentes: [G.bolsa], ayuda: 'Renda por pessoa de até R$ 218. São R$ 164 por pessoa, com piso de R$ 691 por família, mais R$ 173 por criança de até 6 anos e R$ 58 por gestante, bebê de até 6 meses (nutriz) e criança ou jovem de 7 a 17 anos. Valores desde outubro de 2026.',
    campos: [num('p', 'Pessoas na família', 4), din('renda', 'Renda total da família', 600), num('c6', 'Crianças de 0 a 6 anos', 1), num('c17', 'Crianças e jovens de 7 a 17', 1), num('g', 'Gestantes e nutrizes', 0)],
    calcular(v) { const p = inteiro(v.p); if (!p) return erro('Informe quantas pessoas são.'); const r = (v.renda || 0) / p, a = p * 164, comp = Math.max(0, 691 - a), x6 = inteiro(v.c6) * 173, x = (inteiro(v.c17) + inteiro(v.g)) * 58, t = a + comp + x6 + x, meio = r > 218 && r <= D.sm / 2; if (r > D.sm / 2) return erro(`A renda por pessoa é de ${$f(r)}, acima do limite do programa.`); return saida(meio ? 'Na regra de proteção' : 'Bolsa Família por mês', meio ? t / 2 : t, [['Renda por pessoa', r], ['Benefício por pessoa', a], comp && ['Complemento até o piso', comp], x6 && ['Primeira infância', x6], x && ['Jovens, gestantes e nutrizes', x]], meio ? `A renda passa de R$ 218 por pessoa. Uma família nova não entra, mas quem <strong>já recebia</strong> pode ficar com a metade, ${$f(t / 2)}, por até 18 meses.` : `A família receberia <strong>${$f(t)}</strong> por mês, com o CadÚnico em dia e a frequência escolar e as vacinas em ordem.`); },
    claves: [/bolsa ?-? ?familia/], desdeTexto: h => ({ c17: h.hijos || undefined, renda: h.montos[0] })
  });

  B({
    id: 'abono-pis', prioridad: 10, titulo: 'Abono salarial PIS/Pasep 2027', corto: 'Quanto você recebe e em que mês.',
    desc: 'Calcule o abono do PIS/Pasep pago em 2027, referente a 2025, e veja a data prevista pelo mês de nascimento.',
    fuentes: [G.abono, F.sm], ayuda: 'Vale para quem trabalhou com carteira pelo menos 30 dias em 2025, com remuneração média de até cerca de R$ 2.873,87 (estimativa, a confirmar), e está inscrito há 5 anos ou mais. Paga 1/12 do salário mínimo por mês trabalhado; 15 dias contam como mês. As datas são as previstas.',
    campos: [num('m', 'Meses trabalhados em 2025', 12, 'meses'), din('media', 'Remuneração média mensal em 2025', 2200), op('nasc', 'Mês de nascimento', '1', ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'].map((x, i) => [String(i + 1), x]))],
    calcular(v) { const m = Math.min(12, inteiro(v.m)); if (!m) return erro('É preciso ter trabalhado pelo menos 30 dias em 2025.'); if (v.media > 2873.87) return erro('Com essa média você passa do limite estimado de R$ 2.873,87 e não teria direito.'); const d = ['15 de fevereiro', '15 de março', '15 de abril', '15 de abril', '17 de maio', '17 de maio', '15 de junho', '15 de junho', '15 de julho', '15 de julho', '16 de agosto', '16 de agosto'][+v.nasc - 1], x = Math.ceil(D.sm / 12 * m); return saida('Abono a receber', x, [['Por mês trabalhado', D.sm / 12], ['Pagamento previsto', d, 'texto']], `Você receberia <strong>${$f(x)}</strong> a partir de ${d} de 2027. Confira no aplicativo Carteira de Trabalho Digital.`); },
    claves: [/abono|\bpis\b|pasep/], desdeTexto: h => ({ m: h.meses || undefined, media: h.montos[0] })
  });

  B({
    id: 'pe-de-meia', prioridad: 10, titulo: 'Calculadora do Pé-de-Meia', corto: 'Quanto o estudante junta até terminar o ensino médio.',
    desc: 'Veja quanto o estudante recebe por mês, por ano e no total do ensino médio com o programa Pé-de-Meia.',
    fuentes: [G.pdm], ayuda: 'R$ 200 pela matrícula, 9 parcelas de R$ 200 com pelo menos 80 % de frequência, R$ 1.000 por ano aprovado (liberados só na formatura) e R$ 200 por fazer o Enem no último ano. Vale para o ensino médio regular público, com CadÚnico. O governo estuda ampliar em 2027.',
    campos: [num('a', 'Anos de ensino médio que faltam', 3, 'anos'), num('f', 'Parcelas de frequência por ano', 9), simNao('enem', 'Vai fazer o Enem?', 'sim')],
    calcular(v) { const a = Math.min(4, inteiro(v.a)); if (!a) return erro('Informe quantos anos faltam.'); const f = Math.min(9, inteiro(v.f)) * 200, liv = a * (200 + f), pou = a * 1000, e = v.enem === 'sim' ? 200 : 0; return saida('Total até a formatura', liv + pou + e, [['Pode sacar ao longo do curso', liv], ['Poupança liberada na formatura', pou], e && ['Enem', e], ['Média por ano', (liv + pou + e) / a]], `O estudante pode juntar <strong>${$f(liv + pou + e)}</strong>. Quem é reprovado perde os R$ 1.000 daquele ano.`); },
    claves: [/pe ?-? ?de ?-? ?meia/], desdeTexto: h => ({ a: h.anios || undefined })
  });

  B({
    id: 'tarifa-social-energia', prioridad: 10, titulo: 'Tarifa social de energia: quanto economizo', corto: 'Gratuidade até 80 kWh para famílias do CadÚnico.',
    desc: 'Veja se a sua família tem direito à tarifa social ou ao desconto social e quanto cai a conta de luz.',
    fuentes: [G.luz, F.sm], ayuda: `Famílias do CadÚnico com renda por pessoa de até meio salário mínimo (${$f(D.sm / 2)}) e quem recebe BPC não pagam a energia dos primeiros 80 kWh. Entre meio e um salário mínimo, há isenção de um encargo (CDE) até 120 kWh, que estimamos em 12 % da tarifa. Impostos e iluminação pública podem continuar na conta. Indígenas e quilombolas têm regra própria.`,
    campos: [din('renda', 'Renda por pessoa', 600), num('kwh', 'Consumo do mês', 150, 'kWh'), num('tar', 'Tarifa da sua conta por kWh', 0.95, 'R$'), simNao('bpc', 'Alguém recebe BPC?')],
    calcular(v) { if (!(v.kwh > 0) || !(v.tar > 0)) return erro('Informe o consumo e a tarifa.'); const c = v.kwh * v.tar, a = v.bpc === 'sim' || v.renda <= D.sm / 2, b = !a && v.renda <= D.sm, e = a ? Math.min(80, v.kwh) * v.tar : b && v.kwh <= 120 ? c * 0.12 : 0; return saida('Economia estimada', e, [['Conta sem desconto', c], ['Conta com desconto', c - e]], a ? `Você tem direito à <strong>tarifa social</strong>: os primeiros 80 kWh saem de graça e você paga ${$f(c - e)}.` : e ? 'Você se encaixa no <strong>desconto social</strong>.' : b ? 'O desconto social vale para consumo de até 120 kWh por mês.' : 'Com essa renda por pessoa não há desconto.'); },
    claves: [/tarifa social|desconto .*luz/], desdeTexto: h => ({ renda: h.montos[0] })
  });
})();
