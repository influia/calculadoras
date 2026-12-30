/* Ecuador: datos de las 24 provincias y las cuentas que cambian según dónde vivas.
   pob: censo 2022. pobreza: % de personas en pobreza por ingresos. pleno: % de la población activa con empleo adecuado. paro: % de desempleo. Las tres, promedio anual de 2025.
   canasta: [ciudad, canasta básica familiar de noviembre de 2026], solo en las ciudades que mide el INEC. null = sin dato oficial.
   decimo: en qué mes se paga el décimo cuarto. Lo decide la región donde se trabaja. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.ec.util;
  const { $f, n, D, F, pos, error, salida, R, din, op, COR, primero } = U;
  const REGIONES = {
    costa: { nombre: 'Costa', color: '#f7e463' }, sierra: { nombre: 'Sierra', color: '#8c9bff' }, amazonia: { nombre: 'Amazonía', color: '#a5d6a0' }, galapagos: { nombre: 'Galápagos', color: '#4fc1c6' }
  };
  const lista = [
    ['azuay', 'Azuay', 'Cuenca', 'sierra', 801609, 12.9, 44.9, 2.5, ['Cuenca', 899.09]],
    ['bolivar', 'Bolívar', 'Guaranda', 'sierra', 199078, 27.9, 24.9, 1.2],
    ['canar', 'Cañar', 'Azogues', 'sierra', 227578, 15.2, 31.7, 3.6],
    ['carchi', 'Carchi', 'Tulcán', 'sierra', 172828, 39.6, 24.4, 4.9],
    ['chimborazo', 'Chimborazo', 'Riobamba', 'sierra', 471933, 26.3, 21.6, 1.8],
    ['cotopaxi', 'Cotopaxi', 'Latacunga', 'sierra', 470210, 23.7, 25.7, 2.1],
    ['el-oro', 'El Oro', 'Machala', 'costa', 714592, 15.0, 42.6, 3.9, ['Machala', 839.50]],
    ['esmeraldas', 'Esmeraldas', 'Esmeraldas', 'costa', 553900, 44.2, 25.0, 9.1, ['Esmeraldas', 785.82]],
    ['galapagos', 'Galápagos', 'Puerto Baquerizo Moreno', 'galapagos', 28583, null, 59.6, 3.1],
    ['guayas', 'Guayas', 'Guayaquil', 'costa', 4391923, 19.8, 41.3, 2.5, ['Guayaquil', 861.70]],
    ['imbabura', 'Imbabura', 'Ibarra', 'sierra', 469879, 31.8, 29.3, 6.1],
    ['loja', 'Loja', 'Loja', 'sierra', 485421, 30.7, 26.8, 4.0, ['Loja', 865.44]],
    ['los-rios', 'Los Ríos', 'Babahoyo', 'costa', 898652, 22.0, 32.5, 1.7],
    ['manabi', 'Manabí', 'Portoviejo', 'costa', 1592840, 24.3, 29.3, 2.5, ['Manta', 851.41]],
    ['morona-santiago', 'Morona Santiago', 'Macas', 'amazonia', 192508, 74.2, 9.8, 0.1],
    ['napo', 'Napo', 'Tena', 'amazonia', 131675, 58.6, 11.9, 1.2],
    ['orellana', 'Orellana', 'Puerto Francisco de Orellana', 'amazonia', 182166, 44.2, 17.8, 1.1],
    ['pastaza', 'Pastaza', 'Puyo', 'amazonia', 111915, 36.3, 24.1, 2.1],
    ['pichincha', 'Pichincha', 'Quito', 'sierra', 3089473, 11.2, 53.0, 6.6, ['Quito', 859.17]],
    ['santa-elena', 'Santa Elena', 'Santa Elena', 'costa', 385735, 29.8, 31.5, 2.0],
    ['santo-domingo', 'Santo Domingo de los Tsáchilas', 'Santo Domingo', 'costa', 492969, 14.6, 39.4, 1.3, ['Santo Domingo', 804.26]],
    ['sucumbios', 'Sucumbíos', 'Nueva Loja', 'amazonia', 199014, 46.7, 27.6, 6.5],
    ['tungurahua', 'Tungurahua', 'Ambato', 'sierra', 563532, 11.0, 30.5, 1.9, ['Ambato', 811.72]],
    ['zamora-chinchipe', 'Zamora Chinchipe', 'Zamora', 'amazonia', 110973, 27.7, 32.1, 1.6]
  ].map(([id, nombre, capital, region, pob, pobreza, pleno, paro, canasta]) => ({ id, nombre, capital, region, pob, pobreza, pleno, paro, canasta: canasta || null, decimo: region === 'costa' || region === 'galapagos' ? 'marzo' : 'agosto', calcs: ['ec/decimo-cuarto-por-provincia', 'ec/canasta-basica', ...(id === 'pichincha' ? ['ec/pico-y-placa'] : []), 'ec/gastos-compra-casa', 'ec/costo-viaje'] }));
  const por = Object.fromEntries(lista.map(p => [p.id, p]));
  const FUENTES = {
    pob: { t: 'INEC: Censo 2022', url: 'https://www.censoecuador.gob.ec/' },
    empleo: { t: 'INEC: mercado laboral y pobreza, anual 2025', url: 'https://www.ecuadorencifras.gob.ec/documentos/web-inec/EMPLEO/2025/anual/Principales_resultados_de_Mercado_Laboral_y_Pobreza_Anual_2025.pdf' },
    canasta: F.inec, decimo: F.decimos
  };
  C.zonas = C.zonas || {};
  C.zonas.ec = { REGIONES, lista, por, FUENTES };

  const plano = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const buscar = h => { const p = lista.slice().sort((a, b) => b.nombre.length - a.nombre.length).find(q => [q.nombre, q.capital, q.canasta ? q.canasta[0] : q.capital].some(x => h.texto.includes(plano(x)))); return p && p.id; };
  const PV = lista.map(p => [p.id, p.nombre]);

  R({
    id: 'decimo-cuarto-por-provincia', cat: 'trabajo', prioridad: 14, titulo: 'Cuándo se paga el décimo cuarto en tu provincia', tituloCorto: 'Décimo cuarto por provincia', corto: 'Fecha y monto según dónde trabajas.',
    desc: 'Elige tu provincia y mira cuándo te pagan el décimo cuarto, qué período cuenta y cuánto falta.',
    fuentes: [F.decimos, F.sbu], ayuda: 'Las provincias de la Costa y Galápagos cobran hasta el 15 de marzo, por el período de marzo a febrero. Las de la Sierra y la Amazonía, hasta el 15 de agosto, por el período de agosto a julio. Cuenta la provincia donde trabajas, no donde vives. Santo Domingo figura como Costa, igual que en las mediciones del INEC: las normas no la nombran, así que confírmalo con tu empresa.',
    campos: [op('dep', 'Provincia donde trabajas', 'guayas', PV), U.num('k', 'Meses trabajados en el período', 12, 'meses')],
    calcular(v) { const p = por[v.dep], m = p.decimo === 'marzo' ? 2 : 7, k = Math.min(12, pos(v.k)), h = new Date(); h.setHours(0, 0, 0, 0); let f = new Date(h.getFullYear(), m, 15); if (f < h) f = new Date(h.getFullYear() + 1, m, 15); return salida('Te pagan', D.sbu * k / 12, [['Hasta el', U.fecha(f), 'texto'], ['Faltan', U.dias(h, f), 'num', 'días'], ['Región', REGIONES[p.region].nombre, 'texto'], ['Período', m === 2 ? '1 de marzo al último día de febrero' : '1 de agosto al 31 de julio', 'texto']], `En ${p.nombre} el décimo cuarto se paga hasta el <strong>15 de ${p.decimo}</strong>.`); },
    claves: [/(cuando|fecha|provincia).*decimo cuarto|decimo cuarto.*(cuando|fecha|provincia)/], desdeTexto: h => ({ dep: buscar(h), k: h.meses })
  });

  const CC = lista.filter(p => p.canasta).sort((a, b) => b.canasta[1] - a.canasta[1]);
  R({
    id: 'canasta-basica', cat: 'hogar', prioridad: 14, titulo: 'Canasta básica por ciudad en Ecuador', tituloCorto: 'Canasta básica', corto: 'Compara tu ingreso con el costo de vida.',
    desc: 'Mira cuánto cuesta la canasta básica familiar en tu ciudad y qué parte cubre el ingreso de tu hogar.',
    fuentes: [F.inec], ayuda: `Es el costo de 75 productos y servicios para una familia de cuatro personas, en noviembre de 2026. El promedio del país fue de ${$f(D.canasta)}. El INEC la mide en nueve ciudades: si la tuya no está, usa la más cercana o el promedio.`,
    campos: [op('dep', 'Ciudad', 'pichincha', [...CC.map(p => [p.id, p.canasta[0]]), ['pais', 'Promedio del país']]), din('m', 'Ingreso de tu hogar por mes', 1000)],
    calcular(v) { const p = por[v.dep], c = p ? p.canasta[1] : D.canasta, d = pos(v.m) - c; return salida('Canasta básica', c, [['Tu ingreso cubre', pos(v.m) / c * 100, 'pct'], [d >= 0 ? 'Te sobran' : 'Te faltan', Math.abs(d)], ['Contra el promedio del país', (c / D.canasta - 1) * 100, 'pct'], ['En salarios básicos de 2027', c / D.sbu, 'num']], d >= 0 ? `Tu ingreso cubre la canasta y sobran <strong>${$f(d)}</strong>.` : `Para cubrir la canasta faltan <strong>${$f(-d)}</strong> por mes.`, { ranking: { titulo: 'Las ciudades, de la más cara a la más barata', filas: CC.map(q => ({ id: q.id, l: q.canasta[0], v: q.canasta[1], url: 'ec/provincias.html#' + q.id })), actual: v.dep, nota: 'Canasta básica familiar, noviembre de 2026.' } }); },
    claves: [/canasta|costo de vida/], desdeTexto: h => { const b = buscar(h); return { dep: b && por[b].canasta ? b : undefined, m: primero(h) }; }
  });
})();
