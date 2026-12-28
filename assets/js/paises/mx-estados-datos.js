/* Lo que cambia en cada estado de México. Un valor que no pudimos confirmar en dos fuentes va en null y se muestra "a confirmar" */
(function () {
  'use strict';
  const C = window.Calc;
  const REGIONES = { norte: { nombre: 'Norte', color: '#2f7fb8' }, noroeste: { nombre: 'Noroeste', color: '#2a9d8f' }, occidente: { nombre: 'Occidente', color: '#b5657a' }, centro: { nombre: 'Centro', color: '#c07f2e' }, sur: { nombre: 'Sur y sureste', color: '#6f74c9' } };
  const FUENTES = {
    isn: [{ t: 'Impuesto sobre nóminas por estado, El Contribuyente', url: 'https://www.elcontribuyente.mx/impuesto-sobre-nominas/' }, { t: 'Tabla del ISN por estado 2026', url: 'https://praxiumconsultores.com/blog/tabla-isn-por-estado-2026' }],
    hos: [{ t: 'Impuesto sobre hospedaje por estado, El Contribuyente', url: 'https://www.elcontribuyente.mx/impuesto-sobre-hospedaje/' }, { t: 'Tasas de hospedaje 2026, J.A. Del Río', url: 'https://jadelrio.com/mx/es/blogs/tasas-actuales-del-impuesto-sobre-hospedaje-2026' }]
  };
  /* [id, nombre, abreviatura, región, capital, ISN %, hospedaje %, extras] · plat: tasa de hospedaje por plataformas · fr: frontera ("todo" o "parte") · ten: tenencia ("si" con subsidio, "no") */
  const L = [
    ['aguascalientes', 'Aguascalientes', 'Ags.', 'occidente', 'Aguascalientes', 2.95, null],
    ['baja-california', 'Baja California', 'BC', 'noroeste', 'Mexicali', 4.25, 5, { fr: 'todo' }],
    ['baja-california-sur', 'Baja California Sur', 'BCS', 'noroeste', 'La Paz', 3, null],
    ['campeche', 'Campeche', 'Camp.', 'sur', 'Campeche', 3, 2],
    ['chiapas', 'Chiapas', 'Chis.', 'sur', 'Tuxtla Gutiérrez', 3, null],
    ['chihuahua', 'Chihuahua', 'Chih.', 'norte', 'Chihuahua', 4, null, { fr: 'parte', ten: 'no' }],
    ['ciudad-de-mexico', 'Ciudad de México', 'CDMX', 'centro', 'Es la capital del país', 4, 3.5, { plat: 5, ten: 'si' }],
    ['coahuila', 'Coahuila', 'Coah.', 'norte', 'Saltillo', 3, 3, { fr: 'parte' }],
    ['colima', 'Colima', 'Col.', 'occidente', 'Colima', 3, null],
    ['durango', 'Durango', 'Dgo.', 'norte', 'Durango', 3, null],
    ['estado-de-mexico', 'Estado de México', 'Méx.', 'centro', 'Toluca', 3, 4, { ten: 'si' }],
    ['guanajuato', 'Guanajuato', 'Gto.', 'occidente', 'Guanajuato', 3, null],
    ['guerrero', 'Guerrero', 'Gro.', 'sur', 'Chilpancingo', 3, null],
    ['hidalgo', 'Hidalgo', 'Hgo.', 'centro', 'Pachuca', 3, 2.5],
    ['jalisco', 'Jalisco', 'Jal.', 'occidente', 'Guadalajara', 3, 4, { ten: 'no', isnNota: 'Los pagos asimilados a salarios pagan 5%.' }],
    ['michoacan', 'Michoacán', 'Mich.', 'occidente', 'Morelia', 3, null],
    ['morelos', 'Morelos', 'Mor.', 'centro', 'Cuernavaca', 3, null],
    ['nayarit', 'Nayarit', 'Nay.', 'occidente', 'Tepic', 3, null],
    ['nuevo-leon', 'Nuevo León', 'NL', 'norte', 'Monterrey', 3, 3, { fr: 'parte' }],
    ['oaxaca', 'Oaxaca', 'Oax.', 'sur', 'Oaxaca de Juárez', 3, 3, { plat: 5 }],
    ['puebla', 'Puebla', 'Pue.', 'centro', 'Puebla', 3, 3, { ten: 'si' }],
    ['queretaro', 'Querétaro', 'Qro.', 'centro', 'Querétaro', 3, null, { ten: 'si' }],
    ['quintana-roo', 'Quintana Roo', 'Q. Roo', 'sur', 'Chetumal', 4, 5, { plat: 6 }],
    ['san-luis-potosi', 'San Luis Potosí', 'SLP', 'norte', 'San Luis Potosí', 3, null],
    ['sinaloa', 'Sinaloa', 'Sin.', 'noroeste', 'Culiacán', 3, 3, { isnNota: 'Es progresivo, de 2.4% a 3%. Usamos el máximo.' }],
    ['sonora', 'Sonora', 'Son.', 'noroeste', 'Hermosillo', 3, 3, { fr: 'parte', ten: 'no' }],
    ['tabasco', 'Tabasco', 'Tab.', 'sur', 'Villahermosa', 3.5, null],
    ['tamaulipas', 'Tamaulipas', 'Tamps.', 'norte', 'Ciudad Victoria', 3, null, { fr: 'parte' }],
    ['tlaxcala', 'Tlaxcala', 'Tlax.', 'centro', 'Tlaxcala', 3, 2],
    ['veracruz', 'Veracruz', 'Ver.', 'sur', 'Xalapa', 3, null],
    ['yucatan', 'Yucatán', 'Yuc.', 'sur', 'Mérida', 3.75, 4.5],
    ['zacatecas', 'Zacatecas', 'Zac.', 'norte', 'Zacatecas', 3.5, null]
  ];
  const lista = L.map(([id, nombre, ab, region, capital, isn, hos, x]) => Object.assign({ id, nombre, ab, region, capital, isn, hos, calcs: ['mx/impuesto-nomina', ...(hos != null ? ['mx/impuesto-hospedaje'] : []), ...(id === 'ciudad-de-mexico' ? ['mx/isai-cdmx', 'mx/tenencia-cdmx'] : []), ...(x && x.fr ? ['mx/salario-minimo'] : [])] }, x));
  C.zonas = C.zonas || {};
  C.zonas.mx = { lista, por: Object.fromEntries(lista.map(p => [p.id, p])), REGIONES, FUENTES };
})();
