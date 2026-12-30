/* Colombia: cifras oficiales, textos de la interfaz (de "tú") y herramientas que comparten sus calculadoras.
   Las calculadoras están en co-trabajo.js, co-pension.js, co-impuestos.js, co-negocios.js, co-finanzas.js y co-vida.js;
   lo que depende del departamento, en co-departamentos-datos.js y co-departamentos.js.
   Al actualizar una cifra, cambiar también REVISADO. ENERO: UVT definitiva, IPC del año anterior, UVB y tarifas notariales. */
(function () {
  'use strict';
  const C = window.Calc;
  const $f = (x, f) => C.fmt(x, f || 'dinero', 'co');
  const n = (x, d = 2) => x.toLocaleString('es-CO', { maximumFractionDigits: d });
  const REVISADO = '2026-12-30';

  /* ---------- Cifras vigentes ---------- */
  const D = {
    sm: 1927746, aux: 294254, sm26: 1750905, aux26: 249095, // Decretos 1985 y 1986 de 2026, desde el 1/1/2027
    uvt: 55673, uvt26: 52374, // 2027: proyecto de resolución de la DIAN del 25/11/2026. Confirmar cuando salga la definitiva
    uvb26: 12110, ipc25: 5.10, ipcNov: 6.62, trm: 3386.60,
    usura: 29.27, moraDian: 27.27, // diciembre de 2026
    horas: 210, // 42 horas por semana desde el 15/7/2026
    /* Ley 2646 de 2026, art. 25: hasta cuántos salarios mínimos, % del trabajador, % del independiente */
    salud: [[3, 4, 12.5], [4, 4.5, 13], [10, 5.5, 13.5], [20, 6, 14], [Infinity, 6.5, 14]],
    arl: { 1: 0.522, 2: 1.044, 3: 2.436, 4: 4.35, 5: 6.96 },
    /* Renta de personas naturales [desde UVT, %, UVT fijas] y topes por año gravable */
    renta: {
      2026: { uvt: 52374, t: [[0, 0, 0], [1090, 19, 0], [1700, 28, 116], [4100, 33, 788], [8670, 35, 2296], [18970, 37, 5901], [31000, 39, 10352]], exenta: 790, tope: 1340, dep: 72, ingresos: 1400 },
      2027: { uvt: 55673, t: [[0, 0, 0], [720, 9, 0], [1090, 19, 33], [1700, 28, 149], [4100, 33, 821], [8670, 35, 2329], [18970, 37, 5934], [31000, 39, 10385]], exenta: 630, tope: 1180, dep: 40, ingresos: 1040 }
    },
    ret383: [[0, 0, 0], [65, 9, 0], [95, 19, 3], [150, 28, 13], [360, 33, 72], [640, 35, 164], [945, 37, 271], [2300, 39, 772]],
    vehiculo: [[59069000, 1.5], [132903000, 2.5], [Infinity, 3.5]], // Decreto 1957 de 2026
    semanasMujer: { 2026: 1250, 2027: 1225, 2028: 1200, 2029: 1175, 2030: 1150, 2031: 1125, 2032: 1100, 2033: 1075, 2034: 1050, 2035: 1025, 2036: 1000 }
  };

  const F = {
    sm: { t: 'Salario mínimo y auxilio de transporte de 2027 (Decretos 1985 y 1986 de 2026)', url: 'https://www.elcolombiano.com/negocios/gobierno-oficializa-decreto-aumento-salario-minimo-auxilio-transporte-JG45250854' },
    ley: { t: 'Ley 2646 de 2026 (Presidencia)', url: 'https://dapre.presidencia.gov.co/normativa/normativa/LEY%20No.%202646%20DEL%2024%20DICIEMBRE%20DE%202026%201.pdf' },
    leyRes: { t: 'Resumen de la reforma tributaria, Gerencie', url: 'https://www.gerencie.com/reforma-tributaria-2026.html' },
    nomina: { t: 'Ley 2646 y nómina 2027, Bitákora', url: 'https://bitakora.co/ley-de-rescate-economico-nomina/' },
    uvt: { t: 'DIAN: proyecto de resolución de la UVT 2027', url: 'https://www.dian.gov.co/normatividad/Proyectosnormas/Proyecto-Resolucion-000000-de-25-11-2026.pdf' },
    horas: { t: 'Horas extras y recargos, Gerencie', url: 'https://www.gerencie.com/horas-extras-y-recargos-nocturnos-dominicales-y-festivos.html' },
    ley2381: { t: 'Ley 2381 de 2024, Función Pública', url: 'https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=246356' },
    reforma: { t: 'La reforma pensional empieza el 1 de abril de 2027', url: 'https://actualicese.com/corte-constitucional-niega-aplazamiento-de-la-reforma-pensional-colpensiones-entra-en-la-recta-final-hacia-abril-de-2027/' },
    arl: { t: 'Tarifas de riesgos laborales', url: 'https://www.gerencie.com/cotizacion-a-riesgos-laborales-segun-nivel-de-riesgo.html' },
    despido: { t: 'Indemnización por despido (art. 64 del Código Sustantivo del Trabajo)', url: 'https://www.lafm.com.co/actualidad/indemnizacion-despido-sin-justa-causa-2026-396441' },
    renta: { t: 'Tarifas de renta de personas naturales', url: 'https://siemprealdia.co/colombia/impuestos/tarifas-del-impuesto-de-renta-para-personas-naturales/' },
    usura: { t: 'Tasa de usura certificada por la Superfinanciera', url: 'https://www.ambitojuridico.com/noticias/comercial/tasa-de-usura-para-diciembre-sera-de-2927' }
  };

  /* ---------- Cuentas compartidas ---------- */
  const tarifa = (uvts, t) => { let r = t[0]; for (const x of t) if (uvts > x[0]) r = x; return { imp: r[2] + (uvts - r[0]) * r[1] / 100, tasa: r[1] }; };
  const tramoSalud = ibc => D.salud.find(x => ibc <= x[0] * D.sm + 0.5);
  const saludTrab = ibc => tramoSalud(ibc)[1], saludInd = ibc => tramoSalud(ibc)[2];
  /* Fondo de Solidaridad Pensional: Ley 100 hasta marzo de 2027; Ley 2381 desde abril */
  function fsp(ibc, abril) {
    const k = ibc / D.sm; if (k < 4) return 0;
    if (abril) return k < 7 ? 1.5 : k < 11 ? 1.8 : k < 19 ? 2.5 : k <= 20 ? 2.8 : 3;
    return k < 16 ? 1 : k < 17 ? 1.2 : k < 18 ? 1.4 : k < 19 ? 1.6 : k <= 20 ? 1.8 : 2;
  }
  const baseIBC = x => Math.max(D.sm, Math.min(x, 25 * D.sm));
  /* Lo que se descuenta al trabajador. integral: cotiza sobre 70 % */
  function aportes(sal, abril, integral) {
    const ibc = baseIBC(integral ? sal * 0.7 : sal), r = { ibc, tSalud: saludTrab(ibc), tFsp: fsp(ibc, abril) };
    r.salud = ibc * r.tSalud / 100; r.pension = ibc * 0.04; r.fsp = ibc * r.tFsp / 100; r.total = r.salud + r.pension + r.fsp; return r;
  }
  /* Retención por salarios, procedimiento 1 (art. 383), con los topes anuales de la Ley 2646 divididos en 12 */
  function retencion(ingreso, ap, o = {}) {
    const u = D.uvt, a = Math.max(0, ingreso - ap), ded = (o.dep ? Math.min(ingreso * 0.1, 32 * u) : 0) + Math.min(o.viv || 0, 100 * u) + Math.min(o.prep || 0, 16 * u) + Math.min(o.vol || 0, ingreso * 0.3);
    const ex = Math.min(Math.max(0, a - ded) * 0.25, 630 / 12 * u), lim = Math.min(a * 0.4, 1180 / 12 * u), resta = Math.min(ded + ex, lim), base = a - resta, r = tarifa(base / u, D.ret383);
    return { a, ded, ex, resta, base, uvt: base / u, tasa: r.tasa, imp: r.imp * u };
  }
  /* Aportes de un independiente: 40% del ingreso */
  function seguridad(h, riesgo = 1) { const ibc = Math.max(D.sm, Math.min(h * 0.4, 25 * D.sm)), r = { ibc, salud: ibc * saludInd(ibc) / 100, pension: ibc * 0.16, fsp: ibc * fsp(ibc) / 100, arl: ibc * D.arl[riesgo] / 100 }; r.total = r.salud + r.pension + r.fsp + r.arl; return r; }
  const conAux = sal => sal <= 2 * D.sm;
  function neto(sal, o = {}) {
    const ap = aportes(sal, o.abril), aux = o.sinAux || !conAux(sal) ? 0 : D.aux, rt = retencion(sal, ap.total, o);
    return { ap, aux, rt, neto: sal + aux - ap.total - rt.imp };
  }
  /* Renta anual de una persona con ingresos de trabajo */
  function renta(anio, v) {
    const p = D.renta[anio], u = p.uvt, a = Math.max(0, v.ing - (v.ap || 0)), ded = v.ded || 0, ex = v.sin25 ? 0 : Math.min(Math.max(0, a - ded) * 0.25, p.exenta * u), resta = Math.min(ded + ex, a * 0.4, p.tope * u);
    const dep = Math.min(4, v.dep || 0) * p.dep * u, com = Math.min((v.com || 0) * 0.01, 240 * u), base = Math.max(0, a - resta - dep - com), r = tarifa(base / u, p.t);
    return { a, ex, resta, dep, com, base, uvt: base / u, tasa: r.tasa, imp: r.imp * u, u, p };
  }

  const entero = x => Math.max(0, Math.floor(x || 0)), pos = x => Math.max(0, x || 0);
  const parse = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const mas = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
  const dias = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  /* Días laborales: meses de 30 y años de 360, contando los dos extremos */
  const dias360 = (a, b) => { const f = d => d.getMonth() === 1 && mas(d, 1).getMonth() === 2 ? 30 : Math.min(30, d.getDate()); return (b.getFullYear() - a.getFullYear()) * 360 + (b.getMonth() - a.getMonth()) * 30 + f(b) - Math.min(30, a.getDate()) + 1; };
  const fecha = d => d.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
  const pago = (pv, i, k) => i ? pv * i / (1 - Math.pow(1 + i, -k)) : pv / k;
  function tasaDe(pv, pmt, k) { let a = 0, b = 2; for (let j = 0; j < 80; j++) { const m = (a + b) / 2; if (pago(pv, m, k) > pmt) b = m; else a = m; } return a; }
  /* En Colombia las tasas se publican efectivas anuales (EA) */
  const aMes = ea => Math.pow(1 + pos(ea) / 100, 1 / 12) - 1, alAnio = i => (Math.pow(1 + i, 12) - 1) * 100;
  /* Festivos: fijos, los que la Ley 51 de 1983 pasa al lunes y los que dependen de la Pascua. Desde 2026, también Chiquinquirá (Ley 2578) */
  function pascua(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), q = h + l - 7 * m + 114; return new Date(y, Math.floor(q / 31) - 1, q % 31 + 1); }
  const alLunes = d => mas(d, (8 - d.getDay()) % 7);
  function festivos(y) {
    const p = pascua(y), f = (m, d, t) => [new Date(y, m - 1, d), t], l = (m, d, t) => [alLunes(new Date(y, m - 1, d)), t], s = (k, t) => [mas(p, k), t];
    return [f(1, 1, 'Año Nuevo'), l(1, 6, 'Reyes Magos'), l(3, 19, 'San José'), s(-3, 'Jueves Santo'), s(-2, 'Viernes Santo'), f(5, 1, 'Día del Trabajo'), s(43, 'Ascensión del Señor'), s(64, 'Corpus Christi'), s(71, 'Sagrado Corazón'), l(6, 29, 'San Pedro y San Pablo'), ...(y >= 2026 ? [l(7, 9, 'Virgen de Chiquinquirá')] : []), f(7, 20, 'Independencia'), f(8, 7, 'Batalla de Boyacá'), l(8, 15, 'Asunción de la Virgen'), l(10, 12, 'Día de la Raza'), l(11, 1, 'Todos los Santos'), l(11, 11, 'Independencia de Cartagena'), f(12, 8, 'Inmaculada Concepción'), f(12, 25, 'Navidad')].sort((a, b) => a[0] - b[0]);
  }

  /* ---------- Armado de las calculadoras ---------- */
  const error = t => ({ error: t });
  /* salida(rótulo, valor, filas, explicación, { f, u, barra, ranking, html }) */
  const salida = (l, v, filas, explicacion, o = {}) => {
    const fs = (filas || []).filter(Boolean).map(f => ({ l: f[0], v: f[1], f: f[2], u: f[3] }));
    if ([v, ...fs.map(f => f.v)].some(x => typeof x === 'number' && !isFinite(x))) return error('Revisa los datos: falta completar algún campo.');
    return { principal: { l, v, f: o.f, u: o.u }, filas: fs, explicacion: [].concat(explicacion).filter(Boolean), barra: o.barra && o.barra.filter(x => x[1] > 0).map(([l, v, c]) => ({ l, v, c })), ranking: o.ranking, html: o.html };
  };
  const R = d => C.registrar(Object.assign({ pais: 'co', actualizado: REVISADO, fuentesTitulo: 'Fuentes' }, d));
  const campo = tipo => (id, label, valor, nota) => ({ id, label, tipo, valor, nota });
  const din = campo('dinero'), pct = campo('pct'), dt = campo('fecha'), txt = campo('texto');
  const num = (id, label, valor, u, nota) => ({ id, label, tipo: 'num', valor, u, nota });
  const op = (id, label, valor, opciones, nota) => ({ id, label, tipo: 'opciones', valor, opciones, nota });
  const siNo = (id, label, valor, nota) => op(id, label, valor || 'no', [['no', 'No'], ['si', 'Sí']], nota);
  const COR = { a: '#4fc1c6', b: '#e8452c', c: '#f7e463', d: '#8c9bff', e: '#ff9f6b' };
  const notaUVT = `Usa la UVT de ${$f(D.uvt)} que propuso la DIAN para 2027. El 30 de diciembre de 2026 todavía no encontramos la resolución definitiva.`;
  const notaLey = 'Aplica la Ley 2646 de 2026, publicada el 24 de diciembre. La DIAN y los ministerios aún pueden reglamentar detalles.';

  const proxDia = (dia, mes) => hoy => { for (let k = 0; k < 24; k++) { const d = new Date(hoy.getFullYear(), hoy.getMonth() + k, dia); if (mes != null && d.getMonth() !== mes) continue; if (d >= hoy) return d; } return null; };

  C.datosPais('co', {
    datos: D,
    dolar: { url: 'https://co.dolarapi.com/v1/cotizaciones', local: 'Pesos', tipos: [['USD', 'Dólar']], ejemplo: '3.400' },
    temas: 'sueldo neto, liquidación, prima, cesantías, renta, IVA, pensión, crédito',
    notaVencimientos: 'Fechas generales. Los plazos de la DIAN dependen de los últimos dígitos de tu NIT o cédula.',
    /* Las generales traen montos argentinos: 1.000.000 pasa a 3.000.000 de pesos colombianos */
    escalaMontos: 3,
    valoresGenerales: {
      'general/interes-compuesto': { tasa: 11 }, 'general/interes-simple': { tasa: 11 }, 'general/prestamo': { tna: 22 }, 'general/plazo-fijo': { tna: 11 },
      'general/conversor-tasas': { tna: 24 }, 'general/inflacion-acumulada': { mensual: 0.5 }, 'general/poder-adquisitivo': { inf: 6.6 },
      'general/cuotas-o-contado': { inf: 0.5 }, 'general/ahorro-objetivo': { tasa: 10 }, 'general/sistema-aleman': { tna: 13 },
      'general/tarjeta-pago-minimo': { tna: 26, iva: 0 }, 'general/recargo-tarjeta': { com: 3, iva: 19 }, 'general/crecimiento-ventas': { inf: 6.6 }, 'general/ganancia-por-venta': { imp: 19 },
      'general/costo-viaje': { precio: 4300 }, 'general/rendimiento-auto': { precio: 4300 }, 'general/consumo-electrico': { precio: 900 }
    },
    ejemplos: ['cuánto me queda si gano 3 millones', 'liquidación con sueldo de 2500000', 'prima con sueldo de 2 millones', 'IVA de 150000', 'cuánto rinden 10 millones en un CDT', 'debo declarar renta'],
    perfiles: {
      empleado: { nombre: 'Trabajo con contrato laboral', calcs: ['co/sueldo-neto', 'co/prima-de-servicios', 'co/cesantias', 'co/vacaciones', 'co/horas-extras', 'co/liquidacion', 'co/debo-declarar-renta', 'co/cuota-monetaria'] },
      contratista: { nombre: 'Soy independiente o contratista', calcs: ['co/seguridad-social-independiente', 'co/cuenta-de-cobro', 'co/tarifa-independiente', 'co/contrato-o-prestacion-de-servicios', 'co/debo-declarar-renta'] },
      negocio: { nombre: 'Tengo un negocio o empleados', calcs: ['co/costo-empleado', 'co/regimen-simple', 'co/iva-por-pagar', 'co/retencion-en-la-fuente', 'co/ica', 'co/comision-datafono'] },
      hogar: { nombre: 'Empleo a alguien en mi casa', calcs: ['co/empleada-domestica-por-dias', 'co/costo-empleado', 'co/liquidacion'] },
      pensionado: { nombre: 'Soy pensionado', calcs: ['co/pension-neta', 'co/cdt', 'co/debo-declarar-renta'] },
      futuro: { nombre: 'Me quiero pensionar', calcs: ['co/cuanto-falta-para-pensionarme', 'co/mesada-colpensiones', 'co/regimen-de-transicion', 'co/reforma-pensional'] },
      casa: { nombre: 'Quiero comprar casa o carro', calcs: ['co/credito-hipotecario', 'co/subsidio-de-vivienda', 'co/gastos-de-escritura', 'co/impuesto-vehicular', 'co/credito-de-vehiculo'] }
    },
    /* Franja de la portada: novedades con fecha de salida, para que no queden viejas */
    avisos: hoy => [
      ['2027-02-15', `Salario mínimo 2027: ${$f(D.sm)} y auxilio de transporte de ${$f(D.aux)}`, 'co/salario-minimo.html'],
      ['2027-02-28', 'La salud sube para sueldos de más de tres salarios mínimos', 'co/descuento-de-salud.html'],
      ['2027-01-31', 'Los intereses de tus cesantías se pagan hasta el 31 de enero', 'co/intereses-de-cesantias.html'],
      ['2027-02-14', 'Las cesantías se consignan hasta el 14 de febrero', 'co/cesantias.html'],
      ['2027-04-15', 'La reforma pensional empieza el 1 de abril de 2027', 'co/reforma-pensional.html'],
      ['2027-07-15', 'El recargo dominical sube a 100% el 1 de julio', 'co/dominicales-y-festivos.html'],
      ['2027-10-26', 'Declaración de renta: busca tu fecha por cédula', 'co/fecha-declaracion-de-renta.html']
    ].filter(a => hoy <= parse(a[0])).map(([, texto, url]) => ({ texto, url })),
    vencimientos: [
      { perfiles: ['empleado', 'negocio', 'hogar'], titulo: 'Intereses de cesantías', detalle: 'El empleador los paga al trabajador hasta el 31 de enero.', proxima: proxDia(31, 0) },
      { perfiles: ['empleado', 'negocio', 'hogar'], titulo: 'Consignación de cesantías', detalle: 'Se consignan en el fondo hasta el 14 de febrero.', proxima: proxDia(14, 1) },
      { perfiles: ['empleado', 'negocio', 'hogar'], titulo: 'Prima de junio', detalle: 'La primera mitad se paga a más tardar el 30 de junio.', proxima: proxDia(30, 5) },
      { perfiles: ['empleado', 'negocio', 'hogar'], titulo: 'Prima de diciembre', detalle: 'La segunda mitad se paga en los primeros 20 días de diciembre.', proxima: proxDia(20, 11) },
      { perfiles: ['empleado', 'contratista', 'pensionado'], titulo: 'Empieza la declaración de renta', detalle: 'Los plazos van del 10 de agosto al 26 de octubre de 2027, según tu cédula.', proxima: proxDia(10, 7) },
      { perfiles: ['negocio'], titulo: 'Renovación de la matrícula mercantil', detalle: 'Se renueva cada año hasta el 31 de marzo en tu cámara de comercio.', proxima: proxDia(31, 2) }
    ],
    util: { $f, n, D, F, tarifa, saludTrab, saludInd, fsp, baseIBC, aportes, seguridad, retencion, conAux, neto, renta, entero, pos, parse, mas, dias, dias360, fecha, pago, tasaDe, aMes, alAnio, festivos, error, salida, R, din, pct, dt, txt, num, op, siNo, COR, notaUVT, notaLey, REVISADO }
  });

  /* ---------- Textos de la interfaz ---------- */
  const ES = C.textos.es;
  C.textos.co = Object.assign({}, ES, {
    locale: 'es-CO',
    bienvenida: `<h1>Calculadoras de sueldo, impuestos, pensión y finanzas en Colombia</h1>
          <p class="lead">Cifras con fecha y fuente, el resultado explicado en palabras simples y escenarios para comparar antes de decidir.</p>`,
    cats: { jubilacion: 'Pensión y seguridad social', trabajo: 'Trabajo y nómina', impuestos: 'Impuestos y DIAN', negocios: 'Negocios e independientes', utiles: 'Trámites y ayudas' },
    menu: z => [['co/index.html#todas', 'Calculadoras'], ...(z ? [[z.url, z.nombre]] : []), ['co/perfil.html', 'Mi perfil']],
    pieMenu: [['co/index.html', 'Calculadoras de Colombia'], ['co/departamentos.html', 'Mapa de departamentos'], ['como-calculamos.html', 'Cómo calculamos'], ['acerca.html', 'Quiénes somos'], ['contacto.html', 'Contacto'], ['privacidad.html', 'Privacidad y cookies']],
    consejos: Object.assign({}, ES.consejos, {
      impuestos: 'para decisiones importantes consulta a un contador o a la DIAN', trabajo: 'ante un despido o un reclamo acércate al Ministerio del Trabajo o a un abogado laboral', jubilacion: 'antes de iniciar un trámite confirma tus datos con Colpensiones o tu fondo',
      finanzas: 'antes de invertir o endeudarte, revisa las condiciones finales con la entidad', negocios: 'para decisiones importantes de tu negocio, apóyate en un contador',
      hogar: 'confirma los precios con tu proveedor', dolar: 'los precios cambian durante el día, así que confírmalos con tu banco o casa de cambio', mercadopago: 'confirma las comisiones en la aplicación', otro: 'verifica los datos antes de tomar decisiones importantes'
    }),
    completar: 'Completa los datos para ver el resultado.', revisar: 'Revisa los datos.',
    armarPerfil: '<a href="perfil.html">Arma tu perfil</a> y te mostramos solo lo que te sirve, con tus próximos vencimientos.',
    preguntale: 'Pregúntale a la calculadora', buscar: (k, z) => `Buscar entre las ${k} calculadoras${z ? ` (y ${z})` : ''}`, buscarEj: 'Ej.: liquidación, prima, renta, CDT, gasolina…',
    sinResultados: 'No hay calculadoras con ese nombre. Prueba con otra palabra.', mostrando: () => 'Las de Colombia usan reglas y cifras colombianas. Las de matemática, salud, conversiones y ahorro sirven en cualquier país.',
    noEntendi: t => `No entendí bien. Prueba nombrando el tema: ${t}…`,
    perfil: Object.assign({}, ES.perfil, { bajada: 'Marca lo que eres y armamos tu tablero: las calculadoras que te sirven y tus próximos vencimientos. Se guarda solo en este navegador, no se envía a ningún lado.', nota: 'Fechas generales: confírmalas en el organismo oficial.', elegi: 'Elige al menos un perfil arriba.', vacio: 'Todavía no eliges un perfil.' })
  });
})();
