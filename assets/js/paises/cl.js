/* Chile: cifras oficiales, textos de la interfaz (de "tú") y herramientas que comparten sus calculadoras.
   Las calculadoras están en cl-trabajo.js, cl-pension.js, cl-impuestos.js, cl-negocios.js, cl-finanzas.js y cl-vida.js;
   lo que depende de la región, en cl-regiones-datos.js y cl-regiones.js.
   Al actualizar una cifra, cambiar también REVISADO. ENERO: ingreso mínimo (decreto, hasta el 15) y contribuciones.
   FEBRERO: PGU y topes imponibles. Cada mes: UTM, UF, IPC. */
(function () {
  'use strict';
  const C = window.Calc;
  const $f = (x, f) => C.fmt(x, f || 'dinero', 'cl');
  const n = (x, d = 2) => x.toLocaleString('es-CL', { maximumFractionDigits: d });
  const REVISADO = '2026-12-28';

  /* ---------- Cifras vigentes ---------- */
  const D = {
    uf: 41686.55, ufFecha: '1 de enero de 2027', // SII. Diciembre de 2026 cerró en 41.678,50
    utm: 73239, utmMes: 'enero de 2027', utmDic: 72802, uta: 873624, // UTA de diciembre de 2026, para la renta del año
    /* Ley 21.830, desde el 1/5/2026. En enero de 2027 sube por IPC: el decreto sale a más tardar el 15 de enero */
    imm: 553553, immMayores: 412938, immNoRem: 356815,
    topeAFP: 90, topeAFC: 135.2, // UF, año 2026. Los de 2027 rigen desde febrero
    afp: { uno: ['Uno', 0.46], modelo: ['Modelo', 0.58], planvital: ['PlanVital', 1.16], habitat: ['Habitat', 1.27], capital: ['Capital', 1.44], cuprum: ['Cuprum', 1.44], provida: ['ProVida', 1.45] },
    /* Aporte del empleador, Ley 21.735: hoy 0,1 cuenta individual + 0,9 rentabilidad protegida + 2,5 seguro social (incluye el SIS de 1,79) */
    empleador: 3.5, sis: 1.79, mutual: 0.93,
    aporte: [[2025, 1], [2026, 3.5], [2027, 4.25], [2028, 5], [2029, 5.7], [2030, 6.4], [2031, 7.1], [2032, 7.8], [2033, 8.5]], // desde agosto de cada año
    /* Impuesto único y global complementario: [desde, tasa %, rebaja], en UTM al mes o UTA al año */
    tramos: [[0, 0, 0], [13.5, 4, 0.54], [30, 8, 1.74], [50, 13.5, 4.49], [70, 23, 11.14], [90, 30.4, 17.8], [120, 35, 23.32], [310, 40, 38.82]],
    asignacion: [[649039, 22601, 'A'], [947990, 13870, 'B'], [1478539, 4382, 'C'], [Infinity, 0, 'D']], // desde el 1/5/2026
    suf: 22601, marzo: 66834, invierno: 81257, bodas: 482295, // 2026
    pgu: { base: 231732, max: 250275, inf: 789139, sup: 1252602 }, // el máximo, desde los 75 años (septiembre de 2026)
    retencion: { 2026: 15.25, 2027: 16, 2028: 17 },
    contribuciones: { exento: 61711570, cambio: 220398431, t1: 0.893, t2: 1.042, sobre: 0.025 }, // segundo semestre de 2026
    ipc: [0.4, 0, 1, 1.3, 0.2, 0, 0.1, 0.6, 0.4, 0.5, 0.6], ipcDic25: -0.2, ipc12: 4.8, // 2026, enero a noviembre
    tpm: 4.75, dap: 0.38, hipotecario: 4.1,
    tmc: { a: 41.02, b: 34.02, c: 30.03, corr: 20.02 }, // Diario Oficial del 15/10/2026: hasta 50 UF, 200 UF y 5.000 UF
    cesantia: { indef: [[70, 301201, 1004003], [60, 258171, 860574], [45, 193629, 645429], [40, 172115, 573718], [35, 150602, 502002]], plazo: [[60, 258161, 860574], [40, 172115, 573718], [35, 150602, 502002], [30, 129085, 430288], [30, 129085, 430288]] },
    bencina: { 93: 1535, 95: 1570, 97: 1637, diesel: 1427 }, kwh: 238
  };

  const F = {
    prev: { t: 'Indicadores previsionales de diciembre de 2026', url: 'https://indicadores.cl/indicadores-previsionales/' },
    previred: { t: 'Previred: topes, tasas AFP e impuesto único', url: 'https://autoconta.cl/indicadores-previsionales/2026-12' },
    imm: { t: 'Ley 21.830: ingreso mínimo y reajuste de enero de 2027', url: 'https://prestigioasesorias.cl/noticias/reajuste-sueldo-minimo-1-enero-2027-ley-21830-ipc.html' },
    codigo: { t: 'Código del Trabajo, edición de noviembre de 2026 (Dirección del Trabajo)', url: 'https://www.dt.gob.cl/legislacion/1624/articles-95516_recurso_1.pdf' },
    igc: { t: 'Tabla del global complementario, año tributario 2027', url: 'https://simplo.cl/recursos/tabla-impuestos-chile/' },
    utm: { t: 'UTM y UTA, valores del SII', url: 'https://simplo.cl/calculadoras/utm/' },
    uf: { t: 'Valor de la UF, tabla del SII', url: 'https://calculadoraliquidacion.com/cl/valor-uf' },
    honor: { t: 'ChileAtiende: cotización de quienes emiten boletas de honorarios', url: 'https://www.chileatiende.gob.cl/fichas/12016-prorroga-de-la-cotizacion-previsional-obligatoria-para-independientes-que-perciben-honorarios' },
    pgu: { t: 'PGU 2027: montos y fechas de aumento', url: 'https://finanzaschile.cl/chile/pgu-2027/' },
    ley: { t: 'Ley 21.850 de Reconstrucción Nacional: resumen de KPMG', url: 'https://assets.kpmg.com/content/dam/kpmgsites/cl/pdf/2026/08/Medidas%20Ley%20de%20Reconstruccion%20(1).pdf' },
    leyFechas: { t: 'Ley 21.850: fechas de cada medida (El Periodista)', url: 'https://www.elperiodista.cl/2026/10/ley-de-reconstruccion-cambia-impuestos-a-empresas-viviendas-e-inversiones-que-beneficios-trae-y-cuando-comienzan/' },
    ipc: { t: 'INE: IPC de noviembre de 2026', url: 'https://www.holdo.cl/blog/ipc/ipc-de-noviembre-2026' },
    tmc: { t: 'Diario Oficial: tasas de interés corriente y máxima convencional', url: 'https://www.diariooficial.interior.gob.cl/publicaciones/2026/10/15/44574/01/2885690.pdf' },
    sue: { t: 'Ley 21.808, Subsidio Unificado al Empleo', url: 'https://cnc.cl/wp-content/uploads/2026/03/Ley-21808.pdf' },
    reforma: { t: 'ChileAtiende: aportes del empleador al sistema de pensiones', url: 'https://www.chileatiende.gob.cl/fichas/130987-aportes-del-empleador-al-sistema-de-pensiones' }
  };

  /* ---------- Cuentas compartidas ---------- */
  const entero = x => Math.max(0, Math.floor(x || 0)), pos = x => Math.max(0, x || 0);
  const impuesto = (base, u) => { if (!(base > 0)) return { imp: 0, tasa: 0 }; let r = D.tramos[0]; for (const t of D.tramos) if (base > t[0] * u) r = t; return { imp: base * r[1] / 100 - r[2] * u, tasa: r[1] }; };
  const unico = (b, utm = D.utm) => impuesto(b, utm).imp, global = b => impuesto(b, D.uta).imp;
  const topeAFP = D.topeAFP * D.uf, topeAFC = D.topeAFC * D.uf, topeGrat = 4.75 * D.imm / 12;
  /* Descuentos de un sueldo imponible. plan: UF del plan de isapre (0 = Fonasa); plazo: contrato a plazo fijo */
  function liquido(imponible, o = {}) {
    const b = Math.min(imponible, topeAFP), tasa = 10 + D.afp[o.afp || 'habitat'][1], afp = b * tasa / 100, legal = b * 0.07;
    const salud = Math.max(legal, pos(o.plan) * D.uf), afc = o.plazo ? 0 : Math.min(imponible, topeAFC) * 0.006;
    const base = Math.max(0, imponible - afp - Math.min(salud, topeAFP * 0.07) - afc), t = impuesto(base, D.utm);
    return { afp, salud, legal, afc, base, imp: t.imp, tasa: t.tasa, neto: imponible - afp - salud - afc - t.imp };
  }
  function costoEmpleador(imponible, plazo) {
    const b = Math.min(imponible, topeAFP), c = Math.min(imponible, topeAFC);
    const r = { reforma: b * D.empleador / 100, mutual: b * D.mutual / 100, afc: c * (plazo ? 0.03 : 0.024) }; r.total = r.reforma + r.mutual + r.afc; return r;
  }
  /* Busca el x que hace f(x) = meta, con f creciente */
  const buscar = (f, meta, a, b) => { for (let k = 0; k < 70; k++) { const m = (a + b) / 2; if (f(m) < meta) a = m; else b = m; } return b; };
  const parse = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const mas = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
  const dias = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const fecha = d => d.toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' });
  const pago = (pv, i, k) => i ? pv * i / (1 - Math.pow(1 + i, -k)) : pv / k;
  const tasaDe = (pv, pmt, k) => { let a = 0, b = 2; for (let j = 0; j < 80; j++) { const m = (a + b) / 2; if (pago(pv, m, k) > pmt) b = m; else a = m; } return a; };
  /* UF del día: del 10/12/2026 al 9/1/2027 sube con el IPC de noviembre (0,6%). Fuera de ese rango devuelve null */
  const UF_SII = { '2026-12-10': 41509.95, '2026-12-28': 41654.38, '2026-12-31': 41678.5, '2027-01-01': 41686.55, '2027-01-09': 41750.95 };
  const ufDia = d => { const f = UF_SII[`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}`]; if (f) return f; const k = dias(new Date(2026, 11, 9), d); return k >= 0 && k <= 31 ? 41501.95 * Math.pow(1.006, k / 31) : null; };
  /* Domingo de Pascua (algoritmo de Butcher) */
  function pascua(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), t = h + l - 7 * m + 114; return new Date(y, Math.floor(t / 31) - 1, t % 31 + 1); }
  /* Feriados que se corren al lunes: si caen de martes a jueves van al lunes anterior, y si caen viernes, al lunes siguiente */
  const alLunes = d => { const w = d.getDay(); return w >= 2 && w <= 4 ? mas(d, 1 - w) : w === 5 ? mas(d, 3) : d; };
  /* [fecha, nombre, irrenunciable] */
  function feriados(y, region) {
    const p = pascua(y), L = [[new Date(y, 0, 1), 'Año Nuevo', 1], [mas(p, -2), 'Viernes Santo'], [mas(p, -1), 'Sábado Santo'], [new Date(y, 4, 1), 'Día del Trabajo', 1], [new Date(y, 4, 21), 'Glorias Navales'], [new Date(y, 5, y % 4 === 0 ? 20 : 21), 'Pueblos Indígenas'], [alLunes(new Date(y, 5, 29)), 'San Pedro y San Pablo'], [new Date(y, 6, 16), 'Virgen del Carmen'], [new Date(y, 7, 15), 'Asunción de la Virgen'], [new Date(y, 8, 18), 'Independencia Nacional', 1], [new Date(y, 8, 19), 'Glorias del Ejército', 1], [alLunes(new Date(y, 9, 12)), 'Encuentro de Dos Mundos'], [new Date(y, 9, 31), 'Iglesias Evangélicas'], [new Date(y, 10, 1), 'Todos los Santos'], [new Date(y, 11, 8), 'Inmaculada Concepción'], [new Date(y, 11, 25), 'Navidad', 1]];
    const w = new Date(y, 8, 18).getDay(); if (w === 6 || w === 2) L.push([new Date(y, 8, 17), 'Feriado adicional de Fiestas Patrias']); if (w === 3) L.push([new Date(y, 8, 20), 'Feriado adicional de Fiestas Patrias']);
    if (new Date(y, 0, 1).getDay() === 0) L.push([new Date(y, 0, 2), 'Feriado adicional de Año Nuevo']);
    const o = L.find(x => x[1] === 'Iglesias Evangélicas'), od = o[0].getDay(); if (od === 2) o[0] = mas(o[0], -4); if (od === 3) o[0] = mas(o[0], 2);
    if (region === 'arica-y-parinacota') L.push([new Date(y, 5, 7), 'Asalto y Toma del Morro de Arica']);
    if (region === 'nuble') L.push([new Date(y, 7, 20), "Natalicio de O'Higgins (Chillán y Chillán Viejo)"]);
    return L.sort((a, b) => a[0] - b[0]);
  }

  /* ---------- Armado de las calculadoras ---------- */
  const error = t => ({ error: t });
  const tipo = (v, f) => f || (typeof v === 'string' ? 'texto' : undefined); // fechas y letras van tal cual
  /* salida(rótulo, valor, filas, explicación, { f, u, barra, ranking, html }) */
  const salida = (l, v, filas, explicacion, o = {}) => {
    const fs = (filas || []).filter(Boolean).map(f => ({ l: f[0], v: f[1], f: tipo(f[1], f[2]), u: f[3] }));
    if ([v, ...fs.map(f => f.v)].some(x => typeof x === 'number' && !isFinite(x)) || /NaN|∞/.test([].concat(explicacion).join())) return error('Revisa los datos: falta completar algún campo.');
    return { principal: { l, v, f: tipo(v, o.f), u: o.u }, filas: fs, explicacion: [].concat(explicacion).filter(Boolean), barra: o.barra && o.barra.map(([l, v, c]) => ({ l, v, c })), ranking: o.ranking, html: o.html };
  };
  const R = d => {
    const f = d.calcular, numeros = d.campos.filter(c => /^(dinero|num|pct)$/.test(c.tipo)).map(c => c.id);
    /* Un campo de número vacío cuenta como cero. */
    /* prioridad (la usa el buscador): la mayor gana. Los temas amplios llevan 1 y los específicos, más */
    C.registrar(Object.assign({ pais: 'cl', actualizado: REVISADO, fuentesTitulo: 'Fuentes' }, d, { ayuda: [].concat(d.ayuda || []).join(' '), prioridad: 10 + (d.prioridad || 0), calcular: v => { const w = Object.assign({}, v); numeros.forEach(k => { if (!isFinite(w[k])) w[k] = 0; }); return f(w); }, desdeTexto: h => (d.desdeTexto && d.desdeTexto(h)) || {} }));
  };
  const campo = tipo => (id, label, valor, nota) => ({ id, label, tipo, valor, nota });
  const din = campo('dinero'), pct = campo('pct'), dt = campo('fecha'), txt = campo('texto');
  const num = (id, label, valor, u, nota) => ({ id, label, tipo: 'num', valor, u, nota });
  const op = (id, label, valor, opciones, nota) => ({ id, label, tipo: 'opciones', valor, opciones, nota });
  const siNo = (id, label, valor, nota) => op(id, label, valor || 'no', [['no', 'No'], ['si', 'Sí']], nota);
  const campoAFP = v => op('afp', 'Tu AFP', v || 'habitat', Object.entries(D.afp).map(([k, [t, c]]) => [k, `${t} (${n(c)}%)`]), 'Entre paréntesis, su comisión.');
  const COR = { a: '#4fc1c6', b: '#e8452c', c: '#f7e463', d: '#8c9bff', e: '#ff9f6b' };
  const m0 = h => h.montos[0];
  const NOTA_IMM = `El sueldo mínimo es de ${$f(D.imm)} desde mayo de 2026. En enero de 2027 sube según el IPC, y el decreto con el monto puede salir hasta el 15 de enero.`;
  const NOTA_UF = `Usamos la UF del ${D.ufFecha}: $${n(D.uf)}.`;

  const proxDia = (dia, mes) => hoy => { for (let k = 0; k < 24; k++) { const d = new Date(hoy.getFullYear(), hoy.getMonth() + k, dia); if (mes != null && d.getMonth() !== mes) continue; if (d >= hoy) return d; } return null; };

  C.datosPais('cl', {
    datos: D,
    dolar: { url: 'https://cl.dolarapi.com/v1/cotizaciones', local: 'Pesos', tipos: [['USD', 'Dólar'], ['EUR', 'Euro']], ejemplo: '1.013' },
    temas: 'sueldo líquido, finiquito, boleta de honorarios, IVA, AFP, PGU, hipotecario, contribuciones',
    notaVencimientos: 'Fechas generales. Si el día cae en fin de semana o feriado, suele correrse al siguiente día hábil.',
    /* Las generales traen montos argentinos: 1.000.000 pasa a 1.000.000 de pesos chilenos */
    escalaMontos: 1,
    valoresGenerales: {
      'general/interes-compuesto': { tasa: 5 }, 'general/interes-simple': { tasa: 5 }, 'general/prestamo': { tna: 26 }, 'general/plazo-fijo': { tna: 4.6 },
      'general/conversor-tasas': { tna: 26 }, 'general/inflacion-acumulada': { mensual: 0.4 }, 'general/poder-adquisitivo': { inf: D.ipc12 },
      'general/cuotas-o-contado': { inf: 0.4 }, 'general/ahorro-objetivo': { tasa: 4.6 }, 'general/sistema-aleman': { tna: 12 },
      'general/tarjeta-pago-minimo': { tna: 36, iva: 0 }, 'general/recargo-tarjeta': { com: 1.8, iva: 19 }, 'general/crecimiento-ventas': { inf: D.ipc12 }, 'general/ganancia-por-venta': { imp: 19 },
      'general/costo-viaje': { precio: D.bencina[93] }, 'general/rendimiento-auto': { precio: D.bencina[93] }, 'general/consumo-electrico': { precio: D.kwh }
    },
    ejemplos: ['cuánto es el líquido de 900 mil', 'boleta de honorarios de 500 mil', 'me despidieron y ganaba 1 millón', 'IVA de 25000', 'hipotecario de 3000 UF a 25 años', 'horas extra con sueldo de 700 mil'],
    perfiles: {
      empleado: { nombre: 'Trabajo con contrato', calcs: ['cl/sueldo-liquido', 'cl/horas-extra', 'cl/vacaciones', 'cl/gratificacion-legal', 'cl/finiquito', 'cl/indemnizacion-despido', 'cl/comparar-afp', 'cl/seguro-cesantia'] },
      honorarios: { nombre: 'Doy boletas de honorarios', calcs: ['cl/boleta-honorarios', 'cl/devolucion-renta', 'cl/cotizacion-independientes', 'cl/honorarios-o-contrato'] },
      negocio: { nombre: 'Tengo un negocio o empleados', calcs: ['cl/iva-mensual', 'cl/costo-empleador', 'cl/ppm', 'cl/comision-tarjetas', 'cl/patente-municipal', 'cl/multa-f29'] },
      pensionado: { nombre: 'Soy pensionado o tengo más de 65', calcs: ['cl/pgu', 'cl/exencion-contribuciones-65', 'cl/bono-anos-cotizados'] },
      futuro: { nombre: 'Me quiero pensionar', calcs: ['cl/proyeccion-pension', 'cl/apv', 'cl/edad-para-jubilar', 'cl/comparar-afp'] },
      casa: { nombre: 'Quiero comprar o arrendar', calcs: ['cl/credito-hipotecario', 'cl/cuanta-casa', 'cl/gastos-operacionales', 'cl/subsidio-ds1', 'cl/reajuste-arriendo', 'cl/comprar-o-arrendar'] },
      auto: { nombre: 'Tengo auto', calcs: ['cl/permiso-circulacion', 'cl/multas-transito', 'cl/costo-auto', 'cl/transferencia-auto'] },
      familia: { nombre: 'Tengo hijos o cargas', calcs: ['cl/asignacion-familiar', 'cl/subsidio-familiar', 'cl/pension-alimentos', 'cl/posnatal', 'cl/credito-educacion'] }
    },
    /* Franja de la portada: novedades con fecha de salida, para que no queden viejas */
    avisos: hoy => [
      ['2026-12-31', 'Último día para pedir la exención de contribuciones si tienes 65 años o más', 'cl/exencion-contribuciones-65.html'],
      ['2027-01-31', 'Las boletas de honorarios de 2027 llevan 16% de retención', 'cl/boleta-honorarios.html'],
      ['2027-01-15', 'El sueldo mínimo sube en enero según el IPC', 'cl/sueldo-minimo.html'],
      ['2027-02-15', 'La PGU se reajusta el 1 de febrero', 'cl/pgu.html'],
      ['2027-01-31', `UTM de enero: ${$f(D.utm)}`, 'cl/conversor-utm.html'],
      ['2027-03-31', 'Permiso de circulación: calcula el tuyo antes de marzo', 'cl/permiso-circulacion.html']
    ].filter(a => hoy <= parse(a[0])).map(([, texto, url]) => ({ texto, url })),
    vencimientos: [
      { perfiles: ['negocio'], titulo: 'Formulario 29 (IVA y PPM)', detalle: 'Hasta el día 20 si declaras y pagas por internet con factura electrónica.', proxima: proxDia(20) },
      { perfiles: ['negocio'], titulo: 'Cotizaciones en Previred', detalle: 'Hasta el día 13 si pagas en línea.', proxima: proxDia(13) },
      { perfiles: ['honorarios', 'empleado', 'negocio'], titulo: 'Declaración de renta', detalle: 'En abril, por los ingresos del año anterior.', proxima: proxDia(30, 3) },
      { perfiles: ['auto'], titulo: 'Permiso de circulación', detalle: 'Autos, camionetas y motos renuevan hasta el 31 de marzo.', proxima: proxDia(31, 2) },
      { perfiles: ['casa', 'pensionado'], titulo: 'Contribuciones', detalle: 'Se pagan en abril, junio, septiembre y noviembre.', proxima: hoy => [3, 5, 8, 10].map(m => new Date(hoy.getFullYear(), m, 30)).find(d => d >= hoy) || new Date(hoy.getFullYear() + 1, 3, 30) },
      { perfiles: ['pensionado'], titulo: 'Reajuste de la PGU', detalle: 'Sube cada 1 de febrero según el IPC del año anterior.', proxima: proxDia(1, 1) },
      { perfiles: ['futuro'], titulo: 'APV del año', detalle: 'Los aportes hechos hasta el 31 de diciembre cuentan para el beneficio de este año.', proxima: proxDia(31, 11) }
    ],
    util: { $f, n, D, F, impuesto, unico, global, topeAFP, topeAFC, topeGrat, liquido, costoEmpleador, buscar, entero, pos, parse, mas, dias, fecha, pago, tasaDe, ufDia, feriados, error, salida, R, din, pct, dt, txt, num, op, siNo, campoAFP, COR, m0, NOTA_IMM, NOTA_UF, REVISADO }
  });

  /* ---------- Textos de la interfaz ---------- */
  const ES = C.textos.es;
  C.textos.cl = Object.assign({}, ES, {
    locale: 'es-CL',
    bienvenida: `<h1>Calculadoras de sueldo, impuestos, pensión y vivienda en Chile</h1>
          <p class="lead">Cifras con fecha y fuente, el resultado explicado en palabras simples y escenarios para comparar antes de decidir.</p>`,
    cats: { jubilacion: 'AFP, pensión y salud', trabajo: 'Trabajo y sueldo', impuestos: 'Impuestos y SII', negocios: 'Negocios y pymes', finanzas: 'Créditos, ahorro y vivienda', utiles: 'Auto, familia y trámites' },
    menu: z => [['cl/index.html#todas', 'Calculadoras'], ...(z ? [[z.url, z.nombre]] : []), ['cl/perfil.html', 'Mi perfil']],
    pieMenu: [['cl/index.html', 'Calculadoras de Chile'], ['cl/regiones.html', 'Chile por región'], ['como-calculamos.html', 'Cómo calculamos'], ['acerca.html', 'Quiénes somos'], ['contacto.html', 'Contacto'], ['privacidad.html', 'Privacidad y cookies']],
    consejos: Object.assign({}, ES.consejos, {
      impuestos: 'para decisiones importantes consulta a un contador o al SII', trabajo: 'ante un despido o un reclamo acércate a la Dirección del Trabajo o a un abogado laboral', jubilacion: 'antes de iniciar un trámite confirma tus datos con tu AFP, el IPS o tu institución de salud',
      finanzas: 'antes de invertir o endeudarte, compara el CAE y las condiciones finales con la institución', negocios: 'para decisiones importantes de tu negocio, apóyate en un contador',
      hogar: 'confirma los precios con tu proveedor', dolar: 'los precios cambian durante el día, así que confírmalos con tu banco', otro: 'verifica los datos antes de tomar decisiones importantes'
    }),
    completar: 'Completa los datos para ver el resultado.', revisar: 'Revisa los datos.',
    armarPerfil: '<a href="perfil.html">Arma tu perfil</a> y te mostramos solo lo que te sirve, con tus próximos vencimientos.',
    preguntale: 'Pregúntale a la calculadora', buscar: (k, z) => `Buscar entre las ${k} calculadoras${z ? ` (y ${z})` : ''}`, buscarEj: 'Ej.: finiquito, IVA, PGU, hipotecario, RUT…',
    sinResultados: 'No hay calculadoras con ese nombre. Prueba con otra palabra.', mostrando: () => 'Las de Chile usan reglas y cifras chilenas. Las de matemática, salud, conversiones y ahorro sirven en cualquier país.',
    noEntendi: t => `No entendí bien. Prueba nombrando el tema: ${t}…`,
    perfil: Object.assign({}, ES.perfil, { bajada: 'Marca lo que eres y armamos tu tablero: las calculadoras que te sirven y tus próximos vencimientos. Se guarda solo en este navegador, no se envía a ningún lado.', nota: 'Fechas generales: confírmalas en el organismo oficial.', elegi: 'Elige al menos un perfil arriba.', vacio: 'Todavía no eliges un perfil.' })
  });
})();
