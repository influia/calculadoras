/* República Dominicana: cifras oficiales, textos de la interfaz y cuentas que comparten sus calculadoras.
   Las calculadoras están en do-trabajo.js, do-pension.js, do-impuestos.js, do-negocios.js, do-finanzas.js y do-vida.js;
   lo que cambia por provincia, en do-provincias.js.
   Al actualizar una cifra, cambiar también REVISADO. ENERO: IPI, vivienda de bajo costo, topes del RST y tasa de interés de la DGII.
   FEBRERO y JUNIO: salarios mínimos y topes de la TSS. OCTUBRE: dependiente adicional. CADA TRIMESTRE: luz. CADA SEMANA: combustibles.
   CADA MES: tasas del Banco Central, inflación, canasta y rentabilidad de las AFP. La comisión de las AFP baja cada año (D.comisionAfp). */
(function () {
  'use strict';
  const C = window.Calc;
  const $f = (x, f) => C.fmt(x, f || 'dinero', 'do');
  const n = (x, d = 2) => x.toLocaleString('es-DO', { maximumFractionDigits: d });
  const REVISADO = '2026-12-30';

  /* ---------- Cifras vigentes ---------- */
  const D = {
    /* Salario mínimo por mes, jornada completa: [clave, nombre, monto] */
    minimos: [
      ['grande', 'Empresa grande', 29988], ['mediana', 'Empresa mediana', 27489.60], ['pequena', 'Empresa pequeña', 18421.20], ['micro', 'Microempresa', 16993.20],
      ['zf', 'Zona franca', 20875], ['hotel', 'Hotel o casino, 151 empleados o más', 21840], ['hotelp', 'Hotel o casino, hasta 150 empleados', 18409.30],
      ['rest', 'Restaurante, bar o cafetería, la categoría más alta', 21000], ['restp', 'Restaurante, bar o cafetería, la categoría más baja', 17701.25], ['vig', 'Vigilante privado', 24633], ['domestica', 'Trabajo doméstico', 10000]
    ], campo: 714.60, minimo: 16993.20,
    diasMes: 23.83, // para pasar de sueldo mensual a salario diario
    afp: 2.87, sfs: 3.04, afpE: 7.10, sfsE: 7.09, infotep: 1, srl: 1.2, // la E es lo que pone la empresa. El seguro de riesgos va de 1.10 a 1.30
    smc: 23223, topeSrl: 92892, topeSfs: 232230, topeAfp: 464460, dependiente: 1970.42,
    /* ISR anual: [desde, impuesto acumulado, % sobre el excedente] */
    isr: {
      2027: [[0, 0, 0], [480000, 0, 15], [685000, 30750, 20], [910000, 75750, 25], [4800000, 1048250, 27]],
      2026: [[0, 0, 0], [416220, 0, 15], [624329, 31216, 20], [867123, 79776, 25]]
    },
    isrEmpresa: 27, itbis: 18, cheque: 0.2, mora: 3, interes: 1.1,
    ipi: 10695494, rst: { empresa: 30000000, persona: 15000000, exenta: 480000 },
    cuenta: 8.4, comisionAfp: { 2026: 0.9, 2027: 0.85, 2028: 0.8, 2029: 0.75 },
    afps: [['Reservas', 7.10, 9.45], ['JMMB-BDI', 6.39, 9.91], ['Siembra', 6.21, 9.30], ['Crecer', 6.04, 8.45], ['Popular', 5.86, 9.33], ['Atlántico', 4.95, 7.62]], // al 31/10/2026: [último dato, promedio de 36 meses]
    tasa: { prestamo: 13.81, consumo: 18.71, casa: 11.33, certificado: 7.21, ahorro: 0.52, tarjeta: 48 }, // Banco Central, noviembre de 2026. Tarjeta: valor de ejemplo
    dolar: [61.31, 61.79], // Banco Central, 30/12/2026: compra y venta
    asegurado: 2355000, inflacion: 4.91, inflacionMes: 0.49, canasta: 50503.64, // noviembre de 2026
    /* Por galón, del 26/12/2026 al 1/1/2027 */
    galon: { premium: ['Gasolina premium', 362.10], regular: ['Gasolina regular', 317.50], optimo: ['Gasoil óptimo', 322.10], gasoil: ['Gasoil regular', 270.80], glp: ['Gas licuado (GLP)', 135.20] }, galonHasta: '1 de enero de 2027',
    luzHasta: 'marzo de 2027'
  };

  const F = {
    minimo: { t: 'EY: salario mínimo 2026', url: 'https://www.ey.com/es_ce/technical/tax/tax-alerts/republica-dominicana-salario-minimo-2026' },
    codigo: { t: 'Código de Trabajo (Ley 16-92)', url: 'https://drlawyer.com/espanol/leyes/codigo-de-trabajo-de-la-republica-dominicana-ley-16-92/' },
    codigoMt: { t: 'Ministerio de Trabajo: Código de Trabajo', url: 'https://mt.gob.do/wp-content/uploads/2024/07/codigo_de_trabajo.pdf' },
    tss: { t: 'Gestiondo: descuentos de la TSS en la nómina', url: 'https://gestiondo.com.do/calculadora-nomina-tss-rd/' },
    isr: { t: 'Siempre al Día: tabla de retención del ISR 2026 y 2027', url: 'https://siemprealdia.co/republica-dominicana/impuestos/tabla-de-retencion-del-isr/' },
    ley30: { t: 'PwC: cambios de la Ley 30-26', url: 'https://www.pwc.com/ia/es/publicaciones/Noticias-Tax-Legal/Tax-and-legal-2026/modificaciones-Ley-30-26.pdf' },
    ley30s: { t: 'Siempre al Día: reforma al Código Tributario', url: 'https://siemprealdia.co/republica-dominicana/impuestos/reforma-al-codigo-tributario-ley-30-26/' },
    aviso: { t: 'DGII: aviso 10-26', url: 'https://dgii.gov.do/publicacionesOficiales/avisosInformativos/Documents/2026/10-26.pdf' },
    ipi: { t: 'DGII: impuesto al patrimonio inmobiliario', url: 'https://dgii.gov.do/cicloContribuyente/obligacionesTributarias/principalesImpuestos/Paginas/impuestoPatrimonioInmobiliario.aspx' },
    ipi26: { t: 'Siempre al Día: cuotas del IPI 2026', url: 'https://siemprealdia.co/republica-dominicana/impuestos/cuotas-ipi/' },
    issa: { t: 'ISSA: seguridad social dominicana', url: 'https://www.issa.int/sites/default/files/documents/2026-09/Rep%C3%BAblica%20Dominicana.pdf' },
    pension: { t: 'El Día: tipos de pensión, según la DIDA', url: 'https://eldia.com.do/dida-explica-cuales-son-las-pensiones-a-las-que-pueden-acceder-los-afiliados-al-sistema-de-seguridad-social/' },
    vejez: { t: 'DIDA: pensión por vejez', url: 'https://dida.panel-dev-pys.ogtic.gob.do/wp-content/uploads/2024/05/ABC-No.-13-Pension-por-Vejez.pdf' },
    afps: { t: 'Revista Mercado: rentabilidad de las AFP', url: 'https://revistamercado.do/money-invest/daily-news/rentabilidad-afp-cuanto-rinde-cada-una-sipen/' },
    maternidad: { t: 'DIDA: subsidio por maternidad y lactancia', url: 'https://dida.panel-dev-pys.ogtic.gob.do/wp-content/uploads/2024/05/ABC-No.-35-Sobre-Subsidio-por-Maternidad-y-Lactancia-nueva-normativa.pdf' },
    lactancia: { t: 'DIDA: subsidio por lactancia', url: 'https://dida.panel-dev-pys.ogtic.gob.do/wp-content/uploads/2024/05/ABC-No.-28-sobre-Subsidio-por-Lactancia.pdf' },
    enfermedad: { t: 'Diario Libre: cálculo del subsidio por enfermedad', url: 'https://www.diariolibre.com/actualidad/salud/2026/08/04/cnss-establece-metodo-para-calcular-subsidio/3619669' },
    dependiente: { t: 'El Día: dependientes adicionales desde octubre de 2026', url: 'https://eldia.com.do/dependientes-sfs-pagaran-rd1970-42-desde-octubre/' },
    tasas: { t: 'Revista Mercado: tasas de interés, noviembre de 2026', url: 'https://revistamercado.do/money-invest/daily-news/banco-central-mantiene-tasa-5-50-noviembre-2026/' },
    inflacion: { t: 'Revista Mercado: inflación de noviembre de 2026', url: 'https://revistamercado.do/market-brief/finanzas/inflacion-rd-vuelve-al-rango-meta-en-noviembre-4-91-interanual/' },
    canasta: { t: 'Revista Mercado: canasta familiar y línea de pobreza', url: 'https://revistamercado.do/market-brief/finanzas/alcanza-el-sueldo-para-vivir-en-rd-la-canasta-cuesta-rd50503-y-la-linea-de-pobreza-rd9356/' },
    dolar: { t: 'El Caribe: precio del dólar, 30 de diciembre de 2026', url: 'https://www.elcaribe.com.do/panorama/dinero/precio-dolar-hoy-30-diciembre-2026/' },
    combustibles: { t: 'Revista Mercado: combustibles del 26 de diciembre al 1 de enero', url: 'https://revistamercado.do/money-invest/daily-news/precio-combustibles-26-de-diciembre-al-1-de-enero-de-2027-rd/' },
    luz: { t: 'Cibao Noticias: tarifas de la luz, enero a marzo de 2027', url: 'https://cibaonoticias.com/tarifas-edenorte-enero-marzo-2027/' },
    marbete: { t: 'Revista Mercado: marbete 2027', url: 'https://revistamercado.do/market-brief/finanzas/marbete-2027-cuanto-cuesta-donde-renovar-recargo-31-enero/' },
    peajes: { t: 'ConsultasRD: peajes', url: 'https://consultasrd.com/peajes/' },
    seguro: { t: 'ConsultasRD: seguro de ley', url: 'https://consultasrd.com/seguros/' },
    alquiler: { t: 'Ley 85-25 de alquileres', url: 'https://drlawyer.com/espanol/leyes/ley-85-25-sobre-alquileres-de-bienes-inmuebles-y-desahucios/' },
    feriados: { t: 'Revista Mercado: feriados de 2027 del Ministerio de Trabajo', url: 'https://revistamercado.do/money-invest/daily-news/feriados-2027-calendario-oficial-ministerio-de-trabajo/' },
    casa: { t: 'Inmobiliario.do: impuestos al comprar una vivienda', url: 'https://inmobiliario.do/guia-cuanto-paga-en-impuestos-quien-compra-construye-o-alquila-un-inmueble-en-republica-dominicana/' }
  };

  /* ---------- Cuentas compartidas ---------- */
  const entero = x => Math.max(0, Math.floor(x || 0)), pos = x => Math.max(0, x || 0);
  const porTabla = (x, tabla) => { const [d, i, p] = tabla.slice().reverse().find(f => x > f[0]) || tabla[0]; return { x: i + pos(x - d) * p / 100, p }; };
  const isr = (base, anio) => porTabla(base, D.isr[anio || 2027]);
  const tss = s => { const a = Math.min(s, D.topeAfp) * D.afp / 100, b = Math.min(s, D.topeSfs) * D.sfs / 100; return { afp: a, sfs: b, x: a + b }; };
  /* Sueldo mensual a lo que llega al banco */
  const neto = (s, anio) => { const t = tss(s), i = isr((s - t.x) * 12, anio), r = i.x / 12; return { s, afp: t.afp, sfs: t.sfs, tss: t.x, isr: r, p: i.p, x: s - t.x - r }; };
  const bruto = x => { let a = x, b = x * 2 + 1; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (neto(m).x < x) a = m; else b = m; } return b; };
  const empresa = s => { const a = Math.min(s, D.topeAfp) * D.afpE / 100, b = Math.min(s, D.topeSfs) * D.sfsE / 100, c = Math.min(s, D.topeSrl) * D.srl / 100, i = s * D.infotep / 100; return { afp: a, sfs: b, srl: c, infotep: i, x: a + b + c + i }; };
  const diario = s => s / D.diasMes, hora = s => s / D.diasMes / 8;

  const parse = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const mas = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
  const dias = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const fecha = d => d.toLocaleDateString('es-DO', { day: 'numeric', month: 'long', year: 'numeric' });
  /* Años completos y meses completos que sobran */
  const antiguedad = (a, b) => { let m = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth(); if (b.getDate() < a.getDate()) m--; m = Math.max(0, m); return { y: Math.floor(m / 12), m: m % 12, total: m }; };
  const tiempo = t => [t.y && `${t.y} ${t.y === 1 ? 'año' : 'años'}`, t.m && `${t.m} ${t.m === 1 ? 'mes' : 'meses'}`].filter(Boolean).join(' y ') || 'menos de un mes';
  /* Días de salario, artículos 76 y 80 del Código de Trabajo; t viene de antiguedad() */
  const diasPreaviso = t => t.total >= 12 ? 28 : t.total >= 6 ? 14 : t.total >= 3 ? 7 : 0;
  const resto = m => m >= 6 ? 13 : m >= 3 ? 6 : 0;
  const diasCesantia = t => t.y * (t.y >= 5 ? 23 : 21) + resto(t.m);
  /* Vacaciones del período en curso, artículo 180 */
  const diasVacaciones = t => t.m < 5 ? 0 : t.m + 1;
  const vacacionesAnio = y => y >= 5 ? 18 : y >= 1 ? 14 : 0;
  const mesesDelAnio = (a, b) => { const i = new Date(b.getFullYear(), 0, 1), d = a > i ? a : i; return Math.min(12, (dias(d, b) + 1) / 365 * 12); };
  /* Lo que corresponde siempre que termina el contrato */
  const pendientes = (s, a, b, falta) => { const t = antiguedad(a, b), dv = diasVacaciones(t) + pos(falta); return { t, dv, vac: diario(s) * dv, nav: s / 12 * mesesDelAnio(a, b) }; };

  const pago = (pv, i, k) => i ? pv * i / (1 - Math.pow(1 + i, -k)) : pv / k;
  const mensual = t => pos(t) / 1200; // la tasa anual de los bancos es nominal
  function tasaDe(pv, pmt, k) { let a = 0, b = 2; for (let j = 0; j < 80; j++) { const m = (a + b) / 2; if (pago(pv, m, k) > pmt) b = m; else a = m; } return a; }
  const alAnio = i => (Math.pow(1 + i, 12) - 1) * 100;

  const pascua = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, j = c >> 2, k = c % 4, m = Math.floor((a + 11 * h) / 319), r = (2 * e + 2 * j - k - h + m + 32) % 7, mes = Math.floor((h - m + r + 90) / 25), dia = (h - m + r + mes + 19) % 32; return new Date(y, mes - 1, dia); };
  /* Ley 139-97: martes y miércoles pasan al lunes anterior; jueves y viernes, al lunes siguiente */
  const traslado = d => mas(d, [0, 0, -1, -2, 4, 3, 0][d.getDay()]);
  const feriados = y => {
    const p = pascua(y), f = (m, d) => new Date(y, m, d), t = (m, d) => traslado(f(m, d));
    return [[f(0, 1), 'Año Nuevo'], [t(0, 6), 'Día de los Reyes'], [f(0, 21), 'Nuestra Señora de la Altagracia'], [t(0, 26), 'Día de Duarte'], [f(1, 27), 'Independencia Nacional'], [mas(p, -2), 'Viernes Santo'], [t(4, 1), 'Día del Trabajo'], [mas(p, 60), 'Corpus Christi'], [y % 4 ? t(7, 16) : f(7, 16), 'Restauración'], [f(8, 24), 'Nuestra Señora de las Mercedes'], [t(10, 6), 'Día de la Constitución'], [f(11, 25), 'Navidad']].sort((q, r) => q[0] - r[0]);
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
  const R = d => C.registrar(Object.assign({ pais: 'do', actualizado: REVISADO, fuentesTitulo: 'Fuentes' }, d, d.desdeTexto && { desdeTexto: h => sinNulos(d.desdeTexto(h)) }));
  const campo = tipo => (id, label, valor, nota) => ({ id, label, tipo, valor, nota });
  const din = campo('dinero'), pct = campo('pct'), dt = campo('fecha'), txt = campo('texto');
  const num = (id, label, valor, u, nota) => ({ id, label, tipo: 'num', valor, u, nota });
  const op = (id, label, valor, opciones, nota) => ({ id, label, tipo: 'opciones', valor, opciones, nota });
  const siNo = (id, label, valor, nota) => op(id, label, valor || 'no', [['no', 'No'], ['si', 'Sí']], nota);
  const COR = { a: '#4fc1c6', b: '#e8452c', c: '#f7e463', d: '#8c9bff', e: '#ff9f6b' };
  const primero = h => h.montos[0];
  const proxDia = (dia, meses) => hoy => { for (let k = 0; k < 24; k++) { const d = new Date(hoy.getFullYear(), hoy.getMonth() + k, dia); if (meses && !meses.includes(d.getMonth() + 1)) continue; if (d >= hoy) return d; } return null; };

  C.datosPais('do', {
    datos: D,
    dolar: { local: 'Pesos', tipos: [], ejemplo: '61.80' }, // sin una cotización abierta confirmada: se escribe a mano
    temas: 'sueldo neto, prestaciones, regalía, vacaciones, ITBIS, ISR, AFP, luz, combustible, marbete',
    /* Las generales traen montos en pesos argentinos: 1.000.000 pasa a 40,000 pesos dominicanos */
    escalaMontos: 0.04,
    valoresGenerales: {
      'general/interes-compuesto': { tasa: 7.2 }, 'general/interes-simple': { tasa: 7.2 }, 'general/prestamo': { tna: 18.7 }, 'general/plazo-fijo': { tna: 7.2 },
      'general/conversor-tasas': { tna: 18.7 }, 'general/inflacion-acumulada': { mensual: 0.4 }, 'general/poder-adquisitivo': { inf: 4.9 },
      'general/cuotas-o-contado': { inf: 0.4 }, 'general/ahorro-objetivo': { tasa: 7.2 }, 'general/sistema-aleman': { tna: 11.3 },
      'general/tarjeta-pago-minimo': { tna: 48, iva: 0 }, 'general/recargo-tarjeta': { com: 4, iva: 0 }, 'general/crecimiento-ventas': { inf: 4.9 }, 'general/ganancia-por-venta': { imp: 0 },
      'general/costo-viaje': { precio: 84 }, 'general/rendimiento-auto': { precio: 84 }, 'general/consumo-electrico': { precio: 8.5 }
    },
    ejemplos: ['cuánto me queda de 45,000', 'me cancelaron y ganaba 35,000', 'ITBIS de 2,500', 'regalía de un sueldo de 30,000', 'factura de luz de 350 kWh', 'préstamo de 200,000 a 36 meses'],
    perfiles: {
      empleado: { nombre: 'Trabajo en una empresa', calcs: ['do/sueldo-neto', 'do/salario-navidad', 'do/prestaciones-laborales', 'do/vacaciones', 'do/bonificacion', 'do/horas-extra', 'do/isr-empleado', 'do/renuncia'] },
      independiente: { nombre: 'Trabajo por mi cuenta', calcs: ['do/factura-honorarios', 'do/isr-independiente', 'do/itbis-por-pagar', 'do/rst', 'do/tarifa-freelance', 'do/vencimientos-dgii'] },
      negocio: { nombre: 'Tengo un negocio', calcs: ['do/precio-de-venta', 'do/rst', 'do/costo-empleado', 'do/comision-verifone', 'do/punto-de-equilibrio', 'do/recargos-dgii'] },
      jubilado: { nombre: 'Me quiero pensionar', calcs: ['do/pension-afp', 'do/edad-pension', 'do/comparar-afp', 'do/ahorro-retiro', 'do/pension-sobrevivencia'] },
      familia: { nombre: 'Administro mi casa', calcs: ['do/factura-luz', 'do/presupuesto', 'do/san', 'do/canasta-familiar', 'do/remesas', 'do/tanque-de-gas'] },
      casa: { nombre: 'Alquilo o quiero mi casa', calcs: ['do/prestamo-hipotecario', 'do/cuanto-me-prestan', 'do/gastos-compra-casa', 'do/aumento-alquiler', 'do/entrada-alquiler', 'do/alquilar-o-comprar'] }
    },
    /* Franja de la portada: novedades con fecha de salida, para que no queden viejas */
    avisos: hoy => [
      ['2027-01-31', 'Marbete: hasta el 31 de enero sin recargo', 'do/marbete.html'],
      ['2027-02-28', 'Desde enero de 2027 pagas menos impuesto sobre la renta', 'do/isr-2026-o-2027.html'],
      ['2027-03-11', 'IPI: la primera cuota vence el 11 de marzo', 'do/ipi.html'],
      ['2027-03-31', 'La renta de 2026 se declara hasta el 31 de marzo', 'do/isr-independiente.html'],
      ['2027-09-11', 'IPI: la segunda cuota vence el 11 de septiembre', 'do/ipi.html'],
      ['2027-12-20', 'Salario de Navidad: se paga hasta el 20 de diciembre', 'do/salario-navidad.html'],
      ['2027-12-31', 'Feriados de 2027: fechas y cambios', 'do/feriados.html']
    ].filter(a => hoy <= parse(a[0])).map(([, texto, url]) => ({ texto, url })),
    vencimientos: [
      { perfiles: ['empleado'], titulo: 'Salario de Navidad', detalle: 'Se paga hasta el 20 de diciembre.', proxima: proxDia(20, [12]) },
      { perfiles: ['independiente', 'negocio'], titulo: 'ITBIS (IT-1)', detalle: 'Se declara y se paga hasta el día 20 de cada mes.', proxima: proxDia(20) },
      { perfiles: ['negocio'], titulo: 'Retenciones (IR-3 e IR-17)', detalle: 'Hasta el día 10 de cada mes.', proxima: proxDia(10) },
      { perfiles: ['independiente', 'negocio'], titulo: 'Formatos 606 y 607', detalle: 'Hasta el día 15 de cada mes.', proxima: proxDia(15) },
      { perfiles: ['independiente'], titulo: 'Declaración de la renta (IR-1)', detalle: 'Hasta el 31 de marzo.', proxima: proxDia(31, [3]) },
      { perfiles: ['casa'], titulo: 'IPI', detalle: 'Cuotas del 11 de marzo y el 11 de septiembre.', proxima: proxDia(11, [3, 9]) }
    ],
    util: { $f, n, D, F, REVISADO, entero, pos, porTabla, isr, tss, neto, bruto, empresa, diario, hora, parse, mas, dias, fecha, antiguedad, tiempo, diasPreaviso, resto, diasCesantia, diasVacaciones, vacacionesAnio, mesesDelAnio, pendientes, pago, mensual, tasaDe, alAnio, feriados, habil, error, salida, R, din, pct, dt, txt, num, op, siNo, COR, primero }
  });

  /* ---------- Textos de la interfaz ---------- */
  const ES = C.textos.es;
  C.textos.do = Object.assign({}, ES, {
    locale: 'es-DO',
    bienvenida: `<h1>Calculadoras de sueldo, prestaciones, impuestos y finanzas en República Dominicana</h1>
          <p class="lead">Cifras con fecha y fuente, el resultado explicado en palabras simples y escenarios para comparar antes de decidir.</p>`,
    cats: { jubilacion: 'AFP y seguridad social', impuestos: 'Impuestos y DGII', hogar: 'Casa, carro y tarifas', utiles: 'Trámites y ayudas', dolar: 'Dólar y remesas' },
    menu: z => [['do/index.html#todas', 'Calculadoras'], ...(z ? [[z.url, z.nombre]] : []), ['do/perfil.html', 'Mi perfil']],
    pieMenu: [['do/index.html', 'Calculadoras de República Dominicana'], ['do/provincias.html', 'Mapa de provincias'], ['como-calculamos.html', 'Cómo calculamos'], ['acerca.html', 'Quiénes somos'], ['contacto.html', 'Contacto'], ['privacidad.html', 'Privacidad y cookies']],
    consejos: Object.assign({}, ES.consejos, {
      impuestos: 'para decisiones importantes consulta con un contador o con la DGII', trabajo: 'ante un despido o un reclamo consulta con el Ministerio de Trabajo o un abogado laboral', jubilacion: 'antes de iniciar un trámite confirma tus cotizaciones con tu AFP o con la DIDA',
      finanzas: 'antes de invertir o endeudarte, revisa las condiciones finales con la institución', negocios: 'compara los números con los de tu negocio antes de decidir', hogar: 'confirma los valores finales antes de pagar', dolar: 'los precios cambian durante el día, así que confírmalos con tu banco o agente de cambio', otro: 'confirma los datos en la institución antes de decidir'
    }),
    completar: 'Completa los datos para ver el resultado.', revisar: 'Revisa los datos.',
    armarPerfil: '<a href="perfil.html">Arma tu perfil</a> y te mostramos solo lo que te sirve, con tus próximos vencimientos.',
    preguntale: 'Pregúntale a la calculadora', sinResultados: 'No hay calculadoras con ese nombre. Prueba con otra palabra.', noEntendi: t => `No entendí bien. Prueba nombrando el tema: ${t}…`,
    perfil: Object.assign({}, ES.perfil, { bajada: 'Marca lo que eres y armamos tu tablero: las calculadoras que te sirven y tus próximos vencimientos. Se guarda solo en este navegador, no se envía a ningún lado.', nota: 'Fechas generales: confírmalas en el organismo oficial.', elegi: 'Elige al menos un perfil arriba.', vacio: 'Todavía no eliges un perfil.' }),
    buscar: (k, z) => `Buscar entre las ${k} calculadoras${z ? ` (y ${z})` : ''}`, buscarEj: 'Ej.: regalía, prestaciones, ITBIS, AFP, marbete…',
    mostrando: () => 'Las de República Dominicana usan reglas y cifras dominicanas. Las de matemática, salud, conversiones y ahorro sirven en cualquier país.'
  });
})();
