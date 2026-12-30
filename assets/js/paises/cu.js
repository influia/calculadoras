/* Cuba: cifras, textos de la interfaz y cuentas que comparten sus calculadoras.
   Las calculadoras están en cu-trabajo.js, cu-pension.js, cu-impuestos.js, cu-negocios.js, cu-dinero.js y cu-vida.js;
   lo que cambia por provincia, en cu-provincias.js. La aduana (cuentas y valores) está en cu-aduana.js.
   Casi todo sale de prensa y guías que citan la norma: los sitios .gob.cu no se pueden consultar desde donde se arma esta página.
   Al actualizar una cifra, cambiar también REVISADO. CADA SEMANA, si se puede: D.cambio. CADA MES: inflación y promedios del dólar.
   ENERO DE 2027: escala de renta (cuando salga la ley en la Gaceta), régimen simplificado, IVA. */
(function () {
  'use strict';
  const C = window.Calc;
  const $f = (x, f) => C.fmt(x, f || 'dinero', 'cu');
  const n = (x, d = 2) => x.toLocaleString('es-CU', { maximumFractionDigits: d });
  const usd = x => $f(x, 'usd');
  const REVISADO = '2026-12-30';

  /* ---------- Cifras vigentes ---------- */
  const D = {
    minimo: 3210, minimoAntes: 2100, medio: 7354,
    /* Sector presupuestado, 44 horas, Resolución 15 de 2026: solo los grupos que se pudieron confirmar */
    escala: { I: 3210, IX: 4755, X: 4985, XIV: 6130, XVI: 6740, XVII: 7045, XIX: 7735, XX: 8115, XXII: 8880, XXIX: 12245, XXX: 13010, XXXII: 14535 },
    noche: [0.60, 1.15], maestria: 440, doctorado: 825,
    /* [desde, % sobre lo que pasa]. El mínimo exento de 2027 está confirmado; los tramos que siguen, todavía no */
    renta: { 2026: [[3260, 3], [9510, 5], [15000, 7.5], [20000, 10], [25000, 15], [30000, 20]], 2027: [[6900, 3], [9510, 5], [15000, 7.5], [20000, 10], [25000, 15], [30000, 20]] },
    rentaAnual: [[82800, 5], [192000, 10], [400000, 15], [600000, 20], [800000, 25], [1050000, 30], [1300000, 35], [1600000, 40], [2000000, 45]],
    dividendos: [[0, 3], [100000, 5], [200000, 10], [350000, 15], [650000, 20]],
    pension: [[0, 100], [14535, 60], [29070, 40], [43605, 20]], pensionTope: 90,
    asistencia: { persona: 4000, max: 15200 },
    /* Pesos por dólar y por euro, 30 de diciembre de 2026: [nombre, si vendes, si compras] */
    cambioDia: '2026-12-30',
    cambio: {
      usd: { informal: ['Calle (promedio de elTOQUE)', 970, 970], cadeca: ['CADECA', 965, 990], banco: ['BPA y BANDEC', 915.32, 952.68], bcc: ['Banco Central, tasa flotante', 934, 934], s2: ['Tasa fija de 120', 120, 120], s1: ['Tasa fija de 24', 24, 24] },
      eur: { informal: ['Calle (promedio de elTOQUE)', 1010, 1010], cadeca: ['CADECA', 1009, 1019], banco: ['BPA y BANDEC', 979.12, 1019.08], bcc: ['Banco Central, tasa flotante', 993.59, 993.59] }
    },
    otras: { cad: ['Dólar canadiense', 648.68], mxn: ['Peso mexicano', 46.91], gbp: ['Libra esterlina', 1189.73], chf: ['Franco suizo', 1076.53], cny: ['Yuan', 140], rub: ['Rublo', 11.39] },
    /* Inflación: cierre de cada año y lo acumulado de 2026 hasta noviembre */
    inflacion: 38.12, inflacionAlimentos: 59.28, inflacionMes: 5.14, precios: { 2021: 77.33, 2022: 39.07, 2023: 31.34, 2024: 24.88, 2025: 14.07, 2026: 36.91 },
    luz: [[100, 0.33], [150, 1.07], [200, 1.43], [250, 2.46], [300, 3], [350, 4], [400, 5], [450, 6], [500, 7], [600, 11.5], [700, 11.81], [1000, 12.31], [1800, 13.5], [2600, 14.75], [3400, 16.13], [4200, 17.44], [5000, 18.75], [Infinity, 25]],
    solar: 90,
    agua: [[3, 1.75], [4.5, 3.5], [6, 5.25], [7.5, 7], [8.5, 10.5], [Infinity, 21]], aguaFija: 7,
    gas: { kg: 35, m3: 4.97 },
    combustible: { b94: ['Gasolina B94', 2], b90: ['Gasolina B90', 1.9], b83: ['Gasolina B83', 1.8], b100: ['Gasolina B100', 2.8], diesel: ['Diésel', 2], especial: ['Diésel especial', 2.2] },
    /* 35 días: precio, GB */
    etecsa: { p120: ['120 pesos: 2 GB', 120, 2], p240: ['240 pesos: 4 GB', 240, 4], p360: ['360 pesos: 6 GB', 360, 6], e3: ['Extra de 3 GB: 3,360 pesos', 3360, 3], e7: ['Extra de 7 GB: 6,720 pesos', 6720, 7], e15: ['Extra de 15 GB: 11,760 pesos', 11760, 15] },
    plazos: { 3: 2, 6: 2.5, 12: 4, 24: 5, 36: 6, 48: 6.25, 60: 6.5, 72: 7 },
    transporte: { moped: ['Ciclomotor', 500], moto: ['Moto', 1000], sidecar: ['Moto con sidecar', 1500], triciclo: ['Triciclo', 2000], auto: ['Automóvil o jeep', 2500], pesado: ['Microbús, ómnibus o camión', 3000] }
  };

  const DC = 'https://www.directoriocubano.info/';
  const F = {
    minimo: { t: 'Directorio Cubano: salario del sector presupuestado y escala corregida', url: DC + 'cuba/cuba-salario-sector-presupuestado-3210-cup-escala-corregida/' },
    gaceta: { t: 'Gaceta Oficial: normas del salario mínimo (copia de CiberCuba)', url: 'https://www.cibercuba.com/s/gacetaoficial/pdf/goc-2026-es8_0.pdf' },
    codigo: { t: 'Código de Trabajo, Ley 189 de 2026 (copia de CiberCuba)', url: 'https://www.cibercuba.com/s/gacetaoficial/ley-189-de-2026-de-asamblea-nacional-del-poder-popular' },
    vacaciones: { t: 'Finiquito Justo: el método del 9.09%', url: 'https://finiquitojusto.com/?p=3470' },
    derechos: { t: 'Finiquito Justo: derechos laborales en Cuba', url: 'https://finiquitojusto.com/derechos-laborales/derechos-laborales-en-cuba/' },
    renta: { t: 'Directorio Cubano: escala del impuesto sobre ingresos personales', url: DC + 'panorama/aclaran-sobre-nueva-escala-del-impuesto-sobre-ingresos-personales-en-cuba/' },
    reforma: { t: 'Directorio Cubano: qué cambia en los impuestos de 2027', url: DC + 'noticias/economia/reforma-tributaria-cuba-ley-113-iva/' },
    reformaT: { t: 'elTOQUE: Cuba cambia sus impuestos para 2027', url: 'https://eltoque.com/cuba-cambia-sus-impuestos-para-2027' },
    noEstatal: { t: 'Directorio Cubano: el sector no estatal en 2027', url: DC + 'noticias/economia/sector-no-estatal-cuba-presupuesto-2027-actualizacion-20261219/' },
    presupuesto: { t: 'CiberCuba: Ley 181, presupuesto e impuestos de 2026', url: 'https://en.cibercuba.com/noticias/2026-01-02-u1-e209363-s27061-nid317728-presupuesto-2026-cuba-ley-181-consolida-sistema' },
    mipymes: { t: 'Directorio Cubano: los impuestos de las mipymes', url: DC + 'panorama/asi-seran-los-impuestos-para-las-mipymes-en-cuba/' },
    segSocial: { t: 'Directorio Cubano: nuevas reglas de la seguridad social', url: DC + '?p=160358' },
    pension: { t: 'Periódico Cubano: cómo se calculan las pensiones desde noviembre de 2026', url: 'https://www.periodicocubano.com/jubilacion-en-cuba-regimen-cambiara-el-calculo-de-las-pensiones-desde-el-25-de-noviembre/' },
    ley105: { t: 'Ley 105 de Seguridad Social (OIT)', url: 'https://www.ilo.org/dyn/travail/docs/1312/Ley%20No.105-2008.pdf' },
    issa: { t: 'AISS: la seguridad social de Cuba', url: 'https://www.issa.int/sites/default/files/documents/2026-09/Cuba.pdf' },
    enfermedad: { t: 'Finiquito Justo: incapacidad temporal en Cuba', url: 'https://finiquitojusto.com/derechos-laborales/incapacidad-temporal-cuba/' },
    maternidad: { t: 'Finiquito Justo: licencia de maternidad en Cuba', url: 'https://finiquitojusto.com/derechos-laborales/licencia-maternidad-cuba/' },
    maternidad15: { t: 'OnCuba: la prestación social llega a los 15 meses', url: 'https://oncubanews.com/cuba/gobierno-cubano-aumenta-de-12-a-15-meses-la-prestacion-social-por-maternidad' },
    asistencia: { t: 'Directorio Cubano: ayudas sociales y pagos de 2027', url: DC + 'cuba/cuba-anuncia-aumento-de-las-ayudas-sociales-y-nuevos-pagos-a-trabajadores-en-2027/' },
    casa: { t: 'Directorio Cubano: comprar o vender una casa en 2026', url: DC + 'cuba/comprar-vender-casa-cuba-impuestos-gastos-2026/' },
    aduanaNueva: { t: 'Directorio Cubano: normas de Aduana desde el 12 de octubre de 2026', url: DC + 'cuba/que-cambia-desde-hoy-aduana-cuba-nuevas-normas-12-octubre-2026/' },
    aduanaEnvios: { t: 'Directorio Cubano: aranceles de envíos paso a paso', url: DC + 'panorama/como-calcular-los-aranceles-de-aduana-para-envios-a-cuba-paso-a-paso/' },
    aduanaTabla: { t: 'DimeCuba: límites y valores para viajeros', url: 'https://www.dimecuba.com/revista/noticias-cuba/aduana-de-cuba-2026-tabla-de-limites-y-valores-para-viajeros/' },
    aduanaEquipaje: { t: 'CubaFull: guía de equipaje y aranceles', url: 'https://www.cubafull.com/aduana-cuba' },
    aduanaLista: { t: 'D-Cuba: tarifas y listado de precios de Aduana', url: 'https://d-cuba.com/aduana-de-cuba' },
    cambio: { t: 'Directorio Cubano: tasas oficiales e informales', url: DC + 'cuba/tasa-de-cambio-hoy-en-cuba-valores-oficiales-y-referencias-del-mercado-informal/' },
    toque: { t: 'elTOQUE: tasa representativa del mercado informal, 30/12/2026', url: 'https://eltoque.com/tasas-de-cambio-de-moneda-en-cuba-hoy' },
    cambioMes: { t: 'CiberCuba: promedios del dólar por mes', url: 'https://www.cibercuba.com/s/latasa/historico/2026-11' },
    inflacion: { t: 'Directorio Cubano: inflación de noviembre de 2026', url: DC + 'cuba/inflacion-cuba-noviembre-2026-cerdo-arroz/' },
    inflacion24: { t: 'Swissinfo: la inflación de 2024 y los años anteriores', url: 'https://www.swissinfo.ch/spa/cuba-cerr%C3%B3-2024-con-la-inflaci%C3%B3n-interanual-oficial-en-el-24%2C88-%25/88742385' },
    remesas: { t: 'Directorio Cubano: remesas en dólares por CADECA', url: DC + 'cuba/envios-de-dinero-a-cuba-y-familiares-cobran-en-dolares-la-nueva-modalidad-de-remesas-con-cadeca/' },
    remesaUSA: { t: 'Ria: el impuesto de 1% a las remesas', url: 'https://www.riamoneytransfer.com/es/blog/como-funciona-nuevo-impuesto-remesas/' },
    plazos: { t: 'Directorio Cubano: tasas de los depósitos a plazo', url: DC + 'panorama/banco-cubano-sugiere-a-sus-clientes-invertir-por-sus-tasas-de-interes-atractivas/' },
    plazos27: { t: 'Directorio Cubano: Cuba cambiará las tasas de interés', url: DC + 'panorama/cuba-cambiara-las-tasas-de-interes-para-estimular-el-ahorro-en-pesos-cubanos/' },
    luz: { t: 'Directorio Cubano: tarifa eléctrica por tramos', url: DC + 'calcular-la-tarifa-electrica' },
    solar: { t: 'Directorio Cubano: 90 pesos por kWh de energía renovable', url: DC + 'acontecer/cuba-pagara-90-pesos-por-cada-kwh-de-energia-renovable-entregado-a-la-red-electrica/' },
    combustible: { t: 'Directorio Cubano: precios del combustible de CIMEX', url: DC + '?p=139035' },
    gas: { t: 'CubaNet: la balita de gas a 350 pesos', url: 'https://www.cubanet.org/gobierno-cubano-sube-a-350-pesos-la-balita-de-gas-y-anuncia-cobros-en-dolares/' },
    gasM: { t: 'Directorio Cubano: tarifa del gas manufacturado', url: DC + 'actualidad/nueva-tarifa-gas-manufacturado-cuba/' },
    agua: { t: 'Guerrillero: las tarifas del agua', url: 'https://www.guerrillero.cu/aclaraciones-sobre-las-nuevas-tarifas-del-agua' },
    etecsa: { t: 'Directorio Cubano: planes de internet, voz y SMS', url: DC + 'acontecer/estos-son-los-nuevos-planes-de-internet-voz-y-sms-en-cuba-con-etecsa/' },
    pasaporte: { t: 'Directorio Cubano: precio del pasaporte en Cuba', url: DC + 'tramites/precio-pasaporte-cubano-cuba/' },
    pasaporteExt: { t: 'Directorio Cubano: precio del pasaporte en el exterior', url: DC + 'cuba/nuevos-precios-pasaporte-cubano-octubre-2026/' },
    salarios: { t: 'Directorio Cubano: salario medio por provincia, abril de 2025', url: DC + 'panorama/salario-medio-en-cuba-provincia-por-provincia-para-que-alcanza/' },
    poblacion: { t: 'Directorio Cubano: población de Cuba según la ONEI', url: DC + 'actualidad/la-crisis-vacia-cuba-la-poblacion-cae-a-minimos-historicos-segun-la-onei/' }
  };

  /* ---------- Cuentas compartidas ---------- */
  const entero = x => Math.max(0, Math.floor(x || 0)), pos = x => Math.max(0, x || 0);
  /* Suma por tramos: cada porcentaje se cobra solo sobre la parte que cae en su tramo. tabla: [[desde, %]…] */
  const porTramos = (x, tabla) => tabla.reduce((t, [d, p], i) => t + pos(Math.min(x, (tabla[i + 1] || [Infinity])[0]) - d) * p / 100, 0);
  /* Igual, para tarifas de consumo: [[hasta, precio]…] */
  const porConsumo = (x, tabla) => tabla.reduce((t, [h, p], i) => t + pos(Math.min(x, h) - (i ? tabla[i - 1][0] : 0)) * p, 0);
  const contribucion = s => Math.min(s, 15000) * 0.05 + pos(s - 15000) * 0.10;
  const renta = (s, y) => porTramos(s, D.renta[y || 2027]);
  const neto = (s, y) => { const c = contribucion(s), r = renta(s, y); return { c, r, t: s - c - r }; };
  const brutoDe = x => { let a = x, b = x * 2 + 50; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (neto(m).t < x) a = m; else b = m; } return b; };
  const luz = k => porConsumo(k, D.luz), tramoLuz = k => D.luz.find(x => k <= x[0]);
  const TASAS = Object.entries(D.cambio.usd).map(([k, x]) => [k, x[0]]), TASAS_LIBRES = TASAS.filter(x => !/^s/.test(x[0]));

  const parse = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const mas = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
  const masMeses = (d, k) => { const x = new Date(d.getFullYear(), d.getMonth() + k, 1); return new Date(x.getFullYear(), x.getMonth(), Math.min(d.getDate(), new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate())); };
  const dias = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const fecha = d => d.toLocaleDateString('es-CU', { day: 'numeric', month: 'long', year: 'numeric' });
  const pago = (pv, i, k) => i ? pv * i / (1 - Math.pow(1 + i, -k)) : pv / k;
  const mensual = t => pos(t) / 1200;
  const pascua = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, j = c >> 2, k = c % 4, m = Math.floor((a + 11 * h) / 319), r = (2 * e + 2 * j - k - h + m + 32) % 7, mes = Math.floor((h - m + r + 90) / 25), dia = (h - m + r + mes + 19) % 32; return new Date(y, mes - 1, dia); };
  const feriados = y => { const f = (m, d) => new Date(y, m, d); return [[f(0, 1), 'Triunfo de la Revolución'], [f(0, 2), 'Día de la Victoria'], [mas(pascua(y), -2), 'Viernes Santo'], [f(4, 1), 'Día de los Trabajadores'], [f(6, 25), 'Víspera del 26 de julio'], [f(6, 26), 'Día de la Rebeldía Nacional'], [f(6, 27), 'Festejos por el 26 de julio'], [f(9, 10), 'Inicio de las Guerras de Independencia'], [f(11, 25), 'Navidad'], [f(11, 31), 'Fin de año']]; };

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
  const R = d => C.registrar(Object.assign({ pais: 'cu', actualizado: REVISADO, fuentesTitulo: 'Fuentes' }, d, d.desdeTexto && { desdeTexto: h => sinNulos(d.desdeTexto(h)) }));
  const campo = tipo => (id, label, valor, nota) => ({ id, label, tipo, valor, nota });
  const din = campo('dinero'), pct = campo('pct'), dt = campo('fecha');
  const num = (id, label, valor, u, nota) => ({ id, label, tipo: 'num', valor, u, nota });
  const dol = (id, label, valor, nota) => num(id, label, valor, 'USD', nota);
  const op = (id, label, valor, opciones, nota) => ({ id, label, tipo: 'opciones', valor, opciones, nota });
  const siNo = (id, label, valor, nota) => op(id, label, valor || 'no', [['no', 'No'], ['si', 'Sí']], nota);
  /* El precio del dólar se puede cambiar en todas: esta es la última tasa que cargamos */
  const tasa = (id = 'k', label = 'Pesos por dólar') => din(id, label, D.cambio.usd.informal[1], 'Promedio de la calle del 30 de diciembre, según elTOQUE. Pon el tuyo.');
  const COR = { a: '#4fc1c6', b: '#e8452c', c: '#f7e463', d: '#8c9bff', e: '#ff9f6b' };
  const primero = h => h.montos[0];
  const proxDia = (dia, meses) => hoy => { for (let k = 0; k < 24; k++) { const d = new Date(hoy.getFullYear(), hoy.getMonth() + k, dia); if (meses && !meses.includes(d.getMonth() + 1)) continue; if (d >= hoy) return d; } return null; };

  C.datosPais('cu', {
    datos: D,
    dolar: { local: 'Pesos', tipos: [], ejemplo: '970' }, // se escribe a mano: hay varias tasas
    temas: 'salario, impuestos, jubilación, dólar, remesa, aduana, luz, vacaciones, cuenta propia',
    escalaMontos: 0.01,
    valoresGenerales: {
      'general/interes-compuesto': { tasa: 4 }, 'general/interes-simple': { tasa: 4 }, 'general/prestamo': { tna: 7 }, 'general/plazo-fijo': { tna: 4 },
      'general/conversor-tasas': { tna: 7 }, 'general/inflacion-acumulada': { mensual: 4 }, 'general/poder-adquisitivo': { inf: 38 },
      'general/cuotas-o-contado': { inf: 4 }, 'general/ahorro-objetivo': { tasa: 4 }, 'general/sistema-aleman': { tna: 7 },
      'general/tarjeta-pago-minimo': { tna: 10, iva: 0 }, 'general/recargo-tarjeta': { com: 3, iva: 0 }, 'general/crecimiento-ventas': { inf: 38 }, 'general/ganancia-por-venta': { imp: 10 },
      'general/costo-viaje': { precio: 1940 }, 'general/rendimiento-auto': { precio: 1940 }, 'general/consumo-electrico': { precio: 2.46 }
    },
    ejemplos: ['cuánto me queda de 7000 de salario', 'cuántos pesos son 100 dólares', 'recibo de luz de 280 kWh', 'aduana por 300 dólares', 'cuánto me toca de vacaciones ganando 6000', 'jubilación con 35 años de trabajo'],
    perfiles: {
      empleado: { nombre: 'Trabajo para el Estado o una empresa', calcs: ['cu/salario-neto', 'cu/vacaciones', 'cu/salario-minimo', 'cu/feriado-trabajado', 'cu/ahorro-impuestos-2027', 'cu/salario-en-dolares'] },
      cuentapropia: { nombre: 'Trabajo por cuenta propia', calcs: ['cu/impuestos-cuenta-propia', 'cu/seguridad-social-cuenta-propia', 'cu/declaracion-anual', 'cu/precio-con-dolar'] },
      negocio: { nombre: 'Tengo una mipyme', calcs: ['cu/ganancia-mipyme', 'cu/costo-empleado', 'cu/dividendos-mipyme', 'cu/reponer-mercancia'] },
      futuro: { nombre: 'Me quiero jubilar', calcs: ['cu/cuando-me-jubilo', 'cu/pension', 'cu/promedio-para-pension', 'cu/esperar-para-jubilarme'] },
      jubilado: { nombre: 'Estoy jubilado', calcs: ['cu/salario-en-dolares', 'cu/recibo-de-luz', 'cu/inflacion', 'cu/asistencia-social'] },
      exterior: { nombre: 'Mando dinero o paquetes a Cuba', calcs: ['cu/remesa', 'cu/remesa-o-combo', 'cu/aduana-envio', 'cu/aduana-equipaje', 'cu/pasaporte'] },
      familia: { nombre: 'Espero un hijo', calcs: ['cu/licencia-maternidad', 'cu/prestacion-social-maternidad', 'cu/compra-del-mes', 'cu/asistencia-social'] }
    },
    /* Franja de la portada: novedades con fecha de salida, para que no queden viejas */
    avisos: hoy => [
      ['2027-04-30', 'Desde enero no pagas impuesto por los primeros 6,900 pesos de salario', 'cu/ahorro-impuestos-2027.html'],
      ['2027-04-30', 'La declaración de 2026 se presenta hasta el 30 de abril', 'cu/descuento-pronto-pago.html'],
      ['2027-12-31', 'Feriados de 2027: fechas y fines de semana largos', 'cu/feriados.html'],
      ['2027-09-30', 'El impuesto de vehículos de 2027 se paga hasta el 30 de septiembre', 'cu/impuesto-transporte-terrestre.html']
    ].filter(a => hoy <= parse(a[0])).map(([, texto, url]) => ({ texto, url })),
    vencimientos: [
      { perfiles: ['cuentapropia', 'negocio'], titulo: 'Descuento de 5% en la declaración anual', detalle: 'Pagando hasta el 28 de febrero.', proxima: proxDia(28, [2]) },
      { perfiles: ['cuentapropia', 'negocio'], titulo: 'Declaración anual de ingresos personales', detalle: 'Hasta el 30 de abril.', proxima: proxDia(30, [4]) },
      { perfiles: ['cuentapropia', 'negocio', 'empleado'], titulo: 'Impuesto de vehículos', detalle: 'Hasta el 30 de septiembre, si tienes uno.', proxima: proxDia(30, [9]) }
    ],
    util: { $f, n, usd, D, F, REVISADO, entero, pos, porTramos, porConsumo, contribucion, renta, neto, brutoDe, luz, tramoLuz, TASAS, TASAS_LIBRES, parse, mas, masMeses, dias, fecha, pago, mensual, feriados, error, salida, R, din, pct, dt, num, dol, op, siNo, tasa, COR, primero }
  });

  /* ---------- Textos de la interfaz ---------- */
  const ES = C.textos.es;
  C.textos.cu = Object.assign({}, ES, {
    locale: 'es-CU',
    bienvenida: `<h1>Calculadoras de salario, dólar, aduana e impuestos en Cuba</h1>
          <p class="lead">Cifras con fecha y fuente, el resultado explicado en palabras simples y escenarios para comparar antes de decidir.</p>`,
    cats: { jubilacion: 'Jubilación y ayudas', impuestos: 'Impuestos y aduana', hogar: 'Casa, luz y transporte', utiles: 'Trámites y fechas', dolar: 'Dólar y remesas' },
    menu: z => [['cu/index.html#todas', 'Calculadoras'], ...(z ? [[z.url, z.nombre]] : []), ['cu/perfil.html', 'Mi perfil']],
    pieMenu: [['cu/index.html', 'Calculadoras de Cuba'], ['cu/provincias.html', 'Mapa de provincias'], ['como-calculamos.html', 'Cómo calculamos'], ['acerca.html', 'Quiénes somos'], ['contacto.html', 'Contacto'], ['privacidad.html', 'Privacidad y cookies']],
    consejos: Object.assign({}, ES.consejos, {
      impuestos: 'para decisiones importantes confirma el monto con la ONAT o con la Aduana', trabajo: 'ante un reclamo consulta con el sindicato, la Oficina Municipal de Trabajo o un abogado', jubilacion: 'antes de iniciar un trámite confirma tus años de servicio con tu entidad o la filial del INASS',
      finanzas: 'antes de decidir, revisa las condiciones en tu banco', negocios: 'compara los números con los de tu negocio antes de decidir', hogar: 'confirma los valores finales antes de pagar', dolar: 'el precio cambia todos los días: confírmalo antes de cambiar', otro: 'confirma los datos en la institución antes de decidir'
    }),
    completar: 'Completa los datos para ver el resultado.', revisar: 'Revisa los datos.',
    armarPerfil: '<a href="perfil.html">Arma tu perfil</a> y te mostramos solo lo que te sirve, con tus próximos vencimientos.',
    preguntale: 'Pregúntale a la calculadora', sinResultados: 'No hay calculadoras con ese nombre. Prueba con otra palabra.', noEntendi: t => `No entendí bien. Prueba nombrando el tema: ${t}…`,
    perfil: Object.assign({}, ES.perfil, { bajada: 'Marca lo que eres y armamos tu tablero: las calculadoras que te sirven y tus próximos vencimientos. Se guarda solo en este navegador, no se envía a ningún lado.', nota: 'Fechas generales: confírmalas en el organismo oficial.', elegi: 'Elige al menos un perfil arriba.', vacio: 'Todavía no eliges un perfil.' }),
    buscar: (k, z) => `Buscar entre las ${k} calculadoras${z ? ` (y ${z})` : ''}`, buscarEj: 'Ej.: salario, dólar, aduana, luz, jubilación…',
    mostrando: () => 'Las de Cuba usan reglas y cifras cubanas. Las de matemática, salud, conversiones y ahorro sirven en cualquier país.'
  });
})();
