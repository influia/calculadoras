/* Honduras: cifras oficiales, textos de la interfaz y cuentas que comparten sus calculadoras.
   Las calculadoras están en hn-trabajo.js, hn-ihss.js, hn-impuestos.js, hn-negocios.js, hn-finanzas.js y hn-vida.js;
   lo que cambia por departamento, en hn-departamentos.js.
   Al actualizar una cifra, cambiar también REVISADO. ENERO: tabla del ISR, techo del IHSS, piso del RAP y seguro de depósitos; confirmar que
   los salarios mínimos de 2027 no cambiaron por la inflación de diciembre. CADA TRIMESTRE: luz (D.luz). CADA SEMANA: combustibles (D.galon).
   CADA MES: inflación, tasas y dólar. MAYO: bono educativo. JULIO: matrícula. */
(function () {
  'use strict';
  const C = window.Calc;
  const $f = (x, f) => C.fmt(x, f || 'dinero', 'hn');
  const n = (x, d = 2) => x.toLocaleString('es-HN', { maximumFractionDigits: d });
  const REVISADO = '2026-12-30';

  /* ---------- Cifras vigentes ---------- */
  const D = {
    /* Salario mínimo por mes desde el 1 de enero de 2027, Acuerdo SETRASS-233-2026: [clave, actividad, hasta 10, 11 a 50, 51 a 150, 151 o más] */
    minimos: [
      ['agro', 'Agricultura, ganadería y pesca', 10172.44, 10745.26, 12105.39, 13275.71],
      ['minas', 'Minas y canteras', 13897.45, 14338.86, 17385.66, 19919.96],
      ['industria', 'Industria manufacturera', 13641.28, 14537.06, 17625.99, 20195.35],
      ['energia', 'Electricidad, gas y agua', 14345.76, 14801.36, 17946.47, 20562.55],
      ['construccion', 'Construcción', 14089.59, 14537.06, 17625.99, 20195.35],
      ['comercio', 'Comercio', 14089.59, 14537.06, 17625.99, 20195.35],
      ['hoteles', 'Restaurantes y hoteles', 14089.58, 14537.06, 17459.80, 19449.24],
      ['transporte', 'Transporte y comunicaciones', 14217.70, 14669.21, 17786.23, 20378.92],
      ['finanzas', 'Bancos, seguros y servicios a empresas', 14473.83, 14933.53, 18106.71, 20746.12],
      ['servicios', 'Servicios personales, seguridad y limpieza', 13833.41, 14272.77, 17305.51, 19828.16],
      ['hospitales', 'Hospitales', 13833.41, 14272.77, 17097.67, 19222.78]
    ],
    minimos26: { agro: [9596.64, 10137.04, 11313.45, 12349.49], minas: [13110.80, 13527.23, 16248.28, 18530.19], industria: [12869.14, 13714.21, 16472.88, 18786.37], energia: [13533.74, 13963.55, 16772.40, 19127.95], construccion: [13292.06, 13714.21, 16472.88, 18786.37], comercio: [13292.06, 13714.21, 16472.88, 18786.37], hoteles: [13292.06, 13714.21, 16317.57, 18092.32], transporte: [13412.92, 13838.87, 16622.64, 18957.14], finanzas: [13654.55, 14088.24, 16922.16, 19298.72], servicios: [13050.39, 13464.88, 16173.38, 18444.80], hospitales: [13050.39, 13464.88, 15979.13, 17881.65] },
    techo: 11903.13, // tope del IHSS y piso del RAP
    em: 2.5, ivm: 2.5, emP: 5, ivmP: 3.5, riesgos: 0.2, rap: 1.5, reserva: 4, infop: 1, // la P es lo que pone el patrono
    /* ISR anual de 2026: [desde, impuesto acumulado, % sobre el excedente] */
    isr: [[0, 0, 0], [228324.32, 0, 15], [348154.10, 17974.47, 20], [809660.75, 110275.80, 25]], medicos: 40000,
    isrEmpresa: 25, isv: 15, isvAlto: 18, honorarios: 12.5, simplificado: 250000, tradicion: 1.5,
    tasa: { prestamo: 12.44, consumo: 20.11, casa: 11.91, plazo: 7.51, ahorro: 3, tarjeta: 48, tarjetaMin: 27.40, tarjetaMax: 51.05 }, // consumo: préstamos de hasta L 500,000. ahorro y tarjeta: valores de ejemplo
    dolar: [26.84, 26.98], // Banco Central, 24/12/2026: compra y venta
    fosede: 9632.92, inflacion: 6.61, canasta: 9100,
    /* Por galón, del 28/12/2026 al 3/1/2027: Tegucigalpa y San Pedro Sula */
    galon: { regular: ['Gasolina regular', 115.68, 111.04], superior: ['Gasolina súper', 129.43, 124.78], diesel: ['Diésel', 123.42, 118.74], kerosene: ['Kerosene', 108.82, 104.15], glp: ['Gas vehicular', 58.17, 54.16] },
    cilindro: [249.62, 228.47], galonHasta: '3 de enero de 2027',
    luz: { fijo: 59.52, tramos: [[50, 4.9706], [Infinity, 6.4680]] }, luzHasta: 'diciembre de 2026',
    luzNueva: { fijo: 59.8369, tramos: [[50, 4.0333], [150, 5.2520], [300, 6.3048], [500, 7.5682]] }
  };

  const F = {
    minimo: { t: 'Leyes.HN: salario mínimo 2026 y 2027', url: 'https://leyes.hn/salario-minimo' },
    acuerdo: { t: 'Acuerdo SETRASS-233-2026', url: 'https://www.tsc.gob.hn/web/leyes/Acuerdo-SETRASS-233-2026.pdf' },
    codigo: { t: 'Código del Trabajo de Honduras', url: 'https://es.wikisource.org/wiki/C%C3%B3digo_del_trabajo_de_Honduras' },
    prestaciones: { t: 'TopTrabajos: cálculo de prestaciones', url: 'https://www.toptrabajos.com/hn/blog/calculo-indemnizacion-honduras/' },
    prestaciones2: { t: 'Finiquito Justo: guía de prestaciones', url: 'https://finiquitojusto.com/guias-de-finiquito-y-liquidacion/honduras/calculadora-de-prestacione/' },
    extras: { t: 'Finiquito Justo: horas extra en Honduras', url: 'https://finiquitojusto.com/derechos-laborales/guia-horas-extra-honduras-2026/' },
    descuentos: { t: 'TuNota: salario mínimo 2027 después de las deducciones', url: 'https://www.tunota.com/economia/cuanto-quedara-salario-minimo-2027-tras-deducciones-ley-2026-12-28' },
    ihss: { t: 'PwC: cotizaciones del IHSS', url: 'https://www.pwc.com/ia/es/publicaciones/Noticias-Tax-Legal/Tax-and-legal-2025/cotizaciones-2025-IHSS.pdf' },
    rap: { t: 'BDS Asesores: techos y porcentajes del RAP 2026', url: 'https://publicaciones.bdsasesores.com/blog/actualizados-techos-y-porcentajes-del-rap-2026' },
    patrono: { t: 'Grupo ZH: obligaciones del patrono', url: 'https://grupozh.net/blog/contratar-primer-empleado-honduras' },
    isr: { t: 'Acuerdo SAR-01-2026: tabla progresiva', url: 'https://www.tsc.gob.hn/web/leyes/Acuerdo-SAR-01-2026.pdf' },
    ret: { t: 'Trámites Honduras: retención del ISR', url: 'https://tramiteshonduras.hn/impuestos-sar/retencion-isr-honduras/' },
    sar: { t: 'SAR: preguntas frecuentes', url: 'https://www.sar.gob.hn/faqs/' },
    leyIsr: { t: 'Ley del ISR, texto consolidado', url: 'https://leyes.hn/ley/isr-texto-consolidado-25-06-2018-25-1964' },
    vecinal: { t: 'TuNota: cómo se calcula el impuesto vecinal', url: 'https://www.tunota.com/economia/impuesto-vecinal-en-honduras-como-se-calcula-y-cuando-se-paga-2026-02-02' },
    volumen: { t: 'Grupo ZH: impuesto municipal sobre ventas', url: 'https://grupozh.net/calculadoras/impuesto-municipal' },
    municipal: { t: 'Reglamento de la Ley de Municipalidades', url: 'https://www.bvs.hn/Honduras/Leyes/Reglamento%20General%20de%20la%20Ley%20de%20Municipalidades.pdf' },
    vejez: { t: 'Televicentro: cuánto paga el IHSS por jubilación', url: 'https://www.televicentro.com/cuanto-paga-ihss-jubilacion-honduras-2026-08-20' },
    incapacidad: { t: 'Trámites Honduras: incapacidad temporal del IHSS', url: 'https://tramiteshonduras.hn/seguridad-social-jubilaciones/incapacidad-temporal-ihss/' },
    maternidad: { t: 'Hoy SV: licencia de maternidad en Honduras', url: 'https://hoysv.com/licencia-maternidad-honduras' },
    bono: { t: 'TuNota: bono educativo 2026', url: 'https://www.tunota.com/economia/tabla-bono-educativo-2026-honduras-como-cobrarlo-cantidad-recibir-2026-05-08' },
    casa: { t: 'O. Carpa: gastos de cierre en Honduras', url: 'https://ocarpa.net/%F0%9F%92%BC-gastos-de-cierre-e-impuestos-en-la-compra-venta-de-bienes-inmuebles-en-honduras/' },
    vivienda: { t: 'El Heraldo: RAP y Banhprovi, tasas y plazos', url: 'https://www.elheraldo.hn/elheraldoplus/fondos-rap-banhprovi-tasas-plazos-requisitos-prestamo-vivienda-BI30387314' },
    tasas: { t: 'Banco Central: tasas de operaciones nuevas', url: 'https://www.bch.hn/estadisticos/AM/LIBTASAS%20DE%20INTERES/Tasas%20de%20Inter%C3%A9s%20sobre%20Operaciones%20Nuevas%20Semanal.pdf' },
    credito: { t: 'La Prensa: tasas de los préstamos, julio de 2026', url: 'https://www.laprensa.hn/economia/dineroynegocios/honduras-bancos-tasa-interes-caida-economia-prestamos-MC31550682' },
    tarjeta: { t: 'El Heraldo: tasas de las tarjetas de crédito', url: 'https://www.elheraldo.hn/economia/cuanto-aumentaron-tasas-interes-para-tarjetas-credito-CL28986466' },
    inflacion: { t: 'Proceso Digital: inflación de noviembre de 2026', url: 'https://proceso.hn/inflacion-interanual-disminuyo-de-6-98-a-6-61-a-noviembre/' },
    dolar: { t: 'Proceso Digital: el dólar en diciembre de 2026', url: 'https://proceso.hn/lempira-se-aprecia-0-30-frente-al-dolar-en-diciembre-y-venta-cierra-bajo-l27/' },
    fosede: { t: 'Fosede: preguntas frecuentes', url: 'https://fosede.hn/preguntas-frecuentes/' },
    seguridad: { t: 'Banrural: tasa de seguridad', url: 'https://tuamigofinancierobanrural.com/wp-content/uploads/2024/06/Tasa_de_Seguridad.pdf' },
    combustibles: { t: 'TuNota: combustibles del 28 de diciembre al 3 de enero', url: 'https://www.tunota.com/economia/precios-de-los-combustibles-en-honduras-para-final-de-2026-e-inicio-de-2027-2026-12-26' },
    luz: { t: 'Trámites Honduras: la factura de la ENEE', url: 'https://tramiteshonduras.hn/servicios-publicos/leer-factura-enee-honduras/' },
    luzNueva: { t: 'El Heraldo: los cambios que propone la CREE', url: 'https://www.elheraldo.hn/economia/cuanto-pagaria-familia-hondurena-energia-electrica-nuevos-cambios-tarifarios-CP32972264' },
    matricula: { t: 'TuNota: matrícula vehicular 2027', url: 'https://www.tunota.com/honduras-hoy/calendario-de-matricula-vehicular-2027-en-honduras-2026-12-29' },
    matricula2: { t: 'Trámites Honduras: impuesto vehicular', url: 'https://tramiteshonduras.hn/vehiculos-conduccion/impuesto-vehicular-honduras/' },
    peaje: { t: 'El Heraldo: no hay aumento en el peaje de la CA-5', url: 'https://www.elheraldo.hn/honduras/gobierno-confirma-no-habra-aumento-peaje-covi-ninguna-categoria-honduras-ca-5-casetas-GO29507616' },
    canasta: { t: 'Hondudiario: canasta básica, diciembre de 2026', url: 'https://www.hondudiario.com/2026/12/22/canasta-basica-esta-conformada-por-30-productos-y-ronda-los-l-9100-aclara-eddy-ordonez/' },
    feriados: { t: 'Jibble: feriados de Honduras en 2027', url: 'https://www.jibble.io/es/recursos/calendario-feriados-honduras' }
  };

  /* ---------- Cuentas compartidas ---------- */
  const entero = x => Math.max(0, Math.floor(x || 0)), pos = x => Math.max(0, x || 0);
  const porTabla = (x, tabla) => { const [d, i, p] = tabla.slice().reverse().find(f => x > f[0]) || tabla[0]; return { x: i + pos(x - d) * p / 100, p }; };
  const isr = base => porTabla(base, D.isr);
  /* IHSS sobre el techo y RAP sobre lo que pasa del techo */
  const cargas = s => { const b = Math.min(s, D.techo), em = b * D.em / 100, ivm = b * D.ivm / 100, rap = pos(s - D.techo) * D.rap / 100; return { em, ivm, ihss: em + ivm, rap, x: em + ivm + rap }; };
  /* Sueldo mensual a lo que llega. Como en la tabla del SAR: sueldo del año menos los 40,000 de gastos médicos y educativos */
  const neto = s => { const c = cargas(s), i = isr(pos(s * 12 - D.medicos)), r = i.x / 12; return { s, ihss: c.ihss, rap: c.rap, cargas: c.x, isr: r, p: i.p, x: s - c.x - r }; };
  const bruto = x => { let a = x, b = x * 2 + 1; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (neto(m).x < x) a = m; else b = m; } return b; };
  const empresa = s => { const b = Math.min(s, D.techo), ihss = b * (D.emP + D.ivmP + D.riesgos) / 100, rap = pos(s - D.techo) * D.rap / 100, reserva = Math.min(s, 57896.16) * D.reserva / 100, infop = s * D.infop / 100; return { ihss, rap, reserva, infop, x: ihss + rap + reserva + infop }; };
  const diario = s => s / 30, hora = s => s / 240;

  const parse = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const mas = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
  const dias = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const fecha = d => d.toLocaleDateString('es-HN', { day: 'numeric', month: 'long', year: 'numeric' });
  /* Años completos y meses completos que sobran */
  const antiguedad = (a, b) => { let m = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth(); if (b.getDate() < a.getDate()) m--; m = Math.max(0, m); return { y: Math.floor(m / 12), m: m % 12, total: m }; };
  const tiempo = t => [t.y && `${t.y} ${t.y === 1 ? 'año' : 'años'}`, t.m && `${t.m} ${t.m === 1 ? 'mes' : 'meses'}`].filter(Boolean).join(' y ') || 'menos de un mes';

  /* Preaviso (artículo 116) en días y cesantía (artículo 120) en meses de salario; t viene de antiguedad() */
  const diasPreaviso = t => t.total > 24 ? 60 : t.total >= 12 ? 30 : t.total >= 6 ? 14 : t.total >= 3 ? 7 : 0;
  const mesesCesantia = (t, micro) => t.total < 3 ? 0 : t.total < 6 ? 10 / 30 : t.total < 12 ? 20 / 30 : Math.min(micro ? 15 : 25, t.total / 12);
  const vacacionesAnio = y => y >= 4 ? 20 : y === 3 ? 15 : y === 2 ? 12 : y === 1 ? 10 : 0;
  /* Base de las prestaciones: el sueldo con la parte de los dos aguinaldos */
  const base = s => s * 14 / 12;
  const proporcion = (a, b, mes) => { const i = new Date(b.getFullYear() - (b.getMonth() < mes ? 1 : 0), mes, 1), d = a > i ? a : i; return Math.min(1, (dias(d, b) + 1) / 365); };
  /* Lo que corresponde siempre que termina el contrato */
  const pendientes = (s, a, b, falta) => { const t = antiguedad(a, b), dv = vacacionesAnio(t.y + 1) * t.m / 12 + pos(falta); return { t, dv, vac: diario(s) * dv, trece: s * proporcion(a, b, 0), catorce: s * proporcion(a, b, 6) }; };
  const luz = (k, T = D.luz) => { let a = 0, s = 0; for (const [h, p] of T.tramos) { s += pos(Math.min(k, h) - a) * p; a = h; } return { f: T.fijo, e: s, x: s + T.fijo }; };

  const pago = (pv, i, k) => i ? pv * i / (1 - Math.pow(1 + i, -k)) : pv / k;
  const mensual = t => pos(t) / 1200; // la tasa anual de los bancos es nominal
  function tasaDe(pv, pmt, k) { let a = 0, b = 2; for (let j = 0; j < 80; j++) { const m = (a + b) / 2; if (pago(pv, m, k) > pmt) b = m; else a = m; } return a; }
  const alAnio = i => (Math.pow(1 + i, 12) - 1) * 100;


  const pascua = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, j = c >> 2, k = c % 4, m = Math.floor((a + 11 * h) / 319), r = (2 * e + 2 * j - k - h + m + 32) % 7, mes = Math.floor((h - m + r + 90) / 25), dia = (h - m + r + mes + 19) % 32; return new Date(y, mes - 1, dia); };
  /* El feriado morazánico junta el 3, el 12 y el 21 de octubre: miércoles a sábado de la primera semana completa */
  const feriados = y => {
    const p = pascua(y), f = (m, d) => new Date(y, m, d); let w = f(9, 1); while (w.getDay() !== 3) w = mas(w, 1);
    return [[f(0, 1), 'Año Nuevo'], [mas(p, -3), 'Jueves Santo'], [mas(p, -2), 'Viernes Santo'], [mas(p, -1), 'Sábado Santo'], [f(3, 14), 'Día de las Américas'], [f(4, 1), 'Día del Trabajo'], [f(8, 15), 'Independencia'], [w, 'Feriado morazánico, desde el mediodía'], [mas(w, 1), 'Feriado morazánico'], [mas(w, 2), 'Feriado morazánico'], [mas(w, 3), 'Feriado morazánico, hasta el mediodía'], [f(11, 25), 'Navidad']].sort((q, r) => q[0] - r[0]);
  };
  const habil = d => { const f = feriados(d.getFullYear()).map(x => +x[0]); while (d.getDay() % 6 === 0 || f.includes(+d)) d = mas(d, 1); return d; };

  /* ---------- Armado de las calculadoras ---------- */
  const error = t => ({ error: t });
  /* salida(rótulo, valor, filas, explicación, { f, u, barra, ranking, html }) */
  const salida = (l, v, filas, explicacion, o = {}) => {
    const fs = (filas || []).filter(Boolean).map(f => ({ l: f[0], v: f[1], f: f[2], u: f[3] }));
    if ([v, ...fs.map(f => f.v)].some(x => typeof x === 'number' && !isFinite(x))) return error('Revisá los datos: falta completar algún campo.');
    return { principal: { l, v, f: o.f, u: o.u }, filas: fs, explicacion: [].concat(explicacion).filter(Boolean), barra: o.barra && o.barra.map(([l, v, c]) => ({ l, v, c })), ranking: o.ranking, html: o.html };
  };
  /* Lo que la frase no dice llega como null y pisaría el valor inicial con un cero: se descarta */
  const sinNulos = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v != null));
  const R = d => C.registrar(Object.assign({ pais: 'hn', actualizado: REVISADO, fuentesTitulo: 'Fuentes' }, d, d.desdeTexto && { desdeTexto: h => sinNulos(d.desdeTexto(h)) }));
  const campo = tipo => (id, label, valor, nota) => ({ id, label, tipo, valor, nota });
  const din = campo('dinero'), pct = campo('pct'), dt = campo('fecha'), txt = campo('texto');
  const num = (id, label, valor, u, nota) => ({ id, label, tipo: 'num', valor, u, nota });
  const op = (id, label, valor, opciones, nota) => ({ id, label, tipo: 'opciones', valor, opciones, nota });
  const siNo = (id, label, valor, nota) => op(id, label, valor || 'no', [['no', 'No'], ['si', 'Sí']], nota);
  const COR = { a: '#4fc1c6', b: '#e8452c', c: '#f7e463', d: '#8c9bff', e: '#ff9f6b' };
  const primero = h => h.montos[0];
  const proxDia = (dia, meses) => hoy => { for (let k = 0; k < 24; k++) { const d = new Date(hoy.getFullYear(), hoy.getMonth() + k, dia); if (meses && !meses.includes(d.getMonth() + 1)) continue; if (d >= hoy) return d; } return null; };


  C.datosPais('hn', {
    datos: D,
    dolar: { local: 'Lempiras', tipos: [], ejemplo: '26.98' }, // se escribe a mano
    temas: 'sueldo neto, prestaciones, aguinaldo, catorceavo, vacaciones, ISV, ISR, IHSS, RAP, luz, gasolina, matrícula',
    /* Las generales traen montos en pesos argentinos: 1.000.000 pasa a 20,000 lempiras */
    escalaMontos: 0.02,
    valoresGenerales: {
      'general/interes-compuesto': { tasa: 7.5 }, 'general/interes-simple': { tasa: 7.5 }, 'general/prestamo': { tna: 20 }, 'general/plazo-fijo': { tna: 7.5 },
      'general/conversor-tasas': { tna: 20 }, 'general/inflacion-acumulada': { mensual: 0.5 }, 'general/poder-adquisitivo': { inf: 6.6 },
      'general/cuotas-o-contado': { inf: 0.5 }, 'general/ahorro-objetivo': { tasa: 7.5 }, 'general/sistema-aleman': { tna: 12 },
      'general/tarjeta-pago-minimo': { tna: 48, iva: 0 }, 'general/recargo-tarjeta': { com: 4, iva: 0 }, 'general/crecimiento-ventas': { inf: 6.6 }, 'general/ganancia-por-venta': { imp: 0 },
      'general/costo-viaje': { precio: 30.5 }, 'general/rendimiento-auto': { precio: 30.5 }, 'general/consumo-electrico': { precio: 6.5 }
    },
    ejemplos: ['cuánto me queda de 25,000', 'me despidieron y ganaba 18,000', 'ISV de 1,500', 'aguinaldo de un sueldo de 16,000', 'recibo de luz de 200 kWh', 'préstamo de 100,000 a 36 meses'],
    perfiles: {
      empleado: { nombre: 'Trabajo en una empresa', calcs: ['hn/sueldo-neto', 'hn/aguinaldo', 'hn/catorceavo', 'hn/prestaciones-laborales', 'hn/vacaciones', 'hn/horas-extra', 'hn/isr-empleado', 'hn/renuncia'] },
      independiente: { nombre: 'Trabajo por mi cuenta', calcs: ['hn/honorarios', 'hn/isr-independiente', 'hn/pagos-a-cuenta', 'hn/isv', 'hn/tarifa-freelance', 'hn/impuesto-vecinal'] },
      negocio: { nombre: 'Tengo un negocio', calcs: ['hn/precio-de-venta', 'hn/isv-por-pagar', 'hn/volumen-de-ventas', 'hn/costo-empleado', 'hn/punto-de-equilibrio', 'hn/ganancia-pulperia'] },
      jubilado: { nombre: 'Me quiero jubilar', calcs: ['hn/pension-ihss', 'hn/edad-jubilacion', 'hn/descuentos-tercera-edad', 'hn/ahorro-retiro'] },
      familia: { nombre: 'Administro mi casa', calcs: ['hn/recibo-luz', 'hn/presupuesto', 'hn/remesas', 'hn/canasta-basica', 'hn/chimbo-de-gas', 'hn/bono-educativo'] },
      casa: { nombre: 'Alquilo o quiero mi casa', calcs: ['hn/prestamo-vivienda', 'hn/banhprovi-o-rap', 'hn/cuanto-me-prestan', 'hn/gastos-compra-casa', 'hn/bienes-inmuebles', 'hn/alquilar-o-comprar'] }
    },
    /* Franja de la portada: novedades con fecha de salida, para que no queden viejas */
    avisos: hoy => [
      ['2027-01-31', 'Salario mínimo: rigen los montos de 2027', 'hn/salario-minimo.html'],
      ['2027-01-31', 'Impuesto vecinal: 10% menos si pagás en enero', 'hn/impuesto-vecinal.html'],
      ['2027-04-30', 'La renta de 2026 se declara hasta el 30 de abril', 'hn/isr-independiente.html'],
      ['2027-05-31', 'Impuesto vecinal: se paga hasta el 31 de mayo', 'hn/impuesto-vecinal.html'],
      ['2027-06-30', 'El catorceavo se paga en junio', 'hn/catorceavo.html'],
      ['2027-10-09', 'Feriado morazánico: del 6 al 9 de octubre', 'hn/feriados.html'],
      ['2027-12-20', 'Aguinaldo: calculá cuánto te toca en diciembre', 'hn/aguinaldo.html']
    ].filter(a => hoy <= parse(a[0])).map(([, texto, url]) => ({ texto, url })),
    vencimientos: [
      { perfiles: ['independiente', 'negocio'], titulo: 'ISV y retenciones', detalle: 'Se declaran y se pagan hasta el día 10 de cada mes.', proxima: proxDia(10) },
      { perfiles: ['independiente', 'negocio'], titulo: 'Declaración de la renta', detalle: 'Hasta el 30 de abril.', proxima: proxDia(30, [4]) },
      { perfiles: ['independiente', 'negocio'], titulo: 'Pagos a cuenta del ISR', detalle: 'Fin de junio, septiembre y diciembre.', proxima: proxDia(30, [6, 9, 12]) },
      { perfiles: ['empleado', 'independiente'], titulo: 'Impuesto vecinal', detalle: 'Se paga hasta el 31 de mayo.', proxima: proxDia(31, [5]) },
      { perfiles: ['empleado'], titulo: 'Catorceavo', detalle: 'Se paga en junio.', proxima: proxDia(30, [6]) },
      { perfiles: ['empleado'], titulo: 'Aguinaldo', detalle: 'Se paga en diciembre.', proxima: proxDia(20, [12]) },
      { perfiles: ['casa'], titulo: 'Bienes inmuebles', detalle: 'Se paga en agosto. Confirmá la fecha en tu alcaldía.', proxima: proxDia(31, [8]) }
    ],
    util: { $f, n, D, F, REVISADO, entero, pos, porTabla, isr, cargas, neto, bruto, empresa, diario, hora, parse, mas, dias, fecha, antiguedad, tiempo, diasPreaviso, mesesCesantia, vacacionesAnio, base, proporcion, pendientes, luz, pago, mensual, tasaDe, alAnio, feriados, habil, error, salida, R, din, pct, dt, txt, num, op, siNo, COR, primero }
  });

  /* ---------- Textos de la interfaz ---------- */
  const ES = C.textos.es;
  C.textos.hn = Object.assign({}, ES, {
    locale: 'es-HN',
    bienvenida: `<h1>Calculadoras de sueldo, prestaciones, impuestos y finanzas en Honduras</h1>
          <p class="lead">Cifras con fecha y fuente, el resultado explicado en palabras simples y escenarios para comparar antes de decidir.</p>`,
    cats: { jubilacion: 'IHSS, RAP y jubilación', impuestos: 'Impuestos y SAR', hogar: 'Casa, carro y servicios', utiles: 'Trámites y ayudas', dolar: 'Dólar y remesas' },
    menu: z => [['hn/index.html#todas', 'Calculadoras'], ...(z ? [[z.url, z.nombre]] : []), ['hn/perfil.html', 'Mi perfil']],
    pieMenu: [['hn/index.html', 'Calculadoras de Honduras'], ['hn/departamentos.html', 'Mapa de departamentos'], ['como-calculamos.html', 'Cómo calculamos'], ['acerca.html', 'Quiénes somos'], ['contacto.html', 'Contacto'], ['privacidad.html', 'Privacidad y cookies']],
    consejos: Object.assign({}, ES.consejos, {
      impuestos: 'para decisiones importantes consultá con un contador o con el SAR', trabajo: 'ante un despido o un reclamo consultá con la Secretaría de Trabajo o un abogado laboral', jubilacion: 'antes de iniciar un trámite confirmá tus cotizaciones con el IHSS o el RAP',
      finanzas: 'antes de invertir o endeudarte, revisá las condiciones finales con la institución', negocios: 'compará los números con los de tu negocio antes de decidir', hogar: 'confirmá los valores finales antes de pagar', dolar: 'los precios cambian durante el día, así que confirmalos con tu banco', otro: 'confirmá los datos en la institución antes de decidir'
    }),
    buscarEj: 'Ej.: aguinaldo, prestaciones, ISV, IHSS, matrícula…',
    mostrando: () => 'Las de Honduras usan reglas y cifras hondureñas. Las de matemática, salud, conversiones y ahorro sirven en cualquier país.'
  });
})();
