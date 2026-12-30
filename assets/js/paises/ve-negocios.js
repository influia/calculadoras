/* Venezuela: negocios y trabajo por cuenta propia */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.ve.util;
  const { $f, us, n, D, F, entero, pos, islr, pago, tasaDe, error, salida, R, din, pct, num, op, siNo, dol, tasa, para, COR, primero } = U;
  const N = d => R(Object.assign({ cat: 'negocios' }, d));

  N({
    id: 'precio-de-venta', prioridad: 1, titulo: 'A cuánto vender: costo, ganancia e IVA', tituloCorto: 'Precio de venta', corto: 'En dólares y en bolívares.',
    desc: 'Calcula el precio de venta para ganar lo que quieres, con el IVA y la comisión del punto, en dólares y bolívares.',
    fuentes: [F.dolar, F.pwc], ayuda: 'La ganancia es un porcentaje del precio sin IVA, no del costo. La comisión del banco se calcula sobre el total. Si compras la mercancía con dólares del paralelo y vendes a la tasa del BCV, usa también la calculadora para reponer mercancía.',
    campos: [dol('c', 'Costo del producto', 10), pct('g', 'Ganancia que quieres', 30), pct('t', 'Comisión del punto o pago móvil', 2), siNo('i', '¿Cobras IVA de 16%?', 'si'), tasa()],
    calcular(v) { const k = v.i === 'si' ? 1.16 : 1, q = 1 - pos(v.g) / 100 - pos(v.t) / 100 * k; if (!(v.c > 0)) return error('Escribe el costo.'); if (q <= 0) return error('La ganancia y la comisión suman demasiado: no hay precio que alcance.'); const b = v.c / q, p = b * k; return salida('Precio al público', p, [['En bolívares', p * pos(v.b)], ['Precio sin IVA', b, 'usd'], ['Tu ganancia', b * pos(v.g) / 100, 'usd'], ['Comisión del banco', p * pos(v.t) / 100, 'usd'], ['Recargo sobre el costo', (b / v.c - 1) * 100, 'pct']], `Véndelo a <strong>${us(p)}</strong> o ${$f(p * pos(v.b))}.`, { f: 'usd', barra: [['Costo', v.c, COR.a], ['Ganancia', b * pos(v.g) / 100, COR.c], ['Comisión', p * pos(v.t) / 100, COR.d], ['IVA', p - b, COR.b]] }); },
    claves: [/precio.*(venta|vender)|a cuanto.*vend/], desdeTexto: h => ({ c: primero(h), g: h.pct })
  });

  N({
    id: 'reponer-inventario', prioridad: 2, titulo: 'Reponer mercancía: ¿te alcanza lo que cobraste?', tituloCorto: 'Reponer mercancía', corto: 'Vendes al BCV y compras al paralelo.',
    desc: 'Mira si lo que cobras en bolívares a la tasa del BCV alcanza para volver a comprar la misma mercancía.',
    fuentes: [F.dolar], ayuda: 'Si vendes a la tasa del BCV y tu proveedor te cobra al paralelo o en efectivo, la brecha se come tu ganancia. También pierdes si guardas los bolívares unos días mientras la tasa sube.',
    campos: [dol('p', 'Precio de venta', 13), dol('c', 'Lo que te cuesta reponerlo', 10), tasa(), Object.assign(para('El que pagas para comprar mercancía.'), { id: 'x' }), num('d', 'Días que guardas los bolívares', 7, 'días'), pct('s', 'Sube el dólar por mes', 2.5)],
    calcular(v) { if (!(v.p > 0 && v.c > 0 && v.b > 0 && v.x > 0)) return error('Completa precios y tasas.'); const s = Math.pow(1 + pos(v.s) / 100, pos(v.d) / 30), q = v.p * v.b / (v.x * s), g = q - v.c, m = v.c * v.x * s / v.b; return salida(g >= 0 ? 'Ganancia real por unidad' : 'Pierdes por unidad', Math.abs(g), [['Cobras', $f(v.p * v.b), 'texto'], ['Con eso compras', q, 'usd'], ['Ganancia que creías tener', v.p - v.c, 'usd'], ['Precio mínimo para no perder', m, 'usd']], g >= 0 ? `De tus ${us(v.p - v.c)} de ganancia, de verdad te quedan <strong>${us(g)}</strong>.` : `No te alcanza para reponer. El precio mínimo sería <strong>${us(m)}</strong> al BCV.`, { f: 'usd' }); },
    claves: [/repon|mercancia|inventario/], desdeTexto: h => ({ p: h.montos[0], c: h.montos[1] })
  });

  N({
    id: 'comision-punto', prioridad: 3, titulo: 'Comisión del punto de venta y del pago móvil', tituloCorto: 'Comisión del punto', corto: 'Lo que de verdad te depositan.',
    desc: 'Calcula cuánto te queda de una venta con tarjeta de débito, de crédito o pago móvil a tu negocio.',
    fuentes: [F.pagoMovil, F.comisiones], ayuda: 'Por pago móvil de una persona a un comercio el banco cobra 1,5% al negocio. En el punto de venta la comisión va cerca de 1,5% a 2% en débito y de 3% a 5% en crédito: mira tu contrato y cámbiala si hace falta.',
    campos: [din('m', 'Venta', 20000), op('q', 'Cómo te pagan', '1.5', [['1.5', 'Pago móvil a comercio'], ['2', 'Tarjeta de débito'], ['4', 'Tarjeta de crédito'], ['0', 'Otra']]), pct('o', 'Si elegiste otra, comisión', 0), num('k', 'Ventas como esta por mes', 300)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe la venta.'); const p = v.q === '0' ? pos(v.o) : +v.q, x = v.m * p / 100; return salida('Te depositan', v.m - x, [['Comisión', x], ['Porcentaje', p, 'pct'], ['Comisiones por mes', x * pos(v.k)]], `De ${$f(v.m)} te quedan <strong>${$f(v.m - x)}</strong>.`); },
    claves: [/comision.*punto|punto de venta|biopago/], desdeTexto: h => ({ m: primero(h) })
  });

  N({
    id: 'punto-de-equilibrio', prioridad: 5, titulo: 'Cuánto vender para no perder', tituloCorto: 'Punto de equilibrio', corto: 'Las ventas que pagan tus gastos.',
    desc: 'Calcula cuántas ventas necesitas por mes y por día para cubrir el local, los empleados y los demás gastos.',
    fuentes: [], ayuda: 'Suma lo que pagas vendas o no: alquiler, condominio, sueldos, internet, planta. Luego mira cuánto te deja cada venta después de su costo. Todo en dólares, para que la inflación no te confunda.',
    campos: [dol('g', 'Gastos fijos por mes', 900), dol('p', 'Precio promedio de cada venta', 8), dol('c', 'Costo de cada venta', 5), num('d', 'Días abierto por mes', 26, 'días'), dol('x', 'Quieres ganar por mes', 500)],
    calcular(v) { const u = v.p - pos(v.c); if (!(v.g > 0 && v.p > 0)) return error('Completa los gastos y el precio.'); if (u <= 0) return error('Cada venta cuesta más de lo que cobras: sube el precio o baja el costo.'); const k = Math.ceil(v.g / u); return salida('Ventas por mes para empatar', k, [v.d > 0 && ['Por día', Math.ceil(k / v.d), 'num', 'ventas'], ['En dólares, por mes', k * v.p, 'usd'], ['Cada venta te deja', u, 'usd'], v.x > 0 && ['Para ganar lo que quieres', Math.ceil((v.g + v.x) / u), 'num', 'ventas']], `Desde la venta <strong>${n(k + 1, 0)}</strong> del mes empiezas a ganar.`, { f: 'num', u: 'ventas' }); },
    claves: [/equilibrio|no perder/], desdeTexto: h => ({ g: h.montos[0], p: h.montos[1], c: h.montos[2] })
  });

  N({
    id: 'tarifa-freelance', prioridad: 4, titulo: 'Cuánto cobrar por hora como independiente', tituloCorto: 'Tarifa por hora', corto: 'Con comisiones, seguro y tiempo sin cobrar.',
    desc: 'Calcula tu tarifa por hora en dólares contando gastos, seguro médico, vacaciones y lo que se queda la plataforma.',
    fuentes: [], ayuda: 'Un independiente no tiene utilidades, vacaciones ni seguro: todo eso tiene que salir de la tarifa. Cuenta solo las horas que cobras, no las de buscar clientes. Si cobras por una plataforma o una billetera, pon la comisión total hasta que el dinero llega a tus manos.',
    campos: [dol('m', 'Quieres recibir por mes', 600), dol('g', 'Internet, luz de respaldo y herramientas', 80), dol('s', 'Seguro médico y ahorro', 80), num('h', 'Horas cobradas por semana', 25, 'horas'), num('w', 'Semanas de trabajo por año', 46, 'semanas'), pct('c', 'Comisiones al cobrar', 8), pct('i', 'Reserva para impuestos', 10)],
    calcular(v) { const H = pos(v.h) * pos(v.w), q = 1 - (pos(v.c) + pos(v.i)) / 100; if (!(v.m > 0 && H)) return error('Completa el ingreso y las horas.'); if (q <= 0) return error('Revisa los porcentajes.'); const t = (v.m + pos(v.g) + pos(v.s)) * 12 / q; return salida('Cobra por hora', t / H, [['Por mes', t / 12, 'usd'], ['Por día de 8 horas', t / H * 8, 'usd'], ['Comisiones e impuestos, por mes', t / 12 * (1 - q), 'usd']], `Cobra por lo menos <strong>${us(t / H)}</strong> la hora.`, { f: 'usd' }); },
    claves: [/freelance|cobrar por hora|tarifa/], desdeTexto: h => ({ m: primero(h), h: h.horas })
  });

  N({
    id: 'ganancia-delivery', prioridad: 6, titulo: 'Cuánto ganas con delivery o taxi por aplicación', tituloCorto: 'Ganancia en delivery', corto: 'Yummy, Ridery, PedidosYa o por tu cuenta.',
    desc: 'Calcula lo que te queda por hora después de gasolina, desgaste, datos y la comisión de la aplicación.',
    fuentes: [F.gasolina], ayuda: `La gasolina en dólares cuesta US$${D.gasolina.inter.toLocaleString('es-VE', { minimumFractionDigits: D.gasolina.inter % 1 ? 2 : 0 })} por litro. Si consigues la subsidiada gastas menos, pero cuenta las horas de cola. El desgaste es lo que guardas para cauchos, aceite, frenos y arreglos.`,
    campos: [dol('i', 'Lo que te pagan por semana', 120), num('k', 'Kilómetros por semana', 500, 'km'), num('r', 'Kilómetros por litro', 28, 'km', 'Una moto, 25 a 35. Un carro, 8 a 12.'), dol('g', 'Precio del litro', D.gasolina.inter), dol('x', 'Desgaste por kilómetro', 0.03), dol('o', 'Datos, comida y otros gastos por semana', 12), num('h', 'Horas por semana', 48, 'horas')],
    calcular(v) { if (!(v.i > 0 && v.r > 0 && v.h > 0)) return error('Completa ingresos, rendimiento y horas.'); const c = pos(v.k) / v.r * pos(v.g), d = pos(v.k) * pos(v.x), t = v.i - c - d - pos(v.o); return salida('Te queda por semana', t, [['Gasolina', c, 'usd'], ['Desgaste', d, 'usd'], ['Otros gastos', pos(v.o), 'usd'], ['Por hora', t / v.h, 'usd'], ['Por mes', t * 52 / 12, 'usd']], t > 0 ? `Ganas cerca de <strong>${us(t / v.h)}</strong> por hora.` : 'Con esos números trabajas a pérdida.', { f: 'usd', barra: t > 0 ? [['Te queda', t, COR.a], ['Gasolina', c, COR.b], ['Desgaste', d, COR.c], ['Otros', pos(v.o), COR.d]] : undefined }); },
    claves: [/delivery|yummy|ridery|pedidos ?ya|mototaxi|taxi|motorizado/], desdeTexto: h => ({ i: primero(h), h: h.horas })
  });

  N({
    id: 'ganancia-bodega', prioridad: 7, titulo: 'Ganancia de una bodega o abasto', tituloCorto: 'Ganancia de una bodega', corto: 'Lo que queda al final del mes.',
    desc: 'Calcula cuánto te deja tu bodega por mes después de mercancía, alquiler, luz, ayudantes y lo que se pierde.',
    fuentes: [], ayuda: 'Usa la ganancia promedio sobre la venta: si vendes en 100 lo que te costó 80, es 20%. Los alimentos básicos dejan menos; las chucherías y lo preparado, más. Cuenta también lo que se daña, el fiado que no se cobra y tu propio sueldo.',
    campos: [dol('v', 'Ventas por día', 120), num('d', 'Días abierto por mes', 28, 'días'), pct('g', 'Ganancia sobre la venta', 20), pct('m', 'Se daña o no se cobra', 3), dol('f', 'Alquiler, luz, ayudantes y otros por mes', 300), tasa()],
    calcular(v) { const t = pos(v.v) * pos(v.d); if (!t) return error('Completa las ventas y los días.'); const b = t * pos(v.g) / 100, m = t * pos(v.m) / 100, x = b - m - pos(v.f), u = pos(v.g) - pos(v.m); return salida(x >= 0 ? 'Te queda por mes' : 'Pierdes por mes', Math.abs(x), [['Ventas del mes', t, 'usd'], ['Ganancia antes de gastos', b, 'usd'], ['Pérdidas', m, 'usd'], u > 0 && ['Ventas por día para no perder', pos(v.f) / (u / 100) / v.d, 'usd'], v.b > 0 && ['En bolívares', $f(Math.abs(x) * v.b), 'texto']], x >= 0 ? `El negocio deja <strong>${us(x)}</strong> por mes. Si tú lo atiendes, compáralo con el sueldo que ganarías afuera.` : 'Hay que vender más, subir el margen o bajar gastos.', { f: 'usd' }); },
    claves: [/bodega|abasto|tienda|kiosco/], desdeTexto: h => ({ v: primero(h), g: h.pct })
  });

  N({
    id: 'vender-fiado', prioridad: 8, titulo: 'Vender fiado o en cuotas sin perder', tituloCorto: 'Vender fiado', corto: 'Qué cuota cobrar en dólares.',
    desc: 'Calcula la cuota para vender a crédito contando los que no pagan y lo que vale esperar tu dinero.',
    fuentes: [], ayuda: 'Anota siempre la deuda en dólares y cobra a la tasa del día del pago. Si la anotas en bolívares, pierdes cada semana que pasa. La parte de clientes que no paga se reparte entre los que sí.',
    campos: [dol('p', 'Precio al contado', 60), dol('i', 'Inicial', 20), num('k', 'Cuotas', 4, 'cuotas'), op('f', 'Cada cuánto', '26', [['52', 'Semana'], ['26', 'Quincena'], ['12', 'Mes']]), pct('t', 'Interés por año', 30), pct('x', 'Clientes que no pagan', 5)],
    calcular(v) { const m = v.p - pos(v.i), k = entero(v.k); if (!(m > 0 && k)) return error('Completa el precio y las cuotas.'); if (v.x >= 100) return error('Revisa el porcentaje de los que no pagan.'); const c = pago(m, pos(v.t) / 100 / v.f, k) / (1 - pos(v.x) / 100), t = c * k + pos(v.i); return salida('Cada cuota', c, [['Total que paga el cliente', t, 'usd'], ['Recargo sobre el contado', (t / v.p - 1) * 100, 'pct']], `Con una inicial de ${us(pos(v.i))}, cobra ${k} cuotas de <strong>${us(c)}</strong>.`, { f: 'usd' }); },
    claves: [/fiado|vender.*(cuota|credito)/], desdeTexto: h => ({ p: primero(h), k: h.meses })
  });

  N({
    id: 'descuento-en-divisas', prioridad: 9, titulo: 'Descuento por pagar en dólares: hasta cuánto dar', tituloCorto: 'Descuento en divisas', corto: 'Sin perder contra cobrar en bolívares.',
    desc: 'Calcula cuánto puedes descontar a quien paga en efectivo en dólares y ganar lo mismo que cobrando al BCV.',
    fuentes: [F.dolar], ayuda: 'Un dólar en efectivo te sirve para comprar mercancía sin pasar por la brecha. Por eso muchos comercios dan descuento. El límite es el punto en que cobrar en dólares con descuento te deja lo mismo que cobrar en bolívares.',
    campos: [dol('m', 'Precio del producto', 20), tasa(), para(), pct('c', 'Comisión del punto o pago móvil', 1.5)],
    calcular(v) { if (!(v.m > 0 && v.b > 0 && v.p > 0)) return error('Completa el precio y las tasas.'); const q = v.m * v.b * (1 - pos(v.c) / 100) / v.p, d = (1 - q / v.m) * 100; return salida('Descuento máximo', d, [['Precio en bolívares', $f(v.m * v.b), 'texto'], ['Eso vale en dólares efectivos', q, 'usd'], ['Con la mitad del descuento cobras', v.m * (1 - d / 200), 'usd']], d > 0 ? `Si das hasta <strong>${n(d, 1)}%</strong> no pierdes contra cobrar en bolívares.` : 'Hoy no conviene dar descuento por pagar en dólares.', { f: 'pct' }); },
    claves: [/descuento.*(dolar|divisa)/], desdeTexto: h => ({ m: primero(h) })
  });

  N({
    id: 'costo-receta', prioridad: 10, titulo: 'Cuánto cobrar por tu comida o tus postres', tituloCorto: 'Precio de tu comida', corto: 'Ingredientes, gas, empaque y tu tiempo.',
    desc: 'Calcula el precio de cada unidad de lo que cocinas para vender, contando tu tiempo y lo que gastas.',
    fuentes: [], ayuda: 'Pon lo que gastaste para toda la tanda. Tu tiempo también es un costo: si no lo cuentas, estás trabajando gratis. Revisa los precios cada semana.',
    campos: [dol('i', 'Ingredientes de la tanda', 12), dol('e', 'Empaque, gas y luz', 3), num('h', 'Horas de trabajo', 3, 'horas'), dol('t', 'Lo que quieres ganar por hora', 2.5), num('k', 'Unidades que salen', 24), pct('g', 'Ganancia extra para el negocio', 20), tasa()],
    calcular(v) { const k = entero(v.k), c = pos(v.i) + pos(v.e), t = pos(v.h) * pos(v.t); if (!(k && c)) return error('Completa los ingredientes y las unidades.'); if (v.g >= 100) return error('Revisa la ganancia.'); const p = (c + t) / k / (1 - pos(v.g) / 100); return salida('Cobra por unidad', p, [['En bolívares', $f(p * pos(v.b)), 'texto'], ['Materiales por unidad', c / k, 'usd'], ['Tu trabajo por unidad', t / k, 'usd'], ['Si vendes toda la tanda te queda', p * k - c, 'usd']], `Cobra <strong>${us(p)}</strong> cada una.`, { f: 'usd' }); },
    claves: [/torta|postre|comida.*vender|receta|tequeno|empanada/], desdeTexto: h => ({ i: primero(h) })
  });
})();
