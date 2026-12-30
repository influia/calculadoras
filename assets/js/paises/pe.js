/* Perú: cifras vigentes, textos de la interfaz (de "tú") y herramientas que comparten sus calculadoras.
   Las calculadoras están en pe-trabajo.js, pe-pensiones.js, pe-impuestos.js, pe-negocios.js, pe-finanzas.js y pe-vida.js;
   los datos de cada departamento, en pe-departamentos.js.
   Al actualizar una cifra, cambiar también REVISADO. ENERO: UIT de 2027 (mueve quinta, cuarta, multas, predial, alcabala y vehicular). */
(function () {
  'use strict';
  const C = window.Calc;
  const $f = (x, f) => C.fmt(x, f || 'dinero', 'pe');
  const n = (x, d = 2) => x.toLocaleString('es-PE', { maximumFractionDigits: d });
  const REVISADO = '2026-12-29';

  /* ---------- Cifras vigentes ---------- */
  const D = {
    rmv: 1230, rmvProx: 1300, // D.S. 015-2026-TR: 1,230 desde el 1/10/2026; 1,300 en el primer semestre de 2027, con fecha por decreto
    uit: 5500, uitAnio: 2026, // D.S. 301-2025-EF. La de 2027 no estaba publicada al 29/12/2026
    escala: [[5, 8], [20, 14], [35, 17], [45, 20], [Infinity, 30]], // rentas del trabajo: [hasta cuántas UIT, %]
    afp: { aporte: 10, prima: 1.37, tope: 12732.70, // prima y tope: SBS, octubre a diciembre de 2026
      lista: [['habitat', 'Habitat', 1.47, 1.25], ['integra', 'Integra', 1.55, 0.78], ['prima', 'Prima', 1.60, 1.25], ['profuturo', 'Profuturo', 1.69, 0.68]] }, // [id, nombre, comisión por flujo %, comisión anual sobre saldo %]
    onp: 13, onpMin: 600, onpMax: 1000, pensionSalud: 4,
    essalud: 9, eps: 6.75, lactancia: 820,
    igv: 18, igvResto: 15, ipm: 3, // 2027. Restaurantes y hoteles mype: 12 % + 3 % (Ley 32219 y Ley 32387)
    tim: 0.9, vehicular: 1, alcabala: 3,
    cuarta: { mes: 4010, anio: 48125, dirMes: 3208, dirAnio: 38500, minimo: 1500 }, // R.S. 390-2025, ejercicio 2026
    tasaMax: { s: 114.68, d: 103.14 }, // BCRP, 1/11/2026 al 30/4/2027
    bbp: [[99600, 27800], [149200, 23200], [248300, 21200], [367600, 7900]], bbpMin: 69900, // D.S. 011-2026-VIVIENDA
    pension65: 700, // cada dos meses durante 2027, Ley 32750
    civil: { operario: [93.30, 32], oficial: [72.85, 30], peon: [65.60, 30], movilidad: 9.50 }, // convenio 2027: [jornal básico, BUC %]
    cas: { 2026: 10, 2027: 20, 2028: 30, 2029: 50, 2030: 100 }, // D.S. 142-2026-EF
    luz: { pluz: ['Pluz (ex Enel)', 2.51, 0.5219, 0.7455, 0.7619], sur: ['Luz del Sur', 2.40, 0.4932, 0.7047, 0.7202] }, // BT5B con IGV, pliego del 4/11/2026: [nombre, cargo fijo, hasta 30, 31 a 140, más de 140]
    gasolina: 19.06, premium: 20.46, diesel: 21.77, glp: 8.83, balon: 57.62, // Lima, 28/12/2026
    canasta: 462, inflacion: 5.86, dolar: 3.50, // INEI 2025; noviembre de 2026; 29/12/2026
    tarjeta: 74.34, hipoteca: 7.69 // promedios SBS: octubre y setiembre de 2026
  };

  const F = {
    rmv: { t: 'D.S. 015-2026-TR: remuneración mínima vital', url: 'https://arizmendi.pe/se-incrementa-la-remuneracion-minima-vital/' },
    uit: { t: 'El Peruano: UIT 2026', url: 'https://elperuano.pe/noticia/285228-uit-2026-sube-a-s-5-500-que-cambia-para-trabajadores-y-empleadores-informate-aqui' },
    quinta: { t: 'Escala de quinta categoría y tasas de AFP', url: 'https://salaris.pe/calculadora-de-sueldo-neto/' },
    afp: { t: 'Comisiones y prima de las AFP, según la SBS', url: 'https://tramitesperu.com/comparadores/afp-comisiones/' },
    rmvCambios: { t: 'Qué montos cambian con la nueva RMV', url: 'https://www.gc.edu.pe/blog/laboral-11/nueva-rmv-de-s-1-230-que-cambia-en-la-planilla-y-los-costos-laborales-desde-octubre-de-2026-9' },
    mype: { t: 'SUNAT: régimen laboral de la micro y pequeña empresa', url: 'https://www.sunat.gob.pe/orientacion/mypes/regimenLaboral.html' },
    cts: { t: 'Cálculo y depósitos de la CTS', url: 'https://tramitesperu.com/calculadoras/cts/' },
    reforma: { t: 'Ley 32123 y sus cambios: qué rige en 2027', url: 'https://www.heinsohn.co/co/blog/ley-32123-retos-afp-eaf-peru/' },
    onp: { t: 'Pensión de la ONP: montos y fórmula', url: 'https://sueldojusto.pe/blog/guia-pension-onp/' },
    igv: { t: 'IGV e IPM 2027 (Leyes 32387 y 32219)', url: 'https://negocio.cabeperu.com/blog/igv-2027-15-ipm-3-ley-32387' },
    regimenes: { t: 'Regímenes tributarios 2026', url: 'https://tramitesperu.com/comparadores/regimenes-tributarios/' },
    inmueble: { t: 'Impuestos del inmueble en Perú', url: 'https://hacecuentas.com/pe/impuestos/impuestos-del-inmueble' },
    despido: { t: 'LP Derecho: indemnización por despido según el régimen', url: 'https://lpderecho.pe/calcula-indemnizacion-despido-arbitrario-regimen-laboral/' },
    combustible: { t: 'Precios de combustibles en Lima (Osinergmin)', url: 'https://quipuy.pe/combustibles' }
  };

  /* ---------- Cuentas compartidas ---------- */
  const entero = x => Math.max(0, Math.floor(x || 0)), pos = x => Math.max(0, x || 0);
  /* Impuesto anual de cuarta y quinta sobre la renta neta (ya sin las 7 UIT). Devuelve también el detalle por tramo */
  function escala(neta) {
    let antes = 0, imp = 0, tasa = 0; const tramos = [];
    for (const [hasta, t] of D.escala) { const tope = hasta * D.uit, parte = Math.max(0, Math.min(neta, tope) - antes); if (parte > 0) { imp += parte * t / 100; tasa = t; tramos.push([hasta, t, parte, parte * t / 100]); } antes = tope; if (neta <= tope) break; }
    return { imp, tasa, tramos };
  }
  const quintaAnual = bruto => escala(Math.max(0, bruto - 7 * D.uit)).imp;
  const quintaMes = (mes, sueldos = 14) => quintaAnual(mes * sueldos) / 12;
  /* Descuento de pensión del mes. sis: 'onp', 'mixta' o el id de una AFP con comisión por flujo */
  function pension(mes, sis) {
    if (sis === 'no') return { aporte: 0, prima: 0, comision: 0, total: 0 };
    if (sis === 'onp') return { aporte: mes * D.onp / 100, prima: 0, comision: 0, total: mes * D.onp / 100 };
    const a = D.afp.lista.find(x => x[0] === sis), r = { aporte: mes * D.afp.aporte / 100, prima: Math.min(mes, D.afp.tope) * D.afp.prima / 100, comision: a ? mes * a[2] / 100 : 0 };
    r.total = r.aporte + r.prima + r.comision; return r;
  }
  function neto(mes, sis, sueldos = 14) { const p = pension(mes, sis), q = quintaMes(mes, sueldos); return { pension: p, quinta: q, neto: mes - p.total - q }; }

  const parse = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const mas = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
  const dias = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const fecha = d => d.toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' });
  /* Meses completos y días sueltos entre dos fechas, las dos incluidas */
  function mesesDias(a, b) {
    const fin = mas(b, 1); let m = (fin.getFullYear() - a.getFullYear()) * 12 + fin.getMonth() - a.getMonth();
    const corte = k => { const d = new Date(a.getFullYear(), a.getMonth() + k, 1), ult = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); return new Date(d.getFullYear(), d.getMonth(), Math.min(a.getDate(), ult)); };
    if (corte(m) > fin) m--; return { m: Math.max(0, m), d: Math.min(29, Math.max(0, dias(corte(m), fin))) };
  }
  const pago = (pv, i, k) => i ? pv * i / (1 - Math.pow(1 + i, -k)) : pv / k;
  const mensual = tea => Math.pow(1 + tea / 100, 1 / 12) - 1; // de tasa efectiva anual a mensual
  function tasaDe(pv, pmt, k) { let a = 0, b = 2; for (let j = 0; j < 80; j++) { const m = (a + b) / 2; if (pago(pv, m, k) > pmt) b = m; else a = m; } return a; }
  const alAnio = i => (Math.pow(1 + i, 12) - 1) * 100;
  function pascua(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mes = Math.floor((h + l - 7 * m + 114) / 31); return new Date(y, mes - 1, (h + l - 7 * m + 114) % 31 + 1); }
  const feriados = y => { const p = pascua(y), f = (m, d, t) => [new Date(y, m - 1, d), t]; return [f(1, 1, 'Año Nuevo'), [mas(p, -3), 'Jueves Santo'], [mas(p, -2), 'Viernes Santo'], f(5, 1, 'Día del Trabajo'), f(6, 7, 'Batalla de Arica y Día de la Bandera'), f(6, 29, 'San Pedro y San Pablo'), f(7, 23, 'Día de la Fuerza Aérea'), f(7, 28, 'Fiestas Patrias'), f(7, 29, 'Fiestas Patrias'), f(8, 6, 'Batalla de Junín'), f(8, 30, 'Santa Rosa de Lima'), f(10, 8, 'Combate de Angamos'), f(11, 1, 'Todos los Santos'), f(12, 8, 'Inmaculada Concepción'), f(12, 9, 'Batalla de Ayacucho'), f(12, 25, 'Navidad')].sort((a, b) => a[0] - b[0]); };
  const habil = d => d.getDay() % 6 !== 0 && !feriados(d.getFullYear()).some(f => +f[0] === +d);
  /* Vencimiento mensual de SUNAT: el dígito 0 paga el 11.º día hábil del mes, el 1 el 12.º, 2 y 3 el 13.º… */
  function venceSunat(y, m, digito) { let k = digito < 2 ? 11 + digito : 12 + Math.floor(digito / 2), d = new Date(y, m, 0); while (k) { d = mas(d, 1); if (habil(d)) k--; } return d; }

  /* ---------- Armado de las calculadoras ---------- */
  const error = t => ({ error: t });
  /* salida(rótulo, valor, filas, explicación, { f, u, barra, ranking, html }) */
  const salida = (l, v, filas, explicacion, o = {}) => {
    const fs = (filas || []).filter(Boolean).map(f => ({ l: f[0], v: f[1], f: f[2], u: f[3] }));
    if ([v, ...fs.map(f => f.v)].some(x => typeof x === 'number' && !isFinite(x))) return error('Revisa los datos: falta completar algún campo.');
    return { principal: { l, v, f: o.f, u: o.u }, filas: fs, explicacion: [].concat(explicacion).filter(Boolean), barra: o.barra && o.barra.map(([l, v, c]) => ({ l, v, c })), ranking: o.ranking, html: o.html };
  };
  const R = d => C.registrar(Object.assign({ pais: 'pe', actualizado: REVISADO, fuentesTitulo: 'Fuentes' }, d));
  const campo = tipo => (id, label, valor, nota) => ({ id, label, tipo, valor, nota });
  const din = campo('dinero'), pct = campo('pct'), dt = campo('fecha'), txt = campo('texto');
  const num = (id, label, valor, u, nota) => ({ id, label, tipo: 'num', valor, u, nota });
  const op = (id, label, valor, opciones, nota) => ({ id, label, tipo: 'opciones', valor, opciones, nota });
  const siNo = (id, label, valor, nota) => op(id, label, valor || 'no', [['no', 'No'], ['si', 'Sí']], nota);
  const SIS = [...D.afp.lista.map(a => [a[0], `AFP ${a[1]}, comisión por flujo`]), ['mixta', 'AFP, comisión mixta (sobre saldo)'], ['onp', 'ONP']];
  const sis = (valor = 'integra') => op('sis', 'Sistema de pensiones', valor, SIS, 'Está en tu boleta de pago.');
  const COR = { a: '#4fc1c6', b: '#e8452c', c: '#f7e463', d: '#8c9bff', e: '#ff9f6b' };
  const primero = h => h.montos[0];
  const notaUIT = `Usa la UIT de ${D.uitAnio} (${$f(D.uit)}). Al 29 de diciembre de 2026 no se había publicado la de 2027: la cambiaremos cuando salga en El Peruano.`;
  const notaRMV = `La remuneración mínima es de ${$f(D.rmv)} desde el 1 de octubre de 2026. Subirá a ${$f(D.rmvProx)} en el primer semestre de 2027, en la fecha que fije otro decreto.`;

  const proxDia = (dia, mes) => hoy => { for (let k = 0; k < 24; k++) { const d = new Date(hoy.getFullYear(), hoy.getMonth() + k, dia); if (mes != null && !mes.includes(d.getMonth() + 1)) continue; if (d >= hoy) return d; } return null; };

  C.datosPais('pe', {
    datos: D,
    dolar: { local: 'Soles', tipos: [], ejemplo: '3.50' }, // sin una cotización abierta confirmada: se escribe a mano
    temas: 'sueldo neto, gratificación, CTS, liquidación, AFP, IGV, recibo por honorarios, RUS',
    notaVencimientos: 'Fechas generales. El vencimiento de SUNAT depende del último dígito de tu RUC.',
    /* Las generales traen montos en pesos argentinos: 1,000,000 pasa a 3,000 soles */
    escalaMontos: 0.003,
    valoresGenerales: {
      'general/interes-compuesto': { tasa: 5 }, 'general/interes-simple': { tasa: 5 }, 'general/prestamo': { tna: 30 }, 'general/plazo-fijo': { tna: 5 },
      'general/conversor-tasas': { tna: 30 }, 'general/inflacion-acumulada': { mensual: 0.5 }, 'general/poder-adquisitivo': { inf: 5.9 },
      'general/cuotas-o-contado': { inf: 0.5 }, 'general/ahorro-objetivo': { tasa: 5 }, 'general/sistema-aleman': { tna: 8 },
      'general/tarjeta-pago-minimo': { tna: 56, iva: 0 }, 'general/recargo-tarjeta': { com: 3.44, iva: 18 }, 'general/crecimiento-ventas': { inf: 5.9 }, 'general/ganancia-por-venta': { imp: 18 },
      'general/costo-viaje': { precio: 5.04 }, 'general/rendimiento-auto': { precio: 5.04 }, 'general/consumo-electrico': { precio: 0.76 }
    },
    ejemplos: ['cuánto me queda si gano 3000', 'gratificación con sueldo de 2500', 'CTS con sueldo de 2800', 'IGV de 1500', 'me despidieron y ganaba 3500', 'recibo por honorarios de 4000'],
    perfiles: {
      empleado: { nombre: 'Trabajo en planilla', calcs: ['pe/sueldo-neto', 'pe/gratificacion', 'pe/cts', 'pe/vacaciones', 'pe/horas-extra', 'pe/liquidacion', 'pe/utilidades', 'pe/renta-anual'] },
      honorarios: { nombre: 'Emito recibos por honorarios', calcs: ['pe/recibo-por-honorarios', 'pe/suspension-cuarta-categoria', 'pe/renta-anual', 'pe/planilla-o-recibo', 'pe/tarifa-freelance'] },
      negocio: { nombre: 'Tengo un negocio', calcs: ['pe/que-regimen-conviene', 'pe/nuevo-rus', 'pe/igv-por-pagar', 'pe/detracciones', 'pe/comision-pos', 'pe/costo-trabajador'] },
      apps: { nombre: 'Manejo o vendo por aplicaciones', calcs: ['pe/ganancia-taxi-app', 'pe/glp-o-gasolina', 'pe/ganancia-mercado-libre', 'pe/costo-auto'] },
      jubilado: { nombre: 'Soy jubilado o adulto mayor', calcs: ['pe/pension-65', 'pe/predial-pensionista', 'pe/retiro-95-5'] },
      futuro: { nombre: 'Me quiero jubilar', calcs: ['pe/cuando-me-jubilo', 'pe/pension-onp', 'pe/proyeccion-afp', 'pe/pension-minima-afp', 'pe/comparar-afp'] },
      casa: { nombre: 'Quiero alquilar o comprar casa', calcs: ['pe/entrada-alquiler', 'pe/mivivienda', 'pe/techo-propio', 'pe/credito-hipotecario', 'pe/gastos-compra-casa', 'pe/alcabala'] }
    },
    /* Franja de la portada: novedades con fecha de salida, para que no queden viejas */
    avisos: hoy => [
      ['2027-03-31', `Sueldo mínimo: ${$f(D.rmv)}, y subirá a ${$f(D.rmvProx)} en 2027`, 'pe/sueldo-minimo.html'],
      ['2027-02-28', 'Restaurantes y hoteles: el IGV reducido pasa a 15% en 2027', 'pe/igv-restaurantes.html'],
      ['2027-02-28', `Pensión 65: ${$f(D.pension65)} cada dos meses en 2027`, 'pe/pension-65.html'],
      ['2027-05-14', 'AFP: hasta el 14 de mayo puedes elegir la comisión mixta', 'pe/comision-flujo-o-mixta.html'],
      ['2027-03-31', 'Pide boleta con tu DNI: 1% de tus compras irá a tu pensión', 'pe/aporte-por-consumo.html'],
      ['2027-02-15', 'Construcción civil: nuevos jornales desde el 1 de enero', 'pe/construccion-civil.html']
    ].filter(a => hoy <= parse(a[0])).map(([, texto, url]) => ({ texto, url })),
    vencimientos: [
      { perfiles: ['honorarios', 'negocio'], titulo: 'Declaración mensual de SUNAT', detalle: 'Primer vencimiento del mes, para los RUC que terminan en 0. Los demás pagan en los días hábiles siguientes.', proxima: hoy => { const a = venceSunat(hoy.getFullYear(), hoy.getMonth(), 0); return a >= hoy ? a : venceSunat(hoy.getFullYear(), hoy.getMonth() + 1, 0); } },
      { perfiles: ['empleado'], titulo: 'Gratificación', detalle: 'Se paga en la primera quincena de julio y de diciembre.', proxima: proxDia(15, [7, 12]) },
      { perfiles: ['empleado'], titulo: 'Depósito de la CTS', detalle: 'Tu empleador deposita hasta el 15 de mayo y el 15 de noviembre.', proxima: proxDia(15, [5, 11]) },
      { perfiles: ['casa', 'negocio', 'apps'], titulo: 'Predial e impuesto vehicular', detalle: 'El pago al contado o la primera cuota vence el último día hábil de febrero.', proxima: hoy => { const f = y => { let d = new Date(y, 2, 0); while (!habil(d)) d = mas(d, -1); return d; }; const a = f(hoy.getFullYear()); return a >= hoy ? a : f(hoy.getFullYear() + 1); } }
    ],
    util: { $f, n, D, F, escala, quintaAnual, quintaMes, pension, neto, entero, pos, parse, mas, dias, fecha, mesesDias, pago, mensual, tasaDe, alAnio, feriados, habil, venceSunat, error, salida, R, din, pct, dt, txt, num, op, siNo, SIS, sis, COR, REVISADO, primero, notaUIT, notaRMV }
  });

  /* ---------- Textos de la interfaz ---------- */
  const ES = C.textos.es;
  C.textos.pe = Object.assign({}, ES, {
    locale: 'es-PE',
    bienvenida: `<h1>Calculadoras de sueldo, impuestos, pensión y finanzas en Perú</h1>
          <p class="lead">Cifras con fecha y fuente, el resultado explicado en palabras simples y escenarios para comparar antes de decidir.</p>`,
    cats: { jubilacion: 'AFP, ONP y pensión', trabajo: 'Trabajo y planilla', impuestos: 'Impuestos y SUNAT', utiles: 'Trámites y apoyos' },
    menu: z => [['pe/index.html#todas', 'Calculadoras'], ...(z ? [[z.url, z.nombre]] : []), ['pe/perfil.html', 'Mi perfil']],
    pieMenu: [['pe/index.html', 'Calculadoras de Perú'], ['pe/departamentos.html', 'Perú por departamento'], ['como-calculamos.html', 'Cómo calculamos'], ['acerca.html', 'Quiénes somos'], ['contacto.html', 'Contacto'], ['privacidad.html', 'Privacidad y cookies']],
    consejos: Object.assign({}, ES.consejos, {
      impuestos: 'para decisiones importantes consulta a un contador o a la SUNAT', trabajo: 'ante un despido o un reclamo acude a la SUNAFIL, al Ministerio de Trabajo o a un abogado laboralista', jubilacion: 'antes de iniciar un trámite confirma tus datos con tu AFP o la ONP',
      finanzas: 'antes de invertir o endeudarte, revisa las condiciones finales y la TCEA con la entidad', negocios: 'para decisiones importantes de tu negocio, apóyate en un contador',
      salud: 'no reemplazan la consulta con un médico, nutricionista o profesional de la salud', hogar: 'confirma los precios con tu proveedor', dolar: 'los precios cambian durante el día, así que confírmalos con tu banco o casa de cambio', mercadopago: 'confirma las comisiones en la aplicación', otro: 'verifica los datos antes de tomar decisiones importantes'
    }),
    completar: 'Completa los datos para ver el resultado.', revisar: 'Revisa los datos.',
    armarPerfil: '<a href="perfil.html">Arma tu perfil</a> y te mostramos solo lo que te sirve, con tus próximos vencimientos.',
    preguntale: 'Pregúntale a la calculadora', buscar: (k, z) => `Buscar entre las ${k} calculadoras${z ? ` (y ${z})` : ''}`, buscarEj: 'Ej.: CTS, gratificación, IGV, AFP, RUC…',
    sinResultados: 'No hay calculadoras con ese nombre. Prueba con otra palabra.', mostrando: () => 'Las de Perú usan reglas y cifras peruanas. Las de matemática, salud, conversiones y ahorro sirven en cualquier país.',
    noEntendi: t => `No entendí bien. Prueba nombrando el tema: ${t}…`,
    perfil: Object.assign({}, ES.perfil, { bajada: 'Marca lo que eres y armamos tu tablero: las calculadoras que te sirven y tus próximos vencimientos. Se guarda solo en este navegador, no se envía a ningún lado.', nota: 'Fechas generales: confírmalas en el organismo oficial.', elegi: 'Elige al menos un perfil arriba.', vacio: 'Todavía no eliges un perfil.' })
  });
})();
