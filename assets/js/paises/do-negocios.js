/* República Dominicana: negocios y trabajo por cuenta propia */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.do.util;
  const { $f, n, D, F, entero, pos, isr, neto, diario, pago, tasaDe, alAnio, error, salida, R, din, pct, num, op, siNo, COR, primero } = U;
  const N = d => R(Object.assign({ cat: 'negocios' }, d));

  N({
    id: 'precio-de-venta', prioridad: 1, titulo: 'A cuánto vender: costo, ganancia e ITBIS', tituloCorto: 'Precio de venta', corto: 'Del costo al precio de la etiqueta.',
    desc: 'Calcula el precio de venta para ganar lo que quieres después de la comisión de la tarjeta y el ITBIS.',
    fuentes: [F.ley30], ayuda: 'La ganancia es un porcentaje del precio sin ITBIS, no del costo. La comisión de la tarjeta se calcula sobre el total. Si vendes productos sin ITBIS, elige No.',
    campos: [din('c', 'Costo del producto', 500), pct('g', 'Ganancia que quieres', 30), pct('t', 'Comisión de la tarjeta', 4), siNo('i', '¿Cobras ITBIS de 18%?', 'si')],
    calcular(v) { const k = v.i === 'si' ? 1.18 : 1, q = 1 - pos(v.g) / 100 - pos(v.t) / 100 * k; if (!(v.c > 0)) return error('Escribe el costo.'); if (q <= 0) return error('La ganancia y la comisión suman demasiado: no hay precio que alcance.'); const b = v.c / q, p = b * k; return salida('Precio al público', p, [['Precio sin ITBIS', b], ['ITBIS', p - b], ['Comisión de la tarjeta', p * pos(v.t) / 100], ['Te queda de ganancia', b * pos(v.g) / 100], ['Recargo sobre el costo', (b / v.c - 1) * 100, 'pct']], `Véndelo a <strong>${$f(p)}</strong>.`, { barra: [['Costo', v.c, COR.a], ['Ganancia', b * pos(v.g) / 100, COR.c], ['Tarjeta', p * pos(v.t) / 100, COR.d], ['ITBIS', p - b, COR.b]] }); },
    claves: [/precio.*(venta|vender)|a cuanto.*vend/], desdeTexto: h => ({ c: primero(h), g: h.pct })
  });

  N({
    id: 'comision-verifone', prioridad: 3, titulo: 'Comisión del verifone: cuánto te depositan', tituloCorto: 'Comisión del verifone', corto: 'Lo que queda de cada venta con tarjeta.',
    desc: 'Calcula cuánto te queda de una venta con tarjeta después de la comisión y del ITBIS que te retienen.',
    fuentes: [F.ley30], ayuda: 'Pon la comisión de tu contrato: el 4% es un ejemplo. Los procesadores de tarjetas suelen retener también 2% de la venta, a cuenta de tu ITBIS del mes: no es un gasto, lo restas en el IT-1. Pregunta en tu contrato si te lo aplican.',
    campos: [din('m', 'Venta, con ITBIS', 1500), pct('c', 'Comisión', 4), pct('r', 'Retención de ITBIS sobre la venta', 2), num('k', 'Ventas como esta por mes', 200)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe la venta.'); const x = v.m * pos(v.c) / 100, i = v.m * pos(v.r) / 100; return salida('Te depositan', v.m - x - i, [['Comisión', x], i && ['Retención que luego recuperas', i], ['Comisiones por mes', x * pos(v.k)]], `De ${$f(v.m)} te depositan <strong>${$f(v.m - x - i)}</strong>. El gasto real es la comisión: ${$f(x)}.`); },
    claves: [/verifone|comision.*tarjeta|datafono|azul|cardnet|cobrar con tarjeta/], desdeTexto: h => ({ m: primero(h), c: h.pct })
  });

  N({
    id: 'tarifa-freelance', prioridad: 4, titulo: 'Cuánto cobrar por hora como independiente', tituloCorto: 'Tarifa por hora', corto: 'Con impuesto, seguro y tiempo sin cobrar.',
    desc: 'Calcula tu tarifa por hora para llegar al ingreso que quieres, contando impuesto, seguro, ahorro y gastos.',
    fuentes: [F.isr], ayuda: 'Suma lo que quieres recibir, un seguro médico, el ahorro para el retiro, los gastos y el impuesto sobre la renta de 2027. Lo divide entre las horas que de verdad cobras. El ITBIS va aparte en la factura.',
    campos: [din('m', 'Quieres recibir por mes', 60000), din('g', 'Gastos de trabajo por mes', 8000), din('s', 'Seguro médico y ahorro por mes', 8000), num('h', 'Horas cobradas por semana', 25, 'horas'), num('w', 'Semanas de trabajo por año', 46, 'semanas')],
    calcular(v) { const H = pos(v.h) * pos(v.w); if (!(v.m > 0 && H)) return error('Completa el ingreso y las horas.'); const g = pos(v.g) * 12, q = (v.m + pos(v.s)) * 12; let a = q, b = q * 2 + g; for (let i = 0; i < 60; i++) { const x = (a + b) / 2; if (x - g - isr(pos(x - g)).x < q) a = x; else b = x; } return salida('Cobra por hora', b / H, [['Facturación por mes, sin ITBIS', b / 12], ['Impuesto por mes', isr(pos(b - g)).x / 12], ['Por día de 8 horas', b / H * 8], ['Con ITBIS, por hora', b / H * 1.18]], `Cobra por lo menos <strong>${$f(b / H)}</strong> la hora, más ITBIS.`); },
    claves: [/freelance|cobrar por hora|tarifa por/], desdeTexto: h => ({ m: primero(h), h: h.horas })
  });

  N({
    id: 'sueldo-o-factura', prioridad: 6, titulo: 'Empleo fijo o facturar por servicios', tituloCorto: 'Empleo o factura', corto: 'Qué factura equivale a tu sueldo.',
    desc: 'Compara un empleo en nómina contra una iguala y mira cuánto tendrías que facturar para quedar igual.',
    fuentes: [F.tss, F.codigo, F.isr], ayuda: 'Al sueldo se le suma la regalía, la cesantía que vas ganando y lo que la empresa pone en tu AFP. A la factura se le restan el seguro médico, los gastos y el impuesto. Si cumples horario y recibes órdenes, para la ley hay un contrato de trabajo aunque te pidan factura.',
    campos: [din('s', 'Sueldo ofrecido', 50000), din('f', 'Pago por factura cada mes, sin ITBIS', 65000), din('g', 'Seguro médico y gastos por mes', 7000)],
    calcular(v) { if (!(v.s > 0 && v.f > 0)) return error('Completa las dos ofertas.'); const a = neto(v.s).x + v.s / 12 + diario(v.s) * 21 / 12 + Math.min(v.s, D.topeAfp) * D.cuenta / 100, h = f => { const b = pos(f - pos(v.g)) * 12; return (b - isr(b).x) / 12; }, y = h(v.f), d = a - y; let p = 0, q = v.s * 4; for (let i = 0; i < 60; i++) { const x = (p + q) / 2; if (h(x) < a) p = x; else q = x; } return salida(d >= 0 ? 'El empleo te deja más' : 'La factura te deja más', Math.abs(d), [['Empleo, por mes', a], ['Factura, por mes', y], ['Factura que empata', q]], `Para igualar ese empleo tendrías que facturar cerca de <strong>${$f(q)}</strong> por mes, sin contar vacaciones ni licencias pagadas.`); },
    claves: [/(sueldo|empleo|nomina).*(factur|iguala)|iguala/], desdeTexto: h => ({ s: h.montos[0], f: h.montos[1] })
  });

  N({
    id: 'punto-de-equilibrio', prioridad: 2, titulo: 'Cuánto vender para no perder', tituloCorto: 'Punto de equilibrio', corto: 'Las ventas que pagan tus gastos.',
    desc: 'Calcula cuántas ventas necesitas por mes y por día para cubrir el local, los empleados y los demás gastos.',
    fuentes: [], ayuda: 'Suma los gastos que pagas vendas o no: alquiler, luz, sueldos, internet. Luego mira cuánto te deja cada venta después de su costo. Usa precios sin ITBIS.',
    campos: [din('g', 'Gastos fijos por mes', 90000), din('p', 'Precio promedio de cada venta', 450), din('c', 'Costo de cada venta', 280), num('d', 'Días abierto por mes', 26, 'días')],
    calcular(v) { const u = v.p - pos(v.c); if (!(v.g > 0 && v.p > 0)) return error('Completa los gastos y el precio.'); if (u <= 0) return error('Cada venta cuesta más de lo que cobras: hay que subir el precio o bajar el costo.'); const k = Math.ceil(v.g / u); return salida('Ventas por mes para empatar', k, [v.d > 0 && ['Por día', Math.ceil(k / v.d), 'num', 'ventas'], ['En pesos, por mes', k * v.p], ['Cada venta te deja', u], ['Para ganar 50,000 por mes', Math.ceil((v.g + 50000) / u), 'num', 'ventas']], `Desde la venta <strong>${n(k + 1, 0)}</strong> del mes empiezas a ganar.`, { f: 'num', u: 'ventas' }); },
    claves: [/equilibrio|no perder|cuanto.*vender/], desdeTexto: h => ({ g: h.montos[0], p: h.montos[1], c: h.montos[2] })
  });

  N({
    id: 'ganancia-uber', prioridad: 5, titulo: 'Cuánto ganas manejando Uber, inDrive o DiDi', tituloCorto: 'Ganancia en Uber', corto: 'Después de combustible y desgaste.',
    desc: 'Calcula lo que de verdad te queda por hora manejando con una aplicación, después de todos los gastos.',
    fuentes: [F.combustibles], ayuda: `Un galón rinde los kilómetros que hace tu carro. Al precio del combustible (${$f(D.galon.regular[1])} la gasolina regular hasta el ${D.galonHasta}) se suma lo que guardas para gomas, aceite, seguro y arreglos. Si usas gas, cambia el precio del galón.`,
    campos: [din('i', 'Lo que te paga la aplicación por semana', 18000), num('k', 'Kilómetros por semana', 900, 'km'), num('r', 'Kilómetros por galón', 40, 'km'), din('p', 'Precio del galón', D.galon.regular[1]), din('x', 'Desgaste por kilómetro', 3), num('h', 'Horas por semana', 50, 'horas'), din('q', 'Alquiler o cuota del carro por semana', 0)],
    calcular(v) { if (!(v.i > 0 && v.r > 0 && v.h > 0)) return error('Completa ingresos, rendimiento y horas.'); const c = pos(v.k) / v.r * pos(v.p), d = pos(v.k) * pos(v.x), t = v.i - c - d - pos(v.q); return salida('Te queda por semana', t, [['Combustible', c], ['Desgaste', d], v.q > 0 && ['Alquiler o cuota', v.q], ['Por hora', t / v.h], ['Por mes', t * 52 / 12]], t > 0 ? `Ganas cerca de <strong>${$f(t / v.h)}</strong> por hora. De cada 100 pesos te quedan ${n(t / v.i * 100, 0)}.` : 'Con esos números trabajas a pérdida.', { barra: t > 0 ? [['Te queda', t, COR.a], ['Combustible', c, COR.b], ['Desgaste', d, COR.c], ['Carro', pos(v.q), COR.d]] : undefined }); },
    claves: [/uber|indrive|didi|taxi|concho|delivery|motoconcho/], desdeTexto: h => ({ i: primero(h), h: h.horas })
  });

  N({
    id: 'vender-a-credito', prioridad: 7, titulo: 'Vender fiado o en cuotas sin perder', tituloCorto: 'Vender a crédito', corto: 'Qué cuota cobrar.',
    desc: 'Calcula la cuota para vender un producto a crédito contando los que no pagan y lo que vale tu dinero.',
    fuentes: [F.tasas], ayuda: `Pon la ganancia por año que quieres por esperar el dinero. Los préstamos de consumo de los bancos están en ${n(D.tasa.consumo)}% por año, en noviembre de 2026. La parte de clientes que no paga se reparte entre los que sí.`,
    campos: [din('p', 'Precio al contado', 12000), din('i', 'Inicial', 2000), num('k', 'Cuotas por mes', 6, 'cuotas'), pct('t', 'Interés por año', 30), pct('x', 'Clientes que no pagan', 5)],
    calcular(v) { const m = v.p - pos(v.i), k = entero(v.k); if (!(m > 0 && k)) return error('Completa el precio y las cuotas.'); if (v.x >= 100) return error('Revisa el porcentaje de los que no pagan.'); const c = pago(m, pos(v.t) / 1200, k) / (1 - pos(v.x) / 100), t = c * k + pos(v.i); return salida('Cuota por mes', c, [['Total que paga el cliente', t], ['Recargo sobre el contado', (t / v.p - 1) * 100, 'pct'], ['Tasa por año que paga el cliente', tasaDe(m, c, k) * 1200, 'pct']], `Con una inicial de ${$f(pos(v.i))}, cobra <strong>${$f(c)}</strong> por mes.`); },
    claves: [/fiado|vender.*(cuota|credito)/], desdeTexto: h => ({ p: primero(h), k: h.meses, t: h.pct })
  });

  N({
    id: 'ganancia-colmado', prioridad: 8, titulo: 'Ganancia de un colmado o tienda', tituloCorto: 'Ganancia de un colmado', corto: 'Lo que queda al final del mes.',
    desc: 'Calcula cuánto te deja tu colmado por mes después de mercancía, luz, alquiler, empleados y lo que se pierde.',
    fuentes: [], ayuda: 'Usa la ganancia promedio sobre la venta: si vendes en 100 lo que te costó 80, es 20%. Los refrescos y alimentos básicos dejan menos, y lo preparado deja más. Cuenta también lo que se daña, lo fiado que no se cobra y tu propio sueldo.',
    campos: [din('v', 'Ventas por día', 15000), num('d', 'Días abierto por mes', 30, 'días'), pct('g', 'Ganancia sobre la venta', 20), pct('m', 'Se daña o no se cobra', 2), din('f', 'Alquiler, luz, empleados y otros gastos por mes', 55000)],
    calcular(v) { const t = pos(v.v) * pos(v.d); if (!t) return error('Completa las ventas y los días.'); const b = t * pos(v.g) / 100, m = t * pos(v.m) / 100, x = b - m - pos(v.f), u = pos(v.g) - pos(v.m); return salida(x >= 0 ? 'Te queda por mes' : 'Pierdes por mes', Math.abs(x), [['Ventas del mes', t], ['Ganancia antes de gastos', b], ['Pérdidas', m], ['De cada 100 pesos vendidos', x / t * 100], u > 0 && ['Ventas por día para no perder', pos(v.f) / (u / 100) / v.d]], x >= 0 ? `El negocio deja <strong>${$f(x)}</strong> por mes. Si tú lo atiendes, compáralo con el sueldo que ganarías afuera.` : 'Hay que vender más, subir el margen o bajar gastos.'); },
    claves: [/colmado|tienda|pulperia/], desdeTexto: h => ({ v: primero(h), g: h.pct })
  });
})();
