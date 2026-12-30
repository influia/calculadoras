/* Portugal: datos de los 18 distritos, Açores y Madeira, y las cuentas que cambian según el municipio.
   Todo es del municipio capital, no del distrito entero: IMI que se paga en 2027 (o el último conocido), parte del IRS que devuelve en 2027
   (rendimientos de 2026), renta mediana por m² (INE, 12 meses hasta junio de 2026) y feriado municipal. null = sin confirmar. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pt.util;
  const { $f, n, pos, saida, erro, R, din, num, pct, op } = U;
  const REGIONES = {
    norte: { nombre: 'Norte', color: '#4fc1c6' }, centro: { nombre: 'Centro', color: '#8c9bff' }, lisboa: { nombre: 'Lisboa, Santarém e Setúbal', color: '#f7e463' }, alentejo: { nombre: 'Alentejo', color: '#ff9f6b' }, algarve: { nombre: 'Algarve', color: '#ff8fb8' }, ilhas: { nombre: 'Ilhas', color: '#a5d6a0' }
  };
  const PAIS = 9.76; // renta mediana del país
  /* id, nombre, capital, región, IMI %, año del IMI, IRS devuelto %, renta €/m², feriado municipal en 2027 */
  const lista = [
    ['viana-do-castelo', 'Viana do Castelo', 'Viana do Castelo', 'norte', 0.35, 2026, null, 7.80, '20 de agosto'],
    ['braga', 'Braga', 'Braga', 'norte', 0.32, 2026, 2, 8.68, '24 de junho'],
    ['porto', 'Porto', 'Porto', 'norte', 0.324, 2026, 2.5, 14.48, '24 de junho'],
    ['vila-real', 'Vila Real', 'Vila Real', 'norte', 0.385, 2026, 0.5, 6.29, '13 de junho'],
    ['braganca', 'Bragança', 'Bragança', 'norte', 0.30, 2026, 1, 5.00, '22 de agosto'],
    ['aveiro', 'Aveiro', 'Aveiro', 'centro', 0.35, 2026, 0.25, 9.75, '12 de maio'],
    ['viseu', 'Viseu', 'Viseu', 'centro', 0.30, 2026, 1.5, 6.83, '21 de setembro'],
    ['guarda', 'Guarda', 'Guarda', 'centro', 0.375, 2026, 1.25, 5.26, '27 de novembro'],
    ['coimbra', 'Coimbra', 'Coimbra', 'centro', 0.30, 2027, 0, 9.44, '4 de julho'],
    ['castelo-branco', 'Castelo Branco', 'Castelo Branco', 'centro', 0.30, 2027, 4.25, 5.32, '13 de abril (móvel)'],
    ['leiria', 'Leiria', 'Leiria', 'centro', 0.30, 2026, 0, 7.97, '22 de maio'],
    ['santarem', 'Santarém', 'Santarém', 'lisboa', 0.367, 2026, 0.5, 7.71, '19 de março'],
    ['lisboa', 'Lisboa', 'Lisboa', 'lisboa', 0.30, 2026, 5, 17.43, '13 de junho'],
    ['setubal', 'Setúbal', 'Setúbal', 'lisboa', 0.37, 2026, 1.7, 11.20, '15 de setembro'],
    ['portalegre', 'Portalegre', 'Portalegre', 'alentejo', 0.30, 2027, 1.75, 4.96, '23 de maio'],
    ['evora', 'Évora', 'Évora', 'alentejo', 0.37, 2026, 1, 8.72, '29 de junho'],
    ['beja', 'Beja', 'Beja', 'alentejo', 0.30, 2026, 0, 6.80, '6 de maio (móvel)'],
    ['faro', 'Faro', 'Faro', 'algarve', 0.30, 2027, 0.5, 10.29, '7 de setembro'],
    ['acores', 'Açores', 'Ponta Delgada', 'ilhas', 0.30, 2026, 1.5, 8.00, '3 de maio (móvel)'],
    ['madeira', 'Madeira', 'Funchal', 'ilhas', 0.30, 2026, 5, 14.03, '21 de agosto']
  ].map(([id, nombre, capital, region, imi, ano, irs, renda, feriado]) => ({ id, nombre, capital, region, imi, ano, irs, renda, feriado, calcs: ['pt/renda-por-distrito', 'pt/imi-por-distrito', ...(irs == null ? [] : ['pt/irs-devolvido-municipio']), 'pt/custos-compra-casa'] }));
  const por = Object.fromEntries(lista.map(p => [p.id, p]));
  const FUENTES = {
    imi: { t: 'Taxas do IMI por concelho', url: 'https://academiafinancas.com/imi-2027-taxa-concelho/' },
    irs: { t: 'Municípios que devolvem IRS em 2027', url: 'https://academiafinancas.com/camaras-devolvem-irs-2027/' },
    renda: { t: 'INE: rendas medianas dos novos contratos, por concelho', url: 'https://academiafinancas.com/preco-rendas-por-concelho/' }
  };
  C.zonas = C.zonas || {}; C.zonas.pt = { REGIONES, lista, por, FUENTES, PAIS };
  const lim = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const buscar = (h, L) => { const p = L.slice().sort((a, b) => b.nombre.length - a.nombre.length).find(q => h.texto.includes(lim(q.nombre)) || h.texto.includes(lim(q.capital))); return p && p.id; };
  const url = q => 'pt/distritos.html#' + q.id, H = d => R(Object.assign({ cat: 'hogar' }, d));
  const SEL = (v, L) => op('dist', 'Cidade', v, L.map(p => [p.id, p.capital + (p.nombre === p.capital ? '' : ` (${p.nombre})`)]));
  const nomes = lista.map(p => lim(p.capital)).concat('acores', 'madeira').join('|');

  H({
    id: 'renda-por-distrito', prioridad: 4, titulo: 'Preço das rendas por cidade', corto: 'A renda mediana na capital de cada distrito.',
    desc: 'Veja quanto custa arrendar uma casa em cada capital de distrito, no Funchal e em Ponta Delgada, conforme os metros quadrados.',
    fuentes: [FUENTES.renda], ayuda: `Renda mediana por m² dos novos contratos de habitação nos 12 meses até junho de 2026 (INE). Metade dos contratos fica acima e metade abaixo. No país: ${n(PAIS)} € por m². Os anúncios costumam pedir mais.`,
    campos: [SEL('porto', lista), num('m', 'Área da casa', 80, 'm²'), din('r', 'Renda que lhe pedem (opcional)', '')],
    calcular(v) { const p = por[v.dist]; if (!(v.m > 0)) return erro('Indique a área.'); const x = p.renda * v.m; return saida('Renda mediana', x, [['Preço por m²', p.renda], ['No país, com a mesma área', PAIS * v.m], ['Diferença para o país', (p.renda / PAIS - 1) * 100, 'pct'], v.r > 0 && [v.r > x ? 'Pedem-lhe a mais' : 'Pedem-lhe a menos', Math.abs(v.r - x)]], `Em ${p.capital}, metade dos novos contratos paga menos de ${n(p.renda)} € por m².`, { ranking: { titulo: `Renda de ${n(v.m)} m² em cada cidade`, filas: lista.map(q => ({ id: q.id, l: q.capital, v: q.renda * v.m, url: url(q) })), actual: p.id } }); },
    claves: [new RegExp(`renda.*(${nomes})`), /preco.*rendas?/], desdeTexto: h => ({ dist: buscar(h, lista) })
  });
  H({
    id: 'imi-por-distrito', cat: 'impuestos', prioridad: 6, titulo: 'IMI nas capitais de distrito', corto: 'A taxa de cada câmara e quanto pagaria.',
    desc: 'Compare o IMI de uma casa com o mesmo valor patrimonial nas 18 capitais de distrito, no Funchal e em Ponta Delgada.',
    fuentes: [FUENTES.imi], ayuda: 'Taxa do município capital para prédios urbanos. Onde já se sabe, é a que se paga em 2027; nas outras cidades é a paga em 2026. Cada um dos 308 municípios tem a sua.',
    campos: [SEL('lisboa', lista), din('v', 'Valor patrimonial', 100000)],
    calcular(v) { const p = por[v.dist]; if (!(v.v > 0)) return erro('Indique o valor patrimonial.'); const f = q => v.v * q.imi / 100; return saida('IMI por ano', f(p), [['Taxa', `${p.imi.toLocaleString('pt-PT')} %`, 'texto'], ['Paga em', p.ano, 'texto'], ['Com a taxa mínima (0,3 %)', v.v * 0.003]], [p.ano === 2026 && 'É a taxa que se pagou em 2026: a de 2027 ainda não a confirmámos.', 'A taxa vale para a cidade indicada, não para todo o distrito.'], { ranking: { titulo: 'O mesmo imóvel em cada cidade', filas: lista.map(q => ({ id: q.id, l: q.capital, v: f(q), url: url(q) })), actual: p.id } }); },
    claves: [new RegExp(`imi.*(${nomes})`)], desdeTexto: h => ({ dist: buscar(h, lista), v: h.montos[0] })
  });
  const I = lista.filter(p => p.irs != null);
  H({
    id: 'irs-devolvido-municipio', cat: 'impuestos', prioridad: 8, titulo: 'IRS que a sua câmara devolve', corto: 'Até 5 % do imposto, conforme onde vive.',
    desc: 'Veja quanto do seu IRS de 2026 lhe devolve o município em 2027 nas capitais de distrito, no Funchal e em Ponta Delgada.',
    fuentes: [FUENTES.irs], ayuda: 'Os municípios recebem até 5 % do IRS dos residentes e podem devolver uma parte. A conta aplica essa percentagem à coleta depois das deduções. Viana do Castelo não comunicou a decisão e por isso não aparece.',
    campos: [SEL('lisboa', I), din('c', 'Coleta líquida de IRS do ano', 2400)],
    calcular(v) { const p = por[v.dist], f = q => pos(v.c) * q.irs / 100; if (!(v.c > 0)) return erro('Indique a coleta.'); return saida('Devolução', f(p), [['Percentagem', p.irs, 'pct'], ['Máximo possível (5 %)', v.c * 0.05]], [p.irs ? 'Já vem descontada na liquidação do IRS: não tem de a pedir.' : `${p.capital} fica com os 5 %.`, 'Conta a morada fiscal a 31 de dezembro de 2026.'], { ranking: { titulo: 'Devolução em cada cidade', filas: I.map(q => ({ id: q.id, l: q.capital, v: f(q), url: url(q) })), actual: p.id } }); },
    claves: [/camara.*irs|irs.*(camara|municipio)|devolucao.*irs/], desdeTexto: h => ({ dist: buscar(h, I), c: h.montos[0] })
  });
})();
