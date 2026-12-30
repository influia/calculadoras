/* República Dominicana: datos de las 31 provincias y el Distrito Nacional, y las cuentas que cambian según dónde vivas.
   pob: censo 2022. mun: municipios. La canasta (noviembre de 2026) y la pobreza (2025) se miden por macrorregión, no por provincia.
   linea: ingreso por persona y por mes bajo el cual un hogar se considera pobre, 2025. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.do.util;
  const { $f, n, D, F, entero, pos, error, salida, R, din, num, op, primero } = U;
  const REGIONES = {
    ozama: { nombre: 'Gran Santo Domingo', color: '#ff9f6b', canasta: 58044.67, pobreza: 22.0, extrema: 2.5, linea: 9356.30 },
    cibao: { nombre: 'Cibao', color: '#a5d6a0', canasta: 48396.31, pobreza: 11.4, extrema: 1.0, linea: 8280.30 },
    este: { nombre: 'Este', color: '#4fc1c6', canasta: 47049.68, pobreza: 16.0, extrema: 2.8, linea: 8328 },
    sur: { nombre: 'Sur', color: '#8c9bff', canasta: 40693.53, pobreza: 18.3, extrema: 3.5, linea: 7129.80 }
  };
  const PAIS = { canasta: D.canasta, pobreza: 17.3, linea: 8273.60 };
  const lista = [
    ['azua', 'Azua', 'Azua de Compostela', 'sur', 2682.5, 240209, 10], ['baoruco', 'Baoruco', 'Neiba', 'sur', 1284.9, 108717, 5], ['barahona', 'Barahona', 'Barahona', 'sur', 1660.2, 200884, 11],
    ['dajabon', 'Dajabón', 'Dajabón', 'cibao', 1021.3, 74810, 5], ['distrito-nacional', 'Distrito Nacional', 'Santo Domingo de Guzmán', 'ozama', 91.6, 1029110, 1], ['duarte', 'Duarte', 'San Francisco de Macorís', 'cibao', 1649.5, 308353, 7],
    ['el-seibo', 'El Seibo', 'El Seibo', 'este', 1788.4, 99169, 2], ['elias-pina', 'Elías Piña', 'Comendador', 'sur', 1395.5, 64614, 6], ['espaillat', 'Espaillat', 'Moca', 'cibao', 843, 241058, 5],
    ['hato-mayor', 'Hato Mayor', 'Hato Mayor del Rey', 'este', 1319.3, 100133, 3], ['hermanas-mirabal', 'Hermanas Mirabal', 'Salcedo', 'cibao', 427.4, 96441, 3], ['independencia', 'Independencia', 'Jimaní', 'sur', 2007.4, 60689, 6],
    ['la-altagracia', 'La Altagracia', 'Higüey', 'este', 2998.4, 446060, 2], ['la-romana', 'La Romana', 'La Romana', 'este', 652.1, 287914, 3], ['la-vega', 'La Vega', 'La Vega', 'cibao', 2292.5, 442719, 4],
    ['maria-trinidad-sanchez', 'María Trinidad Sánchez', 'Nagua', 'cibao', 1206.5, 156633, 4], ['monsenor-nouel', 'Monseñor Nouel', 'Bonao', 'cibao', 992, 195547, 3], ['monte-cristi', 'Monte Cristi', 'Monte Cristi', 'cibao', 1885.8, 123519, 6],
    ['monte-plata', 'Monte Plata', 'Monte Plata', 'este', 2601.6, 205498, 5], ['pedernales', 'Pedernales', 'Pedernales', 'sur', 2080.5, 34375, 2], ['peravia', 'Peravia', 'Baní', 'sur', 785.2, 209372, 3],
    ['puerto-plata', 'Puerto Plata', 'Puerto Plata', 'cibao', 1805.6, 338355, 9], ['samana', 'Samaná', 'Samaná', 'cibao', 862.8, 114468, 3], ['san-cristobal', 'San Cristóbal', 'San Cristóbal', 'sur', 1240.6, 688828, 8],
    ['san-jose-de-ocoa', 'San José de Ocoa', 'San José de Ocoa', 'sur', 853.4, 69082, 3], ['san-juan', 'San Juan', 'San Juan de la Maguana', 'sur', 3363.8, 244667, 6], ['san-pedro-de-macoris', 'San Pedro de Macorís', 'San Pedro de Macorís', 'este', 1254.3, 337146, 6],
    ['sanchez-ramirez', 'Sánchez Ramírez', 'Cotuí', 'cibao', 1185.8, 162642, 4], ['santiago', 'Santiago', 'Santiago de los Caballeros', 'cibao', 2806.3, 1074679, 10], ['santiago-rodriguez', 'Santiago Rodríguez', 'Sabaneta', 'cibao', 1147.5, 64635, 3],
    ['santo-domingo', 'Santo Domingo', 'Santo Domingo Este', 'ozama', 1302.2, 2769588, 7], ['valverde', 'Valverde', 'Mao', 'cibao', 823, 184069, 3]
  ].map(([id, nombre, capital, region, km, pob, mun]) => { const r = REGIONES[region]; return { id, nombre, capital, region, km, pob, mun, densidad: pob / km, canasta: r.canasta, pobreza: r.pobreza, linea: r.linea, calcs: ['do/canasta-familiar', 'do/linea-de-pobreza', 'do/costo-viaje', 'do/factura-luz', 'do/salario-minimo'] }; });
  const por = Object.fromEntries(lista.map(p => [p.id, p]));
  const FUENTES = {
    pob: { t: 'FEDOMU: provincias, censo de 2022', url: 'https://fedomu.org.do/provincias/' }, canasta: F.canasta,
    pobreza: { t: 'Ministerio de Hacienda: pobreza monetaria 2025', url: 'https://www.hacienda.gob.do/wp-content/uploads/2026/02/Boletin-Pobreza-Monetaria-2025.pdf' }
  };
  C.zonas = C.zonas || {};
  C.zonas.do = { REGIONES, lista, por, FUENTES };

  const llano = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const buscar = h => (lista.slice().sort((a, b) => b.nombre.length - a.nombre.length).find(p => h.texto.includes(llano(p.nombre)) || h.texto.includes(llano(p.capital))) || {}).id;
  const orden = lista.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map(p => [p.id, p.nombre]);
  const QUINTIL = [30096.20, 39283.89, 46351.78, 53591.15, 82211.17];

  R({
    cat: 'finanzas', id: 'canasta-familiar', prioridad: 14, titulo: 'Canasta familiar por provincia', tituloCorto: 'Canasta familiar', corto: 'Compara tu ingreso con el costo de vida.',
    desc: 'Mira cuánto cuesta la canasta familiar en tu región y qué parte cubre el ingreso de tu hogar.',
    fuentes: [F.canasta], ayuda: `Es lo que gasta por mes una familia en promedio, en noviembre de 2026, según el Banco Central. Se mide en cuatro regiones, no por provincia. El promedio del país es ${$f(D.canasta)}. Los hogares con menos ingresos gastan menos: la quinta parte más pobre, ${$f(QUINTIL[0])}.`,
    campos: [op('dep', 'Provincia', 'distrito-nacional', orden), din('m', 'Ingreso de tu hogar por mes', 55000)],
    calcular(v) { const p = por[v.dep]; if (!(v.m > 0)) return error('Escribe el ingreso de tu hogar.'); const d = v.m - p.canasta; return salida(`Canasta en ${REGIONES[p.region].nombre}`, p.canasta, [['Tu ingreso cubre', v.m / p.canasta * 100, 'pct'], [d >= 0 ? 'Te sobran' : 'Te faltan', Math.abs(d)], ['Contra el promedio del país', (p.canasta / D.canasta - 1) * 100, 'pct'], ['En salarios mínimos de empresa grande', p.canasta / 29988, 'num']], d >= 0 ? `Tu ingreso cubre la canasta y sobran <strong>${$f(d)}</strong>.` : `Para cubrirla faltan <strong>${$f(-d)}</strong> por mes.`, { ranking: { titulo: 'Las regiones, de la más cara a la más barata', filas: Object.entries(REGIONES).map(([k, r]) => ({ id: k, l: r.nombre, v: r.canasta })), actual: p.region, nota: 'Canasta familiar, noviembre de 2026.' } }); },
    claves: [/canasta|costo de vida/], desdeTexto: h => ({ dep: buscar(h), m: primero(h) })
  });

  R({
    cat: 'finanzas', id: 'linea-de-pobreza', prioridad: 17, titulo: 'Línea de pobreza: cómo está tu hogar', tituloCorto: 'Línea de pobreza', corto: 'El ingreso por persona que usa el Gobierno.',
    desc: 'Compara el ingreso por persona de tu hogar con la línea de pobreza oficial de tu región.',
    fuentes: [FUENTES.pobreza], ayuda: 'Se suma todo lo que entra al hogar, con remesas y ayudas, y se divide entre las personas que viven ahí. Si da menos que la línea, el hogar cuenta como pobre en la estadística oficial. Son valores de 2025 y no definen quién recibe ayudas: eso lo hace el SIUBEN.',
    campos: [op('dep', 'Provincia', 'santiago', orden), din('m', 'Ingreso del hogar por mes', 45000), num('h', 'Personas en el hogar', 4)],
    calcular(v) { const p = por[v.dep], h = entero(v.h); if (!(v.m >= 0 && h)) return error('Completa el ingreso y las personas.'); const x = v.m / h; return salida('Ingreso por persona', x, [['Línea de tu región', p.linea], ['Para tu hogar serían', p.linea * h], [x >= p.linea ? 'Por encima' : 'Por debajo', Math.abs(x - p.linea)], ['Personas en pobreza en la región', p.pobreza, 'pct']], x >= p.linea ? `Tu hogar está <strong>${n(x / p.linea, 1)} veces</strong> sobre la línea de pobreza.` : `A tu hogar le faltan <strong>${$f(p.linea * h - pos(v.m))}</strong> por mes para llegar a la línea.`); },
    claves: [/pobreza|pobre\b/], desdeTexto: h => ({ dep: buscar(h), m: primero(h) })
  });
})();
