/* Cuba: datos de las 15 provincias y la Isla de la Juventud.
   Población: ONEI, cierre de 2025, en miles. Salario medio estatal: ONEI, abril de 2025 (0 = no se publicó en las notas que pudimos ver). ruta: km por carretera a La Habana, aproximado. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.cu.util;
  const { $f, n, F, pos, error, salida, R, din, op, primero } = U;
  const REGIONES = { occidente: { nombre: 'Occidente', color: '#a5d6a0' }, centro: { nombre: 'Centro', color: '#4fc1c6' }, oriente: { nombre: 'Oriente', color: '#ff9f6b' } };
  const lista = [
    ['pinar-del-rio', 'Pinar del Río', 'Pinar del Río', 'occidente', 500, 8884, 0, 160], ['artemisa', 'Artemisa', 'Artemisa', 'occidente', 438, 4003, 6956, 60], ['la-habana', 'La Habana', 'La Habana', 'occidente', 1673, 728, 7442, 0], ['mayabeque', 'Mayabeque', 'San José de las Lajas', 'occidente', 319, 3744, 0, 30], ['matanzas', 'Matanzas', 'Matanzas', 'occidente', 597, 11792, 6134, 100], ['isla-de-la-juventud', 'Isla de la Juventud', 'Nueva Gerona', 'occidente', 71, 2419, 5430, 0],
    ['villa-clara', 'Villa Clara', 'Santa Clara', 'centro', 643, 8442, 6260, 270], ['cienfuegos', 'Cienfuegos', 'Cienfuegos', 'centro', 331, 4189, 6632, 250], ['sancti-spiritus', 'Sancti Spíritus', 'Sancti Spíritus', 'centro', 391, 6777, 5997, 350], ['ciego-de-avila', 'Ciego de Ávila', 'Ciego de Ávila', 'centro', 366, 6972, 6198, 430], ['camaguey', 'Camagüey', 'Camagüey', 'centro', 631, 15386, 5997.8, 540],
    ['las-tunas', 'Las Tunas', 'Las Tunas', 'oriente', 463, 6593, 5742, 660], ['holguin', 'Holguín', 'Holguín', 'oriente', 888, 9216, 0, 740], ['granma', 'Granma', 'Bayamo', 'oriente', 731, 8374, 5873, 740], ['santiago-de-cuba', 'Santiago de Cuba', 'Santiago de Cuba', 'oriente', 938, 6228, 5684, 870], ['guantanamo', 'Guantánamo', 'Guantánamo', 'oriente', 455, 6168, 5562, 940]
  ].map(([id, nombre, capital, region, pob, km2, salario, ruta]) => ({ id, nombre, capital, region, pob: pob * 1000, km2, salario: salario || null, ruta, calcs: ['cu/salario-por-provincia', 'cu/costo-de-un-viaje', 'cu/recibo-de-luz', 'cu/salario-minimo'] }));
  const por = Object.fromEntries(lista.map(p => [p.id, p]));
  C.zonas = C.zonas || {};
  C.zonas.cu = { REGIONES, lista, por, FUENTES: { salarios: F.salarios, poblacion: F.poblacion } };

  const llano = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const con = lista.filter(p => p.salario).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')), NACIONAL = 6506;
  R({
    cat: 'trabajo', id: 'salario-por-provincia', prioridad: 15, titulo: 'Salario medio por provincia', tituloCorto: 'Salario por provincia', corto: 'Compara el tuyo con el de tu zona.',
    desc: 'Compara tu salario con el salario medio de las entidades estatales de tu provincia y con el del país.',
    fuentes: [F.salarios], ayuda: 'Es el salario medio por mes de las entidades estatales en abril de 2025, según la ONEI. No cuenta mipymes ni trabajo por cuenta propia. En agosto de 2026 el promedio del país ya era de 7,354 pesos, así que tu provincia hoy también está más arriba. Faltan Pinar del Río, Mayabeque y Holguín.',
    campos: [op('prov', 'Provincia', 'la-habana', con.map(p => [p.id, p.nombre])), din('s', 'Tu salario por mes', 6740)],
    calcular(v) { const p = por[v.prov]; if (!p || !p.salario) return error('No tenemos el dato de esa provincia. Elige otra.'); if (!(v.s > 0)) return error('Escribe tu salario.'); const d = v.s - p.salario; return salida(`Promedio en ${p.nombre}`, p.salario, [['Tu salario', v.s], [d >= 0 ? 'Estás por encima' : 'Estás por debajo', Math.abs(d)], ['Promedio del país, abril de 2025', NACIONAL], ['Promedio del país, agosto de 2026', U.D.medio]], `Tu salario es <strong>${n(v.s / p.salario * 100, 0)}%</strong> del promedio que tenía ${p.nombre}.`, { ranking: { titulo: 'Las provincias, de mayor a menor', filas: con.map(x => ({ id: x.id, l: x.nombre, v: x.salario })).sort((a, b) => b.v - a.v), actual: v.prov, nota: 'Salario medio por mes, abril de 2025.' } }); },
    claves: [new RegExp('salario.*(provincia|promedio|medio|' + lista.map(p => llano(p.nombre)).join('|') + ')|promedio.*salari')], desdeTexto: h => ({ prov: (con.find(p => h.texto.includes(llano(p.nombre))) || {}).id, s: primero(h) })
  });
})();
