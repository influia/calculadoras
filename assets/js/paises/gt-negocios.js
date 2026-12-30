/* Guatemala: negocios y trabajo por cuenta propia */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.gt.util;
  const { $f, n, D, F, entero, pos, simplificado, galon, error, salida, R, din, pct, num, op, siNo, COR, primero, COMB, deComb } = U;
  const N = d => R(Object.assign({ cat: 'negocios' }, d));

  N({
    id: 'precio-de-venta', prioridad: 10, titulo: 'Precio de venta con IVA y ganancia', tituloCorto: 'Precio de venta', corto: 'Del costo al precio de la etiqueta.',
    desc: 'Calcula a cuánto vender un producto para ganar lo que quieres después del IVA, los impuestos y la comisión de la tarjeta.',
    fuentes: [F.leyIva, F.sat], ayuda: 'La ganancia es un porcentaje del precio sin IVA, no del costo. En el régimen general el precio lleva 12% de IVA. Como pequeño contribuyente pagas 5% de toda la venta y no recuperas el IVA de tus compras: pon el costo con IVA.',
    campos: [din('c', 'Costo del producto', 100), pct('g', 'Ganancia que quieres', 30), pct('t', 'Comisión de tarjeta', 0), op('r', 'Tu régimen', 'p', [['p', 'Pequeño contribuyente (5%)'], ['g', 'General (IVA de 12%)']])],
    calcular(v) { if (!(v.c > 0)) return error('Escribe el costo.'); const gr = v.r === 'g', k = gr ? 1.12 : 1, q = 1 - pos(v.g) / 100 - pos(v.t) / 100 * k - (gr ? 0 : .05); if (q <= 0) return error('La ganancia y las comisiones suman demasiado: no hay precio que alcance.'); const b = v.c / q, p = b * k, i = gr ? p - b : p * .05; return salida('Precio al público', p, [[gr ? 'IVA' : 'Impuesto de 5%', i], ['Comisión de la tarjeta', p * pos(v.t) / 100], ['Te queda de ganancia', b * pos(v.g) / 100], ['Recargo sobre el costo', (p / v.c - 1) * 100, 'pct']], `Véndelo a <strong>${$f(p)}</strong>.`, { barra: [['Costo', v.c, COR.a], ['Ganancia', b * pos(v.g) / 100, COR.c], ['Tarjeta', p * pos(v.t) / 100, COR.d], ['Impuesto', i, COR.b]] }); },
    claves: [/precio.*(venta|vender)|a cuanto.*vend/], desdeTexto: h => ({ c: primero(h), g: h.pct })
  });

  N({
    id: 'comision-tarjetas', prioridad: 12, titulo: 'Comisión por cobrar con tarjeta', tituloCorto: 'Comisión de tarjeta', corto: 'Cuánto te depositan por cada venta.',
    desc: 'Calcula cuánto te queda de una venta con tarjeta después de la comisión y la retención de IVA.',
    fuentes: [F.leyIva], ayuda: 'Pon la comisión de tu contrato: cambia según el banco, el tipo de negocio y las cuotas. La comisión lleva IVA. Si estás en el régimen general, el emisor te retiene 15% del IVA de la venta, que después restas en tu declaración. El 4% es un ejemplo.',
    campos: [din('m', 'Venta, con IVA', 500), pct('c', 'Comisión', 4), siNo('r', '¿Estás en el régimen general?', 'si'), num('k', 'Ventas como esta por mes', 80)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe la venta.'); const x = v.m * pos(v.c) / 100, i = x * .12, r = v.r === 'si' ? v.m / 1.12 * .12 * .15 : 0, t = v.m - x - i - r; return salida('Te depositan', t, [['Comisión', x], ['IVA de la comisión', i], r && ['Retención de IVA, que recuperas', r], ['Costo por mes', (x + i) * pos(v.k)]], `De ${$f(v.m)} te depositan <strong>${$f(t)}</strong>.`); },
    claves: [/comision.*tarjeta|cobrar con tarjeta|\bpos\b|visanet|visacuotas/], desdeTexto: h => ({ m: primero(h), c: h.pct })
  });

  N({
    id: 'tarifa-por-hora', prioridad: 12, titulo: 'Cuánto cobrar por hora si trabajas por tu cuenta', tituloCorto: 'Tarifa por hora', corto: 'Con impuestos y tiempo sin cobrar.',
    desc: 'Calcula tu tarifa por hora para llegar al ingreso que quieres, con los impuestos, los gastos y un aguinaldo propio.',
    fuentes: [F.sat, F.leyIsr], ayuda: 'Suma lo que quieres recibir, tus gastos, los impuestos y, si quieres, dos meses más por año para tener tu propio aguinaldo y Bono 14. Se divide entre las horas que de verdad cobras. En el régimen general el IVA va aparte del precio.',
    campos: [din('m', 'Quieres recibir por mes', 9000), din('g', 'Gastos de trabajo por mes', 1200), op('r', 'Tu régimen', 'p', [['p', 'Pequeño contribuyente (5%)'], ['s', 'Opcional simplificado']]), siNo('a', '¿Juntar para aguinaldo y Bono 14?', 'si'), num('h', 'Horas cobradas por semana', 25, 'horas'), num('w', 'Semanas de trabajo por año', 46, 'semanas')],
    calcular(v) { const H = pos(v.h) * pos(v.w); if (!(v.m > 0 && H)) return error('Completa el ingreso y las horas.'); const q = (v.m * (v.a === 'si' ? 14 : 12)) / 12 + pos(v.g); let a = q, b = q * 2; for (let i = 0; i < 60; i++) { const x = (a + b) / 2, t = v.r === 'p' ? x * .05 : simplificado(x); if (x - t < q) a = x; else b = x; } const f = b * 12 / H; return salida('Cobra por hora', f, [v.r === 's' && ['Con IVA', f * 1.12], ['Facturación por mes', b], ['Impuesto por mes', b - q], ['Por día de 8 horas', f * 8], v.r === 'p' && ['Facturación del año', b * 12]], [`Cobra por lo menos <strong>${$f(f)}</strong> la hora.`, v.r === 'p' && b * 12 > D.pequenoTope ? 'Con esa facturación pasas el tope de pequeño contribuyente.' : '']); },
    claves: [/freelance|cobrar por hora|tarifa.*hora/], desdeTexto: h => ({ m: primero(h), h: h.horas })
  });

  N({
    id: 'punto-de-equilibrio', prioridad: 13, titulo: 'Cuánto tienes que vender para no perder', tituloCorto: 'Punto de equilibrio', corto: 'Ventas por día para cubrir los gastos.',
    desc: 'Calcula las ventas mínimas para cubrir el alquiler del local, los salarios y los demás gastos fijos de tu negocio.',
    fuentes: [F.igss], ayuda: 'Divide los gastos fijos entre la parte de cada venta que te queda después del costo. A los salarios les suma cerca de 43% por cuota patronal, aguinaldo, Bono 14, vacaciones e indemnización.',
    campos: [din('a', 'Alquiler y servicios', 3500), din('p', 'Salarios que pagas, sin bonificación', 4322.46), din('o', 'Otros gastos fijos', 800), pct('g', 'Ganancia sobre el precio', 30), num('d', 'Días que abres por mes', 26, 'días'), din('t', 'Venta promedio por cliente', 35)],
    calcular(v) { const f = pos(v.a) + pos(v.p) * 1.4323 + pos(v.o), g = pos(v.g) / 100; if (!(f && g && v.d > 0)) return error('Completa los gastos, la ganancia y los días.'); const x = f / g; return salida('Vende por mes', x, [['Por día', x / v.d], v.t > 0 && ['Clientes por día', Math.ceil(x / v.d / v.t), 'num'], ['Gastos fijos del mes', f]], `Con menos de <strong>${$f(x / v.d)}</strong> por día, pierdes.`); },
    claves: [/punto de equilibrio|cuanto.*vender/]
  });

  N({
    id: 'ganancia-por-manejar', prioridad: 14, titulo: 'Cuánto se gana manejando Uber, inDrive o taxi', tituloCorto: 'Ganancia por manejar', corto: 'Con gasolina, comisión y desgaste.',
    desc: 'Calcula cuánto te queda por hora y por mes manejando, después de la gasolina, la comisión y el desgaste del carro.',
    fuentes: [F.mem], ayuda: `Usa el precio promedio de la gasolina en autoservicio en la ciudad, del ${D.gasolinaFecha}. La comisión y el desgaste son ejemplos: cámbialos por los tuyos. Si el carro es alquilado, pon la cuota en Otros gastos.`,
    campos: [din('m', 'Cobras por día', 450), num('k', 'Kilómetros por día', 130, 'km'), num('r', 'Rendimiento', 40, 'km por galón'), op('c', 'Combustible', 'reg', COMB), pct('p', 'Comisión de la aplicación', 25), din('d', 'Desgaste por kilómetro', .5), din('o', 'Otros gastos por día', 0), num('h', 'Horas por día', 10, 'horas'), num('t', 'Días por mes', 24, 'días')],
    calcular(v) { if (!(v.m > 0 && v.r > 0 && v.h > 0)) return error('Completa los datos.'); const g = pos(v.k) / v.r * galon(v.c), c = v.m * pos(v.p) / 100, d = pos(v.k) * pos(v.d), x = v.m - g - c - d - pos(v.o); return salida('Te queda por día', x, [['Por hora', x / v.h], ['Por mes', x * pos(v.t)], ['Gasolina', g], ['Comisión', c], ['Desgaste', d]], [`Te quedan <strong>${$f(x / v.h)}</strong> por hora.`, x / v.h < D.minimo.no[1][0] / 8 ? `Es menos que la hora del salario mínimo, que vale ${$f(D.minimo.no[1][0] / 8)}.` : ''], { barra: [['Te queda', pos(x), COR.a], ['Gasolina', g, COR.b], ['Comisión', c, COR.c], ['Desgaste', d, COR.d]] }); },
    claves: [/uber|indrive|\btaxi|manejando/], desdeTexto: h => ({ m: primero(h), h: h.horas, c: deComb(h) })
  });

  N({
    id: 'comision-delivery', prioridad: 15, titulo: 'Vender por aplicaciones de comida a domicilio', tituloCorto: 'Vender por delivery', corto: 'Qué precio poner para no perder.',
    desc: 'Calcula cuánto te queda de un pedido por una aplicación de entregas y a cuánto vender para ganar lo mismo que en el local.',
    fuentes: [F.leyIva], ayuda: 'La comisión de las aplicaciones cambia según tu contrato y lleva IVA. El 28% es un ejemplo. Cuenta también el empaque.',
    campos: [din('p', 'Precio en tu local', 60), din('c', 'Costo del plato', 25), pct('k', 'Comisión de la aplicación', 28), din('e', 'Empaque', 3)],
    calcular(v) { const q = pos(v.k) / 100 * 1.12; if (!(v.p > 0)) return error('Escribe el precio.'); if (q >= 1) return error('La comisión es demasiado alta.'); const a = v.p - pos(v.c), b = v.p * (1 - q) - pos(v.c) - pos(v.e), x = (v.p + pos(v.e)) / (1 - q); return salida('Precio en la aplicación para ganar igual', x, [['Ganas en el local', a], ['Ganarías con el mismo precio', b], ['Comisión con IVA', v.p * q], ['Aumento necesario', (x / v.p - 1) * 100, 'pct']], b < 0 ? `Con el mismo precio <strong>pierdes ${$f(-b)}</strong> en cada pedido.` : `Con el mismo precio ganas ${$f(b)} en vez de ${$f(a)}.`); },
    claves: [/delivery|pedidos ?ya|uber eats|domicilio/], desdeTexto: h => ({ p: primero(h), k: h.pct })
  });

  N({
    id: 'tienda-de-barrio', prioridad: 14, titulo: 'Cuánto gana una tienda de barrio', tituloCorto: 'Tienda de barrio', corto: 'Ventas, ganancia y gastos del mes.',
    desc: 'Calcula cuánto te deja tu tienda por mes después de la mercadería, la luz, el alquiler y los impuestos.',
    fuentes: [F.sat, F.minimo], ayuda: 'El margen de una tienda es chico y cambia por producto: el 18% es un ejemplo. Como pequeño contribuyente pagas 5% de todas las ventas, no de la ganancia, así que el margen tiene que alcanzar para eso. Lo que se fía y no se cobra también es un gasto.',
    campos: [din('m', 'Ventas por día', 1200), pct('g', 'Ganancia sobre el precio', 18), din('a', 'Alquiler, luz y otros gastos por mes', 1800), pct('f', 'Lo que se pierde o no se cobra', 1), num('d', 'Días que abres por mes', 30, 'días')],
    calcular(v) { const s = pos(v.m) * pos(v.d); if (!s) return error('Completa las ventas y los días.'); const g = s * pos(v.g) / 100, i = s * .05, p = s * pos(v.f) / 100, t = g - i - p - pos(v.a), q = D.minimo.no[2][1] + D.bono; return salida(t >= 0 ? 'Te deja por mes' : 'Pierdes por mes', Math.abs(t), [['Ventas del mes', s], ['Ganancia de la mercadería', g], ['Impuesto de 5%', i], ['Pérdidas y fiado', p], ['Gastos', pos(v.a)]], [t >= 0 ? `Te quedan <strong>${$f(t)}</strong> por mes.` : 'Con esos números la tienda pierde: revisa precios y gastos.', t >= 0 && t < q ? `Es menos que un salario mínimo con bonificación (${$f(q)}), y sin contar tus horas.` : '']); },
    claves: [/tienda|abarroteria|pulperia/], desdeTexto: h => ({ m: primero(h) })
  });
})();
