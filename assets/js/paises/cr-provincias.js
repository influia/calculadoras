/* Costa Rica: datos de las 7 provincias. pob y pob11: censos 2022 (estimación oficial) y 2011. km: por ruta desde San José, aproximados.
   reg: región de la Encuesta de Hogares solo cuando coincide con la provincia; las demás provincias se reparten entre varias regiones. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.cr.util;
  const { $f, n, D, F, entero, pos, error, salida, R, din, num, op, siNo } = U;
  const REGIONES = { valle: { nombre: 'Valle Central y alrededores', color: '#4fc1c6' }, pacifico: { nombre: 'Pacífico', color: '#ff9f6b' }, caribe: { nombre: 'Caribe', color: '#a5d6a0' } };
  const lista = [
    ['san-jose', 'San José', 'San José', 'valle', 1601167, 1529084, 4966, 20, 0], ['alajuela', 'Alajuela', 'Alajuela', 'valle', 1035464, 903132, 9757, 16, 20], ['cartago', 'Cartago', 'Cartago', 'valle', 545092, 502258, 3124, 8, 22], ['heredia', 'Heredia', 'Heredia', 'valle', 479117, 461152, 2657, 10, 12],
    ['guanacaste', 'Guanacaste', 'Liberia', 'pacifico', 412808, 342702, 10141, 11, 215, 'Chorotega'], ['puntarenas', 'Puntarenas', 'Puntarenas', 'pacifico', 500166, 442415, 11266, 13, 100], ['limon', 'Limón', 'Limón', 'caribe', 470383, 411404, 9189, 6, 160, 'Huetar Caribe']
  ].map(([id, nombre, capital, region, pob, pob11, area, cantones, km, reg]) => ({ id, nombre, capital, region, pob, area, cantones, km, reg, dens: pob / area, crec: (pob / pob11 - 1) * 100, calcs: [...(km ? ['cr/viaje-a-provincia'] : ['cr/restriccion-vehicular']), 'cr/ingreso-por-region', 'cr/bono-de-vivienda', 'cr/recibo-de-luz'] }));
  const por = Object.fromEntries(lista.map(p => [p.id, p]));
  const F_POB = { t: 'INEC: Estimación de población y vivienda 2022', url: 'https://inec.cr/' }, F_ING = { t: 'INEC: Encuesta de Hogares 2026', url: 'https://stinecdtiprod01.blob.core.windows.net/inec/admin.inec.cr/2026-10/reenaho2026.pdf' };
  C.zonas = C.zonas || {}; C.zonas.cr = { REGIONES, lista, por };
  const V = lista.filter(p => p.km), sin = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const PEAJE = { puntarenas: 2310, limon: 250, cartago: 70 };
  R({
    id: 'viaje-a-provincia', cat: 'hogar', prioridad: 24, titulo: 'Viajar de San José a cada provincia', tituloCorto: 'Viaje desde San José', corto: 'Kilómetros, gasolina y peajes.',
    desc: 'Elegí una provincia y mirá los kilómetros, el gasto en gasolina y los peajes desde San José.',
    fuentes: [F.combustible, F.peajes, F.ruta27], ayuda: `Distancia aproximada por carretera hasta la cabecera de la provincia (en Guanacaste, Liberia). Gasolina súper a ${$f(D.super)}. Peajes de carro liviano por el camino habitual: Ruta 27 a Puntarenas, Zurquí a Limón y Tres Ríos a Cartago. Si vas por otra ruta cambian.`,
    campos: [op('dep', 'Provincia', 'guanacaste', V.map(p => [p.id, p.nombre])), siNo('v', '¿Ida y vuelta?', 'si'), num('r', 'Rendimiento', 12, 'km por litro'), num('q', 'Personas', 2)],
    calcular(v) { const p = por[v.dep]; if (!(p && v.r > 0)) return error('Completá el rendimiento.'); const x = v.v === 'si' ? 2 : 1, g = p.km * x / v.r * D.super, t = g + (PEAJE[p.id] || 0) * x; return salida('Costo del viaje', t, [['Distancia por sentido', p.km, 'num', 'km'], ['Gasolina', g], ['Peajes', t - g], ['Por persona', t / (entero(v.q) || 1)]], `Ir a <strong>${p.capital}</strong> cuesta cerca de ${$f(t)}.`); },
    claves: [/viaj.*(guanacaste|liberia|limon|puntarenas|cartago|heredia|alajuela)/], desdeTexto: h => { const p = V.find(q => h.texto.includes(sin(q.nombre)) || h.texto.includes(sin(q.capital))); return { dep: p && p.id }; }
  });
  const REG = [['pais', 'Todo el país', 1163728, 467197, 15.4], ['central', 'Central', 1366083, 544064, 11.4], ['chorotega', 'Chorotega (Guanacaste)', 1045812, 416069, 17.2], ['pacifico', 'Pacífico Central', 860759, 361941, 21], ['brunca', 'Brunca (zona sur)', 805633, 330697, 27.3], ['caribe', 'Huetar Caribe (Limón)', 770288, 322974, 22.2], ['norte', 'Huetar Norte', 777782, 313745, 21.3]];
  C.zonas.cr.REG = Object.fromEntries(REG.map(x => [x[1].split(' (')[0], x]));
  R({
    id: 'ingreso-por-region', cat: 'trabajo', prioridad: 28, titulo: 'Tu ingreso contra el de tu región', tituloCorto: 'Ingreso por región', corto: 'Compará tu hogar con el promedio.',
    desc: 'Compará el ingreso de tu hogar con el promedio de tu región de planificación y con la línea de pobreza.',
    fuentes: [F_ING], ayuda: 'Son promedios netos por hogar y por persona de la Encuesta Nacional de Hogares de julio de 2026. Las seis regiones de planificación no coinciden con las provincias. Un promedio sube por los ingresos muy altos: la mayoría de los hogares está por debajo.',
    campos: [op('reg', 'Región', 'central', REG.slice(1).map(x => [x[0], x[1]])), din('g', 'Ingreso neto de tu hogar por mes', 900000), num('p', 'Personas en tu casa', 3, 'personas'), op('z', 'Zona', 'u', [['u', 'Urbana'], ['r', 'Rural']])],
    calcular(v) { const x = REG.find(q => q[0] === v.reg), k = entero(v.p); if (!(x && v.g > 0 && k)) return error('Completá ingreso y personas.'); const pp = v.g / k, l = v.z === 'u' ? 124964 : 97181; return salida('Ingreso por persona', pp, [['Promedio de la región', x[3]], ['Promedio del país', REG[0][3]], ['Línea de pobreza', l], ['Hogares pobres en la región', x[4], 'pct']], pp >= x[3] ? `Tu hogar está <strong>${n((pp / x[3] - 1) * 100, 0)}%</strong> por encima del promedio de la región.` : `Tu hogar está <strong>${n((1 - pp / x[3]) * 100, 0)}%</strong> por debajo del promedio de la región.`); },
    claves: [/(ingreso|salario).*(region|promedio)|linea de pobreza/], desdeTexto: h => ({ g: h.montos[0] })
  });
})();
