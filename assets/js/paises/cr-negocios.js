/* Costa Rica: negocios, facturación y ventas */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.cr.util;
  const { $f, n, D, F, entero, pos, franjas, neto, indep, error, salida, R, din, pct, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'negocios' }, d));
  const F_TAR = { t: 'Banco Central: comisiones máximas de tarjetas 2027', url: 'https://www.bccr.fi.cr/cr/es/noticias/listado-de-noticias/2026/BCCR-mantiene-sin-cambios-las-comisiones-maximas-de-tarjetas-de-pago-para-2027.html' };
  const F_SIM = { t: 'Siempre al Día: régimen simplificado', url: 'https://siemprealdia.co/costa-rica/impuestos/regimen-simplificado-costa-rica/' };
  const RS = { pulperia: ['Pulpería o comercio minorista', 1, 2], pan: ['Panadería o repostería', 1, 2], comida: ['Soda, restaurante o comidas', 3, 4], bar: ['Bar o cantina', 10, 10], taxi: ['Taxi', 3, 8] };

  T({
    id: 'regimen-simplificado', prioridad: 10, titulo: 'Calculadora de régimen simplificado', tituloCorto: 'Régimen simplificado', corto: 'Renta e IVA según tus compras.',
    desc: 'Calculá cuánto pagás por trimestre en el régimen de tributación simplificada, según tu actividad y tus compras.',
    fuentes: [F_SIM], ayuda: `Se paga un porcentaje de las compras del trimestre, no de las ventas. Están las cinco actividades con factor confirmado; el resto se consulta en TRIBU-CR. El límite es de 186 salarios base de compras por año (${$f(186 * D.salarioBase)}), con IVA, y hasta cinco empleados. Se declara en los primeros 15 días de enero, abril, julio y octubre.`, campos: [op('a', 'Actividad', 'pulperia', Object.entries(RS).map(([k, x]) => [k, x[0]])), din('c', 'Compras del trimestre', 6000000)],
    calcular(v) { if (!(v.c > 0)) return error('Escribí tus compras.'); const x = RS[v.a], r = v.c * x[1] / 100, i = v.c * x[2] / 100, tope = 186 * D.salarioBase; return salida('A pagar en el trimestre', r + i, [[`Renta (${x[1]}%)`, r], [`IVA (${x[2]}%)`, i], ['Compras del año, a este ritmo', v.c * 4], ['Límite del régimen', tope]], [`Pagás <strong>${$f(r + i)}</strong> por trimestre, vendás lo que vendás.`, v.c * 4 > tope ? 'A este ritmo pasás el límite del régimen.' : '']); },
    claves: [/simplificad|pulperia/], desdeTexto: h => ({ c: primero(h) })
  });
  T({
    id: 'simplificado-o-tradicional', prioridad: 15, titulo: 'Régimen simplificado o tradicional', corto: 'Cuál te hace pagar menos.',
    desc: 'Compará lo que paga tu negocio al año en el régimen simplificado y en el tradicional.',
    fuentes: [F_SIM, F.renta], ayuda: 'El tradicional suma el IVA de ventas menos el de compras, y la renta de persona física sobre la ganancia. Supone que todo lo que vendés y comprás paga 13%. En el simplificado no podés dar factura que tus clientes usen como gasto.', campos: [op('a', 'Actividad', 'comida', Object.entries(RS).map(([k, x]) => [k, x[0]])), din('v', 'Ventas del año, sin IVA', 36000000), din('c', 'Compras del año, sin IVA', 18000000), din('g', 'Otros gastos del año', 9000000)],
    calcular(v) { if (!(v.v > 0)) return error('Escribí tus ventas.'); const x = RS[v.a], s = pos(v.c) * 1.13 * (x[1] + x[2]) / 100, iva = pos(v.v - pos(v.c)) * 0.13, r = franjas(pos(v.v - pos(v.c) - pos(v.g)), D.rentaIndep), t = iva + r; return salida('Pagás menos en', s < t ? 'Simplificado' : 'Tradicional', [['Simplificado, por año', $f(s), 'texto'], ['Tradicional: IVA', $f(iva), 'texto'], ['Tradicional: renta', $f(r), 'texto'], ['Diferencia', $f(Math.abs(s - t)), 'texto']], ['En el tradicional el IVA se lo cobrás aparte al cliente; en el simplificado sale de tu precio.', pos(v.c) * 1.13 > 186 * D.salarioBase ? 'Tus compras pasan el límite del simplificado.' : ''], { f: 'texto' }); },
    claves: [/(simplificado|tradicional) o|que regimen/], desdeTexto: h => ({ v: primero(h) })
  });
  T({
    id: 'renta-empresa', prioridad: 14, titulo: 'Impuesto de renta de una empresa 2027', tituloCorto: 'Renta de empresas', corto: 'De 5% a 20%, o 30% si es grande.',
    desc: 'Calculá el impuesto sobre las utilidades de una sociedad en 2027 según sus ingresos y su ganancia.',
    fuentes: [F.renta], ayuda: `Si los ingresos brutos del año no pasan de ${$f(D.topeEmpresa)}, se paga por tramos: 5% hasta ${$f(5652000)} de utilidad, 10%, 15% y 20%. Si los pasan, 30% de toda la utilidad.`, campos: [din('i', 'Ingresos brutos del año', 80000000), din('g', 'Costos y gastos deducibles', 62000000)],
    calcular(v) { if (!(v.i > 0)) return error('Escribí los ingresos.'); const u = pos(v.i - pos(v.g)), c = v.i <= D.topeEmpresa, t = c ? franjas(u, D.rentaEmpresa) : u * 0.3; return salida('Impuesto del año', t, [['Utilidad', u], ['Tasa real', u ? t / u * 100 : 0, 'pct'], ['Pago parcial (tres al año)', t / 4], ['Utilidad después de impuesto', u - t]], c ? `Pagás <strong>${$f(t)}</strong> con la tarifa por tramos.` : `Por tus ingresos se aplica la tarifa de 30%: <strong>${$f(t)}</strong>.`); },
    claves: [/renta.*(empresa|sociedad)|utilidades/], desdeTexto: h => ({ i: h.montos[0], g: h.montos[1] })
  });
  T({
    id: 'iva-mensual', prioridad: 13, titulo: 'IVA a pagar cada mes', corto: 'IVA de ventas menos IVA de compras.',
    desc: 'Calculá el IVA del mes: lo que cobraste a tus clientes menos el que pagaste en tus compras.',
    fuentes: [F.calendario], ayuda: 'Se declara y paga hasta el día 15 del mes siguiente. Si la resta da a favor, el saldo pasa al mes que viene. Solo se acredita el IVA de compras ligadas a tu actividad y con factura electrónica.', campos: [din('v', 'Ventas del mes, sin IVA', 3000000), din('c', 'Compras del mes, sin IVA', 1200000), din('s', 'Saldo a favor anterior', 0)],
    calcular(v) { const a = pos(v.v) * 0.13, b = pos(v.c) * 0.13, d = a - b - pos(v.s); return salida(d >= 0 ? 'IVA a pagar' : 'Saldo a favor', Math.abs(d), [['IVA de tus ventas', a], ['IVA de tus compras', -b], pos(v.s) && ['Saldo anterior', -v.s]], d >= 0 ? `Tenés que pagar <strong>${$f(d)}</strong> antes del 15.` : 'Este mes no pagás: el saldo pasa al próximo.'); },
    claves: [/iva.*(mensual|mes|pagar|declar)/], desdeTexto: h => ({ v: h.montos[0], c: h.montos[1] })
  });
  T({
    id: 'comision-datafono', prioridad: 12, titulo: 'Comisión del datáfono en 2027', tituloCorto: 'Comisión del datáfono', corto: 'Lo que te queda al cobrar con tarjeta.',
    desc: 'Mirá cuánto te descuenta el banco por cobrar con tarjeta, con la comisión máxima que permite el Banco Central.',
    fuentes: [F_TAR], ayuda: 'La comisión máxima por cobrar con tarjeta nacional es de 1,95%; para gasolineras, peajes, transporte público y beneficencia, 1,50%. Con tarjeta extranjera, 2,50%. El datáfono puede costar hasta ₡14.000 por mes. El banco puede hacer además retenciones a cuenta de renta y de IVA, que se descuentan de tu declaración.', campos: [din('v', 'Cobrás con tarjeta por mes, con IVA', 2000000), op('t', 'Tarjetas', '1.95', [['1.95', 'Nacionales'], ['2.5', 'Extranjeras'], ['1.5', 'Actividad con tope de 1,5%']]), din('d', 'Alquiler del datáfono', 14000)],
    calcular(v) { if (!(v.v > 0)) return error('Escribí cuánto cobrás.'); const c = v.v * v.t / 100, t = c + pos(v.d); return salida('Costo por mes', t, [['Comisión', c], ['Datáfono', pos(v.d)], ['Te depositan', v.v - c], ['Costo sobre tus ventas', t / v.v * 100, 'pct']], `Cobrar con tarjeta te cuesta hasta <strong>${$f(t)}</strong> por mes.`); },
    claves: [/datafono|comision.*tarjeta/], desdeTexto: h => ({ v: primero(h) })
  });
  T({
    id: 'precio-de-venta', prioridad: 11, titulo: 'Precio de venta con IVA y comisión', tituloCorto: 'Precio de venta', corto: 'A cuánto vender para ganar lo que querés.',
    desc: 'Calculá el precio final de un producto con tu ganancia, el IVA y la comisión de la tarjeta.',
    fuentes: [F_TAR], ayuda: 'La ganancia se calcula sobre el precio sin IVA. La comisión de la tarjeta se cobra sobre el total con IVA.', campos: [din('c', 'Costo, sin IVA', 5000), pct('g', 'Ganancia sobre el precio', 30), pct('i', 'IVA', 13), pct('t', 'Comisión de tarjeta', 1.95)],
    calcular(v) { const i = 1 + pos(v.i) / 100, k = 1 - pos(v.g) / 100 - pos(v.t) / 100 * i; if (!(v.c > 0)) return error('Escribí el costo.'); if (k <= 0) return error('La ganancia es demasiado alta para esa comisión.'); const b = v.c / k, p = b * i; return salida('Precio final', p, [['Precio sin IVA', b], ['IVA', p - b], ['Comisión', p * pos(v.t) / 100], ['Tu ganancia', b * pos(v.g) / 100]], `Vendelo a <strong>${$f(p)}</strong> para ganar ${$f(b * pos(v.g) / 100)}.`); },
    claves: [/precio de venta|a cuanto vend/], desdeTexto: h => ({ c: primero(h), g: h.pct })
  });
  /* Lo que le queda a un independiente por año: gasto de 25% para renta, Caja sobre el ingreso */
  const libre = fact => { const caja = indep(fact / 12).total * 12, r = franjas(fact * 0.75, D.rentaIndep); return { caja, r, q: fact - caja - r }; };
  T({
    id: 'tarifa-freelance', prioridad: 16, titulo: 'Cuánto cobrar la hora como independiente', tituloCorto: 'Tarifa por hora', corto: 'Con Caja, renta y vacaciones.',
    desc: 'Calculá tu tarifa por hora para que te quede lo que querés después de Caja, renta y gastos.',
    fuentes: [F.renta, F.indep], ayuda: 'Busca la facturación que deja el neto que pediste después de la Caja (escala de 2026) y la renta de 2027 con 25% de gasto sin comprobantes. La tarifa es sin IVA: sumale 13% al facturar.', campos: [din('q', 'Lo que querés que te quede por mes', 700000), din('g', 'Gastos de tu trabajo por mes', 80000), num('h', 'Horas que podés cobrar por semana', 25, 'horas'), num('s', 'Semanas de descanso al año', 4, 'semanas')],
    calcular(v) { const w = 52 - pos(v.s), h = pos(v.h) * w; if (!(v.q > 0 && h > 0)) return error('Completá el ingreso y las horas.'); const meta = (v.q + pos(v.g)) * 12; let a = meta, b = meta * 3; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (libre(m).q < meta) a = m; else b = m; } const r = libre(b); return salida('Cobrá por hora', b / h, [['Con IVA', b / h * 1.13], ['Facturación por mes', b / 12], ['Caja por mes', r.caja / 12], ['Renta por mes', r.r / 12], ['Horas cobrables al año', h, 'num']], `Con <strong>${$f(b / h)}</strong> por hora, sin IVA, te quedan ${$f(v.q)} por mes.`); },
    claves: [/(tarifa|cobrar).*hora|freelance/], desdeTexto: h => ({ q: primero(h) })
  });
  T({
    id: 'empleado-o-independiente', prioridad: 17, titulo: 'Salario o factura: qué te conviene', corto: 'La misma plata, dos formas de cobrar.',
    desc: 'Compará lo que te queda por año con un salario y con servicios profesionales.',
    fuentes: [F.renta, F.cargas, F.indep], ayuda: 'Con salario sumamos aguinaldo y el ahorro que hace el patrono para tu pensión y FCL. Con factura restamos la Caja de independientes y la renta con 25% de gasto. No se cuentan vacaciones ni cesantía, que con factura no tenés.', campos: [din('s', 'Salario bruto ofrecido', 1000000), din('f', 'Factura por mes, sin IVA', 1250000)],
    calcular(v) { if (!(v.s > 0 && v.f > 0)) return error('Completá los dos montos.'); const a = neto(v.s).neto * 12 + v.s, b = libre(v.f * 12).q, d = b - a; let x = v.s, y = v.s * 4; for (let k = 0; k < 60; k++) { const m = (x + y) / 2; if (libre(m * 12).q < a) x = m; else y = m; } return salida('Te queda más con', d > 0 ? 'Factura' : 'Salario', [['Salario, neto del año', $f(a), 'texto'], ['Factura, neto del año', $f(b), 'texto'], ['Diferencia por mes', $f(Math.abs(d) / 12), 'texto'], ['Factura que iguala tu salario', $f(y), 'texto']], [`Para quedar igual tendrías que facturar <strong>${$f(y)}</strong> por mes.`, 'Con salario además tenés vacaciones pagas, cesantía e incapacidad completa.'], { f: 'texto' }); },
    claves: [/(salario|empleado|asalariado) o (factura|independiente)|servicios profesionales/], desdeTexto: h => ({ s: h.montos[0], f: h.montos[1] })
  });
  T({
    id: 'ganancia-uber', prioridad: 19, titulo: 'Cuánto queda manejando con aplicaciones', tituloCorto: 'Ganancia con Uber o Didi', corto: 'Uber, Didi e inDrive, con gasolina.',
    desc: 'Restá comisión, combustible, mantenimiento y cuotas para saber cuánto ganás de verdad manejando.',
    fuentes: [F.combustible], ayuda: `La gasolina súper cuesta ${$f(D.super)} por litro (diciembre de 2026). El mantenimiento incluye llantas, aceite, frenos y lo que pierde de valor el carro.`, campos: [din('v', 'Ingresos por semana, antes de comisión', 200000), pct('c', 'Comisión de la aplicación', 25), num('k', 'Kilómetros por semana', 900, 'km'), num('r', 'Rendimiento', 12, 'km por litro'), din('m', 'Mantenimiento por kilómetro', 35), num('h', 'Horas por semana', 45, 'horas')],
    calcular(v) { if (!(v.v > 0 && v.r > 0 && v.h > 0)) return error('Completá ingresos, rendimiento y horas.'); const c = v.v * pos(v.c) / 100, g = pos(v.k) / v.r * D.super, m = pos(v.k) * pos(v.m), q = v.v - c - g - m; return salida('Te queda por semana', q, [['Comisión', -c], ['Gasolina', -g], ['Mantenimiento', -m], ['Por hora', q / v.h], ['Por mes', q * 4.33]], `Ganás cerca de <strong>${$f(q / v.h)}</strong> por hora, antes de Caja y renta.`, { barra: [['Te queda', pos(q), COR.a], ['Comisión', c, COR.b], ['Gasolina', g, COR.c], ['Mantenimiento', m, COR.d]] }); },
    claves: [/uber|didi|indrive/], desdeTexto: h => ({ v: primero(h) })
  });
  T({
    id: 'cobrar-en-dolares', prioridad: 20, titulo: 'Factura en dólares a colones', corto: 'Lo que recibís, con IVA y comisión.',
    desc: 'Pasá una factura en dólares a colones y mirá cuánto te queda después del cambio y de la comisión del banco.',
    fuentes: [F.bccr], ayuda: `Usa el precio de compra del dólar, que es lo que te pagan al cambiar. La referencia es ${$f(D.compra)} (30 de diciembre de 2026). Los servicios a clientes del exterior no llevan IVA: son exportación.`, campos: [num('m', 'Factura', 1000, 'US$'), num('t', 'Te pagan por dólar', D.compra, 'colones'), num('c', 'Comisión por recibir', 25, 'US$'), siNo('i', '¿El cliente está en Costa Rica?')],
    calcular(v) { if (!(v.m > 0 && v.t > 0)) return error('Completá el monto y el cambio.'); const x = pos(v.m - pos(v.c)) * v.t; return salida('Recibís', x, [['Comisión', pos(v.c) * v.t], v.i === 'si' && ['IVA que cobrás aparte', v.m * 0.13 * v.t]], `Te quedan <strong>${$f(x)}</strong>, antes de Caja y renta.`); },
    claves: [/factura.*dolar/], desdeTexto: h => ({ m: primero(h) })
  });
})();
