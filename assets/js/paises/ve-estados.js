/* Venezuela: datos de los 23 estados, el Distrito Capital y las Dependencias Federales.
   pob: proyección del INE para 2026, que no cuenta bien la emigración. pob11: censo de 2011. km: por carretera desde Caracas hasta la capital, aproximados. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.ve.util;
  const { $f, us, n, D, F, entero, pos, error, salida, R, num, op, siNo, tasa } = U;
  const REGIONES = { capital: { nombre: 'Capital y centro', color: '#4fc1c6' }, occidente: { nombre: 'Occidente', color: '#ff9f6b' }, andes: { nombre: 'Andes', color: '#8c9bff' }, llanos: { nombre: 'Llanos', color: '#f7e463' }, oriente: { nombre: 'Oriente e islas', color: '#a5d6a0' }, guayana: { nombre: 'Guayana', color: '#e2a6c8' } };
  const lista = [
    ['distrito-capital', 'Distrito Capital', 'Caracas', 'capital', 2270000, 433, 1943901, 0], ['miranda', 'Miranda', 'Los Teques', 'capital', 3730000, 7950, 2675165, 29], ['la-guaira', 'La Guaira', 'La Guaira', 'capital', 440000, 1497, 352920, 30], ['aragua', 'Aragua', 'Maracay', 'capital', 2220000, 7014, 1630308, 123], ['carabobo', 'Carabobo', 'Valencia', 'capital', 2880000, 4650, 2245744, 173],
    ['zulia', 'Zulia', 'Maracaibo', 'occidente', 4950000, 63100, 3704404, 692], ['falcon', 'Falcón', 'Coro', 'occidente', 1130000, 24800, 902847, 445], ['lara', 'Lara', 'Barquisimeto', 'occidente', 2220000, 19800, 1774867, 360], ['yaracuy', 'Yaracuy', 'San Felipe', 'occidente', 780000, 7100, 600852, 283],
    ['merida', 'Mérida', 'Mérida', 'andes', 1010000, 11300, 828592, 669], ['tachira', 'Táchira', 'San Cristóbal', 'andes', 1370000, 11100, 1168908, 808], ['trujillo', 'Trujillo', 'Trujillo', 'andes', 890000, 7400, 686367, 627],
    ['apure', 'Apure', 'San Fernando de Apure', 'llanos', 600000, 76500, 459025, 409], ['barinas', 'Barinas', 'Barinas', 'llanos', 1060000, 35200, 816264, 507], ['cojedes', 'Cojedes', 'San Carlos', 'llanos', 500000, 14800, 323165, 265], ['guarico', 'Guárico', 'San Juan de los Morros', 'llanos', 950000, 64986, 747739, 149], ['portuguesa', 'Portuguesa', 'Guanare', 'llanos', 1070000, 15200, 876496, 429],
    ['anzoategui', 'Anzoátegui', 'Barcelona', 'oriente', 2090000, 43300, 1469747, 307], ['monagas', 'Monagas', 'Maturín', 'oriente', 1110000, 28900, 905443, 502], ['sucre', 'Sucre', 'Cumaná', 'oriente', 1110000, 11800, 896291, 403], ['nueva-esparta', 'Nueva Esparta', 'La Asunción', 'oriente', 600000, 1150, 491610, null], ['dependencias-federales', 'Dependencias Federales', 'Gran Roque', 'oriente', null, 342, 2155, null],
    ['bolivar', 'Bolívar', 'Ciudad Bolívar', 'guayana', 2060000, 238000, 1413115, 586], ['amazonas', 'Amazonas', 'Puerto Ayacucho', 'guayana', 180000, 180145, 146480, null], ['delta-amacuro', 'Delta Amacuro', 'Tucupita', 'guayana', 240000, 40200, 165525, 719]
  ].map(([id, nombre, capital, region, pob, area, pob11, km]) => ({ id, nombre, capital, region, pob, pob11, area, km, dens: (pob || pob11) / area, calcs: [...(km ? ['ve/viaje-desde-caracas'] : []), 've/canasta-alimentaria', 've/gasolina', 've/alquiler-en-bolivares'] }));
  const por = Object.fromEntries(lista.map(p => [p.id, p]));
  C.zonas = C.zonas || {}; C.zonas.ve = { REGIONES, lista, por };
  const V = lista.filter(p => p.km).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')), sin = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  R({
    id: 'viaje-desde-caracas', cat: 'hogar', prioridad: 18, titulo: 'Viajar de Caracas a cada estado', tituloCorto: 'Viaje desde Caracas', corto: 'Kilómetros y gasolina hasta la capital.',
    desc: 'Elige un estado y mira los kilómetros desde Caracas, los litros y el gasto en gasolina.',
    fuentes: [{ t: 'CalcularRuta: distancias por carretera', url: 'https://www.calcularruta.com/de-caracas-a-maracaibo.html' }, F.gasolina], ayuda: 'Es la distancia aproximada por carretera hasta la capital del estado. No incluye peajes: súmalos con la calculadora de viajes. A Nueva Esparta se llega en ferry o en avión, y para Amazonas no encontramos una distancia confirmada.',
    campos: [op('dep', 'Estado', 'lara', V.map(p => [p.id, p.nombre])), siNo('v', '¿Ida y vuelta?', 'si'), num('r', 'Kilómetros por litro', 10, 'km'), op('q', 'Gasolina', '0.5', [['0.5', 'En dólares, US$0,50'], ['0.02', 'Subsidiada'], ['1', 'Súper premium']]), num('k', 'Personas', 3), tasa()],
    calcular(v) { const p = por[v.dep]; if (!(p && v.r > 0)) return error('Completa el rendimiento.'); const km = p.km * (v.v === 'si' ? 2 : 1), l = km / v.r, x = l * v.q; return salida('Gasolina del viaje', x, [['Distancia por sentido', p.km, 'num', 'km'], ['Litros', l, 'num', 'litros'], ['En bolívares', $f(x * pos(v.b)), 'texto'], ['Por persona', x / (entero(v.k) || 1), 'usd']], `Ir a <strong>${p.capital}</strong>${v.v === 'si' ? ' y volver' : ''} son ${n(km)} km y ${us(x)} de gasolina.`, { f: 'usd' }); },
    claves: [/viaj.*(maracaibo|valencia|merida|barquisimeto|maturin|cumana|coro|san cristobal|barinas|zulia|tachira|lara|falcon)/], desdeTexto: h => { const p = V.find(q => h.texto.includes(sin(q.capital)) || h.texto.includes(sin(q.nombre))); return { dep: p && p.id }; }
  });
})();
