/* Nicaragua: cifras oficiales, textos de la interfaz y cuentas que comparten sus calculadoras.
   Las calculadoras están en ni-trabajo.js, ni-inss.js, ni-impuestos.js, ni-negocios.js, ni-finanzas.js y ni-vida.js;
   lo que cambia por departamento, en ni-departamentos.js. Los textos van de "vos" y los números, 1,234.50.
   Al actualizar una cifra, cambiar también REVISADO. ENERO: timbres, zona franca, rodamiento. MARZO: salarios mínimos.
   CADA MES: inflación, canasta y tasas. Un dato sin confirmar va en null. */
(function () {
  'use strict';
  const C = window.Calc;
  const $f = (x, f) => C.fmt(x, f || 'dinero', 'ni');
  const n = (x, d = 2) => x.toLocaleString('en-US', { maximumFractionDigits: d });
  const REVISADO = '2026-12-30';

  /* ---------- Cifras vigentes ---------- */
  const D = {
    anio: 2027,
    /* Salario mínimo mensual por sector: del 1/3/2026 al 28/2/2027 (Acuerdo Ministerial 02-2026) */
    minimos: [['agro', 'Agropecuario (más alimentación)', 6188.02], ['pesca', 'Pesca', 9409.09], ['minas', 'Minas y canteras', 11113.46], ['ind', 'Industria manufacturera', 8320.48], ['zf', 'Zona franca (régimen especial)', 9986.54], ['mipyme', 'Micro y pequeña industria artesanal y turística', 6519.58], ['com', 'Comercio, restaurantes, hoteles, transporte, luz y agua', 11350.08], ['cons', 'Construcción, bancos y seguros', 13848.23], ['serv', 'Servicios comunales, sociales y personales', 8674.94], ['gob', 'Gobierno central y municipal', 7716.70]],
    inss: 7, patrono: { chico: 21.5, grande: 22.5 }, inatec: 2, facultativo: 22.25, facultativoIvm: 14,
    /* IR de rentas del trabajo, por año y después del INSS: [desde, %] */
    renta: [[0, 0], [100000, 15], [200000, 20], [350000, 25], [500000, 30]], gastosTope: 20000,
    /* IR de actividades económicas con ingresos de hasta 12 millones al año: el porcentaje va sobre TODA la ganancia, no por tramos (DGI) */
    rentaAct: [[100000, 10], [200000, 15], [350000, 20], [500000, 25], [Infinity, 30]], topeAct: 12e6,
    iva: 15, irEmpresa: 30,
    dolar: 36.6243, compra: 36.35, venta: 37.15, // oficial fijo en 2027; bancos, valores típicos del 30/12/2026
    regular: 47.82, super: 49.00, diesel: 43.22, kerosene: 51.26, gas: { 10: 180, 25: 436, 100: 2004 }, // INE, 28/12/2026
    inflacion: 4.16, inflacionMes: 0.51, canasta: 21855.95, canastaAlimentos: 15759.61, canastaHogar: 3664.70, canastaRopa: 2431.64, // INIDE, noviembre de 2026
    tasaBcn: 8.76, bus: 2.5,
    /* Tarifa residencial de Disnorte y Dissur, diciembre de 2026 (INE). Fue la misma todo el año. Bloques: [kWh del bloque, C$ por kWh].
       "social" es la subsidiada, para consumos de hasta 150 kWh. Fijo y alumbrado: [hasta qué consumo, C$]; el alumbrado de Managua es fijo y en el resto va por kWh.
       Control: 100 kWh en Managua dan C$324.55, lo mismo que usa el INIDE en la canasta básica. */
    luz: {
      social: { bloques: [[25, 1.2403], [25, 2.9669], [50, 3.4217], [50, 6.2020]], fijo: [[100, 25.4730], [150, 36.0473]], alumbrado: {
        managua: [[25, 12.7810], [50, 16.4004], [100, 20.0450], [150, 91.7093]], chinandega: [[100, 0.4221], [150, 0.5027]], sanjuan: [[150, 0.4265]], resto: [[100, 0.4879], [150, 0.8256]] } },
      plena: { bloques: [[25, 2.4807], [25, 5.9337], [50, 6.2212], [50, 8.2693], [350, 8.3895], [500, 13.3253], [Infinity, 15.1821]], fijo: [[150, 36.0473], [500, 105.0272], [1000, 195.3512], [Infinity, 420.1088]], alumbrado: {
        managua: [[25, 15.5999], [50, 20.0175], [100, 24.4659], [150, 91.7093], [500, 93.9298], [1000, 244.6857], [Infinity, 353.4385]], chinandega: [[Infinity, 0.5027]], sanjuan: [[150, 0.4265], [500, 0.4647], [Infinity, 0.5030]], resto: [[Infinity, 0.8256]] } },
      regulacion: 1, tope: 150
    }
  };

  const F = {
    minimos: { t: 'La Prensa: salarios mínimos 2026 por sector', url: 'https://www.laprensani.com/2026/03/05/economia/3643996-con-un-ajuste-del-4-estos-son-los-salarios-minimos-que-regiran-en-2026' },
    codigo: { t: 'Código del Trabajo de Nicaragua (Ley 185)', url: 'https://nicaragua.justia.com/nacionales/codigos/codigo-del-trabajo-oct-30-1996/gdoc' },
    issa: { t: 'AISS: seguridad social en Nicaragua', url: 'https://www.issa.int/sites/default/files/documents/2026-09/Nicaragua_0.pdf' },
    ir: { t: 'PwC: impuesto sobre la renta en Nicaragua', url: 'https://taxsummaries.pwc.com/nicaragua/individual/taxes-on-personal-income' },
    empresa: { t: 'PwC: impuesto de empresas en Nicaragua', url: 'https://taxsummaries.pwc.com/nicaragua/corporate/taxes-on-corporate-income' },
    irAct: { t: 'DGI: consultas sobre rentas de actividades económicas', url: 'https://www.dgi.gob.ni/FAQ/rentas_de_actividades_economic.htm' },
    ley822: { t: 'Ley 822 de Concertación Tributaria', url: 'https://nicaragua.justia.com/nacionales/leyes/ley-de-concertacion-tributaria-dec-17-2012/gdoc/' },
    retenciones: { t: 'Tabla de retenciones de IR en Nicaragua', url: 'https://nubecore.com/erp/nicaragua/blog/tabla-retenciones-ir/' },
    alicuotas: { t: 'Nicatributos: alícuotas del IR', url: 'https://nicatributos.com/alicuotas-ir/' },
    cuotaFija: { t: 'Lorente Consultores: régimen simplificado de cuota fija', url: 'https://www.lorenteconsultores.com/post/r%C3%A9gimen-simplificado-de-cuota-fija' },
    municipal: { t: 'Consortium Legal: impuestos municipales', url: 'https://consortiumlegal.com/2023/01/09/nicaragua-newsflash-sobre-impuestos-municipales/' },
    dgi: { t: 'Dirección General de Ingresos (DGI)', url: 'https://www.dgi.gob.ni/' },
    mora: { t: 'Ley 598, reforma al Código Tributario: recargos', url: 'https://nicaragua.justia.com/nacionales/leyes/ley-de-reforma-a-la-ley-no-562-codigo-tributario-de-la-republica-de-nicaragua-sep-11-2006/gdoc' },
    bcn: { t: 'Banco Central de Nicaragua', url: 'https://www.bcn.gob.ni/' },
    tasaBcn: { t: 'Banco Central: tasa para préstamos entre particulares', url: 'https://www.bcn.gob.ni/sites/default/files/tasa_particulares_vigente.pdf' },
    bancos: { t: 'Tipo de cambio por banco, 30 de diciembre de 2026', url: 'https://citrus.com.ni/herramientas/tipo_cambio' },
    tasas: { t: 'La Prensa: tasas de interés de los bancos, octubre de 2026', url: 'https://www.laprensani.com/2026/11/26/economia/3816754-se-abaratan-las-tasas-de-interes-de-la-gran-mayoria-de-los-creditos-de-los-bancos-en-nicaragua' },
    ine: { t: 'Instituto Nicaragüense de Energía (INE)', url: 'https://www.ine.gob.ni/' },
    ipc: { t: 'Inflación de noviembre de 2026 (INIDE)', url: 'https://riotimesonline.com/nicaragua-inflation-november-2026-inide' },
    canasta: { t: 'INIDE: canasta básica de noviembre de 2026', url: 'https://www.inide.gob.ni/Home/canasta' },
    luz: { t: 'INE: pliego tarifario de Disnorte y Dissur, diciembre de 2026', url: 'https://www.ine.gob.ni/?page_id=128939' },
    comb: { t: 'INE: precios de combustibles por estación', url: 'https://www.ine.gob.ni/?page_id=129076' },
    feriados: { t: 'Calendario de feriados de Nicaragua', url: 'https://www.jibble.io/es/recursos/calendario-feriados-nicaragua' },
    aguinaldo: { t: 'Bloomberg Línea: cómo se calcula el aguinaldo', url: 'https://www.bloomberglinea.com/2025/12/02/paso-a-paso-para-calcular-el-aguinaldo-en-nicaragua-este-2025/' },
    alimentos: { t: 'La Lupa: pensión de alimentos en Nicaragua', url: 'https://lalupa.press/explicativo-todo-lo-que-debes-saber-acerca-de-la-pension-de-alimentos/' },
    transito: { t: 'Policía Nacional: Ley 431 y sus reformas', url: 'https://www.policia.gob.ni/cedoc/sector/leyes/Ley%20431%20y%20sus%20reformas.pdf' },
    rodamiento: { t: 'La Prensa: sticker de rodamiento 2026', url: 'https://www.laprensani.com/2026/02/10/nacionales/3625324-alcaldia-de-managua-advierte-multas-para-conductores-que-no-compren-el-sticker-de-rodamiento-antes-del-31-de-marzo' },
    tramites: { t: 'Aranceles de Tránsito desde marzo de 2026', url: 'https://nicaraguainformativa.com/tramites/aranceles-transito-policia-nicaragua/' }
  };

  /* ---------- Cuentas compartidas ---------- */
  /* Recibo de luz residencial. Pasados los 150 kWh se pierde el subsidio de todos los bloques y se paga IVA (Ley 272, art. 139) */
  const reciboLuz = (k, zona = 'managua', plena = k > D.luz.tope) => {
    const t = D.luz[plena ? 'plena' : 'social'], de = l => (l.find(x => k <= x[0]) || l[l.length - 1])[1];
    let q = k, energia = 0; for (const [b, p] of t.bloques) { energia += Math.min(q, b) * p; q -= Math.min(q, b); }
    const fijo = de(t.fijo), a = de(t.alumbrado[zona]), alumbrado = zona === 'managua' ? a : a * k, regulacion = energia * D.luz.regulacion / 100, sub = energia + fijo + alumbrado + regulacion, iva = k > D.luz.tope ? sub * D.iva / 100 : 0;
    return { energia, fijo, alumbrado, regulacion, iva, total: sub + iva };
  };
  const entero = x => Math.max(0, Math.floor(x || 0)), pos = x => Math.max(0, x || 0);
  const franjas = (base, E) => E.reduce((s, [d, t], i) => s + Math.max(0, Math.min(base, i + 1 < E.length ? E[i + 1][0] : Infinity) - d) * t / 100, 0);
  /* El INSS se resta antes de calcular el IR. El IR del mes es la doceava parte del anual */
  function neto(sal) { const inss = sal * D.inss / 100, ir = franjas((sal - inss) * 12, D.renta) / 12; return { inss, ir, neto: sal - inss - ir }; }
  /* Lo mayor entre el IR sobre la ganancia y el mínimo sobre los ingresos brutos (1% salvo grandes y principales) */
  const tasaAct = (u, ing) => ing > D.topeAct ? D.irEmpresa : D.rentaAct.find(x => u <= x[0])[1];
  const irAct = (u, ing, min = 1) => Math.max(u * tasaAct(u, ing) / 100, ing * min / 100);
  const brutoDe = liq => { let a = liq, b = liq * 2 + 1000; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (neto(m).neto < liq) a = m; else b = m; } return b; };
  /* Código del Trabajo, art. 45: un mes por año los tres primeros y 20 días desde el cuarto; de uno a cinco meses */
  const indemMeses = m => m > 0 ? Math.min(5, Math.max(1, Math.min(36, m) / 12 + pos(m - 36) / 12 * 20 / 30)) : 0;

  const parse = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const mas = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
  const dias = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const fecha = d => d.toLocaleDateString('es-NI', { day: 'numeric', month: 'long', year: 'numeric' });
  /* Meses completos y la parte del último */
  const mesesEntre = (a, b) => { let m = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth(); if (b.getDate() < a.getDate()) m--; const d = new Date(a.getFullYear(), a.getMonth() + m, a.getDate()); return m + Math.max(0, dias(d, b)) / 30.4375; };
  const antig = m => `${Math.floor(m / 12)} años y ${Math.floor(m % 12)} meses`;
  const pago = (pv, i, k) => i ? pv * i / (1 - Math.pow(1 + i, -k)) : pv / k;
  const pascua = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, j = c >> 2, k = c % 4, m = Math.floor((a + 11 * h) / 319), r = (2 * e + 2 * j - k - h + m + 32) % 7, mes = Math.floor((h - m + r + 90) / 25), dia = (h - m + r + mes + 19) % 32; return new Date(y, mes - 1, dia); };
  /* [fecha, nombre, solo Managua]. El 18 de enero, 2 y 21 de febrero, 30 de mayo y 8 de noviembre son feriados agregados en los últimos años */
  const feriados = y => { const p = pascua(y), f = (m, d, t, l) => [new Date(y, m - 1, d), t, l ? 1 : 0]; return [f(1, 1, 'Año Nuevo'), f(1, 18, 'Natalicio de Rubén Darío'), f(2, 2, 'Virgen de Candelaria'), f(2, 21, 'Día de Sandino'), [mas(p, -3), 'Jueves Santo', 0], [mas(p, -2), 'Viernes Santo', 0], f(5, 1, 'Día del Trabajo'), f(5, 30, 'Día de la Madre'), f(7, 19, 'Día de la Revolución'), f(8, 1, 'Santo Domingo, bajada (solo Managua)', 1), f(8, 10, 'Santo Domingo, subida (solo Managua)', 1), f(9, 14, 'Batalla de San Jacinto'), f(9, 15, 'Independencia'), f(11, 8, 'Feriado nacional del 8 de noviembre'), f(12, 8, 'Inmaculada Concepción'), f(12, 25, 'Navidad')].sort((a, b) => a[0] - b[0]); };

  /* ---------- Armado de las calculadoras ---------- */
  const error = t => ({ error: t });
  /* salida(rótulo, valor, filas, explicación, { f, u, barra, ranking, html }) */
  const salida = (l, v, filas, explicacion, o = {}) => {
    const fs = (filas || []).filter(Boolean).map(f => ({ l: f[0], v: f[1], f: f[2], u: f[3] }));
    if ([v, ...fs.map(f => f.v)].some(x => typeof x === 'number' && !isFinite(x))) return error('Revisá los datos: falta completar algún campo.');
    return { principal: { l, v, f: o.f, u: o.u }, filas: fs, explicacion: [].concat(explicacion).filter(Boolean), barra: o.barra && o.barra.map(([l, v, c]) => ({ l, v, c })), ranking: o.ranking, html: o.html };
  };
  const R = d => C.registrar(Object.assign({ pais: 'ni', actualizado: REVISADO, fuentesTitulo: 'Fuentes' }, d));
  const campo = tipo => (id, label, valor, nota) => ({ id, label, tipo, valor, nota });
  const din = campo('dinero'), pct = campo('pct'), dt = campo('fecha'), txt = campo('texto');
  const num = (id, label, valor, u, nota) => ({ id, label, tipo: 'num', valor, u, nota });
  const op = (id, label, valor, opciones, nota) => ({ id, label, tipo: 'opciones', valor, opciones, nota });
  const siNo = (id, label, valor, nota) => op(id, label, valor || 'no', [['no', 'No'], ['si', 'Sí']], nota);
  const sal = (v = 15000, nota = 'Bruto: antes del INSS y el IR.') => din('sal', 'Salario bruto por mes', v, nota);
  const COR = { a: '#4fc1c6', b: '#e8452c', c: '#f7e463', d: '#8c9bff', e: '#ff9f6b' };
  const primero = h => h.montos[0];

  const proxDia = (dia, meses) => hoy => { for (let k = 0; k < 24; k++) { const f = new Date(hoy.getFullYear(), hoy.getMonth() + k + 1, 0), d = new Date(f.getFullYear(), f.getMonth(), Math.min(dia, f.getDate())); if (meses && !meses.includes(d.getMonth() + 1)) continue; if (d >= hoy) return d; } return null; };

  C.datosPais('ni', {
    datos: D,
    dolar: { local: 'Córdobas', tipos: [], ejemplo: '36.62' },
    temas: 'salario neto, aguinaldo, liquidación, IR, INSS, IVA, cuota fija, jubilación, dólar, canasta básica',
    /* Las generales traen montos en pesos argentinos: 1,000,000 pasa a 25,000 córdobas */
    escalaMontos: 0.025,
    valoresGenerales: {
      'general/interes-compuesto': { tasa: 4 }, 'general/interes-simple': { tasa: 4 }, 'general/prestamo': { tna: 17 }, 'general/plazo-fijo': { tna: 4 },
      'general/conversor-tasas': { tna: 17 }, 'general/inflacion-acumulada': { mensual: 0.3 }, 'general/poder-adquisitivo': { inf: D.inflacion },
      'general/cuotas-o-contado': { inf: 0.3 }, 'general/ahorro-objetivo': { tasa: 4 }, 'general/sistema-aleman': { tna: 8.5 },
      'general/tarjeta-pago-minimo': { tna: 24, iva: 0 }, 'general/recargo-tarjeta': { com: 4, iva: 15 }, 'general/crecimiento-ventas': { inf: D.inflacion }, 'general/ganancia-por-venta': { imp: 15 },
      'general/costo-viaje': { precio: D.regular }, 'general/rendimiento-auto': { precio: D.regular }, 'general/consumo-electrico': { precio: 9.74 }
    },
    ejemplos: ['cuánto me queda si gano 15000 córdobas', 'aguinaldo con un salario de 12000', 'liquidación por despido con 14000', 'IVA de 2500', 'pasar 200 dólares a córdobas', 'pensión del INSS con 1000 semanas'],
    perfiles: {
      empleado: { nombre: 'Trabajo como asalariado', calcs: ['ni/salario-neto', 'ni/aguinaldo', 'ni/vacaciones', 'ni/horas-extra', 'ni/liquidacion', 'ni/ir-del-salario', 'ni/feriado-trabajado'] },
      independiente: { nombre: 'Trabajo por mi cuenta', calcs: ['ni/ir-honorarios', 'ni/inss-facultativo', 'ni/tarifa-freelance', 'ni/empleado-o-independiente', 'ni/iva-mensual'] },
      negocio: { nombre: 'Tengo un negocio', calcs: ['ni/cuota-fija', 'ni/costo-empleado', 'ni/iva', 'ni/impuesto-municipal', 'ni/comision-pos', 'ni/precio-de-venta'] },
      futuro: { nombre: 'Me quiero jubilar', calcs: ['ni/cuando-me-jubilo', 'ni/pension-vejez', 'ni/pension-reducida', 'ni/semanas-cotizadas', 'ni/ahorro-retiro'] },
      casa: { nombre: 'Alquilo o quiero comprar casa', calcs: ['ni/canasta-basica', 'ni/entrar-a-alquilar', 'ni/prestamo-vivienda', 'ni/bono-de-vivienda', 'ni/gastos-compra-casa', 'ni/ibi'] },
      vehiculo: { nombre: 'Tengo carro o moto', calcs: ['ni/gasolina', 'ni/rodamiento', 'ni/costo-viaje', 'ni/multas-de-transito', 'ni/costo-moto'] }
    },
    /* Franja de la portada: novedades con fecha de salida, para que no queden viejas */
    avisos: hoy => [
      ['2027-12-31', `Dólar oficial 2027: sigue fijo en C$${D.dolar}`, 'ni/conversor-dolar.html'],
      ['2027-01-31', 'Matrícula municipal: se paga hasta el 31 de enero', 'ni/matricula-alcaldia.html'],
      ['2027-02-28', 'Los salarios mínimos cambian el 1 de marzo', 'ni/salario-minimo.html'],
      ['2027-03-31', 'IBI: 10% de descuento si pagás hasta el 31 de marzo', 'ni/ibi.html'],
      ['2027-03-31', 'Sticker de rodamiento: hasta el 31 de marzo', 'ni/rodamiento.html']
    ].filter(a => hoy <= parse(a[0])).map(([, texto, url]) => ({ texto, url })),
    vencimientos: [
      { perfiles: ['empleado'], titulo: 'Aguinaldo', detalle: 'Se paga en los primeros 10 días de diciembre.', proxima: proxDia(10, [12]) },
      { perfiles: ['independiente', 'negocio'], titulo: 'IVA y anticipo de IR', detalle: 'Vencen el 15 de cada mes.', proxima: proxDia(15) },
      { perfiles: ['negocio'], titulo: 'Cuota fija', detalle: 'Se paga en los primeros 15 días de cada mes.', proxima: proxDia(15) },
      { perfiles: ['independiente', 'negocio'], titulo: 'Declaración anual de IR', detalle: 'Hasta el último día de febrero.', proxima: proxDia(31, [2]) },
      { perfiles: ['negocio'], titulo: 'Matrícula en la alcaldía', detalle: 'Hasta el 31 de enero.', proxima: proxDia(31, [1]) },
      { perfiles: ['casa'], titulo: 'IBI', detalle: 'Primera mitad hasta el 31 de marzo; segunda, hasta el 30 de junio.', proxima: proxDia(31, [3, 6]) },
      { perfiles: ['vehiculo'], titulo: 'Sticker de rodamiento', detalle: 'Hasta el 31 de marzo.', proxima: proxDia(31, [3]) }
    ],
    util: { $f, n, D, F, REVISADO, entero, pos, franjas, neto, tasaAct, irAct, brutoDe, indemMeses, parse, mas, dias, fecha, mesesEntre, antig, pago, feriados, reciboLuz, error, salida, R, din, pct, dt, txt, num, op, siNo, sal, COR, primero }
  });

  /* ---------- Textos de la interfaz ---------- */
  const ES = C.textos.es;
  C.textos.ni = Object.assign({}, ES, {
    locale: 'es-NI',
    bienvenida: `<h1>Calculadoras de salario, INSS, impuestos y finanzas en Nicaragua</h1>
          <p class="lead">Cifras con fecha y fuente, el resultado explicado en palabras simples y escenarios para comparar antes de decidir.</p>`,
    cats: { jubilacion: 'INSS y jubilación', impuestos: 'Impuestos y DGI', hogar: 'Casa, carro y recibos', utiles: 'Trámites y fechas' },
    menu: z => [['ni/index.html#todas', 'Calculadoras'], ...(z ? [[z.url, z.nombre]] : []), ['ni/perfil.html', 'Mi perfil']],
    pieMenu: [['ni/index.html', 'Calculadoras de Nicaragua'], ['ni/canasta.html', '¿Cuánto subió tu compra?'], ['ni/luz.html', 'Recibo de luz'], ['ni/departamentos.html', 'Mapa de departamentos'], ['como-calculamos.html', 'Cómo calculamos'], ['acerca.html', 'Quiénes somos'], ['contacto.html', 'Contacto'], ['privacidad.html', 'Privacidad y cookies']],
    consejos: Object.assign({}, ES.consejos, {
      impuestos: 'para decisiones importantes consultá con un contador o con la DGI', trabajo: 'ante un despido o un reclamo consultá con el Ministerio del Trabajo o con un abogado laboralista', jubilacion: 'antes de iniciar un trámite confirmá tus semanas y tus datos con el INSS',
      finanzas: 'antes de invertir o endeudarte, revisá las condiciones finales con la entidad', dolar: 'cada banco pone su precio de compra y venta, así que confirmalo antes de cambiar', mercadopago: 'confirmá las comisiones en la aplicación'
    }),
    buscar: (k, z) => `Buscar entre las ${k} calculadoras${z ? ` (y ${z})` : ''}`, buscarEj: 'Ej.: aguinaldo, IR, INSS, dólar, cuota fija…',
    mostrando: () => 'Las de Nicaragua usan reglas y cifras del país. Las de matemática, salud, conversiones y ahorro sirven en cualquier país.'
  });
})();
