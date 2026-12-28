/* Uruguay: datos de los 19 departamentos y las cuentas que cambian según dónde vivas.
   pob: censo 2023. ing: ingreso por persona de los hogares en 2023 (INE), con el promedio del país = 100.
   alq: alquiler promedio de contratos vigentes (INE); null = el INE no lo publica por separado o no lo pudimos confirmar.
   km: por ruta desde Montevideo, redondeados a 5 km (viajes-uruguay.com). Maldonado, medido hasta Punta del Este. fr: descuento de nafta en la frontera, % hasta 20 km de los pasos. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.uy.util;
  const { $f, n, D, F, entero, pos, error, salida, R, din, pct, num, op, COR, primero } = U;
  const REGIONES = {
    metro: { nombre: 'Área metropolitana', color: '#4fc1c6' }, litoral: { nombre: 'Litoral', color: '#8c9bff' }, norte: { nombre: 'Norte', color: '#ff9f6b' }, centro: { nombre: 'Centro', color: '#f7e463' }, este: { nombre: 'Este', color: '#a5d6a0' }
  };
  const PAIS = 36582.5; // ingreso por persona del país, misma serie
  /* id, nombre, capital, región, población, ingreso, alquiler, km, frontera */
  const lista = [
    ['montevideo', 'Montevideo', 'Montevideo', 'metro', 1302950, 46814.2, 23471, 0],
    ['canelones', 'Canelones', 'Canelones', 'metro', 608960, 33982.8, 22073, 50],
    ['san-jose', 'San José', 'San José de Mayo', 'metro', 119718, 31519.2, null, 95],
    ['colonia', 'Colonia', 'Colonia del Sacramento', 'litoral', 135797, 31989.3, null, 180],
    ['soriano', 'Soriano', 'Mercedes', 'litoral', 83684, 29626.3, null, 275],
    ['rio-negro', 'Río Negro', 'Fray Bentos', 'litoral', 57338, 29066.2, null, 310, [24, 'Fray Bentos']],
    ['paysandu', 'Paysandú', 'Paysandú', 'litoral', 121838, 26795, null, 380, [24, 'Paysandú']],
    ['salto', 'Salto', 'Salto', 'litoral', 136195, 26906.6, 16534, 490, [24, 'Salto']],
    ['artigas', 'Artigas', 'Artigas', 'norte', 77488, 18239.6, null, 600, [35, 'Artigas y Bella Unión']],
    ['rivera', 'Rivera', 'Rivera', 'norte', 109299, 22526.2, 14431, 505, [35, 'Rivera']],
    ['tacuarembo', 'Tacuarembó', 'Tacuarembó', 'norte', 96016, 28629, null, 395],
    ['cerro-largo', 'Cerro Largo', 'Melo', 'norte', 91021, 22299.4, 14642, 400, [35, 'Río Branco y Aceguá']],
    ['durazno', 'Durazno', 'Durazno', 'centro', 62010, 31553.3, null, 190],
    ['flores', 'Flores', 'Trinidad', 'centro', 26271, 32508.3, null, 195],
    ['florida', 'Florida', 'Florida', 'centro', 70324, 33585.2, null, 105],
    ['lavalleja', 'Lavalleja', 'Minas', 'este', 59173, 31028.4, 14776, 125],
    ['treinta-y-tres', 'Treinta y Tres', 'Treinta y Tres', 'este', 47705, 26275.9, null, 290],
    ['maldonado', 'Maldonado', 'Maldonado', 'este', 212954, 33492.8, 23083, 140],
    ['rocha', 'Rocha', 'Rocha', 'este', 80710, 31464.6, 14897, 200, [35, 'Chuy']]
  ].map(([id, nombre, capital, region, pob, ing, alq, km, fr]) => ({ id, nombre, capital, region, pob, ing: ing / PAIS * 100, alq, km, fr: fr && fr[0], paso: fr && fr[1], calcs: [...(km ? ['uy/viaje-desde-montevideo'] : []), ...(alq ? ['uy/alquiler-por-departamento'] : []), ...(fr ? ['uy/nafta-frontera'] : []), 'uy/ose'].slice(0, 4) }));
  const por = Object.fromEntries(lista.map(p => [p.id, p]));
  const FUENTES = {
    pob: { t: 'INE: Censo 2023', url: 'https://www.gub.uy/instituto-nacional-estadistica/' },
    alq: { t: 'INE: actividad inmobiliaria, alquileres', url: 'https://www.gub.uy/instituto-nacional-estadistica/' },
    km: { t: 'Viajes Uruguay: distancias', url: 'https://www.viajes-uruguay.com/infos-pratiques/distance-villes-uruguay' },
    ing: { t: 'MIDES: ingreso por departamento', url: 'https://www.gub.uy/ministerio-desarrollo-social/' }
  };
  C.zonas = C.zonas || {};
  C.zonas.uy = { REGIONES, lista, por, FUENTES };

  const buscar = (h, L) => { const s = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), p = L.slice().sort((a, b) => b.nombre.length - a.nombre.length).find(q => h.texto.includes(s(q.nombre)) || h.texto.includes(s(q.capital))); return p && p.id; };
  const url = q => 'uy/departamentos.html#' + q.id;

  const V = lista.filter(p => p.km);
  R({
    id: 'viaje-desde-montevideo', cat: 'hogar', prioridad: 26, titulo: 'Viajar de Montevideo a cada departamento', tituloCorto: 'Viaje desde Montevideo', corto: 'Kilómetros y nafta hasta cada capital.',
    desc: 'Elegí un departamento y mirá los kilómetros, el tiempo aproximado y el gasto en nafta para ir desde Montevideo.',
    fuentes: [{ t: 'Viajes Uruguay: distancias desde Montevideo', url: 'https://www.viajes-uruguay.com/infos-pratiques/distance-villes-uruguay' }, F.combustible, F.peajes], ayuda: `Usa la distancia aproximada por ruta desde Montevideo hasta la capital del departamento (en Maldonado, hasta Punta del Este), y la nafta a ${$f(D.nafta)} (diciembre de 2026). Los peajes dependen del camino: poné cuántos hay por sentido. El tiempo supone 80 km por hora de promedio, sin paradas.`,
    campos: [op('dep', 'Departamento', 'rocha', V.map(p => [p.id, `${p.nombre} (${p.capital})`])), num('r', 'Consumo cada 100 km', 7.5, 'litros'), op('iv', '¿Ida y vuelta?', '2', [['2', 'Sí'], ['1', 'Solo ida']]), num('p', 'Peajes por sentido', 2, 'peajes')],
    calcular(v) {
      const d = por[v.dep]; if (!(v.r > 0)) return error('Escribí el consumo del auto.'); const c = q => q.km * v.iv * v.r / 100 * D.nafta, pe = entero(v.p) * v.iv * D.peaje.tele;
      return salida('Nafta y peajes', c(d) + pe, [['Kilómetros por sentido, aproximados', d.km, 'num'], ['Nafta', c(d)], ['Peajes, con telepeaje', pe], ['Horas por sentido', d.km / 80, 'num']], `Ir a ${d.capital}${v.iv === '2' ? ' y volver' : ''} cuesta cerca de <strong>${$f(c(d) + pe)}</strong>.`, { ranking: { titulo: 'La nafta a cada capital', filas: V.map(q => ({ id: q.id, l: q.capital, v: c(q), url: url(q) })), actual: d.id } });
    },
    claves: [/(desde|de) montevideo a|viaje desde montevideo/, /(ir|viajar|viaje|distancia|kilometros).*(a|hasta) (artigas|salto|paysandu|rivera|rocha|melo|minas|durazno|florida|trinidad|mercedes|fray bentos|colonia|tacuarembo|treinta y tres|maldonado)/], desdeTexto: h => ({ dep: buscar(h, V) })
  });

  const A = lista.filter(p => p.alq);
  R({
    id: 'alquiler-por-departamento', cat: 'hogar', prioridad: 25, titulo: 'Alquiler promedio por departamento', tituloCorto: 'Alquiler promedio', corto: 'Compará el tuyo y cuánto hay que ganar.',
    desc: 'Compará tu alquiler con el promedio de tu departamento y mirá qué ingreso hace falta para pagarlo sin ahogarte.',
    fuentes: [FUENTES.alq], ayuda: `Promedio de los contratos vigentes según el INE: julio de 2026, y setiembre para Salto. Incluye contratos viejos, así que un alquiler nuevo suele costar más. Solo están los ${A.length} departamentos con dato confirmado. La regla de referencia es no gastar más de 30 % del ingreso líquido.`,
    campos: [op('dep', 'Departamento', 'montevideo', A.map(p => [p.id, p.nombre])), din('a', 'Alquiler que pagás o te piden', 25000), din('g', 'Gastos comunes', 3000), pct('r', 'Parte del ingreso para vivienda', 30)],
    calcular(v) {
      const d = por[v.dep]; if (!(v.a > 0 && v.r > 0)) return error('Escribí el alquiler.'); const x = (v.a / d.alq - 1) * 100, i = (v.a + pos(v.g)) / (v.r / 100);
      return salida('Ingreso líquido que hace falta', i, [[`Alquiler promedio en ${d.nombre}`, d.alq], ['El tuyo contra el promedio', x, 'pct'], ['Alquiler y gastos comunes', v.a + pos(v.g)]], [`Para pagar ${$f(v.a + pos(v.g))} hacen falta <strong>${$f(i)}</strong> líquidos en el hogar.`, `Tu alquiler está ${n(Math.abs(x), 0)} % ${x >= 0 ? 'por encima' : 'por debajo'} del promedio de los contratos vigentes.`], { ranking: { titulo: 'Alquiler promedio por departamento', filas: A.map(q => ({ id: q.id, l: q.nombre, v: q.alq, url: url(q) })), actual: d.id } });
    },
    claves: [/alquiler.*(promedio|departamento|montevideo|canelones|maldonado|salto|rivera|rocha)/], desdeTexto: h => ({ dep: buscar(h, A), a: primero(h) })
  });
})();
