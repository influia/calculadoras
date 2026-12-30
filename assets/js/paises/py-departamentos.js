/* Paraguay: datos de los 17 departamentos y Asunción, y las cuentas que cambian según dónde vivas.
   pob: censo 2022. pobreza: % de personas en pobreza total, 2025. h y m: ingreso medio mensual en la ocupación principal de hombres y mujeres, en miles de guaraníes.
   null = el INE no publica el dato (Boquerón y Alto Paraguay no entran en la encuesta). */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.py.util;
  const { $f, n, D, error, salida, R, din, op, primero } = U;
  const REGIONES = {
    centro: { nombre: 'Asunción y Central', color: '#4fc1c6' }, este: { nombre: 'Este', color: '#a5d6a0' }, sur: { nombre: 'Sur', color: '#8c9bff' }, norte: { nombre: 'Norte', color: '#ff9f6b' }, medio: { nombre: 'Centro del país', color: '#f7e463' }, chaco: { nombre: 'Chaco', color: '#d9b38c' }
  };
  const PAIS = { h: 3530, m: 2767 };
  const lista = [
    ['asuncion', 'Asunción', 'Capital del país', 'centro', 462241, 6.0, 4953, 3969],
    ['central', 'Central', 'Areguá', 'centro', 1883927, 9.9, 3775, 2992],
    ['alto-parana', 'Alto Paraná', 'Ciudad del Este', 'este', 763702, 15.1, 3755, 2851],
    ['canindeyu', 'Canindeyú', 'Salto del Guairá', 'este', 191114, 21.7, 3965, 2425],
    ['itapua', 'Itapúa', 'Encarnación', 'sur', 449642, 22.3, 3116, 2163],
    ['misiones', 'Misiones', 'San Juan Bautista', 'sur', 111142, 20.5, 3532, 2406],
    ['neembucu', 'Ñeembucú', 'Pilar', 'sur', 76719, 16.8, 2656, 2282],
    ['concepcion', 'Concepción', 'Concepción', 'norte', 206181, 28.7, 2976, 2146],
    ['san-pedro', 'San Pedro', 'San Pedro de Ycuamandiyú', 'norte', 355175, 24.8, 2725, 2148],
    ['amambay', 'Amambay', 'Pedro Juan Caballero', 'norte', 179412, 14.1, 3890, 2714],
    ['cordillera', 'Cordillera', 'Caacupé', 'medio', 268037, 16.2, 2546, 2329],
    ['guaira', 'Guairá', 'Villarrica', 'medio', 179555, 24.3, 2692, 1981],
    ['caaguazu', 'Caaguazú', 'Coronel Oviedo', 'medio', 431519, 22.9, 3405, 2383],
    ['caazapa', 'Caazapá', 'Caazapá', 'medio', 139479, 25.1, 2703, 2048],
    ['paraguari', 'Paraguarí', 'Paraguarí', 'medio', 200472, 23.0, 2367, 2512],
    ['presidente-hayes', 'Presidente Hayes', 'Villa Hayes', 'chaco', 123313, 12.6, 4134, 2569],
    ['boqueron', 'Boquerón', 'Filadelfia', 'chaco', 71078, null, null, null],
    ['alto-paraguay', 'Alto Paraguay', 'Fuerte Olimpo', 'chaco', 17195, null, null, null]
  ].map(([id, nombre, capital, region, pob, pobreza, h, m]) => ({ id, nombre, capital, region, pob, pobreza, h, m, brecha: h && (1 - m / h) * 100, calcs: h ? ['py/sueldo-por-departamento', 'py/linea-de-pobreza', 'py/costo-viaje', 'py/salario-minimo'] : ['py/linea-de-pobreza', 'py/costo-viaje', 'py/salario-minimo', 'py/sueldo-liquido'] }));
  const por = Object.fromEntries(lista.map(p => [p.id, p]));
  const FUENTES = {
    pob: { t: 'INE: Censo 2022', url: 'https://www.ine.gov.py/' },
    pobreza: { t: 'INE: pobreza monetaria 2025', url: 'https://www.ine.gov.py/Publicaciones/Biblioteca/documento/308/Pobreza%20Monetaria_%20EPHC_2025_INE.pdf' },
    ingreso: { t: 'INE: Atlas de Género, ingreso por departamento', url: 'https://atlasgenero.ine.gov.py/detalle-indicador.php?id=91' }
  };
  C.zonas = C.zonas || {};
  C.zonas.py = { REGIONES, lista, por, FUENTES, PAIS };

  const buscar = h => { const s = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), p = lista.slice().sort((a, b) => b.nombre.length - a.nombre.length).find(q => h.texto.includes(s(q.nombre)) || h.texto.includes(s(q.capital))); return p && p.h ? p.id : undefined; };
  const V = lista.filter(p => p.h);
  R({
    id: 'sueldo-por-departamento', cat: 'trabajo', prioridad: 19, titulo: 'Sueldo promedio por departamento', corto: 'Compará lo que ganás con tu zona.',
    desc: 'Compará tu ingreso mensual con el promedio de hombres y mujeres de tu departamento y del país.',
    fuentes: [FUENTES.ingreso, U.F.decreto], ayuda: 'Son ingresos medios de la ocupación principal, según la última actualización del Atlas de Género del Instituto Nacional de Estadística. Incluye trabajos formales e informales, de jornada completa y parcial. Boquerón y Alto Paraguay no tienen dato.',
    campos: [op('dep', 'Departamento', 'central', V.map(p => [p.id, p.nombre])), op('q', 'Comparar con', 'h', [['h', 'Hombres'], ['m', 'Mujeres']]), din('s', 'Tu ingreso por mes', 3500000)],
    calcular(v) {
      if (!(v.s > 0)) return error('Escribí tu ingreso.'); const p = por[v.dep], x = p[v.q] * 1000, y = PAIS[v.q] * 1000, d = (v.s / x - 1) * 100, r = V.slice().sort((a, b) => b[v.q] - a[v.q]);
      return salida(`Promedio en ${p.nombre}`, x, [['Tu ingreso contra ese promedio', d, 'pct'], ['Promedio del país', y], ['Salario mínimo', D.sm], [v.q === 'h' ? 'Promedio de mujeres ahí' : 'Promedio de hombres ahí', p[v.q === 'h' ? 'm' : 'h'] * 1000], ['Diferencia entre hombres y mujeres', p.brecha, 'pct']], `Ganás <strong>${n(Math.abs(d), 0)} % ${d >= 0 ? 'más' : 'menos'}</strong> que el promedio de ${v.q === 'h' ? 'los hombres' : 'las mujeres'} de ${p.nombre}.`,
        { ranking: { titulo: 'Los departamentos, de mayor a menor', filas: r.map(q => ({ id: q.id, l: q.nombre, v: q[v.q] * 1000, url: 'py/departamentos.html#' + q.id })), actual: p.id, nota: 'Ingreso medio por mes en la ocupación principal.' } });
    },
    claves: [/(sueldo|salario|ingreso).*(promedio|departamento)|cuanto (gana|se gana)/], desdeTexto: h => ({ s: primero(h), dep: buscar(h) })
  });
})();
