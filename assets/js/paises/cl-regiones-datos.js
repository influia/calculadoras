/* Lo que cambia en cada región de Chile: ingresos y desempleo (INE), vacaciones, feriados y hora. */
(function () {
  'use strict';
  const C = window.Calc;
  const REGIONES = { norte: { nombre: 'Norte Grande', color: '#c07f2e' }, chico: { nombre: 'Norte Chico', color: '#b5657a' }, centro: { nombre: 'Zona Central', color: '#2f7fb8' }, sur: { nombre: 'Zona Sur', color: '#2a9d8f' }, austral: { nombre: 'Zona Austral', color: '#6b63b5' } };
  const FUENTES = {
    ingresos: [{ t: 'INE: Encuesta Suplementaria de Ingresos 2025', url: 'https://www.ine.gob.cl/sala-de-prensa/prensa/general/noticia/2026/07/14/la-mitad-de-las-personas-ocupadas-en-chile-percibieron-ingresos-menores-o-iguales-a-$680.000-en-2025' }, { t: 'Seremi de Desarrollo Social: ingreso medio por región (cuadro 1)', url: 'https://nubeinversiones.cl/webnube/wp-content/uploads/2026/07/DOCUMENTO-INGRESOS-DEL-TRABAJO-RMS-ESI-2015-2025.pdf' }],
    desempleo: [{ t: 'Desempleo por región del INE, agosto a octubre de 2026 (ProgramBI)', url: 'https://programbi.com/datos/desempleo' }]
  };
  /* [id, nombre, rótulo del mapa, zona, capital, ingreso medio mensual 2025 (pesos de octubre), desempleo ago-oct 2026 %, extras]
     vac: 20 días hábiles de vacaciones ("todo" o "Palena") · fer: feriado propio · hora: horario distinto al del continente */
  const L = [
    ['arica-y-parinacota', 'Arica y Parinacota', 'Arica', 'norte', 'Arica', 764847, 6.7, { fer: '7 de junio, Asalto y Toma del Morro de Arica' }],
    ['tarapaca', 'Tarapacá', 'Tarapacá', 'norte', 'Iquique', 884864, 8.2],
    ['antofagasta', 'Antofagasta', 'Antofagasta', 'norte', 'Antofagasta', 1196754, 7],
    ['atacama', 'Atacama', 'Atacama', 'chico', 'Copiapó', 882616, 9.1],
    ['coquimbo', 'Coquimbo', 'Coquimbo', 'chico', 'La Serena', 832035, 9],
    ['valparaiso', 'Valparaíso', 'Valparaíso', 'centro', 'Valparaíso', 869610, 9.8],
    ['metropolitana', 'Metropolitana de Santiago', 'RM', 'centro', 'Santiago', 1102043, 10.5],
    ['ohiggins', "O'Higgins", "O'Higgins", 'centro', 'Rancagua', 789001, 11.3],
    ['maule', 'Maule', 'Maule', 'centro', 'Talca', 731831, 10.9],
    ['nuble', 'Ñuble', 'Ñuble', 'sur', 'Chillán', 763668, 11.6, { fer: "20 de agosto, natalicio de Bernardo O'Higgins (solo en Chillán y Chillán Viejo)" }],
    ['biobio', 'Biobío', 'Biobío', 'sur', 'Concepción', 859155, 10.6],
    ['araucania', 'La Araucanía', 'Araucanía', 'sur', 'Temuco', 729127, 9.4],
    ['los-rios', 'Los Ríos', 'Los Ríos', 'sur', 'Valdivia', 860872, 9.9],
    ['los-lagos', 'Los Lagos', 'Los Lagos', 'sur', 'Puerto Montt', 803784, 7.8, { vac: 'Palena' }],
    ['aysen', 'Aysén', 'Aysén', 'austral', 'Coyhaique', 1046075, 4.5, { vac: 'todo', hora: 1 }],
    ['magallanes', 'Magallanes y la Antártica Chilena', 'Magallanes', 'austral', 'Punta Arenas', 1074556, 6.8, { vac: 'todo', hora: 1 }]
  ];
  const lista = L.map(([id, nombre, ab, region, capital, ing, des, x]) => Object.assign({ id, nombre, ab, region, capital, ing, des, calcs: ['cl/ingreso-en-tu-region', 'cl/vacaciones', 'cl/dias-habiles'] }, x));
  C.zonas = C.zonas || {};
  C.zonas.cl = { lista, por: Object.fromEntries(lista.map(p => [p.id, p])), REGIONES, FUENTES, PAIS: { ing: 962945, mediana: 680000, des: 10 } };
})();
