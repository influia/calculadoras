/* Guatemala: impuestos de personas, negocios, vivienda y vehículos */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.gt.util;
  const { $f, n, D, F, entero, pos, isrAnual, isrEmpleado, simplificado, porModelo, parse, mas, dias, fecha, habil, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const I = d => R(Object.assign({ cat: 'impuestos' }, d));
  const conM = h => ({ m: primero(h) }), ANIO = 2027;
  const TIPO = [['c', 'Carro, camioneta o picop'], ['m', 'Moto']], deTipo = h => /\bmoto/.test(h.texto) ? 'm' : undefined, deModelo = h => { const m = /\b(19[89]\d|20[0-2]\d)\b/.exec(h.texto); return m ? +m[1] : undefined; };

  I({
    id: 'iva', prioridad: 9, titulo: 'Calculadora de IVA', tituloCorto: 'IVA', corto: 'Sumar o sacar el 12% de un precio.',
    desc: 'Suma o quita el IVA de 12% de un precio en Guatemala.',
    fuentes: [F.leyIva], ayuda: 'El IVA es de 12% y en las tiendas ya viene dentro del precio. Para sacarlo de un precio que lo incluye se divide entre 1.12: restar 12% da mal.',
    campos: [din('m', 'Monto', 1500), op('q', 'El monto', 'c', [['c', 'Ya incluye IVA'], ['s', 'No incluye IVA']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const b = v.q === 's' ? v.m : v.m / 1.12, i = b * .12; return salida(v.q === 's' ? 'Total con IVA' : 'Precio sin IVA', v.q === 's' ? b + i : b, [['IVA', i], ['Precio sin IVA', b], ['Total', b + i]], `De IVA son <strong>${$f(i)}</strong>.`); },
    claves: [/\biva\b/], desdeTexto: h => ({ m: primero(h), q: /sumar|agregar|\bmas iva/.test(h.texto) ? 's' : undefined })
  });

  I({
    id: 'iva-del-mes', prioridad: 13, titulo: 'IVA a pagar en el mes', tituloCorto: 'IVA del mes', corto: 'Débito menos crédito fiscal.',
    desc: 'Calcula cuánto IVA le toca pagar a tu negocio este mes en el régimen general, restando el de tus compras.',
    fuentes: [F.leyIva, F.sat], ayuda: 'En el régimen general pagas la diferencia entre el IVA de tus ventas (débito) y el de tus compras con factura electrónica a tu nombre (crédito), menos lo que te retuvieron. Se declara y paga hasta el último día del mes siguiente.',
    campos: [din('a', 'Ventas del mes, con IVA', 45000), din('b', 'Compras del mes con factura, con IVA', 26000), din('r', 'IVA que te retuvieron', 0), din('s', 'Crédito fiscal del mes anterior', 0)],
    calcular(v) { const d = pos(v.a) / 1.12 * .12, c = pos(v.b) / 1.12 * .12, t = d - c - pos(v.r) - pos(v.s); return salida(t >= 0 ? 'Pagas' : 'Crédito a tu favor', Math.abs(t), [['Débito fiscal', d], ['Crédito fiscal', 0 - c], pos(v.r) && ['Retenciones', 0 - v.r], pos(v.s) && ['Crédito anterior', 0 - v.s]], t >= 0 ? `Te toca pagar <strong>${$f(t)}</strong>.` : `Te quedan <strong>${$f(-t)}</strong> a favor para el mes próximo.`); },
    claves: [/iva.*(mes|pagar|declar)|credito fiscal|debito fiscal/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });

  I({
    id: 'isr-empleado', prioridad: 10, titulo: 'ISR de empleados en 2027', tituloCorto: 'ISR de empleados', corto: 'Lo que te descuentan y desde cuánto pagas.',
    desc: 'Calcula cuánto ISR te descuentan de tu salario en 2027 y cuánto bajas con la planilla del IVA.',
    fuentes: [F.isr, F.leyIsr], ayuda: `Se suman los doce salarios con bonificación y se restan ${$f(D.isrDeduccion)} sin presentar nada, la cuota del IGSS y hasta Q12,000 de la planilla del IVA. Los ${$f(D.isrDeduccion)} son doce salarios mínimos con bonificación, por el Decreto 13-2026; en 2026 eran Q48,000. Por lo que queda se paga 5% hasta Q300,000 al año y 7% por lo que pasa. El aguinaldo y el Bono 14 están exentos hasta el valor de un salario.`,
    campos: [din('s', 'Salario por mes, sin bonificación', 9000), din('b', 'Bonificación por mes', D.bono), din('p', 'IVA de tus facturas en el año (planilla)', 0)],
    calcular(v) {
      if (!(v.s > 0)) return error('Escribe tu salario.'); const p = Math.min(D.planillaIva, pos(v.p)), r = isrEmpleado(v.s, v.b, p), z = isrEmpleado(v.s, v.b, 0); let a = 0, b = 60000; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (isrEmpleado(m, D.bono).x > 0) b = m; else a = m; }
      return salida('ISR por mes', r.x / 12, [['ISR del año', r.x], ['Base del impuesto', r.base], ['Ingreso del año', (v.s + pos(v.b)) * 12], ['IGSS que se resta', v.s * 12 * D.igss / 100], p && ['Te ahorras con la planilla', z.x - r.x], ['Se empieza a pagar desde un salario de', b]], r.x ? `Te descuentan cerca de <strong>${$f(r.x / 12)}</strong> por mes.` : 'Con ese salario <strong>no pagas ISR</strong> en 2027.');
    },
    claves: [/\bisr\b|impuesto sobre la renta/], desdeTexto: h => ({ s: primero(h) })
  });

  I({
    id: 'planilla-iva', prioridad: 12, titulo: 'Planilla del IVA: cuánto te ahorra', tituloCorto: 'Planilla del IVA', corto: 'Tus facturas bajan el ISR.',
    desc: 'Calcula cuánto baja tu ISR si presentas la planilla del IVA con las facturas de tus gastos.',
    fuentes: [F.isr, F.sat], ayuda: 'Si trabajas en planilla puedes restar del ingreso hasta Q12,000 por el IVA que pagaste en el año, con facturas a tu NIT. Se presenta en la SAT en los primeros diez días hábiles de enero. No te devuelven el IVA: baja la base sobre la que pagas 5% o 7%.',
    campos: [din('s', 'Salario por mes, sin bonificación', 10000), din('g', 'Gastos con factura por mes, con IVA', 5500)],
    calcular(v) { if (!(v.s > 0)) return error('Escribe tu salario.'); const i = pos(v.g) / 1.12 * .12 * 12, p = Math.min(D.planillaIva, i), a = isrEmpleado(v.s, D.bono).x, b = isrEmpleado(v.s, D.bono, p).x; return salida('Te ahorras en el año', a - b, [['IVA de tus facturas', i], ['Lo que se puede restar', p], ['ISR sin planilla', a], ['ISR con planilla', b], ['Gasto por mes para llegar al tope', D.planillaIva / .12 * 1.12 / 12]], a ? `Con la planilla pagas <strong>${$f(a - b)}</strong> menos de ISR.` : 'Con ese salario no pagas ISR, así que la planilla no te cambia nada.'); },
    claves: [/planilla.*iva/], desdeTexto: h => ({ s: h.montos[0], g: h.montos[1] })
  });

  I({
    id: 'pequeno-contribuyente', prioridad: 10, titulo: 'Calculadora de pequeño contribuyente 2027', tituloCorto: 'Pequeño contribuyente', corto: '5% de lo que facturas y el tope del año.',
    desc: 'Calcula cuánto pagas por mes como pequeño contribuyente y si tus ventas del año pasan el tope de 2027.',
    fuentes: [F.sat, F.minimoTabla], ayuda: `Pagas 5% de todo lo que facturas en el mes y ya no pagas ISR ni restas compras. El tope de ventas de 2027 es ${$f(D.pequenoTope)}, que son 125 salarios mínimos. Si lo pasas, tienes que cambiar de régimen. Se declara cada mes, aunque no hayas vendido nada.`,
    campos: [din('m', 'Lo que facturas por mes', 18000), din('y', 'Lo que ya facturaste este año', 0), num('k', 'Meses que faltan del año', 12, 'meses')],
    calcular(v) { if (!(v.m >= 0)) return error('Escribe lo que facturas.'); const t = pos(v.y) + v.m * Math.min(12, entero(v.k)), x = v.m * .05, q = D.pequenoTope; return salida('Pagas por mes', x, [['Te queda', v.m - x], ['Ventas del año', t], [t <= q ? 'Te faltan para el tope' : 'Pasas el tope por', Math.abs(q - t)], ['Tope por mes, si vendes parejo', q / 12]], [`Pagas <strong>${$f(x)}</strong> sobre ${$f(v.m)}.`, t > q ? 'Vas a pasar el tope: planea el cambio al régimen general con tu contador.' : '']); },
    claves: [/peque.?o contribuyente/], desdeTexto: conM
  });

  /* Todo por mes. v: ventas con IVA; c: compras con factura; g: gastos sin factura, como planilla */
  const regimenes = (v, c, g) => { const iva = (v - c) / 1.12 * .12, b = v / 1.12, u = b - c / 1.12 - g; return { p: v * .05, s: iva + simplificado(b), u: iva + pos(u) * .25 }; };
  I({
    id: 'que-regimen-conviene', prioridad: 11, titulo: 'Qué régimen de la SAT te conviene', tituloCorto: 'Qué régimen conviene', corto: 'Pequeño, opcional simplificado o utilidades.',
    desc: 'Compara cuánto pagarías por mes como pequeño contribuyente, en el régimen opcional simplificado y sobre utilidades.',
    fuentes: [F.sat, F.leyIsr, F.leyIva], ayuda: `Pequeño contribuyente: 5% de todo. Opcional simplificado: IVA más ISR de 5% sobre ingresos hasta Q30,000 al mes y 7% por lo que pasa. Sobre utilidades: IVA más 25% de la ganancia. Las compras con factura bajan el IVA solo en los dos últimos. No incluye el ISO. Tus clientes con contabilidad pueden preferir factura con crédito fiscal, que el pequeño contribuyente no da.`,
    campos: [din('a', 'Ventas por mes, con IVA', 35000), din('b', 'Compras con factura por mes, con IVA', 20000), din('c', 'Planilla y otros gastos sin IVA', 5000)],
    calcular(v) { if (!(v.a > 0)) return error('Escribe tus ventas.'); const r = regimenes(v.a, pos(v.b), pos(v.c)), z = v.a * 12 > D.pequenoTope, L = [['Pequeño contribuyente', r.p, !z], ['Opcional simplificado', r.s, true], ['Sobre utilidades', r.u, true]].filter(x => x[2]).sort((a, b) => a[1] - b[1]); return salida('Conviene', L[0][0], [...L.map(x => [x[0] + ', por mes', x[1]]), ['Diferencia por año entre el mejor y el peor', (L[L.length - 1][1] - L[0][1]) * 12]], [`Pagarías cerca de <strong>${$f(L[0][1])}</strong> por mes entre IVA e ISR.`, z ? 'Tus ventas pasan el tope de pequeño contribuyente.' : ''], { f: 'texto' }); },
    claves: [/(que|cual|cambiar).*regimen|regimen.*(sat|convien)/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });

  I({
    id: 'isr-simplificado', prioridad: 13, titulo: 'ISR opcional simplificado', tituloCorto: 'ISR simplificado', corto: '5% hasta Q30,000 y 7% después.',
    desc: 'Calcula el ISR del mes en el régimen opcional simplificado sobre ingresos de actividades lucrativas.',
    fuentes: [F.leyIsr, F.sat], ayuda: 'Se paga sobre los ingresos del mes sin IVA y sin restar gastos: 5% hasta Q30,000 y Q1,500 más 7% de lo que pasa. Si tu cliente te retuvo, solo pagas por lo que no te retuvieron. Se paga en los primeros diez días hábiles del mes siguiente.',
    campos: [din('m', 'Ingresos del mes, sin IVA', 40000), din('r', 'ISR que ya te retuvieron', 0)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe tus ingresos.'); const x = simplificado(v.m); return salida('Pagas', pos(x - pos(v.r)), [['ISR del mes', x], pos(v.r) && ['Retenido', 0 - v.r], ['Porcentaje real', x / v.m * 100, 'pct']], `El ISR del mes es de <strong>${$f(x)}</strong>.`); },
    claves: [/(isr|regimen).*simplificado/], desdeTexto: conM
  });

  I({
    id: 'isr-utilidades', prioridad: 17, titulo: 'ISR sobre utilidades e ISO', tituloCorto: 'ISR sobre utilidades', corto: '25% de la ganancia y el 1% del ISO.',
    desc: 'Calcula el ISR del año de tu negocio en el régimen sobre utilidades y cuánto pagas de ISO.',
    fuentes: [F.leyIsr, F.sat], ayuda: 'Se paga 25% de la ganancia, con contabilidad completa y pagos cada trimestre. El Impuesto de Solidaridad (ISO) es 1% por año sobre los ingresos brutos o el activo neto, lo que sea mayor, y se puede acreditar al ISR. No lo pagan los negocios con margen bruto de menos de 4% ni los que recién empiezan.',
    campos: [din('m', 'Ingresos del año, sin IVA', 900000), din('g', 'Costos y gastos deducibles', 740000), din('a', 'Activo neto', 300000)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe los ingresos.'); const u = pos(v.m - pos(v.g)), x = u * .25, i = Math.max(v.m, pos(v.a)) * .01; return salida('ISR del año', x, [['Ganancia', u], ['ISO del año', i], ['ISO por trimestre', i / 4], ['Pagas entre los dos, si acreditas', Math.max(x, i)], ['Te queda', u - Math.max(x, i)]], `El ISR sería de <strong>${$f(x)}</strong>.`); },
    claves: [/utilidades|\biso\b|solidaridad/], desdeTexto: h => ({ m: h.montos[0], g: h.montos[1] })
  });

  const CLI = { n: ['Una persona o empresa que no retiene', 0], e: ['Contribuyente especial u otro agente', 15], g: ['El Gobierno o una municipalidad', 25], x: ['Un exportador', 15], t: ['Pago con tarjeta', 15] };
  I({
    id: 'factura-profesional', prioridad: 11, titulo: 'Cuánto recibes de una factura', tituloCorto: 'Retenciones en tu factura', corto: 'Lo que te retienen de IVA e ISR.',
    desc: 'Calcula cuánto te depositan de una factura después de las retenciones de IVA e ISR, según tu régimen y quién te paga.',
    fuentes: [F.leyIva, F.leyIsr, F.sat], ayuda: 'En el régimen opcional simplificado las empresas con contabilidad te retienen ISR: 5% hasta Q30,000 sin IVA y 7% por lo que pasa. Los agentes de retención guardan además una parte del IVA: 15% en general y en tarjetas, 25% el sector público. A un pequeño contribuyente le retienen el 5% completo. No se retiene IVA en facturas de menos de Q2,500. Pide siempre la constancia.',
    campos: [din('m', 'Total de la factura, con IVA', 10000), op('r', 'Tu régimen', 's', [['s', 'Opcional simplificado'], ['p', 'Pequeño contribuyente'], ['u', 'Sobre utilidades']]), op('c', 'Quién te paga', 'e', Object.entries(CLI).map(([k, x]) => [k, x[0]]))],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el total.'); const pq = v.r === 'p', b = pq ? v.m : v.m / 1.12, iva = v.m - b, p = CLI[v.c][1], a = p && v.m >= 2500 ? (pq ? v.m * .05 : iva * p / 100) : 0, i = v.r === 's' && v.c !== 'n' && v.c !== 't' ? simplificado(b) : 0, t = v.m - a - i; return salida('Te depositan', t, [['Factura', v.m], !pq && ['IVA de la factura', iva], [pq ? 'Retención de 5%' : 'Retención de IVA', 0 - a], v.r === 's' && ['Retención de ISR', 0 - i], ['Te falta pagar a la SAT, sin restar compras', (pq ? v.m * .05 : iva) - a + (v.r === 's' ? simplificado(b) - i : 0)]], `De ${$f(v.m)} recibes <strong>${$f(t)}</strong>.`, { barra: [['Recibes', t, COR.a], ['Retención de IVA', a, COR.c], ['Retención de ISR', i, COR.b]] }); },
    claves: [/retencion|retienen|factura.*(profesional|recib)|honorarios/], desdeTexto: h => ({ m: primero(h), r: /peque/.test(h.texto) ? 'p' : undefined })
  });

  I({
    id: 'impuesto-alquiler', prioridad: 15, titulo: 'Impuestos si alquilas una propiedad', tituloCorto: 'Impuestos de un alquiler', corto: 'ISR de 7% efectivo e IVA.',
    desc: 'Calcula cuánto pagas de ISR e IVA por el alquiler de una casa, un apartamento o un local, y cuánto te queda.',
    fuentes: [F.alquiler, F.leyIsr], ayuda: 'El alquiler paga ISR de 10% sobre 70% de la renta, o sea 7%, porque la ley descuenta 30% por gastos. También paga IVA: 12% en el régimen general, que suele ir dentro del precio, o 5% si eres pequeño contribuyente, que en ese caso reemplaza a los dos.',
    campos: [din('m', 'Alquiler por mes, lo que te pagan', 4500), op('r', 'Tu régimen', 'g', [['g', 'General'], ['p', 'Pequeño contribuyente']]), din('g', 'Mantenimiento e IUSI por mes', 250)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el alquiler.'); const p = v.r === 'p', b = p ? v.m : v.m / 1.12, i = p ? v.m * .05 : b * .07, a = v.m - b, q = v.m - a - i - pos(v.g); return salida('Te queda por mes', q, [!p && ['IVA', a], [p ? 'Impuesto de 5%' : 'ISR', i], ['Gastos', pos(v.g)], ['Te queda por año', q * 12]], `De ${$f(v.m)} te quedan <strong>${$f(q)}</strong>.`, { barra: [['Te queda', pos(q), COR.a], ['Impuestos', a + i, COR.b], ['Gastos', pos(v.g), COR.c]] }); },
    claves: [/impuesto.*alquil|alquil.*(impuesto|isr|iva|sat)/], desdeTexto: conM
  });

  I({
    id: 'isr-ganancias-de-capital', prioridad: 18, titulo: 'ISR por intereses, dividendos y ventas de bienes', tituloCorto: 'ISR de capital', corto: '10%, 5% o exento.',
    desc: 'Calcula el ISR por intereses, dividendos, premios o la venta de un inmueble u otro bien en Guatemala.',
    fuentes: [F.leyIsr, F.iusi], ayuda: 'Los intereses pagan 10% y los dividendos 5%: normalmente ya te los retienen. La ganancia al vender un bien paga 10% sobre la diferencia entre lo que costó y lo que cobras. Desde el 1 de enero de 2027 las personas no pagan ISR por la ganancia de vender un inmueble en Guatemala, salvo quienes se dedican a eso (Decreto 18-2026).',
    campos: [op('q', 'Qué recibes', 'i', [['i', 'Intereses'], ['d', 'Dividendos o utilidades'], ['l', 'Premio de lotería o rifa'], ['v', 'Venta de un inmueble propio'], ['o', 'Venta de otro bien']]), din('m', 'Monto que recibes', 10000), din('c', 'Lo que te costó (si vendes algo)', 0)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const s = v.q === 'v' || v.q === 'o', g = s ? pos(v.m - pos(v.c)) : v.m, p = { i: 10, d: 5, l: 10, v: 0, o: 10 }[v.q], x = g * p / 100; return salida('ISR', x, [['Se paga sobre', g], ['Tasa', p, 'pct'], ['Te queda', v.m - x]], v.q === 'v' ? 'Desde 2027 una persona <strong>no paga ISR</strong> por la ganancia de vender su inmueble. Revisa los timbres o el IVA, que paga quien compra.' : `Pagas <strong>${$f(x)}</strong>.`); },
    claves: [/dividendo|ganancia de capital|impuesto.*interes|vender.*(casa|terreno).*impuesto/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1], q: /dividend/.test(h.texto) ? 'd' : /casa|terreno|inmueble/.test(h.texto) ? 'v' : undefined })
  });

  /* ---------- Inmuebles, vehículos y ciudad ---------- */
  I({
    id: 'iusi', prioridad: 11, titulo: 'IUSI 2027: cuánto pagas por tu propiedad', tituloCorto: 'IUSI', corto: 'Cero para vivienda; el resto, hasta 9 por millar.',
    desc: 'Calcula el IUSI de tu casa, local o terreno con la reforma del Decreto 18-2026 y compáralo con lo que pagabas.',
    fuentes: [F.iusi], ayuda: 'Desde 2027 la vivienda y los inmuebles de uso mixto pagan tasa cero. Los demás usos pagan 3 por millar si están inscritos en hasta Q500,000, 6 hasta Q1,000,000 y 9 desde ahí. Antes todos pagaban 2, 6 o 9 por millar según el valor. Lo que debes de 2026, con el trimestre que vence en enero, se paga igual. La reforma está cuestionada en la Corte de Constitucionalidad: confirma en tu municipalidad.',
    campos: [din('m', 'Valor inscrito en la municipalidad o DICABI', 350000), op('u', 'Uso', 'v', [['v', 'Vivienda o uso mixto'], ['o', 'Local, oficina u otro uso']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el valor inscrito.'); const a = v.m <= 2000 ? 0 : v.m <= 20000 ? 2 : v.m <= 70000 ? 6 : 9, b = v.u === 'v' ? 0 : v.m <= 5e5 ? 3 : v.m < 1e6 ? 6 : 9, x = v.m * b / 1000, y = v.m * a / 1000; return salida('IUSI del año', x, [['Por trimestre', x / 4], ['Tasa por millar', b, 'num'], ['Con la tabla anterior pagabas', y], ['Te ahorras por año', y - x]], b ? `Pagas <strong>${$f(x)}</strong> por año, en cuatro partes.` : `Por ser vivienda <strong>no pagas</strong> desde 2027. Antes eran ${$f(y)} por año.`); },
    claves: [/\biusi\b|impuesto.*(inmueble|casa|propiedad)/], desdeTexto: h => ({ m: primero(h), u: /local|oficina|bodega/.test(h.texto) ? 'o' : undefined })
  });

  I({
    id: 'calcomania', prioridad: 10, titulo: 'Impuesto de circulación 2027: cuánto pagas por la calcomanía', tituloCorto: 'Calcomanía', corto: 'Según el modelo y el valor de tu vehículo.',
    desc: 'Calcula el impuesto de circulación de tu carro o moto en 2027 según el modelo y el valor de la tabla de la SAT.',
    fuentes: [F.sat, F.vehiculos], ayuda: 'Se paga un porcentaje del valor que la SAT le pone a tu vehículo: de 2% los más nuevos a 0.2% los de 2018 o antes. A los de gasolina y diésel se les cobra la mitad. El mínimo antes del descuento es Q220 para carros y Q150 para motos. Los híbridos y eléctricos tienen una exención que baja con los años: si es mayor que la mitad, usamos esa. Vence el 31 de julio y pagar tarde lleva una multa igual al impuesto. El valor exacto está en tu Agencia Virtual.',
    campos: [din('m', 'Valor en la tabla de la SAT', 60000), num('y', 'Modelo', 2020), op('t', 'Vehículo', 'c', TIPO), op('e', 'Motor', 'g', [['g', 'Gasolina o diésel'], ['e', 'Híbrido o eléctrico']])],
    calcular(v) { const y = entero(v.y); if (!(v.m > 0) || y < 1950 || y > ANIO + 1) return error('Completa el valor y el modelo.'); const p = porModelo(D.circulacion, y)[1], a = Math.max(v.m * p / 100, v.t === 'm' ? 150 : 220), d = Math.max(50, v.e === 'e' ? porModelo(D.electrico, y)[1] : 0), x = a * (1 - d / 100); return salida('Pagas', x, [['Tasa de tu modelo', p, 'pct'], ['Impuesto sin descuento', a], ['Descuento', d, 'pct'], ['Si pagas después del 31 de julio, con multa', x * 2]], [`Por un modelo ${y} pagas cerca de <strong>${$f(x)}</strong>.`, v.m * p / 100 < (v.t === 'm' ? 150 : 220) ? 'Se aplica el mínimo.' : '']); },
    claves: [/calcomania|circulacion/], desdeTexto: h => ({ y: deModelo(h), m: h.montos.find(x => x > 2100), t: deTipo(h) })
  });

  I({
    id: 'traspaso-de-vehiculo', prioridad: 13, titulo: 'Costo del traspaso de un vehículo usado', tituloCorto: 'Traspaso de vehículo', corto: 'IVA, gestión y notario.',
    desc: 'Calcula cuánto cuesta el traspaso de un carro o una moto usados en Guatemala según el modelo.',
    fuentes: [F.vehiculos], ayuda: `En ${ANIO} los modelos 2024 y 2025 pagan un IVA fijo de Q1,000 (Q300 las motos) y los de 2023 o antes, Q500 (Q200 las motos). Los más nuevos pagan 12% del valor. La gestión cuesta Q120. El notario pone su precio. Quien vende tiene que estar al día con la calcomanía y las multas. Haz el traspaso apenas compres: hasta entonces las multas siguen a nombre de quien vendió.`,
    campos: [num('y', 'Modelo', 2018), op('t', 'Vehículo', 'c', TIPO), din('m', 'Valor en la tabla de la SAT (solo si es muy nuevo)', 0), din('a', 'Notario', 350), siNo('r', '¿Falta la tarjeta de circulación?')],
    calcular(v) { const y = entero(v.y); if (y < 1950 || y > ANIO + 1) return error('Revisa el modelo.'); const q = porModelo(D.traspaso, y), f = v.t === 'm' ? q[2] : q[1]; if (f == null && !(v.m > 0)) return error('Un modelo tan nuevo paga 12% del valor: escribe el valor.'); const i = f == null ? v.m * .12 : f, r = v.r === 'si' ? 60 : 0, t = i + 120 + pos(v.a) + r; return salida('Costo del traspaso', t, [['IVA', i], ['Gestión en la SAT', 120], ['Notario', pos(v.a)], r && ['Reposición de la tarjeta', r]], `Prepara <strong>${$f(t)}</strong>.`); },
    claves: [/traspaso|cambio de due.o/], desdeTexto: h => ({ y: deModelo(h), t: deTipo(h) })
  });

  I({
    id: 'boleto-de-ornato', prioridad: 13, titulo: 'Boleto de ornato 2027: cuánto te toca', tituloCorto: 'Boleto de ornato', corto: 'De Q4 a Q150, según lo que ganas.',
    desc: 'Mira cuánto pagas por el boleto de ornato según tu ingreso y cuánto sube si lo pagas después de febrero.',
    fuentes: [F.ornato], ayuda: 'Lo pagan una vez por año las personas de 18 a 65 años en su municipalidad. Se paga en enero y febrero; después hay una multa de 100%. No lo pagan quienes ganan hasta Q300 ni los adultos mayores. Lo piden para muchos trámites y para trabajar.',
    campos: [din('m', 'Ingreso por mes', 5000), num('k', 'Personas de tu casa con un ingreso parecido', 1, 'personas'), siNo('t', '¿Pagas después de febrero?')],
    calcular(v) { if (!(v.m >= 0)) return error('Escribe tu ingreso.'); const x = D.ornato.find(f => v.m <= f[0])[1], k = Math.max(1, entero(v.k)), t = x * k * (v.t === 'si' ? 2 : 1); return salida('Pagan', t, [['Boleto por persona', x], v.t === 'si' && ['De eso, multa', t / 2]], x ? `Con ese ingreso el boleto cuesta <strong>${$f(x)}</strong>.` : 'Con ese ingreso <strong>no se paga</strong>.'); },
    claves: [/ornato/], desdeTexto: conM
  });

  I({
    id: 'multa-sat', prioridad: 14, titulo: 'Multa de la SAT por declarar tarde', tituloCorto: 'Multa de la SAT', corto: 'Con la rebaja de 85% y la mora.',
    desc: 'Calcula la multa por presentar tarde una declaración a la SAT y la mora si además debías impuesto.',
    fuentes: [F.omisos], ayuda: 'La multa es de Q50 por día, hasta Q1,000 si la declaración es mensual, Q1,500 si es trimestral y Q5,000 si es anual. Si te pones al día por tu cuenta antes de que la SAT te lo pida, hay una rebaja de 85%. Si había impuesto por pagar se suma mora de 0.05% por día e intereses, que no calculamos porque la tasa cambia.',
    campos: [op('q', 'Declaración', '1000', [['1000', 'Mensual (IVA, pequeño contribuyente)'], ['1500', 'Trimestral'], ['5000', 'Anual']]), num('d', 'Días de atraso', 20, 'días'), num('k', 'Declaraciones atrasadas', 1), din('m', 'Impuesto que debías', 0), siNo('r', '¿La SAT ya te lo pidió?')],
    calcular(v) { const d = entero(v.d), k = Math.max(1, entero(v.k)); if (!d) return error('Escribe los días.'); const a = Math.min(+v.q, d * 50), b = a * (v.r === 'si' ? 1 : .15), m = pos(v.m) * .0005 * d; return salida('Multa', b * k, [['Por cada declaración', b], ['Sin rebaja sería', a * k], m && ['Mora', m], m && ['Total con el impuesto y la mora', b * k + m + v.m]], v.r === 'si' ? `La multa es de <strong>${$f(b * k)}</strong>.` : `Si te pones al día ahora pagas <strong>${$f(b * k)}</strong> de multa, en vez de ${$f(a * k)}.`); },
    claves: [/multa.*(sat|declara)|omiso|\bmora\b/], desdeTexto: h => ({ d: h.dias })
  });

  I({
    id: 'fechas-de-la-sat', prioridad: 16, titulo: 'Cuándo vence cada declaración de la SAT', tituloCorto: 'Fechas de la SAT', corto: 'IVA, ISR e ISO según el mes.',
    desc: 'Elige el mes que quieres declarar y mira hasta cuándo tienes para el IVA, el ISR, el ISO y las retenciones.',
    fuentes: [F.sat, F.asuetos], ayuda: 'El ISR simplificado y las retenciones se pagan en los primeros diez días hábiles del mes siguiente. El IVA y el pequeño contribuyente, hasta el último día. El ISO, dentro del mes que sigue al trimestre, y el ISR sobre utilidades trimestral también. Si el último día no es hábil, pasa al siguiente. La SAT publica cada año su calendario: confírmalo ahí.',
    campos: [num('y', 'Año', 2027), op('m', 'Mes que declaras', '1', ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'].map((x, i) => [String(i + 1), x]))],
    calcular(v) { const y = entero(v.y), m = +v.m; if (y < 2026 || y > 2035) return error('Revisa el año.'); let d = new Date(y, m, 0); for (let k = 0; k < 10; k++) d = habil(mas(d, 1)); const f = habil(new Date(y, m + 1, 0)); return salida('IVA, hasta el', fecha(f), [['Pequeño contribuyente', fecha(f), 'texto'], ['ISR simplificado y retenciones', fecha(d), 'texto'], m % 3 === 0 && ['ISO del trimestre', fecha(f), 'texto'], m === 12 && ['ISR anual', fecha(habil(new Date(y + 1, 2, 31))), 'texto']], `Lo del mes elegido se declara hasta el <strong>${fecha(f)}</strong>.`, { f: 'texto' }); },
    claves: [/(cuando|fecha|vence|calendario).*(sat|iva|declara)/]
  });
})();
