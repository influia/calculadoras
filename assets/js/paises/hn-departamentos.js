/* Honduras: datos de los 18 departamentos.
   pob: censo de 2013 (el de 2026 seguía en curso al cierre de esta revisión). mun: municipios, 298 en total. */
(function () {
  'use strict';
  const C = window.Calc;
  const REGIONES = {
    occidente: { nombre: 'Occidente', color: '#a5d6a0' }, norte: { nombre: 'Norte y Caribe', color: '#4fc1c6' }, centro: { nombre: 'Centro', color: '#ff9f6b' },
    oriente: { nombre: 'Oriente', color: '#8c9bff' }, sur: { nombre: 'Sur', color: '#f7e463' }
  };
  const lista = [
    ['atlantida', 'Atlántida', 'La Ceiba', 'norte', 4372, 436252, 8], ['choluteca', 'Choluteca', 'Choluteca', 'sur', 4397, 437618, 16], ['colon', 'Colón', 'Trujillo', 'norte', 8276, 309926, 10],
    ['comayagua', 'Comayagua', 'Comayagua', 'centro', 5120, 493466, 21], ['copan', 'Copán', 'Santa Rosa de Copán', 'occidente', 3239, 371057, 23], ['cortes', 'Cortés', 'San Pedro Sula', 'norte', 3911, 1562394, 12],
    ['el-paraiso', 'El Paraíso', 'Yuscarán', 'oriente', 7218, 455507, 19], ['francisco-morazan', 'Francisco Morazán', 'Tegucigalpa', 'centro', 8580, 1508906, 28], ['gracias-a-dios', 'Gracias a Dios', 'Puerto Lempira', 'oriente', 15876, 90765, 6],
    ['intibuca', 'Intibucá', 'La Esperanza', 'occidente', 3126, 232553, 17], ['islas-de-la-bahia', 'Islas de la Bahía', 'Roatán', 'norte', 229, 62557, 4], ['la-paz', 'La Paz', 'La Paz', 'centro', 2534, 198926, 19],
    ['lempira', 'Lempira', 'Gracias', 'occidente', 4285, 321179, 28], ['ocotepeque', 'Ocotepeque', 'Ocotepeque', 'occidente', 1630, 146030, 16], ['olancho', 'Olancho', 'Juticalpa', 'oriente', 24057, 520761, 23],
    ['santa-barbara', 'Santa Bárbara', 'Santa Bárbara', 'occidente', 5024, 421337, 28], ['valle', 'Valle', 'Nacaome', 'sur', 1665, 174511, 9], ['yoro', 'Yoro', 'Yoro', 'norte', 7781, 570595, 11]
  ].map(([id, nombre, capital, region, km, pob, mun]) => ({ id, nombre, capital, region, km, pob, mun, densidad: pob / km, calcs: ['hn/impuesto-vecinal', 'hn/bienes-inmuebles', 'hn/volumen-de-ventas', 'hn/llenar-el-tanque', 'hn/recibo-luz', 'hn/salario-minimo'] }));
  C.zonas = C.zonas || {};
  C.zonas.hn = { REGIONES, lista, por: Object.fromEntries(lista.map(p => [p.id, p])) };
})();
