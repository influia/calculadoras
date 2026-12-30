/* Paraguay: cifras oficiales, textos de la interfaz y cuentas que comparten sus calculadoras.
   Las calculadoras están en py-trabajo.js, py-ips.js, py-impuestos.js, py-negocios.js, py-finanzas.js y py-casa.js;
   lo que cambia por departamento, en py-departamentos.js.
   Al actualizar una cifra, cambiar también REVISADO. JULIO: salario mínimo y jornal (mueven multas, bonificación, topes del IPS y garantía de depósitos).
   ENERO: decreto de feriados, patente, pensión de adultos mayores. CADA MES: tope de usura, CDA, combustibles e inflación. */
(function () {
  'use strict';
  const C = window.Calc;
  const $f = (x, f) => C.fmt(x, f || 'dinero', 'py');
  const n = (x, d = 2) => x.toLocaleString('es-PY', { maximumFractionDigits: d });
  const REVISADO = '2026-12-30';

  /* ---------- Cifras vigentes ---------- */
  const D = {
    sm: 3044000, jornal: 117077, smViejo: 2899048, // Decreto 6225/2026, desde el 1/7/2026
    parcial: { dia: 14634, noche: 21743 }, // hora mínima a tiempo parcial
    ips: 9, ipsPatronal: 16.5, voluntario: 13,
    adultos: 724762, // 25 % del mínimo anterior; se ajusta cada año
    irp: [[50e6, 8], [150e6, 9], [Infinity, 10]], irpPiso: 80e6,
    resimple: [[20e6, 20000], [40e6, 40000], [60e6, 60000], [80e6, 80000]], simpleTope: 2000e6,
    mora: 1.5, facilidades: 1.4,
    usura: { prestamo: 27.22, tarjeta: 19.05 }, // tope de diciembre de 2026
    promedio: { consumo: 21.20, comercial: 12.96, vivienda: 9.34 },
    cda: { gs: [4.84, 7.49, 9.16], us: [3.33, 4.04, 5.20] }, // octubre de 2026: hasta 180 días, hasta 1 año, más de 1 año
    inflacion: 2.2, inflacionMes: 0.6, // noviembre de 2026
    /* ANDE, pliego 21, sin IVA: todo el consumo se paga al precio del tramo donde cae */
    ande: [[50, 311.55], [150, 349.89], [300, 365.45], [500, 403.82], [1000, 420.27], [Infinity, 435.51]],
    alumbrado: 427.14, // por metro de frente
    /* ESSAP, sin IVA: [básico, 0 a 15 m³, 16 a 40, más de 40] */
    essap: { res: [8236, 1767, 2287, 2667], com: [23533, 2796, 2865, 3324] },
    combustible: { k88: ['Kape 88', 6690], o93: ['Oikoite 93', 7190], a97: ['Aratiri 97', 8690], dp: ['Diésel Porã', 8685], dm: ['Diésel Mbarete', 11095] }, // Petropar, diciembre de 2026
    dolar: { compra: 6080, venta: 6280 } // Cambios Chaco, 29/12/2026
  };

  const F = {
    sm: { t: 'ABC Color: valores del salario mínimo por mes, día y hora', url: 'https://www.abc.com.py/economia/2026/06/26/reajuste-del-salario-minimo-estos-son-los-pagos-por-hora-dia-y-jornada-nocturna/' },
    decreto: { t: 'Decreto 6225/2026: salario mínimo', url: 'https://impuestospy.com/impuestos/decreto-n-6225-2026/' },
    codigo: { t: 'Código del Trabajo (Ley 213/93)', url: 'https://www.conatel.gov.py/conatel/wp-content/uploads/2019/09/ley-n213_93-cdigo-del-trabajo.pdf' },
    ips: { t: 'Ministerio de Trabajo: guía de seguridad social', url: 'https://www.mtess.gov.py/wp-content/uploads/2025/10/Guia-de-Seguridad-Social-para-trabajadores-Asalariados-del-Sector-Privado-MTESS-MODIFICADO-FINAL.pdf' },
    aguinaldo: { t: 'ABC Color: cómo calcula el aguinaldo el Ministerio de Trabajo', url: 'https://www.abc.com.py/economia/2025/12/10/aguinaldo-mtess-informa-como-calcular-el-monto-que-se-va-a-cobrar-y-donde-recurrir-ante-irregularidades/' },
    jubila: { t: 'Monumental: cómo calcula el IPS la jubilación', url: 'https://www.monumental.com.py/noticias/nacionales/ips-como-se-aplica-el-calculo-de-jubilaciones-y-sus-alternativas' },
    jubilaRes: { t: 'IPS: Resolución C.A. 046-015/2026', url: 'https://impuestospy.com/impuestos/resolucion-c-a-n-046-015-2026' },
    jubilaTope: { t: 'ABC Color: mínimo y tope de la jubilación del IPS', url: 'https://www.abc.com.py/politica/2026/01/18/ni-si-aporta-mas-al-comun-se-le-deja-llegar-a-jubilacion-vip-legislativa/' },
    ley6380: { t: 'Ley 6380/2019 de modernización tributaria', url: 'https://impuestospy.com/impuestos/ley-n-6380-2019-3/' },
    iva: { t: 'DNIT: cartilla del IVA', url: 'https://www.dnit.gov.py/documents/20123/224724/Cartilla%2BIVA%2B24%2B06%2B2024.pdf/2fc2b350-4bb8-f5cd-06ff-83f6b6d15750?t=1719584356809.pdf' },
    irp: { t: 'DNIT: Impuesto a la Renta Personal', url: 'https://www.dnit.gov.py/web/portal-institucional/irp' },
    irpPwc: { t: 'PwC: impuestos a las personas en Paraguay', url: 'https://taxsummaries.pwc.com/paraguay/individual/taxes-on-personal-income' },
    rgc: { t: 'DNIT: cartilla de rentas y ganancias de capital', url: 'https://www.dnit.gov.py/documents/20123/233435/IRP+RGC+Cartilla+Act.+05.08.24.pdf/a0777175-f06e-b0b0-59b0-06808e62fadc?t=1722884060238.pdf' },
    vence: { t: 'DNIT: calendario perpetuo de vencimientos', url: 'https://www.dnit.gov.py/web/portal-institucional/w/calendario-perpetuo-continua-vigente-para-el-iva-irp-y-rentas' },
    ire: { t: 'Yo Facturo: RESIMPLE e IRE SIMPLE', url: 'https://yo-facturo.com/blog/ire-resimple-ire-simple-paraguay/' },
    usura: { t: 'La Nación: topes de tasas del BCP', url: 'https://www.lanacion.com.py/negocios/2026/12/03/bcp-reporta-escasa-variacion-en-el-limite-de-tasas-usuarias/' },
    promedios: { t: 'ABC Color: límites y promedios de tasas de diciembre', url: 'https://www.abc.com.py/negocios/2026/11/27/tasa-usuraria-estos-son-limites-de-interes-para-credito-bancario-en-diciembre/' },
    cda: { t: 'Ahendu: tasas de CDA y garantía de depósitos', url: 'https://ahendu.com.py/economia/plazo-fijo-cda-paraguay-tasas-garantia-2026' },
    ipc: { t: '1000 Noticias: inflación de noviembre, BCP', url: 'https://1000noticias.com.py/2026/12/04/bcp-reporta-inflacion-acumulada-del-24-al-cierre-de-noviembre/' },
    ande: { t: 'ANDE: pliego de tarifas 21', url: 'https://www.ande.gov.py/docs/tarifas/Pliego%20de%20Tarifas%20Nro%2021%20-%20Version%20Actualizada%2027-11-2024.pdf' },
    essap: { t: 'ESSAP: tarifas de los servicios', url: 'https://www.essap.com.py/consultas/tarifa-de-los-servicios/' },
    combustible: { t: 'La Nación: precios de Petropar, diciembre de 2026', url: 'https://www.lanacion.com.py/negocios/2026/12/01/alliana-anuncia-nueva-reduccion-de-g-300-en-el-diesel/' },
    multas: { t: 'Plus: multas de la Patrulla Caminera', url: 'https://revistaplus.com.py/2026/07/02/aumentan-las-sanciones-de-la-patrulla-caminera-tras-el-reajuste-salarial/' },
    arancel: { t: 'Ley 1307/87: arancel del notario público', url: 'https://paraguay.justia.com/nacionales/leyes/ley-1307-dec-28-1987/gdoc' },
    feriados: { t: 'ABC Color: feriados de 2027', url: 'https://www.abc.com.py/nacionales/2026/12/21/feriados-paraguay-2027-cuando-caen-y-cuantos-findes-largos-habra/' },
    patente: { t: 'RDN: cálculo de la patente de rodados', url: 'https://www.rdn.com.py/2025/08/26/pena-reglamenta-nuevo-calculo-de-patente-vehicular/' },
    afd: { t: 'ABC Color: Che Róga Porã, Primera Vivienda y Mi Casa', url: 'https://www.abc.com.py/economia/2026/07/11/conviene-mas-che-roga-pora-primera-vivienda-o-mi-casa-esto-respondio-afd/' }
  };

  /* ---------- Cuentas compartidas ---------- */
  const entero = x => Math.max(0, Math.floor(x || 0)), pos = x => Math.max(0, x || 0);
  /* IRP por servicios personales: escala progresiva sobre la renta neta del año */
  const irp = neta => { let d = 0, s = 0; for (const [h, t] of D.irp) { s += Math.max(0, Math.min(neta, h) - d) * t / 100; d = h; } return s; };
  const irpAnual = (bruto, gastos) => bruto > D.irpPiso ? irp(pos(bruto - gastos)) : 0;
  const diasVacaciones = a => a > 10 ? 30 : a > 5 ? 18 : 12; // art. 218
  const diasPreaviso = a => a > 10 ? 90 : a > 5 ? 60 : a > 1 ? 45 : 30; // art. 87
  /* Art. 91: 15 jornales por año o fracción mayor a seis meses. Desde los 10 años, el doble (art. 97) */
  const aniosIndem = a => Math.floor(a) + (a % 1 > 0.5 ? 1 : 0);
  /* Honorarios de escribanía, Ley 1307/87, sin IVA */
  const arancel = m => m > 200e6 ? 0.75 : m > 150e6 ? 1 : m > 100e6 ? 1.25 : m > 75e6 ? 1.5 : m > 50e6 ? 1.75 : 2;
  /* Patente de rodados, Ley 7459/2025: 0,3 % del valor, 5 % menos por año hasta 10, con mínimo y máximo */
  const patente = (valor, anio, hoy) => { const a = Math.min(10, pos(hoy - anio)), k = 1 - 0.05 * a; return { a, k, x: Math.min(D.sm, Math.max(D.jornal * 0.4, valor * 0.003 * k)) }; };
  const andePrecio = k => D.ande.find(([h]) => k <= h)[1];
  const andeFactura = k => Math.max(15, k) * andePrecio(Math.max(15, k)) * 1.1;

  const parse = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const mas = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
  const dias = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const fecha = d => d.toLocaleDateString('es-PY', { day: 'numeric', month: 'long', year: 'numeric' });
  const pago = (pv, i, k) => i ? pv * i / (1 - Math.pow(1 + i, -k)) : pv / k;
  const mensual = tea => Math.pow(1 + tea / 100, 1 / 12) - 1;
  function tasaDe(pv, pmt, k) { let a = 0, b = 2; for (let j = 0; j < 80; j++) { const m = (a + b) / 2; if (pago(pv, m, k) > pmt) b = m; else a = m; } return a; }
  const alAnio = i => (Math.pow(1 + i, 12) - 1) * 100;
  const pascua = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, j = c >> 2, k = c % 4, m = Math.floor((a + 11 * h) / 319), r = (2 * e + 2 * j - k - h + m + 32) % 7, mes = Math.floor((h - m + r + 90) / 25), dia = (h - m + r + mes + 19) % 32; return new Date(y, mes - 1, dia); };
  /* Feriados. movil: la Ley 7544/2025 deja que un decreto lo corra cada año */
  const feriados = y => { const p = pascua(y); return [[new Date(y, 0, 1), 'Año Nuevo'], [new Date(y, 2, 1), 'Día de los Héroes'], [mas(p, -3), 'Jueves Santo'], [mas(p, -2), 'Viernes Santo'], [new Date(y, 4, 1), 'Día del Trabajador'], [new Date(y, 4, 14), 'Independencia Nacional'], [new Date(y, 4, 15), 'Independencia Nacional y Día de la Madre'], [new Date(y, 5, 12), 'Paz del Chaco', 1], [new Date(y, 5, 20), 'Jura de la Constitución', 1], [new Date(y, 7, 15), 'Fundación de Asunción'], [new Date(y, 8, 29), 'Batalla de Boquerón', 1], [new Date(y, 11, 8), 'Virgen de Caacupé'], [new Date(y, 11, 25), 'Navidad']].sort((a, b) => a[0] - b[0]); };
  const habil = d => { const f = feriados(d.getFullYear()).map(x => +x[0]); while (d.getDay() % 6 === 0 || f.includes(+d)) d = mas(d, 1); return d; };
  /* Día de vencimiento según el último número del RUC, sin el dígito verificador */
  const DIA_RUC = [7, 9, 11, 13, 15, 17, 19, 21, 23, 25];
  const venceRuc = (dig, desde, meses) => { for (let k = 0; k < 24; k++) { const b = new Date(desde.getFullYear(), desde.getMonth() + k, DIA_RUC[dig]); if (meses && !meses.includes(b.getMonth() + 1)) continue; const d = habil(b); if (d >= desde) return d; } return null; };

  /* ---------- Armado de las calculadoras ---------- */
  const error = t => ({ error: t });
  /* salida(rótulo, valor, filas, explicación, { f, u, barra, ranking, html }) */
  const salida = (l, v, filas, explicacion, o = {}) => {
    const fs = (filas || []).filter(Boolean).map(f => ({ l: f[0], v: f[1], f: f[2], u: f[3] }));
    if ([v, ...fs.map(f => f.v)].some(x => typeof x === 'number' && !isFinite(x))) return error('Revisá los datos: falta completar algún campo.');
    return { principal: { l, v, f: o.f, u: o.u }, filas: fs, explicacion: [].concat(explicacion).filter(Boolean), barra: o.barra && o.barra.map(([l, v, c]) => ({ l, v, c })), ranking: o.ranking, html: o.html };
  };
  const R = d => C.registrar(Object.assign({ pais: 'py', actualizado: REVISADO, fuentesTitulo: 'Fuentes' }, d));
  const campo = tipo => (id, label, valor, nota) => ({ id, label, tipo, valor, nota });
  const din = campo('dinero'), pct = campo('pct'), dt = campo('fecha'), txt = campo('texto');
  const num = (id, label, valor, u, nota) => ({ id, label, tipo: 'num', valor, u, nota });
  const op = (id, label, valor, opciones, nota) => ({ id, label, tipo: 'opciones', valor, opciones, nota });
  const siNo = (id, label, valor, nota) => op(id, label, valor || 'no', [['no', 'No'], ['si', 'Sí']], nota);
  const COR = { a: '#4fc1c6', b: '#e8452c', c: '#f7e463', d: '#8c9bff', e: '#ff9f6b' };
  const primero = h => h.montos[0];
  const proxDia = (dia, meses) => hoy => { for (let k = 0; k < 24; k++) { const d = new Date(hoy.getFullYear(), hoy.getMonth() + k, dia); if (meses && !meses.includes(d.getMonth() + 1)) continue; if (d >= hoy) return d; } return null; };


  C.datosPais('py', {
    datos: D,
    dolar: { local: 'Guaraníes', tipos: [['USD', 'Dólar']], ejemplo: '6.280' }, // sin url: no hay una cotización abierta confirmada, la escribe la persona
    temas: 'salario mínimo, aguinaldo, IPS, despido, IVA, IRP, RESIMPLE, jubilación, ANDE',
    /* Las generales traen montos en pesos argentinos: 1.000.000 pasa a 4.000.000 de guaraníes */
    escalaMontos: 4,
    valoresGenerales: {
      'general/interes-compuesto': { tasa: 7.5 }, 'general/interes-simple': { tasa: 7.5 }, 'general/prestamo': { tna: 21 }, 'general/plazo-fijo': { tna: 7.5 },
      'general/conversor-tasas': { tna: 21 }, 'general/inflacion-acumulada': { mensual: 0.3 }, 'general/poder-adquisitivo': { inf: 3 },
      'general/cuotas-o-contado': { inf: 0.3 }, 'general/ahorro-objetivo': { tasa: 7.5 }, 'general/sistema-aleman': { tna: 9 },
      'general/tarjeta-pago-minimo': { tna: 19, iva: 10 }, 'general/recargo-tarjeta': { com: 3, iva: 10 }, 'general/crecimiento-ventas': { inf: 3 }, 'general/ganancia-por-venta': { imp: 10 },
      'general/costo-viaje': { precio: 7190 }, 'general/rendimiento-auto': { precio: 7190 }, 'general/consumo-electrico': { precio: 402 }
    },
    ejemplos: ['cuánto me queda de 4000000 con el IPS', 'aguinaldo con un sueldo de 3500000', 'me despidieron y ganaba 4000000', 'IVA de 250000', 'factura de ANDE de 350 kWh', 'cuota de un préstamo de 20000000'],
    perfiles: {
      empleado: { nombre: 'Trabajo en relación de dependencia', calcs: ['py/sueldo-liquido', 'py/aguinaldo', 'py/vacaciones', 'py/horas-extra', 'py/despido', 'py/bonificacion-familiar', 'py/reposo-ips', 'py/irp-servicios'] },
      independiente: { nombre: 'Facturo por mi cuenta', calcs: ['py/irp-servicios', 'py/iva-mensual', 'py/vencimientos-ruc', 'py/tarifa-freelance', 'py/aporte-voluntario'] },
      negocio: { nombre: 'Tengo un negocio', calcs: ['py/que-regimen-conviene', 'py/resimple', 'py/ire-simple', 'py/costo-empleado', 'py/precio-de-venta', 'py/comision-tarjetas'] },
      jubilado: { nombre: 'Soy jubilado o adulto mayor', calcs: ['py/pension-adultos-mayores', 'py/pension-sobrevivientes', 'py/ande-tarifa-social', 'py/cda'] },
      futuro: { nombre: 'Me quiero jubilar', calcs: ['py/edad-jubilacion', 'py/jubilacion-ips', 'py/promedio-jubilacion', 'py/ahorro-retiro'] },
      casa: { nombre: 'Alquilo o quiero mi casa', calcs: ['py/credito-vivienda', 'py/cuanto-me-prestan', 'py/gastos-compra-casa', 'py/entrada-alquiler', 'py/terreno-en-cuotas', 'py/alquilar-o-comprar'] }
    },
    /* Franja de la portada: novedades con fecha de salida, para que no queden viejas */
    avisos: hoy => [
      ['2027-06-30', `Salario mínimo: ${$f(D.sm)} por mes`, 'py/salario-minimo.html'],
      ['2027-01-15', 'El aguinaldo se paga hasta el 31 de diciembre: mirá si te pagaron bien', 'py/aguinaldo.html'],
      ['2027-03-31', 'El IRP de 2026 se declara en marzo de 2027', 'py/irp-servicios.html'],
      ['2027-02-28', 'Declaración anual del RESIMPLE: febrero de 2027', 'py/resimple.html'],
      ['2027-12-31', 'Feriados de 2027: fechas y fines de semana largos', 'py/feriados.html']
    ].filter(a => hoy <= parse(a[0])).map(([, texto, url]) => ({ texto, url })),
    vencimientos: [
      { perfiles: ['empleado'], titulo: 'Aguinaldo', detalle: 'Se paga hasta el 31 de diciembre.', proxima: proxDia(31, [12]) },
      { perfiles: ['independiente', 'negocio'], titulo: 'IVA mensual, primer vencimiento', detalle: 'Va del 7 al 25 de cada mes según el último número de tu RUC.', proxima: proxDia(7) },
      { perfiles: ['empleado', 'independiente'], titulo: 'Declaración del IRP', detalle: 'En marzo, según el último número de tu RUC.', proxima: proxDia(7, [3]) },
      { perfiles: ['negocio'], titulo: 'Cuota del RESIMPLE', detalle: 'Se paga en marzo, junio, setiembre y diciembre.', proxima: proxDia(7, [3, 6, 9, 12]) }
    ],
    util: { $f, n, D, F, REVISADO, entero, pos, irp, irpAnual, diasVacaciones, diasPreaviso, aniosIndem, arancel, andePrecio, andeFactura, patente, parse, mas, dias, fecha, pago, mensual, tasaDe, alAnio, feriados, habil, venceRuc, error, salida, R, din, pct, dt, txt, num, op, siNo, COR, primero }
  });

  /* ---------- Textos de la interfaz ---------- */
  const ES = C.textos.es;
  C.textos.py = Object.assign({}, ES, {
    locale: 'es-PY',
    bienvenida: `<h1>Calculadoras de salario, IPS, impuestos y finanzas en Paraguay</h1>
          <p class="lead">Cifras con fecha y fuente, el resultado explicado en palabras simples y escenarios para comparar antes de decidir.</p>`,
    cats: { jubilacion: 'IPS y jubilación', impuestos: 'Impuestos y DNIT', hogar: 'Casa, auto y tarifas', utiles: 'Trámites y fechas' },
    menu: z => [['py/index.html#todas', 'Calculadoras'], ...(z ? [[z.url, z.nombre]] : []), ['py/perfil.html', 'Mi perfil']],
    pieMenu: [['py/index.html', 'Calculadoras de Paraguay'], ['py/departamentos.html', 'Mapa de departamentos'], ['como-calculamos.html', 'Cómo calculamos'], ['acerca.html', 'Quiénes somos'], ['contacto.html', 'Contacto'], ['privacidad.html', 'Privacidad y cookies']],
    consejos: Object.assign({}, ES.consejos, {
      impuestos: 'para decisiones importantes consultá con un contador o con la DNIT', trabajo: 'ante un despido o un reclamo consultá con el Ministerio de Trabajo o un abogado laboralista', jubilacion: 'antes de iniciar un trámite confirmá tus aportes con el IPS',
      finanzas: 'antes de invertir o endeudarte, revisá las condiciones finales con la institución', dolar: 'los precios cambian durante el día, así que confirmalos en tu banco o casa de cambio', mercadopago: 'confirmá las comisiones en la aplicación'
    }),
    buscar: (k, z) => `Buscar entre las ${k} calculadoras${z ? ` (y ${z})` : ''}`, buscarEj: 'Ej.: aguinaldo, IPS, despido, ANDE, IVA…',
    mostrando: () => 'Las de Paraguay usan reglas y cifras paraguayas. Las de matemática, salud, conversiones y ahorro sirven en cualquier país.'
  });
})();
