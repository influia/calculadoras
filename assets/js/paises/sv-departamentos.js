/* El Salvador: datos de los 14 departamentos y las cuentas que cambian según dónde vivas.
   Encuesta de Hogares 2025 del Banco Central: personas, ingreso del hogar por mes, pobreza extrema y relativa (% de hogares), desempleo (%) y hogares que reciben remesas. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.sv.util;
  const { $f, n, D, F, entero, pos, error, salida, R, din, num, op, primero } = U;
  const REGIONES = { occidental: { nombre: 'Occidente', color: '#a5d6a0' }, central: { nombre: 'Centro', color: '#4fc1c6' }, oriental: { nombre: 'Oriente', color: '#ff9f6b' } };
  const lista = [
    ['ahuachapan', 'Ahuachapán', 'Ahuachapán', 'occidental', 373479, 572.98, 12.16, 19.15, 4.88, 18339], ['santa-ana', 'Santa Ana', 'Santa Ana', 'occidental', 561838, 643.31, 8.76, 15.35, 4.23, 51117], ['sonsonate', 'Sonsonate', 'Sonsonate', 'occidental', 512063, 743.58, 7.96, 14.24, 4.77, 28420],
    ['chalatenango', 'Chalatenango', 'Chalatenango', 'central', 177443, 591.01, 10.89, 14.81, 4.35, 26430], ['la-libertad', 'La Libertad', 'Santa Tecla', 'central', 810282, 886.94, 6.11, 11.95, 4.21, 58845], ['san-salvador', 'San Salvador', 'San Salvador', 'central', 1728845, 947.54, 4.71, 12.22, 4.75, 97534],
    ['cuscatlan', 'Cuscatlán', 'Cojutepeque', 'central', 271305, 676.14, 8.64, 16.33, 3.84, 19265], ['la-paz', 'La Paz', 'Zacatecoluca', 'central', 363832, 691.67, 6.41, 14.64, 4.95, 28029], ['cabanas', 'Cabañas', 'Sensuntepeque', 'central', 154709, 596.47, 12.97, 21.08, 5.76, 23166], ['san-vicente', 'San Vicente', 'San Vicente', 'central', 175912, 627.86, 9.42, 16.82, 5.50, 19451],
    ['usulutan', 'Usulután', 'Usulután', 'oriental', 349198, 598.76, 9.16, 23.48, 5.08, 43792], ['san-miguel', 'San Miguel', 'San Miguel', 'oriental', 464716, 717.23, 8.80, 13.91, 4.54, 60284], ['morazan', 'Morazán', 'San Francisco Gotera', 'oriental', 195971, 602.45, 12.50, 18.90, 6.14, 22489], ['la-union', 'La Unión', 'La Unión', 'oriental', 226493, 612.32, 10.27, 15.36, 6.01, 36714]
  ].map(([id, nombre, capital, region, pob, ingreso, extrema, relativa, paro, remesas]) => ({ id, nombre, capital, region, pob, ingreso, extrema, relativa, pobreza: extrema + relativa, paro, remesas, remesasMil: remesas / pob * 1000, galon: D.gasolina[region], calcs: ['sv/ingreso-por-departamento', 'sv/llenar-el-tanque', 'sv/recibo-de-luz', 'sv/salario-minimo', 'sv/remesas'] }));
  const por = Object.fromEntries(lista.map(p => [p.id, p]));
  C.zonas = C.zonas || {};
  C.zonas.sv = { REGIONES, lista, por, FUENTES: { hogares: F.ehpm, gasolina: F.gasolina } };

  const llano = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const buscar = h => (lista.find(p => h.texto.includes(llano(p.nombre))) || {}).id;
  const orden = lista.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map(p => [p.id, p.nombre]);

  R({
    cat: 'finanzas', id: 'ingreso-por-departamento', prioridad: 14, titulo: 'Ingreso promedio por departamento', tituloCorto: 'Ingreso por departamento', corto: 'Compara tu hogar con el de tu zona.',
    desc: 'Compara el ingreso de tu hogar con el promedio de tu departamento y con el de los otros trece.',
    fuentes: [F.ehpm], ayuda: 'Es el ingreso promedio de los hogares por mes, según la Encuesta de Hogares de 2025 del Banco Central. Suma salarios, negocios, pensiones y remesas. El promedio sube con los hogares que ganan mucho: que estés por debajo no quiere decir que seas de los que menos ganan.',
    campos: [op('dep', 'Departamento', 'san-salvador', orden), din('m', 'Ingreso de tu hogar por mes', 800), num('h', 'Personas en tu hogar', 4)],
    calcular(v) { const p = por[v.dep]; if (!(v.m > 0)) return error('Escribe el ingreso de tu hogar.'); const d = v.m - p.ingreso; return salida(`Promedio en ${p.nombre}`, p.ingreso, [['Tu hogar', v.m], [d >= 0 ? 'Estás por encima' : 'Estás por debajo', Math.abs(d)], entero(v.h) && ['Por persona en tu hogar', v.m / entero(v.h)], ['Hogares en pobreza en el departamento', p.pobreza, 'pct']], `Tu ingreso es <strong>${n(v.m / p.ingreso * 100, 0)}%</strong> del promedio de ${p.nombre}.`, { ranking: { titulo: 'Los departamentos, de mayor a menor ingreso', filas: lista.map(x => ({ id: x.id, l: x.nombre, v: x.ingreso })).sort((a, b) => b.v - a.v), actual: v.dep, nota: 'Ingreso promedio del hogar por mes, 2025.' } }); },
    claves: [/ingreso.*(departamento|promedio)|promedio.*(gana|ingreso)/], desdeTexto: h => ({ dep: buscar(h), m: primero(h) })
  });
})();
