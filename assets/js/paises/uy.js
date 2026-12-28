/* Uruguay: cifras oficiales, textos de la interfaz y cuentas que comparten sus calculadoras.
   Las calculadoras están en uy-trabajo.js, uy-bps.js, uy-impuestos.js, uy-negocios.js, uy-finanzas.js y uy-casa.js;
   lo que cambia por departamento, en uy-departamentos.js.
   Al actualizar una cifra, cambiar también REVISADO. ENERO: BPC (mueve IRPF, IASS y topes), cuotas de monotributo y literal E,
   fictos del BPS, UTE, OSE, topes de subsidios y mínimos de pasividades. */
(function () {
  'use strict';
  const C = window.Calc;
  const $f = (x, f) => C.fmt(x, f || 'dinero', 'uy');
  const n = (x, d = 2) => x.toLocaleString('es-UY', { maximumFractionDigits: d });
  const REVISADO = '2026-12-28';

  /* ---------- Cifras vigentes ---------- */
  const D = {
    sm: 26300, smJulio: 27150, smViejo: 25383, // desde el 1/1/2027 y el 1/7/2027; hasta el 31/12/2026
    bpc: 6864, bfc: 1847.96, ui: 6.7441, ur: 1951.01, // BPC 2026: la de 2027 sale por decreto en enero. UI del 28/12/2026. UR de diciembre
    cpe: 6858, cuotaMutual: 1880, topeAporte: 288836, // BPS, diciembre de 2026
    /* Escalas mensuales en BPC [desde, %] */
    irpf: [[0, 0], [7, 10], [10, 15], [15, 24], [30, 25], [50, 27], [75, 31], [115, 36]],
    iass: [[0, 0], [9, 6], [15, 24], [50, 30]],
    fonasa: { bajo: [3, 5], alto: { nn: 4.5, nh: 6, cn: 6.5, ch: 8 }, corte: 2.5 },
    paro: [[66, 93155], [57, 80445], [50, 67754], [45, 59287], [42, 55044], [40, 50802]], // % y tope por mes, 2026
    topeEnfermedad: 67754,
    pasividad: { minima: 20935, minimaConAumento: 21354, vejez: 18575, primaEdad: 4433, topeMixto: 79430, topeTransicion: 117460 },
    /* Monotributo 2026 sin empleados: [sin salud, con salud sin hijos, con salud y con hijos] según antigüedad */
    mono: { a1: [1071, 4761, 5430], a2: [1594, 5284, 5953], a3: [2637, 6327, 6996] },
    literalE: 5910,
    /* Unipersonal sin empleados: categoría, BFC. El total sale de los aportes (22,6 % del ficto) más salud */
    categorias: [11, 15, 20, 25, 30, 36, 42, 48, 54, 60],
    primaria: [[282612, 494568, 0.15], [494568, 2119563, 0.20], [2119563, 4945638, 0.25], [4945638, Infinity, 0.30]], // 2026
    patrimonio: 6653000, // mínimo no imponible del ejercicio 2025, último publicado
    patenteMinima: 8770.10,
    nafta: 87.01, gasoil: 62.79, supergas: 93.56, // diciembre de 2026
    peaje: { tele: 181, basica: 212.84, sucive: 232 },
    /* UTE, decreto 339/025, sin IVA */
    ute: { simple: [[100, 6.744], [600, 8.452], [Infinity, 10.539]], fijo: 324.9, potencia: 83.2, fijoHorario: 488, punta: 12.034, fuera: 4.771, llano: 5.172, valle: 2.443 },
    /* OSE, decreto 340/025: fijo, 0 a 5 m³, 5 a 10 m³, y precio por m³ de los tramos siguientes */
    ose: {
      pais: { fijo: 327.50, b1: 184.43, b2: 368.91, m: [[15, 36.91], [20, 105.17], [25, 139.63], [30, 164.85], [50, 186.53], [Infinity, 207.48]] },
      maldonado: { fijo: 636.68, b1: 236.79, b2: 473.71, m: [[15, 47.41], [20, 142.14], [25, 181.47], [30, 211.64], [50, 238.63], [Infinity, 267.17]] },
      saneamiento: 137.05
    },
    /* Tasas máximas del BCU para personas, pesos, desde el 1/11/2026: [tope, tope en mora] */
    usura: { chicoCorto: [142.74, 165.76], chicoLargo: [135.47, 157.32], grandeCorto: [55.13, 64.03], grandeLargo: [80.20, 93.13], descChicoCorto: [31.47, 36.54], descChicoLargo: [37.62, 43.69] },
    letras: { 30: 6.10, 90: 6.20, 180: 6.40, 360: 6.80 }, // licitaciones del 18 al 23/12/2026
    inflacion: 5.04, reajuste: 5.04, // IPC a 12 meses de noviembre de 2026
    domestico: { general: [32051, 169], cocina: [33796, 178], cuidados: [34885, 184], suba: 3.5 }, // julio de 2026; +3,5 % el 1/1/2027
    dolar: 42.65
  };

  const F = {
    sm: { t: 'Presidencia: salario mínimo nacional 2027', url: 'https://www.gub.uy/presidencia/comunicacion/noticias/gobierno-definio-aumento-7-para-salario-minimo-nacional-2027' },
    irpf: { t: 'BPS: escalas del IRPF 2026', url: 'https://www.bps.gub.uy/23860/2026---comunicado-r-5---valores-escalas-irpf-2026.html' },
    irpfAnual: { t: 'BPS: ajuste anual del IRPF 2026', url: 'https://www.bps.gub.uy/bps/file/24904/1/2026---comunicado-21---ajuste-anual-irpf-2026-trabajadores-dependientes.pdf' },
    valores: { t: 'BPS: valores vigentes (BPC, BFC, UR, topes)', url: 'https://www.bps.gub.uy/bps/valores.jsp;65;0;2;9;5;1;0' },
    fonasa: { t: 'BPS: tasas del FONASA', url: 'https://www.bps.gub.uy/10314/tasas-fonasa.html' },
    aportes: { t: 'BPS: aportes a la seguridad social', url: 'https://www.bps.gub.uy/6575/calculo-de-aportes-de-trabajo-domestico.html' },
    licencia: { t: 'MTSS: régimen de licencia', url: 'https://www.gub.uy/ministerio-trabajo-seguridad-social/politicas-y-gestion/derecho-reglamentacion-laboral/derecho-laboral-uruguayo/regimen-licencia' },
    despido: { t: 'MTSS: despido, método de cálculo', url: 'https://www.gub.uy/ministerio-trabajo-seguridad-social/politicas-y-gestion/derecho-reglamentacion-laboral/derecho-laboral-uruguayo/despido-regimen-comun/metodo-calculo' },
    extras: { t: 'MTSS: horas extras', url: 'https://www.gub.uy/ministerio-trabajo-seguridad-social/institucional/derecho-laboral-uruguayo/horas-extras' },
    materno: { t: 'MTSS: maternidad y paternidad', url: 'https://www.gub.uy/ministerio-trabajo-seguridad-social/institucional/derecho-laboral-uruguayo/maternidad-paternidad' },
    pasividades: { t: 'BPS: montos de pasividades', url: 'https://www.bps.gub.uy/6182/topes-y-aumentos-de-pasividades.html' },
    ute: { t: 'Decreto 339/025: tarifas de UTE', url: 'https://www.impo.com.uy/bases/decretos/339-2025' },
    ose: { t: 'Decreto 340/025: tarifas de OSE', url: 'https://www.impo.com.uy/bases/decretos-originales/340-2025' },
    combustible: { t: 'MIEM: precios de combustibles, diciembre de 2026', url: 'https://www.gub.uy/ministerio-industria-energia-mineria/comunicacion/noticias/baja-38-precio-nafta-gasoil-se-mantiene-sin-cambios-diciembre' },
    peajes: { t: 'Tarifas de peajes desde diciembre de 2026', url: 'https://www.montevideo.com.uy/Noticias/Nuevas-tarifas-de-peajes-en-Uruguay-desde-diciembre-2026-a-cuanto-subio-cada-categoria-uc984562' },
    ui: { t: 'INE: Unidad Indexada', url: 'https://www5.ine.gub.uy/documents/Estad%C3%ADsticasecon%C3%B3micas/PDF/UI/2026/UI_Diciembre2026.pdf' },
    itp: { t: 'DGI: Impuesto a las Trasmisiones Patrimoniales', url: 'https://www.gub.uy/direccion-general-impositiva/comunicacion/publicaciones/impuesto-transmisiones-patrimoniales-0' },
    capital: { t: 'DGI: IRPF de rendimientos de capital', url: 'https://www.gub.uy/direccion-general-impositiva/comunicacion/publicaciones/irpf-rendimientos-capital-mobiliario' }
  };

  /* ---------- Cuentas compartidas ---------- */
  const entero = x => Math.max(0, Math.floor(x || 0)), pos = x => Math.max(0, x || 0);
  /* Impuesto por franjas; la escala está en BPC por mes. meses: 1 para el mes, 12 para el año */
  const franjas = (base, escala, meses = 1) => escala.reduce((s, [d, t], i) => { const a = d * D.bpc * meses, b = i + 1 < escala.length ? escala[i + 1][0] * D.bpc * meses : Infinity; return s + Math.max(0, Math.min(base, b) - a) * t / 100; }, 0);
  const tasaTope = (base, escala, meses = 1) => escala.reduce((t, [d, x]) => base > d * D.bpc * meses ? x : t, 0);
  /* fam: n (nadie), h (hijos), c (cónyuge a cargo), ch (los dos) */
  const FAM = [['n', 'Nadie'], ['h', 'Hijos'], ['c', 'Cónyuge'], ['ch', 'Cónyuge e hijos']];
  const tasaFonasa = (sueldo, fam) => { const c = fam === 'c' || fam === 'ch', h = fam === 'h' || fam === 'ch'; return sueldo <= D.fonasa.corte * D.bpc ? D.fonasa.bajo[c ? 1 : 0] : D.fonasa.alto[(c ? 'c' : 'n') + (h ? 'h' : 'n')]; };
  function aportes(sueldo, fam, base = sueldo) {
    const tf = tasaFonasa(sueldo, fam), r = { jub: Math.min(base, D.topeAporte) * 0.15, fonasa: base * tf / 100, frl: base * 0.001, tasaFonasa: tf };
    r.total = r.jub + r.fonasa + r.frl; return r;
  }
  /* IRPF del mes. Si se superan 10 BPC, la base sube 6 % por aguinaldo y salario vacacional */
  function irpfMes(sueldo, ap, hijos = 0, mitad = false) {
    const base = sueldo > 10 * D.bpc ? sueldo * 1.06 : sueldo, bruto = franjas(base, D.irpf);
    const deduc = ap + hijos * 20 * D.bpc / 12 * (mitad ? 0.5 : 1), tasa = sueldo <= 15 * D.bpc ? 14 : 8;
    return { base, bruto, deduc, tasa, credito: deduc * tasa / 100, imp: Math.max(0, bruto - deduc * tasa / 100), tope: tasaTope(base, D.irpf) };
  }
  function liquido(sueldo, fam = 'n', hijos = 0, mitad = false) {
    const ap = aportes(sueldo, fam), i = irpfMes(sueldo, ap.total, hijos, mitad);
    return { ap, irpf: i, liquido: sueldo - ap.total - i.imp };
  }
  const nominalDe = (liq, fam, hijos) => { let a = liq, b = liq * 2.5 + 1000; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (liquido(m, fam, hijos).liquido < liq) a = m; else b = m; } return b; };
  /* 20 días y, desde los 5 años, uno más cada 4 años de antigüedad */
  const diasLicencia = a => 20 + (a >= 5 ? Math.floor(a / 4) : 0);
  /* Salario vacacional: 100 % del jornal líquido de aportes, sin restar IRPF */
  const vacacional = (sueldo, fam, dias) => sueldo / 30 * dias * (1 - aportes(sueldo, fam).total / sueldo);
  /* Aporte de una unipersonal sin empleados: 22,6 % del ficto más la salud, que se calcula sobre 6,5 BPC.
     otro: ya tiene FONASA por otro trabajo (paga 8 % de una BPC) */
  const SALUD = { n: 9.5, h: 11, c: 11.5, ch: 13 }; // da los totales publicados por el BPS
  function unipersonal(cat, fam, otro) { const f = D.categorias[cat - 1] * D.bfc, ap = f * 0.226, sal = otro ? D.bpc * 0.08 : 6.5 * D.bpc * SALUD[fam] / 100; return { ficto: f, aporte: ap, salud: sal, total: ap + sal }; }

  const parse = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const mas = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
  const dias = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const fecha = d => d.toLocaleDateString('es-UY', { day: 'numeric', month: 'long', year: 'numeric' });
  const pago = (pv, i, k) => i ? pv * i / (1 - Math.pow(1 + i, -k)) : pv / k;
  const mensual = tea => Math.pow(1 + tea / 100, 1 / 12) - 1;
  function tasaDe(pv, pmt, k) { let a = 0, b = 2; for (let j = 0; j < 80; j++) { const m = (a + b) / 2; if (pago(pv, m, k) > pmt) b = m; else a = m; } return a; }
  const alAnio = i => (Math.pow(1 + i, 12) - 1) * 100;
  const pascua = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, j = c >> 2, k = c % 4, m = Math.floor((a + 11 * h) / 319), r = (2 * e + 2 * j - k - h + m + 32) % 7, mes = Math.floor((h - m + r + 90) / 25), dia = (h - m + r + mes + 19) % 32; return new Date(y, mes - 1, dia); };
  /* Ley 16.805: martes y miércoles pasan al lunes anterior; jueves y viernes, al siguiente */
  const corrido = d => { const s = d.getDay(); return s === 2 ? mas(d, -1) : s === 3 ? mas(d, -2) : s === 4 ? mas(d, 4) : s === 5 ? mas(d, 3) : d; };
  /* [fecha, nombre, pago]. Pago: no laborable y remunerado para todos */
  const feriados = y => { const p = pascua(y); return [[new Date(y, 0, 1), 'Año Nuevo', 1], [new Date(y, 0, 6), 'Reyes'], [mas(p, -48), 'Carnaval (lunes)'], [mas(p, -47), 'Carnaval (martes)'], [mas(p, -6), 'Semana de Turismo (lunes)'], [mas(p, -5), 'Semana de Turismo (martes)'], [mas(p, -4), 'Semana de Turismo (miércoles)'], [mas(p, -3), 'Semana de Turismo (jueves)'], [mas(p, -2), 'Semana de Turismo (viernes)'], [corrido(new Date(y, 3, 19)), 'Desembarco de los 33 Orientales'], [new Date(y, 4, 1), 'Día de los Trabajadores', 1], [corrido(new Date(y, 4, 18)), 'Batalla de Las Piedras'], [new Date(y, 5, 19), 'Natalicio de Artigas'], [new Date(y, 6, 18), 'Jura de la Constitución', 1], [new Date(y, 7, 25), 'Declaratoria de la Independencia', 1], [corrido(new Date(y, 9, 12)), 'Día de la Raza'], [new Date(y, 10, 2), 'Día de los Difuntos'], [new Date(y, 11, 25), 'Navidad', 1]].sort((a, b) => a[0] - b[0]); };

  /* ---------- Armado de las calculadoras ---------- */
  const error = t => ({ error: t });
  /* salida(rótulo, valor, filas, explicación, { f, u, barra, ranking, html }) */
  const salida = (l, v, filas, explicacion, o = {}) => {
    const fs = (filas || []).filter(Boolean).map(f => ({ l: f[0], v: f[1], f: f[2], u: f[3] }));
    if ([v, ...fs.map(f => f.v)].some(x => typeof x === 'number' && !isFinite(x))) return error('Revisá los datos: falta completar algún campo.');
    return { principal: { l, v, f: o.f, u: o.u }, filas: fs, explicacion: [].concat(explicacion).filter(Boolean), barra: o.barra && o.barra.map(([l, v, c]) => ({ l, v, c })), ranking: o.ranking, html: o.html };
  };
  const R = d => C.registrar(Object.assign({ pais: 'uy', actualizado: REVISADO, fuentesTitulo: 'Fuentes' }, d));
  const campo = tipo => (id, label, valor, nota) => ({ id, label, tipo, valor, nota });
  const din = campo('dinero'), pct = campo('pct'), dt = campo('fecha'), txt = campo('texto');
  const num = (id, label, valor, u, nota) => ({ id, label, tipo: 'num', valor, u, nota });
  const op = (id, label, valor, opciones, nota) => ({ id, label, tipo: 'opciones', valor, opciones, nota });
  const siNo = (id, label, valor, nota) => op(id, label, valor || 'no', [['no', 'No'], ['si', 'Sí']], nota);
  const famCampo = nota => op('fam', '¿A quién le das cobertura del FONASA?', 'n', FAM, nota || 'Cónyuge o concubino solo si no tiene cobertura propia.');
  const COR = { a: '#4fc1c6', b: '#e8452c', c: '#f7e463', d: '#8c9bff', e: '#ff9f6b' };
  const primero = h => h.montos[0];
  const notaBPC = `Usa la BPC de 2026 (${$f(D.bpc)}). La de 2027 se fija por decreto en enero y la actualizamos cuando salga.`;

  const proxDia = (dia, meses) => hoy => { for (let k = 0; k < 24; k++) { const d = new Date(hoy.getFullYear(), hoy.getMonth() + k, dia); if (meses && !meses.includes(d.getMonth() + 1)) continue; if (d >= hoy) return d; } return null; };

  C.datosPais('uy', {
    datos: D,
    dolar: { url: 'https://uy.dolarapi.com/v1/cotizaciones', local: 'Pesos', tipos: [['USD', 'Dólar'], ['USD-EBROU', 'Dólar eBROU']], ejemplo: '42' },
    temas: 'sueldo líquido, aguinaldo, despido, IRPF, IVA, monotributo, jubilación, alquiler, UTE',
    /* Las generales traen montos en pesos argentinos: 1.000.000 pasa a 30.000 pesos uruguayos */
    escalaMontos: 0.03,
    valoresGenerales: {
      'general/interes-compuesto': { tasa: 6 }, 'general/interes-simple': { tasa: 6 }, 'general/prestamo': { tna: 35 }, 'general/plazo-fijo': { tna: 5 },
      'general/conversor-tasas': { tna: 35 }, 'general/inflacion-acumulada': { mensual: 0.4 }, 'general/poder-adquisitivo': { inf: 5 },
      'general/cuotas-o-contado': { inf: 0.4 }, 'general/ahorro-objetivo': { tasa: 5 }, 'general/sistema-aleman': { tna: 10 },
      'general/tarjeta-pago-minimo': { tna: 60, iva: 22 }, 'general/recargo-tarjeta': { com: 4, iva: 22 }, 'general/crecimiento-ventas': { inf: 5 }, 'general/ganancia-por-venta': { imp: 22 },
      'general/costo-viaje': { precio: D.nafta }, 'general/rendimiento-auto': { precio: D.nafta }, 'general/consumo-electrico': { precio: 10.31 }
    },
    ejemplos: ['cuánto me queda si gano 60000 nominales', 'aguinaldo con un sueldo de 45000', 'me despidieron y ganaba 50000', 'IVA de 2500', 'reajuste de un alquiler de 22000', 'factura de UTE de 250 kWh'],
    perfiles: {
      empleado: { nombre: 'Trabajo en relación de dependencia', calcs: ['uy/sueldo-liquido', 'uy/aguinaldo', 'uy/salario-vacacional', 'uy/licencia', 'uy/horas-extra', 'uy/despido', 'uy/seguro-de-paro', 'uy/irpf-anual'] },
      independiente: { nombre: 'Facturo por mi cuenta', calcs: ['uy/irpf-independiente', 'uy/aportes-unipersonal', 'uy/que-regimen-conviene', 'uy/tarifa-freelance', 'uy/iva-bimestral'] },
      monotributo: { nombre: 'Tengo monotributo o soy literal E', calcs: ['uy/monotributo', 'uy/literal-e', 'uy/que-regimen-conviene', 'uy/precio-de-venta', 'uy/comision-tarjetas'] },
      negocio: { nombre: 'Tengo un negocio con empleados', calcs: ['uy/costo-empleado', 'uy/iva', 'uy/irae-ficto', 'uy/recargos-bps', 'uy/precio-de-venta'] },
      jubilado: { nombre: 'Soy jubilado o pensionista', calcs: ['uy/iass', 'uy/devolucion-fonasa', 'uy/pension-vejez'] },
      futuro: { nombre: 'Me quiero jubilar', calcs: ['uy/edad-jubilacion', 'uy/jubilacion-bps', 'uy/jubilacion-edad-avanzada', 'uy/ahorro-retiro'] },
      casa: { nombre: 'Alquilo o quiero comprar casa', calcs: ['uy/reajuste-alquiler', 'uy/entrada-alquiler', 'uy/credito-hipotecario', 'uy/cuanto-me-prestan', 'uy/gastos-compra-casa', 'uy/alquilar-o-comprar'] }
    },
    /* Franja de la portada: novedades con fecha de salida, para que no queden viejas */
    avisos: hoy => [
      ['2027-02-15', `Salario mínimo: ${$f(D.sm)} desde el 1 de enero`, 'uy/salario-minimo.html'],
      ['2027-02-28', 'Asignación Única para la infancia: empieza en enero', 'uy/asignacion-unica.html'],
      ['2027-01-20', 'Patente 2027: 20 % menos si pagás el año junto', 'uy/patente.html'],
      ['2027-01-31', 'La BPC nueva sale en enero: mueve IRPF e IASS', 'uy/conversor-ui-ur-bpc.html'],
      ['2027-05-31', 'Los peajes subieron en diciembre', 'uy/costo-viaje.html']
    ].filter(a => hoy <= parse(a[0])).map(([, texto, url]) => ({ texto, url })),
    vencimientos: [
      { perfiles: ['empleado'], titulo: 'Aguinaldo, primera mitad', detalle: 'Se paga en junio, por lo ganado de diciembre a mayo.', proxima: proxDia(30, [6]) },
      { perfiles: ['empleado'], titulo: 'Aguinaldo, segunda mitad', detalle: 'Se paga hasta el 20 de diciembre, por lo ganado de junio a noviembre.', proxima: proxDia(20, [12]) },
      { perfiles: ['empleado', 'independiente', 'negocio', 'casa'], titulo: 'Cuota de la patente', detalle: 'Se paga alrededor del 20 de los meses impares. El año junto, con la primera cuota, tiene 20 % de descuento.', proxima: proxDia(20, [1, 3, 5, 7, 9, 11]) }
    ],
    util: { $f, n, D, F, REVISADO, entero, pos, franjas, tasaTope, FAM, tasaFonasa, aportes, irpfMes, liquido, nominalDe, diasLicencia, vacacional, unipersonal, parse, mas, dias, fecha, pago, mensual, tasaDe, alAnio, feriados, error, salida, R, din, pct, dt, txt, num, op, siNo, famCampo, COR, primero, notaBPC }
  });

  /* ---------- Textos de la interfaz ---------- */
  const ES = C.textos.es;
  C.textos.uy = Object.assign({}, ES, {
    locale: 'es-UY',
    bienvenida: `<h1>Calculadoras de sueldo, BPS, impuestos y finanzas en Uruguay</h1>
          <p class="lead">Cifras con fecha y fuente, el resultado explicado en palabras simples y escenarios para comparar antes de decidir.</p>`,
    cats: { jubilacion: 'BPS y jubilación', impuestos: 'Impuestos y DGI', hogar: 'Casa, auto y tarifas', utiles: 'Trámites y fechas' },
    menu: z => [['uy/index.html#todas', 'Calculadoras'], ...(z ? [[z.url, z.nombre]] : []), ['uy/perfil.html', 'Mi perfil']],
    pieMenu: [['uy/index.html', 'Calculadoras de Uruguay'], ['uy/departamentos.html', 'Mapa de departamentos'], ['como-calculamos.html', 'Cómo calculamos'], ['acerca.html', 'Quiénes somos'], ['contacto.html', 'Contacto'], ['privacidad.html', 'Privacidad y cookies']],
    consejos: Object.assign({}, ES.consejos, {
      impuestos: 'para decisiones importantes consultá con un contador o con la DGI', trabajo: 'ante un despido o un reclamo consultá con el MTSS, tu sindicato o un abogado laboralista', jubilacion: 'antes de iniciar un trámite confirmá tus años de aporte y tus datos con el BPS',
      finanzas: 'antes de invertir o endeudarte, revisá las condiciones finales con la institución', dolar: 'los precios cambian durante el día, así que confirmalos en tu banco o casa de cambio', mercadopago: 'confirmá las comisiones en la aplicación'
    }),
    buscar: (k, z) => `Buscar entre las ${k} calculadoras${z ? ` (y ${z})` : ''}`, buscarEj: 'Ej.: despido, IRPF, patente, alquiler, cédula…',
    mostrando: () => 'Las de Uruguay usan reglas y cifras uruguayas. Las de matemática, salud, conversiones y ahorro sirven en cualquier país.'
  });
})();
