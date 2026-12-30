/* Puerto Rico: cifras oficiales, textos de la interfaz y cuentas que comparten sus calculadoras.
   Las calculadoras están en pr-trabajo.js, pr-retiro.js, pr-contribuciones.js, pr-negocios.js, pr-finanzas.js y pr-vida.js;
   lo que cambia por municipio, en pr-municipios.js.
   Al actualizar una cifra, cambiar también REVISADO. CADA TRES MESES (enero, abril, julio, octubre): factores de la luz (D.luz.factores).
   ENERO: peajes, tope del Seguro Social y pensiones. FEBRERO: crédito por trabajo. JULIO: cargos base de luz y agua, tasas del CRIM. CADA MES: inflación y tasas. */
(function () {
  'use strict';
  const C = window.Calc;
  const $f = (x, f) => C.fmt(x, f || 'dinero', 'pr');
  const n = (x, d = 2) => x.toLocaleString('es-PR', { maximumFractionDigits: d });
  const REVISADO = '2026-12-30';

  /* ---------- Cifras vigentes ---------- */
  const D = {
    minimo: 10.5, propina: 2.13,
    /* Nómina: tope del Seguro Social en 2027, Medicare, SINOT (0.6% entre los dos, hasta $9,000 al año) y seguro choferil por semana */
    ss: 6.2, topeSS: 192300, medicare: 1.45, sinot: 0.3, topeSinot: 9000, choferil: 0.5, choferilPat: 0.3, futa: 0.6, topeFuta: 7000,
    /* Contribución normal de individuos: [desde, cuota fija, % sobre el excedente] */
    contribucion: [[0, 0, 0], [9000, 0, 7], [25000, 1120, 14], [41500, 3430, 25], [61500, 8430, 33]],
    ajuste: [100000, 92, 95], exPersonal: 3500, exDependiente: 2500, exVeterano: 1500, exentoJoven: 40000,
    /* Contribución básica alterna: [desde, hasta, % sobre todo el ingreso] */
    cba: [[25000, 1], [50000, 3], [75000, 5], [150000, 10], [250000, 24]],
    /* Contribución opcional de quien trabaja por su cuenta: hasta este ingreso bruto, % sobre el total */
    opcional: [[100000, 6], [200000, 10], [300000, 13], [400000, 15], [500000, 17], [Infinity, 20]],
    /* Crédito por trabajo, año 2025: %, máximo, inicio y fin de la reducción (individual), inicio y fin (casados) */
    trabajo: [[15, 1794, 19130, 31090, 21530, 33490], [33.98, 4186, 21530, 37081, 26310, 41861], [40, 6576, 25110, 44237, 29900, 49027], [44.83, 7774, 25110, 47833, 29900, 52623]],
    hijoFederal: 1700,
    /* Corporaciones: 18.5% más contribución adicional sobre lo que pasa de $25,000 */
    corp: 18.5, corpAdicional: [[0, 0, 5], [75000, 3750, 15], [125000, 11250, 16], [175000, 19250, 17], [225000, 27750, 18], [275000, 36750, 19]],
    ivu: 11.5, ivuB2B: 4, ivuComida: 7,
    arbitrio: [[0, 637.5, 0], [6170, 637.5, 10.2], [10690, 1098, 19.6], [21380, 3188.35, 23], [31780, 5575.15, 27.2], [44890, 9253.1, 34]],
    /* Seguro Social 2027 */
    curva: [1340, 8077], credito: 1970, topeTrabajo: 25560, topeTrabajoAnio: 67920, cola: 3.6, parteB: 209.4, deducibleB: 292, promedioRetiro: 2170,
    /* Luz residencial: cargo fijo y por kWh desde el 1/7/2026, y factores del trimestre */
    luz: { fijo: 8, base: 0.08648, factores: 0.2324825, trimestre: 'enero a marzo de 2027', antes: 0.2420925, historia: [['Julio a septiembre de 2026', 0.1892625], ['Octubre a diciembre de 2026', 0.2420925], ['Enero a marzo de 2027', 0.2324825]] },
    /* Agua residencial con contador de 5/8": base hasta 10 m³ y precio por m³ de cada tramo, agua y alcantarillado */
    agua: { base: [17.47, 13.01], tramos: [[10, 15, 3.10, 2.68], [15, 25, 3.40, 2.96], [25, Infinity, 4.58, 3.99]] },
    /* Gasolina, centavos por litro, 28/12/2026 (DACO): regular, premium, diésel */
    gasolina: { '76': [84.7, 98.7, 102.7], American: [89.7, 106.7, 104.7], "Bita's": [87.7, 101.7, 103.7], EcoMaxx: [88.7, 104.7, 111.7], Gulf: [85.7, 99.7, 102.7], Mobil: [89.7, 107.7, 111.7], 'Phillips 66': [84.7, 98.7, 102.7], Puma: [90.7, 108.7, 111.7], Shell: [89.7, 107.7, 112.7], Sunoco: [89.7, 109.7, 111.7], 'T-Express': [87.7, 104.7, 108.7], Texaco: [90.7, 108.7, 111.7], Total: [90.7, 108.7, 111.7], 'Ultra Top Fuel': [87.7, 101.7, 103.7] }, gasolinaDia: '29 de diciembre de 2026', gasolinaISO: '2026-12-29', galon: 3.785,
    /* Peajes con AutoExpreso desde el 1/1/2027 */
    peajes: { buchanan: ['Buchanan (PR-22)', 1], toabaja: ['Toa Baja (PR-22)', 1], vegaalta: ['Vega Alta (PR-22)', 1], manati: ['Manatí (PR-22)', 1.5], arecibo: ['Arecibo (PR-22)', 1.4], hatillo: ['Hatillo (PR-22)', 1], bayamon: ['Bayamón (PR-5)', 0.55], guaynabo: ['Guaynabo (PR-20)', 0.6], montehiedra: ['Montehiedra (PR-52)', 0.5], caguasn: ['Caguas Norte (PR-52)', 1.1], caguass: ['Caguas Sur (PR-52)', 0.8], salinas: ['Salinas (PR-52)', 1.2], juanadiaz: ['Juana Díaz (PR-52)', 0.7], ponce: ['Ponce (PR-52)', 1.1], humacao: ['Humacao (PR-53)', 0.8], guayama: ['Guayama (PR-53)', 0.7], carolina: ['Carolina (PR-66)', 1.8], riogrande: ['Río Grande (PR-66)', 1.2], teodoro: ['Puente Teodoro Moscoso', 4.05] },
    marbete: { derechos: 44, acaa: 35, seguro: 99, inspeccion: 20 },
    inflacion: 4.2, hipoteca: 7, auto: 5.83, personal: 7.65, tarjeta: 11.05
  };

  const LEY = 'https://bvirtualogp.pr.gov/ogp/Bvirtual/leyesreferencia/PDF/', PWC = 'https://taxsummaries.pwc.com/puerto-rico/', HAC = 'https://hacienda.pr.gov/', SK = 'https://skilio.com/calculadoras/', SSA = 'https://www.ssa.gov/news/en/cola/factsheets/2027.html';
  const F = {
    minimo: { t: 'Ley 47-2021: salario mínimo', url: 'https://bvirtualogp.pr.gov/ogp/bvirtual/leyesreferencia/pdf/47-2021.pdf' },
    propina: { t: 'Departamento del Trabajo: crédito por propinas', url: 'https://www.trabajo.pr.gov/docs/Opiniones_del_Secretario/Opini%C3%B3n%20del%20Secretario%202024-01,%20Cr%C3%A9dito%20por%20propinas%20aplicable%20al%20pago%20del%20salario%20m%C3%ADnimo.pdf' },
    nomina: { t: 'Encanto Software: guía de nómina 2026', url: 'https://encantosoftware.com/es/guia-nomina-puerto-rico.html' },
    neto: { t: 'PuertoRico.com: descuentos del salario', url: 'https://www.puertorico.com/es/calculadora-salario-neto' },
    bono: { t: 'PuertoRico.com: bono de Navidad 2026', url: 'https://www.puertorico.com/es/impuestos/bono-de-navidad' },
    guias: { t: 'Departamento del Trabajo: guías de la legislación laboral', url: 'https://www.trabajo.pr.gov/docs/Boletines/Guias_Legislacion_Laboral.pdf' },
    extra: { t: 'Skilio: horas extra en Puerto Rico', url: SK + 'horas-extra-puerto-rico/' },
    ley180: { t: 'Ley 180-1998: vacaciones y enfermedad', url: LEY + 'Trabajo/180-1998/180-1998.pdf' },
    ley80: { t: 'Ley 80-1976: despido sin justa causa', url: LEY + 'Trabajo/80-1976/80-1976.pdf' },
    sinot: { t: 'Departamento del Trabajo: SINOT', url: 'https://trabajo.pr.gov/sinot.asp' },
    desempleo: { t: 'Metro: cómo solicitar el desempleo', url: 'https://www.metro.pr/noticias/2026/11/09/como-solicitar-el-desempleo-en-puerto-rico/' },
    fondo: { t: 'Ley 45-1935: Fondo del Seguro del Estado', url: 'https://bvirtualogp.pr.gov/ogp/Bvirtual/LeyesOrganicas/pdf/45-1935.pdf' },
    mujer: { t: 'Carta de Derechos de la Mujer Trabajadora', url: 'https://trabajo.pr.gov/docs/Afiches/Carta_de_Derechos_de_la_Mujer_Trabajadora.pdf' },
    tasas: { t: 'PwC: contribución sobre ingresos de individuos', url: PWC + 'individual/taxes-on-personal-income' },
    deducciones: { t: 'PwC: deducciones de individuos', url: PWC + 'individual/deductions' },
    ingresos: { t: 'PwC: qué ingresos pagan', url: PWC + 'individual/income-determination' },
    planilla: { t: 'Hacienda: instrucciones de la planilla 2025', url: HAC + 'sites/default/files/inst_individuos_2025_1_abr_26.pdf' },
    trabajo: { t: 'Hacienda: crédito por trabajo', url: HAC + 'credito-por-trabajo-earned-income-tax-credit-o-eitc' },
    creditos: { t: 'PuertoRicoGuías: créditos contributivos', url: 'https://puertoricoguias.com/creditos-contributivos-en-puerto-rico/' },
    hijos: { t: 'IRS: créditos para residentes de Puerto Rico', url: 'https://www.irs.gov/node/86146' },
    irs1040: { t: 'IRS: instrucciones del Formulario 1040-SS', url: 'https://www.irs.gov/instructions/i1040sss' },
    retencion: { t: 'Hacienda: retención en servicios prestados', url: HAC + 'comerciantes/patronos-y-agentes-retenedores/retencion-en-servicios-prestados' },
    casa216: { t: 'Ley 216-2011: transición del programa de vivienda', url: LEY + 'Vivienda/216-2011/216-2011.pdf' },
    propiedades: { t: 'Hacienda: folleto sobre venta de propiedades', url: HAC + 'downloads/pdf/folletos/propiedades.pdf' },
    ivu: { t: 'Kintsugi: guía del IVU 2026', url: 'https://trykintsugi.com/sales-tax-guide/state/puerto-rico' },
    otros: { t: 'PwC: IVU y otros impuestos', url: 'https://taxsummaries.pwc.com/Puerto-Rico/Corporate/Other-taxes' },
    corp: { t: 'PwC: contribución de corporaciones', url: PWC + 'corporate/taxes-on-corporate-income' },
    patente: { t: 'Municipio de Caguas: normativa de patentes', url: 'https://caguas.gov.pr/wp-content/uploads/2025/03/Normativa_Patentes_2025-26.pdf' },
    arbitrio: { t: 'Hacienda: arbitrios de vehículos', url: HAC + 'arbitrios-en-el-caso-de-vehiculos' },
    crim: { t: 'ZonasPR: tasas del CRIM 2026-27 por municipio', url: 'https://zonaspr.com/en/puerto-rico-property-tax-rates/' },
    crimGuia: { t: 'PuertoRicoGuías: cómo funciona el CRIM', url: 'https://puertoricoguias.com/como-funciona-el-crim-en-puerto-rico/' },
    ssa: { t: 'Seguro Social: cifras de 2027', url: SSA },
    curva: { t: 'Sociedad de Actuarios: Seguro Social 2027', url: 'https://www.soa.org/communities/retirement-practice/newsletter-articles/2026/october/2026-10-rp-schobel/' },
    ssGuia: { t: 'PuertoRicoGuías: solicitar el Seguro Social', url: 'https://puertoricoguias.com/como-solicitar-el-seguro-social-en-puerto-rico/' },
    luz: { t: 'Metro: factura de la luz de enero a marzo de 2027', url: 'https://www.metro.pr/opinion/2026/12/24/una-rebaja-electrica-bajo-condicion.md' },
    luzOrden: { t: 'NotiCel: el Negociado aprueba rebaja de 2.8%', url: 'https://www.noticel.com/en/noticias/20261217/negociado-de-energia-aprueba-reduccion-de-2-8-por-ciento-en-la-factura-de-electricidad/' },
    neb: { t: 'Negociado de Energía: orden de factores de la factura', url: 'https://energia.pr.gov/wp-content/uploads/sites/7/2026/06/20260630-MI20200001-Resolucion-y-Orden.pdf' },
    solar: { t: 'Solar United Neighbors: medición neta en Puerto Rico', url: 'https://solarunitedneighbors.org/wp-content/uploads/2025/03/SUN_MAR2025_PR_NEM_FAQ_ESP.pdf' },
    agua: { t: 'AAA: estructura tarifaria', url: 'https://www.acueductos.pr.gov/en-us/servicios/nuestra-estructura-tarifaria' },
    daco: { t: 'DACO: precios de la gasolina por marca', url: 'https://www.daco.pr.gov/recursos' },
    peajes: { t: 'Platea: peajes de 2027', url: 'https://www.plateapr.com/que-saber/nuevos-costos-de-los-peajes-en-2027' },
    autoexpreso: { t: 'Primera Hora: multas de AutoExpreso', url: 'https://www.primerahora.com/noticias/gobierno-politica/notas/asi-sera-la-reduccion-a-5-de-las-multas-de-autoexpreso-gobernadora-firma-orden-ejecutiva/' },
    marbete: { t: 'Primera Hora: inspección a $20', url: 'https://www.primerahora.com/noticias/gobierno-politica/notas/aumenta-de-11-a-20-inspeccionar-el-carro-para-sacar-el-marbete/' },
    ley22: { t: 'Ley 22-2000: vehículos y tránsito', url: 'https://bvirtualogp.pr.gov/ogp/bvirtual/leyesreferencia/pdf/22-2000.pdf' },
    cesco: { t: 'CESCO: repaso de la Ley 22', url: 'https://docs.pr.gov/files/cesco/Solicitud%20de%20Licencias/Repaso%20Ley%2022%20rev%202%20octubre%202019.pdf' },
    notario: { t: 'Calculadora Notarial: aranceles de una escritura', url: 'https://calculadoranotarial.com/' },
    ley101: { t: 'Ley 101-1943: sellos notariales', url: 'https://bvirtualogp.pr.gov/ogp/Bvirtual/leyesreferencia/PDF/101-1943.pdf' },
    fha: { t: 'PuertoRicoGuías: préstamos FHA', url: 'https://puertoricoguias.com/prestamos-fha-en-puerto-rico/' },
    rates: { t: 'RatesPR: tasas promedio en Puerto Rico', url: 'https://ratespr.com/' },
    inflacion: { t: 'Instituto de Estadísticas: índice de precios al consumidor', url: 'https://www.estadisticas.pr.gov/en-us/productos/indice-de-precios-al-consumidor-ipc' },
    feriados: { t: 'El Nuevo Día: feriados y fines de semana largos de 2027', url: 'https://www.elnuevodia.com/noticias/gobierno/notas/ya-haces-planes-para-2027-estos-son-los-feriados-y-los-fines-de-semana-largos-en-puerto-rico/' },
    ley88: { t: 'Ley 88-1969: días feriados', url: 'https://bvirtualogp.pr.gov/ogp/Bvirtual/leyesreferencia/PDF/88-1969.pdf' },
    hogares: { t: 'Puerto Rico Sin Filtros: ingreso y renta por municipio (Censo)', url: 'https://puertoricosinfiltros.com/rendimiento' }
  };

  /* ---------- Cuentas compartidas ---------- */
  const entero = x => Math.max(0, Math.floor(x || 0)), pos = x => Math.max(0, x || 0);
  const porTabla = (x, tabla) => { const [d, i, p] = tabla.slice().reverse().find(f => x > f[0]) || tabla[0]; return { x: i + pos(x - d) * p / 100, p }; };
  /* Contribución normal del año. bruto decide si se paga el 92% o el 95% de la tabla */
  const contribucion = (neto, bruto) => { const t = porTabla(neto, D.contribucion); let x = t.x; if (neto > 500000) x += Math.min((neto - 500000) * 0.05, 8895); return { x: x * (bruto > D.ajuste[0] ? D.ajuste[2] : D.ajuste[1]) / 100, p: t.p }; };
  const exencion = (casado, dep) => (casado ? 2 : 1) * D.exPersonal + entero(dep) * D.exDependiente;
  const fica = s => Math.min(s, D.topeSS) * D.ss / 100 + s * D.medicare / 100 + pos(s - 200000) * 0.009;
  /* Un año de sueldo: Seguro Social y Medicare, SINOT, choferil y contribución. joven: los primeros $40,000 no pagan contribución */
  const cheque = (s, o = {}) => { const f = fica(s), si = Math.min(s, D.topeSinot) * D.sinot / 100, ch = o.chofer ? 26 : 0, neto = pos(s - (o.joven ? D.exentoJoven : 0) - exencion(o.casado, o.dep) - pos(o.deducciones)), c = contribucion(neto, s); return { fica: f, sinot: si, choferil: ch, contrib: c.x, p: c.p, neto: s - f - si - ch - c.x, base: neto }; };
  const brutoDe = (x, o) => { let a = x, b = x * 2 + 100; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (cheque(m, o).neto < x) a = m; else b = m; } return b; };
  /* Trabajo por cuenta propia: 15.3% sobre el 92.35% de la ganancia */
  const cuentaPropia = g => { if (g < 400) return 0; const b = g * 0.9235; return Math.min(b, D.topeSS) * 0.124 + b * 0.029; };
  const creditoTrabajo = (s, dep, casado) => { const [p, max, i1, f1, i2, f2] = D.trabajo[Math.min(3, entero(dep))], [i, f] = casado ? [i2, f2] : [i1, f1], x = Math.min(s * p / 100, max); return pos(s <= i ? x : x - (s - i) * max / (f - i)); };
  const patronal = s => ({ fica: Math.min(s, D.topeSS) * D.ss / 100 + s * D.medicare / 100, sinot: Math.min(s, D.topeSinot) * D.sinot / 100, futa: Math.min(s, D.topeFuta) * D.futa / 100 });
  const luz = k => D.luz.fijo + k * (D.luz.base + D.luz.factores), kwhPrecio = D.luz.base + D.luz.factores;
  const agua = (m, alc) => D.agua.base[0] + (alc ? D.agua.base[1] : 0) + D.agua.tramos.reduce((t, [a, b, x, y]) => t + pos(Math.min(m, b) - a) * (x + (alc ? y : 0)), 0);
  const litro = (t = 0) => { const v = Object.values(D.gasolina).map(x => x[t]); return v.reduce((a, b) => a + b, 0) / v.length / 100; };
  const MODOS = [['s', 'Soltero o soltera'], ['c', 'Casados que rinden juntos']];
  const FRECUENCIAS = [['12', 'Por mes'], ['26', 'Cada dos semanas'], ['24', 'Quincenal'], ['52', 'Por semana'], ['1', 'Por año']];

  const parse = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const mas = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
  const dias = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const fecha = d => d.toLocaleDateString('es-PR', { day: 'numeric', month: 'long', year: 'numeric' });
  /* Años completos y fracción entre dos fechas */
  const antiguedad = (a, b) => { let y = b.getFullYear() - a.getFullYear(), c = new Date(a.getFullYear() + y, a.getMonth(), a.getDate()); if (c > b) { y--; c = new Date(a.getFullYear() + y, a.getMonth(), a.getDate()); } return { y, desde: c, t: y + dias(c, b) / 365 }; };
  const pago = (pv, i, k) => i ? pv * i / (1 - Math.pow(1 + i, -k)) : pv / k;
  const mensual = t => pos(t) / 1200;
  function tasaDe(pv, pmt, k) { let a = 0, b = 2; for (let j = 0; j < 80; j++) { const m = (a + b) / 2; if (pago(pv, m, k) > pmt) b = m; else a = m; } return a; }
  const alAnio = i => (Math.pow(1 + i, 12) - 1) * 100;
  const pascua = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, j = c >> 2, k = c % 4, m = Math.floor((a + 11 * h) / 319), r = (2 * e + 2 * j - k - h + m + 32) % 7, mes = Math.floor((h - m + r + 90) / 25), dia = (h - m + r + mes + 19) % 32; return new Date(y, mes - 1, dia); };
  /* Los feriados que caen domingo pasan al lunes */
  const feriados = y => { const p = pascua(y), f = (m, d) => new Date(y, m, d), lunes = (m, k, q = 1) => { const a = new Date(y, m, 1); return new Date(y, m, 1 + (q - a.getDay() + 7) % 7 + (k - 1) * 7); }, ultimo = m => { const a = new Date(y, m + 1, 0); return mas(a, -((a.getDay() + 6) % 7)); };
    return [[f(0, 1), 'Año Nuevo'], [f(0, 6), 'Día de Reyes'], [lunes(0, 3), 'Martin Luther King, Jr.'], [lunes(1, 3), 'Día de los Presidentes'], [f(2, 2), 'Ciudadanía Americana'], [f(2, 22), 'Abolición de la Esclavitud'], [mas(p, -2), 'Viernes Santo'], [ultimo(4), 'Día de la Recordación'], [f(5, 19), 'Juneteenth'], [f(6, 4), 'Independencia de Estados Unidos'], [f(6, 25), 'Constitución del Estado Libre Asociado'], [f(6, 27), 'José Celso Barbosa'], [lunes(8, 1), 'Día del Trabajo'], [lunes(9, 2), 'Día de la Raza'], [f(10, 11), 'Día del Veterano'], [f(10, 19), 'Descubrimiento de Puerto Rico'], [lunes(10, 4, 4), 'Acción de Gracias'], [f(11, 25), 'Navidad']].map(([d, t]) => d.getDay() === 0 ? [mas(d, 1), t + ' (observado)'] : [d, t]).sort((a, b) => a[0] - b[0]); };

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
  const R = d => C.registrar(Object.assign({ pais: 'pr', actualizado: REVISADO, fuentesTitulo: 'Fuentes' }, d, d.desdeTexto && { desdeTexto: h => sinNulos(d.desdeTexto(h)) }));
  const campo = tipo => (id, label, valor, nota) => ({ id, label, tipo, valor, nota });
  const din = campo('dinero'), pct = campo('pct'), dt = campo('fecha'), txt = campo('texto');
  const num = (id, label, valor, u, nota) => ({ id, label, tipo: 'num', valor, u, nota });
  const op = (id, label, valor, opciones, nota) => ({ id, label, tipo: 'opciones', valor, opciones, nota });
  const siNo = (id, label, valor, nota) => op(id, label, valor || 'no', [['no', 'No'], ['si', 'Sí']], nota);
  const COR = { a: '#4fc1c6', b: '#e8452c', c: '#f7e463', d: '#8c9bff', e: '#ff9f6b' };
  const primero = h => h.montos[0];
  const proxDia = (dia, meses) => hoy => { for (let k = 0; k < 24; k++) { const d = new Date(hoy.getFullYear(), hoy.getMonth() + k, dia); if (meses && !meses.includes(d.getMonth() + 1)) continue; if (d >= hoy) return d; } return null; };

  C.datosPais('pr', {
    datos: D, // sin "dolar": la moneda de Puerto Rico es el dólar
    temas: 'sueldo neto, planilla, reintegro, crédito por trabajo, bono de Navidad, mesada, IVU, CRIM, luz, hipoteca',
    escalaMontos: 0.001,
    valoresGenerales: {
      'general/interes-compuesto': { tasa: 4 }, 'general/interes-simple': { tasa: 4 }, 'general/prestamo': { tna: 7.65 }, 'general/plazo-fijo': { tna: 4 },
      'general/conversor-tasas': { tna: 12 }, 'general/inflacion-acumulada': { mensual: 0.34 }, 'general/poder-adquisitivo': { inf: 4.2 },
      'general/cuotas-o-contado': { inf: 0.34 }, 'general/ahorro-objetivo': { tasa: 4 }, 'general/sistema-aleman': { tna: 7 },
      'general/tarjeta-pago-minimo': { tna: 22, iva: 0 }, 'general/recargo-tarjeta': { com: 3, iva: 0 }, 'general/crecimiento-ventas': { inf: 4.2 }, 'general/ganancia-por-venta': { imp: 0 },
      'general/costo-viaje': { precio: 0.89 }, 'general/rendimiento-auto': { precio: 0.89 }, 'general/consumo-electrico': { precio: 0.32 }
    },
    ejemplos: ['cuánto me queda de 2500 al mes', 'bono de navidad con 24000 al año', 'me despidieron con 8 años', 'factura de luz de 800 kWh', 'planilla con 35000 y 2 hijos', 'hipoteca de 180000'],
    perfiles: {
      empleado: { nombre: 'Trabajo en nómina', calcs: ['pr/sueldo-neto', 'pr/planilla', 'pr/bono-de-navidad', 'pr/vacaciones', 'pr/horas-extra', 'pr/mesada', 'pr/credito-por-trabajo'] },
      independiente: { nombre: 'Trabajo por mi cuenta', calcs: ['pr/cuenta-propia', 'pr/contribucion-opcional', 'pr/retencion-servicios', 'pr/contribucion-estimada', 'pr/tarifa-por-hora'] },
      negocio: { nombre: 'Tengo un negocio', calcs: ['pr/costo-empleado', 'pr/ivu-del-negocio', 'pr/patente-municipal', 'pr/corporacion', 'pr/precio-de-venta', 'pr/comision-ath-tarjetas'] },
      futuro: { nombre: 'Me quiero retirar', calcs: ['pr/seguro-social', 'pr/a-que-edad-retirarme', 'pr/cuando-me-retiro', 'pr/cuenta-ira', 'pr/ahorro-para-retiro'] },
      jubilado: { nombre: 'Soy retirado', calcs: ['pr/aumento-seguro-social', 'pr/trabajar-y-cobrar', 'pr/medicare-parte-b', 'pr/credito-65', 'pr/cuanto-dura-mi-ahorro'] },
      familia: { nombre: 'Tengo hijos', calcs: ['pr/credito-por-trabajo', 'pr/credito-por-hijos', 'pr/maternidad', 'pr/lactancia', 'pr/ahorro-para-estudios'] },
      casa: { nombre: 'Rento o quiero mi casa', calcs: ['pr/hipoteca', 'pr/hipoteca-fha', 'pr/cuanto-puedo-pagar', 'pr/gastos-de-cierre', 'pr/crim', 'pr/rentar-o-comprar'] },
      carro: { nombre: 'Tengo carro', calcs: ['pr/prestamo-de-auto', 'pr/llenar-el-tanque', 'pr/marbete', 'pr/peajes', 'pr/costo-del-carro', 'pr/multas'] }
    },
    /* Franja de la portada: novedades con fecha de salida, para que no queden viejas */
    avisos: hoy => [
      ['2027-03-31', 'La luz baja 2.8% de enero a marzo: calcula tu factura', 'pr/luz.html'],
      ['2027-03-31', 'Peajes nuevos desde el 1 de enero', 'pr/peajes.html'],
      ['2027-04-15', 'La planilla de 2026 se rinde hasta el 15 de abril', 'pr/planilla.html'],
      ['2027-04-22', 'Patente municipal: declara tu volumen de negocio en abril', 'pr/patente-municipal.html'],
      ['2027-12-31', `Seguro Social: aumento de ${n(D.cola)}% en 2027`, 'pr/aumento-seguro-social.html'],
      ['2027-12-31', 'Feriados de 2027: fechas y fines de semana largos', 'pr/feriados.html']
    ].filter(a => hoy <= parse(a[0])).map(([, texto, url]) => ({ texto, url })),
    vencimientos: [
      { perfiles: ['empleado', 'independiente', 'negocio', 'familia', 'jubilado'], titulo: 'Planilla de contribución sobre ingresos', detalle: 'Hasta el 15 de abril. Se puede pedir prórroga hasta octubre, pero lo que debes se paga en abril.', proxima: proxDia(15, [4]) },
      { perfiles: ['independiente'], titulo: 'Contribución estimada', detalle: 'Cuatro pagos: abril, junio, septiembre y enero.', proxima: proxDia(15, [1, 4, 6, 9]) },
      { perfiles: ['negocio'], titulo: 'Planilla mensual del IVU', detalle: 'Hasta el día 20 de cada mes.', proxima: proxDia(20) },
      { perfiles: ['empleado', 'negocio'], titulo: 'Bono de Navidad', detalle: 'Se paga entre el 15 de noviembre y el 15 de diciembre.', proxima: proxDia(15, [12]) },
      { perfiles: ['casa'], titulo: 'Pago del CRIM', detalle: 'Dos pagos al año: 1 de julio y 1 de enero.', proxima: proxDia(1, [1, 7]) }
    ],
    util: { $f, n, D, F, REVISADO, entero, pos, porTabla, contribucion, exencion, fica, cheque, brutoDe, cuentaPropia, creditoTrabajo, patronal, luz, kwhPrecio, agua, litro, MODOS, FRECUENCIAS, parse, mas, dias, fecha, antiguedad, pago, mensual, tasaDe, alAnio, feriados, error, salida, R, din, pct, dt, txt, num, op, siNo, COR, primero }
  });

  /* ---------- Textos de la interfaz ---------- */
  const ES = C.textos.es;
  C.textos.pr = Object.assign({}, ES, {
    locale: 'es-PR',
    bienvenida: `<h1>Calculadoras de sueldo, planilla, luz y finanzas en Puerto Rico</h1>
          <p class="lead">Cifras con fecha y fuente, el resultado explicado en palabras simples y escenarios para comparar antes de decidir.</p>`,
    cats: { jubilacion: 'Seguro Social y retiro', impuestos: 'Planilla, IVU y CRIM', hogar: 'Casa, carro y facturas', utiles: 'Trámites y fechas' },
    menu: z => [['pr/index.html#todas', 'Calculadoras'], ...(z ? [[z.url, z.nombre]] : []), ['pr/perfil.html', 'Mi perfil']],
    pieMenu: [['pr/index.html', 'Calculadoras de Puerto Rico'], ['pr/municipios.html', 'Mapa de municipios'], ['como-calculamos.html', 'Cómo calculamos'], ['acerca.html', 'Quiénes somos'], ['contacto.html', 'Contacto'], ['privacidad.html', 'Privacidad y cookies']],
    consejos: Object.assign({}, ES.consejos, {
      impuestos: 'para decisiones importantes consulta con un CPA o con Hacienda', trabajo: 'ante un despido o un reclamo consulta con el Departamento del Trabajo o un abogado laboral', jubilacion: 'antes de iniciar un trámite revisa tu historial en ssa.gov',
      finanzas: 'antes de invertir o endeudarte, revisa las condiciones finales con la institución', negocios: 'compara los números con los de tu negocio antes de decidir', hogar: 'confirma los valores finales antes de pagar', otro: 'confirma los datos en la institución antes de decidir'
    }),
    completar: 'Completa los datos para ver el resultado.', revisar: 'Revisa los datos.',
    armarPerfil: '<a href="perfil.html">Arma tu perfil</a> y te mostramos solo lo que te sirve, con tus próximos vencimientos.',
    preguntale: 'Pregúntale a la calculadora', sinResultados: 'No hay calculadoras con ese nombre. Prueba con otra palabra.', noEntendi: t => `No entendí bien. Prueba nombrando el tema: ${t}…`,
    perfil: Object.assign({}, ES.perfil, { bajada: 'Marca lo que eres y armamos tu tablero: las calculadoras que te sirven y tus próximos vencimientos. Se guarda solo en este navegador, no se envía a ningún lado.', nota: 'Fechas generales: confírmalas en el organismo oficial.', elegi: 'Elige al menos un perfil arriba.', vacio: 'Todavía no eliges un perfil.' }),
    buscar: (k, z) => `Buscar entre las ${k} calculadoras${z ? ` (y ${z})` : ''}`, buscarEj: 'Ej.: sueldo neto, planilla, CRIM, luz, bono de Navidad…',
    mostrando: () => 'Las de Puerto Rico usan reglas y cifras de la isla. Las de matemática, salud, conversiones y ahorro sirven en cualquier país.'
  });
})();
