/* Panamá: datos de las 10 provincias y las 3 comarcas con censo propio, y las cuentas que cambian según dónde vivas.
   pob: censo 2023 (INEC). pobreza y extrema: % de personas, 2025 (MEF). paro: % de desempleo, agosto de 2026 (INEC).
   gas: ciudad de referencia de los precios máximos de combustible; null = la Secretaría de Energía no fija un precio propio ahí.
   pref: región del interés preferencial. La comarca Naso Tjër Di está dentro de Bocas del Toro; Madungandí, dentro de Panamá, y Wargandí, dentro de Darién: el INEC no las publica aparte. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pa.util;
  const { $f, n, D, F, entero, pos, litros, error, salida, R, din, num, op, COMB, primero, deZona } = U;
  const REGIONES = {
    metro: { nombre: 'Centro y Canal', color: '#4fc1c6' }, central: { nombre: 'Provincias centrales', color: '#f7e463' }, occidente: { nombre: 'Occidente', color: '#a5d6a0' }, oriente: { nombre: 'Darién', color: '#ff9f6b' }, comarca: { nombre: 'Comarcas', color: '#8c9bff' }
  };
  const lista = [
    ['bocas-del-toro', 'Bocas del Toro', 'Bocas del Toro', 'occidente', 159228, 38.9, 19.4, 8.8, 'changuinola'],
    ['chiriqui', 'Chiriquí', 'David', 'occidente', 471071, 19.9, 7.1, 8.4, 'david'],
    ['cocle', 'Coclé', 'Penonomé', 'central', 268264, 25.1, 10.3, 5.5, 'central'],
    ['colon', 'Colón', 'Colón', 'metro', 281956, 16.2, 6.0, 11.9, 'ciudad'],
    ['darien', 'Darién', 'La Palma', 'oriente', 54235, 32.8, 13.6, 3.6, null],
    ['embera', 'Emberá', 'Unión Chocó', 'comarca', 12358, 64.3, 31.0, 2.8, null],
    ['guna-yala', 'Guna Yala', 'Gaigirgordub', 'comarca', 32016, 74.0, 47.4, 0.5, null],
    ['herrera', 'Herrera', 'Chitré', 'central', 122071, 13.7, 3.3, 4.5, 'azuero'],
    ['los-santos', 'Los Santos', 'Las Tablas', 'central', 98466, 10.6, 1.8, 3.4, 'tablas'],
    ['ngabe-bugle', 'Ngäbe Buglé', 'Llano Tugrí', 'comarca', 212084, 84.4, 64.5, 1.9, null],
    ['panama', 'Panamá', 'Ciudad de Panamá', 'metro', 1439575, 14.7, 4.4, 9.4, 'ciudad'],
    ['panama-oeste', 'Panamá Oeste', 'La Chorrera', 'metro', 653665, 12.3, 4.7, 10.2, 'oeste'],
    ['veraguas', 'Veraguas', 'Santiago', 'central', 259791, 29.6, 13.6, 8.1, 'azuero']
  ].map(([id, nombre, capital, region, pob, pobreza, extrema, paro, gas]) => ({ id, nombre, capital, region, pob, pobreza, extrema, paro, gas, pref: id === 'panama' || id === 'panama-oeste' ? 1 : 2, calcs: [...(gas ? ['pa/gasolina-por-ciudad'] : []), 'pa/linea-de-pobreza', 'pa/interes-preferencial', 'pa/salario-minimo', 'pa/recibo-de-luz'] }));
  const por = Object.fromEntries(lista.map(p => [p.id, p]));
  const PAIS = { pob: 4064780, pobreza: 21.9, extrema: 10.0, paro: 8.5 };
  const FUENTES = {
    pob: { t: 'INEC: censo de 2023', url: 'https://www.inec.gob.pa/archivos/Resumen%20ejecutivo_CNPyV%202023.pdf' },
    pobreza: { t: 'MEF: pobreza e indigencia, 2025', url: 'https://www.mef.gob.pa/wp-content/uploads/2026/08/MEF.Pobreza-e-Indigencia-Ano-2025.pdf' },
    empleo: { t: 'INEC: población ocupada, agosto de 2026', url: 'https://www.inec.gob.pa/archivos/P0705547520260929120433Informe%20de%20la%20Situaci%C3%B3n%20de%20Poblaci%C3%B3n%20Ocupada%20-%20Agosto%202026.pdf' },
    gasolina: F.gasolina, preferencial: F.preferencial,
    mapa: { t: 'mapa: límites de distritos del Instituto Smithsonian (CC BY 4.0), vía geoBoundaries', url: 'https://www.geoboundaries.org/' }
  };
  C.zonas = C.zonas || {};
  C.zonas.pa = { REGIONES, lista, por, PAIS, FUENTES };

  const plano = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const buscar = h => { const p = lista.slice().sort((a, b) => b.nombre.length - a.nombre.length).find(q => q.id !== 'panama' && [q.nombre, q.capital].some(x => h.texto.includes(plano(x)))); return p && p.id; };
  const PV = lista.map(p => [p.id, p.nombre]);

  const CIU = Object.entries(D.gasolina);
  R({
    id: 'gasolina-por-ciudad', cat: 'hogar', prioridad: 15, titulo: 'Dónde es más barata la gasolina en Panamá', tituloCorto: 'Gasolina por ciudad', corto: 'Las 12 zonas de precio, ordenadas.',
    desc: 'Compara el precio máximo de la gasolina de 91, de 95 y del diésel entre las ciudades de Panamá y mira cuánto cambia tu tanque.',
    fuentes: [F.gasolina, F.energia], ayuda: `El Gobierno fija un precio máximo para cada zona, que sube con la distancia. Rige hasta el ${D.gasolinaHasta} y cambia cada 14 días. Una estación puede cobrar menos.`,
    campos: [op('z', 'Tu zona', 'david', CIU.map(([k, x]) => [k, x[0]])), op('c', 'Combustible', '91', COMB), num('l', 'Litros', 40, 'litros')],
    calcular(v) { if (!(v.l > 0)) return error('Escribe los litros.'); const L = CIU.map(([k, x]) => ({ id: k, l: x[0], v: litros(v.c, k) * v.l })).sort((a, b) => a.v - b.v), x = litros(v.c, v.z) * v.l; return salida('Pagas como máximo', x, [['En la zona más barata', L[0].v], ['En la más cara', L[L.length - 1].v], ['Precio por galón', litros(v.c, v.z) * D.galon]], `En ${D.gasolina[v.z][0]}, ${n(v.l)} litros cuestan hasta <strong>${$f(x)}</strong>.`, { ranking: { titulo: `Lo que cuestan ${n(v.l)} litros, de menos a más`, filas: L, actual: v.z, nota: `Precios máximos hasta el ${D.gasolinaHasta}.` } }); },
    claves: [/gasolina.*(ciudad|provincia|donde|barat)|donde.*gasolina/], desdeTexto: h => ({ z: deZona(h) })
  });

  const LIN = { u: [151.08, 77.42], r: [113.39, 65.54] };
  R({
    id: 'linea-de-pobreza', cat: 'hogar', prioridad: 17, titulo: 'Línea de pobreza en Panamá: dónde queda tu hogar', tituloCorto: 'Línea de pobreza', corto: 'Compara tu ingreso por persona.',
    desc: 'Compara el ingreso de tu hogar con la línea de pobreza oficial y mira cuántas personas están por debajo en tu provincia.',
    fuentes: [FUENTES.pobreza], ayuda: 'El Ministerio de Economía y Finanzas calcula cuánto necesita una persona por mes. En 2025 fueron B/. 151.08 en la ciudad y B/. 113.39 en el campo. Solo para comer, B/. 77.42 y B/. 65.54. Se divide el ingreso del hogar entre todas las personas que viven ahí.',
    campos: [op('dep', 'Provincia o comarca', 'veraguas', PV), din('m', 'Ingreso del hogar por mes', 700), num('k', 'Personas en el hogar', 4, 'personas'), op('z', 'Vives en', 'u', [['u', 'Ciudad o pueblo grande'], ['r', 'Campo']])],
    calcular(v) { const k = entero(v.k), p = por[v.dep]; if (!(k && v.m >= 0)) return error('Completa el ingreso y las personas.'); const x = v.m / k, [a, b] = LIN[v.z]; return salida('Ingreso por persona', x, [['Línea de pobreza', a], ['Línea para comer', b], ['Para superar la línea, tu hogar necesita', a * k], [`Pobreza en ${p.nombre}`, p.pobreza, 'pct'], ['Pobreza en el país', PAIS.pobreza, 'pct']], x >= a ? `Tu hogar está <strong>${$f(x - a)}</strong> por persona sobre la línea de pobreza.` : `A tu hogar le faltan <strong>${$f((a - x) * k)}</strong> por mes para llegar a la línea de pobreza.`, { ranking: { titulo: 'Pobreza por provincia y comarca, de más a menos (%)', filas: lista.slice().sort((q, r) => r.pobreza - q.pobreza).map(q => ({ id: q.id, l: q.nombre, v: q.pobreza, f: 'pct', url: 'pa/provincias.html#' + q.id })), actual: v.dep, nota: 'Personas en pobreza general, 2025, MEF.' } }); },
    claves: [/pobreza|pobre/], desdeTexto: h => ({ dep: buscar(h), m: primero(h) })
  });

  R({
    id: 'canasta-basica', cat: 'hogar', prioridad: 13, titulo: 'Canasta básica de alimentos en Panamá', tituloCorto: 'Canasta básica', corto: 'Súper o Rutas de Compras, y tu ingreso.',
    desc: 'Mira cuánto cuesta la canasta básica de alimentos según Acodeco y qué parte del ingreso de tu hogar se lleva.',
    fuentes: [F.acodeco], ayuda: `Son 59 alimentos para una familia, según el estudio de Acodeco de diciembre de 2026: ${$f(D.canasta.super)} en los supermercados que revisa y ${$f(D.canasta.rutas)} en las Rutas de Compras, que son barrios con mercaditos y abarroterías. Se midió en la ciudad de Panamá y San Miguelito. No incluye limpieza, luz ni transporte.`,
    campos: [din('m', 'Ingreso del hogar por mes', 1200), op('q', 'Compras sobre todo en', 'super', [['super', 'Supermercados'], ['rutas', 'Mercaditos y abarroterías']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el ingreso.'); const c = D.canasta[v.q], o = D.canasta[v.q === 'super' ? 'rutas' : 'super']; return salida('Canasta del mes', c, [['Parte de tu ingreso', c / v.m * 100, 'pct'], ['Te queda para lo demás', v.m - c], [v.q === 'super' ? 'Lo mismo en mercaditos' : 'Lo mismo en el súper', o], ['Diferencia por año', Math.abs(c - o) * 12]], v.m >= c ? `Comer se lleva cerca del <strong>${n(c / v.m * 100, 0)}%</strong> del ingreso.` : `El ingreso no alcanza para la canasta: faltan <strong>${$f(c - v.m)}</strong>.`); },
    claves: [/canasta|costo de vida|supermercado/], desdeTexto: h => ({ m: primero(h) })
  });
})();
