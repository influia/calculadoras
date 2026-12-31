/* Guatemala: datos de los 22 departamentos para el mapa.
   pob: proyección del INE para 2026. pobreza y extrema: % de personas, ENCOVI 2023. mun: municipios.
   zona: el salario mínimo es uno en el departamento de Guatemala (g) y otro en el resto (r). luz: empresa que lleva la electricidad en la mayor parte. */
(function () {
  'use strict';
  const C = window.Calc, { D, F } = C.paises.gt.util;
  const REGIONES = {
    metro: { nombre: 'Metropolitana', color: '#ff9f6b' }, norte: { nombre: 'Norte', color: '#a5d6a0' }, nororiente: { nombre: 'Nororiente', color: '#f7e463' }, suroriente: { nombre: 'Suroriente', color: '#e58fb4' },
    central: { nombre: 'Central', color: '#4fc1c6' }, suroccidente: { nombre: 'Suroccidente', color: '#8c9bff' }, noroccidente: { nombre: 'Noroccidente', color: '#c79bf2' }, peten: { nombre: 'Petén', color: '#7fb6e6' }
  };
  const PAIS = { pobreza: 56, extrema: 16.2, pob: 18312373 };
  const lista = [
    ['alta-verapaz', 'Alta Verapaz', 'Cobán', 'norte', 1482083, 17, 90.3, 58.5, 'deorsa'], ['baja-verapaz', 'Baja Verapaz', 'Salamá', 'norte', 360693, 8, 80.1, 35.8, 'deorsa'], ['chimaltenango', 'Chimaltenango', 'Chimaltenango', 'central', 808669, 16, 47.8, 5.8, 'deocsa'],
    ['chiquimula', 'Chiquimula', 'Chiquimula', 'nororiente', 476362, 11, 59.6, 25.3, 'deorsa'], ['el-progreso', 'El Progreso', 'Guastatoya', 'nororiente', 200433, 8, 46.4, 5.1, 'deorsa'], ['escuintla', 'Escuintla', 'Escuintla', 'central', 854115, 14, 39.2, 2.6, 'eegsa'],
    ['guatemala', 'Guatemala', 'Ciudad de Guatemala', 'metro', 3755757, 17, 21.6, 1.1, 'eegsa'], ['huehuetenango', 'Huehuetenango', 'Huehuetenango', 'noroccidente', 1533735, 33, 81.3, 29.7, 'deocsa'], ['izabal', 'Izabal', 'Puerto Barrios', 'nororiente', 474800, 5, 50.5, 14.9, 'deorsa'],
    ['jalapa', 'Jalapa', 'Jalapa', 'suroriente', 432547, 7, 79.9, 34.5, 'deorsa'], ['jutiapa', 'Jutiapa', 'Jutiapa', 'suroriente', 580689, 17, 74, 18.8, 'deorsa'], ['peten', 'Petén', 'Flores', 'peten', 666257, 14, 50.6, 8.4, 'deorsa'],
    ['quetzaltenango', 'Quetzaltenango', 'Quetzaltenango', 'suroccidente', 974752, 24, 44.1, 2.8, 'deocsa'], ['quiche', 'Quiché', 'Santa Cruz del Quiché', 'noroccidente', 1173669, 21, 86.4, 34.4, 'deocsa'], ['retalhuleu', 'Retalhuleu', 'Retalhuleu', 'suroccidente', 401613, 9, 50.9, 4.1, 'deocsa'],
    ['sacatepequez', 'Sacatepéquez', 'Antigua Guatemala', 'central', 426324, 16, 38.7, 2.5, 'eegsa'], ['san-marcos', 'San Marcos', 'San Marcos', 'suroccidente', 1271974, 30, 53.7, 6.9, 'deocsa'], ['santa-rosa', 'Santa Rosa', 'Cuilapa', 'suroriente', 471823, 14, 74, 16.2, 'deorsa'],
    ['solola', 'Sololá', 'Sololá', 'suroccidente', 507638, 19, 61.9, 8.8, 'deocsa'], ['suchitepequez', 'Suchitepéquez', 'Mazatenango', 'suroccidente', 646587, 21, 53.7, 7.7, 'deocsa'], ['totonicapan', 'Totonicapán', 'Totonicapán', 'suroccidente', 528065, 8, 62.1, 10.1, 'deocsa'],
    ['zacapa', 'Zacapa', 'Zacapa', 'nororiente', 283788, 11, 52.6, 13.5, 'deorsa']
  ].map(([id, nombre, capital, region, pob, mun, pobreza, extrema, luz]) => ({ id, nombre, capital, region, pob, mun, pobreza, extrema, luz, minimo: D.minimo.no[id === 'guatemala' ? 1 : 2][1] + D.bono, calcs: ['gt/salario-minimo', 'gt/factura-de-luz', 'gt/canasta-basica', 'gt/costo-viaje', 'gt/iusi'] }));
  const FUENTES = {
    pobreza: { t: 'INE: Encuesta Nacional de Condiciones de Vida (ENCOVI) 2023', url: 'https://www.ine.gob.gt/' },
    pob: { t: 'INE: proyecciones de población', url: 'https://www.ine.gob.gt/proyecciones/' }, minimo: F.minimo
  };
  C.zonas = C.zonas || {};
  C.zonas.gt = { REGIONES, PAIS, lista, por: Object.fromEntries(lista.map(p => [p.id, p])), FUENTES, LUZ: { eegsa: 'EEGSA', deocsa: 'Energuate (DEOCSA)', deorsa: 'Energuate (DEORSA)' } };
})();
