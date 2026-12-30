/* Panamá: cifras oficiales, textos de la interfaz y cuentas que comparten sus calculadoras.
   Las calculadoras están en pa-trabajo.js, pa-css.js, pa-impuestos.js, pa-negocios.js, pa-finanzas.js y pa-casa.js;
   lo que cambia por provincia o comarca, en pa-provincias.js. Los montos van en balboas: un balboa vale un dólar.
   Al actualizar una cifra, cambiar también REVISADO. CADA 14 DÍAS (viernes): combustibles. ENERO, ABRIL O MAYO Y SEPTIEMBRE: luz (ASEP).
   CADA MES: canasta e inflación. CADA SEMESTRE: tasas. 1 DE MARZO DE 2027 Y DE 2029: sube la cuota de la empresa a la CSS (ya está en D.patronal).
   ENERO DE 2028: salario mínimo. DICIEMBRE: feriados y calendario de la declaración. */
(function () {
  'use strict';
  const C = window.Calc;
  const $f = (x, f) => C.fmt(x, f || 'dinero', 'pa');
  const n = (x, d = 2) => x.toLocaleString('es-PA', { maximumFractionDigits: d });
  const REVISADO = '2026-12-30';

  /* ---------- Cifras vigentes ---------- */
  const D = {
    css: 9.75, educativo: 1.25, cssDecimo: 7.25, educativoEmpresa: 1.5, decimoEmpresa: 10.75,
    patronal: [['2027-03-01', 13.25], ['2029-03-01', 14.25], ['9999-12-31', 15.25]], // Ley 462: [hasta antes de, %]
    riesgos: 1.5, independiente: 9.36, saludVoluntaria: 8.5, saludBase: 800,
    /* Decreto Ejecutivo 13 de 2025, desde el 16 de enero de 2026: [actividad, región 1, región 2], por hora */
    minimo: {
      comP: ['Comercio, empresa pequeña (hasta 10 personas)', 2.37, 1.99], comG: ['Comercio, 11 personas o más', 3.02, 2.48], sup: ['Supermercados con 5 sucursales o más', 3.09, 2.54],
      resP: ['Restaurante, empresa pequeña', 2.32, 1.95], resG: ['Restaurante, 11 personas o más', 3.09, 2.54], hotP: ['Hotel, empresa pequeña', 2.38, 1.98], hotG: ['Hotel, 11 personas o más', 2.96, 2.43], bar: ['Discotecas, bares y salas de juego', 3.40, 3.40],
      con: ['Construcción', 3.51, 3.30], manP: ['Fábrica, hasta 15 personas', 2.32, 1.95], manG: ['Fábrica, 16 personas o más', 3.13, 2.58], agrP: ['Campo, empresa pequeña', 1.64, 1.64], agrG: ['Campo, empresa grande', 2.10, 2.10], pes: ['Pesca industrial', 2.65, 2.65],
      tra: ['Transporte', 3.16, 2.61], luz: ['Electricidad, gas y agua', 3.50, 3.50], info: ['Información y comunicación', 3.16, 3.16], fin: ['Bancos, financieras y seguros', 3.58, 3.58], inm: ['Inmobiliarias', 3.47, 3.47], pro: ['Servicios profesionales', 3.02, 3.02], abo: ['Oficinas de abogados', 3.70, 3.70],
      ens: ['Enseñanza, personal administrativo', 3.09, 2.52], sal: ['Clínicas y hospitales', 3.54, 2.66], soc: ['Otros servicios de salud y sociales', 3.22, 2.64], gim: ['Gimnasios', 3.43, 3.43], spa: ['Spas', 3.43, 2.57], otr: ['Otros servicios', 3.12, 2.55], ong: ['Organizaciones sin fines de lucro', 2.98, 2.45]
    },
    domestico: [350, 320],
    /* [desde, impuesto acumulado, % sobre el excedente] */
    renta: [[0, 0, 0], [11000, 0, 15], [50000, 5850, 25]],
    representacion: [[0, 0, 10], [25000, 2500, 15]],
    pymeJuridica: [[11000, 7.5], [36000, 10], [90000, 12.5], [150000, 15], [350000, 20], [500000, 22.5]], pymeNatural: [[11000, 0], [36000, 7.5], [90000, 10], [150000, 12.5], [350000, 17.5], [500000, 22.5]],
    itbms: 7, principal: [[0, 0, 0], [120000, 0, 0.5], [700000, 2900, 0.7]], inmueble: [[0, 0, 0], [30000, 0, 0.6], [250000, 1320, 0.8], [500000, 3320, 1]],
    /* Ley 481: [valor hasta, años, tramo de la tasa que cubre el Estado] */
    preferencial: { 1: [[50000, 8, 5], [80000, 7, 4.5], [120000, 7, 4]], 2: [[50000, 8, 5.5], [80000, 8, 5.5], [120000, 7, 4]] },
    /* Superintendencia de Bancos, junio de 2026 */
    tasa: { tarjeta: 22.24, personal: 8.95, auto: 7.86, vivienda: 6.22 }, plazo: { 6: 3.41, 12: 4.60 },
    /* ASEP, del 1 de septiembre al 31 de diciembre de 2026, antes de subsidios: [cargo fijo con los primeros 10 kWh, 11 a 300, 301 a 750, más de 750] */
    luz: { edemet: ['EDEMET (Naturgy)', 3.17, .17624, .23177, .25027], ensa: ['ENSA', 2.76, .17737, .24666, .27005], edechi: ['EDECHI (Naturgy)', 3.04, .19175, .25341, .27486] },
    /* Lo que se pagó en promedio en enero de 2026, ya con subsidio, por kWh */
    luzReal: { edemet: [.1275, .1790, .2789], ensa: [.1085, .1918, .2310], edechi: [.0941, .1231, .1637] },
    /* IDAAN: [consumo mínimo m³, agua, alcantarillado] y precio por m³ extra [hasta, agua, alcantarillado] */
    agua: { pc: ['Panamá y Colón', 30, 6.40, 1.52], int: ['Ciudades del interior', 30, 5.68, 1.52], esp: ['Tarifa especial', 23, 4.26, 0.66] }, aguaExtra: [[41, .21, .05], [60, .36, .10], [78, .40, .13], [116, .43, .13], [Infinity, .44, .13]],
    /* Secretaría de Energía, precio máximo por litro [95, 91, diésel] */
    gasolina: { ciudad: ['Ciudad de Panamá y Colón', 1.123, 1.009, 1.086], oeste: ['Arraiján y La Chorrera', 1.125, 1.012, 1.088], anton: ['Antón', 1.128, 1.014, 1.091], central: ['Penonomé, Aguadulce y Divisa', 1.131, 1.017, 1.094], azuero: ['Chitré y Santiago', 1.136, 1.022, 1.099], tablas: ['Las Tablas', 1.139, 1.025, 1.102], david: ['David', 1.144, 1.030, 1.107], boquete: ['Frontera y Boquete', 1.147, 1.033, 1.110], volcan: ['Volcán', 1.149, 1.036, 1.112], cerro: ['Cerro Punta', 1.152, 1.038, 1.115], armuelles: ['Puerto Armuelles', 1.154, 1.041, 1.117], changuinola: ['Changuinola', 1.173, 1.059, 1.136] }, gasolinaHasta: '8 de enero de 2027', gasolinaVence: '2027-01-08', galon: 3.785412,
    canasta: { super: 313.20, rutas: 368.20 }, inflacion: 2.8, inflacionMes: -0.5, // canasta: diciembre de 2026; inflación: noviembre
    pensionMin: 265, pensionMax: 1500
  };

  const F = {
    minimo: { t: 'La Prensa: salario mínimo 2026 en Panamá', url: 'https://www.prensa.com/economia/salario-minimo-2026-en-panama-estas-son-las-nuevas-tarifas-por-actividad-y-region/' },
    minimoEY: { t: 'EY: nuevas tasas de salario mínimo', url: 'https://www.ey.com/es_ce/technical/tax/tax-alerts/panama-salario-minimo-2026' },
    minimoAct: { t: 'Alegra: salario mínimo por actividad', url: 'https://blog.alegra.com/panama/salario-minimo-panama/' },
    css: { t: 'ISSA: seguridad social de Panamá', url: 'https://www.issa.int/sites/default/files/documents/2026-09/Panam%C3%A1.pdf' },
    cuota: { t: 'TVN: cuota de la empresa con la Ley 462', url: 'https://www.tvn-2.com/nacionales/reformas-a-la-css-aumento-escalonado-cuota-patronal-caja-de-seguro-social_1_2182102.html' },
    prestaciones: { t: 'MITRADEL: boletín de prestaciones laborales', url: 'https://mitradel.gob.pa/wp-content/uploads/2019/12/BOLETIN-DE-PRESTACIONES-LABORALES.docx' },
    decimo: { t: 'La Estrella: cómo calcular el décimo', url: 'https://www.laestrella.com.pa/economia/como-calcular-el-decimo-tercer-mes-en-panama-guia-y-ejemplos-BP21487372' },
    decimoAl: { t: 'Alegra: décimo tercer mes', url: 'https://blog.alegra.com/panama/decimo-tercer-mes-panama/' },
    extras: { t: 'Jibble: horas extras en Panamá', url: 'https://www.jibble.io/es/legislacion-laboral/panama/horas-extras' },
    descuentos: { t: 'FiniquitoJusto: descuentos legales', url: 'https://finiquitojusto.com/?p=4215' },
    codigo: { t: 'Código de Trabajo', url: 'https://panama.justia.com/federales/codigos/codigo-de-trabajo/gdoc' },
    planilla: { t: 'BDO: impuesto sobre la renta en planilla', url: 'https://www.bdo.com.pa/getattachment/0075cacb-c358-49c1-a7c1-740cba842d7a/Deducciones-de-Impuesto-sobre-la-Renta-por-Pagos-de-Planilla-en-Panama.pdf?lang=es-PA' },
    representacion: { t: 'NóminaHQ: gastos de representación', url: 'https://nominahq.cloud/guias/gastos-de-representacion' },
    dgi: { t: 'Dirección General de Ingresos', url: 'https://dgi.mef.gob.pa/' },
    itbms: { t: 'DGI: preguntas sobre el ITBMS', url: 'https://dgi.mef.gob.pa/Preguntas/ITBMS' },
    retencion: { t: 'DGI: agentes de retención del ITBMS', url: 'https://dgi.mef.gob.pa/ITBMS/agente' },
    unica: { t: 'Contador Panamá: tasa única', url: 'https://contadorpanamacpa.com/noticias/tasa-unica-en-panama-guia-para-evitar-sanciones/' },
    bancos: { t: 'Superintendencia de Bancos: informe del primer semestre de 2026', url: 'https://www.superbancos.gob.pa/documentos/financiera_y_estadistica/estudios/IEF-I-Semestre-2026.pdf' },
    feci: { t: 'BAC: tarifas de préstamos, julio de 2026', url: 'https://www.baccredomatic.com/sites/default/files/2026-07/PAN_Tarifas_Prestamos_JUL2026.pdf' },
    asep: { t: 'ASEP: tarifas de electricidad', url: 'https://asep.gob.pa/' },
    idaan: { t: 'ASEP: tarifas de agua del IDAAN', url: 'https://asep.gob.pa/wp-content/uploads/agua/tarifas/tarifa_1_IDAAN.pdf' },
    gasolina: { t: 'La Estrella: precios de combustible desde el 25 de diciembre', url: 'https://www.laestrella.com.pa/panama/nacional/combustibles-bajan-de-precio-en-panama-asi-quedaran-la-gasolina-y-el-diesel-desde-el-25-de-diciembre-CO28155623' },
    energia: { t: 'Secretaría Nacional de Energía', url: 'https://www.energia.gob.pa/' },
    acodeco: { t: 'Acodeco: estadísticas de precios', url: 'https://www.acodeco.gob.pa/estadistica-precio/' },
    inec: { t: 'INEC de Panamá', url: 'https://www.inec.gob.pa/' },
    subsidio: { t: 'ASEP: tarifas y subsidios de enero a junio de 2026', url: 'https://asep.gob.pa/wp-content/uploads/electricidad/foro_tarifas/te_ene-jun_2026.pdf' },
    inmueble: { t: 'DGI: impuesto de inmueble', url: 'https://dgi.mef.gob.pa/INM/INM' },
    ley546: { t: 'Ley 546 de 2026', url: 'https://cdn.corprensa.com/la-prensa/uploads/2026/08/31/Ley 546 2026 mod ITBI.pdf'.replace(/ /g, '%20') },
    preferencial: { t: 'KPMG: régimen de interés preferencial', url: 'https://kpmg.com/pa/es/insights/2025/10/ci-actualizacion-regimen-intereses-hipotecarios.html' },
    pyme: { t: 'Deloitte: régimen especial de mipymes', url: 'https://www2.deloitte.com/content/dam/Deloitte/pa/Documents/tax/taxnews/2020/Special-Regime-applicable-to-Pymes-Dec2020.pdf' },
    deloitte: { t: 'Deloitte: impuestos de Panamá 2026', url: 'https://www.deloitte.com/content/dam/assets-shared/docs/services/tax/2026/dttl-tax-panamahighlights-2026.pdf' },
    kpmg: { t: 'KPMG: invertir en Panamá 2026', url: 'https://assets.kpmg.com/content/dam/kpmgsites/pa/pdf/Panama-ES-Investment-2026.pdf' },
    jubilados: { t: 'La Estrella: descuentos de jubilados en 2026', url: 'https://www.laestrella.com.pa/panama/nacional/jubilados-y-pensionados-en-panama-todos-los-descuentos-que-puedes-exigir-por-ley-en-2026-JC21549189' },
    placa: { t: 'Telemetro: placas y calcomanías 2026', url: 'https://www.telemetro.com/nacionales/placas-y-calcomanias-enero-abril-2026-ya-estan-disponibles-panama-conoce-los-requisitos-n6090463' },
    multas: { t: 'La Estrella: infracciones de tránsito más aplicadas', url: 'https://www.laestrella.com.pa/panama/nacional/boletas-de-transito-disminuyen-en-2025-estas-fueron-las-infracciones-mas-aplicadas-NK18749026' },
    alcohol: { t: 'ePrezto: multa por alcoholemia', url: 'https://blog.eprezto.com/multa-por-alcoholemia' },
    licencia: { t: 'La Estrella: costos de la licencia de conducir', url: 'https://www.laestrella.com.pa/panama/informacion-util/licencia-de-conducir-en-panama-costos-tipos-y-funciones-segun-sertracen-KC16637519' },
    cedula: { t: 'La Estrella: renovación y duplicado de cédula', url: 'https://www.laestrella.com.pa/panama/informacion-util/renovacion-y-duplicado-de-cedula-en-panama-tribunal-electoral-detalla-requisitos-y-costos-GH17010600' },
    pasaporte: { t: 'La Estrella: pasaporte panameño', url: 'https://www.laestrella.com.pa/panama/informacion-util/pasaporte-panameno-requisitos-costos-y-tiempos-de-entrega-GO19063014' },
    feriados: { t: 'Telemetro: días de descanso obligatorio de 2027', url: 'https://www.telemetro.com/nacionales/dias-descanso-obligatorio-panama-2027-calendario-completo-y-fines-semana-largos-n6102306' },
    paseu: { t: 'La Prensa: montos del PASE-U 2026', url: 'https://www.prensa.com/sociedad/ifarhu-planifica-el-primer-pago-del-pase-u-2026-estos-son-los-montos-para-alumnos/' },
    mides: { t: 'La Estrella: pagos del MIDES en 2026', url: 'https://www.laestrella.com.pa/panama/nacional/mides-anuncia-segundo-pago-2026-estas-son-las-fechas-para-cobrar-angel-guardian-y-120-a-los-65-JM21783956' },
    gas: { t: 'Acodeco: precio del cilindro de 25 libras', url: 'https://pluma-informativa507.com/2026/09/11/acodeco-informa-sobre-los-precios-maximos-del-cilindro-de-gas-de-25-libras-en-el-pais/' }
  };

  /* ---------- Cuentas compartidas ---------- */
  const entero = x => Math.max(0, Math.floor(x || 0)), pos = x => Math.max(0, x || 0);
  const porTabla = (x, tabla) => { const [d, i, p] = tabla.slice().reverse().find(f => x > f[0]) || tabla[0]; return { x: i + pos(x - d) * p / 100, p }; };
  const renta = base => porTabla(pos(base), D.renta);
  /* Planilla: el año fiscal tiene trece sueldos (doce y el décimo) y la retención se reparte en trece partes */
  const rentaEmpleado = (s, deducciones) => { const base = pos(s * 13 - pos(deducciones)), r = renta(base); return { base, x: r.x, p: r.p, mes: r.x / 13 }; };
  const neto = s => { const c = s * D.css / 100, e = s * D.educativo / 100, r = rentaEmpleado(s).mes; return { css: c, edu: e, isr: r, x: s - c - e - r }; };
  /* El décimo solo paga CSS (7,25%) y la parte de renta que le toca */
  const decimoNeto = d => { const c = d * D.cssDecimo / 100, r = rentaEmpleado(d).mes; return { css: c, isr: r, x: d - c - r }; };
  const patronal = f => D.patronal.find(([h]) => (f || new Date()) < parse(h))[1];
  const HORAS = { d: ['Diurna, 48 horas por semana', 48, 8], m: ['Mixta, 45 horas por semana', 45, 7.5], n: ['Nocturna, 42 horas por semana', 42, 7] }, SEM = 52 / 12;
  const valorHora = (s, j) => s / (HORAS[j || 'd'][1] * SEM);
  const porHoras = (h, k) => k.reduce((s, x) => s + x, 0) * h;
  const luz = (k, e) => { const [, f, a, b, c] = D.luz[e]; return f + pos(Math.min(k, 300) - 10) * a + pos(Math.min(k, 750) - 300) * b + pos(k - 750) * c; };
  const litros = (c, z) => D.gasolina[z][{ 95: 1, 91: 2, d: 3 }[c]];

  const parse = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const mas = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
  const dias = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const fecha = d => d.toLocaleDateString('es-PA', { day: 'numeric', month: 'long', year: 'numeric' });
  const antiguedad = (a, b) => { let y = b.getFullYear() - a.getFullYear(), c = new Date(a.getFullYear() + y, a.getMonth(), a.getDate()); if (c > b) { y--; c = new Date(a.getFullYear() + y, a.getMonth(), a.getDate()); } return { y, desde: c, t: y + dias(c, b) / 365 }; };
  /* Partida del décimo en que cae una fecha: 16/12 a 15/4, 16/4 a 15/8 y 16/8 a 15/12 */
  const partida = f => { const y = f.getFullYear(), L = [[new Date(y - 1, 11, 16), new Date(y, 3, 15)], [new Date(y, 3, 16), new Date(y, 7, 15)], [new Date(y, 7, 16), new Date(y, 11, 15)], [new Date(y, 11, 16), new Date(y + 1, 3, 15)]]; const [i, h] = L.find(x => f <= x[1]); return { i, h }; };
  /* Lo que se debe siempre al terminar, con un sueldo parejo: días del mes, vacaciones y décimo en proporción, y prima de antigüedad */
  const pendientes = (s, a, b, conPrima) => {
    const an = antiguedad(a, b), i = partida(b).i, d0 = i > a ? i : a, sem = s / SEM;
    return { an, sem, sueldo: s * Math.min(30, b.getDate()) / 30, vac: s / 11 * dias(an.desde, b) / 365 * 12, dec: s / 12 * (dias(d0, b) + 1) / 365 * 12, prima: conPrima === false ? 0 : sem * an.t };
  };
  /* Artículo 225: 3,4 semanas por año hasta los 10 años y una más por cada año siguiente */
  const semanas = t => Math.min(10, t) * 3.4 + pos(t - 10);
  const pago = (pv, i, k) => i ? pv * i / (1 - Math.pow(1 + i, -k)) : pv / k;
  const mensual = t => pos(t) / 1200;
  function tasaDe(pv, pmt, k) { let a = 0, b = 2; for (let j = 0; j < 80; j++) { const m = (a + b) / 2; if (pago(pv, m, k) > pmt) b = m; else a = m; } return a; }
  const alAnio = i => (Math.pow(1 + i, 12) - 1) * 100;
  const pascua = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, j = c >> 2, k = c % 4, m = Math.floor((a + 11 * h) / 319), r = (2 * e + 2 * j - k - h + m + 32) % 7, mes = Math.floor((h - m + r + 90) / 25), dia = (h - m + r + mes + 19) % 32; return new Date(y, mes - 1, dia); };
  /* Si un feriado cae domingo, el lunes es de descanso (artículo 47). [fecha, nombre, fecha original si se movió] */
  const feriados = y => {
    const p = pascua(y), f = (m, d) => new Date(y, m, d);
    return [[f(0, 1), 'Año Nuevo'], [f(0, 9), 'Día de los Mártires'], [mas(p, -47), 'Martes de Carnaval'], [mas(p, -2), 'Viernes Santo'], [f(4, 1), 'Día del Trabajo'], [f(10, 3), 'Separación de Colombia'], [f(10, 5), 'Día de Colón'], [f(10, 10), 'Primer Grito de Independencia'], [f(10, 28), 'Independencia de España'], [f(11, 8), 'Día de las Madres'], [f(11, 20), 'Duelo por la invasión'], [f(11, 25), 'Navidad']].map(([d, t]) => d.getDay() ? [d, t] : [mas(d, 1), t, d]).sort((q, r) => q[0] - r[0]);
  };
  const habil = d => { const f = feriados(d.getFullYear()).map(x => +x[0]); while (d.getDay() % 6 === 0 || f.includes(+d)) d = mas(d, 1); return d; };

  /* ---------- Armado de las calculadoras ---------- */
  const error = t => ({ error: t });
  /* salida(rótulo, valor, filas, explicación, { f, u, barra, ranking, html }) */
  const salida = (l, v, filas, explicacion, o = {}) => {
    const fs = (filas || []).filter(Boolean).map(f => ({ l: f[0], v: f[1], f: f[2], u: f[3] }));
    if ([v, ...fs.map(f => f.v)].some(x => typeof x === 'number' && !isFinite(x))) return error('Revisa los datos: falta completar algún campo.');
    return { principal: { l, v, f: o.f, u: o.u }, filas: fs, explicacion: [].concat(explicacion).filter(Boolean), barra: o.barra && o.barra.map(([l, v, c]) => ({ l, v, c })), ranking: o.ranking, html: o.html };
  };
  /* Lo que la frase no dice llega como null y pisaría el valor inicial con un cero: se descarta */
  const sinNulos = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v != null));
  const R = d => C.registrar(Object.assign({ pais: 'pa', actualizado: REVISADO, fuentesTitulo: 'Fuentes' }, d, d.desdeTexto && { desdeTexto: h => sinNulos(d.desdeTexto(h)) }));
  const campo = tipo => (id, label, valor, nota) => ({ id, label, tipo, valor, nota });
  const din = campo('dinero'), pct = campo('pct'), dt = campo('fecha'), txt = campo('texto');
  const num = (id, label, valor, u, nota) => ({ id, label, tipo: 'num', valor, u, nota });
  const op = (id, label, valor, opciones, nota) => ({ id, label, tipo: 'opciones', valor, opciones, nota });
  const siNo = (id, label, valor, nota) => op(id, label, valor || 'no', [['no', 'No'], ['si', 'Sí']], nota);
  const COR = { a: '#4fc1c6', b: '#e8452c', c: '#f7e463', d: '#8c9bff', e: '#ff9f6b' };
  const primero = h => h.montos[0];
  const zona = (id = 'z', valor = 'ciudad') => op(id, 'Dónde cargas', valor, Object.entries(D.gasolina).map(([k, x]) => [k, x[0]]));
  const deZona = h => (Object.entries({ changuinola: /changuinola|bocas/, armuelles: /armuelles/, cerro: /cerro punta/, volcan: /volcan/, boquete: /boquete|frontera/, david: /david|chiriqui/, tablas: /tablas/, azuero: /chitre|santiago|veraguas|herrera/, central: /penonome|aguadulce|divisa|cocle/, anton: /anton\b/, oeste: /arraijan|chorrera/, ciudad: /ciudad de panama|colon\b/ }).find(([, r]) => r.test(h.texto)) || [])[0];
  const COMB = [['91', 'Gasolina de 91'], ['95', 'Gasolina de 95'], ['d', 'Diésel']];
  const proxDia = (dia, meses) => hoy => { for (let k = 0; k < 24; k++) { const d = new Date(hoy.getFullYear(), hoy.getMonth() + k, dia); if (meses && !meses.includes(d.getMonth() + 1)) continue; if (d >= hoy) return d; } return null; };

  C.datosPais('pa', {
    datos: D, // sin "dolar": el balboa vale un dólar, así que no hay conversor ni "ver en dólares"
    temas: 'sueldo, décimo, prestaciones, Seguro Social, ITBMS, impuesto sobre la renta, inmueble, luz, gasolina',
    /* Las generales traen montos en pesos argentinos: 1.000.000 pasa a 1.000 balboas */
    escalaMontos: 0.001,
    valoresGenerales: {
      'general/interes-compuesto': { tasa: 4.6 }, 'general/interes-simple': { tasa: 4.6 }, 'general/prestamo': { tna: 8.95 }, 'general/plazo-fijo': { tna: 4.6 },
      'general/conversor-tasas': { tna: 8.95 }, 'general/inflacion-acumulada': { mensual: 0.23 }, 'general/poder-adquisitivo': { inf: 2.8 },
      'general/cuotas-o-contado': { inf: 0.23 }, 'general/ahorro-objetivo': { tasa: 4.6 }, 'general/sistema-aleman': { tna: 6.2 },
      'general/tarjeta-pago-minimo': { tna: 22.24, iva: 0 }, 'general/recargo-tarjeta': { com: 3, iva: 7 }, 'general/crecimiento-ventas': { inf: 2.8 }, 'general/ganancia-por-venta': { imp: 0 },
      'general/costo-viaje': { precio: 1.01 }, 'general/rendimiento-auto': { precio: 1.01 }, 'general/consumo-electrico': { precio: 0.18 }
    },
    ejemplos: ['cuánto me queda de 1200 de salario', 'décimo de 900', 'me despidieron y ganaba 850', 'ITBMS de 250', 'recibo de luz de 400 kWh', 'cuota de un préstamo de 5000 a 36 meses'],
    perfiles: {
      empleado: { nombre: 'Trabajo en planilla', calcs: ['pa/salario-neto', 'pa/decimo-tercer-mes', 'pa/vacaciones', 'pa/horas-extra', 'pa/despido', 'pa/renuncia', 'pa/salario-minimo', 'pa/deducciones-renta'] },
      independiente: { nombre: 'Trabajo por mi cuenta', calcs: ['pa/renta-independiente', 'pa/css-independiente', 'pa/itbms', 'pa/itbms-del-mes', 'pa/tarifa-por-hora'] },
      negocio: { nombre: 'Tengo un negocio', calcs: ['pa/costo-empleado', 'pa/renta-pyme', 'pa/itbms-del-mes', 'pa/aviso-de-operacion', 'pa/tasa-unica', 'pa/precio-de-venta', 'pa/comision-tarjetas'] },
      jubilado: { nombre: 'Soy jubilado', calcs: ['pa/descuentos-jubilados', 'pa/salidas-del-mes-jubilado', 'pa/pension-sobrevivientes', 'pa/plazo-fijo'] },
      futuro: { nombre: 'Me quiero jubilar', calcs: ['pa/pension-css', 'pa/cuando-me-jubilo', 'pa/jubilacion-anticipada', 'pa/ahorro-retiro'] },
      casa: { nombre: 'Alquilo o quiero mi casa', calcs: ['pa/interes-preferencial', 'pa/cuanto-me-prestan', 'pa/gastos-de-cierre', 'pa/impuesto-inmueble', 'pa/entrar-a-alquilar', 'pa/alquilar-o-comprar'] }
    },
    /* Franja de la portada: novedades con fecha de salida, para que no queden viejas */
    avisos: hoy => [
      ['2027-01-08', 'Gasolina: precios máximos hasta el 8 de enero', 'pa/gasto-gasolina.html'],
      ['2027-03-15', 'La renta de 2026 se declara hasta el 15 de marzo', 'pa/impuesto-renta.html'],
      ['2027-02-28', 'Desde el 1 de marzo sube la cuota de la empresa a la CSS', 'pa/costo-empleado.html'],
      ['2027-04-15', 'Primera partida del décimo: hasta el 15 de abril', 'pa/decimo-tercer-mes.html'],
      ['2027-04-30', 'Inmueble: 10% de descuento si pagas el año antes del 30 de abril', 'pa/impuesto-inmueble.html'],
      ['2027-12-31', 'Feriados de 2027: fechas y puentes', 'pa/feriados.html']
    ].filter(a => hoy <= parse(a[0])).map(([, texto, url]) => ({ texto, url })),
    vencimientos: [
      { perfiles: ['empleado', 'negocio'], titulo: 'Partida del décimo', detalle: 'Se paga hasta el 15 de abril, el 15 de agosto y el 15 de diciembre.', proxima: proxDia(15, [4, 8, 12]) },
      { perfiles: ['independiente'], titulo: 'Declaración de la renta de personas', detalle: 'Hasta el 15 de marzo.', proxima: proxDia(15, [3]) },
      { perfiles: ['casa'], titulo: 'Impuesto de inmueble', detalle: 'Se paga en tres partidas: 30 de abril, 31 de agosto y 31 de diciembre.', proxima: hoy => { const L = [0, 1].flatMap(k => [[3, 30], [7, 31], [11, 31]].map(([m, d]) => new Date(hoy.getFullYear() + k, m, d))); return L.find(d => d >= hoy); } },
      { perfiles: ['negocio'], titulo: 'Tasa única de sociedades', detalle: '15 de enero o 15 de julio, según el semestre en que se inscribió.', proxima: proxDia(15, [1, 7]) }
    ],
    util: { $f, n, D, F, REVISADO, entero, pos, porTabla, renta, rentaEmpleado, neto, decimoNeto, patronal, HORAS, SEM, valorHora, porHoras, luz, litros, parse, mas, dias, fecha, antiguedad, partida, pendientes, semanas, pago, mensual, tasaDe, alAnio, feriados, habil, error, salida, R, din, pct, dt, txt, num, op, siNo, COR, primero, zona, deZona, COMB }
  });

  /* ---------- Textos de la interfaz ---------- */
  const ES = C.textos.es;
  C.textos.pa = Object.assign({}, ES, {
    locale: 'es-PA',
    bienvenida: `<h1>Calculadoras de salario, décimo, impuestos y finanzas en Panamá</h1>
          <p class="lead">Cifras con fecha y fuente, el resultado explicado en palabras simples y escenarios para comparar antes de decidir.</p>`,
    cats: { jubilacion: 'Seguro Social y jubilación', impuestos: 'Impuestos y DGI', hogar: 'Casa, carro y tarifas', utiles: 'Trámites y fechas' },
    menu: z => [['pa/index.html#todas', 'Calculadoras'], ...(z ? [[z.url, z.nombre]] : []), ['pa/perfil.html', 'Mi perfil']],
    pieMenu: [['pa/index.html', 'Calculadoras de Panamá'], ['pa/provincias.html', 'Mapa de provincias'], ['como-calculamos.html', 'Cómo calculamos'], ['acerca.html', 'Quiénes somos'], ['contacto.html', 'Contacto'], ['privacidad.html', 'Privacidad y cookies']],
    consejos: Object.assign({}, ES.consejos, {
      impuestos: 'para decisiones importantes consulta con un contador o con la DGI', trabajo: 'ante un despido o un reclamo consulta con el MITRADEL o un abogado laboral', jubilacion: 'antes de iniciar un trámite confirma tus cuotas con la CSS',
      finanzas: 'antes de invertir o endeudarte, revisa las condiciones finales con la entidad', negocios: 'compara los números con los de tu negocio antes de decidir', hogar: 'confirma los valores finales antes de pagar', otro: 'confirma los datos en la institución antes de decidir'
    }),
    completar: 'Completa los datos para ver el resultado.', revisar: 'Revisa los datos.',
    armarPerfil: '<a href="perfil.html">Arma tu perfil</a> y te mostramos solo lo que te sirve, con tus próximos vencimientos.',
    preguntale: 'Pregúntale a la calculadora', sinResultados: 'No hay calculadoras con ese nombre. Prueba con otra palabra.', noEntendi: t => `No entendí bien. Prueba nombrando el tema: ${t}…`,
    perfil: Object.assign({}, ES.perfil, { bajada: 'Marca lo que eres y armamos tu tablero: las calculadoras que te sirven y tus próximos vencimientos. Se guarda solo en este navegador, no se envía a ningún lado.', nota: 'Fechas generales: confírmalas en el organismo oficial.', elegi: 'Elige al menos un perfil arriba.', vacio: 'Todavía no eliges un perfil.' }),
    buscar: (k, z) => `Buscar entre las ${k} calculadoras${z ? ` (y ${z})` : ''}`, buscarEj: 'Ej.: décimo, salario neto, despido, luz, ITBMS…',
    mostrando: () => 'Las de Panamá usan reglas y cifras panameñas. Las de matemática, salud, conversiones y ahorro sirven en cualquier país.'
  });
})();
