/* Perú: datos de los departamentos y las cuentas que cambian según dónde vivas.
   Lima va en dos zonas (Lima Metropolitana y las demás provincias) porque el INEI las publica por separado, y el Callao aparte.
   pob: censo 2025. pobreza: % de personas en 2025. ing: ingreso real por persona al mes en 2025, en soles (INEI, vía Conecta Comunidad). */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pe.util;
  const { $f, n, D, F, entero, pos, error, salida, R, din, num, op, COR, primero } = U;
  const REGIONES = { costa: { nombre: 'Costa', color: '#f7e463' }, sierra: { nombre: 'Sierra', color: '#ff9f6b' }, selva: { nombre: 'Selva', color: '#a5d6a0' } };
  const PAIS = { ing: 1252, pobreza: 25.7 };
  /* id, nombre, capital, región, pobreza, ingreso, población, beneficio de la Ley 27037: 'todo' o 'parte' */
  const lista = [
    ['amazonas', 'Amazonas', 'Chachapoyas', 'selva', 20.4, 1122, 453100, 'todo'], ['ancash', 'Áncash', 'Huaraz', 'sierra', 22.9, 1203, 1164927],
    ['apurimac', 'Apurímac', 'Abancay', 'sierra', 20.9, 1076, 445365], ['arequipa', 'Arequipa', 'Arequipa', 'sierra', 12.8, 1697, 1736155],
    ['ayacucho', 'Ayacucho', 'Ayacucho', 'sierra', 33.7, 1000, 676976, 'parte'], ['cajamarca', 'Cajamarca', 'Cajamarca', 'sierra', 41.0, 941, 1432452, 'parte'],
    ['callao', 'Callao', 'Callao', 'costa', 32.1, 1207, 1043538], ['cusco', 'Cusco', 'Cusco', 'sierra', 18.8, 1087, 1295360, 'parte'],
    ['huancavelica', 'Huancavelica', 'Huancavelica', 'sierra', 34.3, 822, 362744, 'parte'], ['huanuco', 'Huánuco', 'Huánuco', 'sierra', 35.7, 913, 771443, 'parte'],
    ['ica', 'Ica', 'Ica', 'costa', 4.5, 1477, 1016682], ['junin', 'Junín', 'Huancayo', 'sierra', 13.5, 1284, 1362163, 'parte'],
    ['la-libertad', 'La Libertad', 'Trujillo', 'costa', 25.5, 1300, 1992917, 'parte'], ['lambayeque', 'Lambayeque', 'Chiclayo', 'costa', 14.5, 1205, 1361522],
    ['lima', 'Lima Metropolitana', 'Lima', 'costa', 26.8, 1454, null], ['lima-provincias', 'Lima provincias', 'Huacho', 'costa', 21.6, 1243, null],
    ['loreto', 'Loreto', 'Iquitos', 'selva', 40.1, 913, 1011102, 'todo'], ['madre-de-dios', 'Madre de Dios', 'Puerto Maldonado', 'selva', 7.3, 1292, 185176, 'todo'],
    ['moquegua', 'Moquegua', 'Moquegua', 'costa', 7.8, 1839, 179214], ['pasco', 'Pasco', 'Cerro de Pasco', 'sierra', 36.4, 991, 235538, 'parte'],
    ['piura', 'Piura', 'Piura', 'costa', 28.1, 1130, 2089044, 'parte'], ['puno', 'Puno', 'Puno', 'sierra', 37.5, 926, 1169970, 'parte'],
    ['san-martin', 'San Martín', 'Moyobamba', 'selva', 21.3, 1256, 949469, 'todo'], ['tacna', 'Tacna', 'Tacna', 'costa', 17.4, 1312, 363409],
    ['tumbes', 'Tumbes', 'Tumbes', 'costa', 28.3, 1094, 250997], ['ucayali', 'Ucayali', 'Pucallpa', 'selva', 21.8, 961, 586172, 'todo']
  ].map(([id, nombre, capital, region, pobreza, ing, pob, amz]) => ({ id, nombre, capital, region, pobreza, ing, pob, amz, calcs: ['pe/ingreso-por-departamento', ...(amz === 'todo' ? ['pe/igv-amazonia'] : []), 'pe/canasta-familiar', 'pe/sueldo-neto'].slice(0, 4) }));
  const por = Object.fromEntries(lista.map(p => [p.id, p]));
  C.zonas = C.zonas || {};
  C.zonas.pe = { REGIONES, lista, por, PAIS };
  const F_INEI = { t: 'INEI: pobreza e ingresos 2025, por departamento', url: 'https://conectacomunidad.org/observatorio/peru/' }, F_AMZ = { t: 'Ley 27037: promoción de la inversión en la Amazonía', url: 'https://proamazonia.org.pe/wp-content/uploads/2025/09/LEY-N%C2%B027037-Ley-de-Promocion-de-la-Inversion-en-la-Amazonia.pdf' };
  const s = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const buscar = (h, L) => { const p = L.slice().sort((a, b) => b.nombre.length - a.nombre.length).find(q => h.texto.includes(s(q.nombre)) || h.texto.includes(s(q.capital))); return p && p.id; };
  const orden = lista.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  R({
    id: 'ingreso-por-departamento', cat: 'hogar', prioridad: 12, titulo: 'Tu ingreso comparado con tu departamento', tituloCorto: 'Ingreso por departamento', corto: '¿Ganas más o menos que el promedio?',
    desc: 'Compara el ingreso por persona de tu hogar con el promedio de tu departamento y de todo el Perú.',
    fuentes: [F_INEI], ayuda: `Divide el ingreso del hogar entre todas las personas que viven en él, también los niños, y lo compara con el promedio del INEI de 2025. El promedio nacional fue de ${$f(PAIS.ing)} por persona al mes. Un promedio sube con los hogares de ingresos muy altos, así que más de la mitad de la gente está por debajo.`,
    campos: [op('dep', 'Departamento', 'lima', orden.map(p => [p.id, p.nombre])), din('i', 'Ingreso del hogar al mes', 4500), num('p', 'Personas del hogar', 4)],
    calcular(v) { const q = por[v.dep], k = Math.max(1, entero(v.p)); if (!q || !(v.i > 0)) return error('Elige un departamento y escribe tu ingreso.'); const x = v.i / k, d = (x / q.ing - 1) * 100; return salida('Ingreso por persona de tu hogar', x, [[`Promedio de ${q.nombre}`, q.ing], ['Promedio del Perú', PAIS.ing], ['Diferencia con tu departamento', d, 'pct'], ['Pobreza en tu departamento', q.pobreza, 'pct']], `Tu hogar tiene <strong>${n(Math.abs(d), 0)}% ${d >= 0 ? 'más' : 'menos'}</strong> por persona que el promedio de ${q.nombre}.`, { ranking: { titulo: 'Ingreso por persona al mes, por departamento', filas: lista.slice().sort((a, b) => b.ing - a.ing).map(p => ({ id: p.id, l: p.nombre, v: p.ing, url: 'pe/departamentos.html#' + p.id })), actual: v.dep } }); },
    claves: [/ingreso.*(departamento|promedio)|clase media|gano mas que/], desdeTexto: h => ({ dep: buscar(h, lista), i: primero(h) })
  });
  const A = orden.filter(p => p.amz === 'todo');
  R({
    id: 'igv-amazonia', cat: 'impuestos', prioridad: 12, titulo: 'IGV en la Amazonía', corto: 'Compras y ventas sin IGV en la selva.',
    desc: 'Calcula cuánto ahorras por la exoneración del IGV en Loreto, Ucayali, San Martín, Amazonas y Madre de Dios.',
    fuentes: [F_AMZ, F.igv], ayuda: 'La Ley 27037 exonera del IGV lo que se vende y se consume dentro de la Amazonía, y baja el impuesto a la renta a 10% o 5% según la zona y la actividad. La empresa tiene que estar y producir ahí. También entran algunas provincias y distritos de Ayacucho, Cajamarca, Cusco, Huánuco, Junín, Pasco, Puno, Huancavelica, La Libertad y Piura. Lo que se vende hacia el resto del país paga IGV normal.',
    campos: [op('dep', 'Departamento', 'loreto', A.map(p => [p.id, p.nombre])), din('m', 'Precio en Lima, con IGV', 590), din('f', 'Flete extra hasta tu ciudad', 30), op('t', 'La venta', 'd', [['d', 'Se consume en la Amazonía'], ['x', 'Se envía al resto del país']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el precio.'); const b = v.m / 1.18, i = v.m - b, ex = v.t === 'd', p = b + pos(v.f) + (ex ? 0 : (b + pos(v.f)) * 0.18); return salida('Precio en tu ciudad', p, [['Valor sin IGV', b], ['IGV en Lima', i], ['IGV en tu ciudad', p - b - pos(v.f)], [p < v.m ? 'Más barato que en Lima por' : 'Más caro que en Lima por', Math.abs(p - v.m)]], ex ? `Sin IGV costaría <strong>${$f(p)}</strong> en ${por[v.dep].nombre}, si el vendedor traslada el beneficio.` : 'Lo que sale de la Amazonía al resto del país paga el IGV de siempre.'); },
    claves: [/amazonia|selva|iquitos|pucallpa/], desdeTexto: h => ({ dep: buscar(h, A), m: primero(h) })
  });
})();
