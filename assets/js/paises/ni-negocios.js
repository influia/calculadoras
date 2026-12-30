/* Nicaragua: negocios, facturación y ventas */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.ni.util;
  const { $f, n, D, F, entero, pos, neto, tasaAct, irAct, error, salida, R, din, pct, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'negocios' }, d));
  const us = x => C.fmt(x, 'usd', 'ni');
  /* Cuota fija: [ingreso mensual hasta, cuota mínima, cuota máxima] */
  const CF = [[10000, 0, 0], [20000, 200, 500], [40000, 700, 1000], [60000, 1200, 2100], [80000, 2400, 3600], [100000, 4000, 5500]];

  T({
    id: 'cuota-fija', prioridad: 8, titulo: 'Calculadora de cuota fija', corto: 'Cuánto paga tu negocio por mes.',
    desc: 'Poné las ventas de tu negocio y mirá en qué rango de cuota fija de la DGI caés.',
    fuentes: [F.cuotaFija], ayuda: 'Es para personas con ventas de hasta C$100,000 por mes e inventario de hasta C$500,000. La DGI fija la cuota dentro de cada rango. Reemplaza el IR y el IVA, y se paga en los primeros 15 días del mes siguiente. La alcaldía cobra aparte.', campos: [din('v', 'Ventas por mes', 35000), din('i', 'Mercadería en inventario', 60000)],
    calcular(v) { if (!(v.v > 0)) return error('Escribí tus ventas.'); if (v.v > 100000 || v.i > 500000) return salida('Resultado', 'Régimen general', [['Límite de ventas por mes', $f(100000), 'texto'], ['Límite de inventario', $f(500000), 'texto']], 'Pasás un límite de la cuota fija: te toca llevar contabilidad y pagar IVA e IR.', { f: 'texto' }); const x = CF.find(c => v.v <= c[0]); return salida('Cuota por mes, hasta', x[2], [['Cuota mínima del rango', x[1]], ['Sobre tus ventas, como máximo', x[2] / v.v * 100, 'pct'], ['En el año, hasta', x[2] * 12]], x[2] ? `Pagás entre <strong>${$f(x[1])}</strong> y <strong>${$f(x[2])}</strong> por mes.` : 'Hasta C$10,000 de ventas la cuota es <strong>cero</strong>.', { ranking: { titulo: 'Cuota máxima según las ventas', filas: CF.map(c => ({ id: String(c[0]), l: `Hasta ${$f(c[0])}`, v: c[2] })), actual: String(x[0]) } }); },
    claves: [/cuota fija|pulperia.*(impuesto|paga)/], desdeTexto: h => ({ v: primero(h) })
  });
  T({
    id: 'cuota-fija-o-general', prioridad: 16, titulo: 'Cuota fija o régimen general', corto: 'Con cuál pagás menos.',
    desc: 'Compará lo que paga tu negocio al año en cuota fija y en el régimen general.',
    fuentes: [F.cuotaFija, F.irAct], ayuda: 'En el general pagás IR de 10% a 30% de la ganancia, con un mínimo de 1% de las ventas, y le cobrás IVA al cliente. En cuota fija no cobrás IVA, pero tampoco recuperás el de tus compras. Usamos el punto medio del rango de cuota.', campos: [din('v', 'Ventas por mes, sin IVA', 80000), din('g', 'Compras y gastos por mes', 55000)],
    calcular(v) { if (!(v.v > 0)) return error('Escribí tus ventas.'); const x = CF.find(c => v.v <= c[0]); if (!x) return error('Con más de C$100,000 por mes no se puede estar en cuota fija.'); const a = (x[1] + x[2]) / 2 * 12, u = pos(v.v - pos(v.g)) * 12, b = irAct(u, v.v * 12); return salida('Pagás menos en', a < b ? 'Cuota fija' : 'Régimen general', [['Cuota fija, por año', $f(a), 'texto'], ['General, IR del año', $f(b), 'texto'], ['Diferencia', $f(Math.abs(a - b)), 'texto']], 'En el régimen general también tenés que llevar libros y declarar cada mes.', { f: 'texto' }); },
    claves: [/cuota fija o|que regimen|regimen general/], desdeTexto: h => ({ v: primero(h) })
  });
  T({
    id: 'ir-empresa', prioridad: 13, titulo: 'IR de una empresa', corto: 'Un porcentaje de la ganancia o el pago mínimo.',
    desc: 'Calculá el IR anual de una empresa y compará con el pago mínimo definitivo sobre las ventas.',
    fuentes: [F.irAct, F.empresa], ayuda: 'Se paga lo que sea mayor: el IR sobre la ganancia o un porcentaje de los ingresos brutos. Con ingresos de hasta 12 millones por año, el IR va de 10% a 30% según la ganancia, y el porcentaje se aplica a toda. Por encima es 30%. Ese mínimo es de 3% para grandes contribuyentes, 2% para principales y 1% para los demás. Hay excepciones, como los tres primeros años de operación.', campos: [din('v', 'Ingresos brutos del año', 6000000), din('g', 'Costos y gastos deducibles', 5200000), op('t', 'Tipo de contribuyente', '1', [['1', 'Los demás (1%)'], ['2', 'Principal (2%)'], ['3', 'Grande (3%)']])],
    calcular(v) { if (!(v.v > 0)) return error('Escribí los ingresos.'); const u = pos(v.v - pos(v.g)), t = tasaAct(u, v.v), a = u * t / 100, b = v.v * v.t / 100, x = Math.max(a, b); return salida('IR del año', x, [['Ganancia', u], [`${t}% de la ganancia`, a], ['Pago mínimo', b], ['Ganancia después del IR', v.v - pos(v.g) - x]], a >= b ? `Se paga el <strong>${t}%</strong> de la ganancia.` : 'Se paga el <strong>mínimo</strong>, porque supera al IR sobre la ganancia.'); },
    claves: [/\bir\b.*empresa|utilidades|impuesto.*empresa/], desdeTexto: h => ({ v: h.montos[0], g: h.montos[1] })
  });
  T({
    id: 'anticipo-ir', prioridad: 17, titulo: 'Anticipo mensual de IR', corto: 'El 1%, 2% o 3% de tus ventas.',
    desc: 'Calculá el anticipo de IR que paga tu negocio cada mes y restá las retenciones que te hicieron.',
    fuentes: [F.empresa], ayuda: 'Es un adelanto del IR anual. Se paga hasta el día 15 del mes siguiente, junto con el IVA. Las retenciones que te hicieron tus clientes y la tarjeta se restan.', campos: [din('v', 'Ventas del mes, sin IVA', 500000), op('t', 'Tipo de contribuyente', '1', [['1', 'Los demás (1%)'], ['2', 'Principal (2%)'], ['3', 'Grande (3%)']]), din('r', 'Retenciones que te hicieron', 1500)],
    calcular(v) { if (!(v.v > 0)) return error('Escribí tus ventas.'); const a = v.v * v.t / 100, x = a - pos(v.r); return salida(x >= 0 ? 'Pagás este mes' : 'Saldo para el próximo', Math.abs(x), [['Anticipo', a], ['Retenciones', -pos(v.r)]], x >= 0 ? `Pagá <strong>${$f(x)}</strong> antes del 15.` : 'Este mes no pagás anticipo.'); },
    claves: [/anticipo/], desdeTexto: h => ({ v: primero(h) })
  });
  T({
    id: 'iva-mensual', prioridad: 12, titulo: 'IVA a pagar cada mes', corto: 'IVA de ventas menos IVA de compras.',
    desc: 'Calculá el IVA del mes: lo que cobraste a tus clientes menos el que pagaste en tus compras.',
    fuentes: [F.dgi], ayuda: 'Se declara y paga hasta el día 15 del mes siguiente. Si la resta da a favor, el saldo pasa al mes que viene. Solo cuenta el IVA de compras ligadas a tu negocio y con factura.', campos: [din('v', 'Ventas del mes, sin IVA', 200000), din('c', 'Compras del mes, sin IVA', 120000), din('s', 'Saldo a favor anterior', 0)],
    calcular(v) { const a = pos(v.v) * D.iva / 100, b = pos(v.c) * D.iva / 100, d = a - b - pos(v.s); return salida(d >= 0 ? 'IVA a pagar' : 'Saldo a favor', Math.abs(d), [['IVA de tus ventas', a], ['IVA de tus compras', -b], pos(v.s) && ['Saldo anterior', -v.s]], d >= 0 ? `Tenés que pagar <strong>${$f(d)}</strong> antes del 15.` : 'Este mes no pagás: el saldo pasa al próximo.'); },
    claves: [/\biva\b.*(mensual|mes|pagar|declar)/], desdeTexto: h => ({ v: h.montos[0], c: h.montos[1] })
  });
  T({
    id: 'impuesto-municipal', prioridad: 14, titulo: 'Impuesto municipal sobre ingresos', tituloCorto: 'Impuesto de la alcaldía', corto: '1% de las ventas de cada mes.',
    desc: 'Calculá lo que tu negocio paga a la alcaldía cada mes y sumá la matrícula del año.',
    fuentes: [F.municipal], ayuda: 'La alcaldía cobra 1% de los ingresos brutos del mes, hasta el día 15 del siguiente. Es aparte de la DGI. Los negocios chicos pueden tener una cuota fija municipal: preguntá en tu alcaldía.', campos: [din('v', 'Ventas por mes', 60000)],
    calcular(v) { if (!(v.v > 0)) return error('Escribí tus ventas.'); const a = v.v * 0.01, m = v.v * 0.02; return salida('Por mes', a, [['En el año', a * 12], ['Matrícula en enero (2%)', m], ['Total del año', a * 12 + m]], `Pagás <strong>${$f(a)}</strong> por mes a la alcaldía.`); },
    claves: [/alcaldia|municipal/], desdeTexto: h => ({ v: primero(h) })
  });
  T({
    id: 'matricula-alcaldia', prioridad: 18, titulo: 'Matrícula municipal de un negocio', tituloCorto: 'Matrícula municipal', corto: '2% del promedio de octubre a diciembre.',
    desc: 'Calculá la matrícula anual de tu negocio en la alcaldía con las ventas de los últimos tres meses del año.',
    fuentes: [F.municipal], ayuda: 'Se paga entre el 1 de diciembre y el 31 de enero. Es 2% del promedio mensual de ingresos brutos de octubre, noviembre y diciembre. Un negocio nuevo paga 1% del capital invertido.', campos: [din('a', 'Ventas de octubre', 55000), din('b', 'Ventas de noviembre', 60000), din('c', 'Ventas de diciembre', 90000)],
    calcular(v) { const p = (pos(v.a) + pos(v.b) + pos(v.c)) / 3; if (!p) return error('Escribí tus ventas.'); return salida('Matrícula del año', p * 0.02, [['Promedio de los tres meses', p], ['Por mes, si lo repartís', p * 0.02 / 12]], `Prepará <strong>${$f(p * 0.02)}</strong> para enero.`); },
    claves: [/matricula/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1], c: h.montos[2] })
  });
  T({
    id: 'comision-pos', prioridad: 11, titulo: 'Cobrar con tarjeta: comisión y retención', tituloCorto: 'Comisión del POS', corto: 'Lo que te deposita el banco.',
    desc: 'Mirá cuánto te deposita el banco cuando cobrás con tarjeta, después de la comisión y la retención de IR.',
    fuentes: [F.retenciones], ayuda: 'La comisión depende de tu contrato con el banco: poné la tuya. Además el banco retiene 1.5% de IR, que después restás en tu declaración. En cuota fija preguntá cómo se aplica.', campos: [din('v', 'Cobrás con tarjeta por mes', 50000), pct('c', 'Comisión del banco', 4, 'Está en tu contrato.'), pct('r', 'Retención de IR', 1.5), pct('i', 'IVA sobre la comisión', 15)],
    calcular(v) { if (!(v.v > 0)) return error('Escribí cuánto cobrás.'); const c = v.v * pos(v.c) / 100, i = c * pos(v.i) / 100, r = v.v * pos(v.r) / 100; return salida('Te depositan', v.v - c - i - r, [['Comisión', -c], ['IVA de la comisión', -i], ['Retención de IR', -r], ['Costo real', (c + i) / v.v * 100, 'pct']], `De ${$f(v.v)} te llegan <strong>${$f(v.v - c - i - r)}</strong>. La retención la recuperás en la declaración.`); },
    claves: [/\bpos\b|comision.*tarjeta|cobrar con tarjeta/], desdeTexto: h => ({ v: primero(h) })
  });
  T({
    id: 'precio-de-venta', prioridad: 10, titulo: 'Precio de venta con IVA y comisión', tituloCorto: 'Precio de venta', corto: 'A cuánto vender para ganar lo que querés.',
    desc: 'Calculá el precio final de un producto con tu ganancia, el IVA y la comisión de la tarjeta.',
    fuentes: [F.dgi], ayuda: 'La ganancia se calcula sobre el precio sin IVA. Si estás en cuota fija, poné 0 en IVA. Si no cobrás con tarjeta, poné 0 en comisión.', campos: [din('c', 'Costo del producto', 200), pct('g', 'Ganancia sobre el precio', 30), pct('i', 'IVA', D.iva), pct('t', 'Comisión de tarjeta', 4)],
    calcular(v) { const i = 1 + pos(v.i) / 100, k = 1 - pos(v.g) / 100 - pos(v.t) / 100 * i; if (!(v.c > 0)) return error('Escribí el costo.'); if (k <= 0) return error('La ganancia es demasiado alta para esa comisión.'); const b = v.c / k, p = b * i; return salida('Precio final', p, [['Precio sin IVA', b], ['IVA', p - b], ['Comisión', p * pos(v.t) / 100], ['Tu ganancia', b * pos(v.g) / 100]], `Vendelo a <strong>${$f(p)}</strong> para ganar ${$f(b * pos(v.g) / 100)}.`); },
    claves: [/precio de venta|a cuanto vend/], desdeTexto: h => ({ c: primero(h), g: h.pct })
  });
  T({
    id: 'tarifa-freelance', prioridad: 15, titulo: 'Cuánto cobrar la hora por tu cuenta', tituloCorto: 'Tarifa por hora', corto: 'Con INSS facultativo e IR adentro.',
    desc: 'Poné cuánto querés ganar limpio y calculamos cuánto cobrar por hora si trabajás por tu cuenta.',
    fuentes: [F.issa, F.irAct], ayuda: 'Suma al ingreso que querés el seguro facultativo del INSS (22.25% de lo que declares) y el IR de actividades económicas, de 10% a 30% de la ganancia. Las horas son las que de verdad le cobrás a un cliente, no las que pasás trabajando.', campos: [din('q', 'Querés ganar limpio por mes', 25000), din('g', 'Gastos de trabajo por mes', 4000), num('h', 'Horas que cobrás por semana', 25, 'horas'), num('s', 'Semanas de trabajo en el año', 46, 'semanas'), num('t', 'Precio del dólar', D.dolar, 'córdobas')],
    calcular(v) { const h = pos(v.h) * pos(v.s); if (!(v.q > 0 && h)) return error('Completá ingreso y horas.'); const base = Math.max(v.q, 6809.74), ss = base * D.facultativo / 100; let a = 0, b = v.q * 5 + 1e5; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (m - pos(v.g) - ss - irAct(pos(m - pos(v.g) - ss) * 12, m * 12) / 12 < v.q) a = m; else b = m; } const x = b * 12 / h; return salida('Cobrá por hora', x, [['En dólares', us(x / (v.t || D.dolar)), 'texto'], ['Facturá por mes', b], ['INSS facultativo', ss], ['IR', b - pos(v.g) - ss - v.q], ['Horas cobradas en el año', h, 'num']], `Cobrá al menos <strong>${$f(x)}</strong> la hora, más IVA si te corresponde.`); },
    claves: [/freelance|cuanto cobrar|tarifa por hora/], desdeTexto: h => ({ q: primero(h) })
  });
  T({
    id: 'empleado-o-independiente', prioridad: 19, titulo: 'Asalariado o por servicios profesionales', tituloCorto: 'Asalariado o servicios', corto: 'Cuál te deja más en el año.',
    desc: 'Compará un salario con prestaciones contra un contrato por servicios profesionales.',
    fuentes: [F.irAct, F.codigo, F.issa], ayuda: 'El salario suma aguinaldo, vacaciones pagadas e indemnización por antigüedad. En servicios pagás vos el INSS y no cobrás los días que no trabajás. Descontamos IR y seguro facultativo sobre el mismo ingreso.', campos: [din('a', 'Salario bruto por mes', 20000), din('b', 'Honorarios por mes', 25000), num('m', 'Meses que cobrarías por servicios', 11, 'meses')],
    calcular(v) { if (!(v.a > 0 && v.b > 0)) return error('Completá los dos montos.'); const x = neto(v.a).neto * 12 + v.a * 2, f = v.b * Math.min(12, pos(v.m)), ss = f * D.facultativo / 100, y = f - ss - irAct(pos(f - ss), f); return salida('Te deja más', x > y ? 'El salario' : 'Los servicios', [['Salario: neto, aguinaldo y antigüedad', $f(x), 'texto'], ['Servicios, después de INSS e IR', $f(y), 'texto'], ['Diferencia en el año', $f(Math.abs(x - y)), 'texto']], `Para empatar, los honorarios tendrían que ser cerca de <strong>${$f(v.b * x / y)}</strong> por mes.`, { f: 'texto' }); },
    claves: [/asalariado o|servicios profesionales o|contrato por servicios/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });
  T({
    id: 'ganancia-pulperia', prioridad: 20, titulo: 'Ganancia de una pulpería', corto: 'Lo que queda después de todos los gastos.',
    desc: 'Calculá cuánto deja tu pulpería o venta por mes, y cuánto tenés que vender por día para no perder.',
    fuentes: [F.cuotaFija, F.municipal], ayuda: 'La ganancia sobre las ventas cambia mucho por producto: en granos básicos suele ser baja y en golosinas, alta. Sumá tu cuota fija de la DGI y lo de la alcaldía en los gastos.', campos: [din('v', 'Ventas por día', 2500), pct('g', 'Ganancia sobre las ventas', 18), num('d', 'Días que abrís por mes', 30, 'días'), din('l', 'Luz, agua e internet', 2500), din('i', 'Impuestos por mes', 1800), din('o', 'Alquiler, ayudante y otros', 2000)],
    calcular(v) { const d = pos(v.d), b = pos(v.v) * d * pos(v.g) / 100, g = pos(v.l) + pos(v.i) + pos(v.o), q = b - g; if (!(b > 0)) return error('Completá ventas, ganancia y días.'); return salida(q >= 0 ? 'Te queda por mes' : 'Perdés por mes', Math.abs(q), [['Ventas del mes', v.v * d], ['Ganancia bruta', b], ['Gastos', -g], ['Tenés que vender por día', g / (v.g / 100) / d]], `Para no perder tenés que vender al menos <strong>${$f(g / (v.g / 100) / d)}</strong> por día.`); },
    claves: [/pulperia|\bventa\b.*(barrio|casa)/], desdeTexto: h => ({ v: primero(h) })
  });
  T({
    id: 'ganancia-taxi', prioridad: 21, titulo: 'Ganancia de un taxi o mototaxi', tituloCorto: 'Ganancia de un taxi', corto: 'Descontando gasolina, renta y taller.',
    desc: 'Mirá cuánto te queda por día y por mes manejando un taxi, una caponera o con una aplicación.',
    fuentes: [F.ine], ayuda: `Regular a ${$f(D.regular)} por litro, precio del 28 de diciembre de 2026. Si el vehículo es tuyo, poné 0 en la renta y sumá más para el taller: el desgaste también es un costo.`, campos: [din('i', 'Entra por día', 1800), num('k', 'Kilómetros por día', 130, 'km'), num('r', 'Rendimiento', 11, 'km por litro'), din('a', 'Renta del vehículo por día', 500), din('t', 'Taller, llantas y aceite por mes', 3000), num('d', 'Días por mes', 26, 'días')],
    calcular(v) { if (!(v.i > 0 && v.r > 0 && v.d > 0)) return error('Completá ingresos, rendimiento y días.'); const g = pos(v.k) / v.r * D.regular, q = (v.i - g - pos(v.a)) * v.d - pos(v.t); return salida('Te queda por mes', q, [['Gasolina por día', g], ['Limpio por día', q / v.d], ['Gasolina del mes', g * v.d], ['De cada C$100 te quedan', q / (v.i * v.d) * 100]], q > 0 ? `Limpio te quedan <strong>${$f(q / v.d)}</strong> por día.` : 'Con esos números no te queda ganancia.'); },
    claves: [/taxi|caponera|mototaxi|indrive/], desdeTexto: h => ({ i: primero(h) })
  });
  T({
    id: 'cobrar-en-dolares', prioridad: 22, titulo: 'Cobrar del exterior en dólares', corto: 'Comisión y cambio antes de recibir.',
    desc: 'Calculá cuántos córdobas te llegan cuando un cliente del exterior te paga en dólares.',
    fuentes: [F.bancos], ayuda: 'Restá la comisión de la plataforma o la transferencia y mirá el precio de compra de tu banco: es lo que te pagan por tus dólares. Exportar servicios lleva IVA de 0%, pero el ingreso paga IR.', campos: [num('m', 'Te pagan', 500, 'US$'), pct('c', 'Comisión', 4), num('f', 'Costo fijo', 0, 'US$'), num('t', 'Precio de compra', D.compra, 'córdobas')],
    calcular(v) { if (!(v.m > 0 && v.t > 0)) return error('Completá monto y precio.'); const q = v.m * (1 - pos(v.c) / 100) - pos(v.f); if (q <= 0) return error('La comisión se lleva todo el pago.'); return salida('Recibís', q * v.t, [['En dólares', us(q), 'texto'], ['Se va en comisiones', us(v.m - q), 'texto'], ['Contra el dólar oficial', (q * v.t / (v.m * D.dolar) - 1) * 100, 'pct']], `Te llegan <strong>${$f(q * v.t)}</strong>.`); },
    claves: [/cobrar.*dolares|paypal|payoneer|cliente del exterior/], desdeTexto: h => ({ m: primero(h) })
  });
})();
