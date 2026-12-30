/* Puerto Rico: datos de los 78 municipios y las cuentas que cambian según dónde vivas.
   Cada fila: nombre, zona, población (Censo 2020), km², ingreso mediano del hogar por año y renta mediana por mes (Censo, encuesta 2020-2024),
   tasa del CRIM para propiedad inmueble y mueble, en % (año fiscal 2026-27). Las zonas las agrupamos nosotros, no son oficiales. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pr.util;
  const { $f, n, D, F, entero, pos, error, salida, R, din, pct, num, op, siNo, primero } = U;
  const REGIONES = { metro: { nombre: 'Área metropolitana', color: '#ff9f6b' }, norte: { nombre: 'Norte', color: '#4fc1c6' }, oeste: { nombre: 'Oeste', color: '#f7e463' }, sur: { nombre: 'Sur', color: '#8c9bff' }, centro: { nombre: 'Centro', color: '#a5d6a0' }, este: { nombre: 'Este', color: '#ff8fb8' } };
  const llano = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const lista = [
    ['Adjuntas', 'centro', 18020, 172.73, 19549, 425, 8.33, 6.33], ['Aguada', 'oeste', 38136, 79.90, 21501, 475, 8.83, 6.83], ['Aguadilla', 'oeste', 55101, 94.61, 21540, 509, 10.33, 6.83],
    ['Aguas Buenas', 'centro', 24223, 77.92, 23072, 468, 10.33, 8.33], ['Aibonito', 'centro', 24637, 81.10, 21744, 481, 9.33, 7.33], ['Añasco', 'oeste', 25596, 101.75, 24436, 576, 9.68, 7.68],
    ['Arecibo', 'norte', 87754, 326.20, 23635, 531, 11.63, 8.33], ['Arroyo', 'sur', 15843, 38.87, 21186, 472, 10.33, 8.33], ['Barceloneta', 'norte', 22657, 48.41, 24508, 582, 10.33, 8.33],
    ['Barranquitas', 'centro', 28983, 88.71, 23407, 505, 9.33, 7.33], ['Bayamón', 'metro', 185187, 114.80, 31354, 703, 9.58, 7.58], ['Cabo Rojo', 'oeste', 47158, 182.27, 26408, 590, 10.08, 6.83],
    ['Caguas', 'centro', 127244, 151.77, 31379, 659, 10.33, 8.33], ['Camuy', 'norte', 32827, 120.06, 27411, 611, 11.58, 8.33], ['Canóvanas', 'este', 42337, 85.12, 29642, 568, 10.33, 8.33],
    ['Carolina', 'metro', 154815, 117.38, 36958, 677, 11.33, 9.33], ['Cataño', 'metro', 23155, 12.55, 25508, 564, 10.33, 8.33], ['Cayey', 'centro', 41652, 134.51, 30129, 540, 10.58, 8.58],
    ['Ceiba', 'este', 11307, 75.20, 25454, 538, 9.33, 5.80], ['Ciales', 'centro', 16984, 172.31, 22586, 431, 10.33, 8.33], ['Cidra', 'centro', 39970, 93.29, 29246, 577, 12.33, 10.33],
    ['Coamo', 'sur', 34668, 202.27, 22045, 521, 10.33, 8.33], ['Comerío', 'centro', 18883, 73.56, 17134, 512, 9.08, 7.08], ['Corozal', 'centro', 34571, 110.26, 23797, 497, 10.83, 8.83],
    ['Culebra', 'este', 1792, 30.10, 29630, 528, 10.58, 8.33], ['Dorado', 'norte', 35879, 59.80, 36391, 715, 10.58, 8.83], ['Fajardo', 'este', 32124, 77.34, 25563, 625, 10.33, 6.83],
    ['Florida', 'norte', 11692, 39.39, 22332, 688, 10.33, 8.33], ['Guánica', 'sur', 13787, 95.96, 17633, 349, 10.58, 8.58], ['Guayama', 'sur', 36614, 168.32, 20402, 436, 10.08, 8.08],
    ['Guayanilla', 'sur', 17784, 109.48, 23915, 454, 10.83, 8.83], ['Guaynabo', 'metro', 89780, 71.43, 46731, 901, 10.08, 8.08], ['Gurabo', 'centro', 40622, 72.23, 42216, 678, 11.83, 7.83],
    ['Hatillo', 'norte', 38486, 108.21, 28146, 595, 9.05, 7.05], ['Hormigueros', 'oeste', 15654, 29.37, 26828, 559, 9.83, 7.83], ['Humacao', 'este', 50896, 115.90, 27038, 568, 8.83, 6.83],
    ['Isabela', 'oeste', 42943, 143.23, 23266, 582, 10.33, 8.33], ['Jayuya', 'centro', 14779, 115.33, 21796, 456, 8.08, 6.08], ['Juana Díaz', 'sur', 46538, 156.12, 24852, 559, 9.33, 8.33],
    ['Juncos', 'este', 37012, 68.61, 29863, 577, 11.33, 9.33], ['Lajas', 'oeste', 23334, 159.15, 19695, 479, 12.33, 10.33], ['Lares', 'centro', 28105, 159.15, 18917, 505, 10.08, 8.08],
    ['Las Marías', 'oeste', 8874, 120.07, 16314, 412, 8.18, 6.18], ['Las Piedras', 'este', 35180, 87.75, 25232, 565, 10.33, 6.83], ['Loíza', 'metro', 23693, 50.17, 24272, 464, 11.73, 9.73],
    ['Luquillo', 'este', 17781, 66.85, 24225, 504, 9.33, 6.83], ['Manatí', 'norte', 39492, 119.48, 22683, 538, 9.58, 7.58], ['Maricao', 'oeste', 4755, 94.85, 21302, 413, 10.33, 5.83],
    ['Maunabo', 'este', 10589, 54.57, 18045, 549, 9.83, 6.83], ['Mayagüez', 'oeste', 73077, 201.11, 18295, 484, 10.58, 8.58], ['Moca', 'oeste', 37460, 130.38, 23586, 512, 9.58, 6.58],
    ['Morovis', 'centro', 28727, 100.67, 25003, 618, 10.83, 7.08], ['Naguabo', 'este', 23386, 133.80, 23395, 528, 9.83, 6.53], ['Naranjito', 'centro', 29241, 70.97, 22156, 488, 9.83, 7.83],
    ['Orocovis', 'centro', 21434, 164.78, 20302, 499, 8.03, 6.03], ['Patillas', 'sur', 15985, 120.95, 24396, 543, 10.33, 8.33], ['Peñuelas', 'sur', 20399, 115.57, 22697, 489, 8.58, 6.58],
    ['Ponce', 'sur', 137491, 297.23, 19877, 536, 12.33, 8.33], ['Quebradillas', 'norte', 23638, 58.74, 24640, 521, 8.83, 6.83], ['Rincón', 'oeste', 15187, 37.01, 24447, 604, 10.83, 8.83],
    ['Río Grande', 'este', 47060, 157.01, 28943, 585, 12.33, 8.83], ['Sabana Grande', 'oeste', 22729, 92.80, 22065, 463, 10.33, 8.33], ['Salinas', 'sur', 25789, 179.67, 21901, 530, 10.33, 8.33],
    ['San Germán', 'oeste', 31879, 141.15, 18317, 481, 10.08, 7.58], ['San Juan', 'metro', 342259, 123.93, 27992, 611, 10.33, 8.33], ['San Lorenzo', 'centro', 37693, 137.55, 22847, 579, 10.23, 8.23],
    ['San Sebastián', 'oeste', 39345, 182.39, 19920, 508, 9.08, 7.33], ['Santa Isabel', 'sur', 20281, 88.12, 25795, 489, 12.08, 10.08], ['Toa Alta', 'metro', 66852, 69.98, 35241, 690, 11.33, 8.33],
    ['Toa Baja', 'metro', 75293, 60.19, 32017, 713, 11.83, 9.83], ['Trujillo Alto', 'metro', 67740, 53.77, 40055, 694, 10.58, 8.58], ['Utuado', 'centro', 28287, 294.04, 20800, 476, 8.83, 6.83],
    ['Vega Alta', 'norte', 35395, 71.82, 25538, 667, 8.68, 6.68], ['Vega Baja', 'norte', 54414, 118.78, 24244, 650, 10.33, 8.33], ['Vieques', 'este', 8249, 131.49, 19803, 430, 11.83, 9.83],
    ['Villalba', 'sur', 22093, 92.31, 26286, 517, 9.58, 8.33], ['Yabucoa', 'este', 30412, 142.99, 22944, 489, 10.83, 8.83], ['Yauco', 'sur', 34172, 176.61, 24255, 551, 11.83, 8.33]
  ].map(([nombre, region, pob, km2, ingreso, renta, inmueble, mueble]) => ({ id: llano(nombre).replace(/ /g, '-'), nombre, region, pob, km2, densidad: pob / km2, ingreso, renta, peso: renta * 1200 / ingreso, inmueble, mueble, calcs: ['pr/crim', 'pr/ingreso-por-municipio', 'pr/renta-por-municipio', 'pr/crim-del-negocio', 'pr/patente-municipal'] }));
  const por = Object.fromEntries(lista.map(p => [p.id, p]));
  C.zonas = C.zonas || {};
  C.zonas.pr = { REGIONES, lista, por, PAIS: { ingreso: 26297, renta: 578 }, FUENTES: { crim: F.crim, hogares: F.hogares, censo: { t: 'Wikipedia: municipios de Puerto Rico (Censo 2020)', url: 'https://es.wikipedia.org/wiki/Municipios_de_Puerto_Rico' } } };

  const buscar = h => (lista.slice().sort((a, b) => b.nombre.length - a.nombre.length).find(p => h.texto.includes(llano(p.nombre))) || {}).id;
  const orden = lista.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map(p => [p.id, p.nombre]);
  const MUN = op('mun', 'Municipio', 'san-juan', orden);
  const ranking = (titulo, k, actual, nota, al) => ({ titulo, filas: lista.map(x => ({ id: x.id, l: x.nombre, v: k(x) })).sort((a, b) => al ? a.v - b.v : b.v - a.v), actual, nota });

  R({
    cat: 'impuestos', id: 'crim', prioridad: 14, titulo: 'Calculadora del CRIM por municipio', tituloCorto: 'CRIM', corto: 'Contribución sobre tu casa, con descuentos.',
    desc: 'Calcula la contribución sobre la propiedad de tu casa en cualquiera de los 78 municipios de Puerto Rico.',
    fuentes: [F.crim, F.crimGuia], ayuda: 'Se paga sobre la valoración fiscal que está en tu factura del CRIM, no sobre el precio de la casa: usa costos de 1957 y por eso es mucho más baja. Si es tu residencia principal, los primeros $15,000 de valoración no pagan. Pagando en los primeros 30 días hay 10% de descuento, y 5% entre 30 y 60 días.',
    campos: [MUN, din('v', 'Valoración fiscal', 22000, 'Búscala en tu factura o en el portal del CRIM.'), siNo('r', '¿Es tu residencia principal?', 'si'), op('d', 'Cuándo pagas', '10', [['10', 'En los primeros 30 días'], ['5', 'Entre 30 y 60 días'], ['0', 'Después']])],
    calcular(v) { if (!(v.v > 0)) return error('Escribe la valoración fiscal.'); const p = por[v.mun], ex = v.r === 'si' ? Math.min(15000, v.v) : 0, x = (v.v - ex) * p.inmueble / 100, d = x * v.d / 100; return salida('Pagas en el año', x - d, [['Tasa del municipio', p.inmueble, 'pct'], ['Parte exenta', ex], ['Contribución', x], d && ['Descuento por pronto pago', d], ['Cada semestre', (x - d) / 2]], x ? `En ${p.nombre} pagas <strong>${$f(x - d)}</strong> al año.` : 'Tu casa queda exenta: la valoración no pasa de $15,000.', { ranking: ranking('Tasa de cada municipio', q => q.inmueble, v.mun, 'Porcentaje sobre la valoración, propiedad inmueble, 2026-27.') }); },
    claves: [/\bcrim\b|contribucion.*(propiedad|casa)/], desdeTexto: h => ({ mun: buscar(h), v: primero(h) })
  });

  R({
    cat: 'negocios', id: 'crim-del-negocio', prioridad: 18, titulo: 'CRIM sobre inventario y equipo del negocio', tituloCorto: 'CRIM del negocio', corto: 'La planilla de propiedad mueble.',
    desc: 'Calcula la contribución sobre propiedad mueble de tu negocio según el municipio.',
    fuentes: [F.crim], ayuda: 'Los negocios pagan por inventario, equipo y mobiliario que tenían el 1 de enero. La planilla se rinde hasta el 15 de mayo. El valor es el de tus libros, con los límites de depreciación del CRIM. Puede haber exenciones según tu volumen y tu decreto.',
    campos: [MUN, din('i', 'Inventario promedio', 30000), din('e', 'Equipo y mobiliario', 18000)],
    calcular(v) { const p = por[v.mun], b = pos(v.i) + pos(v.e); if (!b) return error('Escribe el valor de lo que tiene el negocio.'); const x = b * p.mueble / 100; return salida('Pagas en el año', x, [['Tasa del municipio', p.mueble, 'pct'], ['Por el inventario', pos(v.i) * p.mueble / 100], ['Por el equipo', pos(v.e) * p.mueble / 100], ['Aparta por mes', x / 12]], `En ${p.nombre} pagarías cerca de <strong>${$f(x)}</strong>.`, { ranking: ranking('Tasa de cada municipio', q => q.mueble, v.mun, 'Porcentaje, propiedad mueble, 2026-27.') }); },
    claves: [/inventario|propiedad mueble/], desdeTexto: h => ({ mun: buscar(h), i: primero(h) })
  });

  R({
    cat: 'finanzas', id: 'ingreso-por-municipio', prioridad: 16, titulo: 'Cuánto gana un hogar en cada municipio', tituloCorto: 'Ingreso por municipio', corto: 'Compara el tuyo con los de tu pueblo.',
    desc: 'Compara el ingreso de tu hogar con el del hogar típico de tu municipio y de todo Puerto Rico.',
    fuentes: [F.hogares], ayuda: 'Es la mediana del Censo, con encuestas de 2020 a 2024: la mitad de los hogares gana más y la otra mitad menos. Suma lo que entra a la casa en un año, de todas las personas.',
    campos: [MUN, din('m', 'Ingreso de tu hogar por año', 30000)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el ingreso de tu hogar.'); const p = por[v.mun], d = v.m - p.ingreso; return salida(`Hogar típico de ${p.nombre}`, p.ingreso, [[d >= 0 ? 'Estás por encima' : 'Estás por debajo', Math.abs(d)], ['Tu hogar, por mes', v.m / 12], ['Hogar típico de Puerto Rico', 26297]], `Tu ingreso es <strong>${n(v.m / p.ingreso * 100, 0)}%</strong> del hogar típico de ${p.nombre}.`, { ranking: ranking('Los municipios, de mayor a menor ingreso', q => q.ingreso, v.mun, 'Ingreso mediano del hogar por año, 2020-2024.') }); },
    claves: [/ingreso.*(municipio|pueblo|promedio)|gana.*(municipio|pueblo)/], desdeTexto: h => ({ mun: buscar(h), m: primero(h) })
  });

  R({
    cat: 'hogar', id: 'renta-por-municipio', prioridad: 16, titulo: 'Cuánto se paga de renta en cada municipio', tituloCorto: 'Renta por municipio', corto: 'Y si la puedes pagar con tu sueldo.',
    desc: 'Mira la renta típica de cada municipio y qué parte de tu ingreso se llevaría.',
    fuentes: [F.hogares], ayuda: 'Es la mediana del Censo de lo que pagan quienes ya rentan, con luz y agua, de 2020 a 2024. Incluye vivienda subsidiada y contratos viejos, así que un apartamento anunciado hoy suele costar bastante más.',
    campos: [MUN, din('s', 'Ingreso de tu hogar por mes', 2200), din('r', 'Renta que te piden', 750)],
    calcular(v) { if (!(v.s > 0)) return error('Escribe tu ingreso.'); const p = por[v.mun], k = pos(v.r) / v.s * 100; return salida(`Renta típica en ${p.nombre}`, p.renta, [['Se llevaría de tu ingreso', p.renta / v.s * 100, 'pct'], pos(v.r) && ['La que te piden se lleva', k, 'pct'], ['30% de tu ingreso', v.s * 0.3], ['Municipios con renta típica dentro de ese 30%', lista.filter(x => x.renta <= v.s * 0.3).length, 'num']], pos(v.r) ? `Te piden ${v.r >= p.renta ? $f(v.r - p.renta) + ' más' : $f(p.renta - v.r) + ' menos'} que la renta típica. ${k > 30 ? 'Pasa del 30% de tu ingreso que se recomienda.' : 'Está dentro del 30% que se recomienda.'}` : '', { ranking: ranking('Renta típica, de menor a mayor', q => q.renta, v.mun, 'Renta mediana por mes, 2020-2024.', true) }); },
    claves: [/renta.*(municipio|pueblo| en )|cuanto.*renta/], desdeTexto: h => ({ mun: buscar(h), s: h.montos[0], r: h.montos[1] })
  });
})();
