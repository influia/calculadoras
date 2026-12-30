/* Costa Rica: cifras oficiales, textos de la interfaz y cuentas que comparten sus calculadoras.
   Las calculadoras están en cr-trabajo.js, cr-caja.js, cr-impuestos.js, cr-negocios.js, cr-finanzas.js y cr-vida.js;
   lo que cambia por provincia, en cr-provincias.js. Los textos van de "vos" y el porcentaje, pegado al número.
   Al actualizar una cifra, cambiar también REVISADO. ENERO: salarios mínimos, tramos de renta, salario base, multas, marchamo,
   base mínima de la Caja y tasas máximas. Un dato sin confirmar va en null. */
(function () {
  'use strict';
  const C = window.Calc;
  const $f = (x, f) => C.fmt(x, f || 'dinero', 'cr');
  const n = (x, d = 2) => x.toLocaleString('es-CO', { maximumFractionDigits: d });
  const REVISADO = '2026-12-30';

  /* ---------- Cifras vigentes ---------- */
  const D = {
    anio: 2027,
    /* Salarios mínimos 2027 por jornada (decreto 45994-MTSS). El mes son 30 jornadas */
    minimos: [['nc', 'Ocupación no calificada', 12648], ['sc', 'Ocupación semicalificada', 13754], ['c', 'Ocupación calificada', 14230], ['e', 'Ocupación especializada', 16521], ['tm', 'Técnico medio', 16992], ['ts', 'Técnico de educación superior', 18377], ['d', 'Diplomado', 19848], ['b', 'Bachiller universitario', 22512], ['es', 'Trabajador de especialización superior', 25638], ['l', 'Licenciado', 27016], ['do', 'Trabajo doméstico', 9491]],
    domestico: 9491, cajuela: 1204.23,
    /* Cargas sociales: rigen desde enero de 2026 y no cambian en 2027 */
    obrero: { sem: 5.5, ivm: 4.33, bp: 1 }, patrono: { sem: 9.25, ivm: 5.58, otras: 7.25, lpt: 4.75 },
    /* Renta 2027 (decreto 46032-H): [desde, %] */
    renta: [[0, 0], [923000, 10], [1354000, 15], [2377000, 20], [4753000, 25]], hijo: 1720, conyuge: 2600,
    rentaIndep: [[0, 0], [6278000, 10], [8375000, 15], [10471000, 20], [20987000, 25]],
    rentaEmpresa: [[0, 5], [5652000, 10], [8479000, 15], [11305000, 20]], topeEmpresa: 119829000,
    salarioBase: 462200,
    /* Independientes, escala de 2026: [desde, % salud, % pensión] */
    indep: [[0, 2.89, 4.16], [346790, 4.33, 5.65], [746186, 6.24, 7.53], [1492370, 8.02, 7.98], [2238555, 10.69, 8.42]], baseSem: 346789, baseIvm: 324590,
    pension: { minima: 162295, maxima2025: 1765859, rnc: 82000 },
    /* Impuesto a la propiedad de vehículos: [desde, % sobre el exceso]; hasta 220.000 se pagan 23.100 */
    marchamo: { minimo: 23100, tramos: [[220000, 0.6], [3010000, 1.8], [4000000, 2.1], [5010000, 2.5], [6010000, 2.8], [10010000, 3.15], [13020000, 3.5]], soaAuto: 31881, soaMoto: 104110, otros: 20424, otrosMoto: 3346 },
    multas: { A: 361678.05, B: 244410.44, C: 122205.22, D: 60485.41, E: 25922.31 },
    solidario: { exento: 144e6, tramos: [[0, 0.25], [362e6, 0.30], [725e6, 0.35], [1089e6, 0.40], [1453e6, 0.45], [1813e6, 0.50], [2177e6, 0.55]] },
    /* Tasas máximas del segundo semestre de 2026 */
    usura: { colones: 36.48, microColones: 51.51, dolares: 30.11, microDolares: 42.65 },
    tbp: 3.53, tpm: 2.75, inflacion: 0.78, ipcOctubre: 0.55, medianaTarjeta: 35.76,
    compra: 445.49, venta: 451.42, // referencia del Banco Central, 30/12/2026
    super: 777, regular: 704, diesel: 798, // Aresep, diciembre de 2026
    luz: { fijo30: 1917, b1: 63.90, b2: 98.04, b3: 101.36 }, // CNFL 2027, resolución RE-0072-IE-2026
    dekra: 5794
  };

  const F = {
    minimos: { t: 'MTSS: lista de salarios mínimos 2027', url: 'https://www.mtss.go.cr/temas-laborales/salarios/lista_salarios_minimos_2027.pdf' },
    renta: { t: 'Delfino: tramos de renta 2027 (decreto 46032-H)', url: 'https://delfino.cr/2026/12/trabajadores-que-ganen-hasta-923-000-no-pagaran-impuesto-sobre-la-renta-en-2027' },
    cargas: { t: 'Siempre al Día: cargas sociales 2027', url: 'https://siemprealdia.co/costa-rica/derecho-laboral/cuotas-de-la-seguridad-social/' },
    cesantia: { t: 'Poder Judicial: preaviso y cesantía', url: 'https://escuelajudicialpj.poder-judicial.go.cr/Archivos/bibliotecaVirtual/otrasPublicaciones/brochures/Preaviso%20y%20Cesantia.pdf' },
    feriados: { t: 'MTSS: calendario de feriados 2027', url: 'https://www.mtss.go.cr/temas-laborales/feriados/feriados_calendario_2027.pdf' },
    mtss: { t: 'Ministerio de Trabajo: temas laborales', url: 'https://www.mtss.go.cr/' },
    valores: { t: 'GlobaLex: valores legales de 2027', url: 'https://www.globalex.cr/post/2027-conozca-la-actualizaci%C3%B3n-en-salarios-m%C3%ADnimos-impuesto-sobre-la-renta-multas-de-tr%C3%A1nsito-y-ot' },
    ivm: { t: 'BLP: requisitos de la pensión por vejez del IVM', url: 'https://blplegal.com/es/reforma-reglamentaria-a-las-alternativas-de-pension-por-vejez/' },
    formula: { t: 'Cómo se calcula la pensión del IVM', url: 'https://costaricaconsejos.com/como-se-calcula-la-pension-de-jubilacion-en-costa-rica/' },
    issa: { t: 'AISS: seguridad social en Costa Rica', url: 'https://www.issa.int/sites/default/files/documents/2026-09/Costa%20Rica_0.pdf' },
    indep: { t: 'Escala de la Caja para independientes, 2026', url: 'https://infosaludcr.com/seguro-voluntario/' },
    incapacidad: { t: 'Siempre al Día: incapacidades', url: 'https://siemprealdia.co/costa-rica/derecho-laboral/incapacidad-laboral-en-costa-rica/' },
    combustible: { t: 'Aresep: precios de combustibles, diciembre de 2026', url: 'https://delfino.cr/2026/12/aresep-aprueba-rebaja-de-103-en-gasolina-regular-28-en-super-y-9-en-diesel' },
    luz: { t: 'Aresep: tarifas de distribución eléctrica 2027 (RE-0072-IE-2026)', url: 'https://aresep.go.cr/datos-abiertos/' },
    peajes: { t: 'Aresep: tarifas de peaje', url: 'https://aresep.go.cr/peajes/tarifas/' },
    ruta27: { t: 'Ruta 27: peajes desde el 1 de enero de 2027', url: 'https://delfino.cr/2026/12/peajes-de-la-ruta-27-tendran-ajuste-tarifario-a-partir-del-1-de-enero-de-2027' },
    usura: { t: 'Banco Central: tasas máximas', url: 'https://www.bccr.fi.cr/content/dam/bccr/comunicacion-y-prensa/comunicados-de-prensa/cp-bccr-017-2026-tasas-maximas-interes-julio-2026.pdf' },
    bccr: { t: 'Banco Central de Costa Rica', url: 'https://www.bccr.fi.cr/' },
    ipc: { t: 'INEC: inflación de noviembre de 2026', url: 'https://siemprealdia.co/costa-rica/impuestos/ipc-costa-rica/' },
    marchamo: { t: 'Marchamo: tramos del impuesto a la propiedad', url: 'https://verifiedcr.com/guia/marchamo' },
    soa: { t: 'La Nación: seguro obligatorio 2027', url: 'https://www.nacion.com/economia/seguro-obligatorio-para-duenos-de-autos-subira-en/OJHFMFY6BVEK7KOYU37ND3357M/story/' },
    capital: { t: 'Siempre al Día: ganancias de capital', url: 'https://siemprealdia.co/costa-rica/impuestos/impuesto-sobre-ganancias-de-capital/' },
    calendario: { t: 'Calendario tributario 2027', url: 'https://siemprealdia.co/costa-rica/impuestos/calendario-tributario-2027/' }
  };

  /* ---------- Cuentas compartidas ---------- */
  const entero = x => Math.max(0, Math.floor(x || 0)), pos = x => Math.max(0, x || 0);
  const franjas = (base, E) => E.reduce((s, [d, t], i) => s + Math.max(0, Math.min(base, i + 1 < E.length ? E[i + 1][0] : Infinity) - d) * t / 100, 0);
  const tasaTope = (base, E) => E.reduce((t, [d, x]) => base > d ? x : t, 0);
  const OBRERO = D.obrero.sem + D.obrero.ivm + D.obrero.bp, PATRONO = Object.values(D.patrono).reduce((a, b) => a + b, 0);
  /* El impuesto se calcula sobre el salario bruto: las cuotas de la Caja no se restan antes */
  function neto(sal, hijos = 0, cony = false) {
    const caja = sal * OBRERO / 100, bruta = franjas(sal, D.renta), cred = hijos * D.hijo + (cony ? D.conyuge : 0), renta = Math.max(0, bruta - cred);
    return { caja, bruta, cred: Math.min(cred, bruta), renta, neto: sal - caja - renta };
  }
  const brutoDe = (liq, h, c) => { let a = liq, b = liq * 2 + 1000; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (neto(m, h, c).neto < liq) a = m; else b = m; } return b; };
  /* Cuota de un independiente: el porcentaje sale del ingreso y la cuota nunca baja de la base mínima */
  function indep(ing) { const e = D.indep.reduce((t, x) => ing >= x[0] ? x : t); const sem = Math.max(ing, D.baseSem) * e[1] / 100, ivm = Math.max(ing, D.baseIvm) * e[2] / 100; return { sem, ivm, total: sem + ivm, ps: e[1], pi: e[2] }; }
  /* Código de Trabajo, art. 29: días por año según la antigüedad, con tope de 8 años */
  const DIAS = [19.5, 20, 20.5, 21, 21.24, 21.5, 22, 22, 22, 21.5, 21, 20.5, 20];
  function cesantia(meses) {
    if (meses < 3) return { dias: 0, anios: 0, porAnio: 0 };
    if (meses < 6) return { dias: 7, anios: 0, porAnio: 0 };
    if (meses < 12) return { dias: 14, anios: 0, porAnio: 0 };
    const y = Math.floor(meses / 12), r = meses % 12, anios = Math.min(8, y + (r > 6 ? r / 12 : 0)), porAnio = DIAS[Math.min(y, 13) - 1];
    return { dias: anios * porAnio, anios, porAnio };
  }
  const preaviso = m => m < 3 ? 0 : m < 6 ? 7 : m < 12 ? 15 : 30;
  const ipv = v => v <= 220000 ? D.marchamo.minimo : D.marchamo.minimo + franjas(v, [[0, 0], ...D.marchamo.tramos]);

  const parse = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const mas = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
  const dias = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const fecha = d => d.toLocaleDateString('es-CR', { day: 'numeric', month: 'long', year: 'numeric' });
  /* Meses completos y la parte del último */
  const mesesEntre = (a, b) => { let m = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth(); if (b.getDate() < a.getDate()) m--; const d = new Date(a.getFullYear(), a.getMonth() + m, a.getDate()); return m + Math.max(0, dias(d, b)) / 30.4375; };
  const pago = (pv, i, k) => i ? pv * i / (1 - Math.pow(1 + i, -k)) : pv / k;
  const pascua = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, j = c >> 2, k = c % 4, m = Math.floor((a + 11 * h) / 319), r = (2 * e + 2 * j - k - h + m + 32) % 7, mes = Math.floor((h - m + r + 90) / 25), dia = (h - m + r + mes + 19) % 32; return new Date(y, mes - 1, dia); };
  /* [fecha, nombre, pago obligatorio]. En 2027 no hay traslados */
  const feriados = y => { const p = pascua(y); return [[new Date(y, 0, 1), 'Año Nuevo', 1], [mas(p, -3), 'Jueves Santo', 1], [mas(p, -2), 'Viernes Santo', 1], [new Date(y, 3, 11), 'Batalla de Rivas (Juan Santamaría)', 1], [new Date(y, 4, 1), 'Día Internacional del Trabajo', 1], [new Date(y, 6, 25), 'Anexión del Partido de Nicoya', 1], [new Date(y, 7, 2), 'Virgen de los Ángeles', 0], [new Date(y, 7, 15), 'Día de la Madre', 1], [new Date(y, 7, 31), 'Día de la Persona Negra y la Cultura Afrocostarricense', 0], [new Date(y, 8, 15), 'Independencia', 1], [new Date(y, 11, 1), 'Abolición del Ejército', 0], [new Date(y, 11, 25), 'Navidad', 1]].sort((a, b) => a[0] - b[0]); };

  /* ---------- Armado de las calculadoras ---------- */
  const error = t => ({ error: t });
  /* salida(rótulo, valor, filas, explicación, { f, u, barra, ranking, html }) */
  const salida = (l, v, filas, explicacion, o = {}) => {
    const fs = (filas || []).filter(Boolean).map(f => ({ l: f[0], v: f[1], f: f[2], u: f[3] }));
    if ([v, ...fs.map(f => f.v)].some(x => typeof x === 'number' && !isFinite(x))) return error('Revisá los datos: falta completar algún campo.');
    return { principal: { l, v, f: o.f, u: o.u }, filas: fs, explicacion: [].concat(explicacion).filter(Boolean), barra: o.barra && o.barra.map(([l, v, c]) => ({ l, v, c })), ranking: o.ranking, html: o.html };
  };
  const R = d => C.registrar(Object.assign({ pais: 'cr', actualizado: REVISADO, fuentesTitulo: 'Fuentes' }, d));
  const campo = tipo => (id, label, valor, nota) => ({ id, label, tipo, valor, nota });
  const din = campo('dinero'), pct = campo('pct'), dt = campo('fecha'), txt = campo('texto');
  const num = (id, label, valor, u, nota) => ({ id, label, tipo: 'num', valor, u, nota });
  const op = (id, label, valor, opciones, nota) => ({ id, label, tipo: 'opciones', valor, opciones, nota });
  const siNo = (id, label, valor, nota) => op(id, label, valor || 'no', [['no', 'No'], ['si', 'Sí']], nota);
  const sal = (v = 650000, nota = 'Bruto: antes de la Caja y la renta.') => din('sal', 'Salario bruto por mes', v, nota);
  const COR = { a: '#4fc1c6', b: '#e8452c', c: '#f7e463', d: '#8c9bff', e: '#ff9f6b' };
  const primero = h => h.montos[0];

  const proxDia = (dia, meses) => hoy => { for (let k = 0; k < 24; k++) { const d = new Date(hoy.getFullYear(), hoy.getMonth() + k, dia); if (meses && !meses.includes(d.getMonth() + 1)) continue; if (d >= hoy) return d; } return null; };

  C.datosPais('cr', {
    datos: D,
    dolar: { local: 'Colones', tipos: [], ejemplo: '450' }, // el Banco Central no permite redistribuir su cotización: se escribe a mano
    temas: 'salario neto, aguinaldo, liquidación, renta, IVA, Caja, pensión, marchamo, luz, alquiler',
    /* Las generales traen montos en pesos argentinos: 1.000.000 pasa a 300.000 colones */
    escalaMontos: 0.3,
    valoresGenerales: {
      'general/interes-compuesto': { tasa: 4 }, 'general/interes-simple': { tasa: 4 }, 'general/prestamo': { tna: 22 }, 'general/plazo-fijo': { tna: 4 },
      'general/conversor-tasas': { tna: 22 }, 'general/inflacion-acumulada': { mensual: 0.1 }, 'general/poder-adquisitivo': { inf: 1 },
      'general/cuotas-o-contado': { inf: 0.1 }, 'general/ahorro-objetivo': { tasa: 4 }, 'general/sistema-aleman': { tna: 9 },
      'general/tarjeta-pago-minimo': { tna: 35, iva: 0 }, 'general/recargo-tarjeta': { com: 1.95, iva: 13 }, 'general/crecimiento-ventas': { inf: 1 }, 'general/ganancia-por-venta': { imp: 13 },
      'general/costo-viaje': { precio: D.super }, 'general/rendimiento-auto': { precio: D.super }, 'general/consumo-electrico': { precio: 63.9 }
    },
    ejemplos: ['cuánto me queda si gano 650000 colones', 'aguinaldo con un salario de 500000', 'liquidación por despido con 600000', 'IVA de 25000', 'marchamo de un carro de 5000000', 'recibo de luz de 250 kWh'],
    perfiles: {
      empleado: { nombre: 'Trabajo como asalariado', calcs: ['cr/salario-neto', 'cr/aguinaldo', 'cr/vacaciones', 'cr/horas-extra', 'cr/liquidacion', 'cr/renta-del-salario', 'cr/feriado-trabajado'] },
      independiente: { nombre: 'Facturo por servicios profesionales', calcs: ['cr/caja-independiente', 'cr/renta-independiente', 'cr/iva-mensual', 'cr/tarifa-freelance', 'cr/empleado-o-independiente'] },
      negocio: { nombre: 'Tengo un negocio', calcs: ['cr/costo-empleado', 'cr/iva', 'cr/regimen-simplificado', 'cr/renta-empresa', 'cr/comision-datafono', 'cr/precio-de-venta'] },
      futuro: { nombre: 'Me quiero pensionar', calcs: ['cr/cuando-me-pensiono', 'cr/pension-ivm', 'cr/pension-anticipada', 'cr/saldo-rop', 'cr/ahorro-retiro'] },
      casa: { nombre: 'Alquilo o quiero comprar casa', calcs: ['cr/aumento-de-alquiler', 'cr/entrar-a-alquilar', 'cr/prestamo-vivienda', 'cr/bono-de-vivienda', 'cr/gastos-compra-casa', 'cr/alquilar-o-comprar'] },
      carro: { nombre: 'Tengo carro o moto', calcs: ['cr/marchamo', 'cr/gasolina', 'cr/costo-viaje', 'cr/peajes-ruta-27', 'cr/multas-de-transito', 'cr/restriccion-vehicular'] }
    },
    /* Franja de la portada: novedades con fecha de salida, para que no queden viejas */
    avisos: hoy => [
      ['2027-02-15', `Salario mínimo 2027: ${$f(12648 * 30)} por mes en ocupación no calificada`, 'cr/salario-minimo.html'],
      ['2027-02-15', `Renta 2027: no pagás si ganás hasta ${$f(923000)}`, 'cr/renta-del-salario.html'],
      ['2027-01-31', 'La luz sube desde el 1 de enero', 'cr/recibo-de-luz.html'],
      ['2027-01-15', 'Impuesto solidario: se paga hasta el 15 de enero', 'cr/impuesto-casas-de-lujo.html'],
      ['2027-02-01', 'Personas jurídicas: se paga hasta el 1 de febrero', 'cr/impuesto-personas-juridicas.html'],
      ['2027-03-15', 'Declaración de renta de 2026: hasta el 15 de marzo', 'cr/calendario-tributario.html']
    ].filter(a => hoy <= parse(a[0])).map(([, texto, url]) => ({ texto, url })),
    vencimientos: [
      { perfiles: ['empleado'], titulo: 'Aguinaldo', detalle: 'Se paga en los primeros 20 días de diciembre.', proxima: proxDia(20, [12]) },
      { perfiles: ['independiente', 'negocio'], titulo: 'IVA del mes anterior', detalle: 'Vence el 15 de cada mes o el siguiente día hábil.', proxima: proxDia(15) },
      { perfiles: ['independiente', 'negocio'], titulo: 'Declaración de renta', detalle: 'Vence el 15 de marzo.', proxima: proxDia(15, [3]) },
      { perfiles: ['negocio'], titulo: 'Régimen simplificado', detalle: 'Se declara cada trimestre.', proxima: proxDia(15, [1, 4, 7, 10]) },
      { perfiles: ['carro'], titulo: 'Marchamo', detalle: 'Se paga hasta el 31 de diciembre.', proxima: proxDia(31, [12]) }
    ],
    util: { $f, n, D, F, REVISADO, entero, pos, franjas, tasaTope, OBRERO, PATRONO, neto, brutoDe, indep, cesantia, preaviso, ipv, parse, mas, dias, fecha, mesesEntre, pago, feriados, error, salida, R, din, pct, dt, txt, num, op, siNo, sal, COR, primero }
  });

  /* ---------- Textos de la interfaz ---------- */
  const ES = C.textos.es;
  C.textos.cr = Object.assign({}, ES, {
    locale: 'es-CO',
    bienvenida: `<h1>Calculadoras de salario, Caja, impuestos y finanzas en Costa Rica</h1>
          <p class="lead">Cifras con fecha y fuente, el resultado explicado en palabras simples y escenarios para comparar antes de decidir.</p>`,
    cats: { jubilacion: 'Caja y pensión', impuestos: 'Impuestos y Hacienda', hogar: 'Casa, carro y recibos', utiles: 'Trámites y fechas' },
    menu: z => [['cr/index.html#todas', 'Calculadoras'], ...(z ? [[z.url, z.nombre]] : []), ['cr/perfil.html', 'Mi perfil']],
    pieMenu: [['cr/index.html', 'Calculadoras de Costa Rica'], ['cr/provincias.html', 'Mapa de provincias'], ['como-calculamos.html', 'Cómo calculamos'], ['acerca.html', 'Quiénes somos'], ['contacto.html', 'Contacto'], ['privacidad.html', 'Privacidad y cookies']],
    consejos: Object.assign({}, ES.consejos, {
      impuestos: 'para decisiones importantes consultá con un contador o con Hacienda', trabajo: 'ante un despido o un reclamo consultá con el Ministerio de Trabajo o con un abogado laboralista', jubilacion: 'antes de iniciar un trámite confirmá tus cuotas y tus datos con la Caja',
      finanzas: 'antes de invertir o endeudarte, revisá las condiciones finales con la entidad', dolar: 'los precios cambian durante el día, así que confirmalos en tu banco', mercadopago: 'confirmá las comisiones en la aplicación'
    }),
    buscar: (k, z) => `Buscar entre las ${k} calculadoras${z ? ` (y ${z})` : ''}`, buscarEj: 'Ej.: aguinaldo, renta, marchamo, luz, pensión…',
    mostrando: () => 'Las de Costa Rica usan reglas y cifras del país. Las de matemática, salud, conversiones y ahorro sirven en cualquier país.'
  });
})();
