/* México: impuestos, SAT y negocios. Lo que depende del estado está en mx-estados.js */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.mx.util;
  const { $f, n, D, F, isrMes, isrAnio, tarifa, entero, pos, parse, dias, pago, error, salida, R, din, pct, dt, num, op, siNo, COR } = U;
  const I = d => R(Object.assign({ cat: 'impuestos' }, d)), N = d => R(Object.assign({ cat: 'negocios' }, d));
  const primero = h => h.montos[0];
  const FPLAT = { t: 'Retenciones de plataformas digitales', url: 'https://praxiumconsultores.com/blog/retenciones-de-plataformas-digitales-2026-tabla' };
  const FDED = { t: 'SAT: deducciones personales', url: 'https://www.sat.gob.mx/minisitio/DeduccionesPersonales/index.html' };
  const FTER = { t: 'Comisiones de terminales, julio de 2026', url: 'https://terminalfintech.com/cuanto-cuesta-aceptar-tarjetas-en-mexico-comisiones-de-todas-las-terminales/' };
  const FCDMX = { t: 'Tarifa del artículo 113 del Código Fiscal de la CDMX', url: 'https://praxiumconsultores.com/blog/isai-impuesto-de-adquisicion-de-inmuebles-por-estado-2026' };
  const FIEPS = { t: 'Cuotas del IEPS 2027 (DOF, 22 de diciembre de 2026)', url: 'https://siemprealdia.co/mexico/fiscal/cuotas-ieps-2027/' };
  const tasaResico = m => D.resico.find(x => m <= x[0])[1];
  const COM = 0.16;

  I({
    id: 'iva', prioridad: 5, titulo: 'Calculadora de IVA en México', corto: 'Suma o quita el IVA de 16% o de 8%.',
    desc: 'Agrega el IVA a un precio o desglosa el que ya trae, con la tasa general de 16% o la de 8% de la región fronteriza.',
    fuentes: [F.liva], ayuda: 'Para sumar: precio × 1.16. Para quitar: total ÷ 1.16. Alimentos sin preparar y medicinas pagan 0%. La tasa de 8% es un estímulo para negocios inscritos de la frontera: la presidenta firmó su extensión a 2027 en la frontera norte, pero al 28 de diciembre de 2026 no pudimos confirmar su publicación en el DOF.',
    campos: [din('m', 'Monto', 1000), op('modo', '¿Qué quieres hacer?', 'sumar', [['sumar', 'Agregar IVA'], ['quitar', 'Desglosar IVA']]), op('t', 'Tasa', '16', [['16', '16% general'], ['8', '8% frontera']])],
    calcular(v) {
      if (!(v.m > 0)) return error('Escribe un monto.');
      const t = +v.t / 100, neto = v.modo === 'quitar' ? v.m / (1 + t) : v.m, iva = neto * t;
      return salida(v.modo === 'quitar' ? 'Precio sin IVA' : 'Total con IVA', v.modo === 'quitar' ? neto : neto + iva, [['Subtotal', neto], [`IVA (${v.t}%)`, iva], ['Total', neto + iva]], v.modo === 'quitar' ? `De ${$f(v.m)}, <strong>${$f(iva)}</strong> son IVA.` : `A ${$f(v.m)} se le suman <strong>${$f(iva)}</strong> de IVA.`);
    },
    claves: [/\biva\b/], desdeTexto: h => ({ m: primero(h), modo: /quita|desglos|sin iva|incluid/.test(h.texto) ? 'quitar' : undefined, t: /fronter|8 ?%/.test(h.texto) ? '8' : undefined })
  });

  /* Deducciones personales: tope de 15 % del ingreso o 5 UMA del año, lo que sea menor */
  const topeDed = ing => Math.min(ing * 0.15, 5 * D.umaAnio);
  I({
    id: 'isr-anual', prioridad: 9, titulo: 'ISR anual y saldo a favor', corto: 'Cuánto te devuelve o te cobra el SAT en abril.',
    desc: 'Calcula tu ISR del año, resta lo que ya te retuvieron y tus deducciones personales, y mira si tienes saldo a favor.',
    fuentes: [F.isr, FDED, F.lisr], ayuda: `Se restan las deducciones personales, con tope de 15% de tus ingresos o 5 UMA del año (${$f(5 * D.umaAnio)}), lo que sea menor. Al resultado se le aplica la tarifa anual de 2026. No incluye el subsidio para el empleo ni otros ingresos con reglas propias.`,
    campos: [din('ing', 'Ingresos gravados del año', 300000, 'Están en tu constancia de nómina, sin la parte exenta.'), din('ret', 'ISR que te retuvieron', 42000), din('ded', 'Deducciones personales con factura', 25000, 'Médicos, dentista, lentes, seguro de gastos médicos, intereses de hipoteca…')],
    calcular(v) {
      if (!(v.ing > 0)) return error('Escribe tus ingresos del año.');
      const d = Math.min(pos(v.ded), topeDed(v.ing)), i = isrAnio(v.ing - d), s = pos(v.ret) - i;
      return salida(s >= 0 ? 'Saldo a favor' : 'ISR por pagar', Math.abs(s), [['Deducciones que se aceptan', d], ['Base del impuesto', v.ing - d], ['ISR del año', i], ['ISR retenido', pos(v.ret)], ['Ahorro por deducciones', isrAnio(v.ing) - i]], [s >= 0 ? `El SAT te tendría que regresar unos <strong>${$f(s)}</strong>.` : `Te faltaría pagar <strong>${$f(-s)}</strong>. Lo puedes dividir en hasta seis pagos.`, pos(v.ded) > d ? `Solo cuentan ${$f(d)} de tus deducciones por el tope.` : '']);
    },
    claves: [/declaracion anual|isr anual|saldo a favor|devolucion|devuelve/], desdeTexto: h => ({ ing: h.montos[0], ret: h.montos[1] })
  });

  I({
    id: 'deducciones-personales', prioridad: 8, titulo: 'Tope de deducciones personales', corto: 'Cuánto puedes deducir y cuánto te regresa.',
    desc: 'Calcula el tope de tus deducciones personales y cuánto ISR te ahorra cada gasto con factura.',
    fuentes: [FDED, F.isr], ayuda: `El tope general es 15% de tus ingresos o 5 UMA del año (${$f(5 * D.umaAnio)}), lo que sea menor. Los lentes se aceptan hasta $2,500 y los gastos funerarios hasta 1 UMA anual (${$f(D.umaAnio)}). Las colegiaturas, los donativos y el ahorro para el retiro tienen límites aparte. Casi todo debe pagarse con tarjeta o transferencia.`,
    campos: [din('ing', 'Ingresos del año', 300000), din('med', 'Médicos, dentista y hospital', 15000), din('len', 'Lentes graduados', 3000), din('seg', 'Seguro de gastos médicos', 12000), din('hip', 'Intereses reales de hipoteca', 20000), din('fun', 'Gastos funerarios', 0)],
    calcular(v) {
      if (!(v.ing > 0)) return error('Escribe tus ingresos.');
      const s = pos(v.med) + Math.min(2500, pos(v.len)) + pos(v.seg) + pos(v.hip) + Math.min(D.umaAnio, pos(v.fun)), t = topeDed(v.ing), d = Math.min(s, t), a = isrAnio(v.ing) - isrAnio(v.ing - d);
      return salida('ISR que ahorras', a, [['Suma de tus gastos', s], ['Tu tope', t], ['Lo que se acepta', d], ['Todavía puedes deducir', t - d], ['Te regresan por cada $100', d ? a / d * 100 : 0]], `Con ${$f(d)} deducibles pagas <strong>${$f(a)}</strong> menos de ISR.`);
    },
    claves: [/deducci|deducible/], desdeTexto: h => ({ ing: primero(h) })
  });

  const COLE = { pre: ['Preescolar', 14200], pri: ['Primaria', 12900], sec: ['Secundaria', 19900], tec: ['Profesional técnico', 17100], pre2: ['Bachillerato', 24500] };
  I({
    id: 'colegiaturas', prioridad: 9, titulo: 'Deducción de colegiaturas', corto: 'Cuánto recuperas por nivel escolar.',
    desc: 'Calcula cuánto de la colegiatura puedes deducir según el nivel escolar y cuánto ISR recuperas.',
    fuentes: [FDED, F.isr], ayuda: 'Límites por alumno y por año: preescolar $14,200, primaria $12,900, secundaria $19,900, profesional técnico $17,100 y bachillerato $24,500. Universidad no se deduce. No cuentan inscripciones. La escuela debe tener reconocimiento oficial y la factura llevar la CURP del alumno.',
    campos: [din('ing', 'Tus ingresos del año', 360000), op('niv', 'Nivel', 'pri', Object.entries(COLE).map(([k, x]) => [k, x[0]])), din('col', 'Colegiatura mensual', 2500), num('mes', 'Meses pagados', 10, 'meses'), num('h', 'Hijos en ese nivel', 1)],
    calcular(v) {
      if (!(v.ing > 0) || !(v.col > 0) || !(v.mes > 0)) return error('Completa ingresos, colegiatura y meses.');
      const h = Math.max(1, entero(v.h)), t = COLE[v.niv][1], g = v.col * v.mes, d = Math.min(g, t) * h, a = isrAnio(v.ing) - isrAnio(v.ing - d);
      return salida('ISR que recuperas', a, [['Pagas en el año', g * h], ['Límite por alumno', t], ['Deducible', d]], `De ${$f(g * h)} puedes deducir ${$f(d)} y recuperar <strong>${$f(a)}</strong>.`);
    },
    claves: [/colegiatura/], desdeTexto: h => ({ col: primero(h), h: h.hijos || undefined })
  });

  I({
    id: 'resico', prioridad: 9, titulo: 'Calculadora de RESICO 2027', corto: 'Tu ISR mensual de 1% a 2.5%, con el nuevo tope de 5 millones.',
    desc: 'Calcula el ISR mensual de una persona física en el Régimen Simplificado de Confianza, con la tabla y el límite de ingresos de 2027.',
    fuentes: [F.reforma, F.lisr], ayuda: 'La tasa se aplica a todo lo que cobraste y facturaste en el mes, sin restar gastos: 1% hasta $25,000; 1.1% hasta $50,000; 1.5% hasta $83,333.33; 2% hasta $208,333.33 y 2.5% de ahí en adelante. Desde 2027 el tope anual sube de 3.5 a 5 millones. Las empresas que te pagan retienen 1.25%, que se resta.',
    campos: [din('ing', 'Ingresos cobrados en el mes, sin IVA', 40000), pct('pm', 'Parte cobrada a empresas', 50, 'Las empresas (personas morales) te retienen 1.25%.')],
    calcular(v) {
      if (!(v.ing > 0)) return error('Escribe tus ingresos del mes.');
      const t = tasaResico(v.ing), i = v.ing * t / 100, r = v.ing * Math.min(100, pos(v.pm)) / 100 * 0.0125;
      return salida('ISR a pagar en el mes', Math.max(0, i - r), [['Tasa', t, 'pct'], ['ISR del mes', i], ['Retenciones', 0 - r], ['Ingreso anual a este ritmo', v.ing * 12]], [`Pagas <strong>${n(t)}%</strong> de lo que cobras: ${$f(i)}.`, r > i ? 'Las retenciones superan el impuesto: la diferencia te queda a favor.' : '', v.ing * 12 > D.resicoTope ? 'A este ritmo pasas de 5 millones al año y saldrías del RESICO.' : '']);
    },
    claves: [/resico|simplificado de confianza/], desdeTexto: h => ({ ing: primero(h) })
  });

  I({
    id: 'resico-o-honorarios', prioridad: 10, titulo: '¿RESICO o actividad profesional?', corto: 'En qué régimen pagas menos según tus gastos.',
    desc: 'Compara el ISR anual en RESICO con el de actividad empresarial y profesional, donde sí puedes deducir gastos.',
    fuentes: [F.reforma, F.isr], ayuda: 'En RESICO pagas de 1% a 2.5% de todo lo que cobras. En actividad profesional pagas la tarifa anual sobre ingresos menos gastos y deducciones personales. No considera el IVA, que se paga en los dos.',
    campos: [din('ing', 'Ingresos del año, sin IVA', 480000), din('gas', 'Gastos deducibles del año', 200000), din('ded', 'Deducciones personales', 20000)],
    calcular(v) {
      if (!(v.ing > 0)) return error('Escribe tus ingresos.');
      if (v.ing > D.resicoTope) return error('Con más de 5 millones al año no puedes estar en RESICO.');
      const a = v.ing * tasaResico(v.ing / 12) / 100, b = isrAnio(Math.max(0, v.ing - pos(v.gas) - Math.min(pos(v.ded), topeDed(v.ing))));
      return salida('Diferencia al año', Math.abs(a - b), [['ISR en RESICO', a], ['ISR en actividad profesional', b]], a <= b ? `Pagas menos en <strong>RESICO</strong>. El otro régimen solo gana cuando tus gastos se acercan a lo que cobras.` : 'Con tantos gastos, pagas menos en <strong>actividad profesional</strong>.');
    },
    claves: [/resico (o|vs|contra)|que regimen/], desdeTexto: h => ({ ing: primero(h) })
  });

  I({
    id: 'recibo-honorarios', prioridad: 8, titulo: 'Calculadora de recibo de honorarios', corto: 'IVA, retenciones y cuánto te depositan.',
    desc: 'Calcula el IVA, la retención de ISR y la retención de IVA de tu factura por honorarios, o cuánto facturar para recibir lo que quieres.',
    fuentes: [F.lisr, F.liva], ayuda: 'Al subtotal se le suma 16% de IVA. Si el cliente es una empresa, te retiene ISR (10%, o 1.25% si estás en RESICO) y dos terceras partes del IVA (10.6667%). A personas físicas no se les hacen retenciones.',
    campos: [din('m', 'Monto', 10000), op('modo', 'Ese monto es…', 'sub', [['sub', 'Subtotal, antes de IVA'], ['dep', 'Lo que quiero que me depositen']]), op('reg', 'Tu régimen', 'hon', [['hon', 'Actividad profesional'], ['res', 'RESICO']]), op('cli', 'Tu cliente es', 'pm', [['pm', 'Empresa'], ['pf', 'Persona física']])],
    calcular(v) {
      if (!(v.m > 0)) return error('Escribe un monto.');
      const pm = v.cli === 'pm', ri = pm ? (v.reg === 'res' ? 0.0125 : 0.10) : 0, rv = pm ? 0.32 / 3 : 0, k = 1 + COM - ri - rv, s = v.modo === 'dep' ? v.m / k : v.m;
      return salida(v.modo === 'dep' ? 'Subtotal que tienes que facturar' : 'Te depositan', v.modo === 'dep' ? s : s * k, [['Subtotal', s], ['IVA (16%)', s * COM], ri && ['Retención de ISR', -s * ri], rv && ['Retención de IVA', -s * rv], ['Te depositan', s * k], ['IVA que guardas para el SAT', s * (COM - rv)]], [`Te llegan <strong>${$f(s * k)}</strong>, pero ${$f(s * (COM - rv))} son IVA que tienes que declarar.`, ri ? 'El ISR retenido se resta de tu pago mensual.' : '']);
    },
    claves: [/honorario|recibo|retencion/], desdeTexto: h => ({ m: primero(h), modo: /deposit|recibir|libre/.test(h.texto) ? 'dep' : undefined })
  });

  I({
    id: 'isr-actividad-empresarial', prioridad: 7, titulo: 'ISR mensual por actividad empresarial u honorarios', corto: 'Tu pago provisional acumulado del mes.',
    desc: 'Calcula el pago provisional de ISR de una persona física con actividad empresarial o profesional, con ingresos y gastos acumulados.',
    fuentes: [F.lisr, F.isr], ayuda: 'El pago es acumulado: ingresos menos gastos desde enero, con la tarifa mensual multiplicada por el número de meses. Se restan los pagos anteriores y las retenciones. Se declara a más tardar el día 17 del mes siguiente.',
    campos: [din('ing', 'Ingresos cobrados desde enero', 180000), din('gas', 'Gastos deducibles pagados desde enero', 60000), num('mes', 'Mes que declaras (1 a 12)', 6), din('pag', 'Pagos y retenciones anteriores', 8000)],
    calcular(v) {
      const m = Math.min(12, Math.max(1, entero(v.mes))); if (!(v.ing > 0)) return error('Escribe tus ingresos.');
      const b = Math.max(0, v.ing - pos(v.gas)), i = tarifa(b / m, D.isrMes), t = i.imp * m, x = Math.max(0, t - pos(v.pag));
      return salida('ISR a pagar este mes', x, [['Utilidad acumulada', b], ['ISR acumulado', t], ['Pagos y retenciones', 0 - pos(v.pag)], ['Tasa de tu renglón', i.tasa, 'pct']], `Este mes pagas <strong>${$f(x)}</strong>.`);
    },
    claves: [/actividad empresarial|pago provisional/], desdeTexto: h => ({ ing: primero(h) })
  });

  I({
    id: 'arrendamiento', prioridad: 8, titulo: 'Impuestos por rentar una propiedad', corto: 'ISR con deducción ciega de 35% e IVA si es local.',
    desc: 'Calcula el ISR e IVA que pagas al mes por rentar una casa, un departamento o un local, y compáralo con RESICO.',
    fuentes: [F.lisr, F.liva, F.isr], ayuda: 'Puedes deducir gastos reales o 35% de la renta sin comprobar nada, más el predial. Al resultado se le aplica la tarifa mensual. La casa habitación sin muebles no lleva IVA; los locales y lo amueblado, 16%. Si solo tienes esta renta como ingreso, el cálculo es directo; si tienes sueldo, el ajuste llega en la declaración anual.',
    campos: [din('r', 'Renta mensual, sin IVA', 12000), din('pre', 'Predial al mes', 200), op('u', 'Uso', 'casa', [['casa', 'Casa habitación'], ['local', 'Local u oficina']])],
    calcular(v) {
      if (!(v.r > 0)) return error('Escribe la renta.');
      const b = Math.max(0, v.r * 0.65 - pos(v.pre)), i = isrMes(b), s = v.r * tasaResico(v.r) / 100, iva = v.u === 'local' ? v.r * COM : 0;
      return salida('ISR del mes', i, [['Deducción ciega (35%)', v.r * 0.35], ['Base', b], ['Te queda', v.r - i], ['En RESICO pagarías', s], iva && ['IVA que cobras aparte', iva]], `De ${$f(v.r)} pagas <strong>${$f(i)}</strong> de ISR.${s < i ? ` En RESICO serían ${$f(s)}.` : ''}`);
    },
    claves: [/arrend|rent(o|ar|a) (mi |una |un )?(casa|depa|local|propiedad)|renta.*impuesto|impuesto.*renta/], desdeTexto: h => ({ r: primero(h) })
  });

  const PLAT = { t: ['Transporte y entregas', 2.1], v: ['Venta de productos y servicios', 2.5], h: ['Hospedaje', 4] };
  I({
    id: 'plataformas-digitales', prioridad: 9, titulo: 'Impuestos de Uber, Mercado Libre y Airbnb', corto: 'Cuánto te retiene la plataforma de ISR e IVA.',
    desc: 'Calcula la retención de ISR e IVA que te hacen las plataformas digitales según tu actividad y si diste tu RFC.',
    fuentes: [FPLAT, F.recargos, F.lisr], ayuda: 'ISR con RFC: 2.1% en transporte y entregas, 2.5% en ventas y servicios y 4% en hospedaje. Sin RFC: 20%. IVA: te retienen la mitad (8 puntos), o los 16 si no diste tu RFC. Si solo ganas por plataformas y no pasas de $300,000 al año, puedes elegir que la retención sea tu pago definitivo. La tasa de 2.5% sigue en la Ley de Ingresos de 2027.',
    campos: [din('ing', 'Ingresos del mes, sin IVA', 18000, 'Lo que pagan tus clientes, antes de la comisión.'), op('a', 'Actividad', 't', Object.entries(PLAT).map(([k, x]) => [k, x[0]])), siNo('rfc', '¿Diste tu RFC a la plataforma?', 'si')],
    calcular(v) {
      if (!(v.ing > 0)) return error('Escribe tus ingresos.');
      const c = v.rfc === 'si', t = c ? PLAT[v.a][1] : 20, i = v.ing * t / 100, w = v.ing * (c ? 0.08 : 0.16), def = v.ing * 12 <= 300000;
      return salida('Total que te retienen', i + w, [[`ISR (${n(t)}%)`, i], [`IVA (${c ? 8 : 16}%)`, w], c && ['IVA que declaras tú, si no eliges pago definitivo', v.ing * 0.08], ['Ingreso anual a este ritmo', v.ing * 12]], [`Te retienen <strong>${$f(i + w)}</strong> al mes.`, c ? (def ? 'A este ritmo no pasas de $300,000 al año: puedes elegir el pago definitivo.' : 'Pasas de $300,000 al año: la retención es solo un adelanto.') : `Con tu RFC serían ${$f(v.ing * (PLAT[v.a][1] / 100 + 0.08))}.`]);
    },
    claves: [/plataforma|retien.*(uber|didi|airbnb|mercado libre)|(uber|didi|airbnb|mercado libre).*(impuesto|sat|isr)/], desdeTexto: h => ({ ing: primero(h), a: /airbnb/.test(h.texto) ? 'h' : /mercado libre|amazon|vend/.test(h.texto) ? 'v' : undefined })
  });

  I({
    id: 'isr-venta-casa', prioridad: 9, titulo: 'ISR por vender una casa', corto: 'Si estás exento y cuánto pagarías si no.',
    desc: 'Estima el ISR por la venta de una casa o departamento, con la exención de 700,000 UDIS para tu casa habitación.',
    fuentes: [F.lisr, F.isr], ayuda: `Si es tu casa y no usaste la exención en los últimos tres años, no pagas ISR hasta 700,000 UDIS (${$f(700000 * D.udi)}). Si no, la ganancia es el precio menos el costo actualizado por inflación y los gastos. Se toma 20% del costo como terreno y el resto pierde 3% de valor por año. La ganancia se divide entre los años que tuviste la casa (hasta 20) para encontrar la tasa. El notario hace el cálculo definitivo.`,
    campos: [din('p', 'Precio de venta', 3500000), din('c', 'Precio al que la compraste', 1500000), num('a', 'Años desde la compra', 12, 'años'), pct('inf', 'Inflación anual promedio', 4.8), din('g', 'Mejoras, notario y comisiones', 200000), siNo('ex', '¿Es tu casa y puedes usar la exención?', 'no')],
    calcular(v) {
      if (!(v.p > 0) || !(v.c > 0) || !(v.a >= 0)) return error('Completa precios y años.');
      const a = entero(v.a), cons = v.c * 0.8 * Math.max(0.2, 1 - 0.03 * a), act = (v.c * 0.2 + cons) * Math.pow(1 + pos(v.inf) / 100, a), lim = 700000 * D.udi, prop = v.ex === 'si' ? Math.max(0, v.p - lim) / v.p : 1;
      const g = Math.max(0, (v.p - act - pos(v.g)) * prop), k = Math.max(1, Math.min(20, a)), ac = g / k, i = isrAnio(ac), t = ac ? i / ac : 0, x = i + (g - ac) * t;
      return salida('ISR estimado', x, [['Costo actualizado', act], ['Ganancia que paga impuesto', g], ['Tasa', t * 100, 'pct'], v.ex === 'si' && ['Límite de la exención', lim], ['Te queda de la venta', v.p - x]], x ? `Pagarías unos <strong>${$f(x)}</strong>, el ${n(x / v.p * 100, 1)}% del precio.` : 'No pagarías ISR por esta venta.');
    },
    claves: [/vend(er|i|o) (mi |una |la )?(casa|depa|terreno)|venta de (casa|inmueble)/], desdeTexto: h => ({ p: h.montos[0], c: h.montos[1] })
  });

  /* Código Fiscal de la CDMX, art. 113, vigente en 2026 [límite inferior, cuota fija, factor] */
  const isai = p => { const r = D.isai.filter(x => p >= x[0]).pop(); return { imp: r[1] + (p - r[0]) * r[2], r }; };
  I({
    id: 'isai-cdmx', prioridad: 9, titulo: 'ISAI en la Ciudad de México', corto: 'El impuesto por comprar casa o departamento en la CDMX.',
    desc: 'Calcula el Impuesto sobre Adquisición de Inmuebles de la Ciudad de México con la tarifa progresiva de su Código Fiscal.',
    fuentes: [FCDMX], ayuda: 'Impuesto = cuota fija + (valor − límite inferior) × factor. Se usa el valor más alto entre precio, avalúo y valor catastral. La tarifa es la de 2026: la CDMX actualiza las cuotas cada enero y todavía no pudimos confirmar la tabla de 2027, que suele cambiar poco.',
    campos: [din('p', 'Valor del inmueble', 3000000)],
    calcular(v) {
      if (!(v.p > 1)) return error('Escribe el valor del inmueble.');
      const x = isai(v.p); return salida('ISAI a pagar', x.imp, [['Límite inferior de tu rango', x.r[0]], ['Cuota fija', x.r[1]], ['Sobre el excedente', x.imp - x.r[1]], ['Tasa real', x.imp / v.p * 100, 'pct']], `Al comprar un inmueble de ${$f(v.p)} pagas <strong>${$f(x.imp)}</strong>, el ${n(x.imp / v.p * 100)}% de su valor.`);
    },
    claves: [/isai|adquisicion|traslado de dominio/], desdeTexto: h => ({ p: primero(h) })
  });

  const DEP = [1, 0.85, 0.725, 0.6, 0.5, 0.4, 0.3, 0.225, 0.15, 0.075];
  I({
    id: 'tenencia-cdmx', prioridad: 10, titulo: 'Tenencia y refrendo 2027 en la CDMX', corto: 'Si tu auto tiene subsidio y cuánto pagas.',
    desc: 'Calcula la tenencia de tu auto en la Ciudad de México, si te toca el subsidio de 100% y el refrendo de 2027.',
    fuentes: [{ t: 'Tenencia 2027 en la CDMX: reglas del Código Fiscal', url: 'https://www.oscarmirandaabogado.com/blog/tenencia-2027-cdmx' }, { t: 'Refrendo y subsidio 2027', url: 'https://www.excelsior.com.mx/ciudad-de-mexico/codigo-fiscal-2027-cdmx-nuevos-costos-refrendo-agua-tramites' }], ayuda: 'Tenencia = 3% del valor sin IVA, que baja cada año por un factor de depreciación (0.85 al año de uso y 0.075 desde el noveno). El subsidio es de 100% si el valor ya depreciado no pasa de $550,000 sin IVA ($638,000 con IVA). Eléctricos e híbridos pagan 0%. El refrendo de 2027 cuesta $789 y se paga siempre. No incluye el ajuste por inflación de los autos usados.',
    campos: [din('p', 'Precio de factura, con IVA', 750000), num('anio', 'Año modelo', 2026), siNo('ele', '¿Es eléctrico o híbrido?', 'no')],
    calcular(v) {
      if (!(v.p > 0) || !(v.anio > 1990)) return error('Completa precio y año modelo.');
      const k = Math.max(0, Math.min(9, 2027 - Math.floor(v.anio))), val = v.p / 1.16 * DEP[k], t = v.ele === 'si' ? 0 : val * 0.03, sub = val <= 550000;
      return salida('Pagas en total', (sub ? 0 : t) + 789, [['Valor depreciado, sin IVA', val], ['Tenencia', t], sub && t && ['Subsidio de 100%', -t], ['Refrendo', 789]], t === 0 ? 'No pagas tenencia por ser eléctrico o híbrido. Solo el refrendo.' : sub ? 'Tu auto <strong>tiene subsidio</strong>: solo pagas el refrendo si cumples antes del 31 de marzo y no debes años anteriores.' : `Tu auto pasa del límite del subsidio, así que pagas <strong>${$f(t)}</strong> de tenencia.`);
    },
    claves: [/tenencia|refrendo/], desdeTexto: h => ({ p: h.montos.filter(x => x > 5000)[0] })
  });

  I({
    id: 'compra-internacional', prioridad: 9, titulo: 'Impuestos por comprar en Shein, Temu o Amazon USA', corto: 'Cuánto pagas de importación según el origen.',
    desc: 'Calcula los impuestos de una compra por internet que llega por paquetería, según el país de origen y su valor en dólares.',
    fuentes: [{ t: 'Tasas de importación por paquetería', url: 'https://www.elimparcial.com/mexico/2026/10/08/cuanto-pagas-de-impuesto-al-comprar-en-shein-temu-o-aliexpress/' }], ayuda: 'Paquetería con despacho simplificado: tasa global de 33.5%. Desde Estados Unidos o Canadá: sin impuestos hasta 50 dólares, 17% de 50 a 117 dólares y 19% después, si el producto cumple el tratado. Muchas tiendas ya cobran el impuesto en el precio final.',
    campos: [num('usd', 'Valor de la compra con envío', 40, 'US$'), op('o', 'Viene de', 'x', [['x', 'China u otro país'], ['t', 'Estados Unidos o Canadá']]), num('tc', 'Tipo de cambio', D.dolar, 'pesos por dólar')],
    calcular(v) {
      if (!(v.usd > 0) || !(v.tc > 0)) return error('Completa valor y tipo de cambio.');
      const t = v.o === 'x' ? 33.5 : v.usd <= 50 ? 0 : v.usd <= 117 ? 17 : 19, p = v.usd * v.tc, i = p * t / 100;
      return salida('Impuestos', i, [['Compra en pesos', p], ['Tasa', t, 'pct'], ['Total', p + i]], [`Tu compra termina costando <strong>${$f(p + i)}</strong>.`, v.o === 't' && v.usd > 50 && v.usd < 58 ? 'Si bajas la compra a 50 dólares, no pagas nada.' : '', v.usd > 1000 ? 'Arriba de 1,000 dólares puede hacer falta un agente aduanal.' : '']);
    },
    claves: [/shein|temu|aliexpress|import|compr.*(internacional|estados unidos|china)/], desdeTexto: h => ({ usd: primero(h), o: /amazon|estados unidos|usa/.test(h.texto) ? 't' : undefined })
  });

  I({
    id: 'ieps-gasolina', prioridad: 8, titulo: 'IEPS de la gasolina 2027', corto: 'Cuánto de cada tanque se va en este impuesto.',
    desc: 'Calcula cuánto pagas de IEPS cada vez que cargas gasolina Magna, Premium o diésel con las cuotas de 2027.',
    fuentes: [FIEPS], ayuda: 'Cuotas federales desde el 1 de enero de 2027: Magna $6.9593 por litro, Premium $5.8768 y diésel $7.6483. Hacienda puede bajar la cuota por semanas con un estímulo. Además se pagan IVA y cuotas menores que no están en esta cuenta.',
    campos: [op('g', 'Combustible', 'm', [['m', 'Magna'], ['p', 'Premium'], ['d', 'Diésel']]), num('l', 'Litros por carga', 40, 'litros'), num('c', 'Cargas al mes', 4), din('p', 'Precio por litro', 24)],
    calcular(v) {
      if (!(v.l > 0) || !(v.p > 0)) return error('Completa litros y precio.');
      const q = { m: 6.9593, p: 5.8768, d: 7.6483 }[v.g], x = q * v.l, c = pos(v.c);
      return salida('IEPS por carga', x, [['Pagas por la carga', v.l * v.p], ['Parte que es IEPS', q / v.p * 100, 'pct'], ['IEPS al mes', x * c], ['IEPS al año', x * c * 12]], `De cada ${$f(v.p)} por litro, <strong>${$f(q)}</strong> son IEPS.`);
    },
    claves: [/ieps.*gasolina|gasolina.*(ieps|impuesto)/], desdeTexto: h => ({ l: primero(h) })
  });

  I({
    id: 'ieps-refrescos-cigarros', prioridad: 9, titulo: 'Impuesto a refrescos y cigarros 2027', corto: 'Cuánto pagas de IEPS al mes por consumirlos.',
    desc: 'Calcula cuánto IEPS pagas por refrescos con azúcar, bebidas con edulcorante y cigarros con las cuotas de 2027.',
    fuentes: [FIEPS], ayuda: 'Desde el 1 de enero de 2027: $3.2010 por litro con azúcar, $1.5580 por litro con edulcorantes y $0.9197 por cigarro. Los cigarros pagan además una tasa sobre el precio que no está incluida aquí.',
    campos: [num('a', 'Litros de refresco con azúcar por semana', 4, 'litros'), num('e', 'Litros de bebidas light o cero por semana', 0, 'litros'), num('c', 'Cigarros por día', 5)],
    calcular(v) {
      const a = pos(v.a) * 3.2010 * 52, e = pos(v.e) * 1.5580 * 52, c = pos(v.c) * 0.9197 * 365, t = a + e + c; if (!t) return error('Escribe cuánto consumes.');
      return salida('IEPS al año', t, [['Refrescos con azúcar', a], ['Bebidas con edulcorante', e], ['Cigarros', c], ['Al mes', t / 12]], `Pagas <strong>${$f(t)}</strong> al año solo de este impuesto.`);
    },
    claves: [/refresco|cigarro/]
  });

  I({
    id: 'recargos-sat', prioridad: 9, titulo: 'Recargos y actualización del SAT', corto: 'Cuánto debes por pagar tarde un impuesto.',
    desc: 'Calcula la actualización por inflación y los recargos de 2.07% mensual por pagar un impuesto fuera de tiempo.',
    fuentes: [F.reforma, F.recargos], ayuda: `Recargos por mora: ${n(D.mora)}% por cada mes o fracción, sobre el impuesto actualizado. La actualización depende del INPC: aquí usamos una inflación mensual aproximada. No incluye multas, que no se cobran si pagas antes de que el SAT te requiera.`,
    campos: [din('m', 'Impuesto que debías', 8000), num('k', 'Meses de atraso', 5, 'meses', 'Una fracción de mes cuenta como mes completo.'), pct('inf', 'Inflación mensual aproximada', 0.38)],
    calcular(v) {
      const k = Math.ceil(pos(v.k)); if (!(v.m > 0) || !k) return error('Completa el impuesto y los meses.');
      const a = v.m * Math.pow(1 + pos(v.inf) / 100, k), r = a * D.mora / 100 * k;
      return salida('Total a pagar', a + r, [['Impuesto original', v.m], ['Actualización', a - v.m], [`Recargos (${n(D.mora * k)}%)`, r]], `Por ${k} mes${k > 1 ? 'es' : ''} de atraso debes <strong>${$f(a + r - v.m)}</strong> más.`);
    },
    claves: [/recargo|atras.*sat|multa.*sat/], desdeTexto: h => ({ m: primero(h), k: h.meses || undefined })
  });

  I({
    id: 'parcialidades-sat', prioridad: 10, titulo: 'Pagar al SAT en parcialidades', corto: 'El pago inicial de 20% y las mensualidades.',
    desc: 'Calcula cómo queda una deuda con el SAT si la pagas en parcialidades, con las tasas de 2027.',
    fuentes: [F.recargos, F.reforma], ayuda: 'Pagas 20% de la deuda al solicitarlo y el resto en hasta 36 mensualidades iguales. Tasas mensuales de 2027: 1.42% hasta 12 meses, 1.63% de 13 a 24 y 1.97% más de 24.',
    campos: [din('m', 'Deuda total con recargos', 60000), num('k', 'Número de mensualidades', 12)],
    calcular(v) {
      const k = Math.min(36, entero(v.k)); if (!(v.m > 0) || !k) return error('Completa deuda y mensualidades.');
      const i = D.parcial.find(x => k <= x[0])[1], r = v.m * 0.8, p = pago(r, i / 100, k);
      return salida('Mensualidad', p, [['Pago inicial (20%)', v.m * 0.2], ['Tasa mensual', i, 'pct'], ['Recargos totales', p * k - r], ['Pagas en total', v.m * 0.2 + p * k]], `Das ${$f(v.m * 0.2)} al inicio y <strong>${$f(p)}</strong> durante ${k} meses.`);
    },
    claves: [/parcialidad/], desdeTexto: h => ({ m: primero(h), k: h.meses || undefined })
  });

  I({
    id: 'iva-por-pagar', prioridad: 8, titulo: 'IVA por pagar en el mes', corto: 'IVA cobrado menos IVA pagado, y la opción de 7%.',
    desc: 'Calcula cuánto IVA pagas al SAT en el mes y, si estás en RESICO, compáralo con la nueva opción de 7% sin acreditar gastos.',
    fuentes: [F.liva, F.reforma, F.recargos], ayuda: 'IVA por pagar = IVA que cobraste − IVA de tus gastos con factura − IVA que te retuvieron. Desde 2027 quienes están en RESICO pueden pagar 7% de lo que cobran sin restar el IVA de sus gastos; hay que avisar al SAT dentro de los 30 días posteriores al primer cobro del año. En la opción de 7% tampoco restamos aquí las retenciones.',
    campos: [din('v', 'Ventas cobradas en el mes, sin IVA', 50000), din('g', 'Gastos pagados con factura, sin IVA', 15000), din('r', 'IVA que te retuvieron', 0)],
    calcular(v) {
      if (!(v.v > 0)) return error('Escribe tus ventas.');
      const c = v.v * COM, a = pos(v.g) * COM, x = c - a - pos(v.r), s = v.v * 0.07;
      return salida(x >= 0 ? 'IVA por pagar' : 'IVA a favor', Math.abs(x), [['IVA cobrado', c], ['IVA de tus gastos', 0 - a], ['IVA retenido', 0 - pos(v.r)], ['Con la opción de 7% (RESICO)', s]], x < 0 ? `Tienes <strong>${$f(-x)}</strong> a favor.` : s < x ? `Si estás en RESICO, la opción de 7% te ahorraría <strong>${$f(x - s)}</strong> este mes.` : 'Te conviene el cálculo normal: tus gastos bajan bastante el IVA.');
    },
    claves: [/iva (por|a) pagar|acreditable|iva.*sat/], desdeTexto: h => ({ v: h.montos[0], g: h.montos[1] })
  });

  I({
    id: 'uma', prioridad: 8, titulo: 'Convertir UMA a pesos', corto: 'Multas, créditos y topes que vienen en UMA.',
    desc: 'Pasa de UMA a pesos o de pesos a UMA, por día, mes o año, con el valor vigente.',
    fuentes: [F.uma], ayuda: `UMA vigente: ${$f(D.uma)} diaria, ${$f(D.umaMes)} mensual y ${$f(D.umaAnio)} anual, desde el 1 de febrero de 2026. La de 2027 se publica en enero y rige desde el 1 de febrero de 2027.`,
    campos: [num('m', 'Cantidad', 20), op('modo', 'Convertir', 'u', [['u', 'De UMA a pesos'], ['p', 'De pesos a UMA']]), op('t', 'Tipo de UMA', 'd', [['d', 'Diaria'], ['m', 'Mensual'], ['a', 'Anual']])],
    calcular(v) {
      if (!(v.m > 0)) return error('Escribe una cantidad.');
      const k = { d: D.uma, m: D.umaMes, a: D.umaAnio }[v.t], u = v.modo === 'u', x = u ? v.m * k : v.m / k;
      return salida(u ? 'En pesos' : 'En UMA', x, [['Valor de la UMA', k], ['En salarios mínimos diarios de 2027', (u ? x : v.m) / D.sm, 'num']], u ? `${n(v.m)} UMA son <strong>${$f(x)}</strong>.` : `${$f(v.m)} son <strong>${n(x, 4)} UMA</strong>.`, { f: u ? undefined : 'num' });
    },
    claves: [/\buma\b/], desdeTexto: h => ({ m: primero(h) })
  });

  /* ==================== NEGOCIOS ==================== */
  const TERM = { mp: ['Mercado Pago Point', 3.5], clip: ['Clip', 3.6], sr: ['Konfío (Sr. Pago)', 3.5], bp: ['Billpocket', 3.5], otra: ['Otra', null] };
  N({
    id: 'comision-terminal', prioridad: 9, titulo: 'Comisión de terminal: Mercado Pago, Clip y más', corto: 'Cuánto te queda al cobrar con tarjeta.',
    desc: 'Calcula la comisión con IVA de tu terminal y cuánto recibes, o cuánto cobrar para que te quede lo que quieres.',
    fuentes: [FTER], ayuda: 'Comisión = venta × tasa × 1.16, porque la comisión lleva IVA. Tasas públicas de contado: Mercado Pago Point 3.5%, Clip 3.6%, Konfío 3.5% y Billpocket 3.5%, más IVA. Cambian seguido y puede haber promociones: si la tuya es otra, elige “Otra”. No incluye meses sin intereses.',
    campos: [din('m', 'Monto', 1000), op('modo', 'Ese monto es…', 'v', [['v', 'Lo que cobro'], ['q', 'Lo que quiero recibir']]), op('t', 'Terminal', 'mp', Object.entries(TERM).map(([k, x]) => [k, x[0]])), pct('o', 'Tasa si elegiste “Otra”', 2.99)],
    calcular(v) {
      const t = TERM[v.t][1] ?? v.o; if (!(v.m > 0) || !(t >= 0)) return error('Completa monto y tasa.');
      const k = t / 100 * 1.16, p = v.modo === 'q' ? v.m / (1 - k) : v.m, c = p * t / 100;
      return salida(v.modo === 'q' ? 'Tienes que cobrar' : 'Recibes', v.modo === 'q' ? p : p * (1 - k), [['Venta', p], [`Comisión (${n(t)}%)`, -c], ['IVA de la comisión', -c * COM], ['Recibes', p * (1 - k)], ['Costo real', k * 100, 'pct']], `De cada venta de ${$f(p)} se van <strong>${$f(p * k)}</strong> en comisión.`);
    },
    claves: [/terminal|\bclip\b|mercado ?pago|\bpoint\b|cobr.*tarjeta/], desdeTexto: h => ({ m: primero(h), t: /clip/.test(h.texto) ? 'clip' : undefined, modo: /recibir|quede/.test(h.texto) ? 'q' : undefined })
  });

  N({
    id: 'ganancia-mercado-libre', prioridad: 8, titulo: 'Ganancia por vender en Mercado Libre o Amazon', corto: 'Lo que queda después de comisión, envío e impuestos.',
    desc: 'Calcula tu ganancia real por producto al vender en Mercado Libre, Amazon u otra tienda en línea.',
    fuentes: [FPLAT], ayuda: 'Del precio con IVA salen la comisión, el costo fijo, el envío y las retenciones: 2.5% de ISR y 8% de IVA sobre el precio sin IVA. El resto del IVA lo pagas tú, menos el IVA de tu mercancía y de la comisión si tienes factura. La comisión depende de la categoría: revísala en tu cuenta.',
    campos: [din('p', 'Precio de venta, con IVA', 599), pct('c', 'Comisión', 15), din('f', 'Costo fijo por venta', 0), din('e', 'Envío que pagas tú', 70), din('k', 'Costo del producto, con IVA', 250), siNo('fac', '¿Tienes factura de tu compra?', 'si')],
    calcular(v) {
      if (!(v.p > 0) || !(v.k >= 0)) return error('Completa precio y costo.');
      const s = v.p / 1.16, com = v.p * pos(v.c) / 100 + pos(v.f), e = pos(v.e), isr = s * 0.025, iva = Math.max(0, s * COM - (com + e + (v.fac === 'si' ? v.k : 0)) / 1.16 * COM), g = v.p - com - e - v.k - isr - iva;
      return salida('Ganancia por venta', g, [['Comisión y costo fijo', -com], ['Envío', 0 - e], ['Costo del producto', -v.k], ['IVA neto', 0 - iva], ['ISR', -isr], ['Margen sobre el precio', g / v.p * 100, 'pct']], g > 0 ? `Te quedan <strong>${$f(g)}</strong> de cada venta de ${$f(v.p)}.` : `Pierdes <strong>${$f(-g)}</strong> en cada venta: sube el precio o baja costos.`, g > 0 ? { barra: [['Ganancia', g, COR.a], ['Producto', v.k, COR.d], ['Comisión y envío', com + e, COR.c], ['Impuestos', isr + iva, COR.b]] } : {});
    },
    claves: [/vend.*(mercado libre|amazon)|mercado libre/], desdeTexto: h => ({ p: primero(h) })
  });

  N({
    id: 'ganancia-uber', prioridad: 8, titulo: 'Cuánto gana un conductor de Uber o DiDi', corto: 'Tu ganancia real por hora, con gasolina e impuestos.',
    desc: 'Calcula cuánto te queda por manejar en Uber, DiDi o inDrive después de comisión, gasolina, desgaste y retenciones.',
    fuentes: [FPLAT], ayuda: 'A lo que pagan los pasajeros le restamos la comisión de la app, la gasolina, el desgaste del auto por kilómetro y las retenciones: 2.1% de ISR y 8% de IVA sobre el precio sin IVA. El desgaste incluye llantas, servicios y pérdida de valor.',
    campos: [din('v', 'Cobrado a pasajeros por semana', 7000), pct('c', 'Comisión de la app', 25), num('km', 'Kilómetros por semana', 900, 'km'), num('r', 'Rendimiento del auto', 14, 'km por litro'), din('g', 'Precio de la gasolina', 24), din('d', 'Desgaste por kilómetro', 1.2), din('o', 'Renta del auto, seguro y datos por semana', 500), num('h', 'Horas por semana', 45, 'horas')],
    calcular(v) {
      if (!(v.v > 0) || !(v.r > 0) || !(v.h > 0)) return error('Completa ingresos, rendimiento y horas.');
      const c = v.v * pos(v.c) / 100, gas = pos(v.km) / v.r * pos(v.g), d = pos(v.km) * pos(v.d), t = v.v / 1.16 * 0.101, g = v.v - c - gas - d - t - pos(v.o), m = D.sm * 6 / 46;
      return salida('Ganancia por semana', g, [['Comisión', -c], ['Gasolina', -gas], ['Desgaste', -d], ['Retenciones', -t], ['Otros gastos', 0 - pos(v.o)], ['Ganancia por hora', g / v.h]], `Te quedan <strong>${$f(g / v.h)}</strong> por hora. El salario mínimo de 2027 equivale a ${$f(m)} por hora.`);
    },
    claves: [/uber|didi|indrive/], desdeTexto: h => ({ v: primero(h) })
  });

  N({
    id: 'ganancia-airbnb', prioridad: 8, titulo: 'Cuánto deja un Airbnb en México', corto: 'Ingreso neto al mes con limpieza, comisión e impuestos.',
    desc: 'Calcula cuánto te deja rentar por noche después de la comisión, la limpieza, los gastos y las retenciones de ISR e IVA.',
    fuentes: [FPLAT, F.liva], ayuda: 'Las retenciones son de 4% de ISR y 8% de IVA sobre lo que cobras sin IVA. Los otros 8 puntos de IVA los declaras tú, así que también se restan. El impuesto estatal sobre hospedaje se cobra aparte al huésped: mira la calculadora por estado.',
    campos: [din('p', 'Precio por noche, sin IVA', 1200), pct('oc', 'Ocupación', 55), pct('c', 'Comisión de la plataforma', 15.5), din('l', 'Limpieza por estancia', 350), num('n', 'Noches por estancia', 3), din('g', 'Gastos fijos al mes', 5000, 'Mantenimiento, luz, internet, predial…')],
    calcular(v) {
      if (!(v.p > 0) || !(v.oc > 0) || !(v.n > 0)) return error('Completa precio, ocupación y noches.');
      const k = 30.4 * Math.min(100, v.oc) / 100, i = v.p * k, c = i * pos(v.c) / 100 * 1.16, l = k / v.n * pos(v.l), t = i * 0.04, g = i - c - l - t - pos(v.g);
      return salida('Te queda al mes', g, [['Noches ocupadas', k, 'num'], ['Ingresos sin IVA', i], ['Comisión con IVA', -c], ['Limpieza', -l], ['ISR (4%)', -t], ['Gastos fijos', 0 - pos(v.g)], ['IVA que cobras y entregas', i * COM]], `Con ${n(v.oc)}% de ocupación te quedan <strong>${$f(g)}</strong> al mes.`);
    },
    claves: [/airbnb|renta.*(noche|vacacional)/], desdeTexto: h => ({ p: primero(h), oc: h.pct || undefined })
  });

  N({
    id: 'tarifa-freelance', prioridad: 8, titulo: 'Cuánto cobrar por hora como freelance', corto: 'Tu tarifa con impuestos, vacaciones y horas sin cobrar.',
    desc: 'Calcula tu tarifa por hora para igualar el ingreso neto que quieres, con ISR, gastos, vacaciones y las horas que no se cobran.',
    fuentes: [F.reforma, F.lisr], ayuda: 'Sumamos el ingreso neto que quieres, tus gastos y un ahorro para aguinaldo y retiro. Después lo dividimos entre las horas que de verdad cobras. El ISR es el de RESICO, de 1% a 2.5%. El IVA se agrega aparte en la factura.',
    campos: [din('q', 'Ingreso neto que quieres al mes', 25000), din('g', 'Gastos de trabajo al mes', 3000), num('h', 'Horas de trabajo por semana', 40, 'horas'), pct('f', 'Horas que sí cobras', 65), num('s', 'Semanas libres al año', 4), pct('a', 'Ahorro para aguinaldo y retiro', 15)],
    calcular(v) {
      if (!(v.q > 0) || !(v.h > 0) || !(v.f > 0)) return error('Completa ingreso, horas y porcentaje.');
      const neto = (v.q * (1 + pos(v.a) / 100) + pos(v.g)) * 12; let b = neto; for (let k = 0; k < 20; k++) b = neto / (1 - tasaResico(b / 12) / 100);
      const h = v.h * Math.min(100, v.f) / 100 * (52 - Math.min(51, pos(v.s))), t = b / h;
      return salida('Tarifa por hora, más IVA', t, [['Horas que cobras al año', h, 'entero'], ['Tienes que facturar al mes', b / 12], ['Con IVA', t * 1.16], ['Día de 8 horas', t * 8]], `Cobra por lo menos <strong>${$f(t)}</strong> por hora, más IVA.`);
    },
    claves: [/freelance|cobrar por hora|tarifa/], desdeTexto: h => ({ q: primero(h) })
  });

  N({
    id: 'meses-sin-intereses-negocio', prioridad: 9, titulo: 'Cuánto cuesta ofrecer meses sin intereses', corto: 'Lo que absorbe tu negocio y el precio para no perder.',
    desc: 'Si vendes a meses sin intereses, calcula cuánto te descuentan y a qué precio vender para mantener tu ganancia.',
    fuentes: [FTER], ayuda: 'Al cobrar a meses te descuentan la comisión normal más una sobretasa, las dos con IVA. La sobretasa va de cerca de 5% a 3 meses a más de 27% a 24 meses, según la terminal: consulta la tuya en tu app. Por ley no puedes cobrar más por pagar con tarjeta, así que el costo se reparte en el precio general.',
    campos: [din('p', 'Precio de venta', 5000), pct('c', 'Comisión normal', 3.5), pct('s', 'Sobretasa por los meses', 5), din('k', 'Costo de lo que vendes', 3200)],
    calcular(v) {
      if (!(v.p > 0)) return error('Escribe el precio.');
      const a = pos(v.c) / 100 * 1.16, b = (pos(v.c) + pos(v.s)) / 100 * 1.16; if (b >= 1) return error('Revisa los porcentajes.');
      const g1 = v.p * (1 - a) - pos(v.k), g2 = v.p * (1 - b) - pos(v.k);
      return salida('Te cuesta ofrecer los meses', v.p * (b - a), [['Recibes de contado', v.p * (1 - a)], ['Recibes a meses', v.p * (1 - b)], ['Ganancia de contado', g1], ['Ganancia a meses', g2], ['Precio para ganar lo mismo', v.p * (1 - a) / (1 - b)]], `Tu ganancia baja de ${$f(g1)} a <strong>${$f(g2)}</strong> por venta.`);
    },
    claves: [/(ofrecer|vender).*(msi|meses sin)/], desdeTexto: h => ({ p: primero(h) })
  });
})();
