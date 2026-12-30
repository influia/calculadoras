/* El Salvador: cifras oficiales, textos de la interfaz y cuentas que comparten sus calculadoras.
   Las calculadoras están en sv-trabajo.js, sv-pension.js, sv-impuestos.js, sv-negocios.js, sv-finanzas.js y sv-vida.js;
   lo que cambia por departamento, en sv-departamentos.js.
   Al actualizar una cifra, cambiar también REVISADO. CADA 14 DÍAS: gasolinas. CADA MES: gas propano, canasta e inflación, tasas de depósitos.
   ENERO: tarifa de luz (distribución), refrenda. SEPTIEMBRE U OCTUBRE: exención del aguinaldo (se aprueba cada año). 2027: reforma de pensiones. */
(function () {
  'use strict';
  const C = window.Calc;
  const $f = (x, f) => C.fmt(x, f || 'dinero', 'sv');
  const n = (x, d = 2) => x.toLocaleString('es-SV', { maximumFractionDigits: d });
  const REVISADO = '2026-12-30';

  /* ---------- Cifras vigentes ---------- */
  const D = {
    /* Decreto Ejecutivo 11, desde el 1 de junio de 2025: [nombre, mes, día, hora] */
    sm: { comercio: ['Comercio, servicios e industria', 408.80, 13.44, 1.68], maquila: ['Maquila textil y confección', 402.32, 13.227, 1.653], cafe: ['Beneficios de café y corta de caña', 305.23, 10.035, 1.254], agro: ['Agropecuario, pesca y corta de café', 272.53, 8.96, 1.12] },
    isss: 3, topeIsss: 1000, afp: 7.25, isssPat: 7.5, afpPat: 8.75, incaf: 1,
    /* Retención de renta, Decreto Ejecutivo 10 de 2025: [desde, cuota fija, % sobre el excedente] */
    renta: {
      mes: [[0, 0, 0], [550, 17.67, 10], [895.24, 60, 20], [2038.10, 288.57, 30]],
      quincena: [[0, 0, 0], [275, 8.83, 10], [447.62, 30, 20], [1019.05, 144.28, 30]],
      semana: [[0, 0, 0], [137.5, 4.42, 10], [223.81, 15, 20], [509.52, 72.14, 30]],
      junio: [[0, 0, 0], [3300, 106.20, 10], [5371.44, 360, 20], [12228.60, 1731.42, 30]],
      diciembre: [[0, 0, 0], [6600, 212.12, 10], [10742.86, 720, 20], [24457.14, 3462.86, 30]],
      anual: [[0, 0, 0], [6600, 212.12, 10], [9142.86, 720, 20], [22857.14, 3462.86, 30]] // Decreto 293, art. 37
    },
    exentoAguinaldo: 1500, topeQ25: 1500,
    iva: 13, bienesRaices: 28571.43, pensionMin: 400, pensionMax: 3000, igd: 12054,
    /* Precios de referencia por galón, del 22/12/2026 al 4/1/2027: [superior, regular, diésel] */
    gasolina: { central: [4.94, 4.59, 4.66], occidental: [4.95, 4.60, 4.66], oriental: [4.95, 4.60, 4.66] }, gasolinaHasta: '4 de enero de 2027',
    /* Gas propano, diciembre de 2026: libras, precio general, precio con el subsidio focalizado */
    gas: { 10: [4.61, 0], 20: [8.98, 0.94], 25: [11.13, 3.09], 35: [15.50, 7.46] },
    /* Luz residencial con IVA, desde el 1/12/2026: primeros 99 kWh, siguientes 100, resto */
    luz: { caess: ['CAESS', 0.254, 0.259, 0.270], delsur: ['DELSUR', 0.267, 0.282, 0.297], eeo: ['EEO', 0.296, 0.261, 0.314], clesa: ['CLESA', 0.292, 0.252, 0.319] }, luzFijo: 0.98,
    canasta: { urbana: [270.07, 3.73, 'noviembre'], rural: [191.66, 4.26, 'octubre'] }, inflacion: 4.01,
    /* Depósitos a plazo publicados por la Superintendencia, diciembre de 2026: 30, 60, 90, 120, 150, 180 y 360 días */
    plazos: [30, 60, 90, 120, 150, 180, 360],
    bancos: { optima: ['Optima', 2.5, 3, 3.5, 4, 4.25, 4.5, 5], abank: ['Abank', 1.75, 2, 2.5, 2.75, 2.85, 3, 3.25], integral: ['Apoyo Integral', 2, 2.25, 2.5, 2.75, 2.8, 2.9, 3.15], multimoney: ['Multimoney', 2, 2.1, 2.25, 2.25, 2.3, 2.5, 2.75], azul: ['Banco Azul', 2.05, 2.15, 2.2, 2.25, 2.3, 2.4, 2.5], atlantida: ['Banco Atlántida', 0, 0, 1.5, 1.5, 1.5, 2, 2.5], credicomer: ['Credicomer', 1, 1.25, 1.5, 1.75, 2, 2, 2.25], lafise: ['LAFISE', 0.25, 0.25, 0.5, 0.6, 0.75, 0.85, 1], industrial: ['Banco Industrial', 1.25, 1.4, 1.5, 1.5, 1.5, 1.75, 2], bfa: ['Fomento Agropecuario', 1, 1, 1.1, 1.1, 1.2, 1.3, 1.55], hipotecario: ['Banco Hipotecario', 0.9, 0.9, 1.05, 1.05, 1.05, 1.25, 1.35], promerica: ['Banco Promérica', 0.25, 0.25, 0.35, 0.5, 0.5, 0.75, 1], bac: ['BAC', 0.25, 0.25, 0.25, 0.5, 0.5, 0.5, 0.75], agricola: ['Banco Agrícola', 0.25, 0.25, 0.25, 0.25, 0.5, 0.5, 0.5], davivienda: ['Davivienda', 0.25, 0.25, 0.25, 0.5, 0.5, 0.5, 0.5], cuscatlan: ['Banco Cuscatlán', 0.1, 0.15, 0.15, 0.15, 0.15, 0.15, 0.15] }
  };

  const EDH = 'https://www.elsalvador.com/', COD = 'https://hazconta.com/leyes/codigo-de-trabajo/art-';
  const F = {
    sm: { t: 'Tagline: las tarifas de salario mínimo', url: 'https://taglinesolucionessv.com/herramientas/salario-minimo/' },
    smProx: { t: 'El Diario de Hoy: cuándo toca un nuevo aumento', url: EDH + 'dinero-y-negocios/finanzas-personales/salario-minimo-proximo-aumento/1310475/2026/' },
    renta: { t: 'Decreto Ejecutivo 10: tablas de retención de renta', url: 'https://www.jurisprudencia.gob.sv/DocumentosBoveda/D/2/2020-2029/2025/04/10A052.PDF' },
    rentaAnual: { t: 'Decreto 293: tabla anual de renta', url: 'https://www.asamblea.gob.sv/sites/default/files/documents/decretos/E198E77D-2027-47AA-A8F6-1D70E2F46431.pdf' },
    deducciones: { t: 'Calculadora SV: deducciones y devolución de renta', url: 'https://calculadorasv.com/devolucion-renta/' },
    descuentos: { t: 'El Diario de Hoy: descuentos de ISSS, AFP y renta', url: EDH + 'dinero-y-negocios/finanzas-personales/calculadora-salario-descuentos-el-salvador/1310031/2026/' },
    q25: { t: 'El Diario de Hoy: reglas de la Quincena 25', url: EDH + 'dinero-y-negocios/finanzas-personales/quincena-25-pago-trabajadores/1296912/2026/' },
    q25b: { t: 'MATI: cómo se calcula la Quincena 25', url: 'https://matisv.com/recursos/quincena-25' },
    aguinaldo: { t: 'El Diario de Hoy: cambios en el aguinaldo', url: EDH + 'dinero-y-negocios/entorno-economico/aguinaldo-jornadas-trabajo-cambios/1296084/2026/' },
    despido: { t: 'Código de Trabajo, artículo 58', url: 'https://www.ilo.org/dyn/travail/docs/1740/Cod_Trab_ElSalv[1].pdf' },
    renuncia: { t: 'El Diario de Hoy: qué te pagan si renuncias', url: EDH + '?p=1304407' },
    leyes: { t: 'Hoy SV: jornadas, horas extra y permisos', url: 'https://hoysv.com/trabajo-leyes-guia/' },
    c169: { t: 'Código de Trabajo, artículo 169', url: COD + '169' }, c168: { t: 'Código de Trabajo, artículo 168', url: COD + '168' }, c175: { t: 'Código de Trabajo, artículo 175', url: COD + '175' }, c192: { t: 'Código de Trabajo, artículo 192', url: COD + '192' }, c187: { t: 'Código de Trabajo, artículo 187', url: COD + '187' }, c190: { t: 'Código de Trabajo, artículo 190', url: COD + '190' }, c133: { t: 'Código de Trabajo, artículo 133', url: COD + '133' }, c307: { t: 'Código de Trabajo, artículo 307', url: COD + '307' }, c309: { t: 'Código de Trabajo, artículo 309', url: COD + '309' }, c312: { t: 'Código de Trabajo, artículo 312', url: COD + '312' },
    isss: { t: 'ISSS: preguntas frecuentes sobre subsidios', url: 'https://www.isss.gob.sv/preguntas-frecuentes/' },
    paternidad: { t: 'El Diario de Hoy: licencia de paternidad', url: EDH + 'noticias/nacional/licencia-remunerada-paternidad/1278971/2026/' },
    duelo: { t: 'SalarioSV: licencia por duelo', url: 'https://salariosv.com/licencia-duelo-el-salvador/' },
    patronal: { t: 'SalarioSV: costo de un empleado', url: 'https://salariosv.com/costo-total-empleado-el-salvador-aportes-patronales/' },
    incaf: { t: 'Facturo: cálculo de planilla e INCAF', url: 'https://www.facturo.sv/guias/calculo-planilla-el-salvador-2026/' },
    pension: { t: 'Ley Integral del Sistema de Pensiones', url: 'https://ssf.gob.sv/wp-content/uploads/2023/02/Ley-Integral-del-Sistema-de-Pensiones.pdf' },
    pensionF: { t: 'El Mundo: las fórmulas para calcular una pensión', url: 'https://diario.elmundo.sv/politica/las-distintas-formulas-para-el-calculo-base-de-una-pension-en-el-salvador' },
    pension27: { t: 'El Diario de Hoy: reforma de pensiones prevista para 2027', url: EDH + 'dinero-y-negocios/entorno-economico/reforma-pensiones-cambios-pendientes-2027/1308604/2026/' },
    crecer: { t: 'AFP Crecer: la reforma de pensiones', url: 'https://www.crecer.com.sv/web/reforma-de-pensiones-2022/' },
    simulador: { t: 'El Diario de Hoy: el simulador del ISP', url: EDH + 'dinero-y-negocios/finanzas-personales/simulador-calculo-pension-vejez/1298847/2026/' },
    iva: { t: 'PwC: otros impuestos de El Salvador', url: 'https://taxsummaries.pwc.com/el-salvador/corporate/other-taxes' },
    ret: { t: 'Guía de retenciones de El Salvador', url: 'https://invoicedataextraction.com/blog/el-salvador-withholding-tax-invoices' },
    pagoCuenta: { t: 'KPMG: inversión en El Salvador 2026', url: 'https://assets.kpmg.com/content/dam/kpmgsites/pa/pdf/ElSalvador-ES-Investment-2026.pdf' },
    excluidos: { t: 'Consortium Legal: sujetos excluidos del IVA', url: 'https://consortiumlegal.com/2026/05/11/sujetos-excluidos-iva-obligaciones-contribuyente/' },
    deloitte: { t: 'Deloitte: impuestos de El Salvador 2026', url: 'https://www.deloitte.com/content/dam/assets-shared/docs/services/tax/2026/dttl-tax-elsalvadorhighlights-2026.pdf' },
    ganancia: { t: 'Consortium Legal: ganancia de capital', url: 'https://consortiumlegal.com/2022/05/03/ganancia-de-capital-en-el-salvador/' },
    primera: { t: 'Ley de la primera matrícula, artículo 8', url: 'https://hazconta.com/leyes/ley-del-impuesto-especial-a-la-primera-matricula-de-bienes-en-el/art-8' },
    aduana: { t: 'El Diario de Hoy: qué pagan tus paquetes', url: EDH + 'dinero-y-negocios/finanzas-personales/aduanas-de-el-salvador-tips-compras-estados-unidos/1274380/2026/' },
    casa: { t: 'Guillén y Asociados: impuestos al comprar un inmueble', url: 'https://guillenasociados.com/inmuebles/impuestos-comprar-inmueble-el-salvador/' },
    cnr: { t: 'Guillén y Asociados: aranceles del CNR', url: 'https://guillenasociados.com/inmuebles/aranceles-cnr-el-salvador/' },
    fsv: { t: 'El Diario de Hoy: tasas del Fondo Social para la Vivienda', url: EDH + 'dinero-y-negocios/finanzas-personales/fsv-tasas-interes-casas/1281182/2026/' },
    comercio: { t: 'Invest Salvador: aranceles del Registro de Comercio', url: 'https://investsalvador.com/es/why-el-salvador/cost-of-doing-business/company-registration-fees' },
    ssf: { t: 'Superintendencia del Sistema Financiero: tasas de diciembre de 2026', url: 'https://ssf.gob.sv/descargas/tasas_int/tasas_1226.pdf' },
    igd: { t: 'IGD: monto de la garantía 2026 y 2027', url: 'https://igd.gob.sv/nuevo-monto-de-la-garantia-de-depositos-en-el-salvador/' },
    inflacion: { t: 'El Diario de Hoy: inflación de noviembre de 2026', url: EDH + 'dinero-y-negocios/entorno-economico/inflacion-el-salvador-noviembre/1307735/2026/' },
    canasta: { t: 'Infobae: canasta básica de noviembre de 2026', url: 'https://www.infobae.com/el-salvador/2026/12/26/canasta-basica-en-el-salvador-subio-casi-17-en-un-ano-asi-evolucionaron-los-precios-entre-2025-y-2026/' },
    canastaR: { t: 'El Diario de Hoy: canasta básica de octubre de 2026', url: EDH + 'dinero-y-negocios/finanzas-personales/canasta-basica-el-salvador-record/1306006/2026/' },
    gasolina: { t: 'Infobae: precios de referencia de los combustibles', url: 'https://www.infobae.com/el-salvador/2026/12/21/cuanto-bajaran-los-precios-de-los-combustibles-en-el-salvador-durante-el-cierre-de-2026/' },
    gas: { t: 'El Diario de Hoy: gas propano en diciembre', url: EDH + 'dinero-y-negocios/entorno-economico/precio-gas-propano-diciembre/1306566/2026/' },
    luz: { t: 'Dommux: precio del kWh con los pliegos de diciembre', url: 'https://dommux.io/blog/energia-el-salvador-tarifa-electrica-consumo-casa' },
    multas: { t: 'El Mundo: las 130 infracciones de tránsito', url: 'https://diario.elmundo.sv/politica/asamblea-aprueba-estas-130-infracciones-de-transito-con-sus-nuevas-multas' },
    refrenda: { t: 'Hoy SV: refrenda de la tarjeta de circulación', url: 'https://hoysv.com/refrenda-tarjeta-de-circulacion-el-salvador/' },
    licencia: { t: 'Hoy SV: refrenda de la licencia', url: 'https://hoysv.com/renovar-licencia-de-conducir-el-salvador/' },
    traspaso: { t: 'TuCarro: traspaso de vehículo', url: 'https://tucarro.sv/blog/como-traspasar-un-carro-en-el-salvador' },
    documentos: { t: 'El Diario de Hoy: documentos por renovar en 2027', url: EDH + 'noticias/nacional/renovacion-documentos-tramites-requisitos/1310427/2026/' },
    feriados: { t: 'El Diario de Hoy: asuetos de 2027', url: EDH + 'noticias/nacional/vacaciones-dia-del-padre-de-la-madre/1310531/2026/' },
    clases: { t: 'El Diario de Hoy: inicio de clases 2027', url: EDH + 'noticias/nacional/regreso-clases-el-salvador-2027/1310431/2026/' },
    ehpm: { t: 'BCR: Encuesta de Hogares 2025', url: 'https://www.bcr.gob.sv/documental/Inicio/descarga/c83cbb604cab34ee0d69ccaa7296bc73.pdf' }
  };

  /* ---------- Cuentas compartidas ---------- */
  const entero = x => Math.max(0, Math.floor(x || 0)), pos = x => Math.max(0, x || 0);
  /* Tabla de renta: cuota fija más un porcentaje del excedente */
  const porTabla = (x, tabla) => { const [d, i, p] = tabla.slice().reverse().find(f => x > f[0]) || tabla[0]; return { x: i + pos(x - d) * p / 100, p }; };
  const renta = (base, k) => porTabla(base, D.renta[k || 'mes']);
  /* Descuentos de un mes: ISSS con tope de 1.000 dólares, AFP sin tope y renta sobre lo que queda */
  const planilla = s => { const isss = Math.min(s, D.topeIsss) * D.isss / 100, afp = s * D.afp / 100, base = s - isss - afp, r = renta(base); return { isss, afp, base, renta: r.x, p: r.p, neto: base - r.x }; };
  const brutoDe = neto => { let a = neto, b = neto * 2 + 50; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (planilla(m).neto < neto) a = m; else b = m; } return b; };
  const patronal = s => ({ isss: Math.min(s, D.topeIsss) * D.isssPat / 100, afp: s * D.afpPat / 100 });
  const diasAguinaldo = a => a >= 10 ? 21 : a >= 3 ? 19 : 15;
  const SECTORES = Object.entries(D.sm).map(([k, x]) => [k, x[0]]);
  const kwh = (d, m) => Math.min(m, 99) * D.luz[d][1] + Math.min(pos(m - 99), 100) * D.luz[d][2] + pos(m - 199) * D.luz[d][3];
  const luz = (d, m) => D.luzFijo + kwh(d, m);

  const parse = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const mas = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
  const dias = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const fecha = d => d.toLocaleDateString('es-SV', { day: 'numeric', month: 'long', year: 'numeric' });
  /* Años completos y fracción entre dos fechas */
  const antiguedad = (a, b) => { let y = b.getFullYear() - a.getFullYear(), c = new Date(a.getFullYear() + y, a.getMonth(), a.getDate()); if (c > b) { y--; c = new Date(a.getFullYear() + y, a.getMonth(), a.getDate()); } return { y, desde: c, t: y + dias(c, b) / 365 }; };
  /* Lo que se debe siempre al terminar un contrato: vacación, aguinaldo y Quincena 25 en proporción, más los días del mes */
  const pendientes = (s, a, b) => {
    const corte = (m, d) => { let f = new Date(b.getFullYear(), m, d); if (f > b) f = new Date(b.getFullYear() - 1, m, d); return f > a ? f : a; };
    const an = antiguedad(a, b), parte = f => Math.min(1, (dias(f, b) + 1) / 365);
    return { mes: s * Math.min(30, b.getDate()) / 30, vac: s / 2 * 1.3 * Math.min(1, dias(an.desde, b) / 365), agui: s / 30 * diasAguinaldo(an.t) * parte(corte(11, 12)), q25: s <= D.topeQ25 ? s / 2 * parte(corte(0, 15)) : 0 };
  };
  /* Pago por años de servicio. dia: tope de salario diario; por año se pagan `k` días */
  const porAnios = (s, t, k, veces) => { const tope = D.sm.comercio[2] * veces, d = Math.min(s / 30, tope); return { x: d * k * t, tope, topado: s / 30 > tope }; };
  const pago = (pv, i, k) => i ? pv * i / (1 - Math.pow(1 + i, -k)) : pv / k;
  const mensual = t => pos(t) / 1200;
  function tasaDe(pv, pmt, k) { let a = 0, b = 2; for (let j = 0; j < 80; j++) { const m = (a + b) / 2; if (pago(pv, m, k) > pmt) b = m; else a = m; } return a; }
  const alAnio = i => (Math.pow(1 + i, 12) - 1) * 100;
  const pascua = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, j = c >> 2, k = c % 4, m = Math.floor((a + 11 * h) / 319), r = (2 * e + 2 * j - k - h + m + 32) % 7, mes = Math.floor((h - m + r + 90) / 25), dia = (h - m + r + mes + 19) % 32; return new Date(y, mes - 1, dia); };
  /* Los asuetos no se trasladan. ss: suma el 3 y el 5 de agosto, que son solo de la ciudad de San Salvador */
  const feriados = (y, ss) => { const p = pascua(y), f = (m, d) => new Date(y, m, d); return [[f(0, 1), 'Año Nuevo'], [mas(p, -3), 'Jueves Santo'], [mas(p, -2), 'Viernes Santo'], [mas(p, -1), 'Sábado Santo'], [f(4, 1), 'Día del Trabajo'], [f(4, 10), 'Día de la Madre'], ss && [f(7, 3), 'Fiestas agostinas, San Salvador'], ss && [f(7, 5), 'Fiestas agostinas, San Salvador'], [f(7, 6), 'Divino Salvador del Mundo'], [f(8, 15), 'Día de la Independencia'], [f(10, 2), 'Día de los Difuntos'], [f(11, 25), 'Navidad']].filter(Boolean); };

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
  const R = d => C.registrar(Object.assign({ pais: 'sv', actualizado: REVISADO, fuentesTitulo: 'Fuentes' }, d, d.desdeTexto && { desdeTexto: h => sinNulos(d.desdeTexto(h)) }));
  const campo = tipo => (id, label, valor, nota) => ({ id, label, tipo, valor, nota });
  const din = campo('dinero'), pct = campo('pct'), dt = campo('fecha'), txt = campo('texto');
  const num = (id, label, valor, u, nota) => ({ id, label, tipo: 'num', valor, u, nota });
  const op = (id, label, valor, opciones, nota) => ({ id, label, tipo: 'opciones', valor, opciones, nota });
  const siNo = (id, label, valor, nota) => op(id, label, valor || 'no', [['no', 'No'], ['si', 'Sí']], nota);
  const COR = { a: '#4fc1c6', b: '#e8452c', c: '#f7e463', d: '#8c9bff', e: '#ff9f6b' };
  const primero = h => h.montos[0];
  const proxDia = (dia, meses) => hoy => { for (let k = 0; k < 24; k++) { const d = new Date(hoy.getFullYear(), hoy.getMonth() + k, dia); if (meses && !meses.includes(d.getMonth() + 1)) continue; if (d >= hoy) return d; } return null; };

  C.datosPais('sv', {
    datos: D, // sin "dolar": la moneda de El Salvador es el dólar, así que no hay conversor ni "ver en dólares"
    temas: 'salario, ISSS, AFP, renta, aguinaldo, Quincena 25, indemnización, IVA, recibo de luz',
    escalaMontos: 0.001,
    valoresGenerales: {
      'general/interes-compuesto': { tasa: 3 }, 'general/interes-simple': { tasa: 3 }, 'general/prestamo': { tna: 18 }, 'general/plazo-fijo': { tna: 3 },
      'general/conversor-tasas': { tna: 18 }, 'general/inflacion-acumulada': { mensual: 0.33 }, 'general/poder-adquisitivo': { inf: 4 },
      'general/cuotas-o-contado': { inf: 0.33 }, 'general/ahorro-objetivo': { tasa: 3 }, 'general/sistema-aleman': { tna: 8 },
      'general/tarjeta-pago-minimo': { tna: 40, iva: 0 }, 'general/recargo-tarjeta': { com: 3, iva: 13 }, 'general/crecimiento-ventas': { inf: 4 }, 'general/ganancia-por-venta': { imp: 0 },
      'general/costo-viaje': { precio: 1.21 }, 'general/rendimiento-auto': { precio: 1.21 }, 'general/consumo-electrico': { precio: 0.26 }
    },
    ejemplos: ['cuánto me queda de 700 con ISSS y AFP', 'Quincena 25 con 500 de salario', 'me despidieron y ganaba 600', 'aguinaldo con 4 años', 'recibo de luz de 180 kWh', 'cuota de una casa de 40000 en el FSV'],
    perfiles: {
      empleado: { nombre: 'Trabajo en planilla', calcs: ['sv/salario-neto', 'sv/quincena-25', 'sv/aguinaldo', 'sv/vacaciones', 'sv/horas-extra', 'sv/indemnizacion', 'sv/renuncia', 'sv/recalculo-de-renta'] },
      independiente: { nombre: 'Trabajo por mi cuenta', calcs: ['sv/servicios-profesionales', 'sv/renta-anual', 'sv/iva-mensual', 'sv/tarifa-freelance'] },
      negocio: { nombre: 'Tengo un negocio', calcs: ['sv/costo-empleado', 'sv/iva-mensual', 'sv/pago-a-cuenta', 'sv/precio-de-venta', 'sv/comision-tarjetas', 'sv/matricula-de-comercio'] },
      futuro: { nombre: 'Me quiero jubilar', calcs: ['sv/cuando-me-jubilo', 'sv/pension-afp', 'sv/ahorro-en-afp', 'sv/ahorro-retiro'] },
      jubilado: { nombre: 'Soy pensionado', calcs: ['sv/pensionado-que-trabaja', 'sv/deposito-a-plazo', 'sv/gas-propano', 'sv/recibo-de-luz'] },
      exterior: { nombre: 'Recibo o mando remesas', calcs: ['sv/remesas', 'sv/remesa-para-meta', 'sv/compras-por-internet', 'sv/credito-fsv'] },
      casa: { nombre: 'Alquilo o quiero mi casa', calcs: ['sv/credito-fsv', 'sv/cuanto-me-prestan', 'sv/gastos-compra-casa', 'sv/alquilar-o-comprar', 'sv/entrar-a-un-alquiler'] }
    },
    /* Franja de la portada: novedades con fecha de salida, para que no queden viejas */
    avisos: hoy => [
      ['2027-01-25', 'Quincena 25: se paga del 15 al 25 de enero', 'sv/quincena-25.html'],
      ['2027-04-30', 'La renta de 2026 se declara hasta el 30 de abril', 'sv/renta-anual.html'],
      ['2027-12-31', `Salario mínimo en comercio e industria: ${$f(D.sm.comercio[1])}`, 'sv/salario-minimo.html'],
      ['2027-12-31', 'Asuetos de 2027: fechas y fines de semana largos', 'sv/asuetos.html'],
      ['2027-01-24', 'Las clases de 2027 empiezan el 25 de enero', 'sv/gastos-escolares.html']
    ].filter(a => hoy <= parse(a[0])).map(([, texto, url]) => ({ texto, url })),
    vencimientos: [
      { perfiles: ['empleado', 'negocio'], titulo: 'Quincena 25', detalle: 'Se paga del 15 al 25 de enero.', proxima: proxDia(25, [1]) },
      { perfiles: ['empleado', 'independiente', 'negocio'], titulo: 'Declaración anual de renta', detalle: 'Hasta el 30 de abril.', proxima: proxDia(30, [4]) },
      { perfiles: ['empleado', 'negocio'], titulo: 'Aguinaldo', detalle: 'Se puede pagar desde el 1 de octubre y hasta el 20 de diciembre.', proxima: proxDia(20, [12]) }
    ],
    util: { $f, n, D, F, REVISADO, entero, pos, porTabla, renta, planilla, brutoDe, patronal, diasAguinaldo, SECTORES, kwh, luz, parse, mas, dias, fecha, antiguedad, pendientes, porAnios, pago, mensual, tasaDe, alAnio, feriados, error, salida, R, din, pct, dt, txt, num, op, siNo, COR, primero }
  });

  /* ---------- Textos de la interfaz ---------- */
  const ES = C.textos.es;
  C.textos.sv = Object.assign({}, ES, {
    locale: 'es-SV',
    bienvenida: `<h1>Calculadoras de salario, AFP, renta y finanzas en El Salvador</h1>
          <p class="lead">Cifras con fecha y fuente, el resultado explicado en palabras simples y escenarios para comparar antes de decidir.</p>`,
    cats: { jubilacion: 'AFP y pensiones', impuestos: 'Renta, IVA y Hacienda', hogar: 'Casa, carro y recibos', utiles: 'Trámites y fechas' },
    menu: z => [['sv/index.html#todas', 'Calculadoras'], ...(z ? [[z.url, z.nombre]] : []), ['sv/perfil.html', 'Mi perfil']],
    pieMenu: [['sv/index.html', 'Calculadoras de El Salvador'], ['sv/departamentos.html', 'Mapa de departamentos'], ['como-calculamos.html', 'Cómo calculamos'], ['acerca.html', 'Quiénes somos'], ['contacto.html', 'Contacto'], ['privacidad.html', 'Privacidad y cookies']],
    consejos: Object.assign({}, ES.consejos, {
      impuestos: 'para decisiones importantes consulta con un contador o con Hacienda', trabajo: 'ante un despido o un reclamo consulta con el Ministerio de Trabajo o un abogado laboral', jubilacion: 'antes de iniciar un trámite confirma tu historial con tu AFP o el ISP',
      finanzas: 'antes de invertir o endeudarte, revisa las condiciones finales con la institución', negocios: 'compara los números con los de tu negocio antes de decidir', hogar: 'confirma los valores finales antes de pagar', otro: 'confirma los datos en la institución antes de decidir'
    }),
    completar: 'Completa los datos para ver el resultado.', revisar: 'Revisa los datos.',
    armarPerfil: '<a href="perfil.html">Arma tu perfil</a> y te mostramos solo lo que te sirve, con tus próximos vencimientos.',
    preguntale: 'Pregúntale a la calculadora', sinResultados: 'No hay calculadoras con ese nombre. Prueba con otra palabra.', noEntendi: t => `No entendí bien. Prueba nombrando el tema: ${t}…`,
    perfil: Object.assign({}, ES.perfil, { bajada: 'Marca lo que eres y armamos tu tablero: las calculadoras que te sirven y tus próximos vencimientos. Se guarda solo en este navegador, no se envía a ningún lado.', nota: 'Fechas generales: confírmalas en el organismo oficial.', elegi: 'Elige al menos un perfil arriba.', vacio: 'Todavía no eliges un perfil.' }),
    buscar: (k, z) => `Buscar entre las ${k} calculadoras${z ? ` (y ${z})` : ''}`, buscarEj: 'Ej.: aguinaldo, AFP, Quincena 25, indemnización, IVA…',
    mostrando: () => 'Las de El Salvador usan reglas y cifras salvadoreñas. Las de matemática, salud, conversiones y ahorro sirven en cualquier país.'
  });
})();
