/* España: autónomos y empresas. Cuotas de 2027 (tipo del 31,6 %), modelo 130 al 19 % y Sociedades 2026-2027. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.es.util, Z = C.zonas.es;
  const { $f, n, D, boe, porTramos, minimo, cuotas, marginal, COMUNIDAD, recordar, neto, cotizaEmpresa, entero, leerFecha, mas, dias, fecha, salida, error, din, num, pct, op, dt, siNo, COR } = U;
  const N = d => U.R(Object.assign({ cat: 'negocios' }, d));
  const F = {
    auto: { t: 'Cuotas de autónomos de 2027', url: 'https://tedeclaro.com/cuota-autonomos-2027/' },
    lgss: U.F.lgss, irpf: U.F.irpf, ret: U.F.ret, ss: U.F.ss,
    nov: { t: 'Novedades fiscales de 2027', url: 'https://guiafiscal.es/novedades-fiscales/' },
    iva: { t: 'Ley 37/1992 del IVA (BOE)', url: boe('BOE-A-1992-28740') },
    is: { t: 'Agencia Tributaria: tipos de Sociedades', url: 'https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-sociedades-2025/principales-novedades-impuesto-sobre-sociedades-2025/tipos-gravamen.html' },
    mora: { t: 'Ley 3/2004 contra la morosidad (BOE)', url: boe('BOE-A-2004-21830') },
    amort: { t: 'Agencia Tributaria: tabla de amortización simplificada', url: 'https://sede.agenciatributaria.gob.es/' },
    bde: { t: 'Banco de España: portal del cliente bancario', url: 'https://clientebancario.bde.es/' }
  };
  /* [rendimiento neto mensual hasta, base mínima, cuota] */
  const TRAMOS = [[670, 653.59, 206.53], [900, 718.95, 227.19], [1166.70, 849.67, 268.50], [1300, 950.98, 300.51], [1700, 960.78, 303.61], [1850, 1143.79, 361.44], [2030, 1209.15, 382.09], [2330, 1274.51, 402.75], [2760, 1356.21, 428.56], [3190, 1437.91, 454.38], [3620, 1519.61, 480.20], [4050, 1601.31, 506.01], [6000, 1732.03, 547.32], [Infinity, 1928.10, 609.28]];
  const tramo = r => TRAMOS.find(t => r <= t[0]);
  const TIPO = 0.316;
  /* Cuota de un autónomo a partir de lo que gana antes de pagarla (ingresos menos gastos, al mes). gen: gastos genéricos */
  const cuotaDe = (antes, gen = 0.07) => tramo(Math.max(0, antes * (1 - gen)))[2];
  const TIPO_IVA = op('iva', 'IVA', '21', [['21', '21 %'], ['10', '10 %'], ['4', '4 %'], ['0', 'Exento o fuera de España']]);

  N({
    id: 'cuota-autonomos', prioridad: 8, titulo: 'Cuota de autónomos 2027', corto: 'Lo que pagas cada mes según lo que ganas.',
    desc: 'Calcula tu cuota de autónomos de 2027 por tramos de ingresos reales: base mínima, cuota mensual y total del año.',
    fuentes: [F.auto, F.lgss],
    campos: [din('ing', 'Ingresos al mes, sin IVA', 2200), din('gas', 'Gastos deducibles al mes, sin la cuota', 400), op('tipo', 'Eres', 'persona', [['persona', 'Autónomo persona física'], ['soc', 'Societario o familiar colaborador de sociedad']]), din('base', 'Base que quieres cotizar (opcional)', '', 'Si la dejas vacía se usa la mínima de tu tramo.')],
    calcular(v) {
      if (!(v.ing >= 0)) return error('Escribe tus ingresos.');
      const r = Math.max(0, ((v.ing || 0) - (v.gas || 0)) * (v.tipo === 'soc' ? 0.97 : 0.93)), t = tramo(r), i = TRAMOS.indexOf(t), b = v.base > 0 ? Math.min(D.ss.max, Math.max(t[1], v.base)) : t[1], c = b === t[1] ? t[2] : b * TIPO, sig = TRAMOS[i + 1];
      return salida('Cuota al mes', c, [['Rendimiento neto para la cuota', r], ['Tu tramo', `${i + 1} de 14`, 'texto'], ['Base de cotización', b], ['Cuota al año', c * 12], ['Porcentaje de lo que ganas', r ? c / r * 100 : 0, 'pct'], sig && ['Pasas de tramo al ganar, al mes', t[0]], sig && ['Cuota del tramo siguiente', sig[2]]],
        [`Se restan los gastos y un ${v.tipo === 'soc' ? 3 : 7} % más de gastos genéricos. Con eso caes en el tramo ${i + 1}.`, 'Al año siguiente, la Seguridad Social compara con lo que declaraste en la Renta: devuelve o reclama la diferencia.', 'Puedes cambiar de tramo hasta seis veces al año si tus ingresos suben o bajan.', v.tipo === 'soc' ? 'Los autónomos societarios tienen además una base mínima propia si declaran ingresos bajos.' : '']);
    },
    claves: [/cuota.*autonom/, /autonom/], desdeTexto: h => ({ ing: h.montos[0], gas: h.montos[0] ? h.montos[1] || 0 : undefined })
  });

  N({
    id: 'tarifa-plana-autonomos', prioridad: 9, titulo: 'Tarifa plana de autónomos 2027', corto: '80 € al mes el primer año, y cuándo se puede alargar.',
    desc: 'Calcula cuánto ahorras con la tarifa plana de 80 € para nuevos autónomos en 2027 y si te corresponde el segundo año.',
    fuentes: [F.auto, F.lgss],
    campos: [din('r', 'Lo que esperas ganar al mes, ya sin gastos', 1100), siNo('dos', '¿Has sido autónomo en los últimos 2 años (3 si tuviste la tarifa)?')],
    calcular(v) {
      const c = cuotaDe(v.r || 0), t = 80 + 653.59 * 0.01, ok = v.dos === 'no', seg = (v.r || 0) * 0.93 * 14 / 14 * 12 < D.smiAnual;
      if (!ok) return salida('Cuota al mes', c, [['Cuota normal al año', c * 12]], 'Para tener la tarifa plana no puedes haber sido autónomo en los dos años anteriores, o tres si ya la disfrutaste. Te toca la cuota de tu tramo.');
      return salida('Cuota al mes el primer año', t, [['Cuota normal de tu tramo', c], ['Ahorras el primer año', (c - t) * 12], ['¿Segundo año a 80 €?', seg ? 'Sí, si ganas menos del SMI' : 'No, ganas más del SMI', 'texto'], ['Rendimiento para ese límite', D.smiAnual]],
        ['Son 80 € más el MEI, que deja la cuota en casi 87 €. Se pide al darte de alta: después ya no se puede.', 'Si durante el segundo año tu beneficio no llega al salario mínimo anual, puedes seguir con la tarifa. Hay que solicitarlo.', 'Varias comunidades devuelven estos 80 €, la llamada «cuota cero».']);
    },
    claves: [/tarifa plana/, /hacerme autonomo|darme de alta/], desdeTexto: h => ({ r: h.montos[0] })
  });

  N({
    id: 'neto-autonomo', prioridad: 9, titulo: 'Cuánto gana limpio un autónomo', corto: 'Ingresos menos gastos, cuota e IRPF de tu comunidad.',
    desc: 'Calcula lo que te queda al mes como autónomo en 2027 después de gastos, cuota de la Seguridad Social e IRPF.',
    fuentes: [F.auto, F.irpf, F.nov],
    campos: [COMUNIDAD(), din('ing', 'Ingresos al mes, sin IVA', 3000), din('gas', 'Gastos deducibles al mes, sin la cuota', 500), num('hijos', 'Hijos', 0)],
    calcular(v) {
      recordar(v); if (!(v.ing > 0)) return error('Escribe tus ingresos.');
      const c = Z.por[v.comunidad], antes = v.ing - (v.gas || 0), cuo = cuotaDe(antes), rn = Math.max(0, (antes - cuo) * 12), dj = Math.min(2000, rn * 0.05), base = rn - dj, m = minimo({ hijos: v.hijos, mitad: true }), q = cuotas(base, m.personal + m.hijos, c).total, r = antes - cuo - q / 12;
      return salida('Te queda limpio al mes', r, [['Beneficio antes de impuestos', antes], ['Cuota de autónomos', -cuo], ['IRPF', -q / 12], ['Limpio al año', r * 12], ['De cada 100 € facturados te quedan', r / v.ing * 100, 'num', '€'], ['Tipo por el siguiente euro', marginal(base, c), 'pct']],
        ['El IVA no cuenta: lo cobras y lo ingresas en Hacienda.', 'Calcula el IRPF con las escalas de 2026 y los gastos de difícil justificación de 2027, que son el 5 % con un máximo de 2.000 €.', 'No te gastes el IRPF: aparta cada mes lo que sale aquí si no te retienen en las facturas.'],
        { barra: [['Limpio', Math.max(0, r), COR.a], ['Gastos', v.gas || 0, COR.d], ['Cuota', cuo, COR.c], ['IRPF', q / 12, COR.b]] });
    },
    claves: [/autonom.*(limpio|neto|queda|gana)|(limpio|neto|gana|gano).*autonom/], desdeTexto: h => ({ ing: h.montos[0], gas: h.montos[0] ? h.montos[1] || 0 : undefined })
  });

  N({
    id: 'autonomo-o-asalariado', titulo: 'Autónomo o por cuenta ajena: qué compensa', corto: 'Lo que tienes que facturar para igualar un sueldo.',
    desc: 'Calcula cuánto tienes que facturar como autónomo para igualar un sueldo, contando cuota, IRPF, vacaciones y paro.',
    fuentes: [F.auto, F.ss, F.irpf],
    campos: [COMUNIDAD(), din('bruto', 'Sueldo bruto anual', 28000), din('gas', 'Gastos al mes como autónomo', 250), din('fac', 'Lo que facturarías al mes', 3000)],
    calcular(v) {
      recordar(v); if (!(v.bruto > 0)) return error('Escribe el sueldo.');
      const c = Z.por[v.comunidad], a = neto({ bruto: v.bruto }).neto;
      const lim = f => { const x = f - (v.gas || 0), q = cuotaDe(x), rn = Math.max(0, (x - q) * 12), b = rn - Math.min(2000, rn * 0.05); return (x - q) * 12 - cuotas(b, 5550, c).total; };
      let lo = 0, hi = 30000; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (lim(m) < a) lo = m; else hi = m; }
      return salida('Factura al mes para igualar el sueldo', hi, [['Neto al año con el sueldo', a], ['Neto al año facturando ' + $f(v.fac || 0), lim(v.fac || 0)], ['Coste del sueldo para la empresa, al mes', (v.bruto + cotizaEmpresa(v.bruto / 12, false, 1.5).total * 12) / 12], ['Si paras un mes de vacaciones, factura al mes', hi * 12 / 11]],
        ['Como autónomo no tienes vacaciones pagadas ni indemnización, y el paro es más difícil de cobrar. Pide más que la cifra exacta.', 'Si trabajas para un solo cliente con su horario y sus medios, puedes ser un falso autónomo: eso es ilegal para la empresa.']);
    },
    claves: [/autonom.*(asalariad|contrat|cuenta ajena|sueldo)/], desdeTexto: h => ({ bruto: h.montos[0] })
  });

  N({
    id: 'factura-autonomo', prioridad: 7, titulo: 'Calculadora de factura con IVA e IRPF', corto: 'Base, IVA, retención y lo que vas a cobrar.',
    desc: 'Calcula el total de una factura de autónomo con IVA y retención de IRPF del 15 % o del 7 %, o saca la base desde el total.',
    fuentes: [F.iva, F.ret],
    campos: [op('modo', 'El importe que escribo es', 'base', [['base', 'La base (sin IVA)'], ['total', 'Lo que quiero cobrar']]), din('imp', 'Importe', 1000), TIPO_IVA, op('ret', 'Retención de IRPF', '15', [['15', '15 % (general)'], ['7', '7 % (los tres primeros años)'], ['2', '2 % (agrícolas y forestales)'], ['1', '1 % (algunas actividades en módulos)'], ['0', 'Sin retención (clientes particulares)']])],
    calcular(v) {
      if (!(v.imp > 0)) return error('Escribe el importe.');
      const i = +v.iva / 100, r = +v.ret / 100, b = v.modo === 'base' ? v.imp : v.imp / (1 + i - r);
      return salida('Total de la factura', b * (1 + i - r), [['Base imponible', b], [`IVA (${v.iva} %)`, b * i], [`Retención (${v.ret} %)`, -b * r], ['Ingresas de IVA en Hacienda', b * i], ['Lo que es realmente tuyo antes de IRPF', b]],
        ['El IVA no es tuyo: se ingresa cada trimestre. La retención tampoco se pierde: es IRPF que tu cliente adelanta por ti.', r ? 'La retención solo se pone a empresas y a otros autónomos, no a particulares.' : '', v.ret === '7' ? 'El 7 % vale para el año del alta y los dos siguientes. Hay que comunicarlo al cliente.' : '']);
    },
    claves: [/factura(?!.*(luz|gas))/], desdeTexto: h => ({ imp: h.montos[0] })
  });

  N({
    id: 'iva-trimestral-303', prioridad: 6, titulo: 'IVA del trimestre (modelo 303)', corto: 'Lo que has cobrado menos lo que has pagado.',
    desc: 'Calcula el resultado del modelo 303: IVA repercutido menos IVA soportado, con cuotas a compensar y las fechas de presentación.',
    fuentes: [F.iva, F.nov],
    campos: [din('v21', 'Facturado al 21 % (sin IVA)', 9000), din('v10', 'Facturado al 10 % (sin IVA)', 0), din('sop', 'IVA de tus gastos y compras', 620), din('comp', 'IVA a compensar de trimestres anteriores', 0)],
    calcular(v) {
      const r = (v.v21 || 0) * 0.21 + (v.v10 || 0) * 0.10, q = r - (v.sop || 0) - (v.comp || 0);
      return salida(q >= 0 ? 'A ingresar' : 'A compensar', Math.abs(q), [['IVA cobrado', r], ['IVA pagado', -(v.sop || 0)], v.comp > 0 && ['Compensación anterior', -v.comp]],
        [q >= 0 ? 'Aparta este dinero desde que cobras cada factura.' : 'Si sale negativo, se guarda para los trimestres siguientes. En el cuarto puedes pedir la devolución.', 'Se presenta del 1 al 20 de abril, julio y octubre, y del 1 al 30 de enero. Si domicilias, el plazo acaba unos días antes.', 'Con una facturación pequeña, de hasta 85.000 € al año, desde 2027 hay un régimen voluntario con una sola declaración anual.'], { barra: [['IVA pagado', v.sop || 0, COR.a], ['Diferencia', Math.max(0, q), COR.b]] });
    },
    claves: [/303|iva.*trimestr|trimestr.*iva/], desdeTexto: h => ({ v21: h.montos[0], sop: h.montos[0] ? h.montos[1] || 0 : undefined })
  });

  N({
    id: 'modelo-130', titulo: 'Pago a cuenta del IRPF (modelo 130)', corto: 'El adelanto del trimestre, al 19 % desde 2027.',
    desc: 'Calcula el pago fraccionado de IRPF del modelo 130 en 2027: 19 % del beneficio acumulado, o 20 % si facturas 250.000 € o más.',
    fuentes: [F.nov, F.irpf],
    campos: [din('ing', 'Ingresos desde el 1 de enero', 14000), din('gas', 'Gastos desde el 1 de enero, con la cuota', 5000), din('ret', 'Retenciones de tus facturas', 0), din('pag', 'Pagado en trimestres anteriores', 700), op('cn', 'Facturación al año', '19', [['19', 'Menos de 250.000 €'], ['20', '250.000 € o más']])],
    calcular(v) {
      const dif = Math.max(0, (v.ing || 0) - (v.gas || 0)), dj = Math.min(2000, dif * 0.05), b = dif - dj, q = b * +v.cn / 100, r = q - (v.ret || 0) - (v.pag || 0);
      return salida('A ingresar este trimestre', Math.max(0, r), [['Beneficio acumulado', dif], ['Gastos de difícil justificación (5 %)', -dj], [`${v.cn} % del beneficio`, q], ['Retenciones y pagos anteriores', -(v.ret || 0) - (v.pag || 0)]],
        ['La cuenta es acumulada: cada trimestre suma desde enero y resta lo ya pagado.', 'Si al menos el 70 % de tus ingresos lleva retención, no tienes que presentar el modelo 130.', r <= 0 ? 'No te sale nada que ingresar.' : '']);
    },
    claves: [/modelo 130|\b130\b|pago fraccionado/], desdeTexto: () => ({})
  });

  /* Tipo de Sociedades: { micro: [primeros 50.000, resto], erd, general } */
  const IS = { 2026: { micro: [19, 21], erd: 23 }, 2027: { micro: [17, 20], erd: 22 } };
  const sociedades = (b, ano, clase) => { const t = IS[ano]; return clase === 'micro' ? Math.min(b, 50000) * t.micro[0] / 100 + Math.max(0, b - 50000) * t.micro[1] / 100 : b * { erd: t.erd, general: 25, nueva: 15 }[clase] / 100; };
  N({
    id: 'impuesto-sociedades', prioridad: 6, titulo: 'Impuesto sobre Sociedades', corto: 'Con los tipos rebajados para empresas pequeñas.',
    desc: 'Calcula el Impuesto sobre Sociedades de 2026 y 2027 para microempresas, pymes, empresas nuevas y el tipo general del 25 %.',
    fuentes: [F.is, { t: 'Ley 27/2014 del Impuesto sobre Sociedades (BOE)', url: boe('BOE-A-2014-12328') }],
    campos: [din('b', 'Beneficio del año (base imponible)', 60000), op('clase', 'Tipo de empresa', 'micro', [['micro', 'Factura menos de 1 millón'], ['erd', 'Factura de 1 a 10 millones'], ['general', 'Factura 10 millones o más'], ['nueva', 'Empresa nueva (primer año con beneficio y el siguiente)']]), op('ano', 'Ejercicio', '2026', [['2026', '2026 (se presenta en julio de 2027)'], ['2027', '2027']]), din('perd', 'Pérdidas de años anteriores', 0)],
    calcular(v) {
      const b0 = v.b || 0, b = Math.max(0, b0 - Math.min(v.perd || 0, 1e6)), q = sociedades(b, v.ano, v.clase), o = sociedades(b, v.ano === '2026' ? '2027' : '2026', v.clase);
      return salida('Impuesto a pagar', q, [['Base después de pérdidas', b], ['Tipo medio', b ? q / b * 100 : 0, 'pct'], ['Beneficio después del impuesto', b0 - q], [`El mismo beneficio en ${v.ano === '2026' ? 2027 : 2026}`, o]],
        [v.clase === 'micro' ? `En ${v.ano} las empresas pequeñas pagan el ${IS[v.ano].micro[0]} % por los primeros 50.000 € y el ${IS[v.ano].micro[1]} % por el resto.` : '', 'Los tipos para pymes bajan cada año hasta 2029.', 'Si sacas el beneficio como dividendo, pagarás además entre el 19 % y el 30 % en tu Renta.']);
    },
    claves: [/sociedades|\bs\.?l\.?\b/], desdeTexto: h => ({ b: h.montos[0] })
  });

  N({
    id: 'autonomo-o-sociedad', titulo: 'Autónomo o sociedad limitada', corto: 'A partir de qué beneficio sale a cuenta la SL.',
    desc: 'Compara lo que te queda como autónomo y con una sociedad limitada según tu beneficio, tu sueldo y los gastos de gestoría.',
    fuentes: [F.is, F.auto, F.irpf],
    campos: [COMUNIDAD(), din('ben', 'Beneficio al año antes de cuota y sueldo', 70000), din('sue', 'Sueldo que te pondrías en la SL, al año', 24000), din('ges', 'Gastos extra de la SL al año (gestoría, cuentas)', 2400), pct('div', 'Parte del beneficio que repartes', 100)],
    calcular(v) {
      recordar(v); const c = Z.por[v.comunidad], B = v.ben || 0; if (!(B > 0)) return error('Escribe el beneficio.');
      const cuo = cuotaDe(B / 12) * 12, rn = Math.max(0, B - cuo), base = rn - Math.min(2000, rn * 0.05), A = rn - cuotas(base, 5550, c).total;
      const s = Math.min(v.sue || 0, B), cs = Math.max(TRAMOS[5][2], tramo(B * 0.97 / 12)[2]) * 12, bs = Math.max(0, B - s - cs - (v.ges || 0)), is = sociedades(bs, '2027', 'micro'), rs = Math.max(0, s - 2000), irp = cuotas(rs, 5550, c).total, rep = (bs - is) * (v.div || 0) / 100, dv = porTramos(rep, D.ahorro), S = s - irp + rep - dv, queda = bs - is - rep;
      return salida('Te queda más como', S + queda > A ? 'Sociedad limitada' : 'Autónomo', [['Autónomo: limpio al año', A], ['SL: limpio para ti', S], queda > 0 && ['SL: dinero que se queda en la empresa', queda], ['Impuesto de Sociedades', is], ['IRPF del sueldo y los dividendos', irp + dv], ['Diferencia', Math.abs(S + queda - A)]],
        ['La SL suele compensar cuando dejas parte del beneficio dentro de la empresa. Si lo repartes todo, pagas dos veces: Sociedades y dividendos.', 'Una SL además limita tu responsabilidad y separa tu patrimonio, pero exige más papeleo.', 'Usa los tipos de Sociedades de 2027 y las escalas de IRPF de 2026.'], { f: 'texto' });
    },
    claves: [/autonom.*(sociedad|\bsl\b)|montar.*(empresa|sociedad)/], desdeTexto: h => ({ ben: h.montos[0] })
  });

  N({
    id: 'precio-hora-autonomo', titulo: 'Cuánto cobrar por hora como autónomo', corto: 'La tarifa que cubre tu sueldo, tus gastos y tus impuestos.',
    desc: 'Calcula tu tarifa por hora como autónomo a partir del sueldo que quieres, tus gastos y las horas que facturas de verdad.',
    fuentes: [F.auto, F.irpf],
    campos: [din('neto', 'Limpio que quieres al mes', 1800), din('gas', 'Gastos al mes', 300), num('sem', 'Semanas que trabajas al año', 45), num('hor', 'Horas que facturas a la semana', 25, 'h', 'Sin contar presupuestos, llamadas ni papeleo.'), COMUNIDAD()],
    calcular(v) {
      recordar(v); const c = Z.por[v.comunidad], H = (v.sem || 0) * (v.hor || 0); if (!(v.neto > 0 && H > 0)) return error('Escribe el neto y las horas.');
      const lim = x => { const q = cuotaDe(x), rn = Math.max(0, (x - q) * 12), b = rn - Math.min(2000, rn * 0.05); return x - q - cuotas(b, 5550, c).total / 12; };
      let lo = 0, hi = 60000; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (lim(m) < v.neto) lo = m; else hi = m; }
      const f = (hi + (v.gas || 0)) * 12;
      return salida('Tarifa por hora, sin IVA', f / H, [['Con IVA del 21 %', f / H * 1.21], ['Facturación al mes', f / 12], ['Facturación al año', f], ['Horas facturadas al año', H, 'entero', 'h'], ['Una jornada de 8 horas', f / H * 8]],
        'De una semana de 40 horas es raro facturar más de 25 o 30. Contar todas es el error que hunde las tarifas.');
    },
    claves: [/tarifa.*hora|cobrar por hora/], desdeTexto: h => ({ neto: h.montos[0] })
  });

  N({
    id: 'precio-venta-margen', titulo: 'Precio de venta y margen', corto: 'A cuánto vender para ganar lo que quieres.',
    desc: 'Calcula el precio de venta con IVA a partir del coste y del margen que buscas, y distingue margen y recargo sobre el coste.',
    fuentes: [F.iva],
    campos: [din('coste', 'Coste sin IVA', 20), pct('m', 'Margen sobre el precio de venta', 40), TIPO_IVA, num('u', 'Unidades que vendes al mes', 100)],
    calcular(v) {
      if (!(v.coste > 0) || !(v.m < 100)) return error('Escribe el coste y un margen menor del 100 %.');
      const p = v.coste / (1 - v.m / 100), g = p - v.coste;
      return salida('Precio de venta con IVA', p * (1 + +v.iva / 100), [['Precio sin IVA', p], ['Ganas por unidad', g], ['Equivale a un recargo sobre el coste del', g / v.coste * 100, 'pct'], ['Ganancia bruta al mes', g * (v.u || 0)]],
        `Un margen del ${n(v.m)} % no es sumar el ${n(v.m)} % al coste: hay que dividir el coste entre ${n(1 - v.m / 100)}.`);
    },
    claves: [/margen|precio de venta/], desdeTexto: h => ({ coste: h.montos[0], m: h.pct || undefined })
  });

  N({
    id: 'punto-de-equilibrio', titulo: 'Punto de equilibrio de un negocio', corto: 'Cuánto vender para no perder dinero.',
    desc: 'Calcula cuántas ventas necesitas al mes para cubrir los gastos fijos de tu negocio y para llegar al beneficio que quieres.',
    fuentes: [F.bde],
    campos: [din('fijos', 'Gastos fijos al mes', 3200), din('p', 'Precio medio sin IVA', 25), din('c', 'Coste de cada venta', 10), din('obj', 'Beneficio que quieres al mes', 1500), num('dias', 'Días que abres al mes', 24)],
    calcular(v) {
      const m = v.p - v.c; if (!(m > 0)) return error('El precio tiene que ser mayor que el coste.');
      const q = v.fijos / m, o = (v.fijos + (v.obj || 0)) / m;
      return salida('Ventas al mes para no perder', Math.ceil(q), [['Facturación al mes, sin IVA', Math.ceil(q) * v.p], ['Ventas al día', q / (v.dias || 1), 'num'], ['Ventas para tu objetivo', Math.ceil(o), 'entero'], ['Facturación para tu objetivo', Math.ceil(o) * v.p], ['Margen por venta', m]],
        `Cada venta deja ${$f(m)} para pagar los gastos fijos. Cuenta entre ellos tu propia cuota de autónomos y tu sueldo.`, { f: 'entero' });
    },
    claves: [/punto (de )?equilibrio|umbral.*rentabilidad|no perder dinero/], desdeTexto: h => ({ fijos: h.montos[0] })
  });

  N({
    id: 'interes-demora-facturas', titulo: 'Intereses por facturas impagadas', corto: 'Lo que puedes reclamar a un cliente que no paga.',
    desc: 'Calcula los intereses de demora comercial y los 40 € de gastos de cobro que puedes exigir a una empresa que paga tarde.',
    fuentes: [F.mora],
    campos: [din('f', 'Importe de la factura con IVA', 2420), dt('a', 'Fecha de la factura', '2026-09-15'), num('pl', 'Plazo de pago', 30, 'días', 'Por ley son 30 días si no hay pacto y 60 como máximo.'), dt('b', 'Fecha en que te paga', '2027-01-15'), pct('t', 'Interés de demora', D.demoraComercial, 'El del segundo semestre de 2026 es el 10,40 %. Cambia cada seis meses.')],
    calcular(v) {
      const a = leerFecha(v.a), b = leerFecha(v.b); if (!a || !b || !(v.f > 0)) return error('Revisa la factura y las fechas.');
      const ven = mas(a, Math.min(60, v.pl || 30)), d = Math.max(0, dias(ven, b)), i = v.f * v.t / 100 * d / 365;
      return salida('Puedes reclamar además', d ? i + 40 : 0, [['Venció el', fecha(ven), 'texto'], ['Días de retraso', d, 'entero', 'días'], ['Intereses', i], ['Gastos de cobro', d ? 40 : 0], ['Total con la factura', v.f + (d ? i + 40 : 0)]],
        ['Se deben desde el día siguiente al vencimiento, sin necesidad de avisar. Solo entre empresas, autónomos y administraciones, no con particulares.', 'Si recuperar el dinero te costó más de 40 €, puedes pedir ese gasto con justificantes.']);
    },
    claves: [/no me paga|impag|moros|demora.*factura/], desdeTexto: h => ({ f: h.montos[0] })
  });

  N({
    id: 'suministros-casa-autonomo', titulo: 'Gastos de casa que puede deducir un autónomo', corto: 'Luz, agua e internet: el 30 % de la parte que usas.',
    desc: 'Calcula qué parte de la luz, el agua, internet, la hipoteca o el alquiler puedes deducir si trabajas desde casa como autónomo.',
    fuentes: [F.irpf],
    campos: [num('m', 'Metros de la vivienda', 80, 'm²'), num('t', 'Metros que usas para trabajar', 10, 'm²'), din('sum', 'Suministros al año (luz, agua, gas, internet)', 1900), din('tit', 'Gastos de la casa al año (alquiler o comunidad, IBI, intereses)', 9000), pct('marg', 'Tu tipo marginal de IRPF', 30)],
    calcular(v) {
      if (!(v.m > 0) || v.t > v.m) return error('Revisa los metros.');
      const k = v.t / v.m, s = (v.sum || 0) * k * 0.3, t = (v.tit || 0) * k, g = s + t;
      return salida('Gasto deducible al año', g, [['Parte de la casa que usas', k * 100, 'pct'], ['De suministros', s], ['De alquiler, comunidad, IBI o intereses', t], ['Te ahorra de IRPF', g * (v.marg || 0) / 100]],
        ['En los suministros se deduce el 30 % de la parte que corresponde a los metros que usas. En el alquiler y los gastos de la casa, toda esa parte.', 'Hay que declarar los metros en el modelo 036. Si trabajas en un local, no puedes deducir también la casa.']);
    },
    claves: [/trabaj.*casa.*(deduc|gasto)|suministros/], desdeTexto: () => ({})
  });

  const BIENES = [['26', 'Ordenadores y programas (26 %)'], ['30', 'Herramientas y útiles (30 %)'], ['16', 'Vehículos (16 %)'], ['12', 'Maquinaria (12 %)'], ['10', 'Muebles e instalaciones (10 %)'], ['3', 'Edificios (3 %)']];
  N({
    id: 'amortizacion-autonomo', titulo: 'Amortización de una compra', corto: 'Cuánto gasto te puedes deducir cada año.',
    desc: 'Calcula la amortización anual de ordenadores, muebles, vehículos o maquinaria con la tabla simplificada para autónomos.',
    fuentes: [F.amort, F.irpf],
    campos: [din('p', 'Precio sin IVA', 1400), op('t', 'Qué has comprado', '26', BIENES), num('mes', 'Mes en que empiezas a usarlo', 4), pct('uso', 'Uso profesional', 100)],
    calcular(v) {
      if (!(v.p > 0)) return error('Escribe el precio.');
      const b = v.p * (v.uso || 0) / 100, a = b * +v.t / 100, k = (13 - Math.min(12, Math.max(1, entero(v.mes) || 1))) / 12, libre = v.p <= 300;
      return salida('Gasto deducible el primer año', libre ? b : a * k, [['Cada año completo', libre ? 0 : a], ['Años hasta amortizarlo', libre ? 1 : 100 / +v.t, 'num'], ['Total que se amortiza', b]],
        [libre ? 'Hasta 300 € por unidad se puede deducir de una vez, con un máximo de 25.000 € al año.' : 'Lo que dura varios años no se deduce de golpe: se reparte según el porcentaje máximo de la tabla.', v.t === '16' ? 'En el IRPF, el coche solo es deducible si se usa únicamente para trabajar. Las excepciones son taxistas, comerciales, transportistas y autoescuelas.' : '']);
    },
    claves: [/amortiza(cion)?.*(ordenador|coche|maquina|compra|autonom)/], desdeTexto: h => ({ p: h.montos[0] })
  });

  N({
    id: 'comisiones-tpv', titulo: 'Coste de cobrar con tarjeta o por internet', corto: 'Lo que se llevan el TPV y las plataformas.',
    desc: 'Calcula cuánto te cuesta cobrar con tarjeta, Bizum o una pasarela, y a qué precio vender para que no te quite margen.',
    fuentes: [F.bde],
    campos: [din('imp', 'Importe medio de cada venta, con IVA', 35), pct('com', 'Comisión', 1.2, 'Mírala en tu contrato: cambia según el banco y la tarjeta.'), din('fijo', 'Comisión fija por venta', 0.05), num('n', 'Ventas al mes', 400), din('cuota', 'Cuota mensual del terminal', 15)],
    calcular(v) {
      if (!(v.imp > 0)) return error('Escribe el importe.');
      const c = v.imp * (v.com || 0) / 100 + (v.fijo || 0), t = c * (v.n || 0) + (v.cuota || 0), f = v.imp * (v.n || 0);
      return salida('Coste al mes', t, [['Por cada venta', c], ['Facturado con tarjeta', f], ['Coste real', f ? t / f * 100 : 0, 'pct'], ['Coste al año', t * 12]],
        'No se puede cobrar un recargo por pagar con tarjeta a un consumidor, así que este coste tiene que estar dentro de tus precios.');
    },
    claves: [/\btpv\b|datafono|bizum|cobrar con tarjeta/], desdeTexto: h => ({ imp: h.montos[0], com: h.pct || undefined })
  });

  N({
    id: 'rentabilidad-inversion', titulo: 'Rentabilidad de una inversión en tu negocio', corto: 'Cuánto tardas en recuperarla y cuánto rinde.',
    desc: 'Calcula el retorno de una inversión, el plazo de recuperación y la rentabilidad anual para decidir si te conviene.',
    fuentes: [F.bde],
    campos: [din('inv', 'Inversión inicial', 12000), din('ing', 'Ingresos extra al mes', 900), din('gas', 'Gastos extra al mes', 350), num('anos', 'Años que va a durar', 5, 'años')],
    calcular(v) {
      const m = (v.ing || 0) - (v.gas || 0); if (!(v.inv > 0) || !(m > 0)) return error('Los ingresos extra tienen que superar a los gastos.');
      const t = m * 12 * v.anos, r = (t - v.inv) / v.inv * 100, a = (Math.pow(Math.max(0, t / v.inv), 1 / v.anos) - 1) * 100;
      return salida('Recuperas el dinero en', v.inv / m, [['Beneficio extra al mes', m], ['Ganancia total', t - v.inv], ['Rentabilidad total', r, 'pct'], ['Rentabilidad anual', a, 'pct']],
        r < 0 ? 'Con esa duración no llegas a recuperar lo invertido.' : 'Compárala con lo que te daría un depósito o con el interés de un préstamo antes de decidir.', { f: 'num', u: 'meses' });
    },
    claves: [/\broi\b|inversion|recuperar.*inver/], desdeTexto: h => ({ inv: h.montos[0], ing: h.montos[1] })
  });
})();
