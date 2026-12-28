/* España: cifras oficiales y calculadoras de trabajo y nómina.
   Al actualizar una cifra, cambia también REVISADO. El resto está en es-pensiones.js, es-impuestos.js,
   es-negocios.js, es-finanzas.js y es-casa.js; lo que depende de la comunidad, en es-comunidades-datos.js y es-comunidades.js.
   ENERO: Orden de cotización, leyes de presupuestos autonómicas y calendario laboral. */
(function () {
  'use strict';
  const C = window.Calc;
  const $f = (n, f) => C.fmt(n, f || 'dinero', 'es');
  const n = (x, d = 2) => x.toLocaleString('es-ES', { maximumFractionDigits: d });
  const REVISADO = '2026-12-28';

  /* ---------- Cifras vigentes ---------- */
  const D = {
    /* RD 1013/2026: salario mínimo de 2027 */
    smi: 1286, smiAnual: 18004, smiHogarHora: 10.06,
    iprem: 600,
    /* RDL 46/2026: cotización de 2027. Tipos en tanto por uno */
    ss: { max: 5340.90, min: 1500.30, cc: 0.047, desempleo: 0.0155, desempleoTemp: 0.016, fp: 0.001, mei: 0.0017,
      empresa: { cc: 0.236, desempleo: 0.055, desempleoTemp: 0.067, fogasa: 0.002, fp: 0.006, mei: 0.0083 },
      /* cuota de solidaridad por el sueldo que pasa de la base máxima: [hasta × base, trabajador, empresa] */
      solidaridad: [[0.10, 0.0023, 0.0115], [0.50, 0.0025, 0.0125], [Infinity, 0.0029, 0.0146]] },
    /* Cotización de 2026, para la Renta 2026 */
    ss26: { max: 5101.20, tipo: 0.065, solidaridad: [[0.10, 0.0019], [0.50, 0.0021], [Infinity, 0.0024]] },
    /* Retenciones de 2027 (Reglamento del IRPF, RDL 38/2026) */
    escala: [[12450, 0.19], [20200, 0.24], [35200, 0.30], [60000, 0.37], [300000, 0.45], [Infinity, 0.47]],
    ahorro: [[6000, 0.19], [50000, 0.21], [200000, 0.23], [300000, 0.27], [Infinity, 0.30]],
    minimos: { personal: 5550, m65: 1150, m75: 1400, hijos: [2400, 2700, 4000, 4500], menor3: 2800 },
    /* Límites sin retención según la situación familiar y los hijos (0, 1, 2 o más) */
    exentos: { sola: [15876, 17644, 18694], conyuge: [17197, 18130, 19262], resto: [15876, 16342, 16867] },
    minoracion: { hasta: 18004, max: 1033.58, factor: 0.2 },
    ipc12: 4, irav: 2.32, euribor: 3.314, interesLegal: 3.25, demoraTributaria: 4.0625, demoraComercial: 10.40
  };

  const boe = id => 'https://www.boe.es/buscar/act.php?id=' + id;
  const F = {
    smi: { t: 'RD 1013/2026: salario mínimo de 2027 (resumen de Cuatrecasas)', url: 'https://www.cuatrecasas.com/es/spain/laboral/art/aprobado-smi-2027' },
    ss: { t: 'Bases y tipos de cotización de 2027 (SuperContable)', url: 'https://www.supercontable.com/boletin/H/articulos/Nuevas_bases_cotizacion_que_debe_calcular_nominas_2027.html' },
    ssMax: { t: 'Base máxima, MEI y solidaridad de 2027', url: 'https://gclex.es/base-maxima-de-cotizacion-2027/' },
    ret: { t: 'Reglamento del IRPF, retenciones (BOE)', url: boe('BOE-A-2007-6820') },
    rdl38: { t: 'RDL 38/2026: IRPF y salario mínimo de 2027', url: 'https://www.autonomospymes.com/real-decreto-ley-38-2026-irpf-smi' },
    irpf: { t: 'Ley 35/2006 del IRPF (BOE)', url: boe('BOE-A-2006-20764') },
    et: { t: 'Estatuto de los Trabajadores (BOE)', url: boe('BOE-A-2015-11430') },
    lgss: { t: 'Ley General de la Seguridad Social (BOE)', url: boe('BOE-A-2015-11724') },
    hogar: { t: 'Cotización de empleadas de hogar en 2027', url: 'https://www.empleo.digital/blog/2026-12-15-cotizacion-empleada-hogar-2027' },
    rdHogar: { t: 'RD 1620/2011 del servicio del hogar (BOE)', url: boe('BOE-A-2011-17975') },
    lec: { t: 'Ley de Enjuiciamiento Civil, art. 607 (BOE)', url: boe('BOE-A-2000-323') },
    subsidio: { t: 'Límite de rentas del subsidio en 2027', url: 'https://www.economiafinanzas.com/el-sepe-elevara-en-2027-a-96450-euros-el-limite-de-rentas-para-el-subsidio-por-desempleo/' }
  };

  /* ---------- Cuentas compartidas ---------- */
  /* Suma por tramos: [[hasta, tipo], …] */
  const porTramos = (v, t) => { let s = 0, de = 0; for (const [hasta, a] of t) { if (v <= de) break; s += (Math.min(v, hasta) - de) * a; de = hasta; } return s; };
  const solidaridad = (mes, max, tabla, i) => porTramos(Math.max(0, mes - max) / max, tabla.map(x => [x[0], x[i]])) * max;
  /* Cuota mensual del trabajador para un bruto mensual con pagas prorrateadas */
  function cotiza(mes, temporal) {
    const b = Math.min(mes, D.ss.max), s = D.ss;
    const cc = b * s.cc, des = b * (temporal ? s.desempleoTemp : s.desempleo), fp = b * s.fp, mei = b * s.mei, sol = solidaridad(mes, s.max, s.solidaridad, 1);
    return { base: b, cc, des, fp, mei, sol, total: cc + des + fp + mei + sol };
  }
  function cotizaEmpresa(mes, temporal, at) {
    const b = Math.min(mes, D.ss.max), e = D.ss.empresa;
    const cc = b * e.cc, des = b * (temporal ? e.desempleoTemp : e.desempleo), otros = b * (e.fogasa + e.fp), mei = b * e.mei, acc = b * at / 100, sol = solidaridad(mes, D.ss.max, D.ss.solidaridad, 2);
    return { cc, des, otros, mei, acc, sol, total: cc + des + otros + mei + acc + sol };
  }
  /* Reducción por rendimientos del trabajo (art. 20 de la Ley del IRPF) */
  const reduccionTrabajo = r => r <= 14852 ? 7302 : r <= 17673.52 ? 7302 - 1.75 * (r - 14852) : r <= 19747.5 ? 2364.34 - 1.14 * (r - 17673.52) : 0;
  /* Mínimo personal y familiar. mitad: los hijos se reparten entre los dos progenitores */
  function minimo(o) {
    const m = D.minimos, h = Math.max(0, Math.floor(o.hijos || 0)), p = Math.min(h, Math.max(0, Math.floor(o.menores3 || 0)));
    let hijos = 0; for (let i = 0; i < h; i++) hijos += m.hijos[Math.min(i, 3)];
    hijos = (hijos + p * m.menor3) * (o.mitad ? 0.5 : 1);
    return { personal: m.personal + (o.edad >= 65 ? m.m65 : 0) + (o.edad >= 75 ? m.m75 : 0), hijos };
  }
  /* Tipo de retención de una nómina o de una pensión: { bruto, ss, situacion, hijos, menores3, mitad, edad, pension, corto } */
  function retencion(o) {
    const h = Math.min(2, Math.floor(o.hijos || 0)), extra = (o.pension ? 600 : 0) + (o.hijos > 2 ? 600 : 0);
    const exento = D.exentos[o.situacion || 'resto'][h] + (o.pension ? 600 : 0);
    const previo = Math.max(0, o.bruto - (o.ss || 0)), red = Math.max(0, reduccionTrabajo(previo));
    const base = Math.max(0, previo - 2000 - red - extra), m = minimo(o), min = m.personal + m.hijos;
    let cuota = 0;
    if (o.bruto > exento) {
      cuota = Math.max(0, porTramos(base, D.escala) - porTramos(min, D.escala));
      const q = D.minoracion;
      if (!o.pension) cuota = Math.max(0, cuota - Math.max(0, o.bruto <= q.hasta ? q.max : q.max - q.factor * (o.bruto - q.hasta)));
      cuota = Math.min(cuota, 0.43 * (o.bruto - exento));
    }
    let tipo = o.bruto > 0 ? Math.floor(cuota / o.bruto * 1e4 + 1e-9) / 100 : 0;
    if (o.corto) tipo = Math.max(2, tipo);
    return { tipo, cuota: o.bruto * tipo / 100, base, min, red, exento };
  }
  function neto(o) {
    const c = cotiza(o.bruto / 12, o.temporal), ss = c.total * 12, r = retencion(Object.assign({}, o, { ss }));
    return { c, ss, r, irpf: r.cuota, neto: o.bruto - ss - r.cuota };
  }
  function brutoPara(netoAnual, o) { let a = 0, b = netoAnual * 2.2 + 5000; for (let i = 0; i < 70; i++) { const m = (a + b) / 2; if (neto(Object.assign({}, o, { bruto: m })).neto < netoAnual) a = m; else b = m; } return b; }

  const entero = x => Math.max(0, Math.floor(x || 0));
  const leerFecha = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const mas = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
  const masMeses = (d, k) => { const r = new Date(d.getFullYear(), d.getMonth() + k, 1), fin = new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate(); return new Date(r.getFullYear(), r.getMonth(), Math.min(d.getDate(), fin)); };
  const dias = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const fecha = d => d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  const mesesEntre = (a, b) => { let m = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth(); if (b.getDate() < a.getDate()) m--; return m; };
  const anosMeses = m => { const a = Math.floor(m / 12), r = Math.round(m % 12); return [a ? `${a} año${a > 1 ? 's' : ''}` : '', r ? `${r} mes${r > 1 ? 'es' : ''}` : ''].filter(Boolean).join(' y ') || '0 meses'; };
  /* Cuota de un préstamo (sistema francés) y lo que se puede pedir con una cuota */
  const cuota = (pv, i, k) => i ? pv * i / (1 - Math.pow(1 + i, -k)) : pv / k;
  const capital = (c, i, k) => i ? c * (1 - Math.pow(1 + i, -k)) / i : c * k;
  function tipoDe(pv, c, k) { let a = 0, b = 1; for (let j = 0; j < 80; j++) { const m = (a + b) / 2; if (cuota(pv, m, k) > c) b = m; else a = m; } return a; }

  /* ---------- Montaje de las calculadoras ---------- */
  const fila = f => Array.isArray(f) ? { l: f[0], v: f[1], f: f[2], u: f[3] } : f;
  const error = t => ({ error: t });
  /* salida(rótulo, valor, filas, explicación, { f, u, barra, ranking }) */
  const salida = (l, v, filas, explicacion, o = {}) => {
    const fs = (filas || []).filter(Boolean).map(fila);
    if ([v, ...fs.map(f => f.v)].some(x => typeof x === 'number' && !isFinite(x))) return error('Revisa los datos: falta rellenar algún campo.');
    return { principal: { l, v, f: o.f, u: o.u }, filas: fs, explicacion: [].concat(explicacion).filter(Boolean), barra: o.barra && o.barra.map(([l, v, c]) => ({ l, v, c })), ranking: o.ranking };
  };
  const R = d => C.registrar(Object.assign({ pais: 'es', actualizado: REVISADO }, d));
  const din = (id, label, valor, nota) => ({ id, label, tipo: 'dinero', valor, nota });
  const num = (id, label, valor, u, nota) => ({ id, label, tipo: 'num', valor, u, nota });
  const pct = (id, label, valor, nota) => ({ id, label, tipo: 'pct', valor, nota });
  const op = (id, label, valor, opciones, nota) => ({ id, label, tipo: 'opciones', valor, opciones, nota });
  const dt = (id, label, valor, nota) => ({ id, label, tipo: 'fecha', valor, nota });
  const siNo = (id, label, valor, nota) => op(id, label, valor || 'no', [['no', 'No'], ['si', 'Sí']], nota);
  const COR = { a: '#4fc1c6', b: '#e8452c', c: '#f7e463', d: '#8c9bff', e: '#ff9f6b' };
  const proxDia = (dia, meses) => hoy => { for (let k = 0; k < 24; k++) { const d = new Date(hoy.getFullYear(), hoy.getMonth() + k, dia); if (meses && !meses.includes(d.getMonth())) continue; if (d >= hoy) return d; } return null; };

  C.datosPais('es', {
    datos: D,
    temas: 'nómina, finiquito, hipoteca, IRPF, paro, jubilación, autónomos',
    ejemplos: ['cuánto cobro neto con 30000 euros', 'finiquito con sueldo de 1800', 'hipoteca de 180 mil a 30 años', 'cuánto me queda de paro con 1700', 'cuota de autónomos con 1500 al mes', 'IVA de 250 euros'],
    perfiles: {
      asalariado: { nombre: 'Trabajo por cuenta ajena', calcs: ['es/sueldo-neto', 'es/retencion-irpf', 'es/finiquito', 'es/indemnizacion-despido', 'es/vacaciones', 'es/baja-medica', 'es/renta-2026'] },
      paro: { nombre: 'Estoy en paro', calcs: ['es/paro', 'es/subsidio-desempleo', 'es/ingreso-minimo-vital', 'es/tarifa-plana-autonomos', 'es/comparar-ofertas'] },
      autonomo: { nombre: 'Soy autónomo', calcs: ['es/cuota-autonomos', 'es/factura-autonomo', 'es/iva-trimestral-303', 'es/modelo-130', 'es/neto-autonomo', 'es/precio-hora-autonomo'] },
      empresa: { nombre: 'Tengo una empresa', calcs: ['es/impuesto-sociedades', 'es/coste-trabajador', 'es/iva-trimestral-303', 'es/precio-venta-margen', 'es/interes-demora-facturas'] },
      jubilado: { nombre: 'Soy pensionista', calcs: ['es/subida-pension', 'es/pension-neta', 'es/bono-social-luz', 'es/brecha-genero-pension'] },
      futuro: { nombre: 'Quiero jubilarme', calcs: ['es/edad-jubilacion', 'es/pension-jubilacion', 'es/jubilacion-anticipada', 'es/jubilacion-demorada', 'es/ahorro-jubilacion'] },
      vivienda: { nombre: 'Quiero comprar o alquilar', calcs: ['es/hipoteca', 'es/cuanta-hipoteca', 'es/gastos-compra-vivienda', 'es/alquilar-o-comprar', 'es/subida-alquiler', 'es/deduccion-alquiler'] },
      familia: { nombre: 'Tengo hijos', calcs: ['es/permiso-nacimiento', 'es/deduccion-maternidad', 'es/reduccion-jornada', 'es/minimos-familiares', 'es/ingreso-minimo-vital'] }
    },
    notaVencimientos: 'Fechas generales. Si el último día es sábado, domingo o festivo, el plazo pasa al siguiente día hábil.',
    vencimientos: [
      { perfiles: ['autonomo', 'empresa'], titulo: 'IVA y pagos a cuenta del trimestre', detalle: 'Modelos 303, 130, 111 y 115 de los tres primeros trimestres, hasta el día 20.', proxima: proxDia(20, [3, 6, 9]) },
      { perfiles: ['autonomo', 'empresa'], titulo: 'IVA y pagos a cuenta del cuarto trimestre', detalle: 'Modelos 303, 390 y 130, hasta el 30 de enero.', proxima: proxDia(30, [0]) },
      { perfiles: ['empresa'], titulo: 'Impuesto sobre Sociedades', detalle: 'Modelo 200 si el ejercicio coincide con el año natural.', proxima: proxDia(25, [6]) },
      { perfiles: ['empresa'], titulo: 'Pago fraccionado de Sociedades', detalle: 'Modelo 202.', proxima: proxDia(20, [3, 9, 11]) },
      { perfiles: ['asalariado', 'autonomo', 'jubilado', 'paro', 'familia'], titulo: 'Declaración de la Renta 2026', detalle: 'La campaña suele acabar el 30 de junio. Con domiciliación, unos días antes.', proxima: proxDia(30, [5]) }
    ],
    avisos: hoy => [
      [new Date(2027, 1, 28), `Salario mínimo de 2027: ${$f(D.smi)} al mes en 14 pagas`, 'es/salario-minimo.html'],
      [new Date(2027, 1, 28), 'Las pensiones contributivas suben un 3,5 % en 2027', 'es/subida-pension.html'],
      [new Date(2027, 0, 15), `Euríbor de noviembre: ${n(D.euribor, 3)} %`, 'es/hipoteca-variable.html'],
      [new Date(2027, 0, 31), 'Bono social de la luz: los descuentos actuales acaban el 31 de enero', 'es/bono-social-luz.html']
    ].filter(a => hoy <= a[0]).map(a => ({ texto: a[1], url: a[2] })),
    util: { $f, n, D, F, boe, porTramos, cotiza, cotizaEmpresa, reduccionTrabajo, minimo, retencion, neto, brutoPara, entero, leerFecha, mas, masMeses, dias, fecha, mesesEntre, anosMeses, cuota, capital, tipoDe, salida, error, R, din, num, pct, op, dt, siNo, COR, REVISADO }
  });

  /* ==================== TRABAJO Y NÓMINA ==================== */
  const T = d => R(Object.assign({ cat: 'trabajo' }, d));
  const PAGAS = op('pagas', 'Pagas al año', '14', [['12', '12 pagas (extras prorrateadas)'], ['14', '14 pagas']]);
  const SITUACION = op('situacion', 'Situación familiar', 'resto', [['resto', 'Soltero sin hijos, o casado y los dos trabajáis'], ['conyuge', 'Cónyuge a cargo que gana menos de 1.500 € al año'], ['sola', 'Familia monoparental con hijos a cargo']]);
  const FAMILIA = [SITUACION, num('hijos', 'Hijos menores de 25 años', 0), num('menores3', 'De ellos, menores de 3 años', 0)];
  const CONTRATO = op('contrato', 'Contrato', 'fijo', [['fijo', 'Indefinido'], ['temporal', 'Temporal']]);
  const familia = v => ({ situacion: v.situacion === 'sola' && !entero(v.hijos) ? 'resto' : v.situacion, hijos: entero(v.hijos), menores3: entero(v.menores3), mitad: v.situacion !== 'sola', temporal: v.contrato === 'temporal' });
  /* Un importe pequeño escrito en una pregunta es mensual */
  const aAnual = h => h.montos[0] ? (h.montos[0] < 9000 && h.montos[0] > 300 ? h.montos[0] * 14 : h.montos[0]) : undefined;
  const aMes = h => h.montos[0] ? (h.montos[0] > 9000 ? h.montos[0] / 12 : h.montos[0]) : undefined;
  const notaForal = 'Navarra, Álava, Bizkaia y Gipuzkoa tienen sus propias tablas de retención. Esta cuenta vale para el resto de España.';

  T({
    id: 'sueldo-neto', prioridad: -5, titulo: 'Calculadora de sueldo neto 2027', corto: 'Lo que te ingresan cada mes después de Seguridad Social e IRPF.',
    desc: 'Pasa tu salario bruto anual a neto mensual con las cotizaciones y las retenciones de IRPF de 2027, en 12 o 14 pagas.',
    fuentes: [F.ss, F.ret, F.rdl38],
    campos: [din('bruto', 'Salario bruto anual', 26000), PAGAS, ...FAMILIA, CONTRATO],
    calcular(v) {
      if (!(v.bruto > 0)) return error('Escribe tu salario bruto anual.');
      const x = neto(Object.assign({ bruto: v.bruto }, familia(v))), p = +v.pagas, ret = x.r.tipo / 100;
      const mes = p === 14 ? v.bruto / 14 * (1 - ret) - x.c.total : x.neto / 12, extra = v.bruto / 14 * (1 - ret);
      return salida('Sueldo neto al mes', mes, [p === 14 && ['Cada paga extra', extra], ['Neto al año', x.neto], ['Seguridad Social, al año', -x.ss], [`IRPF retenido (${n(x.r.tipo)} %)`, -x.irpf], ['Neto repartido en 12 meses', x.neto / 12]],
        [`De cada 100 € brutos te quedan ${n(x.neto / v.bruto * 100, 1)} €.`, p === 14 && 'En las pagas extra no se descuenta Seguridad Social, porque ya se ha descontado repartida en los doce meses.', notaForal],
        { barra: [['Neto', x.neto, COR.a], ['Seguridad Social', x.ss, COR.c], ['IRPF', x.irpf, COR.b]] });
    },
    claves: [/neto/, /nomina/, /sueldo|salario/, /me queda|cobro/], desdeTexto: h => ({ bruto: aAnual(h), hijos: h.hijos || undefined })
  });

  T({
    id: 'neto-a-bruto', prioridad: 2, titulo: 'De neto a bruto: qué salario pedir', corto: 'El bruto anual que necesitas para cobrar un neto concreto.',
    desc: 'Escribe lo que quieres cobrar limpio al mes y calcula el salario bruto anual que tienes que negociar en 2027.',
    fuentes: [F.ss, F.ret],
    campos: [din('neto', 'Neto que quieres al mes', 1800), op('pagas', 'Repartido en', '12', [['12', '12 pagas'], ['14', '14 pagas iguales de media']]), ...FAMILIA, CONTRATO],
    calcular(v) {
      if (!(v.neto > 0)) return error('Escribe el neto que quieres cobrar.');
      const o = familia(v), b = brutoPara(v.neto * +v.pagas, o), x = neto(Object.assign({ bruto: b }, o));
      return salida('Salario bruto anual', b, [['Bruto al mes en 12 pagas', b / 12], ['Bruto al mes en 14 pagas', b / 14], ['Seguridad Social, al año', -x.ss], [`IRPF (${n(x.r.tipo)} %)`, -x.irpf], ['Neto al año', x.neto]],
        [`Para llevarte ${$f(v.neto * +v.pagas)} limpios al año tienes que pedir unos ${$f(Math.ceil(b / 100) * 100, 'entero')} € brutos.`, notaForal]);
    },
    claves: [/(neto|limpio).*(bruto|pedir)|bruto.*netos?\b/, /que bruto|cuanto pedir/], desdeTexto: h => ({ neto: aMes(h) })
  });

  T({
    id: 'retencion-irpf', titulo: 'Retención de IRPF en la nómina 2027', corto: 'El porcentaje que te tiene que descontar la empresa.',
    desc: 'Calcula el tipo de retención de IRPF de tu nómina en 2027 según tu sueldo, tus hijos, tu edad y tu situación familiar.',
    fuentes: [F.ret, F.rdl38, F.irpf],
    campos: [din('bruto', 'Salario bruto anual', 25000), ...FAMILIA, num('edad', 'Tu edad', 40, 'años'), siNo('corto', '¿Contrato de menos de un año?')],
    calcular(v) {
      if (!(v.bruto > 0)) return error('Escribe tu salario bruto anual.');
      const x = neto(Object.assign({ bruto: v.bruto }, familia(v), { edad: v.edad, corto: v.corto === 'si' })), r = x.r;
      return salida('Tipo de retención', r.tipo, [['Retención al año', r.cuota], ['Retención media al mes (12 meses)', r.cuota / 12], ['Seguridad Social que se resta', x.ss], ['Reducción por trabajo', r.red], ['Base para calcular el tipo', r.base], ['Mínimo personal y familiar', r.min], ['Sin retención hasta', r.exento]],
        [r.tipo === 0 ? 'Con estos datos no te corresponde retención. Puedes pedir una mayor a la empresa si no quieres pagar en la Renta.' : 'Es la cuenta que hace la empresa en enero. Si cambian tu sueldo o tu familia durante el año, tiene que recalcularla.', 'La retención es un adelanto: el impuesto definitivo se ajusta en la declaración de la Renta.', notaForal], { f: 'pct' });
    },
    claves: [/retencion/, /me retienen/], desdeTexto: h => ({ bruto: aAnual(h), hijos: h.hijos || undefined })
  });

  T({
    id: 'cotizacion-seguridad-social', prioridad: -1, titulo: 'Cotización a la Seguridad Social 2027', corto: 'Lo que pagáis tú y tu empresa cada mes.',
    desc: 'Desglosa la cotización de tu nómina en 2027: contingencias comunes, desempleo, formación, MEI y cuota de solidaridad.',
    fuentes: [F.ss, F.ssMax, F.lgss],
    campos: [din('bruto', 'Salario bruto anual', 26000), CONTRATO, pct('at', 'Accidentes de trabajo (empresa)', 1.5, 'Depende de la actividad. En oficinas es el 1,5 %.')],
    calcular(v) {
      if (!(v.bruto > 0)) return error('Escribe tu salario bruto anual.');
      const t = v.contrato === 'temporal', c = cotiza(v.bruto / 12, t), e = cotizaEmpresa(v.bruto / 12, t, v.at || 0);
      return salida('Tu cotización al mes', c.total, [['Base de cotización', c.base], ['Contingencias comunes (4,70 %)', c.cc], [`Desempleo (${t ? '1,60' : '1,55'} %)`, c.des], ['Formación (0,10 %)', c.fp], ['MEI (0,17 %)', c.mei], c.sol > 0 && ['Cuota de solidaridad', c.sol], ['Lo que paga la empresa', e.total], ['Total que recibe la Seguridad Social', c.total + e.total]],
        [v.bruto / 12 > D.ss.max ? `Tu sueldo pasa de la base máxima de ${$f(D.ss.max)} al mes. Por el exceso solo se paga la cuota de solidaridad, que no aumenta tu pensión.` : `La base es tu bruto anual entre doce. El máximo en 2027 es de ${$f(D.ss.max)} al mes.`, 'La orden de cotización de 2027 se publica en enero o febrero y puede ajustar algún importe.'],
        { barra: [['Tú', c.total, COR.a], ['Empresa', e.total, COR.e]] });
    },
    claves: [/cotiza/, /seguridad social/, /\bmei\b/], desdeTexto: h => ({ bruto: aAnual(h) })
  });

  T({
    id: 'coste-trabajador', titulo: 'Coste de un trabajador para la empresa', corto: 'El sueldo bruto más todo lo que cotiza la empresa.',
    desc: 'Calcula cuánto cuesta contratar a una persona en España en 2027: salario bruto, cotizaciones de la empresa y coste por hora.',
    fuentes: [F.ss, F.lgss],
    campos: [din('bruto', 'Salario bruto anual', 22000), CONTRATO, pct('at', 'Accidentes de trabajo', 1.5, 'Según la actividad: de 1,5 % en oficinas a más de 6 % en construcción.'), num('horas', 'Horas de trabajo al año', 1780, 'h')],
    calcular(v) {
      if (!(v.bruto > 0)) return error('Escribe el salario bruto anual.');
      const e = cotizaEmpresa(v.bruto / 12, v.contrato === 'temporal', v.at || 0), t = e.total * 12, x = neto({ bruto: v.bruto, temporal: v.contrato === 'temporal' });
      return salida('Coste total al año', v.bruto + t, [['Coste al mes', (v.bruto + t) / 12], ['Contingencias comunes (23,60 %)', e.cc * 12], ['Desempleo', e.des * 12], ['FOGASA y formación', e.otros * 12], ['MEI (0,83 %)', e.mei * 12], ['Accidentes de trabajo', e.acc * 12], e.sol > 0 && ['Cuota de solidaridad', e.sol * 12], v.horas > 0 && ['Coste por hora trabajada', (v.bruto + t) / v.horas], ['Neto que recibe el trabajador', x.neto]],
        `Por cada 100 € de sueldo bruto, la empresa paga ${n(t / v.bruto * 100, 1)} € más en cotizaciones. No incluye bonificaciones ni la indemnización por fin de contrato.`,
        { barra: [['Neto del trabajador', x.neto, COR.a], ['IRPF', x.irpf, COR.b], ['Cotizaciones', x.ss + t, COR.c]] });
    },
    claves: [/coste.*(trabajador|empleado|contratar)/, /contratar/], desdeTexto: h => ({ bruto: aAnual(h) })
  });

  T({
    id: 'salario-minimo', titulo: 'Salario mínimo 2027 (SMI)', corto: 'El SMI según tu jornada, en 12 o 14 pagas, y el neto.',
    desc: `Salario mínimo interprofesional de 2027: ${$f(1286)} al mes en 14 pagas. Calcula lo que te toca a jornada parcial y lo que cobras neto.`,
    fuentes: [F.smi, F.rdl38],
    campos: [num('horas', 'Horas de trabajo a la semana', 40, 'h'), num('completa', 'Jornada completa en tu convenio', 40, 'h'), PAGAS, din('sueldo', 'Tu bruto anual, para compararlo (opcional)', '')],
    calcular(v) {
      if (!(v.horas > 0 && v.completa > 0)) return error('Escribe las horas de trabajo.');
      const k = Math.min(1, v.horas / v.completa), a = D.smiAnual * k, x = neto({ bruto: a }), p = +v.pagas;
      return salida('Salario mínimo bruto al mes', a / p, [['Bruto al año', a], ['Neto al año', x.neto], ['Neto repartido en 12 meses', x.neto / 12], ['Subida frente a 2026', (D.smiAnual - 17094) * k], v.sueldo > 0 && [v.sueldo >= a ? 'Cobras por encima del mínimo' : 'Te falta para llegar al mínimo', Math.abs(v.sueldo - a)]],
        [k < 1 ? `Trabajas el ${n(k * 100, 1)} % de la jornada, así que te corresponde esa parte del salario mínimo.` : 'A jornada completa nadie puede cobrar menos de esta cantidad.', 'Con el salario mínimo y sin otras rentas no hay retención de IRPF por regla general.', 'Tu convenio puede fijar un sueldo mayor.']);
    },
    claves: [/salario minimo/, /\bsmi\b/], desdeTexto: h => ({ horas: h.horas })
  });

  T({
    id: 'pagas-extra', titulo: 'Calculadora de pagas extra', corto: 'Cuánto cobras en junio y Navidad si no llevas el año entero.',
    desc: 'Calcula el importe bruto y neto de la paga extra según los meses trabajados, y la prorrata mensual si la cobras repartida.',
    fuentes: [F.et, F.ret],
    campos: [din('bruto', 'Salario bruto anual (con extras)', 25200), op('devengo', 'La paga se genera en', '6', [['6', 'Seis meses (semestral)'], ['12', 'Doce meses (anual)']]), num('meses', 'Meses trabajados en ese periodo', 6)],
    calcular(v) {
      if (!(v.bruto > 0)) return error('Escribe tu salario bruto anual.');
      const paga = v.bruto / 14, k = Math.min(1, (v.meses || 0) / +v.devengo), x = neto({ bruto: v.bruto }), b = paga * k;
      return salida('Paga extra bruta', b, [['Paga completa', paga], ['Parte que has generado', k * 100, 'pct'], [`IRPF (${n(x.r.tipo)} %)`, -b * x.r.tipo / 100], ['Paga extra neta', b * (1 - x.r.tipo / 100)], ['Si la cobras prorrateada, cada mes', paga * 2 / 12]],
        ['En la paga extra solo se descuenta IRPF. La Seguridad Social ya se cotiza repartida en los doce meses.', 'El convenio dice si la paga se genera en seis o en doce meses.']);
    },
    claves: [/paga(s)? extra/, /paga de (navidad|verano)/], desdeTexto: h => ({ bruto: aAnual(h), meses: h.meses || undefined })
  });

  /* Parte de las pagas extra generada en una fecha: semestral (enero-junio y julio-diciembre) o anual */
  const extrasPendientes = (d, inicio, tipo) => {
    if (tipo === '12') return 0;
    const parte = desde => { const de = inicio > desde ? inicio : desde; return Math.max(0, dias(de, d) + 1); };
    if (tipo === 'semestral') { const s = new Date(d.getFullYear(), d.getMonth() < 6 ? 0 : 6, 1), fin = new Date(d.getFullYear(), d.getMonth() < 6 ? 6 : 12, 1); return parte(s) / dias(s, fin); }
    const n0 = new Date(d.getFullYear(), 0, 1), jul = new Date(d.getMonth() < 6 ? d.getFullYear() - 1 : d.getFullYear(), 6, 1);
    return parte(n0) / 365 + parte(jul) / 365;
  };
  T({
    id: 'finiquito', prioridad: 1, titulo: 'Calculadora de finiquito', corto: 'Días del mes, vacaciones sin disfrutar y pagas extra al irte.',
    desc: 'Calcula el finiquito al terminar tu contrato: salario pendiente, vacaciones no disfrutadas y parte proporcional de las pagas extra.',
    fuentes: [F.et],
    campos: [din('bruto', 'Salario bruto anual', 24000), dt('inicio', 'Primer día en la empresa', '2023-03-01'), dt('fin', 'Último día de trabajo', '2027-01-20'), num('vac', 'Días de vacaciones ya disfrutados este año', 0, 'días', 'Contados como días naturales.'), op('pagas', 'Pagas extra', 'semestral', [['semestral', 'Dos pagas de devengo semestral'], ['anual', 'Dos pagas de devengo anual'], ['12', 'Prorrateadas cada mes']])],
    calcular(v) {
      const a = leerFecha(v.inicio), b = leerFecha(v.fin);
      if (!a || !b || b < a) return error('Revisa las fechas: el último día tiene que ser posterior al primero.');
      if (!(v.bruto > 0)) return error('Escribe tu salario bruto anual.');
      const p = v.pagas === '12' ? 12 : 14, mes = v.bruto / p, uno = new Date(b.getFullYear(), b.getMonth(), 1), diasMes = dias(a > uno ? a : uno, b) + 1, finMes = mas(b, 1).getDate() === 1;
      const salario = finMes && diasMes >= 28 ? mes : mes / 30 * Math.min(30, diasMes);
      const ene = new Date(b.getFullYear(), 0, 1), gen = 30 * (dias(a > ene ? a : ene, b) + 1) / 365, pend = gen - (v.vac || 0), vac = pend * v.bruto / 365, ex = extrasPendientes(b, a, v.pagas) * mes;
      return salida('Finiquito bruto', salario + vac + ex, [['Salario de los días del mes', salario], ['Vacaciones generadas', gen, 'num', 'días'], [pend >= 0 ? 'Vacaciones sin disfrutar' : 'Vacaciones disfrutadas de más', vac], v.pagas !== '12' && ['Parte de las pagas extra', ex]],
        ['Sobre esta cantidad se descuentan Seguridad Social e IRPF.', 'El finiquito se cobra siempre, también si te vas tú. La indemnización es aparte y solo existe en algunos casos: despido, fin de un contrato temporal o fin de obra.', 'Puedes firmarlo poniendo «no conforme» si no estás de acuerdo.'],
        { barra: [['Salario', Math.max(0, salario), COR.a], ['Vacaciones', Math.max(0, vac), COR.c], ['Pagas extra', ex, COR.d]].filter(x => x[1] > 0) });
    },
    claves: [/finiquito/, /me voy de la empresa|baja voluntaria/], desdeTexto: h => ({ bruto: aAnual(h) })
  });

  /* Indemnización: días por año con prorrateo por meses (la fracción de mes cuenta entera) */
  const mesesServicio = (a, b) => { const d = mas(b, 1), m = mesesEntre(a, d); return masMeses(a, m) < d ? m + 1 : m; };
  T({
    id: 'indemnizacion-despido', prioridad: 1, titulo: 'Indemnización por despido', corto: 'Improcedente, objetivo o disciplinario: lo que te corresponde.',
    desc: 'Calcula la indemnización por despido improcedente (33 días por año, 45 antes de 2012), objetivo o colectivo (20 días) con sus topes.',
    fuentes: [F.et, F.irpf],
    campos: [op('tipo', 'Tipo de despido', 'improcedente', [['improcedente', 'Improcedente'], ['objetivo', 'Objetivo o colectivo (ERE)'], ['disciplinario', 'Disciplinario procedente']]), din('bruto', 'Salario bruto anual (con extras)', 26000), dt('inicio', 'Primer día en la empresa', '2018-05-01'), dt('fin', 'Fecha del despido', '2027-01-15')],
    calcular(v) {
      const a = leerFecha(v.inicio), b = leerFecha(v.fin);
      if (!a || !b || b < a) return error('Revisa las fechas: el despido tiene que ser posterior al inicio.');
      if (!(v.bruto > 0)) return error('Escribe tu salario bruto anual.');
      const dia = v.bruto / 365, reforma = new Date(2012, 1, 12), meses = mesesServicio(a, b);
      if (v.tipo === 'disciplinario') return salida('Indemnización', 0, [['Antigüedad', anosMeses(meses), 'texto'], ['Salario por día', dia]], ['El despido disciplinario procedente no da indemnización, solo finiquito. Sí da derecho a paro.', 'Si un juez lo declara improcedente, te corresponden 33 días por año.']);
      let total, tope, antes = 0, texto;
      if (v.tipo === 'objetivo') { const d = 20 / 12 * meses; tope = 360; total = Math.min(d, tope); texto = 'Son 20 días de salario por año, con un máximo de 12 mensualidades. La empresa debe avisar con 15 días o pagarlos.'; }
      else {
        const m1 = a < reforma ? mesesServicio(a, b < reforma ? mas(reforma, -1) > b ? b : mas(reforma, -1) : mas(reforma, -1)) : 0, m2 = b >= reforma ? mesesServicio(a < reforma ? reforma : a, b) : 0;
        antes = 45 / 12 * m1; const despues = 33 / 12 * m2;
        tope = antes > 720 ? Math.min(antes, 1260) : 720;
        total = Math.min(antes + despues, tope);
        texto = 'Son 33 días de salario por año, con un máximo de 24 mensualidades. Lo trabajado antes del 12 de febrero de 2012 cuenta a 45 días.';
      }
      const imp = total * dia;
      return salida('Indemnización', imp, [['Antigüedad que cuenta', anosMeses(meses), 'texto'], ['Salario por día', dia], ['Días de indemnización', total, 'num', 'días'], antes > 0 && ['De ellos, anteriores a 2012', antes, 'num', 'días'], ['Máximo legal', tope * dia], imp > 180000 && ['Parte que paga IRPF', imp - 180000]],
        [texto, imp <= 180000 ? 'La indemnización legal no paga IRPF hasta 180.000 €.' : 'Lo que pasa de 180.000 € tributa en el IRPF.', 'Tienes 20 días hábiles para reclamar desde el despido.', 'El finiquito va aparte.']);
    },
    claves: [/indemnizacion/, /despid/, /me echaron|me han echado/], desdeTexto: h => ({ bruto: aAnual(h) })
  });

  T({
    id: 'fin-contrato-temporal', titulo: 'Indemnización por fin de contrato temporal', corto: '12 días por año trabajado.',
    desc: 'Calcula la indemnización de 12 días por año al acabar un contrato temporal por circunstancias de la producción.',
    fuentes: [F.et],
    campos: [din('bruto', 'Salario bruto anual (con extras)', 19600), dt('inicio', 'Inicio del contrato', '2026-07-01'), dt('fin', 'Fin del contrato', '2026-12-31'), siNo('sust', '¿Es por sustitución o formativo?')],
    calcular(v) {
      const a = leerFecha(v.inicio), b = leerFecha(v.fin);
      if (!a || !b || b < a || !(v.bruto > 0)) return error('Revisa las fechas y el salario.');
      const m = mesesServicio(a, b), d = v.sust === 'si' ? 0 : m, dia = v.bruto / 365;
      return salida('Indemnización', d * dia, [['Meses trabajados', m, 'entero'], ['Días de indemnización', d, 'num', 'días'], ['Salario por día', dia]],
        v.sust === 'si' ? 'Los contratos de sustitución y los formativos terminan sin esta indemnización. Sí te corresponde el finiquito.' : 'Son 12 días por año, es decir, un día de salario por cada mes trabajado. Se suma al finiquito.');
    },
    claves: [/fin de contrato/, /contrato temporal/], desdeTexto: h => ({ bruto: aAnual(h) })
  });

  T({
    id: 'vacaciones', titulo: 'Calculadora de vacaciones', corto: 'Días que has generado y lo que valen si no los disfrutas.',
    desc: 'Calcula cuántos días de vacaciones has generado este año, cuántos te quedan y su valor en dinero si termina el contrato.',
    fuentes: [F.et],
    campos: [dt('inicio', 'Desde (inicio del año o del contrato)', '2027-01-01'), dt('fin', 'Hasta', '2027-06-30'), op('cuenta', 'Tu convenio los cuenta en', '30', [['30', '30 días naturales al año'], ['22', '22 días laborables al año'], ['23', '23 días laborables al año']]), num('usados', 'Días ya disfrutados', 0), din('bruto', 'Salario bruto anual', 24000)],
    calcular(v) {
      const a = leerFecha(v.inicio), b = leerFecha(v.fin);
      if (!a || !b || b < a) return error('Revisa las fechas.');
      const t = +v.cuenta, g = t * Math.min(1, (dias(a, b) + 1) / 365), q = g - (v.usados || 0), valor = v.bruto / 365 * 30 / t;
      return salida('Días que te quedan', q, [['Días generados', g, 'num', 'días'], ['Días disfrutados', v.usados || 0, 'num', 'días'], v.bruto > 0 && ['Valor de cada día', valor], v.bruto > 0 && ['Valor de los días pendientes', q * valor]],
        ['El mínimo legal son 30 días naturales por año trabajado, unos 2,5 al mes. Cuentan igual a tiempo parcial.', 'No se pueden cambiar por dinero, salvo que acabe el contrato.'], { f: 'num', u: 'días' });
    },
    claves: [/vacaciones/], desdeTexto: h => ({ bruto: aAnual(h) })
  });

  T({
    id: 'precio-hora', prioridad: -1, titulo: 'Cuánto cobro por hora', corto: 'Tu salario anual convertido a precio por hora.',
    desc: 'Convierte tu salario anual en precio por hora bruto y neto según tu jornada, y al revés.',
    fuentes: [F.et, F.smi],
    campos: [din('bruto', 'Salario bruto anual', 24000), num('horas', 'Horas al año según convenio', 1780, 'h', 'A 40 horas por semana el máximo legal es de 1.826.'), num('extra', 'Recargo de la hora extra', 0, '%', 'Solo si lo dice tu convenio.')],
    calcular(v) {
      if (!(v.bruto > 0 && v.horas > 0)) return error('Escribe tu salario y las horas al año.');
      const x = neto({ bruto: v.bruto }), h = v.bruto / v.horas;
      return salida('Hora de trabajo, en bruto', h, [['Hora de trabajo, en neto', x.neto / v.horas], ['Una jornada de 8 horas', h * 8], ['Hora extra', h * (1 + (v.extra || 0) / 100)], ['Salario mínimo por hora con esas horas', D.smiAnual / v.horas]],
        'Se divide el salario anual, con las pagas extra, entre las horas que trabajas de verdad en el año. Las vacaciones y los festivos ya están descontados de esas horas.');
    },
    claves: [/por hora|precio.*hora|hora extra/], desdeTexto: h => ({ bruto: aAnual(h) })
  });

  T({
    id: 'horas-extra', titulo: 'Calculadora de horas extra', corto: 'Lo que deben pagarte y si pasas del máximo legal.',
    desc: 'Calcula el pago de tus horas extra, lo que se descuenta y cuántas te quedan hasta el límite de 80 al año.',
    fuentes: [F.et, F.ss],
    campos: [din('bruto', 'Salario bruto anual', 24000), num('horas', 'Horas al año según convenio', 1780, 'h'), num('extras', 'Horas extra hechas este mes', 8, 'h'), pct('recargo', 'Recargo del convenio', 25, 'Por ley no hay recargo mínimo: valen al menos como la hora normal.'), num('ano', 'Horas extra acumuladas en el año', 20, 'h')],
    calcular(v) {
      if (!(v.bruto > 0 && v.horas > 0)) return error('Escribe tu salario y las horas al año.');
      const h = v.bruto / v.horas * (1 + (v.recargo || 0) / 100), t = h * (v.extras || 0), x = neto({ bruto: v.bruto }), ss = t * 0.047 + t * 0.0172, ir = t * x.r.tipo / 100, q = 80 - (v.ano || 0) - (v.extras || 0);
      return salida('Horas extra, en bruto', t, [['Cada hora extra', h], ['Seguridad Social', -ss], [`IRPF (${n(x.r.tipo)} %)`, -ir], ['Neto', t - ss - ir], [q >= 0 ? 'Te quedan hasta el máximo anual' : 'Pasas del máximo anual en', Math.abs(q), 'num', 'h']],
        ['El máximo son 80 horas extra al año. No cuentan las que se compensan con descanso en los cuatro meses siguientes.', 'Son voluntarias, salvo pacto o fuerza mayor. Un sueldo más alto puede subir tu retención de IRPF a final de año.']);
    },
    claves: [/horas? extra/], desdeTexto: h => ({ extras: h.horas })
  });

  T({
    id: 'subida-salarial', titulo: 'Subida de sueldo frente a la inflación', corto: 'Si tu aumento te hace ganar o perder poder de compra.',
    desc: 'Calcula tu nuevo sueldo bruto y neto después de una subida, y si ganas o pierdes poder adquisitivo con la inflación.',
    fuentes: [{ t: 'INE: IPC', url: 'https://www.ine.es/prensa/ipc_tabla.htm' }, F.ret],
    campos: [din('bruto', 'Salario bruto anual actual', 25000), pct('subida', 'Subida', 3), pct('ipc', 'Inflación del periodo', D.ipc12, 'IPC interanual de noviembre de 2026: 4 %.')],
    calcular(v) {
      if (!(v.bruto > 0)) return error('Escribe tu salario.');
      const b = v.bruto * (1 + (v.subida || 0) / 100), x = neto({ bruto: v.bruto }), y = neto({ bruto: b }), real = ((1 + (v.subida || 0) / 100) / (1 + (v.ipc || 0) / 100) - 1) * 100;
      return salida('Nuevo salario bruto', b, [['Aumento bruto al año', b - v.bruto], ['Aumento neto al año', y.neto - x.neto], ['Aumento neto al mes (12 meses)', (y.neto - x.neto) / 12], [real >= 0 ? 'Poder de compra que ganas' : 'Poder de compra que pierdes', Math.abs(real), 'pct'], ['Bruto que necesitas para no perder', v.bruto * (1 + (v.ipc || 0) / 100)]],
        real >= 0 ? 'Tu sueldo sube más que los precios.' : 'Tu sueldo sube menos que los precios: cobras más euros, pero compras menos cosas.');
    },
    claves: [/subida|aumento.*(sueldo|salario)|subir.*(sueldo|salario)/], desdeTexto: h => ({ bruto: aAnual(h), subida: h.pct || undefined })
  });

  T({
    id: 'reduccion-jornada', titulo: 'Reducción de jornada', corto: 'Cuánto baja tu nómina si trabajas menos horas.',
    desc: 'Calcula tu nuevo sueldo neto con una reducción de jornada por cuidado de hijos o familiares, entre un octavo y la mitad.',
    fuentes: [F.et, F.lgss],
    campos: [din('bruto', 'Salario bruto anual actual', 26000), num('horas', 'Horas a la semana ahora', 40, 'h'), num('nuevas', 'Horas a la semana con reducción', 30, 'h'), ...FAMILIA],
    calcular(v) {
      if (!(v.bruto > 0 && v.horas > 0 && v.nuevas > 0) || v.nuevas > v.horas) return error('Revisa las horas: las nuevas tienen que ser menos que las actuales.');
      const k = v.nuevas / v.horas, o = familia(v), x = neto(Object.assign({ bruto: v.bruto }, o)), y = neto(Object.assign({ bruto: v.bruto * k }, o)), red = (1 - k) * 100;
      return salida('Nuevo neto al mes (12 meses)', y.neto / 12, [['Antes', x.neto / 12], ['Dejas de cobrar al mes', (x.neto - y.neto) / 12], ['Nuevo bruto anual', v.bruto * k], ['Reducción', red, 'pct'], ['Horas libres al mes', (v.horas - v.nuevas) * 52 / 12, 'num', 'h']],
        ['El neto baja menos que las horas, porque con menos sueldo también baja el IRPF.', red < 12.5 || red > 50 ? 'Por cuidado de un hijo menor de 12 años la reducción tiene que estar entre un octavo (12,5 %) y la mitad de la jornada. Fuera de eso, hay que pactarla.' : 'Por cuidado de un hijo menor de 12 años tienes derecho a esta reducción.', 'Durante la reducción por cuidado de hijos, la Seguridad Social cuenta tu cotización como si trabajaras a jornada completa para algunas prestaciones.']);
    },
    claves: [/reduccion de jornada|reducir.*jornada|media jornada/], desdeTexto: h => ({ bruto: aAnual(h), nuevas: h.horas })
  });

  T({
    id: 'baja-medica', titulo: 'Cuánto cobro de baja médica', corto: 'Enfermedad común o accidente laboral, día a día.',
    desc: 'Calcula cuánto cobras durante una baja: 60 % del día 4 al 20 y 75 % desde el 21 en enfermedad común, 75 % en accidente de trabajo.',
    fuentes: [F.lgss],
    campos: [op('causa', 'Motivo de la baja', 'comun', [['comun', 'Enfermedad común o accidente no laboral'], ['laboral', 'Accidente de trabajo o enfermedad profesional']]), din('base', 'Base de cotización del mes anterior', 2000, 'Está al pie de tu nómina.'), num('dias', 'Días de baja', 30, 'días'), pct('mejora', 'Tu convenio completa hasta el', 0, 'Déjalo en 0 si no mejora la prestación.')],
    calcular(v) {
      const d = entero(v.dias), b = Math.min(v.base, D.ss.max) / 30;
      if (!(v.base > 0 && d > 0)) return error('Escribe tu base de cotización y los días de baja.');
      const t = (de, a) => Math.max(0, Math.min(d, a) - de + 1);
      const com = v.causa === 'comun', p60 = com ? t(4, 20) * b * 0.6 : 0, p75 = (com ? t(21, 9999) : d) * b * 0.75, ley = p60 + p75, total = Math.max(ley, b * d * (v.mejora || 0) / 100);
      return salida('Cobras en total, en bruto', total, [['Base por día', b], com && ['Días 1 a 3 sin cobrar', Math.min(3, d), 'entero', 'días'], com && ['Días al 60 %', t(4, 20), 'entero', 'días'], ['Días al 75 %', com ? t(21, 9999) : d, 'entero', 'días'], ['Habrías cobrado trabajando', b * d], ['Pierdes', b * d - total], total > ley && ['Lo que añade el convenio', total - ley]],
        com ? 'En una enfermedad común los tres primeros días no se cobran, salvo que tu convenio los pague. Del 4 al 15 paga la empresa y desde el 16, la Seguridad Social o la mutua.' : 'En un accidente de trabajo cobras el 75 % desde el día siguiente a la baja. El día del accidente lo paga entero la empresa.');
    },
    claves: [/\bbaja\b/, /incapacidad temporal/, /enferm/], desdeTexto: h => ({ base: aMes(h), dias: h.dias || undefined })
  });

  T({
    id: 'permiso-nacimiento', titulo: 'Permiso por nacimiento: semanas y cuánto cobras', corto: '19 semanas por progenitor, 32 si es monoparental.',
    desc: 'Calcula las fechas del permiso por nacimiento y cuidado de menor, las semanas que tienes y lo que cobras de la Seguridad Social.',
    fuentes: [F.et, F.lgss],
    campos: [dt('nace', 'Fecha del nacimiento', '2027-02-15'), op('fam', 'Tipo de familia', 'dos', [['dos', 'Dos progenitores'], ['mono', 'Monoparental']]), din('base', 'Base de cotización del mes anterior', 2100), num('multi', 'Bebés', 1)],
    calcular(v) {
      const d = leerFecha(v.nace); if (!d || !(v.base > 0)) return error('Escribe la fecha y tu base de cotización.');
      const mono = v.fam === 'mono', extra = Math.max(0, entero(v.multi) - 1) * (mono ? 2 : 1), sem = (mono ? 32 : 19) + extra, larga = mono ? 4 : 2, dia = Math.min(v.base, D.ss.max) / 30, fin = mas(d, (sem - larga) * 7 - 1);
      return salida('Semanas de permiso', sem, [['Obligatorias tras el parto, hasta el', fecha(mas(d, 41)), 'texto'], ['Si las tomas seguidas, vuelves el', fecha(mas(fin, 1)), 'texto'], [`Semanas que puedes guardar hasta los 8 años`, larga, 'entero'], ['Cobras al día', dia], ['Cobras en total', dia * sem * 7]],
        ['Cobras el 100 % de tu base de cotización y lo paga la Seguridad Social. La prestación no paga IRPF.', 'Las seis primeras semanas son obligatorias y a jornada completa. El resto se puede repartir por semanas hasta que el bebé cumpla 12 meses, y las últimas, hasta los 8 años.'], { f: 'entero', u: 'semanas' });
    },
    claves: [/maternidad|paternidad|nacimiento|permiso.*(hijo|bebe)/], desdeTexto: h => ({ base: aMes(h) })
  });

  const DURACION = c => c < 360 ? 0 : Math.min(720, 120 + Math.floor((c - 360) / 180) * 60);
  T({
    id: 'paro', titulo: 'Calculadora de paro (prestación por desempleo)', corto: 'Cuánto cobras cada mes y durante cuánto tiempo.',
    desc: 'Calcula tu prestación contributiva por desempleo: importe del primer semestre, del resto, topes según hijos y meses que te corresponden.',
    fuentes: [F.lgss, { t: 'SEPE: prestación contributiva', url: 'https://www.sepe.es/HomeSepe/prestaciones-desempleo/prestacion-contributiva.html' }],
    campos: [din('base', 'Base de cotización mensual media (últimos 180 días)', 1900, 'Tu bruto anual entre 12.'), num('cot', 'Días cotizados en los últimos 6 años', 1100, 'días'), num('hijos', 'Hijos a cargo menores de 26 años', 0), pct('parcial', 'Jornada que tenías', 100)],
    calcular(v) {
      const c = entero(v.cot), dur = DURACION(c); if (!(v.base > 0)) return error('Escribe tu base de cotización.');
      if (!dur) return salida('Meses de paro', 0, [['Días que te faltan', 360 - c, 'entero', 'días']], ['Hacen falta al menos 360 días cotizados en los últimos seis años. Con menos, mira el subsidio por desempleo.'], { f: 'entero' });
      const h = Math.min(2, entero(v.hijos)), k = Math.min(1, (v.parcial || 100) / 100), max = [1225, 1400, 1575][h] * k, min = (h ? 749 : 560) * k, lim = x => Math.max(min, Math.min(max, x));
      const a = lim(v.base * 0.7), b = lim(v.base * 0.6), d1 = Math.min(180, dur), total = a / 30 * d1 + b / 30 * (dur - d1), ss = Math.min(v.base, D.ss.max) * 0.047;
      return salida('Cobras al mes los primeros 6 meses', a, [['Desde el séptimo mes', dur > 180 ? b : 0], ['Duración', dur / 30, 'num', 'meses'], ['Total que puedes cobrar', total], ['Se descuenta de Seguridad Social, al mes', -ss], ['Tope con tus hijos', max], ['Mínimo', min]],
        ['Es el 70 % de tu base los primeros 180 días y el 60 % después, siempre entre el mínimo y el máximo.', a === max ? 'Tu base es alta y se aplica el tope.' : '', 'Pide la prestación en los 15 días hábiles siguientes al último día de trabajo. También puede llevar retención de IRPF.'],
        { barra: [['Primeros 6 meses', a / 30 * d1, COR.a], ['Resto', b / 30 * (dur - d1), COR.d]].filter(x => x[1]) });
    },
    claves: [/\bparo\b/, /desempleo/, /prestacion/], desdeTexto: h => ({ base: aMes(h), hijos: h.hijos || undefined, cot: h.anios ? h.anios * 365 : h.meses ? h.meses * 30 : undefined })
  });

  T({
    id: 'subsidio-desempleo', prioridad: 1, titulo: 'Subsidio por desempleo', corto: 'Si se te acabó el paro o no llegas a un año cotizado.',
    desc: 'Comprueba si cumples el límite de rentas del subsidio por desempleo en 2027 y cuánto cobrarías cada mes.',
    fuentes: [F.lgss, F.subsidio],
    campos: [op('caso', 'Tu situación', 'agotado', [['agotado', 'He agotado el paro'], ['corto', 'Tengo entre 90 y 359 días cotizados'], ['m52', 'Tengo 52 años o más']]), num('cot', 'Meses cotizados (si no llegas al año)', 6, 'meses'), num('edad', 'Tu edad', 47, 'años'), din('propias', 'Tus ingresos al mes', 0), din('familia', 'Ingresos del resto de la familia', 900), num('personas', 'Personas en la unidad familiar, contigo', 3)],
    calcular(v) {
      const lim = 964.50, per = Math.max(1, entero(v.personas)), media = ((v.propias || 0) + (v.familia || 0)) / per, cargas = per > 1 && media <= lim, propio = (v.propias || 0) <= lim, m52 = v.caso === 'm52';
      if (!propio && (m52 || !cargas)) return salida('Subsidio', 0, [['Límite de rentas en 2027', lim], ['Tus ingresos', v.propias || 0], ['Media por persona en casa', media]], ['Tus ingresos pasan del límite, así que ahora no tendrías derecho.', 'Si tus ingresos bajan más adelante, puedes volver a pedirlo.']);
      let meses = null;
      if (v.caso === 'corto') { const c = entero(v.cot); if (c < 3) return error('Hacen falta al menos 90 días cotizados (3 meses).'); meses = c >= 6 ? (cargas ? 21 : 6) : c; }
      return salida(m52 ? 'Cobras al mes' : 'Cobras al mes al principio', m52 ? 480 : 570, [!m52 && ['Meses 7 a 12', 540], !m52 && ['Desde el mes 13', 480], ['Límite de rentas en 2027', lim], ['Media por persona en casa', media], meses && ['Duración aproximada', meses, 'entero', 'meses']],
        [m52 ? 'Desde los 52 años se cobra el 80 % del IPREM hasta la jubilación, y la Seguridad Social cotiza por ti. Hay que haber cotizado 15 años, 6 de ellos por desempleo.' : 'La cuantía es el 95 % del IPREM los seis primeros meses, el 90 % los seis siguientes y el 80 % después.', v.caso === 'agotado' && !cargas && v.edad < 45 && 'Con menos de 45 años y sin responsabilidades familiares, solo hay subsidio si el paro que agotaste duraba al menos 360 días.', 'La duración definitiva depende de tu edad, tus cargas y el paro que hayas agotado: la confirma el SEPE.', 'Hay seis meses para pedirlo.']);
    },
    claves: [/subsidio/, /52 anos/], desdeTexto: h => ({ propias: h.montos.find(x => x > 60) })
  });

  /* RDL 46/2026 y orden de cotización: [retribución mensual hasta, base] */
  const HOGAR = [[347, 322], [537, 459], [730, 634], [924, 827], [1117, 1022], [1308, 1212], [1500.30, 1500.30], [Infinity, null]];
  T({
    id: 'empleada-hogar', titulo: 'Empleada de hogar: sueldo y cotización 2027', corto: 'Lo que paga la familia y lo que cobra la trabajadora.',
    desc: 'Calcula el sueldo mínimo, la cotización de la familia y el coste mensual de una empleada de hogar en 2027.',
    fuentes: [F.hogar, F.rdHogar, F.smi],
    campos: [num('horas', 'Horas a la semana', 12, 'h'), din('hora', 'Precio de la hora', 10.06, 'Mínimo de 2027 por hora trabajada: 10,06 €, con todo incluido.'), op('bon', 'Reducción de cuota', 'si', [['si', 'La general del 20 % y la de desempleo'], ['no', 'Sin reducción']])],
    calcular(v) {
      if (!(v.horas > 0 && v.hora > 0)) return error('Escribe las horas y el precio.');
      const bruto = v.horas * v.hora * 52 / 12, t = HOGAR.find(x => bruto <= x[0]), base = t[1] || Math.min(bruto, D.ss.max), fam = base * (v.bon === 'si' ? 0.2235 : 0.3163), tra = base * 0.0642;
      return salida('Coste al mes para la familia', bruto + fam, [['Sueldo bruto al mes', bruto], ['Base de cotización', base], ['Cotización de la familia', fam], ['Cotización de la trabajadora', -tra], ['Neto para la trabajadora', bruto - tra], ['Coste real por hora', (bruto + fam) * 12 / 52 / v.horas]],
        [v.hora < D.smiHogarHora ? `Cuidado: ${$f(v.hora)} por hora está por debajo del mínimo legal de ${$f(D.smiHogarHora)}.` : 'El precio por hora ya incluye vacaciones y pagas extra.', v.horas >= 40 ? '' : 'Hay que dar de alta desde la primera hora, aunque sea una vez por semana.', 'Los tramos de cotización de 2027 son los del proyecto de orden, que se publica a principios de año.']);
    },
    claves: [/emplead[ao] (de|del) hogar|limpiadora|servicio domestico/], desdeTexto: h => ({ horas: h.horas })
  });

  T({
    id: 'dietas-kilometraje', titulo: 'Dietas y kilometraje exentos de IRPF', corto: 'La parte que no paga impuestos cuando viajas por trabajo.',
    desc: 'Calcula qué parte de tus dietas y del kilometraje está exenta de IRPF y qué parte tributa como salario.',
    fuentes: [F.ret],
    campos: [num('km', 'Kilómetros con tu coche', 300, 'km'), din('pagoKm', 'La empresa paga por kilómetro', 0.3), num('noche', 'Días con noche fuera, en España', 2, 'días'), num('dia', 'Días sin dormir fuera, en España', 1, 'días'), num('nocheExt', 'Días con noche fuera, en el extranjero', 0, 'días'), num('diaExt', 'Días sin dormir fuera, en el extranjero', 0, 'días'), din('dietas', 'Total de dietas de comida que cobras', 150)],
    calcular(v) {
      const kme = (v.km || 0) * 0.26, kmp = (v.km || 0) * (v.pagoKm || 0), d = (v.noche || 0) * 53.34 + (v.dia || 0) * 26.67 + (v.nocheExt || 0) * 91.35 + (v.diaExt || 0) * 48.08, cob = v.dietas || 0, ex = Math.min(kme, kmp) + Math.min(d, cob);
      return salida('Exento de IRPF', ex, [['Kilometraje cobrado', kmp], ['Kilometraje exento (0,26 €/km)', Math.min(kme, kmp)], ['Límite exento de dietas', d], ['Dietas exentas', Math.min(d, cob)], ['Paga IRPF y cotiza', kmp + cob - ex]],
        ['Los límites por día son 53,34 € si duermes fuera y 26,67 € si no, y en el extranjero 91,35 € y 48,08 €.', 'El hotel, el aparcamiento y los peajes están exentos si guardas la factura. Los viajes al centro de trabajo habitual no cuentan.']);
    },
    claves: [/dietas?\b/, /kilometraje/], desdeTexto: h => ({ km: h.montos[0] })
  });

  T({
    id: 'embargo-nomina', titulo: 'Cuánto me pueden embargar de la nómina', corto: 'La parte protegida y el máximo que pueden quitarte.',
    desc: 'Calcula la parte embargable de tu sueldo o pensión en 2027: el salario mínimo no se toca y el resto va por tramos.',
    fuentes: [F.lec, F.smi],
    campos: [din('neto', 'Sueldo o pensión neta al mes', 1900), op('hijos', '¿Tienes personas a cargo?', '0', [['0', 'No'], ['10', 'Sí: el juzgado me rebaja un 10 %'], ['15', 'Sí: me rebaja un 15 %']], 'El juzgado puede rebajar entre un 10 % y un 15 % los porcentajes de los primeros tramos.')],
    calcular(v) {
      if (!(v.neto > 0)) return error('Escribe tu sueldo neto.');
      const s = D.smi, r = 1 - +v.hijos / 100, t = [[1, 0], [2, 0.3 * r], [3, 0.5 * r], [4, 0.6 * r], [5, 0.75 * r], [Infinity, 0.9]].map(([k, a]) => [k * s, a]), e = porTramos(v.neto, t);
      return salida('Máximo embargable al mes', e, [['Te queda', v.neto - e], ['Parte que no se puede tocar', Math.min(s, v.neto)], ['Porcentaje de tu sueldo', e / v.neto * 100, 'pct']],
        [e === 0 ? `No llegas a un salario mínimo (${$f(s)}), así que no se te puede embargar nada.` : `Hasta ${$f(s)} no se toca nada. Del siguiente salario mínimo se puede embargar el 30 %, y así va subiendo.`, 'Las deudas por pensión de alimentos no siguen esta tabla: el juez fija la cantidad.', 'En los meses con paga extra la parte protegida es mayor.'], { barra: [['Te queda', v.neto - e, COR.a], ['Embargo', e, COR.b]] });
    },
    claves: [/embarg/], desdeTexto: h => ({ neto: aMes(h) })
  });

  T({
    id: 'comparar-ofertas', titulo: 'Comparar dos ofertas de trabajo', corto: 'Neto, horas, desplazamiento y teletrabajo en una sola cuenta.',
    desc: 'Compara dos ofertas de empleo por lo que te queda por hora de verdad: sueldo neto, transporte, tiempo de viaje y ayudas.',
    fuentes: [F.ret, F.ss],
    campos: [din('a', 'Oferta A: bruto anual', 26000), num('ha', 'A: horas a la semana', 40, 'h'), num('va', 'A: minutos de ida y vuelta', 60, 'min'), num('da', 'A: días en la oficina por semana', 5), din('ga', 'A: transporte al mes', 60), din('b', 'Oferta B: bruto anual', 24000), num('hb', 'B: horas a la semana', 37.5, 'h'), num('vb', 'B: minutos de ida y vuelta', 30, 'min'), num('db', 'B: días en la oficina por semana', 2), din('gb', 'B: transporte al mes', 20)],
    calcular(v) {
      if (!(v.a > 0 && v.b > 0 && v.ha > 0 && v.hb > 0)) return error('Escribe el sueldo y las horas de las dos ofertas.');
      const o = (b, h, m, d, g) => { const x = neto({ bruto: b }).neto - (g || 0) * 11, t = (h + (m || 0) / 60 * (d || 0)) * 46; return { x, t, h: x / t }; };
      const A = o(v.a, v.ha, v.va, v.da, v.ga), B = o(v.b, v.hb, v.vb, v.db, v.gb), g = A.h >= B.h;
      return salida('Te compensa más', `Oferta ${g ? 'A' : 'B'}`, [['A: neto al año sin transporte', A.x], ['B: neto al año sin transporte', B.x], ['A: por hora dedicada', A.h], ['B: por hora dedicada', B.h], ['Horas al año que ahorras con la mejor en tiempo', Math.abs(A.t - B.t), 'entero', 'h']],
        [`Contando el trabajo y el viaje, la oferta ${g ? 'A' : 'B'} te paga ${$f(Math.abs(A.h - B.h))} más por hora.`, (A.x > B.x) !== g ? 'Ojo: la otra oferta te deja más dinero a fin de año. Decide qué valoras más, el dinero o el tiempo.' : ''], { f: 'texto' });
    },
    claves: [/ofertas?/, /cambiar de trabajo/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });
})();
