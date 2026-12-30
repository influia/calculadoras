/* Guatemala: cifras oficiales, textos de la interfaz y cuentas que comparten sus calculadoras.
   Las calculadoras están en gt-trabajo.js, gt-igss.js, gt-impuestos.js, gt-negocios.js, gt-finanzas.js y gt-casa.js;
   lo que cambia por departamento, en gt-departamentos.js.
   Al actualizar una cifra, cambiar también REVISADO. CADA MES: combustibles y gas (MEM), canasta (INE), inflación y tasas (Banguat), dólar.
   CADA 3 MESES (feb., mayo, ago., nov.): luz (CNEE). ENERO: salario mínimo, del que salen la deducción del ISR y el tope de pequeño contribuyente;
   años de los vehículos (calcomanía y traspaso) y calendario de asuetos. */
(function () {
  'use strict';
  const C = window.Calc;
  const $f = (x, f) => C.fmt(x, f || 'dinero', 'gt');
  const n = (x, d = 2) => x.toLocaleString('es-GT', { maximumFractionDigits: d });
  const REVISADO = '2026-12-30';

  /* ---------- Cifras vigentes ---------- */
  const D = {
    /* Acuerdo Gubernativo 244-2026, desde el 1 de enero de 2027: [nombre, [por día, por mes] en Guatemala, [por día, por mes] en el resto] */
    minimo: { no: ['No agrícola', [142.11, 4322.46], [135.53, 4122.25]], ag: ['Agrícola', [132.12, 4018.67], [126.36, 3843.44]], ma: ['Exportadora y maquila', [118.83, 3614.31], [112.25, 3414.37]] },
    minimo26: { no: [4002.28, 3816.90], ag: [3791.20, 3625.89], ma: [3409.73, 3221.10] },
    /* No agrícola en el departamento de Guatemala, sin la bonificación */
    minimoHistoria: { 2018: 2742.37, 2019: 2742.37, 2020: 2825.10, 2021: 2825.10, 2022: 2959.24, 2023: 3166.38, 2024: 3384.59, 2025: 3723.05, 2026: 4002.28, 2027: 4322.46 },
    bono: 250, igss: 4.83, patronal: 12.67, igssIvs: 1.83, patronalIvs: 3.67,
    isrDeduccion: 54869.52, isrTramo: 300000, planillaIva: 12000, // la deducción es 12 veces el mínimo no agrícola de Guatemala con bonificación (Decreto 13-2026)
    iva: 12, pequeno: 5, pequenoTope: 540307.50, simplificadoTope: 30000,
    /* IGSS: vejez, invalidez y sobrevivencia (Acuerdo 1124) */
    pension: { edad: 60, cuotas: 240, tope: 9000, min: 340, max: 7200 }, subsidioTope: 150,
    ornato: [[300, 0], [500, 4], [1000, 10], [3000, 15], [6000, 50], [9000, 75], [12000, 100], [Infinity, 150]],
    /* Impuesto de circulación 2027: [modelo desde, %]. Traspaso: [modelo desde, carro, moto]; 12% del valor en los más nuevos */
    circulacion: [[2027, 2], [2026, 1.8], [2025, 1.6], [2024, 1.4], [2023, 1.2], [2022, 1], [2021, .8], [2020, .6], [2019, .4], [0, .2]], electrico: [[2027, 100], [2026, 80], [2025, 60], [2024, 40], [2023, 20], [0, 0]], traspaso: [[2026, null, null], [2024, 1000, 300], [0, 500, 200]],
    /* CNEE, 1 de noviembre de 2026 a 31 de enero de 2027, sin IVA: [nombre, cargo fijo, social, no social, precio con aporte del INDE hasta 60, 88 y 100 kWh] */
    luz: { eegsa: ['EEGSA', 12.026310, 1.419406, 1.509067, [.82, 1.34, 1.38]], deocsa: ['DEOCSA (Energuate, occidente)', 24.207526, 2.034490, 2.123466, [.75, 1.27, 1.31]], deorsa: ['DEORSA (Energuate, oriente)', 25.269841, 1.984032, 2.064508, [.75, 1.27, 1.31]] }, luzHasta: '31 de enero de 2027',
    /* MEM, 28 de diciembre de 2026, promedio en la ciudad por galón: [autoservicio, servicio completo] */
    gasolina: { reg: ['Regular', 25.97, 27.03], sup: ['Súper', 28.48, 29.53], die: ['Diésel', 32.99, 34.02] }, gasolinaFecha: '28 de diciembre de 2026',
    gas: { zeta: ['Gas Zeta', { 25: 138, 35: 193, 100: 552 }], tropi: ['Tropigas', { 25: 138, 35: 193.20, 40: 220.80, 60: 331.20, 100: 552 }], daga: ['DaGas', { 25: 140, 35: 196, 40: 224, 60: 336, 100: 560 }] },
    dolar: 7.65, inflacion: 3.75, tasa: { activa: 13.01, pasiva: 4.57, vivienda: 9.3 },
    canasta: { u: ['Ciudad o pueblo (urbana)', 984.98, 2384.65], r: ['Área rural', 764.67, 1504.88] }, // INE, noviembre de 2026, por persona y mes: [alimentos, ampliada]
    primeraCasa: { bajo: 91, alto: 170, tasa: [5, 5.5] }, vara: 0.698738840
  };

  const LIG = 'https://livinginguatemala.com/';
  const F = {
    minimo: { t: 'AGN: salario mínimo para 2027', url: 'https://agn.gt/asi-quedan-los-montos-del-salario-minimo-para-2027-en-guatemala' },
    minimoTabla: { t: 'Vescco: tabla del Acuerdo 244-2026', url: 'https://vescco.tax/blog/salario-minimo-2027-en-guatemala-tabla-oficial-acuerdo-244-2026/' },
    minimoHistoria: { t: 'Prestaciones.gt: salario mínimo por año', url: 'https://prestaciones.gt/salario-minimo' },
    igss: { t: 'Cuota del IGSS: empleado y patrono', url: LIG + 'es/tramites/igss-cuota-empleado-vs-patrono-detallada/' },
    isr: { t: 'Decreto 13-2026: deducción del ISR', url: 'https://prestaciones.gt/leyes/decreto-13-2026' },
    aguinaldo: { t: 'Aguinaldo paso a paso', url: LIG + 'es/tramites/aguinaldo-explicado-paso-a-paso/' },
    bono14: { t: 'Decreto 42-92, Ley de Bono 14', url: 'https://mcd.gob.gt/wp-content/uploads/2013/07/bono-14-decreto-42-92.pdf' },
    codigo: { t: 'Código de Trabajo', url: 'https://faolex.fao.org/docs/pdf/gua205813.pdf' },
    extras: { t: 'Horas extras en Guatemala', url: LIG + 'es/tramites/horas-extras-calculadora/' },
    asueto: { t: 'Asueto trabajado: artículos 121 y 127 a 129', url: 'https://skilio.com/calculadoras/dia-asueto-trabajado-guatemala/' },
    asuetos: { t: 'Folkdone: feriados de 2027', url: 'https://folkdone.com/guatemala/feriados/2027/' },
    indemnizacion: { t: 'Mi Trabajo: indemnización', url: 'https://www.mitrabajogt.com/blog/calculadora-indemnizacion-codigo-trabajo-guatemala/' },
    renuncia: { t: 'Cómo renunciar en Guatemala', url: LIG + 'es/tramites/como-renunciar-guatemala/' },
    lactancia: { t: 'Período de lactancia', url: LIG + 'es/tramites/periodo-de-lactancia-guatemala/' },
    embargo: { t: 'Embargo de salario: artículos 96 y 97', url: LIG + 'es/tramites/embargo-de-salario-guatemala/' },
    parcial: { t: 'Cámara del Agro: trabajo a tiempo parcial', url: 'https://www.camaradelagro.org/wp-content/uploads/2021/07/ManualtrabajoTiempoParcialSectorAgro.pdf' },
    ivs: { t: 'IGSS: programa de invalidez, vejez y sobrevivencia', url: 'https://www.igssgt.org/' },
    voluntaria: { t: 'IGSS: contribución voluntaria', url: 'https://www.igssgt.org/preguntas-frecuentes/ivs/contribucion-voluntaria/' },
    ayudas: { t: 'Bonos y subsidios del Gobierno', url: 'https://guate365.org/tramites-guatemala/bonos-subsidios-gobierno-guatemala-2026/' },
    sat: { t: 'SAT', url: 'https://portal.sat.gob.gt/' },
    leyIva: { t: 'Ley del IVA, Decreto 27-92', url: 'https://www.tse.org.gt/images/UECFFPP/leyes/decreto_27-92-iva.pdf' },
    leyIsr: { t: 'Ley de Actualización Tributaria', url: 'https://www.icnl.org/resources/library/ley-de-actualizacion-tributaria' },
    alquiler: { t: 'Impuestos de un alquiler en Guatemala', url: LIG + 'es/diaspora/alquilar-tu-casa-en-guatemala-desde-usa/' },
    iusi: { t: 'Reforma al IUSI, Decreto 18-2026', url: 'https://www.alvarezh.com/articulos/reforma-iusi-2026-decreto-18-2026.html' },
    vehiculos: { t: 'Guate365: traspaso de vehículo', url: 'https://guate365.org/tramites-guatemala/traspaso-de-vehiculo-guatemala-requisitos-costo/' },
    omisos: { t: 'Multas por declarar tarde', url: 'https://impuestos.gt/omisos/' },
    luz: { t: 'Tarifa de luz vigente', url: LIG + 'electricity-tariff/' },
    cnee: { t: 'Comisión Nacional de Energía Eléctrica', url: 'https://www.cnee.gob.gt/' },
    mem: { t: 'Ministerio de Energía y Minas: combustibles', url: 'https://mem.gob.gt/que-hacemos/hidrocarburos/comercializacion-downstream/precios-combustible-nacionales/' },
    ine: { t: 'INE: canasta básica', url: 'https://www.ine.gob.gt/' },
    banguat: { t: 'Banco de Guatemala', url: 'https://www.banguat.gob.gt/' },
    dolar: { t: 'Tasas.gt: tipo de cambio', url: 'https://tasas.gt/tipo-de-cambio' },
    primeraCasa: { t: 'Prensa Libre: crédito Mi Primera Casa', url: 'https://www.prensalibre.com/economia/credito-mi-primera-casa-en-guatemala-cuota-mensual-puede-ser-hasta-29-menor-frente-a-otras-opciones/' },
    tarjeta: { t: 'Cuánto me cuesta: tarjetas en Guatemala', url: 'https://cuantomecuesta.com/gt/tarjeta-credito/' },
    remesa: { t: 'Ria: impuesto de 1% a las remesas', url: 'https://www.riamoneytransfer.com/es/blog/que-saber-sobre-el-nuevo-impuesto-de-remesa-estadounidense/' },
    multas: { t: 'Departamento de Tránsito: cartilla de multas', url: 'https://transito.gob.gt/' },
    licencia: { t: 'Costo de la licencia de conducir', url: LIG + 'tramites/guatemala-drivers-license/' },
    renap: { t: 'RENAP', url: 'https://www.renap.gob.gt/' },
    migracion: { t: 'Instituto Guatemalteco de Migración', url: 'https://igm.gob.gt/' },
    medidas: { t: 'Medidas usadas en Guatemala', url: LIG + 'guides/guatemala-measurement-system/' },
    transmetro: { t: 'Transmetro: rutas y precios', url: LIG + 'es/transporte/transmetro-rutas-precios-2026/' },
    ornato: { t: 'La Hora: boleto de ornato 2027', url: 'https://lahoratime.com/' }
  };

  /* ---------- Cuentas compartidas ---------- */
  const entero = x => Math.max(0, Math.floor(x || 0)), pos = x => Math.max(0, x || 0);
  const isrAnual = b => pos(b) <= D.isrTramo ? pos(b) * .05 : 15000 + (b - D.isrTramo) * .07;
  /* Empleados: salario y bonificación pagan ISR; se restan la deducción sin comprobar, el IGSS y la planilla del IVA. Aguinaldo y Bono 14 están exentos */
  const isrEmpleado = (s, b, extra) => { const base = pos((s + pos(b)) * 12 - D.isrDeduccion - s * 12 * D.igss / 100 - pos(extra)); return { base, x: isrAnual(base) }; };
  const neto = (s, b = D.bono) => { const g = s * D.igss / 100, i = isrEmpleado(s, b).x / 12; return { igss: g, isr: i, x: s + b - g - i }; };
  /* ISR simplificado sobre el ingreso del mes, sin IVA */
  const simplificado = m => m <= D.simplificadoTope ? pos(m) * .05 : 1500 + (m - D.simplificadoTope) * .07;
  const HORAS = { d: ['Diurna, 8 horas', 8], m: ['Mixta, 7 horas', 7], n: ['Nocturna, 6 horas', 6] };
  const valorHora = (s, j) => s / 30 / HORAS[j || 'd'][1];
  const luz = (k, e) => { const [, f, a, b, t] = D.luz[e], x = k * (k <= 300 ? a : b), s = k <= 60 ? t[0] : k <= 88 ? t[1] : k <= 100 ? t[2] : null; return { fijo: f, energia: s ? Math.min(x, k * s) : x, aporte: s ? pos(x - k * s) : 0 }; };
  const reciboLuz = (k, e, m) => { const x = luz(k, e); return (x.fijo + x.energia) * 1.12 + pos(m); };
  const galon = (c, s) => D.gasolina[c][s === 'c' ? 2 : 1];
  const porModelo = (t, m) => t.find(x => m >= x[0]);

  const parse = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const mas = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
  const dias = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const fecha = d => d.toLocaleDateString('es-GT', { day: 'numeric', month: 'long', year: 'numeric' });
  const antiguedad = (a, b) => { let y = b.getFullYear() - a.getFullYear(), c = new Date(a.getFullYear() + y, a.getMonth(), a.getDate()); if (c > b) { y--; c = new Date(a.getFullYear() + y, a.getMonth(), a.getDate()); } return { y, desde: c, t: y + dias(c, b) / 365 }; };
  /* Comienzo del período en curso: aguinaldo desde el 1 de diciembre (mes 11), Bono 14 desde el 1 de julio (mes 6) */
  const periodo = (f, mes) => new Date(f.getFullYear() - (f.getMonth() < mes ? 1 : 0), mes, 1);
  /* Lo que se debe siempre al terminar, con un salario parejo: aguinaldo, Bono 14 y vacaciones en proporción */
  const pendientes = (s, a, b) => { const an = antiguedad(a, b), p = m => { const i = periodo(b, m), d = i > a ? i : a; return s * Math.min(365, dias(d, b) + 1) / 365; }; return { an, agui: p(11), bono: p(6), vac: s / 30 * 15 * dias(an.desde, b) / 365 }; };
  const pago = (pv, i, k) => i ? pv * i / (1 - Math.pow(1 + i, -k)) : pv / k;
  const mensual = t => pos(t) / 1200;
  function tasaDe(pv, pmt, k) { let a = 0, b = 2; for (let j = 0; j < 80; j++) { const m = (a + b) / 2; if (pago(pv, m, k) > pmt) b = m; else a = m; } return a; }
  const alAnio = i => (Math.pow(1 + i, 12) - 1) * 100;
  const pascua = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, j = c >> 2, k = c % 4, m = Math.floor((a + 11 * h) / 319), r = (2 * e + 2 * j - k - h + m + 32) % 7, mes = Math.floor((h - m + r + 90) / 25), dia = (h - m + r + mes + 19) % 32; return new Date(y, mes - 1, dia); };
  /* Artículo 127 del Código de Trabajo. El 30 de junio se corre al lunes: al anterior si cae martes o miércoles, al siguiente si cae de jueves a domingo */
  const feriados = y => {
    const p = pascua(y), f = (m, d) => new Date(y, m, d), e = f(5, 30), w = e.getDay(), j = w === 1 ? e : w === 2 || w === 3 ? mas(e, 1 - w) : mas(e, w ? 8 - w : 1);
    return [[f(0, 1), 'Año Nuevo'], [mas(p, -3), 'Jueves Santo'], [mas(p, -2), 'Viernes Santo'], [mas(p, -1), 'Sábado de Gloria'], [f(4, 1), 'Día del Trabajo'], [j, 'Día del Ejército'], [f(8, 15), 'Día de la Independencia'], [f(9, 20), 'Día de la Revolución'], [f(10, 1), 'Día de Todos los Santos'], [f(11, 24), 'Nochebuena, medio día', .5], [f(11, 25), 'Navidad'], [f(11, 31), 'Fin de año, medio día', .5]].sort((q, r) => q[0] - r[0]);
  };
  const habil = d => { const f = feriados(d.getFullYear()).filter(x => !x[2]).map(x => +x[0]); while (d.getDay() % 6 === 0 || f.includes(+d)) d = mas(d, 1); return d; };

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
  const R = d => C.registrar(Object.assign({ pais: 'gt', actualizado: REVISADO, fuentesTitulo: 'Fuentes' }, d, d.desdeTexto && { desdeTexto: h => sinNulos(d.desdeTexto(h)) }));
  const campo = tipo => (id, label, valor, nota) => ({ id, label, tipo, valor, nota });
  const din = campo('dinero'), pct = campo('pct'), dt = campo('fecha'), txt = campo('texto');
  const num = (id, label, valor, u, nota) => ({ id, label, tipo: 'num', valor, u, nota });
  const op = (id, label, valor, opciones, nota) => ({ id, label, tipo: 'opciones', valor, opciones, nota });
  const siNo = (id, label, valor, nota) => op(id, label, valor || 'no', [['no', 'No'], ['si', 'Sí']], nota);
  const COR = { a: '#4fc1c6', b: '#e8452c', c: '#f7e463', d: '#8c9bff', e: '#ff9f6b' };
  const primero = h => h.montos[0];
  const COMB = Object.entries(D.gasolina).map(([k, x]) => [k, x[0]]), SERV = [['a', 'Autoservicio'], ['c', 'Servicio completo']];
  const deComb = h => /diesel/.test(h.texto) ? 'die' : /super/.test(h.texto) ? 'sup' : /regular/.test(h.texto) ? 'reg' : undefined;
  const REG = [['0', 'Departamento de Guatemala'], ['1', 'Otro departamento']];
  const proxDia = (dia, meses) => hoy => { for (let k = 0; k < 24; k++) { const m = new Date(hoy.getFullYear(), hoy.getMonth() + k, 1), d = new Date(m.getFullYear(), m.getMonth(), Math.min(dia, new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate())); if (meses && !meses.includes(d.getMonth() + 1)) continue; if (d >= hoy) return d; } return null; };

  C.datosPais('gt', {
    datos: D,
    dolar: { local: 'Quetzales', tipos: [], ejemplo: '7.65' }, // se escribe a mano: cada banco tiene el suyo
    temas: 'salario, aguinaldo, Bono 14, indemnización, IGSS, IVA, ISR, calcomanía, luz, gasolina',
    /* Las generales traen montos en pesos argentinos: 1.000.000 pasa a 5.000 quetzales */
    escalaMontos: 0.005,
    valoresGenerales: {
      'general/interes-compuesto': { tasa: 5 }, 'general/interes-simple': { tasa: 5 }, 'general/prestamo': { tna: 18 }, 'general/plazo-fijo': { tna: 5 },
      'general/conversor-tasas': { tna: 18 }, 'general/inflacion-acumulada': { mensual: 0.31 }, 'general/poder-adquisitivo': { inf: 3.75 },
      'general/cuotas-o-contado': { inf: 0.31 }, 'general/ahorro-objetivo': { tasa: 5 }, 'general/sistema-aleman': { tna: 9.3 },
      'general/tarjeta-pago-minimo': { tna: 32, iva: 0 }, 'general/recargo-tarjeta': { com: 4, iva: 12 }, 'general/crecimiento-ventas': { inf: 3.75 }, 'general/ganancia-por-venta': { imp: 0 },
      'general/costo-viaje': { precio: 6.86 }, 'general/rendimiento-auto': { precio: 6.86 }, 'general/consumo-electrico': { precio: 1.69 }
    },
    ejemplos: ['cuánto me queda de 6500 de salario', 'Bono 14 de 5000', 'me despidieron y ganaba 5500', 'IVA de 1500', 'factura de luz de 180 kWh', 'cuota de un préstamo de 25000 a 36 meses'],
    perfiles: {
      empleado: { nombre: 'Trabajo en planilla', calcs: ['gt/salario-neto', 'gt/aguinaldo', 'gt/bono-14', 'gt/vacaciones', 'gt/horas-extra', 'gt/despido', 'gt/renuncia', 'gt/isr-empleado'] },
      independiente: { nombre: 'Trabajo por mi cuenta', calcs: ['gt/pequeno-contribuyente', 'gt/que-regimen-conviene', 'gt/factura-profesional', 'gt/tarifa-por-hora', 'gt/igss-voluntario'] },
      negocio: { nombre: 'Tengo un negocio', calcs: ['gt/costo-empleado', 'gt/iva-del-mes', 'gt/isr-simplificado', 'gt/precio-de-venta', 'gt/comision-tarjetas', 'gt/punto-de-equilibrio', 'gt/multa-sat'] },
      remesas: { nombre: 'Recibo o envío remesas', calcs: ['gt/remesa', 'gt/dolares-a-quetzales', 'gt/impuesto-remesas', 'gt/ahorrar-remesa'] },
      jubilado: { nombre: 'Me quiero jubilar', calcs: ['gt/pension-igss', 'gt/cuando-me-jubilo', 'gt/cuotas-que-faltan', 'gt/ahorro-retiro'] },
      casa: { nombre: 'Alquilo o quiero mi casa', calcs: ['gt/mi-primera-casa', 'gt/cuanto-me-prestan', 'gt/gastos-de-compra', 'gt/hipoteca', 'gt/entrar-a-alquilar', 'gt/iusi'] },
      carro: { nombre: 'Tengo carro o moto', calcs: ['gt/calcomania', 'gt/gasto-gasolina', 'gt/multas-de-transito', 'gt/traspaso-de-vehiculo', 'gt/licencia-de-conducir'] }
    },
    /* Franja de la portada: novedades con fecha de salida, para que no queden viejas */
    avisos: hoy => [
      ['2027-01-31', 'Salario mínimo 2027: ya rige desde el 1 de enero', 'gt/salario-minimo.html'],
      ['2027-01-15', 'Planilla del IVA: se presenta en los primeros 10 días hábiles de enero', 'gt/planilla-iva.html'],
      ['2027-02-28', 'Boleto de ornato: sin multa hasta el 28 de febrero', 'gt/boleto-de-ornato.html'],
      ['2027-07-31', 'Calcomanía: el impuesto de circulación vence el 31 de julio', 'gt/calcomania.html'],
      ['2027-06-30', 'Gasolina y gas sin IVA hasta el 30 de junio de 2027', 'gt/gasto-gasolina.html'],
      ['2027-12-31', 'Asuetos de 2027: fechas y descansos largos', 'gt/asuetos.html']
    ].filter(a => hoy <= parse(a[0])).map(([, texto, url]) => ({ texto, url })),
    vencimientos: [
      { perfiles: ['empleado', 'negocio'], titulo: 'Bono 14', detalle: 'Se paga en la primera quincena de julio.', proxima: proxDia(15, [7]) },
      { perfiles: ['empleado', 'negocio'], titulo: 'Aguinaldo', detalle: 'La mitad en la primera quincena de diciembre y el resto en la segunda de enero.', proxima: proxDia(15, [12]) },
      { perfiles: ['independiente', 'negocio'], titulo: 'IVA del mes anterior', detalle: 'Se declara y paga hasta el último día del mes.', proxima: proxDia(31) },
      { perfiles: ['negocio'], titulo: 'ISR anual', detalle: 'Hasta el 31 de marzo.', proxima: proxDia(31, [3]) },
      { perfiles: ['empleado', 'independiente', 'negocio'], titulo: 'Boleto de ornato', detalle: 'En enero y febrero, sin multa.', proxima: proxDia(28, [1, 2]) },
      { perfiles: ['carro'], titulo: 'Impuesto de circulación', detalle: 'La calcomanía se paga hasta el 31 de julio.', proxima: proxDia(31, [7]) }
    ],
    util: { $f, n, D, F, REVISADO, entero, pos, isrAnual, isrEmpleado, neto, simplificado, HORAS, valorHora, luz, reciboLuz, galon, porModelo, parse, mas, dias, fecha, antiguedad, periodo, pendientes, pago, mensual, tasaDe, alAnio, feriados, habil, error, salida, R, din, pct, dt, txt, num, op, siNo, COR, primero, COMB, SERV, deComb, REG }
  });

  /* ---------- Textos de la interfaz ---------- */
  const ES = C.textos.es;
  C.textos.gt = Object.assign({}, ES, {
    locale: 'es-GT',
    bienvenida: `<h1>Calculadoras de salario, prestaciones, impuestos y finanzas en Guatemala</h1>
          <p class="lead">Cifras con fecha y fuente, el resultado explicado en palabras simples y escenarios para comparar antes de decidir.</p>`,
    cats: { jubilacion: 'IGSS, jubilación y ayudas', impuestos: 'Impuestos y SAT', hogar: 'Casa, carro y servicios', utiles: 'Trámites y fechas', dolar: 'Dólar y remesas' },
    menu: z => [['gt/index.html#todas', 'Calculadoras'], ...(z ? [[z.url, z.nombre]] : []), ['gt/perfil.html', 'Mi perfil']],
    pieMenu: [['gt/index.html', 'Calculadoras de Guatemala'], ['gt/departamentos.html', 'Mapa de departamentos'], ['como-calculamos.html', 'Cómo calculamos'], ['acerca.html', 'Quiénes somos'], ['contacto.html', 'Contacto'], ['privacidad.html', 'Privacidad y cookies']],
    consejos: Object.assign({}, ES.consejos, {
      impuestos: 'para decisiones importantes consulta con un contador o con la SAT', trabajo: 'ante un despido o un reclamo consulta con la Inspección General de Trabajo o un abogado laboral', jubilacion: 'antes de iniciar un trámite confirma tus cuotas con el IGSS',
      finanzas: 'antes de invertir o endeudarte, revisa las condiciones finales con la entidad', negocios: 'compara los números con los de tu negocio antes de decidir', hogar: 'confirma los valores finales antes de pagar', dolar: 'cada banco y remesadora tiene su precio: confírmalo antes de cambiar', otro: 'confirma los datos en la institución antes de decidir'
    }),
    completar: 'Completa los datos para ver el resultado.', revisar: 'Revisa los datos.',
    armarPerfil: '<a href="perfil.html">Arma tu perfil</a> y te mostramos solo lo que te sirve, con tus próximos vencimientos.',
    preguntale: 'Pregúntale a la calculadora', sinResultados: 'No hay calculadoras con ese nombre. Prueba con otra palabra.', noEntendi: t => `No entendí bien. Prueba nombrando el tema: ${t}…`,
    perfil: Object.assign({}, ES.perfil, { bajada: 'Marca lo que eres y armamos tu tablero: las calculadoras que te sirven y tus próximos vencimientos. Se guarda solo en este navegador, no se envía a ningún lado.', nota: 'Fechas generales: confírmalas en el organismo oficial.', elegi: 'Elige al menos un perfil arriba.', vacio: 'Todavía no eliges un perfil.' }),
    buscar: (k, z) => `Buscar entre las ${k} calculadoras${z ? ` (y ${z})` : ''}`, buscarEj: 'Ej.: aguinaldo, salario neto, despido, luz, IVA…',
    mostrando: () => 'Las de Guatemala usan reglas y cifras guatemaltecas. Las de matemática, salud, conversiones y ahorro sirven en cualquier país.'
  });
})();
