/* Perú: negocios, emprendedores y ventas */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pe.util;
  const { $f, n, D, F, entero, pos, error, salida, R, din, pct, num, op, siNo, COR, primero, notaUIT } = U;
  const N = d => R(Object.assign({ cat: 'negocios' }, d));
  const UIT = D.uit;
  const F_POS = { t: 'Comisiones de POS y billeteras en Perú', url: 'https://calculaperu.com/' }, F_ML = { t: 'Comisiones de Mercado Libre Perú', url: 'https://www.mercadolibre.com.pe/l/como-publicar-tus-productos' }, F_DET = { t: 'Detracciones: tasas por servicio', url: 'https://peruigvcalculadoras.com/tabla-de-detracciones/' };
  const REFORMA = 'El Gobierno anunció cambios al Nuevo RUS y al Régimen Especial, pero al 29 de diciembre de 2026 no estaban aprobados.';

  /* Costo de cada régimen por mes. ventas y compras sin IGV; gastos sin IGV que no dan crédito (sueldos, alquiler a persona) */
  function regimenes(vt, cp, gs, boletas) {
    const igv = Math.max(0, (vt - cp) * 0.18), util = Math.max(0, vt - cp - gs) * 12, an = vt * 12;
    const rus = vt * 1.18 <= 5000 ? 20 : vt * 1.18 <= 8000 ? 50 : null; // el RUS mide lo que cobras, y no separa IGV
    return [
      { id: 'rus', l: 'Nuevo RUS', v: boletas && rus && cp * 1.18 <= 8000 ? rus : null, igv: 0, renta: rus },
      { id: 'rer', l: 'Régimen Especial', v: an <= 525000 && cp * 12 <= 525000 ? igv + vt * 0.015 : null, igv, renta: vt * 0.015 },
      { id: 'rmt', l: 'MYPE Tributario', v: an <= 1700 * UIT ? igv + (Math.min(util, 15 * UIT) * 0.1 + Math.max(0, util - 15 * UIT) * 0.295) / 12 : null, igv, renta: (Math.min(util, 15 * UIT) * 0.1 + Math.max(0, util - 15 * UIT) * 0.295) / 12 },
      { id: 'rg', l: 'Régimen General', v: igv + util * 0.295 / 12, igv, renta: util * 0.295 / 12 }
    ];
  }
  N({
    id: 'que-regimen-conviene', prioridad: 9, titulo: '¿Qué régimen tributario me conviene?', corto: 'RUS, Especial, MYPE o General.',
    desc: 'Compara el Nuevo RUS, el Régimen Especial, el MYPE Tributario y el General con tus ventas, compras y gastos.',
    fuentes: [F.regimenes], ayuda: `Escribe los montos con IGV, como los ves en tus comprobantes. Los gastos sin IGV son sueldos o alquileres a personas. Suma IGV e impuesto a la renta por mes. No cuenta el costo del contador ni los libros, que en el Nuevo RUS no hacen falta. En el RUS solo puedes emitir boletas y no puedes ser empresa (persona jurídica). ${REFORMA} ${notaUIT}`,
    campos: [din('v', 'Ventas al mes, con IGV', 7000), din('c', 'Compras al mes, con IGV', 3500), din('g', 'Gastos sin IGV al mes', 1000), siNo('f', '¿Tus clientes te piden factura?')],
    calcular(v) {
      if (!(v.v > 0)) return error('Escribe tus ventas.'); const r = regimenes(v.v / 1.18, pos(v.c) / 1.18, pos(v.g), v.f === 'no'), ok = r.filter(x => x.v != null).sort((a, b) => a.v - b.v), m = ok[0];
      return salida(`Pagas menos en: ${m.l}`, m.v, r.map(x => x.v == null ? [x.l, 'No entras', 'texto'] : [x.l, x.v]), [`Con estos números, el <strong>${m.l}</strong> te cuesta ${$f(m.v)} al mes${ok[1] ? `, ${$f(ok[1].v - m.v)} menos que el ${ok[1].l}` : ''}.`, m.id === 'rus' ? 'En el RUS no puedes dar factura ni usar el IGV de tus compras.' : ''], { ranking: { titulo: 'IGV y renta por mes', filas: ok, actual: m.id } });
    },
    claves: [/(que|cual).*regimen|regimen.*(conviene|tributario)/], desdeTexto: h => ({ v: primero(h), c: h.montos[1] })
  });

  N({
    id: 'nuevo-rus', prioridad: 9, titulo: 'Nuevo RUS: tu cuota mensual', corto: 'S/ 20 o S/ 50 según tus ventas.',
    desc: 'Calcula tu cuota del Nuevo RUS, revisa si cumples los límites y cuánto te queda para el tope del año.',
    fuentes: [F.regimenes], ayuda: `Categoría 1: S/ 20 si no vendes ni compras más de S/ 5,000 al mes. Categoría 2: S/ 50 hasta S/ 8,000. El límite del año es de S/ 96,000 y tus activos no pueden pasar de S/ 70,000, sin contar local ni vehículo. Solo un local. ${REFORMA}`,
    campos: [din('v', 'Ventas del mes', 4500), din('c', 'Compras del mes', 2500), din('a', 'Ventas acumuladas del año', 40000), din('k', 'Valor de tus activos', 15000)],
    calcular(v) { const m = Math.max(pos(v.v), pos(v.c)); if (!m) return error('Escribe tus ventas.'); if (m > 8000 || v.a > 96000 || v.k > 70000) return salida('Cuota', 'Fuera del RUS', [['Límite del mes', 8000], ['Límite del año', 96000], ['Límite de activos', 70000]], 'Pasaste uno de los límites: te toca otro régimen desde el mes en que ocurrió.', { f: 'texto' }); const q = m <= 5000 ? 20 : 50; return salida('Cuota del mes', q, [['Categoría', q === 20 ? '1' : '2', 'texto'], ['Al año', q * 12], ['Te queda para el tope del año', 96000 - pos(v.a)]], `Pagas <strong>${$f(q)}</strong> al mes. Incluye IGV y renta.`); },
    claves: [/\brus\b/], desdeTexto: h => ({ v: primero(h) })
  });

  N({
    id: 'regimen-especial', prioridad: 12, titulo: 'Régimen Especial de Renta (RER)', corto: '1.5% de tus ventas más IGV.',
    desc: 'Calcula lo que pagas al mes en el Régimen Especial de Renta y revisa si cumples los límites.',
    fuentes: [F.regimenes], ayuda: `Pagas 1.5% de tus ingresos netos cada mes como pago definitivo, más el IGV. Límites: S/ 525,000 de ventas y de compras al año, S/ 126,000 en activos y 10 trabajadores por turno. No hay declaración anual. ${REFORMA}`,
    campos: [din('v', 'Ventas del mes, sin IGV', 20000), din('c', 'Compras del mes, sin IGV', 12000), num('t', 'Trabajadores', 3)],
    calcular(v) { if (!(v.v > 0)) return error('Escribe tus ventas.'); const i = (v.v - pos(v.c)) * 0.18, r = v.v * 0.015, ok = v.v * 12 <= 525000 && pos(v.c) * 12 <= 525000 && entero(v.t) <= 10; return salida('Pagas este mes', Math.max(0, i) + r, [['Renta (1.5%)', r], [i >= 0 ? 'IGV por pagar' : 'IGV a tu favor', Math.abs(i)], ['Ventas al año, a este ritmo', v.v * 12]], [`Pagas <strong>${$f(Math.max(0, i) + r)}</strong>.`, ok ? 'Estás dentro de los límites.' : 'Ojo: con estos números pasas los límites del régimen.']); },
    claves: [/\brer\b|regimen especial/], desdeTexto: h => ({ v: primero(h), c: h.montos[1] })
  });

  N({
    id: 'mype-tributario', prioridad: 10, titulo: 'Régimen MYPE Tributario', corto: '10% por las primeras 15 UIT de utilidad.',
    desc: 'Calcula el impuesto anual, los pagos a cuenta y lo que falta pagar en el Régimen MYPE Tributario.',
    fuentes: [F.regimenes, F.uit], ayuda: `Es para ingresos de hasta 1,700 UIT al año. La utilidad paga 10% hasta 15 UIT (${$f(15 * UIT)}) y 29.5% por el resto. Cada mes se adelanta 1% de los ingresos, si no pasas de 300 UIT en el año. ${notaUIT}`,
    campos: [din('v', 'Ventas del año, sin IGV', 400000), din('g', 'Costos y gastos del año', 310000)],
    calcular(v) { if (!(v.v > 0)) return error('Escribe tus ventas.'); const u = Math.max(0, v.v - pos(v.g)), a = Math.min(u, 15 * UIT) * 0.1, b = Math.max(0, u - 15 * UIT) * 0.295, pc = v.v * (v.v <= 300 * UIT ? 0.01 : 0.015); return salida('Impuesto del año', a + b, [['Utilidad', u], ['10% hasta 15 UIT', a], ['29.5% por el resto', b], ['Pagos a cuenta del año', pc], [a + b >= pc ? 'Falta pagar en la anual' : 'Saldo a favor', Math.abs(a + b - pc)], ['Ahorras frente al Régimen General', u * 0.295 - a - b]], [`Pagas <strong>${$f(a + b)}</strong> por el año.`, v.v > 1700 * UIT ? 'Ojo: tus ventas pasan de 1,700 UIT y te toca el Régimen General.' : '']); },
    claves: [/mype tributario|\brmt\b/], desdeTexto: h => ({ v: primero(h), g: h.montos[1] })
  });
  N({
    id: 'regimen-general', prioridad: 13, titulo: 'Impuesto a la renta de empresas', corto: '29.5% de la utilidad.',
    desc: 'Calcula el impuesto a la renta de tercera categoría en el Régimen General y sus pagos a cuenta.',
    fuentes: [F.regimenes], ayuda: 'La empresa paga 29.5% de su utilidad después de los ajustes tributarios. Cada mes adelanta 1.5% de los ingresos o el coeficiente del año anterior, el que sea mayor. Suma a la utilidad los gastos que SUNAT no acepta. No descuenta la participación de trabajadores: réstala en gastos.',
    campos: [din('v', 'Ingresos del año, sin IGV', 1200000), din('g', 'Costos y gastos', 1000000), din('a', 'Gastos que SUNAT no acepta', 15000), din('p', 'Pérdida de años anteriores', 0)],
    calcular(v) { if (!(v.v > 0)) return error('Escribe tus ingresos.'); const u = Math.max(0, v.v - pos(v.g) + pos(v.a) - pos(v.p)), x = u * 0.295, pc = v.v * 0.015; return salida('Impuesto del año', x, [['Utilidad tributaria', u], ['Pagos a cuenta (1.5%)', pc], [x >= pc ? 'Falta pagar en la anual' : 'Saldo a favor', Math.abs(x - pc)]], `La empresa paga <strong>${$f(x)}</strong>.`); },
    claves: [/regimen general|\b29\.?5\b|tercera categoria/], desdeTexto: h => ({ v: primero(h), g: h.montos[1] })
  });

  N({
    id: 'igv-por-pagar', prioridad: 9, titulo: 'IGV por pagar del mes', corto: 'IGV de ventas menos IGV de compras.',
    desc: 'Calcula el IGV que tienes que pagar este mes con tus ventas, tus compras con factura y el saldo a favor.',
    fuentes: [F.igv], ayuda: 'El IGV por pagar es el de tus ventas menos el de tus compras con factura. Las boletas de compra no dan crédito. Si tus compras superan a tus ventas, el saldo pasa al mes siguiente. Las retenciones y percepciones que te hicieron también se restan.',
    campos: [din('v', 'Ventas del mes, con IGV', 23600), din('c', 'Compras con factura, con IGV', 14160), din('s', 'Saldo a favor del mes anterior', 0), din('r', 'Retenciones y percepciones', 0)],
    calcular(v) { const a = pos(v.v) / 1.18 * 0.18, b = pos(v.c) / 1.18 * 0.18, x = a - b - pos(v.s) - pos(v.r); if (!pos(v.v) && !pos(v.c)) return error('Escribe tus ventas y compras.'); return salida(x >= 0 ? 'IGV por pagar' : 'Saldo a favor', Math.abs(x), [['IGV de tus ventas', a], ['IGV de tus compras', -b]], x >= 0 ? `Este mes pagas <strong>${$f(x)}</strong> de IGV.` : `No pagas: <strong>${$f(-x)}</strong> pasan al mes siguiente.`); },
    claves: [/igv (por pagar|a pagar|mensual|del mes)|credito fiscal/], desdeTexto: h => ({ v: primero(h), c: h.montos[1] })
  });

  N({
    id: 'detracciones', prioridad: 9, titulo: 'Calculadora de detracciones', corto: 'Cuánto te depositan en el Banco de la Nación.',
    desc: 'Calcula la detracción de una factura según el tipo de servicio y cuánto recibes en tu cuenta.',
    fuentes: [F_DET], ayuda: 'Es un porcentaje del total de la factura, con IGV, que tu cliente deposita en tu cuenta del Banco de la Nación para que pagues impuestos. Se aplica a facturas de más de S/ 700 (S/ 400 en transporte de carga). El depósito se redondea a soles enteros. Si tienes saldo acumulado, puedes pedir que se libere. SUNAT anunció en setiembre de 2026 que actualizará las tasas, pero no encontramos norma nueva.',
    campos: [din('m', 'Total de la factura, con IGV', 5900), op('t', 'Servicio', '12', [['12', 'Empresarial, consultoría, tercerización, mantenimiento y demás servicios: 12%'], ['10', 'Alquiler, comisión, fabricación por encargo, transporte de personas: 10%'], ['4', 'Construcción: 4%'], ['4t', 'Transporte de carga: 4%']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el total.'); const lim = v.t === '4t' ? 400 : 700, p = parseInt(v.t), x = v.m > lim ? Math.round(v.m * p / 100) : 0; return salida('Detracción', x, [['Recibes en tu cuenta', v.m - x], ['IGV de la factura', v.m / 1.18 * 0.18]], x ? `Tu cliente deposita <strong>${$f(x)}</strong> en el Banco de la Nación y te paga ${$f(v.m - x)}.` : `La factura no pasa de ${$f(lim)}: no hay detracción.`); },
    claves: [/detraccion/], desdeTexto: h => ({ m: primero(h) })
  });

  N({
    id: 'precio-de-venta', prioridad: 10, titulo: 'Precio de venta con IGV y ganancia', corto: 'Que el margen te quede de verdad.',
    desc: 'Calcula a cuánto vender un producto para ganar el margen que quieres, con IGV y comisión de cobro incluidos.',
    fuentes: [F.igv, F_POS], ayuda: 'El margen se calcula sobre el valor de venta sin IGV. Así, con 30% de margen, de cada S/ 100 sin IGV te quedan S/ 30. No es lo mismo que sumar 30% al costo. La comisión se cobra sobre el precio total y paga su propio IGV, que recuperas si estás en un régimen con crédito fiscal.',
    campos: [din('c', 'Costo del producto, sin IGV', 40), pct('m', 'Margen que quieres', 30), pct('k', 'Comisión por cobrar con tarjeta', 3.44), siNo('i', '¿Vendes con IGV?', 'si')],
    calcular(v) { const m = pos(v.m) / 100, g = v.i === 'si' ? 1.18 : 1, d = 1 - m - pos(v.k) / 100 * g; if (!(v.c > 0)) return error('Escribe el costo.'); if (d <= 0) return error('Con ese margen y esa comisión no hay precio que alcance.'); const b = v.c / d, p = b * g; return salida('Vende a', p, [['Valor sin IGV', b], ['IGV', p - b], ['Comisión', p * pos(v.k) / 100], ['Ganancia', b * m], ['Aumento sobre el costo', (b / v.c - 1) * 100, 'pct']], `Vende a <strong>${$f(p)}</strong> para ganar ${$f(b * m)} por unidad.`); },
    claves: [/precio de venta|a cuanto (vendo|vender)|margen/], desdeTexto: h => ({ c: primero(h), m: h.pct || undefined })
  });

  const POS = [['iz', 'Izipay', 3.44, 0.69, 1], ['yape', 'Yape Empresas', 2.95, 0, 1], ['culqi', 'Culqi', 3.44, 0, 1], ['mp', 'Mercado Pago', 3.49, 1, 1]];
  N({
    id: 'comision-pos', prioridad: 9, titulo: 'Comisiones por cobrar con tarjeta', corto: 'Izipay, Yape, Culqi y Mercado Pago.',
    desc: 'Compara cuánto te descuentan por cobrar con tarjeta o billetera digital en Perú y cuánto recibes.',
    fuentes: [F_POS], ayuda: 'Son tasas publicadas de referencia de fines de 2026, para crédito: Izipay 3.44% más S/ 0.69, Culqi desde 3.44%, Mercado Pago 3.49% más S/ 1 y Yape para empresas 2.95%. A la comisión se le suma IGV de 18%. Las tasas cambian según tu rubro, volumen y si la tarjeta es de débito o extranjera: mira la de tu contrato y escríbela.',
    campos: [din('m', 'Monto de cada venta', 80), num('k', 'Ventas al mes', 200), pct('p', 'Otra comisión que te ofrecen', 3)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const k = Math.max(1, entero(v.k)), f = [...POS, ['otra', 'La que te ofrecen', pos(v.p), 0]].map(a => ({ id: a[0], l: a[1], v: (v.m * a[2] / 100 + a[3]) * 1.18 * k })).sort((a, b) => a.v - b.v); return salida(`La más barata: ${f[0].l}`, f[0].v, f.map(x => [x.l, x.v]), `En ${n(k)} ventas pagarías <strong>${$f(f[0].v)}</strong> al mes. Con ${f[f.length - 1].l}, ${$f(f[f.length - 1].v)}.`, { ranking: { titulo: 'Comisión del mes, con IGV', filas: f, actual: f[0].id } }); },
    claves: [/izipay|culqi|niubiz|\bpos\b|comision.*(tarjeta|yape|cobrar)/], desdeTexto: h => ({ m: primero(h) })
  });

  N({
    id: 'ganancia-mercado-libre', prioridad: 9, titulo: 'Cuánto ganas por vender en Mercado Libre', corto: 'Con comisión, cargo fijo y envío.',
    desc: 'Calcula tu ganancia por cada venta en Mercado Libre Perú después de la comisión, el envío y el costo del producto.',
    fuentes: [F_ML], ayuda: 'La publicación clásica cobra entre 8% y 19% según la categoría y la premium, entre 12% y 23%. Por precios de hasta S/ 39 se suma un cargo fijo de S/ 2. Mira la comisión exacta de tu categoría al publicar y escríbela.',
    campos: [din('p', 'Precio de venta', 120), din('c', 'Costo del producto', 60), pct('k', 'Comisión de tu categoría', 14), din('e', 'Envío que pagas tú', 8), din('o', 'Empaque y otros', 2)],
    calcular(v) { if (!(v.p > 0)) return error('Escribe el precio.'); const k = v.p * pos(v.k) / 100, f = v.p <= 39 ? 2 : 0, g = v.p - k - f - pos(v.c) - pos(v.e) - pos(v.o), min = (pos(v.c) + pos(v.e) + pos(v.o)) / (1 - pos(v.k) / 100); return salida('Ganas por venta', g, [['Comisión', -k], f && ['Cargo fijo', -f], ['Costo del producto', -pos(v.c)], ['Envío y empaque', -pos(v.e) - pos(v.o)], ['Margen sobre el precio', g / v.p * 100, 'pct'], ['Precio mínimo para no perder', min]], g > 0 ? `Te quedan <strong>${$f(g)}</strong> por venta, antes de impuestos.` : 'Con este precio <strong>pierdes plata</strong> en cada venta.', { barra: g > 0 ? [['Producto', pos(v.c), COR.a], ['Comisión', k + f, COR.b], ['Envío y otros', pos(v.e) + pos(v.o), COR.d], ['Ganancia', g, COR.c]] : null }); },
    claves: [/mercado libre/], desdeTexto: h => ({ p: primero(h), c: h.montos[1] })
  });

  N({
    id: 'ganancia-taxi-app', prioridad: 9, titulo: 'Cuánto gana un taxista por aplicación', corto: 'Descuenta comisión, combustible y desgaste.',
    desc: 'Calcula lo que te queda manejando con Uber, inDrive, Cabify o Yango después de comisión, combustible y desgaste del auto.',
    fuentes: [F.combustible], ayuda: `Descuenta la comisión, el combustible de todos los kilómetros (también los vacíos) y un monto por kilómetro para llantas, aceite, mantenimiento y pérdida de valor. Precios de Lima del 28 de diciembre de 2026: gasolina regular ${$f(D.gasolina)} y GLP ${$f(D.glp)} por galón.`,
    campos: [din('v', 'Cobras por día', 220), pct('k', 'Comisión de la aplicación', 15), num('km', 'Kilómetros por día', 150, 'km'), num('r', 'Rinde tu auto', 40, 'km por galón'), din('p', 'Precio del galón', D.glp), din('d', 'Desgaste por kilómetro', 0.25), num('h', 'Horas por día', 10, 'horas'), num('m', 'Días al mes', 25, 'días')],
    calcular(v) { if (!(v.v > 0 && v.r > 0 && v.h > 0)) return error('Completa los datos.'); const k = v.v * pos(v.k) / 100, c = pos(v.km) / v.r * pos(v.p), d = pos(v.km) * pos(v.d), g = v.v - k - c - d; return salida('Te queda al mes', g * entero(v.m), [['Por día', g], ['Por hora', g / v.h], ['Comisión por día', -k], ['Combustible por día', -c], ['Desgaste por día', -d]], `De ${$f(v.v)} al día te quedan <strong>${$f(g)}</strong>, es decir, ${$f(g / v.h)} por hora.${g / v.h < D.rmv / 240 ? ' Es menos que la hora del sueldo mínimo.' : ''}`, { barra: g > 0 ? [['Te queda', g, COR.a], ['Comisión', k, COR.b], ['Combustible', c, COR.c], ['Desgaste', d, COR.d]] : null }); },
    claves: [/\buber\b|indrive|cabify|yango|taxi/], desdeTexto: h => ({ v: primero(h) })
  });

  N({
    id: 'tarifa-freelance', prioridad: 10, titulo: 'Cuánto cobrar como independiente', corto: 'Tu tarifa por hora con impuestos y descanso.',
    desc: 'Calcula tu tarifa por hora como independiente en Perú para ganar lo que quieres después de impuestos, gastos y vacaciones.',
    fuentes: [F.quinta, F.uit], ayuda: `Parte de lo que quieres ganar limpio al año, suma gastos y el impuesto de cuarta categoría, y divide entre las horas que de verdad facturas. La mayoría factura entre 60% y 70% de su tiempo: el resto se va en buscar clientes y administrar. ${notaUIT}`,
    campos: [din('g', 'Lo que quieres ganar al mes', 4000), din('c', 'Gastos al mes', 500, 'Internet, equipos, seguro, pensión.'), num('h', 'Horas de trabajo por semana', 40, 'horas'), pct('f', 'Horas que facturas', 65), num('d', 'Semanas de descanso al año', 4, 'semanas')],
    calcular(v) { const h = pos(v.h) * pos(v.f) / 100 * (52 - Math.min(51, entero(v.d))); if (!(v.g > 0) || !h) return error('Completa los datos.'); const meta = (v.g + pos(v.c)) * 12, imp = b => U.escala(Math.max(0, b - Math.min(b * 0.2, 24 * UIT) - 7 * UIT)).imp; let a = meta, b = meta * 2; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (m - imp(m) < meta) a = m; else b = m; } return salida('Cobra por hora', b / h, [['Facturación del año', b], ['Impuesto del año', imp(b)], ['Horas que facturas al año', h, 'entero'], ['Facturación por mes', b / 12]], `Para ganar ${$f(v.g)} limpios cobra por lo menos <strong>${$f(b / h)}</strong> la hora.`); },
    claves: [/freelanc|cuanto cobrar|tarifa/], desdeTexto: h => ({ g: primero(h) })
  });

  N({
    id: 'precio-menu', prioridad: 12, titulo: 'Cuánto cobrar por un menú', corto: 'Insumos, gas, personal y alquiler por plato.',
    desc: 'Calcula el precio de un menú o plato con insumos, gas, personal y alquiler, y cuántos tienes que vender para no perder.',
    fuentes: [F.igv, F.combustible], ayuda: 'Reparte los gastos fijos entre los platos que vendes en el mes y les suma los insumos de cada uno. En el Nuevo RUS pon 0% de IGV. En los demás regímenes, un restaurante mype usa 15% en 2027 y el resto, 18%.',
    campos: [din('i', 'Insumos por plato', 5.5), din('f', 'Gastos fijos al mes', 6000, 'Alquiler, sueldos, luz, agua y gas.'), num('p', 'Platos por día', 60), num('d', 'Días al mes', 26, 'días'), pct('g', 'Ganancia sobre el precio', 15), pct('t', 'IGV', 15)],
    calcular(v) { const q = entero(v.p) * entero(v.d); if (!(v.i > 0) || !q || v.g >= 100) return error('Completa los datos.'); const c = v.i + pos(v.f) / q, b = c / (1 - pos(v.g) / 100), p = b * (1 + pos(v.t) / 100); return salida('Cobra por plato', p, [['Costo de cada plato', c], ['Ganancia por plato', b - c], ['IGV', p - b], ['Ganancia al mes', (b - c) * q], ['Platos por día para no perder', pos(v.f) / (b - v.i) / entero(v.d), 'num']], `Cobra cerca de <strong>${$f(p)}</strong> por plato.`); },
    claves: [/menu|precio.*plato|restaurante/], desdeTexto: h => ({ i: primero(h) })
  });
})();
