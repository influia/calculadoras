/* Ecuador: cifras oficiales, textos de la interfaz y cuentas que comparten sus calculadoras.
   Las calculadoras están en ec-trabajo.js, ec-iess.js, ec-impuestos.js, ec-negocios.js, ec-finanzas.js y ec-casa.js;
   lo que cambia por provincia, en ec-provincias.js.
   Al actualizar una cifra, cambiar también REVISADO. ENERO: salario básico (mueve multas, aportes, pensiones, topes), tablas de renta y herencias,
   canasta de gastos personales, tabla de pensiones alimenticias. El 12 DE CADA MES: gasolinas. CADA MES: tasas del Banco Central, canasta e inflación.
   leyDecimos: pasar a 'si' cuando la Ley de Alivio Financiero salga en el Registro Oficial (aporte al IESS sobre los décimos). */
(function () {
  'use strict';
  const C = window.Calc;
  const $f = (x, f) => C.fmt(x, f || 'dinero', 'ec');
  const n = (x, d = 2) => x.toLocaleString('es-EC', { maximumFractionDigits: d });
  const REVISADO = '2026-12-30';

  /* ---------- Cifras vigentes ---------- */
  const D = {
    sbu: 500, sbu26: 482, historia: { 2022: 425, 2023: 450, 2024: 460, 2025: 470, 2026: 482, 2027: 500 }, // Decreto 538
    iess: 9.45, patronal: 11.15, voluntario: 17.6, leyDecimos: 'no',
    /* [desde, impuesto sobre la fracción básica, % sobre el excedente] */
    renta: {
      2027: [[0, 0, 0], [12452, 0, 5], [15860, 170, 10], [20592, 644, 12], [27234, 1441, 15], [35839, 2731, 20], [47507, 5065, 25], [63246, 9000, 30], [84334, 15326, 35], [112157, 25064, 37]],
      2026: [[0, 0, 0], [12208, 0, 5], [15549, 167, 10], [20188, 631, 12], [26700, 1412, 15], [35136, 2678, 20], [46575, 4965, 25], [62005, 8823, 30], [82679, 15025, 35], [109956, 24572, 37]]
    },
    herencia: [[0, 0, 0], [80099, 0, 5], [160196, 4005, 10], [320394, 20025, 15], [480623, 44059, 20], [640842, 76103, 25], [801038, 116152, 30], [961213, 164204, 35]],
    canastaRebaja: 821.80, canastas: [7, 9, 11, 14, 17, 20], // canasta de enero de 2026; la de 2027 sale en enero
    iva: 15, isd: 5, isdTarjeta: 5188.26,
    vehiculo: [[0, 0, 0.5], [4000, 20, 1], [8000, 60, 2], [12000, 140, 3], [16000, 260, 4], [20000, 420, 5], [24000, 620, 6]],
    popular: [[2500, 0], [5000, 5], [10000, 15], [15000, 35], [20000, 60]],
    emprendedor: [[0, 60, 0], [20000, 60, 1], [50000, 360, 1.25], [75000, 672.5, 1.5], [100000, 1047.5, 1.75], [200000, 2797.52, 2]],
    digno: 506.99, // salario digno de 2025
    /* Banco Central, diciembre de 2026: [máxima, promedio] */
    tasa: { consumo: [16.77, 15.74], vivienda: [9.16, 8.37], educativo: [9.5, 8.85], pymes: [9.23, 8.52], minorista: [28.23, 19.74], simple: [24.89, 20.71], ampliada: [22.05, 18.73] },
    plazo: [[60, 4.02], [90, 4.31], [120, 4.38], [180, 4.27], [360, 4.99], [Infinity, 6.17]], cosede: 32000,
    /* kWh hasta, precio por kWh del tramo. Residencial sin cambios en 2027 */
    luz: [[50, .091], [100, .093], [150, .095], [200, .097], [250, .099], [300, .101], [350, .103], [500, .105], [700, .1285], [1000, .145], [1500, .1709], [2500, .2752], [3500, .436], [Infinity, .6812]], luzFijo: 1.414,
    gasolina: { extra: ['Extra o Ecopaís', 3.081], diesel: ['Diésel premium', 3.019] }, gasolinaHasta: '11 de enero de 2027',
    canasta: 838.28, inflacion: 2, inflacionMes: 0.16 // noviembre de 2026
  };

  const F = {
    sbu: { t: 'Advise: salario básico unificado 2027', url: 'https://advise.ec/guias/salario-basico-ecuador/' },
    sbuHist: { t: 'Ecuador Legal Online: salario básico unificado', url: 'https://www.ecuadorlegalonline.com/laboral/salario-basico-unificado/' },
    iess: { t: 'Teleamazonas: tipos de afiliación y aportes al IESS', url: 'https://www.teleamazonas.com/actualidad/noticias/sociedad/iess-tipos-afiliacion-aportes-ecuador-122351/' },
    ley: { t: 'Primicias: aportes al IESS sobre los décimos', url: 'https://www.primicias.ec/economia/calcule-descuento-aportes-iess-decimos-bono-escolar-navideno-trabajadores-140195/' },
    decimos: { t: 'Hacecuentas: décimos y fondos de reserva', url: 'https://hacecuentas.com/ec/trabajo/decimos-y-fondos-de-reserva' },
    extras: { t: 'Ecuador Legal Online: horas suplementarias', url: 'https://www.ecuadorlegalonline.com/laboral/horas-suplementarias/' },
    codigo: { t: 'Código del Trabajo', url: 'https://www.ilo.org/dyn/travail/docs/1270/Cdigo%20del%20Trabajo.pdf' },
    vacaciones: { t: 'El Comercio: pago de vacaciones', url: 'https://www.elcomercio.com/actualidad/negocios/asi-pago-vacaciones-ecuador-codigo-trabajo/' },
    despido: { t: 'Primicias: cálculo de la liquidación por despido', url: 'https://www.primicias.ec/economia/remuneracion-calculo-liquidacion-despido-trabajo-trabajador-ecuador-indemnizacion-127394/' },
    renuncia: { t: 'Primicias: liquidación por renuncia o despido', url: 'https://www.primicias.ec/economia/liquidacion-despedido-renuncia-trabajo-ecuador-trabajadores-indemnizacion-bonificacion-decimos-vacaciones-127291/' },
    utilidades: { t: 'El Comercio: utilidades 2027', url: 'https://www.elcomercio.com/actualidad/negocios/utilidades-en-ecuador-2027-quienes-reciben-el-15-y-como-se-reparte/' },
    digno: { t: 'Ministerio del Trabajo: Acuerdo MDT-2026-087', url: 'https://www.trabajo.gob.ec/wp-content/uploads/2026/04/2.3-Acuerdo-Ministerial-MDT-2026-087.pdf' },
    licencias: { t: 'Hacecuentas: licencias del Código del Trabajo e IESS', url: 'https://hacecuentas.com/ec/trabajo/licencias-y-pension-alimenticia' },
    issa: { t: 'ISSA: seguridad social de Ecuador', url: 'https://www.issa.int/sites/default/files/documents/2026-09/Ecuador_0.pdf' },
    alimentos: { t: 'El Mercurio: tabla de pensiones alimenticias 2026', url: 'https://elmercurio.com.ec/nacional/2026/02/02/tabla-pensiones-alimenticias-2026/' },
    jubila: { t: 'El Universo: cómo se calcula la pensión del IESS', url: 'https://www.eluniverso.com/noticias/la-pension-jubilar-maxima-del-iess-es-de-2585-al-mes-como-calcular-lo-que-te-corresponde-nota/' },
    jubilaCoef: { t: 'Actuaria: jubilación por vejez del IESS', url: 'https://actuaria.com/calculadoras/jubilacion-vejez-iess' },
    montepio: { t: 'Primicias: montepío del IESS', url: 'https://www.primicias.ec/economia/montepio-iess-requisitos-pension-huerfano-viuda-viudo-95415' },
    desempleo: { t: 'IESS: solicitud de Seguro de Desempleo', url: 'https://www.gob.ec/iess/tramites/solicitud-seguro-desempleo' },
    desempleo2: { t: 'Extra: cuánto se cobra del Seguro de Desempleo', url: 'https://www.extra.ec/noticia/servicios-y-tramites/seguro-desempleo-iess-solicitar-beneficio-cuanto-cobra-2026-159548.html' },
    renta: { t: 'JEZL Auditores: tablas de renta 2026 y 2027', url: 'https://www.jezl-auditores.com/tributario/101-tabla-de-impuesto-a-la-renta-ir-2027-2026-personas-naturales-ecuador' },
    gastos: { t: 'Siigo: gastos personales', url: 'https://www.siigo.com/ec/blog/obligaciones-fiscales/gastos-personales-ecuador/' },
    herencia: { t: 'SRI: herencias, legados y donaciones', url: 'https://www.sri.gob.ec/en/impuesto-a-la-renta-de-ingresos-provenientes-de-herencias-legados-y-donaciones' },
    herencia27: { t: 'Primicias: tablas de renta y herencias para 2027', url: 'https://www.primicias.ec/economia/tabla-impuesto-renta-ecuador-declaracion2027-sri-herencias-2026-140101/' },
    retencion: { t: 'Expreso: retenciones de renta desde marzo de 2026', url: 'https://www.expreso.ec/actualidad/economia/sri-cambia-retenciones-de-impuesto-la-renta-en-servicios-arriendos-polizas-y-mas-277171.html' },
    retIva: { t: 'Hacecuentas: retención de IVA', url: 'https://hacecuentas.com/ec/calculadora-retencion-iva-ecuador' },
    calendario: { t: 'Siigo: calendario tributario', url: 'https://www.siigo.com/ec/blog/obligaciones-fiscales/calendario-tributario-sri/' },
    rimpe: { t: 'Siigo: RIMPE emprendedores', url: 'https://www.siigo.com/ec/blog/obligaciones-fiscales/rimpe-emprendedores/' },
    popular: { t: 'Siigo: RIMPE negocios populares', url: 'https://www.siigo.com/ec/blog/obligaciones-fiscales/rimpe-negocios-populares-todo-lo-que-debes-saber-sobre-este-regimen/' },
    isd: { t: 'Lexis: exoneración del ISD 2025 a 2027', url: 'https://www.lexis.com.ec/noticias/exoneracion-del-isd-en-consumos-y-retiros-desde-el-exterior-para-2025-2027' },
    vehiculo: { t: 'Ecuador Legal Online: impuesto a los vehículos', url: 'https://www.ecuadorlegalonline.com/sri/impuesto-propiedad-vehiculos-sri' },
    ant: { t: 'El Diario: tarifario de la ANT 2026', url: 'https://www.eldiario.ec/centro/tarifario-de-servicios-de-la-ant-2026-precios-nuevos-valores-09032026/' },
    multas: { t: 'Teleamazonas: multas de tránsito 2027', url: 'https://www.teleamazonas.com/actualidad/noticias/ecuador/multas-transito-ecuador-2027-salario-basico-135388/' },
    bce: { t: 'Banco Central: tasas de interés', url: 'https://contenido.bce.fin.ec/documentos/Estadisticas/SectorMonFin/TasasInteres/Indice.htm' },
    luz: { t: 'ARCONEL: pliego tarifario 2026', url: 'https://www.gob.ec/regulaciones/resolucion-nro-arconel-029-2025-anexos-cert-pliego-tarifario-servicio-publico-energia-electrica-ano-2026' },
    luz27: { t: 'Vistazo: tarifa residencial sin alza en 2027', url: 'https://www.vistazo.com/actualidad/2026-12-23-tarifas-electricas-sector-residencial-incremento-arconel-ecuador-JL11381594' },
    gasolina: { t: 'Primicias: precios de las gasolinas hasta enero de 2027', url: 'https://www.primicias.ec/economia/precio-gasolina-extra-ecopais-diesel-diciembre2026-enero2027-ecuador-139276/' },
    inec: { t: 'INEC: precios y canastas, noviembre de 2026', url: 'https://www.ecuadorencifras.gob.ec/documentos/web-inec/Inflacion/2026/noviembre/BOLETIN_TECNICO_IPC_2026_11.pdf' },
    feriados: { t: 'El Universo: feriados de 2027', url: 'https://www.eluniverso.com/comunidad/ecuador/feriados-de-ecuador-en-el-2027-cuales-seran-nota/' },
    cosede: { t: 'Primicias: seguro de depósitos de la COSEDE', url: 'https://www.primicias.ec/economia/que-seguro-cosede-bancos-cooperativas-liquidacion-quiebra-requisitos-121025/' },
    notaria: { t: 'Reglamento del sistema notarial', url: 'https://notaria8quito.com/wp-content/uploads/2017/07/REGLAMENTO-TARIFAS-NOTARIALES-2.pdf' }
  };

  /* ---------- Cuentas compartidas ---------- */
  const entero = x => Math.max(0, Math.floor(x || 0)), pos = x => Math.max(0, x || 0);
  /* Tablas del tipo "fracción básica": impuesto fijo más un porcentaje del excedente */
  const porTabla = (x, tabla) => { const [d, i, p] = tabla.slice().reverse().find(f => x > f[0]) || tabla[0]; return { x: i + pos(x - d) * p / 100, p }; };
  const renta = (base, anio) => porTabla(base, D.renta[anio || 2027]);
  const rebaja = (gastos, cargas) => { const k = D.canastas[Math.min(5, entero(cargas))], tope = k * D.canastaRebaja; return { k, tope, x: Math.min(pos(gastos), tope) * 0.18 }; };
  const rentaEmpleado = (sueldo, gastos, cargas, otros) => { const base = sueldo * 12 * (1 - D.iess / 100) + pos(otros), c = renta(base), r = rebaja(gastos, cargas); return { base, causado: c.x, p: c.p, rebaja: Math.min(c.x, r.x), x: pos(c.x - r.x) }; };
  const conLey = (x, s) => s === 'si' ? x * (1 - D.iess / 100) : x; // aporte del trabajador sobre los décimos
  const REGIONES = [['costa', 'Costa o Galápagos'], ['sierra', 'Sierra o Amazonía']];
  const luz = k => { let a = 0, s = 0; for (const [h, p] of D.luz) { s += pos(Math.min(k, h) - a) * p; a = h; } return s; };
  const diasVacaciones = a => 15 + Math.min(15, pos(Math.floor(a) - 5));

  const parse = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const mas = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
  const dias = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const fecha = d => d.toLocaleDateString('es-EC', { day: 'numeric', month: 'long', year: 'numeric' });
  /* Años completos y fracción entre dos fechas */
  const antiguedad = (a, b) => { let y = b.getFullYear() - a.getFullYear(), c = new Date(a.getFullYear() + y, a.getMonth(), a.getDate()); if (c > b) { y--; c = new Date(a.getFullYear() + y, a.getMonth(), a.getDate()); } return { y, desde: c, t: y + dias(c, b) / 365 }; };
  /* Lo que la empresa debe siempre al terminar: días del mes, décimos y vacaciones del período en curso */
  const pendientes = (s, a, b, region) => {
    const ini = (m) => { const y = b.getMonth() >= m ? b.getFullYear() : b.getFullYear() - 1, d = new Date(y, m, 1); return d > a ? d : a; };
    const f = d => Math.min(1, (dias(d, b) + 1) / 365), an = antiguedad(a, b);
    return { sueldo: s * Math.min(30, b.getDate()) / 30, d13: s * f(ini(11)), d14: D.sbu * f(ini(region === 'costa' ? 2 : 7)), vac: s / 2 * diasVacaciones(an.y) / 15 * Math.min(1, dias(an.desde, b) / 365) };
  };
  const pago = (pv, i, k) => i ? pv * i / (1 - Math.pow(1 + i, -k)) : pv / k;
  const mensual = t => pos(t) / 1200; // en Ecuador la cuota sale de la tasa nominal
  function tasaDe(pv, pmt, k) { let a = 0, b = 2; for (let j = 0; j < 80; j++) { const m = (a + b) / 2; if (pago(pv, m, k) > pmt) b = m; else a = m; } return a; }
  const alAnio = i => (Math.pow(1 + i, 12) - 1) * 100;
  const pascua = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, j = c >> 2, k = c % 4, m = Math.floor((a + 11 * h) / 319), r = (2 * e + 2 * j - k - h + m + 32) % 7, mes = Math.floor((h - m + r + 90) / 25), dia = (h - m + r + mes + 19) % 32; return new Date(y, mes - 1, dia); };
  /* Sábado pasa al viernes; domingo y martes, al lunes; miércoles y jueves, al viernes. No se mueven Año Nuevo, Carnaval, Viernes Santo ni Navidad */
  const traslado = d => mas(d, [1, 0, -1, 2, 1, 0, -1][d.getDay()]);
  const feriados = y => {
    const p = pascua(y), f = (m, d) => new Date(y, m, d), t = (m, d) => traslado(f(m, d)), v = f(10, 2).getDay();
    /* 2 y 3 de noviembre van juntos: [movimiento del 2, movimiento del 3] según el día en que cae el 2 */
    const [a, b] = { 0: [1, 1], 1: [0, 0], 2: [0, -2], 3: [1, 1], 4: [0, 0], 5: [0, -2], 6: [-1, 1] }[v];
    return [[f(0, 1), 'Año Nuevo'], [mas(p, -48), 'Lunes de Carnaval'], [mas(p, -47), 'Martes de Carnaval'], [mas(p, -2), 'Viernes Santo'], [t(4, 1), 'Día del Trabajo'], [t(4, 24), 'Batalla de Pichincha'], [t(7, 10), 'Primer Grito de Independencia'], [t(9, 9), 'Independencia de Guayaquil'], [mas(f(10, 2), a), 'Día de los Difuntos'], [mas(f(10, 3), b), 'Independencia de Cuenca'], [f(11, 25), 'Navidad']].sort((q, r) => q[0] - r[0]);
  };
  const habil = d => { const f = feriados(d.getFullYear()).map(x => +x[0]); while (d.getDay() % 6 === 0 || f.includes(+d)) d = mas(d, 1); return d; };
  /* Día de vencimiento en el SRI según el noveno dígito del RUC */
  const diaSri = dig => 10 + 2 * ((dig + 9) % 10);
  const venceSri = (dig, desde, meses) => { for (let k = 0; k < 24; k++) { const b = new Date(desde.getFullYear(), desde.getMonth() + k, diaSri(dig)); if (meses && !meses.includes(b.getMonth() + 1)) continue; const d = habil(b); if (d >= desde) return d; } return null; };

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
  const R = d => C.registrar(Object.assign({ pais: 'ec', actualizado: REVISADO, fuentesTitulo: 'Fuentes' }, d, d.desdeTexto && { desdeTexto: h => sinNulos(d.desdeTexto(h)) }));
  const campo = tipo => (id, label, valor, nota) => ({ id, label, tipo, valor, nota });
  const din = campo('dinero'), pct = campo('pct'), dt = campo('fecha'), txt = campo('texto');
  const num = (id, label, valor, u, nota) => ({ id, label, tipo: 'num', valor, u, nota });
  const op = (id, label, valor, opciones, nota) => ({ id, label, tipo: 'opciones', valor, opciones, nota });
  const siNo = (id, label, valor, nota) => op(id, label, valor || 'no', [['no', 'No'], ['si', 'Sí']], nota);
  const region = () => op('r', 'Región', 'sierra', REGIONES);
  const COR = { a: '#4fc1c6', b: '#e8452c', c: '#f7e463', d: '#8c9bff', e: '#ff9f6b' };
  const primero = h => h.montos[0];
  const deRegion = h => /costa|galapagos|guayaquil|guayas|manabi|manta|machala|el oro|esmeraldas|los rios|babahoyo|santa elena|santo domingo/.test(h.texto) ? 'costa' : /sierra|amazon|oriente|quito|pichincha|cuenca|azuay|loja|ambato|riobamba|ibarra/.test(h.texto) ? 'sierra' : undefined;
  const LEY = 'La Asamblea aprobó el 23 de diciembre de 2026 que los décimos generados desde enero de 2027 paguen aporte al IESS: 9,45% el trabajador y 11,15% la empresa. Al cierre de esta revisión faltaba su publicación en el Registro Oficial.';
  const conDescuento = () => siNo('ley', '¿Restar el nuevo aporte al IESS sobre los décimos?', D.leyDecimos);
  const proxDia = (dia, meses) => hoy => { for (let k = 0; k < 24; k++) { const d = new Date(hoy.getFullYear(), hoy.getMonth() + k, dia); if (meses && !meses.includes(d.getMonth() + 1)) continue; if (d >= hoy) return d; } return null; };

  C.datosPais('ec', {
    datos: D, // sin "dolar": la moneda de Ecuador es el dólar, así que no hay conversor ni "ver en dólares"
    temas: 'salario básico, décimos, IESS, despido, IVA, impuesto a la renta, RIMPE, jubilación, matrícula',
    /* Las generales traen montos en pesos argentinos: 1.000.000 pasa a 1.000 dólares */
    escalaMontos: 0.001,
    valoresGenerales: {
      'general/interes-compuesto': { tasa: 5 }, 'general/interes-simple': { tasa: 5 }, 'general/prestamo': { tna: 15.7 }, 'general/plazo-fijo': { tna: 5 },
      'general/conversor-tasas': { tna: 15.7 }, 'general/inflacion-acumulada': { mensual: 0.16 }, 'general/poder-adquisitivo': { inf: 2 },
      'general/cuotas-o-contado': { inf: 0.16 }, 'general/ahorro-objetivo': { tasa: 5 }, 'general/sistema-aleman': { tna: 8.4 },
      'general/tarjeta-pago-minimo': { tna: 16, iva: 0 }, 'general/recargo-tarjeta': { com: 4, iva: 15 }, 'general/crecimiento-ventas': { inf: 2 }, 'general/ganancia-por-venta': { imp: 0 },
      'general/costo-viaje': { precio: 0.81 }, 'general/rendimiento-auto': { precio: 0.81 }, 'general/consumo-electrico': { precio: 0.1 }
    },
    ejemplos: ['cuánto me queda de 900 con el IESS', 'décimo cuarto en la Sierra', 'me despidieron y ganaba 700', 'IVA de 250', 'planilla de luz de 220 kWh', 'cuota de un préstamo de 5000 a 24 meses'],
    perfiles: {
      empleado: { nombre: 'Trabajo en relación de dependencia', calcs: ['ec/sueldo-liquido', 'ec/decimo-tercero', 'ec/decimo-cuarto', 'ec/fondos-de-reserva', 'ec/utilidades', 'ec/horas-extra', 'ec/despido', 'ec/gastos-personales'] },
      independiente: { nombre: 'Facturo por mi cuenta', calcs: ['ec/factura-con-retenciones', 'ec/impuesto-renta', 'ec/iva-mensual', 'ec/vencimientos-sri', 'ec/afiliacion-voluntaria'] },
      negocio: { nombre: 'Tengo un negocio', calcs: ['ec/que-regimen-conviene', 'ec/rimpe-negocio-popular', 'ec/rimpe-emprendedor', 'ec/costo-empleado', 'ec/precio-de-venta', 'ec/comision-tarjetas'] },
      jubilado: { nombre: 'Soy jubilado o adulto mayor', calcs: ['ec/devolucion-iva-adultos-mayores', 'ec/luz-tercera-edad', 'ec/montepio', 'ec/plazo-fijo'] },
      futuro: { nombre: 'Me quiero jubilar', calcs: ['ec/edad-jubilacion', 'ec/jubilacion-iess', 'ec/promedio-jubilacion', 'ec/ahorro-retiro'] },
      casa: { nombre: 'Arriendo o quiero mi casa', calcs: ['ec/credito-biess', 'ec/credito-vivienda-vip-vis', 'ec/cuanto-me-prestan', 'ec/gastos-compra-casa', 'ec/entrada-arriendo', 'ec/arrendar-o-comprar'] }
    },
    /* Franja de la portada: novedades con fecha de salida, para que no queden viejas */
    avisos: hoy => [
      ['2027-12-31', `Salario básico 2027: ${$f(D.sbu)} por mes`, 'ec/salario-basico.html'],
      ['2027-03-15', 'Décimo cuarto en la Costa y Galápagos: hasta el 15 de marzo', 'ec/decimo-cuarto.html'],
      ['2027-04-15', 'Utilidades: se pagan hasta el 15 de abril', 'ec/utilidades.html'],
      ['2027-08-15', 'Décimo cuarto en la Sierra y Amazonía: hasta el 15 de agosto', 'ec/decimo-cuarto.html'],
      ['2027-03-28', 'La renta de 2026 se declara en marzo', 'ec/impuesto-renta.html'],
      ['2027-12-31', 'Feriados de 2027: fechas y puentes', 'ec/feriados.html']
    ].filter(a => hoy <= parse(a[0])).map(([, texto, url]) => ({ texto, url })),
    vencimientos: [
      { perfiles: ['empleado'], titulo: 'Décimo cuarto en la Costa y Galápagos', detalle: 'Se paga hasta el 15 de marzo.', proxima: proxDia(15, [3]) },
      { perfiles: ['empleado'], titulo: 'Décimo cuarto en la Sierra y Amazonía', detalle: 'Se paga hasta el 15 de agosto.', proxima: proxDia(15, [8]) },
      { perfiles: ['empleado'], titulo: 'Décimo tercero', detalle: 'Se paga hasta el 24 de diciembre.', proxima: proxDia(24, [12]) },
      { perfiles: ['empleado', 'negocio'], titulo: 'Utilidades', detalle: 'Se pagan hasta el 15 de abril.', proxima: proxDia(15, [4]) },
      { perfiles: ['independiente'], titulo: 'IVA mensual, primer vencimiento', detalle: 'Va del 10 al 28 de cada mes según el noveno dígito de tu RUC.', proxima: proxDia(10) },
      { perfiles: ['empleado', 'independiente'], titulo: 'Declaración de la renta', detalle: 'En marzo, según el noveno dígito de tu cédula o RUC.', proxima: proxDia(10, [3]) }
    ],
    util: { $f, n, D, F, REVISADO, entero, pos, porTabla, renta, rebaja, rentaEmpleado, conLey, REGIONES, luz, diasVacaciones, parse, mas, dias, fecha, antiguedad, pendientes, pago, mensual, tasaDe, alAnio, feriados, habil, diaSri, venceSri, error, salida, R, din, pct, dt, txt, num, op, siNo, region, COR, primero, deRegion, LEY, conDescuento }
  });

  /* ---------- Textos de la interfaz ---------- */
  const ES = C.textos.es;
  C.textos.ec = Object.assign({}, ES, {
    locale: 'es-EC',
    bienvenida: `<h1>Calculadoras de sueldo, IESS, impuestos y finanzas en Ecuador</h1>
          <p class="lead">Cifras con fecha y fuente, el resultado explicado en palabras simples y escenarios para comparar antes de decidir.</p>`,
    cats: { jubilacion: 'IESS y jubilación', impuestos: 'Impuestos y SRI', hogar: 'Casa, auto y tarifas', utiles: 'Trámites y fechas' },
    menu: z => [['ec/index.html#todas', 'Calculadoras'], ...(z ? [[z.url, z.nombre]] : []), ['ec/perfil.html', 'Mi perfil']],
    pieMenu: [['ec/index.html', 'Calculadoras de Ecuador'], ['ec/provincias.html', 'Mapa de provincias'], ['como-calculamos.html', 'Cómo calculamos'], ['acerca.html', 'Quiénes somos'], ['contacto.html', 'Contacto'], ['privacidad.html', 'Privacidad y cookies']],
    consejos: Object.assign({}, ES.consejos, {
      impuestos: 'para decisiones importantes consulta con un contador o con el SRI', trabajo: 'ante un despido o un reclamo consulta con el Ministerio del Trabajo o un abogado laboral', jubilacion: 'antes de iniciar un trámite confirma tus aportes con el IESS',
      finanzas: 'antes de invertir o endeudarte, revisa las condiciones finales con la institución', negocios: 'compara los números con los de tu negocio antes de decidir', hogar: 'confirma los valores finales antes de pagar', otro: 'confirma los datos en la institución antes de decidir'
    }),
    completar: 'Completa los datos para ver el resultado.', revisar: 'Revisa los datos.',
    armarPerfil: '<a href="perfil.html">Arma tu perfil</a> y te mostramos solo lo que te sirve, con tus próximos vencimientos.',
    preguntale: 'Pregúntale a la calculadora', sinResultados: 'No hay calculadoras con ese nombre. Prueba con otra palabra.', noEntendi: t => `No entendí bien. Prueba nombrando el tema: ${t}…`,
    perfil: Object.assign({}, ES.perfil, { bajada: 'Marca lo que eres y armamos tu tablero: las calculadoras que te sirven y tus próximos vencimientos. Se guarda solo en este navegador, no se envía a ningún lado.', nota: 'Fechas generales: confírmalas en el organismo oficial.', elegi: 'Elige al menos un perfil arriba.', vacio: 'Todavía no eliges un perfil.' }),
    buscar: (k, z) => `Buscar entre las ${k} calculadoras${z ? ` (y ${z})` : ''}`, buscarEj: 'Ej.: décimo tercero, IESS, despido, matrícula, IVA…',
    mostrando: () => 'Las de Ecuador usan reglas y cifras ecuatorianas. Las de matemática, salud, conversiones y ahorro sirven en cualquier país.'
  });
})();
