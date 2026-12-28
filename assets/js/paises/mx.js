/* México: cifras oficiales, textos de la interfaz (de "tú") y herramientas que comparten sus calculadoras.
   Las calculadoras están en mx-trabajo.js, mx-imss.js, mx-impuestos.js, mx-finanzas.js y mx-vida.js;
   lo que depende del estado, en mx-estados-datos.js y mx-estados.js.
   Al actualizar una cifra, cambiar también REVISADO. ENERO: UMA, tarifa del ISR (Anexo 8) y subsidio para el empleo. */
(function () {
  'use strict';
  const C = window.Calc;
  const $f = (x, f) => C.fmt(x, f || 'dinero', 'mx');
  const n = (x, d = 2) => x.toLocaleString('es-MX', { maximumFractionDigits: d });
  const REVISADO = '2026-12-28';

  /* ---------- Cifras vigentes ---------- */
  const D = {
    /* CDMX, Código Fiscal art. 113, vigente en 2026: [límite inferior, cuota fija, factor] */
    isai: [[0.12, 327.29, 0.01446], [123988.82, 2120.18, 0.03083], [198382.04, 4413.73, 0.04028], [297572.77, 8409.14, 0.04699], [595145.68, 22392.10, 0.05219], [1487864.16, 68983.09, 0.05702], [2975728.35, 153821.12, 0.06185], [5732476.12, 324325.98, 0.06425], [14928323.93, 915159.21, 0.06495], [27529938.64, 1733634.09, 0.06546], [55059877.22, 3535743.88, 0.09018]],
    sm: 348.12, smFrontera: 462.91, // CONASAMI, DOF del 21/12/2026, desde el 1/1/2027
    uma: 117.31, umaMes: 3566.22, umaAnio: 42794.64, // INEGI, desde el 1/2/2026. La de 2027 rige desde el 1/2/2027
    udi: 9.005926, dolar: 19.89, inflacion: 4.68, // 28/12/2026
    /* Anexo 8 de la RMF 2026 [límite inferior, cuota fija, %]. Sigue igual en 2027 mientras la inflación acumulada no pase de 10 % */
    isrMes: [[0.01, 0, 1.92], [844.60, 16.22, 6.40], [7168.52, 420.95, 10.88], [12598.03, 1011.68, 16], [14644.65, 1339.14, 17.92], [17533.65, 1856.84, 21.36], [35362.84, 5665.16, 23.52], [55736.69, 10457.09, 30], [106410.51, 25659.23, 32], [141880.67, 37009.69, 34], [425642, 133488.54, 35]],
    isrAnio: [[0.01, 0, 1.92], [10135.12, 194.59, 6.40], [86022.12, 5051.37, 10.88], [151176.20, 12140.13, 16], [175735.67, 16069.64, 17.92], [210403.70, 22282.14, 21.36], [424353.98, 67981.92, 23.52], [668840.15, 125485.07, 30], [1276925.99, 307910.81, 32], [1702567.98, 444116.23, 34], [5107703.93, 1601862.46, 35]],
    subsidio: { pct: 0.1502, tope: 11492.66 }, // decreto del DOF 31/12/2025
    /* Cuotas del IMSS, % del salario base. ceav: cuota patronal de cesantía y vejez por año [hasta cuántas UMA, 2027, 2028, 2029, 2030] */
    imss: { exc: [1.10, 0.40], medicos: [1.05, 0.375], dinero: [0.70, 0.25], iv: [1.75, 0.625], ceavObrero: 1.125, fija: 20.40, guarderia: 1, retiro: 2, infonavit: 5, tope: 25,
      ceav: [[1.5, 3.807, 3.939, 4.070, 4.202], [2, 5.276, 5.701, 6.126, 6.552], [2.5, 6.157, 6.759, 7.360, 7.962], [3, 6.745, 7.464, 8.183, 8.902], [3.5, 7.164, 7.967, 8.770, 9.573], [4, 7.479, 8.345, 9.211, 10.077], [Infinity, 8.603, 9.694, 10.784, 11.875]] },
    jornada: { 2026: [48, 9], 2027: [46, 9], 2028: [44, 10], 2029: [42, 11], 2030: [40, 12] }, // horas por semana y horas extra dobles
    resico: [[25000, 1], [50000, 1.1], [83333.33, 1.5], [208333.33, 2], [Infinity, 2.5]], resicoTope: 5000000,
    retInteres: 0.68, mora: 2.07, parcial: [[12, 1.42], [24, 1.63], [Infinity, 1.97]],
    cetes: { 28: 6.35, 91: 6.50, 182: 6.70, 364: 7.03 }, // subasta del 22/12/2026
    cfe: { basico: 1.148, intermedio: 1.393, excedente: 4.080, dac: 6.837, dacFijo: 148.43 }, // diciembre de 2026, sin IVA
    bienestar: { mayores: 6400, mujeres: 3100, discapacidad: 3300 } // bimestral, 2026
  };

  const F = {
    sm: { t: 'DOF: salarios mínimos de 2027', url: 'https://sidof.segob.gob.mx/notas/docFuente/5808309' },
    isr: { t: 'SAT: Anexo 8 de la RMF 2026 (tarifas del ISR)', url: 'https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/documentos2026/rmf/anexos/Anexo-8-RMF-2026_DOF-28122025.pdf' },
    subsidio: { t: 'DOF: subsidio para el empleo', url: 'https://dof.gob.mx/nota_detalle_popup.php?codigo=5777649' },
    imss: { t: 'Cuotas del IMSS por ramo', url: 'https://idconline.mx/seguridad-social/2026/02/09/factores-de-las-cuotas-y-aportaciones-2026' },
    ceav: { t: 'Cuota patronal de cesantía y vejez, 2023 a 2030', url: 'https://www.pwc.com/mx/es/impuestos/archivo/novedades-fiscales/2022/27-11-2022-incremento-de-cuotas-patronales-de-rama-de-cesantia-en-edad-avanzada.pdf' },
    lft: { t: 'Ley Federal del Trabajo', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf' },
    jornada: { t: 'Reforma de la jornada laboral (DOF, 1 de mayo de 2026)', url: 'https://www.diputados.gob.mx/LeyesBiblio/ref/lft/LFT_ref52_01may26.pdf' },
    lisr: { t: 'Ley del Impuesto sobre la Renta', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf' },
    liva: { t: 'Ley del IVA', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf' },
    lss: { t: 'Ley del Seguro Social', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LSS.pdf' },
    reforma: { t: 'Reforma fiscal y Ley de Ingresos 2027', url: 'https://www.elcontribuyente.mx/2026/11/reforma-fiscal-2027-es-oficial-que-cambia-en-isr-resico-y-lif/' },
    recargos: { t: 'Ley de Ingresos 2027: recargos y retenciones', url: 'https://idconline.mx/fiscal-contable/2026/11/13/lif-2027-estimulos-fiscales-y-nuevas-tasas-de-recargos' },
    uma: { t: 'INEGI: valor de la UMA', url: 'https://www.inegi.org.mx/temas/uma/' }
  };

  /* ---------- Cuentas compartidas ---------- */
  const tarifa = (base, t) => { if (!(base > 0)) return { imp: 0, tasa: 0 }; let r = t[0]; for (const x of t) if (base >= x[0]) r = x; return { imp: r[1] + (base - r[0]) * r[2] / 100, tasa: r[2] }; };
  const isrMes = b => tarifa(b, D.isrMes).imp, isrAnio = b => tarifa(b, D.isrAnio).imp;
  const DIAS_MES = 30.4, SM_MES = D.sm * 365 / 12, subsidioMax = D.umaMes * D.subsidio.pct;
  /* Días de vacaciones por año cumplido (reforma de 2023) */
  const vacaciones = a => a < 1 ? 12 : a <= 5 ? 10 + 2 * Math.floor(a) : 20 + 2 * Math.ceil((Math.floor(a) - 5) / 5);
  const factorSDI = (anios, aguinaldo = 15, prima = 25) => (365 + aguinaldo + vacaciones(Math.max(1, anios)) * prima / 100) / 365;
  const ceav = (sbc, anio = 2027) => sbc <= D.sm ? 3.15 : D.imss.ceav.find(x => sbc / D.uma <= x[0])[Math.max(1, Math.min(4, anio - 2026))];
  /* Cuotas del trabajador por mes, a partir del salario base diario */
  function obrero(sbc, dias = DIAS_MES) {
    if (sbc / 1.0493 <= D.sm + 0.5) return { exc: 0, medicos: 0, dinero: 0, iv: 0, ceav: 0, total: 0, minimo: true };
    const i = D.imss, b = Math.min(sbc, i.tope * D.uma) * dias / 100, e = Math.max(0, Math.min(sbc, i.tope * D.uma) - 3 * D.uma) * dias / 100;
    const r = { exc: e * i.exc[1], medicos: b * i.medicos[1], dinero: b * i.dinero[1], iv: b * i.iv[1], ceav: b * i.ceavObrero };
    r.total = r.exc + r.medicos + r.dinero + r.iv + r.ceav; return r;
  }
  function patronal(sbc, riesgo = 0.54355, dias = DIAS_MES) {
    const i = D.imss, s = Math.min(sbc, i.tope * D.uma), b = s * dias / 100, e = Math.max(0, s - 3 * D.uma) * dias / 100;
    const r = { fija: D.uma * dias * i.fija / 100, exc: e * i.exc[0], medicos: b * i.medicos[0], dinero: b * i.dinero[0], riesgo: b * riesgo, iv: b * i.iv[0], guarderia: b * i.guarderia, retiro: b * i.retiro, ceav: b * ceav(s), infonavit: b * i.infonavit };
    /* Con salario mínimo el patrón paga también la parte del trabajador (art. 36 LSS) */
    r.obrera = sbc / 1.0493 <= D.sm + 0.5 ? b * 2.375 + e * i.exc[1] : 0;
    r.total = Object.values(r).reduce((a, x) => a + x, 0); return r;
  }
  /* Sueldo mensual bruto → neto */
  function neto(bruto, sbc) {
    const minimo = bruto <= SM_MES + 1, im = obrero(sbc || bruto / DIAS_MES * factorSDI(1));
    const tabla = minimo ? 0 : isrMes(bruto), sub = !minimo && bruto <= D.subsidio.tope ? Math.min(tabla, subsidioMax) : 0, cuota = minimo ? 0 : im.total;
    return { minimo, imss: cuota, tabla, subsidio: sub, isr: tabla - sub, neto: bruto - cuota - tabla + sub, tasa: tarifa(bruto, D.isrMes).tasa };
  }
  /* ISR de un pago extraordinario (aguinaldo, prima vacacional, PTU), art. 174 del Reglamento */
  function isrExtra(gravado, mensual) {
    if (!(gravado > 0) || mensual <= SM_MES + 1) return 0;
    const m = gravado / 365 * DIAS_MES; return gravado * (isrMes(mensual + m) - isrMes(mensual)) / m;
  }

  const entero = x => Math.max(0, Math.floor(x || 0)), pos = x => Math.max(0, x || 0);
  const parse = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const mas = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
  const dias = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const fecha = d => d.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
  const pago = (pv, i, k) => i ? pv * i / (1 - Math.pow(1 + i, -k)) : pv / k;
  /* Tasa mensual que iguala lo recibido con los pagos */
  function tasaDe(pv, pmt, k) { let a = 0, b = 2; for (let j = 0; j < 80; j++) { const m = (a + b) / 2; if (pago(pv, m, k) > pmt) b = m; else a = m; } return a; }
  const alAnio = i => (Math.pow(1 + i, 12) - 1) * 100;
  const lunes = (y, mes, k) => { const d = new Date(y, mes, 1); return mas(d, (8 - d.getDay()) % 7 + 7 * (k - 1)); };
  /* Descansos obligatorios del art. 74 de la LFT */
  const festivos = y => [[new Date(y, 0, 1), 'Año Nuevo'], [lunes(y, 1, 1), 'Constitución'], [lunes(y, 2, 3), 'Natalicio de Benito Juárez'], [new Date(y, 4, 1), 'Día del Trabajo'], [new Date(y, 8, 16), 'Independencia'], ...(y % 6 === 4 ? [[new Date(y, 9, 1), 'Cambio de gobierno federal']] : []), [lunes(y, 10, 3), 'Revolución'], [new Date(y, 11, 25), 'Navidad']];

  /* ---------- Armado de las calculadoras ---------- */
  const error = t => ({ error: t });
  /* salida(rótulo, valor, filas, explicación, { f, u, barra, ranking, html }) */
  const salida = (l, v, filas, explicacion, o = {}) => {
    const fs = (filas || []).filter(Boolean).map(f => ({ l: f[0], v: f[1], f: f[2], u: f[3] }));
    if ([v, ...fs.map(f => f.v)].some(x => typeof x === 'number' && !isFinite(x))) return error('Revisa los datos: falta completar algún campo.');
    return { principal: { l, v, f: o.f, u: o.u }, filas: fs, explicacion: [].concat(explicacion).filter(Boolean), barra: o.barra && o.barra.map(([l, v, c]) => ({ l, v, c })), ranking: o.ranking, html: o.html };
  };
  const R = d => C.registrar(Object.assign({ pais: 'mx', actualizado: REVISADO, fuentesTitulo: 'Fuentes' }, d));
  const campo = tipo => (id, label, valor, nota) => ({ id, label, tipo, valor, nota });
  const din = campo('dinero'), pct = campo('pct'), dt = campo('fecha'), txt = campo('texto');
  const num = (id, label, valor, u, nota) => ({ id, label, tipo: 'num', valor, u, nota });
  const op = (id, label, valor, opciones, nota) => ({ id, label, tipo: 'opciones', valor, opciones, nota });
  const siNo = (id, label, valor, nota) => op(id, label, valor || 'no', [['no', 'No'], ['si', 'Sí']], nota);
  const COR = { a: '#4fc1c6', b: '#e8452c', c: '#f7e463', d: '#8c9bff', e: '#ff9f6b' };

  const proxDia = (dia, mes) => hoy => { for (let k = 0; k < 24; k++) { const d = new Date(hoy.getFullYear(), hoy.getMonth() + k, dia); if (mes != null && d.getMonth() !== mes) continue; if (d >= hoy) return d; } return null; };

  C.datosPais('mx', {
    datos: D,
    dolar: { url: 'https://mx.dolarapi.com/v1/cotizaciones', local: 'Pesos', tipos: [['USD', 'Dólar']], ejemplo: '19.89' },
    temas: 'sueldo neto, aguinaldo, finiquito, ISR, IVA, RESICO, pensión del IMSS, Infonavit',
    notaVencimientos: 'Fechas generales. Si el día cae en fin de semana o festivo, el SAT suele recorrerlo al siguiente día hábil.',
    /* Las generales traen montos argentinos: 1,000,000 pasa a 20,000 pesos mexicanos */
    escalaMontos: 0.02,
    valoresGenerales: {
      'general/interes-compuesto': { tasa: 7 }, 'general/interes-simple': { tasa: 7 }, 'general/prestamo': { tna: 30 }, 'general/plazo-fijo': { tna: 6.5 },
      'general/conversor-tasas': { tna: 30 }, 'general/inflacion-acumulada': { mensual: 0.4 }, 'general/poder-adquisitivo': { inf: 4.7 },
      'general/cuotas-o-contado': { inf: 0.4 }, 'general/ahorro-objetivo': { tasa: 6.5 }, 'general/sistema-aleman': { tna: 12 },
      'general/tarjeta-pago-minimo': { tna: 60, iva: 16 }, 'general/recargo-tarjeta': { com: 3.5, iva: 16 }, 'general/crecimiento-ventas': { inf: 4.7 }, 'general/ganancia-por-venta': { imp: 16 },
      'general/costo-viaje': { precio: 24 }, 'general/rendimiento-auto': { precio: 24 }, 'general/consumo-electrico': { precio: 1.4 }
    },
    ejemplos: ['cuánto me queda si gano 15000 al mes', 'aguinaldo con un sueldo de 12000', 'me despidieron y ganaba 14000', 'IVA de 2500', 'cuánto rinden 50 mil en Cetes', 'horas extra con sueldo de 10000'],
    perfiles: {
      empleado: { nombre: 'Trabajo con contrato y nómina', calcs: ['mx/sueldo-neto', 'mx/aguinaldo', 'mx/vacaciones', 'mx/horas-extra', 'mx/finiquito', 'mx/liquidacion', 'mx/ptu', 'mx/isr-anual'] },
      honorarios: { nombre: 'Cobro por honorarios o soy freelance', calcs: ['mx/recibo-honorarios', 'mx/resico', 'mx/resico-o-honorarios', 'mx/tarifa-freelance', 'mx/iva-por-pagar'] },
      plataformas: { nombre: 'Manejo, vendo o rento por aplicaciones', calcs: ['mx/plataformas-digitales', 'mx/ganancia-uber', 'mx/ganancia-mercado-libre', 'mx/ganancia-airbnb'] },
      negocio: { nombre: 'Tengo un negocio o empleados', calcs: ['mx/costo-trabajador', 'mx/impuesto-nomina', 'mx/cuotas-imss', 'mx/comision-terminal', 'mx/iva-por-pagar', 'mx/recargos-sat'] },
      pensionado: { nombre: 'Soy pensionado o adulto mayor', calcs: ['mx/pension-bienestar', 'mx/isr-pension', 'mx/cetes'] },
      futuro: { nombre: 'Me quiero pensionar', calcs: ['mx/pension-ley-73', 'mx/modalidad-40', 'mx/semanas-ley-97', 'mx/afore-proyeccion'] },
      casa: { nombre: 'Quiero comprar casa o auto', calcs: ['mx/infonavit', 'mx/credito-hipotecario', 'mx/gastos-escrituracion', 'mx/credito-auto'] }
    },
    /* Franja de la portada: novedades con fecha de salida, para que no queden viejas */
    avisos: hoy => [
      ['2027-02-15', `Salario mínimo 2027: ${$f(D.sm)} al día desde el 1 de enero`, 'mx/salario-minimo.html'],
      ['2027-02-15', 'La jornada baja a 46 horas por semana en 2027', 'mx/reduccion-jornada.html'],
      ['2027-02-28', 'RESICO: el tope sube a 5 millones de pesos al año', 'mx/resico.html'],
      ['2027-02-01', 'La UMA nueva rige desde el 1 de febrero', 'mx/uma.html'],
      ['2027-04-30', 'Declaración anual: revisa si tienes saldo a favor', 'mx/isr-anual.html']
    ].filter(a => hoy <= parse(a[0])).map(([, texto, url]) => ({ texto, url })),
    vencimientos: [
      { perfiles: ['honorarios', 'plataformas', 'negocio'], titulo: 'Declaración mensual del SAT', detalle: 'ISR e IVA del mes anterior, hasta el día 17.', proxima: proxDia(17) },
      { perfiles: ['negocio'], titulo: 'Cuotas del IMSS', detalle: 'Las cuotas del mes anterior se pagan hasta el día 17.', proxima: proxDia(17) },
      { perfiles: ['empleado', 'honorarios', 'plataformas'], titulo: 'Declaración anual de personas físicas', detalle: 'Se presenta en abril, por los ingresos del año anterior.', proxima: proxDia(30, 3) },
      { perfiles: ['negocio'], titulo: 'Declaración anual de empresas', detalle: 'Las personas morales la presentan hasta el 31 de marzo.', proxima: proxDia(31, 2) },
      { perfiles: ['empleado'], titulo: 'Reparto de utilidades (PTU)', detalle: 'Las empresas pagan hasta el 30 de mayo. Los patrones personas físicas, hasta el 29 de junio.', proxima: proxDia(30, 4) },
      { perfiles: ['empleado'], titulo: 'Aguinaldo', detalle: 'Se paga antes del 20 de diciembre.', proxima: proxDia(19, 11) }
    ],
    util: { $f, n, D, F, tarifa, isrMes, isrAnio, SM_MES, DIAS_MES, subsidioMax, vacaciones, factorSDI, ceav, obrero, patronal, neto, isrExtra, entero, pos, parse, mas, dias, fecha, pago, tasaDe, alAnio, festivos, error, salida, R, din, pct, dt, txt, num, op, siNo, COR, REVISADO }
  });

  /* ---------- Textos de la interfaz ---------- */
  const ES = C.textos.es;
  C.textos.mx = Object.assign({}, ES, {
    locale: 'es-MX',
    bienvenida: `<h1>Calculadoras de sueldo, impuestos, pensión y finanzas en México</h1>
          <p class="lead">Cifras con fecha y fuente, el resultado explicado en palabras simples y escenarios para comparar antes de decidir.</p>`,
    cats: { jubilacion: 'IMSS y pensión', trabajo: 'Trabajo y nómina', impuestos: 'Impuestos y SAT', negocios: 'Negocios y apps', utiles: 'Trámites y apoyos' },
    menu: z => [['mx/index.html#todas', 'Calculadoras'], ...(z ? [[z.url, z.nombre]] : []), ['mx/perfil.html', 'Mi perfil']],
    pieMenu: [['mx/index.html', 'Calculadoras de México'], ['mx/estados.html', 'Impuestos por estado'], ['como-calculamos.html', 'Cómo calculamos'], ['acerca.html', 'Quiénes somos'], ['contacto.html', 'Contacto'], ['privacidad.html', 'Privacidad y cookies']],
    consejos: Object.assign({}, ES.consejos, {
      impuestos: 'para decisiones importantes consulta a un contador o al SAT', trabajo: 'ante un despido o un reclamo acércate a la PROFEDET o a un abogado laboral', jubilacion: 'antes de iniciar un trámite confirma tus datos con el IMSS y tu Afore',
      finanzas: 'antes de invertir o endeudarte, revisa las condiciones finales y el CAT con la institución', negocios: 'para decisiones importantes de tu negocio, apóyate en un contador',
      hogar: 'confirma los precios con tu proveedor', dolar: 'los precios cambian durante el día, así que confírmalos con tu banco', mercadopago: 'confirma las comisiones en la aplicación', otro: 'verifica los datos antes de tomar decisiones importantes'
    }),
    completar: 'Completa los datos para ver el resultado.', revisar: 'Revisa los datos.',
    armarPerfil: '<a href="perfil.html">Arma tu perfil</a> y te mostramos solo lo que te sirve, con tus próximos vencimientos.',
    preguntale: 'Pregúntale a la calculadora', buscar: (k, z) => `Buscar entre las ${k} calculadoras${z ? ` (y ${z})` : ''}`, buscarEj: 'Ej.: finiquito, IVA, pensión, Infonavit, RFC…',
    sinResultados: 'No hay calculadoras con ese nombre. Prueba con otra palabra.', mostrando: () => 'Las de México usan reglas y cifras mexicanas. Las de matemática, salud, conversiones y ahorro sirven en cualquier país.',
    noEntendi: t => `No entendí bien. Prueba nombrando el tema: ${t}…`,
    perfil: Object.assign({}, ES.perfil, { bajada: 'Marca lo que eres y armamos tu tablero: las calculadoras que te sirven y tus próximos vencimientos. Se guarda solo en este navegador, no se envía a ningún lado.', nota: 'Fechas generales: confírmalas en el organismo oficial.', elegi: 'Elige al menos un perfil arriba.', vacio: 'Todavía no eliges un perfil.' })
  });
})();
