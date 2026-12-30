/* Venezuela: cifras oficiales, textos de la interfaz y cuentas que comparten sus calculadoras.
   Las calculadoras están en ve-trabajo.js, ve-ivss.js, ve-impuestos.js, ve-negocios.js, ve-finanzas.js y ve-vida.js; los estados, en ve-estados.js.
   Los textos van de "tú" y el porcentaje, pegado al número. Al actualizar una cifra, cambiar también REVISADO.
   CADA MES: inpc y cierre (también los usa ve/inflacion.html), tasas del BCV, canasta, bonos y pasaje. MARZO: unidad tributaria. ENERO: feriados bancarios.
   bcv y paralelo son solo el valor de arranque: los campos con `vivo` toman el precio del día de ve.dolarapi.com. */
(function () {
  'use strict';
  const C = window.Calc;
  const $f = (x, f) => C.fmt(x, f || 'dinero', 've'), us = x => C.fmt(x, 'usd', 've');
  const n = (x, d = 2) => x.toLocaleString('es-VE', { maximumFractionDigits: d });
  const REVISADO = '2026-12-30';

  /* ---------- Cifras vigentes ---------- */
  const D = {
    bcv: 950.65, paralelo: 1101.06, euro: 1014.43, // 30/12/2026
    minimo: 130, cestaticket: 40, bonoGuerra: 200, integral: 240, // bolívares, y tres montos en US$ (30/4/2026)
    pension: 130, bonoPension: 70,
    ut: 43, // SNAT/2025/000048
    /* ISLR: [hasta UT, %, sustraendo en UT] */
    islr: [[1000, 6, 0], [1500, 9, 30], [2000, 12, 75], [2500, 16, 155], [3000, 20, 255], [4000, 24, 375], [6000, 29, 575], [Infinity, 34, 875]],
    islrEmpresa: [[2000, 15, 0], [3000, 22, 140], [Infinity, 34, 500]],
    desgravamen: 774, rebaja: 10,
    iva: 16, ivaReducido: 8, igtf: 3,
    /* Tasas del BCV, octubre de 2026 (prestaciones: promedio; mora: activa) */
    tasaPromedio: 52.39, tasaActiva: 58.78,
    tarjetaMax: 60, moraTarjeta: 3, ahorroMin: 47, plazoMin: 51, uvcComercial: 16, uvcConsumo: 13,
    canasta: 766.80, gasolina: { sub: 0.02, inter: 0.5, super: 1 }, cupoCarro: 120, cupoMoto: 60,
    pasaje: 260, peaje: 400, peajeBus: 450,
    pasaporte: { adulto: [216, 350], menor: [162, 310], bebe: [108, 290] },
    /* Índice de precios del BCV desde enero de 2021 (base diciembre de 2007 = 100, en billones). Agosto a diciembre de 2024, marzo y abril de 2026, y desde septiembre de 2026:
       calculados con la variación mensual publicada */
    inpc: [0.48055, 0.64301, 0.74678, 0.93031, 1.19558, 1.38304, 1.61338, 1.93217, 2.06903, 2.21043, 2.39626, 2.57751, 2.75097, 2.83210, 2.87070, 2.99796, 3.19406, 3.55776, 3.82516, 4.13743, 5.32637, 5.65421, 6.36445, 8.61090, 12.23928, 14.60136, 15.49051, 16.07934, 16.90329, 17.94410, 19.05653, 20.47035, 22.24463, 23.54707, 24.36162, 24.95290, 25.37962, 25.68498, 25.98642, 26.51683, 26.90397, 27.16254, 27.36606, 27.749, 27.971, 29.090, 33.512, 36.930, 40.52184, 44.94859, 48.69594, 56.68637, 68.69130, 75.78039, 86.57852, 100.50399, 122.16962, 153.84979, 187.02183, 212.39327, 281.56511, 322.70371, 364.977, 403.665, 428.96719, 488.12205, 585.23912, 637.40977, 690.952, 733.791, 760.941],
    /* Dólar oficial al cierre de cada mes, desde octubre de 2021 (cuando empezó el bolívar actual) */
    cierre: [4.39, 4.61, 4.59, 4.55, 4.38, 4.38, 4.49, 5.07, 5.53, 5.78, 7.86, 8.18, 8.53, 10.95, 17.28, 21.95, 24.36, 24.50, 24.73, 26.16, 27.85, 29.51, 32.51, 34.30, 35.13, 35.49, 35.93, 36.20, 36.13, 36.33, 36.43, 36.54, 36.41, 36.61, 36.63, 36.91, 42.56, 47.31, 51.93, 57.97, 64.25, 69.57, 86.85, 96.86, 107.62, 124.51, 147.08, 177.61, 223.65, 245.67, 298.14, 367.31, 417.36, 473.87, 487.12, 549.37, 623.02, 746.63, 794.99, 859.06, 889.26, 928.55, 950.65]
  };
  const mesN = (a, m, k) => { const t = a * 12 + m - 1 + k; return `${Math.floor(t / 12)}-${String(t % 12 + 1).padStart(2, '0')}`; };
  D.indice = Object.fromEntries(D.inpc.map((v, i) => [mesN(2021, 1, i), v]));
  D.dolarMes = Object.fromEntries(D.cierre.map((v, i) => [mesN(2021, 10, i), v]));
  const ult = mesN(2021, 1, D.inpc.length - 1);
  D.ultimoIndice = ult; D.inflacionAnual = (D.indice[ult] / D.inpc[D.inpc.length - 13] - 1) * 100; D.inflacionMes = (D.indice[ult] / D.inpc[D.inpc.length - 2] - 1) * 100;

  const F = {
    bcv: { t: 'Banco Central de Venezuela', url: 'https://www.bcv.org.ve/' },
    dolar: { t: 'DolarApi Venezuela (https://dolarapi.com)', url: 'https://dolarapi.com/docs/venezuela/' },
    lottt: { t: 'Ley Orgánica del Trabajo (LOTTT)', url: 'https://www.ilo.org/dyn/natlex/docs/ELECTRONIC/90040/104050/F1306820439/LOTT_mayo_2012%20-%20VENEZUELA.pdf' },
    minimo: { t: 'Trabajo Express: salario mínimo e ingreso integral', url: 'https://trabajoexpress.com/consejos/venezuela/salario-minimo' },
    nomina: { t: 'Sistematemis: cotizaciones de nómina', url: 'https://sistematemis.com/' },
    pwc: { t: 'PwC: impuestos en Venezuela', url: 'https://taxsummaries.pwc.com/venezuela' },
    deloitte: { t: 'Deloitte: impuestos en Venezuela, 2026', url: 'https://www.deloitte.com/content/dam/assets-shared/docs/services/tax/2026/dttl-tax-venezuelahighlights-2026.pdf' },
    islr: { t: 'El Diario: declaración de ISLR', url: 'https://eldiario.com/2026/11/13/impuesto-sobre-la-renta-venezuela/' },
    seniat: { t: 'SENIAT', url: 'http://www.seniat.gob.ve/' },
    inpc: { t: 'Finanzas Digital: inflación de noviembre de 2026 (BCV)', url: 'https://finanzasdigital.com/inflacion-venezuela-noviembre-2026/' },
    sucesion: { t: 'Abogados en Venezuela: declaración sucesoral', url: 'https://abogadosenvenezuela.com/guia-declaracion-sucesoral.html' },
    prestaciones: { t: 'Prestaciones Venezuela', url: 'https://prestacionesvenezuela.com/' },
    pagoMovil: { t: 'El Diario: comisión del pago móvil', url: 'https://eldiario.com/calculadora-comision-pago-movil/' },
    comisiones: { t: 'BCV: límites de comisiones y tarifas', url: 'https://www.bcv.org.ve/system/files/documentos/105.pdf' },
    alquiler: { t: 'Acceso a la Justicia: nueva ley de arrendamiento', url: 'https://accesoalajusticia.org/ley-del-regimen-especial-de-arrendamiento/' },
    pasaje: { t: 'NTN24: pasaje urbano de Bs. 260', url: 'https://www.ntn24.com/noticias-actualidad/ministerio-de-transporte-del-regimen-venezolano-anuncia-que-la-tarifa-del-pasaje-urbano-sera-de-260-bolivares-674480' },
    tasas: { t: 'Finanzas Digital: tasas del BCV desde noviembre de 2026', url: 'https://finanzasdigital.com/bcv-fija-piso-ahorro-creditos-uvc-resolucion-26-10-01/' },
    feriados: { t: 'SUDEBAN: calendario bancario 2027', url: 'https://finanzasdigital.com/sudeban-fija-calendario-bancario-2027-21-dias-feriados/' },
    canasta: { t: 'Finanzas Digital: canasta alimentaria del Cendas-FVM, noviembre de 2026', url: 'https://finanzasdigital.com/canasta-alimentaria-familiar-de-noviembre-se-ubica-en-766-dolares-segun-el-cendas/' },
    gasolina: { t: 'El Diario: precio de la gasolina', url: 'https://eldiario.com/2026/02/19/gasolina-super-premium-venezuela-en-que-se-diferencia-otros-octanajes/' },
    peajes: { t: 'El Diario: tarifas de peaje, noviembre de 2026', url: 'https://eldiario.com/2026/11/02/tarifas-peaje-tazon-noviembre/' },
    pasaporte: { t: 'El Diario: precios del pasaporte', url: 'https://eldiario.com/2026/04/18/precios-pasaporte-saime/' }
  };

  /* ---------- Cuentas compartidas ---------- */
  const entero = x => Math.max(0, Math.floor(x || 0)), pos = x => Math.max(0, x || 0);
  const tarifa = (ut, E = D.islr) => { const e = E.find(x => ut <= x[0]); return { x: Math.max(0, ut * e[1] / 100 - e[2]), p: e[1] }; };
  /* Persona natural residente. bs: ingreso neto gravable del año, antes del desgravamen */
  function islr(bs, cargas = 0, otros = 0) {
    const ut = bs / D.ut, base = Math.max(0, ut - Math.max(D.desgravamen, otros / D.ut)), t = tarifa(base), reb = D.rebaja * (1 + cargas), imp = Math.max(0, t.x - reb);
    return { ut, base, bruto: t.x * D.ut, rebajas: Math.min(t.x, reb) * D.ut, imp: imp * D.ut, tope: base ? t.p : 0 };
  }
  /* Bono vacacional y vacaciones: 15 días y uno más por año, hasta 30 */
  const diasVac = a => Math.min(30, 15 + Math.max(0, a - 1));
  const integralDia = (sal, util = 30, bono = 15) => sal / 30 * (1 + util / 360 + bono / 360);
  /* Cotizaciones del trabajador en un mes. Los topes son 5 y 10 salarios mínimos */
  function cotiza(sal, lunes = 4, integral = sal) {
    const s = t => Math.min(sal, D.minimo * t) * 12 / 52 * lunes, sso = s(5) * 0.04, rpe = s(10) * 0.005, faov = integral * 0.01;
    return { sso, rpe, faov, total: sso + rpe + faov, patrono: { sso: s(5), rpe: s(10) * 0.02, faov: integral * 0.02, inces: sal * 0.02 } };
  }
  /* Art. 142: 15 días por trimestre iniciado más 2 por año desde el segundo; contra 30 días por año o fracción mayor de 6 meses */
  function prestaciones(meses, dia) {
    const a = Math.floor(meses / 12), r = meses - a * 12, anios = a + (r > 6 ? 1 : 0);
    if (meses < 3) return { garantia: Math.ceil(meses) * 5, retro: 0, anios: 0, dias: Math.ceil(meses) * 5, x: Math.ceil(meses) * 5 * dia };
    let extra = 0; for (let y = 2; y <= anios; y++) extra += Math.min(30, (y - 1) * 2);
    const garantia = Math.ceil(meses / 3) * 15 + extra, retro = anios * 30;
    return { garantia, retro, anios, extra, dias: Math.max(garantia, retro), x: Math.max(garantia, retro) * dia };
  }
  const parse = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const mas = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
  const masMeses = (d, k) => { const x = new Date(d.getFullYear(), d.getMonth() + k, 1), t = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate(); return new Date(x.getFullYear(), x.getMonth(), Math.min(d.getDate(), t)); };
  const dias = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const fecha = d => d.toLocaleDateString('es-VE', { day: 'numeric', month: 'long', year: 'numeric' });
  const mesesEntre = (a, b) => { let m = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth(); if (b.getDate() < a.getDate()) m--; const d = masMeses(a, m); return m + Math.max(0, dias(d, b)) / 30.4375; };
  const pago = (pv, i, k) => i ? pv * i / (1 - Math.pow(1 + i, -k)) : pv / k;
  const saldar = (m, i, c) => { let s = m, k = 0, int = 0; while (s > 0.005 && k < 1200) { const x = s * i; if (c <= x) return null; int += x; s = s + x - Math.min(c, s + x); k++; } return { k, int }; };
  const tasaDe = (m, c, k) => { let a = 0, b = 5; for (let j = 0; j < 90; j++) { const x = (a + b) / 2; if (pago(m, x, k) < c) a = x; else b = x; } return b; };
  const tiempo = k => { const y = Math.floor(k / 12), m = Math.round(k % 12); return [y && `${y} año${y > 1 ? 's' : ''}`, (m || !y) && `${m} mes${m === 1 ? '' : 'es'}`].filter(Boolean).join(' y '); };
  const pascua = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, j = c >> 2, k = c % 4, m = Math.floor((a + 11 * h) / 319), r = (2 * e + 2 * j - k - h + m + 32) % 7, mes = Math.floor((h - m + r + 90) / 25), dia = (h - m + r + mes + 19) % 32; return new Date(y, mes - 1, dia); };
  const feriados = y => { const p = pascua(y); return [[new Date(y, 0, 1), 'Año Nuevo'], [mas(p, -48), 'Lunes de Carnaval'], [mas(p, -47), 'Martes de Carnaval'], [mas(p, -3), 'Jueves Santo'], [mas(p, -2), 'Viernes Santo'], [new Date(y, 3, 19), 'Declaración de la Independencia'], [new Date(y, 4, 1), 'Día del Trabajador'], [new Date(y, 5, 24), 'Batalla de Carabobo'], [new Date(y, 6, 5), 'Día de la Independencia'], [new Date(y, 6, 24), 'Natalicio de Simón Bolívar'], [new Date(y, 9, 12), 'Día de la Resistencia Indígena'], [new Date(y, 11, 24), 'Víspera de Navidad'], [new Date(y, 11, 25), 'Navidad'], [new Date(y, 11, 31), 'Fin de Año']].sort((a, b) => a[0] - b[0]); };

  /* ---------- Armado de las calculadoras ---------- */
  const error = t => ({ error: t });
  /* salida(rótulo, valor, filas, explicación, { f, u, barra, ranking, html }) */
  const salida = (l, v, filas, explicacion, o = {}) => {
    const fs = (filas || []).filter(Boolean).map(f => ({ l: f[0], v: f[1], f: f[2], u: f[3] }));
    if ([v, ...fs.map(f => f.v)].some(x => typeof x === 'number' && !isFinite(x))) return error('Revisa los datos: falta completar algún campo.');
    return { principal: { l, v, f: o.f, u: o.u }, filas: fs, explicacion: [].concat(explicacion).filter(Boolean), barra: o.barra && o.barra.map(([l, v, c]) => ({ l, v, c })), ranking: o.ranking, html: o.html };
  };
  const R = d => C.registrar(Object.assign({ pais: 've', actualizado: REVISADO, fuentesTitulo: 'Fuentes' }, d));
  const campo = tipo => (id, label, valor, nota) => ({ id, label, tipo, valor, nota });
  const din = campo('dinero'), pct = campo('pct'), dt = campo('fecha'), txt = campo('texto');
  const num = (id, label, valor, u, nota) => ({ id, label, tipo: 'num', valor, u, nota });
  const op = (id, label, valor, opciones, nota) => ({ id, label, tipo: 'opciones', valor, opciones, nota });
  const siNo = (id, label, valor, nota) => op(id, label, valor || 'no', [['no', 'No'], ['si', 'Sí']], nota);
  const dol = (id, label, valor, nota) => num(id, label, valor, 'US$', nota);
  const sal = (v = 285000, nota = 'Lo que dice tu recibo como salario, sin bonos ni cestaticket.') => din('sal', 'Salario por mes', v, nota);
  /* `vivo`: el valor inicial se cambia por el precio del día cuando llega la cotización */
  const tasa = (nota = 'Se actualiza sola con la del día.') => Object.assign(num('b', 'Tasa BCV', D.bcv, 'Bs por dólar', nota), { vivo: 'oficial' });
  const para = (nota = 'Es una referencia: escribe la que te ofrecen.') => Object.assign(num('p', 'Dólar paralelo', D.paralelo, 'Bs por dólar', nota), { vivo: 'paralelo' });
  const COR = { a: '#4fc1c6', b: '#e8452c', c: '#f7e463', d: '#8c9bff', e: '#ff9f6b' };
  const primero = h => h.montos[0];
  const proxDia = (dia, meses) => hoy => { for (let k = 0; k < 24; k++) { const d = new Date(hoy.getFullYear(), hoy.getMonth() + k, dia); if (meses && !meses.includes(d.getMonth() + 1)) continue; if (d >= hoy) return d; } return null; };

  C.datosPais('ve', {
    datos: D,
    /* La fuente pide no repetir la consulta: `horas` es lo que dura la copia guardada en el navegador */
    dolar: { url: 'https://ve.dolarapi.com/v1/dolares', local: 'Bolívares', tipos: [['oficial', 'Dólar BCV'], ['paralelo', 'Dólar paralelo']], ejemplo: '950', horas: 3 },
    temas: 'dólar BCV, salario, prestaciones, utilidades, vacaciones, ISLR, IVA, gasolina, alquiler',
    escalaMontos: 0.6,
    valoresGenerales: {
      'general/interes-compuesto': { tasa: 47 }, 'general/interes-simple': { tasa: 47 }, 'general/prestamo': { tna: 60 }, 'general/plazo-fijo': { tna: 51 },
      'general/conversor-tasas': { tna: 60 }, 'general/inflacion-acumulada': { mensual: 6 }, 'general/poder-adquisitivo': { inf: 300 },
      'general/cuotas-o-contado': { inf: 6 }, 'general/ahorro-objetivo': { tasa: 47 }, 'general/sistema-aleman': { tna: 60 },
      'general/tarjeta-pago-minimo': { tna: 60, iva: 0 }, 'general/recargo-tarjeta': { com: 2, iva: 16 }, 'general/crecimiento-ventas': { inf: 300 }, 'general/ganancia-por-venta': { imp: 16 },
      'general/costo-viaje': { precio: 475 }, 'general/rendimiento-auto': { precio: 475 }
    },
    ejemplos: ['100 dólares a bolívares', 'prestaciones con un salario de 285000', 'utilidades con 285000', 'IVA de 5000', 'llenar un tanque de 45 litros', 'alquiler de 200 dólares'],
    perfiles: {
      empleado: { nombre: 'Trabajo con salario', calcs: ['ve/salario-neto', 've/salario-en-dolares', 've/utilidades', 've/vacaciones', 've/liquidacion', 've/horas-extra', 've/salario-contra-dolar'] },
      independiente: { nombre: 'Trabajo por mi cuenta', calcs: ['ve/tarifa-freelance', 've/islr-anual', 've/debo-declarar-islr', 've/retencion-honorarios', 've/iva-por-pagar'] },
      negocio: { nombre: 'Tengo un negocio', calcs: ['ve/precio-de-venta', 've/reponer-inventario', 've/costo-empleado', 've/comision-punto', 've/iva', 've/igtf'] },
      pensionado: { nombre: 'Soy pensionado o me falta poco', calcs: ['ve/edad-pension', 've/pension-ivss', 've/semanas-cotizadas', 've/ahorro-retiro'] },
      casa: { nombre: 'Alquilo o quiero mudarme', calcs: ['ve/alquiler-en-bolivares', 've/entrada-alquiler', 've/aumento-alquiler', 've/recibo-condominio', 've/alquilar-o-comprar'] },
      divisas: { nombre: 'Recibo o ahorro dólares', calcs: ['ve/conversor-dolar', 've/bcv-o-paralelo', 've/pagar-en-dolares-o-bolivares', 've/remesas', 've/ahorrar-en-dolares'] }
    },
    /* Franja de la portada: novedades con fecha de salida, para que no queden viejas */
    avisos: hoy => [
      ['2027-02-15', `Los precios subieron ${n(D.inflacionAnual, 1)}% en un año, según el BCV`, 've/inflacion.html'],
      ['2027-03-31', 'Declaración de ISLR de 2026: hasta el 31 de marzo', 've/islr-anual.html'],
      ['2027-02-09', 'Carnaval: lunes 8 y martes 9 de febrero', 've/feriados.html'],
      ['2027-04-30', `El ingreso mínimo integral es de US$${D.integral} por mes`, 've/ingreso-minimo.html']
    ].filter(a => hoy <= parse(a[0])).map(([, texto, url]) => ({ texto, url })),
    vencimientos: [
      { perfiles: ['empleado', 'negocio'], titulo: 'Utilidades', detalle: 'Se pagan en los primeros 15 días de diciembre.', proxima: proxDia(15, [12]) },
      { perfiles: ['empleado', 'independiente'], titulo: 'Declaración de ISLR', detalle: 'Personas naturales: hasta el 31 de marzo.', proxima: proxDia(31, [3]) },
      { perfiles: ['independiente', 'negocio'], titulo: 'Declaración de IVA', detalle: 'Contribuyentes ordinarios: primeros 15 días del mes siguiente. Los especiales tienen su calendario.', proxima: proxDia(15) }
    ],
    util: { $f, us, n, D, F, REVISADO, entero, pos, tarifa, islr, diasVac, integralDia, cotiza, prestaciones, parse, mas, masMeses, dias, fecha, mesesEntre, pago, saldar, tasaDe, tiempo, feriados, mesN, error, salida, R, din, pct, dt, txt, num, op, siNo, dol, sal, tasa, para, COR, primero }
  });

  /* ---------- Textos de la interfaz ---------- */
  const ES = C.textos.es;
  C.textos.ve = Object.assign({}, ES, {
    locale: 'es-VE',
    bienvenida: `<h1>Calculadoras de dólar, salario, prestaciones e impuestos en Venezuela</h1>
          <p class="lead">Cifras con fecha y fuente, el resultado explicado en palabras simples y escenarios para comparar antes de decidir.</p>`,
    cats: { jubilacion: 'IVSS y pensión', impuestos: 'Impuestos y SENIAT', hogar: 'Casa, carro y servicios', utiles: 'Trámites y fechas', dolar: 'Dólar y bolívares', trabajo: 'Trabajo y salario' },
    menu: z => [['ve/index.html#todas', 'Calculadoras'], ...(z ? [[z.url, z.nombre]] : []), ['ve/perfil.html', 'Mi perfil']],
    pieMenu: [['ve/index.html', 'Calculadoras de Venezuela'], ['ve/estados.html', 'Mapa de estados'], ['como-calculamos.html', 'Cómo calculamos'], ['acerca.html', 'Quiénes somos'], ['contacto.html', 'Contacto'], ['privacidad.html', 'Privacidad y cookies']],
    consejos: Object.assign({}, ES.consejos, {
      impuestos: 'para decisiones importantes consulta con un contador o con el SENIAT', trabajo: 'ante un despido o un reclamo consulta con la Inspectoría del Trabajo o un abogado laboral', jubilacion: 'antes de iniciar un trámite confirma tus cotizaciones con el IVSS',
      finanzas: 'antes de invertir o endeudarte, revisa las condiciones finales con tu banco', negocios: 'compara los números con los de tu negocio antes de decidir', hogar: 'confirma los valores finales antes de pagar', dolar: 'los precios cambian durante el día, así que confírmalos antes de cambiar', otro: 'confirma los datos antes de decidir'
    }),
    completar: 'Completa los datos para ver el resultado.', revisar: 'Revisa los datos.',
    armarPerfil: '<a href="perfil.html">Arma tu perfil</a> y te mostramos solo lo que te sirve, con tus próximos vencimientos.',
    preguntale: 'Pregúntale a la calculadora', sinResultados: 'No hay calculadoras con ese nombre. Prueba con otra palabra.', noEntendi: t => `No entendí bien. Prueba nombrando el tema: ${t}…`,
    porDolar: 'por dólar', zocalo: Object.assign({}, ES.zocalo, { brecha: p => `El paralelo está ${p}% arriba del BCV` }),
    perfil: Object.assign({}, ES.perfil, { bajada: 'Marca lo que eres y armamos tu tablero: las calculadoras que te sirven y tus próximos vencimientos. Se guarda solo en este navegador, no se envía a ningún lado.', nota: 'Fechas generales: confírmalas en el organismo oficial.', elegi: 'Elige al menos un perfil arriba.', vacio: 'Todavía no eliges un perfil.' }),
    buscar: (k, z) => `Buscar entre las ${k} calculadoras${z ? ` (y ${z})` : ''}`, buscarEj: 'Ej.: dólar, prestaciones, utilidades, ISLR, gasolina…',
    mostrando: () => 'Las de Venezuela usan reglas y cifras venezolanas. Las de matemática, salud, conversiones y ahorro sirven en cualquier país.'
  });
})();
