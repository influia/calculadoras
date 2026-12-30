/* Honduras: impuestos del SAR y de las alcaldías */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.hn.util;
  const { $f, n, D, F, entero, pos, isr, neto, parse, dias, fecha, habil, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const I = d => R(Object.assign({ cat: 'impuestos' }, d));
  const conM = h => ({ m: primero(h) });
  const [, [E1], [E2], [E3]] = D.isr;
  const TRAMOS = `Con la tabla de 2026 no se paga hasta ${$f(E1)} al año. Sigue con 15% hasta ${$f(E2)}, 20% hasta ${$f(E3)} y 25% de ahí en adelante. Cada porcentaje se aplica solo a la parte que cae en ese tramo. El SAR publica la de 2027 en los primeros meses del año.`;
  const vecinal = x => { let a = 0, s = 0; for (const [h, t] of [[5000, 1.5], [10000, 2], [20000, 2.5], [30000, 3], [50000, 3.5], [75000, 3.75], [100000, 4], [150000, 5], [Infinity, 5.25]]) { s += pos(Math.min(x, h) - a) * t / 1000; a = h; } return s; };

  I({
    id: 'isr-empleado', prioridad: 3, titulo: 'Impuesto sobre la renta de tu sueldo', tituloCorto: 'ISR del sueldo', corto: 'Cuánto te retienen por mes.',
    desc: 'Calculá cuánto te descuentan de impuesto sobre la renta por mes y por año con la tabla vigente del SAR.',
    fuentes: [F.isr, F.ret], ayuda: `Primero se restan 40,000 lempiras por gastos médicos y educativos, que no hace falta comprobar. ${TRAMOS}`,
    campos: [din('s', 'Sueldo por mes', 35000), din('o', 'Otros ingresos gravados en el año', 0, 'Bonos o comisiones que no estén en el sueldo.')],
    calcular(v) { if (!(v.s > 0)) return error('Escribí tu sueldo.'); const b = pos(v.s * 12 + pos(v.o) - D.medicos), r = isr(b); return salida('Impuesto por mes', r.x / 12, [['Impuesto por año', r.x], ['Ingreso gravado del año', b], ['Tu tramo más alto', r.p, 'pct'], ['Parte del ingreso que se va', r.x / (v.s * 12 + pos(v.o)) * 100, 'pct']], r.x ? `Te retienen <strong>${$f(r.x / 12)}</strong> por mes. El ${n(r.p)}% es solo para la parte que pasa el último límite.` : `No pagás impuesto: se empieza cerca de los ${$f((E1 + D.medicos) / 12)} por mes.`); },
    claves: [/\bisr\b|impuesto sobre la renta|impuesto.*sueldo/], desdeTexto: h => ({ s: primero(h) })
  });

  I({
    id: 'isr-independiente', prioridad: 5, titulo: 'Impuesto sobre la renta si trabajás por tu cuenta', tituloCorto: 'ISR independiente', corto: 'Con tus gastos y lo que te retuvieron.',
    desc: 'Calculá el impuesto anual de una persona que factura por su cuenta y cuánto falta pagar después de las retenciones.',
    fuentes: [F.isr, F.sar], ayuda: `Se paga sobre tus ingresos menos los gastos del trabajo con factura y los 40,000 de gastos médicos. ${TRAMOS} La declaración de un año se presenta hasta el 30 de abril del siguiente.`,
    campos: [din('i', 'Ingresos del año, sin ISV', 600000), din('g', 'Gastos con factura', 150000), din('r', 'Retenciones y pagos a cuenta que ya hiciste', 20000)],
    calcular(v) { if (!(v.i > 0)) return error('Escribí tus ingresos.'); const b = pos(v.i - pos(v.g) - D.medicos), t = isr(b), x = t.x - pos(v.r); return salida(x >= 0 ? 'Te falta pagar' : 'Saldo a tu favor', Math.abs(x), [['Ganancia gravada', b], ['Impuesto del año', t.x], ['Tu tramo más alto', t.p, 'pct'], ['Guardá por cada 100 lempiras cobrados', t.x / v.i * 100]], x >= 0 ? `El impuesto del año es ${$f(t.x)} y todavía debés <strong>${$f(x)}</strong>.` : `Te retuvieron más de lo que debés: tenés <strong>${$f(-x)}</strong> a favor.`); },
    claves: [/independiente.*(impuesto|renta)|declar.*renta/], desdeTexto: h => ({ i: h.montos[0], g: h.montos[1] })
  });

  I({
    id: 'gastos-medicos-isr', prioridad: 12, titulo: 'Deducción de gastos médicos y educativos', tituloCorto: 'Gastos médicos y educativos', corto: 'Cuánto impuesto te ahorra.',
    desc: 'Mirá cuánto baja tu impuesto sobre la renta gracias a los 40,000 lempiras de gastos médicos y educativos.',
    fuentes: [F.isr, F.ret], ayuda: 'Las personas restan 40,000 lempiras por año de su ingreso por honorarios médicos, educación y gastos parecidos. A los empleados se los descuentan en la planilla sin pedir facturas. Si tu retención parece alta, revisá que la hayan aplicado.',
    campos: [din('s', 'Sueldo por mes', 35000)],
    calcular(v) { if (!(v.s > 0)) return error('Escribí tu sueldo.'); const a = isr(v.s * 12).x, b = isr(pos(v.s * 12 - D.medicos)).x; return salida('Te ahorra en el año', a - b, [['Impuesto sin la deducción', a], ['Impuesto con la deducción', b], ['Por mes', (a - b) / 12]], a ? `Si tu empresa no la aplica, te están descontando <strong>${$f((a - b) / 12)}</strong> de más cada mes.` : 'Con ese sueldo no pagás impuesto, así que la deducción no cambia nada.'); },
    claves: [/gastos medicos|deduccion.*(medic|educ)|40,?000/], desdeTexto: h => ({ s: primero(h) })
  });

  I({
    id: 'pagos-a-cuenta', prioridad: 9, titulo: 'Pagos a cuenta del impuesto sobre la renta', tituloCorto: 'Pagos a cuenta', corto: 'Tres cuotas: junio, septiembre y diciembre.',
    desc: 'Calculá cuánto pagás en cada cuota adelantada del impuesto sobre la renta según el impuesto del año anterior.',
    fuentes: [F.sar], ayuda: 'Los comerciantes y profesionales adelantan el impuesto de este año en tres cuotas, que vencen el 30 de junio, el 30 de septiembre y el 31 de diciembre. Cada una es la cuarta parte del impuesto del año anterior. Lo que falte se paga con la declaración de abril.',
    campos: [din('m', 'Impuesto que pagaste por el año anterior', 40000), din('r', 'Lo que esperás que te retengan este año', 0), din('e', 'Impuesto que esperás para este año', 48000)],
    calcular(v) { if (!(v.m > 0)) return error('Escribí el impuesto del año anterior.'); const c = v.m / 4, s = pos(v.e) - c * 3 - pos(v.r); return salida('Cada cuota', c, [['Las tres juntas', c * 3], [s >= 0 ? 'Quedaría para abril' : 'Quedaría a tu favor', Math.abs(s)], ['Guardá por mes', pos(v.e) / 12]], `Pagás <strong>${$f(c)}</strong> en junio, septiembre y diciembre.`); },
    claves: [/pagos? a cuenta/], desdeTexto: conM
  });

  I({
    id: 'honorarios', prioridad: 4, titulo: 'Recibo por honorarios: cuánto te depositan', tituloCorto: 'Honorarios con retención', corto: 'Te retienen 12.5%.',
    desc: 'Calculá cuánto te deposita una empresa por tus servicios después de la retención, con o sin ISV.',
    fuentes: [F.sar, F.ret], ayuda: 'La empresa que te paga honorarios retiene 12.5% como adelanto de tu impuesto sobre la renta. No te la hacen si tenés constancia de pagos a cuenta del SAR. Si tu servicio lleva ISV, se suma 15% que después entregás al SAR.',
    campos: [din('m', 'Honorarios, sin ISV', 20000), siNo('r', '¿Te hacen la retención?', 'si'), siNo('i', '¿Cobrás ISV?')],
    calcular(v) { if (!(v.m > 0)) return error('Escribí el monto.'); const i = v.i === 'si' ? v.m * 0.15 : 0, r = v.r === 'si' ? v.m * D.honorarios / 100 : 0; return salida('Te depositan', v.m + i - r, [r && ['Retención de 12.5%', r], i && ['ISV que cobrás', i], i && ['Tuyo, sin el ISV', v.m - r], ['Para recibir limpio ese monto, cobrá', v.m / (v.r === 'si' ? 0.875 : 1)]], r ? 'La retención no se pierde: la restás en tu declaración de abril. Pedí la constancia.' : 'Sin retención, guardá una parte para el impuesto del año.'); },
    claves: [/honorario|recibo.*servicio|12\.5/], desdeTexto: conM
  });

  I({
    id: 'isv', prioridad: 1, titulo: 'Calculadora de ISV', tituloCorto: 'ISV', corto: 'Sumalo o sacalo de un precio.',
    desc: 'Agregá el 15% o el 18% de ISV a un precio o descubrí cuánto trae un precio que ya lo incluye.',
    fuentes: [F.sar], ayuda: 'El impuesto sobre ventas es 15%. Las bebidas alcohólicas, los cigarrillos y los boletos de avión en clase ejecutiva pagan 18%. No pagan la canasta básica, las medicinas, la educación ni la salud, entre otros.',
    campos: [din('m', 'Monto', 1500), op('q', '¿Qué querés hacer?', 'mas', [['mas', 'Sumar el ISV'], ['menos', 'Sacarlo del precio']]), op('t', 'Tasa', '15', [['15', '15%'], ['18', '18%']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribí el monto.'); const k = v.t / 100, a = v.q === 'mas', b = a ? v.m : v.m / (1 + k), i = b * k; return salida(a ? 'Precio con ISV' : 'Precio sin ISV', a ? b + i : b, [['ISV', i], a ? ['Precio sin ISV', b] : ['Precio con ISV', v.m]], a ? `A ${$f(b)} se le suman ${$f(i)} y queda en <strong>${$f(b + i)}</strong>.` : `De ${$f(v.m)}, <strong>${$f(i)}</strong> son ISV. No se saca restando ${v.t}%, porque el impuesto se calculó sobre el precio original.`); },
    claves: [/\bisv\b|impuesto sobre venta|\biva\b/], desdeTexto: h => ({ m: primero(h), q: /sin isv|sacar|quitar|incluid|desglos/.test(h.texto) ? 'menos' : undefined })
  });

  I({
    id: 'isv-por-pagar', prioridad: 6, titulo: 'ISV por pagar en el mes', tituloCorto: 'ISV del mes', corto: 'El que cobraste menos el que pagaste.',
    desc: 'Calculá cuánto ISV tenés que pagar al SAR en el mes o qué saldo a favor te queda.',
    fuentes: [F.sar], ayuda: 'Al ISV que cobraste en tus ventas se le resta el de tus compras con factura y el saldo a favor del mes anterior. Se declara y se paga en los primeros diez días del mes siguiente, aunque no hayas vendido.',
    campos: [din('v', 'Ventas del mes, sin ISV', 120000), din('c', 'Compras con factura, sin ISV', 70000), din('f', 'Saldo a favor del mes anterior', 0)],
    calcular(v) { const a = pos(v.v) * 0.15, b = pos(v.c) * 0.15, x = a - b - pos(v.f); if (!a && !b) return error('Escribí tus ventas y compras.'); return salida(x >= 0 ? 'Pagás al SAR' : 'Saldo a favor', Math.abs(x), [['ISV que cobraste', a], ['ISV de tus compras', b]], x >= 0 ? `Tenés que pagar <strong>${$f(x)}</strong>. Ese dinero no es ganancia: apartalo cuando cobrás.` : `Te queda <strong>${$f(-x)}</strong> a favor para el mes que viene.`); },
    claves: [/isv.*(mes|pagar|declar)/], desdeTexto: h => ({ v: h.montos[0], c: h.montos[1] })
  });

  I({
    id: 'regimen-simplificado', prioridad: 10, titulo: 'Régimen simplificado del ISV: ¿podés estar?', tituloCorto: 'Régimen simplificado', corto: 'Para negocios que venden hasta 250,000 al año.',
    desc: 'Mirá si tu negocio entra en el régimen simplificado del ISV según lo que vende por año.',
    fuentes: [F.sar], ayuda: `Es para quien tiene un solo local y vende hasta ${$f(D.simplificado)} por año. No cobra ISV ni lo declara cada mes: presenta una sola declaración anual de ventas. Como tampoco puede descontar el ISV de sus compras, ese impuesto es un costo.`,
    campos: [din('v', 'Ventas por mes', 18000), num('l', 'Locales', 1), din('c', 'Compras por mes con ISV', 9000)],
    calcular(v) { const a = pos(v.v) * 12, ok = a <= D.simplificado && entero(v.l) <= 1; if (!a) return error('Escribí tus ventas.'); return salida(ok ? 'Podés estar en el simplificado' : 'Te toca el régimen normal', a, [['Límite por año', D.simplificado], [a <= D.simplificado ? 'Te queda de margen' : 'Te pasás por', Math.abs(D.simplificado - a)], ['Máximo de ventas por mes', D.simplificado / 12], ['ISV de tus compras, por año', pos(v.c) * 12 * 0.15 / 1.15]], ok ? 'Tus ventas del año están dentro del límite. Guardá las facturas de compra y anotá lo que vendés.' : entero(v.l) > 1 ? 'Con más de un local no se puede usar este régimen.' : 'Tenés que cobrar ISV en tus ventas y declararlo cada mes.'); },
    claves: [/simplificado/], desdeTexto: h => ({ v: primero(h) })
  });

  I({
    id: 'isr-empresa', prioridad: 14, titulo: 'Impuesto sobre la renta de una empresa', tituloCorto: 'ISR de empresas', corto: '25% de la ganancia.',
    desc: 'Calculá el impuesto anual de una sociedad y lo que queda para los socios después de los dividendos.',
    fuentes: [F.sar, F.leyIsr], ayuda: 'La tasa es 25% de la ganancia. Si repartís ganancias a los socios, se retiene otro 10%. Las empresas grandes también tienen la aportación solidaria y el impuesto al activo neto, que no están en esta cuenta: consultalos con tu contador.',
    campos: [din('i', 'Ingresos del año', 3000000), din('g', 'Gastos deducibles', 2300000), pct('d', 'Parte de la ganancia que repartís', 100)],
    calcular(v) { const u = pos(v.i) - pos(v.g); if (!(v.i > 0)) return error('Escribí los ingresos.'); if (u <= 0) return salida('Impuesto', 0, [['Pérdida del año', -u]], 'Con pérdida no hay impuesto sobre la ganancia. Igual hay que presentar la declaración.'); const x = u * D.isrEmpresa / 100, q = (u - x) * Math.min(100, pos(v.d)) / 100; return salida('Impuesto de la empresa', x, [['Ganancia', u], ['Retención por dividendos', q * 0.1], ['Reciben los socios', q * 0.9], ['Impuesto total sobre la ganancia', (x + q * 0.1) / u * 100, 'pct']], `De ${$f(u)} de ganancia, la empresa paga <strong>${$f(x)}</strong>.`, { barra: [['Impuesto', x, COR.b], ['Dividendos, retención', q * 0.1, COR.e], ['Queda', u - x - q * 0.1, COR.a]] }); },
    claves: [/(empresa|sociedad).*(impuesto|isr|renta)|impuesto.*(empresa|sociedad)/], desdeTexto: h => ({ i: h.montos[0], g: h.montos[1] })
  });

  I({
    id: 'retenciones', prioridad: 13, titulo: 'Tabla de retenciones del SAR', tituloCorto: 'Retenciones', corto: 'Honorarios, dividendos, ganancias y alquileres.',
    desc: 'Calculá la retención de impuesto según el tipo de pago y mirá si es un adelanto o un pago definitivo.',
    fuentes: [F.sar, F.ret], ayuda: 'Es lo que descuenta quien paga y luego entrega al SAR dentro de los diez días del mes siguiente. Algunas son un adelanto que restás en tu declaración. Otras son un impuesto único: con eso se termina.',
    campos: [din('m', 'Monto del pago', 20000), op('q', 'Concepto', 'honorarios', [['honorarios', 'Honorarios profesionales'], ['dividendos', 'Dividendos'], ['ganancia', 'Ganancia de capital'], ['alquiler', 'Alquiler de vivienda de más de 15,000']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribí el monto.'); const [p, t] = { honorarios: [12.5, 'Es un adelanto: lo restás en tu declaración anual.'], dividendos: [10, 'Es un pago definitivo.'], ganancia: [10, 'Es un impuesto único sobre la ganancia, no sobre el precio de venta.'], alquiler: [10, 'Es un impuesto único: ese alquiler no se vuelve a gravar.'] }[v.q]; return salida('Retención', v.m * p / 100, [['Porcentaje', p, 'pct'], ['Quedan', v.m * (1 - p / 100)]], `De ${$f(v.m)} te quedan <strong>${$f(v.m * (1 - p / 100))}</strong>. ${t}`); },
    claves: [/retencion|dividendo/], desdeTexto: h => ({ m: primero(h), q: /dividendo/.test(h.texto) ? 'dividendos' : undefined })
  });

  I({
    id: 'impuesto-alquileres', prioridad: 11, titulo: 'Impuesto por alquilar una casa o apartamento', tituloCorto: 'Impuesto a alquileres', corto: '10% si pasa de 15,000 por mes.',
    desc: 'Mirá cuánto impuesto paga el dueño por el alquiler de una vivienda en Honduras y cuánto le queda.',
    fuentes: [F.sar], ayuda: 'El dueño paga un impuesto único de 10% cuando el alquiler de la vivienda pasa de 15,000 lempiras por mes. Se paga en los primeros diez días del mes siguiente. Si el alquiler es de hasta 15,000 no se aplica ese 10%.',
    campos: [din('m', 'Alquiler por mes', 18000), din('g', 'Gastos del dueño por mes', 1500)],
    calcular(v) { if (!(v.m > 0)) return error('Escribí el alquiler.'); const x = v.m > 15000 ? v.m * 0.1 : 0; return salida('Impuesto por mes', x, [['Te queda por mes', v.m - x - pos(v.g)], ['Impuesto por año', x * 12]], x ? `Pagás <strong>${$f(x)}</strong> por mes. ${v.m * 0.9 < 15000 ? 'Ojo: con un alquiler de 15,000 te quedaría más dinero que con este.' : ''}` : 'El alquiler no pasa de 15,000, así que no paga el 10%.'); },
    claves: [/impuesto.*alquiler|alquiler.*impuesto/], desdeTexto: conM
  });

  I({
    id: 'ganancia-capital', prioridad: 15, titulo: 'Impuesto al vender una casa o un terreno', tituloCorto: 'Ganancia de capital', corto: '10% de lo que ganaste.',
    desc: 'Calculá el impuesto por la ganancia de vender un inmueble y cuánto te queda en la mano.',
    fuentes: [F.sar, F.casa], ayuda: 'Se paga 10% de la diferencia entre lo que vendés y lo que te costó. Guardá la escritura de compra y las facturas de las mejoras. El 1.5% de tradición del bien suele pagarlo el comprador, pero se puede acordar otra cosa.',
    campos: [din('v', 'Precio de venta', 2500000), din('c', 'Lo que te costó', 1700000), din('g', 'Mejoras con factura', 150000), pct('k', 'Comisión de la agencia', 0)],
    calcular(v) { if (!(v.v > 0)) return error('Escribí el precio de venta.'); const k = v.v * pos(v.k) / 100, g = pos(v.v - pos(v.c) - pos(v.g)), x = g * 0.1; return salida('Impuesto', x, [['Ganancia', g], k && ['Comisión', k], ['Te queda de la venta', v.v - x - k]], g ? `De ${$f(v.v)} pagás <strong>${$f(x)}</strong> de impuesto.` : 'Vendés por lo mismo o menos de lo que te costó: no hay ganancia.'); },
    claves: [/ganancia de capital|vender.*(casa|terreno|apartamento)|venta.*(casa|terreno)/], desdeTexto: h => ({ v: h.montos[0], c: h.montos[1] })
  });

  I({
    id: 'impuesto-vecinal', prioridad: 2, titulo: 'Impuesto vecinal: cuánto pagás a la alcaldía', tituloCorto: 'Impuesto vecinal', corto: 'Con el descuento por pagar temprano.',
    desc: 'Calculá el impuesto personal o vecinal según lo que ganaste en el año y el descuento por pagar en enero.',
    fuentes: [F.vecinal, F.municipal], ayuda: 'Lo paga cada persona que tuvo ingresos, en la alcaldía donde vive. Se calcula por tramos, de 1.50 a 5.25 lempiras por cada mil que ganaste el año anterior. Se paga hasta el 31 de mayo y hay 10% de descuento si pagás antes del 31 de enero. La alcaldía puede sumar otras tasas a la solvencia.',
    campos: [din('s', 'Lo que ganaste en el año anterior', 216000), siNo('e', '¿Pagás antes del 31 de enero?', 'si')],
    calcular(v) { if (!(v.s > 0)) return error('Escribí tus ingresos del año.'); const b = vecinal(v.s), d = v.e === 'si' ? b * 0.1 : 0; return salida('Impuesto vecinal', b - d, [['Impuesto sin descuento', b], d && ['Descuento por pagar temprano', d], ['Por cada mil que ganaste', b / v.s * 1000]], `Pagás <strong>${$f(b - d)}</strong>. Con el recibo te dan la solvencia municipal, que piden para muchos trámites.`); },
    claves: [/vecinal|solvencia|impuesto personal/], desdeTexto: h => ({ s: primero(h) })
  });

  I({
    id: 'bienes-inmuebles', prioridad: 7, titulo: 'Impuesto sobre bienes inmuebles', tituloCorto: 'Bienes inmuebles', corto: 'Por cada mil del valor catastral.',
    desc: 'Calculá el impuesto anual de tu casa o terreno según el valor catastral y la tarifa de tu alcaldía.',
    fuentes: [F.municipal], ayuda: 'Cada alcaldía fija su tarifa: de 1.50 a 5.00 lempiras por cada mil en la ciudad y de 1.50 a 2.50 en el campo. A la vivienda donde vivís se le restan los primeros 20,000 lempiras de valor; algunos municipios dan una rebaja mayor, así que miralo en el plan de arbitrios. Se paga en agosto, con 10% de descuento si pagás hasta abril. Después se suma 2% de recargo y 1% de interés por mes.',
    campos: [din('m', 'Valor catastral', 900000), num('t', 'Tarifa de tu alcaldía', 3.5, 'por mil'), siNo('e', '¿Vivís ahí?', 'si'), din('x', 'Rebaja por ser tu vivienda', 20000), op('q', 'Cuándo pagás', 'a', [['d', 'Hasta abril'], ['a', 'Entre mayo y agosto'], ['t', 'Después de agosto']]), num('k', 'Meses de atraso', 0, 'meses')],
    calcular(v) { if (!(v.m > 0 && v.t > 0)) return error('Completá el valor y la tarifa.'); const b = pos(v.m - (v.e === 'si' ? pos(v.x) : 0)), x = b * v.t / 1000, d = v.q === 'd' ? x * 0.1 : 0, r = v.q === 't' ? x * 0.03 * Math.ceil(pos(v.k)) : 0; return salida('Pagás', x - d + r, [['Valor que paga', b], ['Impuesto del año', x], d && ['Descuento por pagar temprano', d], r && ['Recargo e interés', r]], x ? `Pagando hasta abril serían <strong>${$f(x * 0.9)}</strong>. Quien es de la tercera edad tiene además su descuento.` : 'El valor queda cubierto por la rebaja de la vivienda.'); },
    claves: [/bienes inmuebles|catastr|impuesto.*(casa|terreno)/], desdeTexto: conM
  });

  I({
    id: 'recargos-sar', prioridad: 8, titulo: 'Intereses del SAR por pagar tarde', tituloCorto: 'Intereses del SAR', corto: '3% por mes, hasta 36%.',
    desc: 'Calculá cuánto sube una deuda con el SAR por los meses de atraso.',
    fuentes: [F.sar], ayuda: 'El interés por pagar tarde es 3% por cada mes o parte de mes, con un tope de 36%. Aparte puede haber una multa por no haber presentado la declaración, que depende del tipo de contribuyente.',
    campos: [din('m', 'Impuesto que debés', 10000), num('k', 'Meses de atraso', 4, 'meses'), din('u', 'Multa por no declarar, si la hay', 0)],
    calcular(v) { const k = Math.ceil(pos(v.k)); if (!(v.m > 0 && k)) return error('Completá el monto y los meses.'); const i = v.m * Math.min(36, 3 * k) / 100, t = v.m + i + pos(v.u); return salida('Total a pagar', t, [['Intereses', i], v.u > 0 && ['Multa', v.u], k < 12 && ['Cada mes más suma', v.m * 0.03]], k >= 12 ? 'Ya llegaste al tope de 36%. Preguntá si hay una amnistía vigente antes de pagar.' : `El atraso agrega <strong>${$f(i)}</strong>. Si no podés pagar todo, declará igual y pedí un plan de pagos.`, { barra: [['Impuesto', v.m, COR.a], ['Intereses y multa', i + pos(v.u), COR.b]] }); },
    claves: [/recargo|mora|atras.*(sar|impuesto)|sar.*(tarde|atras)/], desdeTexto: h => ({ m: primero(h), k: h.meses })
  });

  I({
    id: 'vencimientos-sar', prioridad: 16, titulo: 'Fechas de pago del SAR y de la alcaldía', tituloCorto: 'Fechas de impuestos', corto: 'Qué se paga y qué día.',
    desc: 'Elegí un impuesto y mirá la próxima fecha límite para declararlo y pagarlo.',
    fuentes: [F.sar, F.vecinal], ayuda: 'Cuando el día cae en fin de semana o feriado mostramos el siguiente día hábil. Es una guía: confirmá siempre con el calendario del SAR o de tu alcaldía, porque a veces dan prórrogas.',
    campos: [op('q', 'Impuesto', 'isv', [['isv', 'ISV del mes'], ['ret', 'Retenciones del mes'], ['renta', 'Declaración anual de la renta'], ['cuenta', 'Pagos a cuenta'], ['vecinal', 'Impuesto vecinal']]), dt('h', 'Desde', '2027-01-15')],
    calcular(v) {
      const h = parse(v.h); if (!h) return error('Elegí la fecha.'); const [d, ms] = { isv: [10], ret: [10], renta: [30, [4]], cuenta: [30, [6, 9, 12]], vecinal: [31, [5]] }[v.q], L = [];
      for (let k = 0; k < 40 && L.length < 3; k++) { const m = h.getMonth() + k, x = new Date(h.getFullYear(), m, 1).getMonth() + 1; if (ms && !ms.includes(x)) continue; const f = habil(new Date(h.getFullYear(), m, x === 12 && v.q === 'cuenta' ? 31 : d)); if (f >= h) L.push(f); }
      return salida('Próximo vencimiento', fecha(L[0]), [['Faltan', dias(h, L[0]), 'num', 'días'], ['Después', fecha(L[1]), 'texto'], ['Y luego', fecha(L[2]), 'texto']], 'Aunque no hayas tenido movimiento, la declaración se presenta igual.', { f: 'texto' });
    },
    claves: [/venc.*(sar|impuesto|isv)|cuando.*(declar|sar)/], desdeTexto: () => ({})
  });

  I({
    id: 'tasa-de-seguridad', prioridad: 17, titulo: 'Tasa de seguridad: cuánto te cobra el banco', tituloCorto: 'Tasa de seguridad', corto: '2 lempiras por cada mil que sacás.',
    desc: 'Calculá la tasa de seguridad que descuenta el banco por retiros y otros débitos de tu cuenta.',
    fuentes: [F.seguridad], ayuda: 'El banco cobra 2 lempiras por cada mil o parte de mil en los retiros. En las cuentas de personas se aplica si el saldo promedio del mes anterior fue de 120,000 lempiras o más. Hay operaciones que no la pagan: preguntá en tu banco por las transferencias.',
    campos: [din('m', 'Monto de cada retiro', 10000), num('k', 'Retiros por mes', 4), din('p', 'Saldo promedio de tu cuenta', 150000)],
    calcular(v) { if (!(v.m > 0)) return error('Escribí el monto.'); const a = v.p >= 120000, x = a ? Math.ceil(v.m / 1000) * 2 : 0, k = Math.max(1, entero(v.k)); return salida('Por mes te cobran', x * k, [['Por cada retiro', x], ['Por año', x * k * 12]], a ? `Cada retiro de ${$f(v.m)} paga <strong>${$f(x)}</strong>.` : 'Tu saldo promedio es menor de 120,000, así que la cuenta de una persona no paga.'); },
    claves: [/tasa de seguridad|tason/], desdeTexto: conM
  });

  I({
    id: 'importar-un-paquete', prioridad: 18, titulo: 'Traer un paquete: impuestos y envío', tituloCorto: 'Compras por internet', corto: 'Compra, libras, arancel e ISV.',
    desc: 'Estimá cuánto te cuesta traer una compra del exterior: envío por libra, arancel de aduana e ISV.',
    fuentes: [F.sar, F.dolar], ayuda: 'El arancel depende del producto: casi siempre está entre 0% y 15%, y tu courier te lo puede confirmar. El ISV de 15% se calcula sobre el valor con envío y arancel. Si tu courier cobra una tarifa que ya incluye los impuestos, poné arancel cero, ISV en No y su precio por libra.',
    campos: [num('c', 'Precio de la compra', 80, 'dólares'), num('l', 'Peso', 4, 'libras'), num('e', 'Envío por libra', 4, 'dólares'), pct('a', 'Arancel', 15), siNo('i', '¿Se cobra ISV?', 'si'), num('t', 'Dólar', D.dolar[1], 'lempiras')],
    calcular(v) { if (!(v.c > 0 && v.t > 0)) return error('Completá el precio y el dólar.'); const f = pos(v.l) * pos(v.e), b = (v.c + f) * v.t, a = b * pos(v.a) / 100, i = v.i === 'si' ? (b + a) * 0.15 : 0, t = b + a + i; return salida('Te sale en total', t, [['Compra', v.c * v.t], ['Envío', f * v.t], ['Arancel', a], i && ['ISV', i], ['Sobre el precio de la tienda', (t / (v.c * v.t) - 1) * 100, 'pct']], `Compará <strong>${$f(t)}</strong> con el precio en una tienda de Honduras, que ya trae garantía.`, { barra: [['Compra', v.c * v.t, COR.a], ['Envío', f * v.t, COR.d], ['Impuestos', a + i, COR.b]] }); },
    claves: [/courier|amazon|shein|temu|compra.*internet|importar|paquete/], desdeTexto: h => ({ c: primero(h) })
  });
})();
