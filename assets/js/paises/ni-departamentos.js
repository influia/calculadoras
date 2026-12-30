/* Nicaragua: datos de los 15 departamentos y las 2 regiones autónomas, y la calculadora que cambia según dónde vivas.
   pob: estimación del INIDE al 30 de junio de 2023. mun: municipios. dist: kilómetros aproximados por carretera desde Managua a la cabecera. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.ni.util;
  const { $f, n, D, F, entero, pos, error, salida, R, din, num, op, siNo } = U;
  const REGIONES = { pacifico: { nombre: 'Pacífico', color: '#ff9f6b' }, central: { nombre: 'Centro y Norte', color: '#a5d6a0' }, caribe: { nombre: 'Caribe y Río San Juan', color: '#4fc1c6' } };
  const lista = [
    ['boaco', 'Boaco', 'Boaco', 'central', 4177, 188809, 6, 88], ['carazo', 'Carazo', 'Jinotepe', 'pacifico', 1081, 200894, 8, 46], ['chinandega', 'Chinandega', 'Chinandega', 'pacifico', 4822, 445784, 13, 132],
    ['chontales', 'Chontales', 'Juigalpa', 'central', 6481, 193827, 10, 139], ['caribe-norte', 'Costa Caribe Norte', 'Bilwi', 'caribe', 33106, 563088, 8, 515], ['caribe-sur', 'Costa Caribe Sur', 'Bluefields', 'caribe', 27260, 434270, 12, 380],
    ['esteli', 'Estelí', 'Estelí', 'central', 2230, 233077, 6, 148], ['granada', 'Granada', 'Granada', 'pacifico', 1040, 219244, 4, 45], ['jinotega', 'Jinotega', 'Jinotega', 'central', 9222, 499289, 8, 163],
    ['leon', 'León', 'León', 'pacifico', 5138, 426850, 10, 90], ['madriz', 'Madriz', 'Somoto', 'central', 1708, 181328, 9, 216], ['managua', 'Managua', 'Managua', 'pacifico', 3465, 1585801, 9, 0],
    ['masaya', 'Masaya', 'Masaya', 'pacifico', 611, 409265, 9, 28], ['matagalpa', 'Matagalpa', 'Matagalpa', 'central', 6804, 613262, 13, 130], ['nueva-segovia', 'Nueva Segovia', 'Ocotal', 'central', 3491, 282800, 12, 226],
    ['rio-san-juan', 'Río San Juan', 'San Carlos', 'caribe', 7541, 140786, 6, 300], ['rivas', 'Rivas', 'Rivas', 'pacifico', 2162, 185514, 10, 111]
  ].map(([id, nombre, capital, region, km, pob, mun, dist]) => ({ id, nombre, capital, region, km, pob, mun, dist, densidad: pob / km, calcs: ['ni/costo-viaje', 'ni/salario-minimo', 'ni/canasta-basica', 'ni/ibi', 'ni/gasolina'] }));
  const por = Object.fromEntries(lista.map(p => [p.id, p]));
  const TOTAL = lista.reduce((s, p) => s + p.pob, 0);
  const FUENTES = { pob: { t: 'INIDE: población estimada por departamento, 2023', url: 'https://www.inide.gob.ni/' } };
  C.zonas = C.zonas || {};
  C.zonas.ni = { REGIONES, lista, por, FUENTES, TOTAL };

  const llano = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const buscar = h => (lista.filter(p => p.dist).sort((a, b) => b.nombre.length - a.nombre.length).find(p => h.texto.includes(llano(p.nombre)) || h.texto.includes(llano(p.capital))) || {}).id;
  R({
    cat: 'hogar', id: 'costo-viaje', prioridad: 11, titulo: 'Viaje desde Managua: cuánto gastás', tituloCorto: 'Costo de un viaje', corto: 'Gasolina a cada cabecera y por persona.',
    desc: 'Elegí a qué departamento vas desde Managua y mirá cuánto gastás en gasolina, ida y vuelta, y cuánto pone cada uno.',
    fuentes: [F.ine], ayuda: `Usa distancias aproximadas por carretera desde Managua hasta la cabecera y gasolina regular a ${$f(D.regular)} por litro. En la Costa Caribe el camino puede ser más largo según la época del año. No sumamos comida ni parqueo.`,
    campos: [op('dep', 'Vas a', 'leon', lista.filter(p => p.dist).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map(p => [p.id, `${p.nombre} (${p.capital})`])), siNo('v', '¿Ida y vuelta?', 'si'), num('r', 'Rendimiento', 11, 'km por litro'), din('o', 'Otros gastos del viaje', 0), num('q', 'Personas', 3)],
    calcular(v) { const p = por[v.dep] || por.leon; if (!p.dist) return error('Elegí otro departamento: ese es el punto de salida.'); if (!(v.r > 0)) return error('Escribí el rendimiento.'); const km = p.dist * (v.v === 'si' ? 2 : 1), g = km / v.r * D.regular, t = g + pos(v.o); return salida('Costo del viaje', t, [['Kilómetros', km, 'num', 'km'], ['Litros', km / v.r, 'num'], ['Gasolina', g], ['Por persona', t / (entero(v.q) || 1)]], `Ir a ${p.capital} te cuesta cerca de <strong>${$f(t)}</strong>.`); },
    claves: [/viaje|ir a /], desdeTexto: h => ({ dep: buscar(h) })
  });
})();
