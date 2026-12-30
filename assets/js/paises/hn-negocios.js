/* Honduras: negocios y trabajo por cuenta propia */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.hn.util;
  const { $f, n, D, F, entero, pos, isr, neto, base, pago, tasaDe, error, salida, R, din, pct, num, op, siNo, COR, primero } = U;
  const N = d => R(Object.assign({ cat: 'negocios' }, d));
  /* Impuesto de industria, comercio y servicios: por mil de las ventas del año, y se paga ese valor cada mes */
  const volumen = x => { let a = 0, s = 0; for (const [h, t] of [[500000, 0.3], [10e6, 0.4], [20e6, 0.3], [30e6, 0.2], [Infinity, 0.15]]) { s += pos(Math.min(x, h) - a) * t / 1000; a = h; } return s; };

  N({
    id: 'precio-de-venta', prioridad: 1, titulo: 'A cuánto vender: costo, ganancia e ISV', tituloCorto: 'Precio de venta', corto: 'Del costo al precio de la etiqueta.',
    desc: 'Calculá el precio de venta para ganar lo que querés después de la comisión de la tarjeta y el ISV.',
    fuentes: [F.sar], ayuda: 'La ganancia es un porcentaje del precio sin ISV, no del costo. La comisión de la tarjeta se calcula sobre el total. Si estás en el régimen simplificado o el producto no paga ISV, elegí No.',
    campos: [din('c', 'Costo del producto', 200), pct('g', 'Ganancia que querés', 30), pct('t', 'Comisión de la tarjeta', 4), siNo('i', '¿Cobrás ISV de 15%?', 'si')],
    calcular(v) { const k = v.i === 'si' ? 1.15 : 1, q = 1 - pos(v.g) / 100 - pos(v.t) / 100 * k; if (!(v.c > 0)) return error('Escribí el costo.'); if (q <= 0) return error('La ganancia y la comisión suman demasiado: no hay precio que alcance.'); const b = v.c / q, p = b * k; return salida('Precio al público', p, [['Precio sin ISV', b], p > b && ['ISV', p - b], ['Comisión de la tarjeta', p * pos(v.t) / 100], ['Te queda de ganancia', b * pos(v.g) / 100], ['Recargo sobre el costo', (b / v.c - 1) * 100, 'pct']], `Vendelo a <strong>${$f(p)}</strong>.`, { barra: [['Costo', v.c, COR.a], ['Ganancia', b * pos(v.g) / 100, COR.c], ['Tarjeta', p * pos(v.t) / 100, COR.d], ['ISV', p - b, COR.b]] }); },
    claves: [/precio.*(venta|vender)|a cuanto.*vend/], desdeTexto: h => ({ c: primero(h), g: h.pct })
  });

  N({
    id: 'punto-de-equilibrio', prioridad: 2, titulo: 'Cuánto vender para no perder', tituloCorto: 'Punto de equilibrio', corto: 'Las ventas que pagan tus gastos.',
    desc: 'Calculá cuántas ventas necesitás por mes y por día para cubrir el local, los empleados y los demás gastos.',
    fuentes: [], ayuda: 'Sumá los gastos que pagás vendas o no: alquiler, luz, sueldos, internet. Después mirá cuánto te deja cada venta una vez pagado su costo. Usá precios sin ISV.',
    campos: [din('g', 'Gastos fijos por mes', 35000), din('p', 'Precio promedio de cada venta', 150), din('c', 'Costo de cada venta', 90), num('d', 'Días abierto por mes', 26, 'días'), din('q', 'Querés ganar por mes', 20000)],
    calcular(v) { const u = v.p - pos(v.c); if (!(v.g > 0 && v.p > 0)) return error('Completá los gastos y el precio.'); if (u <= 0) return error('Cada venta cuesta más de lo que cobrás: hay que subir el precio o bajar el costo.'); const k = Math.ceil(v.g / u); return salida('Ventas por mes para empatar', k, [v.d > 0 && ['Por día', Math.ceil(k / v.d), 'num', 'ventas'], ['En lempiras, por mes', k * v.p], ['Cada venta te deja', u], ['Para ganar lo que querés', Math.ceil((v.g + pos(v.q)) / u), 'num', 'ventas']], `Desde la venta <strong>${n(k + 1, 0)}</strong> del mes empezás a ganar.`, { f: 'num', u: 'ventas' }); },
    claves: [/equilibrio|no perder|cuanto.*vender/], desdeTexto: h => ({ g: h.montos[0], p: h.montos[1], c: h.montos[2] })
  });

  N({
    id: 'volumen-de-ventas', prioridad: 3, titulo: 'Impuesto municipal sobre las ventas', tituloCorto: 'Volumen de ventas', corto: 'Lo que cobra la alcaldía cada mes.',
    desc: 'Calculá el impuesto de industria, comercio y servicios que paga tu negocio a la alcaldía según sus ventas.',
    fuentes: [F.volumen, F.municipal], ayuda: 'Se declara en enero con las ventas del año anterior y se paga cada mes. La tarifa va por tramos: 0.30 por mil hasta 500,000, 0.40 hasta 10 millones, y baja en los tramos siguientes. Aparte están el permiso de operación, el tren de aseo y otras tasas de cada alcaldía.',
    campos: [din('v', 'Ventas del año anterior', 1800000), din('o', 'Permiso y otras tasas por año', 3000)],
    calcular(v) { if (!(v.v > 0)) return error('Escribí las ventas.'); const x = volumen(v.v); return salida('Impuesto por mes', x, [['Por año', x * 12], ['Con el permiso y las tasas, por año', x * 12 + pos(v.o)], ['De tus ventas', x * 12 / v.v * 100, 'pct']], `Pagás <strong>${$f(x)}</strong> cada mes. Si no declarás en enero, la alcaldía cobra una multa.`); },
    claves: [/volumen de venta|impuesto municipal|alcaldia.*negocio|permiso de operacion/], desdeTexto: h => ({ v: primero(h) })
  });

  N({
    id: 'comision-pos', prioridad: 4, titulo: 'Comisión del POS: cuánto te depositan', tituloCorto: 'Comisión del POS', corto: 'Lo que queda de cada venta con tarjeta.',
    desc: 'Calculá cuánto te queda de una venta con tarjeta después de la comisión del banco.',
    fuentes: [], ayuda: 'Poné la comisión de tu contrato: el 4% es un ejemplo. El banco puede retenerte además una parte del ISV, que después restás en tu declaración. No es un gasto, pero ese dinero tarda en volver.',
    campos: [din('m', 'Venta, con ISV', 800), pct('c', 'Comisión', 4), pct('r', 'Retención de ISV sobre la venta', 0), num('k', 'Ventas como esta por mes', 150), din('f', 'Costo fijo del aparato por mes', 0)],
    calcular(v) { if (!(v.m > 0)) return error('Escribí la venta.'); const x = v.m * pos(v.c) / 100, i = v.m * pos(v.r) / 100; return salida('Te depositan', v.m - x - i, [['Comisión', x], i && ['Retención que después recuperás', i], ['Costo del POS por mes', x * pos(v.k) + pos(v.f)]], `De ${$f(v.m)} te depositan <strong>${$f(v.m - x - i)}</strong>.`); },
    claves: [/\bpos\b|comision.*tarjeta|cobrar con tarjeta|datafono/], desdeTexto: h => ({ m: primero(h), c: h.pct })
  });

  N({
    id: 'tarifa-freelance', prioridad: 5, titulo: 'Cuánto cobrar por hora como independiente', tituloCorto: 'Tarifa por hora', corto: 'Con impuesto, salud y tiempo sin cobrar.',
    desc: 'Calculá tu tarifa por hora para llegar al ingreso que querés, contando impuesto, salud, ahorro y gastos.',
    fuentes: [F.isr], ayuda: 'Suma lo que querés recibir, un seguro médico, el ahorro para el retiro, los gastos y el impuesto sobre la renta. Lo divide entre las horas que de verdad cobrás. El ISV va aparte en la factura.',
    campos: [din('m', 'Querés recibir por mes', 25000), din('g', 'Gastos de trabajo por mes', 3000), din('s', 'Seguro médico y ahorro por mes', 3000), num('h', 'Horas cobradas por semana', 25, 'horas'), num('w', 'Semanas de trabajo por año', 46, 'semanas')],
    calcular(v) { const H = pos(v.h) * pos(v.w); if (!(v.m > 0 && H)) return error('Completá el ingreso y las horas.'); const g = pos(v.g) * 12, q = (v.m + pos(v.s)) * 12, t = x => isr(pos(x - g - D.medicos)).x; let a = q, b = q * 2 + g; for (let i = 0; i < 60; i++) { const x = (a + b) / 2; if (x - g - t(x) < q) a = x; else b = x; } return salida('Cobrá por hora', b / H, [['Facturación por mes, sin ISV', b / 12], ['Impuesto por mes', t(b) / 12], ['Por día de 8 horas', b / H * 8], ['En dólares, por hora', b / H / D.dolar[0], 'num', 'dólares']], `Cobrá por lo menos <strong>${$f(b / H)}</strong> la hora.`); },
    claves: [/freelance|cobrar por hora|tarifa por/], desdeTexto: h => ({ m: primero(h), h: h.horas })
  });

  N({
    id: 'sueldo-o-honorarios', prioridad: 7, titulo: 'Empleo fijo o contrato por honorarios', tituloCorto: 'Empleo u honorarios', corto: 'Qué contrato equivale a tu sueldo.',
    desc: 'Compará un empleo en planilla contra un contrato por servicios y mirá cuánto tendrían que pagarte para quedar igual.',
    fuentes: [F.prestaciones, F.isr], ayuda: 'Al sueldo se le suman los dos aguinaldos, la cesantía que vas ganando y las vacaciones. A los honorarios se les restan el seguro médico, los gastos y el impuesto. Si cumplís horario y recibís órdenes, para la ley hay un contrato de trabajo aunque te pidan recibo.',
    campos: [din('s', 'Sueldo ofrecido', 20000), din('f', 'Pago por honorarios cada mes', 27000), din('g', 'Seguro médico y gastos por mes', 2500)],
    calcular(v) { if (!(v.s > 0 && v.f > 0)) return error('Completá las dos ofertas.'); const a = neto(v.s).x + v.s / 6 + base(v.s) / 12, h = f => { const b = pos(f - pos(v.g)) * 12; return (b - isr(pos(b - D.medicos)).x) / 12; }, y = h(v.f), d = a - y; let p = 0, q = v.s * 4 + pos(v.g); for (let i = 0; i < 60; i++) { const x = (p + q) / 2; if (h(x) < a) p = x; else q = x; } return salida(d >= 0 ? 'El empleo te deja más' : 'Los honorarios te dejan más', Math.abs(d), [['Empleo, por mes', a], ['Honorarios, por mes', y], ['Pago que empata', q]], `Para igualar ese empleo te tendrían que pagar cerca de <strong>${$f(q)}</strong> por mes, sin contar vacaciones ni incapacidades pagadas.`); },
    claves: [/(sueldo|empleo|planilla).*(honorario|contrato|servicio)/], desdeTexto: h => ({ s: h.montos[0], f: h.montos[1] })
  });

  N({
    id: 'ganancia-pulperia', prioridad: 6, titulo: 'Ganancia de una pulpería o tienda', tituloCorto: 'Ganancia de una pulpería', corto: 'Lo que queda al final del mes.',
    desc: 'Calculá cuánto te deja tu pulpería por mes después de mercadería, luz, alquiler, empleados y lo que se pierde.',
    fuentes: [], ayuda: 'Usá la ganancia promedio sobre la venta: si vendés en 100 lo que te costó 80, es 20%. Los refrescos y los granos dejan menos, y lo preparado deja más. Contá también lo que se daña, lo fiado que no se cobra y tu propio sueldo.',
    campos: [din('v', 'Ventas por día', 5000), num('d', 'Días abierto por mes', 30, 'días'), pct('g', 'Ganancia sobre la venta', 20), pct('m', 'Se daña o no se cobra', 2), din('f', 'Alquiler, luz, empleados y otros gastos por mes', 12000)],
    calcular(v) { const t = pos(v.v) * pos(v.d); if (!t) return error('Completá las ventas y los días.'); const b = t * pos(v.g) / 100, m = t * pos(v.m) / 100, x = b - m - pos(v.f), u = pos(v.g) - pos(v.m); return salida(x >= 0 ? 'Te queda por mes' : 'Perdés por mes', Math.abs(x), [['Ventas del mes', t], ['Ganancia antes de gastos', b], ['Pérdidas', m], ['De cada 100 lempiras vendidos', x / t * 100], u > 0 && ['Ventas por día para no perder', pos(v.f) / (u / 100) / v.d]], x >= 0 ? `El negocio deja <strong>${$f(x)}</strong> por mes. Si lo atendés vos, comparalo con el sueldo que ganarías afuera.` : 'Hay que vender más, subir el margen o bajar gastos.'); },
    claves: [/pulperia|tienda|abarroteria/], desdeTexto: h => ({ v: primero(h), g: h.pct })
  });

  N({
    id: 'precio-baleada', prioridad: 8, titulo: 'Cuánto cobrar una baleada, un plato o un postre', tituloCorto: 'Precio de una baleada', corto: 'Con ingredientes, gas y tu tiempo.',
    desc: 'Calculá el costo real de cada baleada, plato o postre que vendés y el precio para ganar lo que querés.',
    fuentes: [], ayuda: 'Sumá todos los ingredientes de una tanda, el gas y lo que envuelve el producto. Poné también cuánto vale tu hora: si no la contás, parece que ganás cuando en realidad trabajás gratis.',
    campos: [din('i', 'Ingredientes de la tanda', 600), num('k', 'Unidades que salen', 50), din('e', 'Gas, bolsas y servilletas de la tanda', 60), num('h', 'Horas de trabajo', 3, 'horas'), din('w', 'Tu hora vale', 65), pct('g', 'Ganancia sobre el precio', 25)],
    calcular(v) { const k = pos(v.k), g = pos(v.g); if (!(v.i > 0 && k)) return error('Completá los ingredientes y las unidades.'); if (g >= 100) return error('La ganancia tiene que ser menor que 100%.'); const m = pos(v.h) * pos(v.w), c = (v.i + pos(v.e) + m) / k, p = c / (1 - g / 100); return salida('Cobrá cada una', p, [['Te cuesta cada una', c], ['Solo ingredientes', v.i / k], ['Ganancia de la tanda', (p - c) * k], ['Ganancia más tu trabajo', (p - c) * k + m]], `Si la vendés a <strong>${$f(p)}</strong>, la tanda te deja ${$f((p - c) * k + m)} contando tu trabajo.`, { barra: [['Ingredientes', v.i / k, COR.a], ['Gas y empaque', pos(v.e) / k, COR.d], ['Tu trabajo', m / k, COR.e], ['Ganancia', p - c, COR.c]] }); },
    claves: [/baleada|pupusa|plato|postre|comida.*vender/], desdeTexto: h => ({ i: primero(h) })
  });

  N({
    id: 'ganancia-uber', prioridad: 9, titulo: 'Cuánto ganás manejando para una aplicación', tituloCorto: 'Ganancia manejando', corto: 'Después de combustible y desgaste.',
    desc: 'Calculá lo que de verdad te queda por hora manejando un taxi o para una aplicación, después de todos los gastos.',
    fuentes: [F.combustibles], ayuda: `Al combustible (${$f(D.galon.regular[1])} el galón de regular en Tegucigalpa hasta el ${D.galonHasta}) se suma lo que guardás para llantas, aceite, seguro y arreglos. Si alquilás el carro, poné la renta.`,
    campos: [din('i', 'Lo que cobrás por semana', 8000), num('k', 'Kilómetros por semana', 800, 'km'), num('r', 'Kilómetros por galón', 40, 'km'), din('p', 'Precio del galón', D.galon.regular[1]), din('x', 'Desgaste por kilómetro', 1.5), num('h', 'Horas por semana', 48, 'horas'), din('q', 'Renta o cuota del carro por semana', 0)],
    calcular(v) { if (!(v.i > 0 && v.r > 0 && v.h > 0)) return error('Completá ingresos, rendimiento y horas.'); const c = pos(v.k) / v.r * pos(v.p), d = pos(v.k) * pos(v.x), t = v.i - c - d - pos(v.q); return salida('Te queda por semana', t, [['Combustible', c], ['Desgaste', d], v.q > 0 && ['Renta o cuota', v.q], ['Por hora', t / v.h], ['Por mes', t * 52 / 12]], t > 0 ? `Ganás cerca de <strong>${$f(t / v.h)}</strong> por hora. De cada 100 lempiras te quedan ${n(t / v.i * 100, 0)}.` : 'Con esos números trabajás a pérdida.', { barra: t > 0 ? [['Te queda', t, COR.a], ['Combustible', c, COR.b], ['Desgaste', d, COR.c], ['Carro', pos(v.q), COR.d]] : undefined }); },
    claves: [/uber|indrive|taxi|delivery|mototaxi/], desdeTexto: h => ({ i: primero(h), h: h.horas })
  });

  N({
    id: 'vender-a-credito', prioridad: 10, titulo: 'Vender fiado o en cuotas sin perder', tituloCorto: 'Vender a crédito', corto: 'Qué cuota cobrar.',
    desc: 'Calculá la cuota para vender un producto a crédito contando los que no pagan y lo que vale tu dinero.',
    fuentes: [F.credito], ayuda: `Poné la ganancia por año que querés por esperar el dinero. Los préstamos chicos de los bancos estaban en ${n(D.tasa.consumo)}% por año a mediados de 2026. La parte de clientes que no paga se reparte entre los que sí.`,
    campos: [din('p', 'Precio al contado', 6000), din('i', 'Prima', 1000), num('k', 'Cuotas por mes', 6, 'cuotas'), pct('t', 'Interés por año', 30), pct('x', 'Clientes que no pagan', 5)],
    calcular(v) { const m = v.p - pos(v.i), k = entero(v.k); if (!(m > 0 && k)) return error('Completá el precio y las cuotas.'); if (v.x >= 100) return error('Revisá el porcentaje de los que no pagan.'); const c = pago(m, pos(v.t) / 1200, k) / (1 - pos(v.x) / 100), t = c * k + pos(v.i); return salida('Cuota por mes', c, [['Total que paga el cliente', t], ['Recargo sobre el contado', (t / v.p - 1) * 100, 'pct'], ['Tasa por año que paga el cliente', c * k > m ? tasaDe(m, c, k) * 1200 : 0, 'pct']], `Con una prima de ${$f(pos(v.i))}, cobrá <strong>${$f(c)}</strong> por mes.`); },
    claves: [/fiado|vender.*(cuota|credito)/], desdeTexto: h => ({ p: primero(h), k: h.meses, t: h.pct })
  });

  N({
    id: 'reserva-aguinaldos', prioridad: 11, titulo: 'Cuánto apartar para el aguinaldo de tus empleados', tituloCorto: 'Reserva para aguinaldos', corto: 'Para no pasar apuros en junio y diciembre.',
    desc: 'Calculá cuánto guardar por mes para pagar el aguinaldo, el catorceavo y las vacaciones de tu planilla.',
    fuentes: [F.prestaciones], ayuda: 'En junio pagás un sueldo extra a cada empleado y en diciembre otro. Apartar un poco cada mes evita pedir prestado. La reserva para prestaciones es optativa, pero ayuda si algún día tenés que despedir.',
    campos: [din('p', 'Planilla por mes', 60000), num('k', 'Meses que faltan para el próximo pago', 6, 'meses'), din('a', 'Ya tenés guardado', 0), siNo('c', '¿Sumar una reserva para cesantía?')],
    calcular(v) { if (!(v.p > 0 && v.k > 0)) return error('Completá la planilla y los meses.'); const f = pos(v.p - pos(v.a)) / v.k, c = v.c === 'si' ? base(v.p) / 12 - v.p * D.reserva / 100 : 0; return salida('Apartá por mes', f + c, [['Para el próximo aguinaldo', f], c && ['Para cesantía, además del 4% del RAP', c], ['Después, por mes', v.p / 6 + c]], `Guardando <strong>${$f(f + c)}</strong> por mes llegás con el sueldo extra completo.`); },
    claves: [/(reserva|apartar|provision).*(aguinaldo|emplead)/], desdeTexto: h => ({ p: primero(h), k: h.meses })
  });
})();
