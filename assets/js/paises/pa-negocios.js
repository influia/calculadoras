/* Panamá: negocios y trabajo por cuenta propia */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pa.util;
  const { $f, n, D, F, entero, pos, renta, pago, tasaDe, litros, error, salida, R, din, pct, num, op, siNo, COR, primero, zona, deZona, COMB } = U;
  const N = d => R(Object.assign({ cat: 'negocios' }, d));

  N({
    id: 'precio-de-venta', prioridad: 10, titulo: 'Precio de venta con ITBMS y ganancia', tituloCorto: 'Precio de venta', corto: 'Del costo al precio de la etiqueta.',
    desc: 'Calcula a cuánto vender un producto para ganar lo que quieres después de la comisión de la tarjeta y el ITBMS.',
    fuentes: [F.itbms], ayuda: 'La ganancia es un porcentaje del precio sin ITBMS, no del costo. La comisión de la tarjeta se calcula sobre el total con impuesto. Si vendes menos de B/. 36,000 por año quizás no cobres ITBMS: elige No.',
    campos: [din('c', 'Costo del producto', 10), pct('g', 'Ganancia que quieres', 30), pct('t', 'Comisión de tarjeta', 3), siNo('i', '¿Cobras ITBMS de 7%?', 'si')],
    calcular(v) { const k = v.i === 'si' ? 1.07 : 1, q = 1 - pos(v.g) / 100 - pos(v.t) / 100 * k; if (!(v.c > 0)) return error('Escribe el costo.'); if (q <= 0) return error('La ganancia y la comisión suman demasiado: no hay precio que alcance.'); const b = v.c / q, p = b * k; return salida('Precio al público', p, [['Precio sin ITBMS', b], ['ITBMS', p - b], ['Comisión de la tarjeta', p * pos(v.t) / 100], ['Te queda de ganancia', b * pos(v.g) / 100], ['Recargo sobre el costo', (b / v.c - 1) * 100, 'pct']], `Véndelo a <strong>${$f(p)}</strong>.`, { barra: [['Costo', v.c, COR.a], ['Ganancia', b * pos(v.g) / 100, COR.c], ['Tarjeta', p * pos(v.t) / 100, COR.d], ['ITBMS', p - b, COR.b]] }); },
    claves: [/precio.*(venta|vender)|a cuanto.*vend/], desdeTexto: h => ({ c: primero(h), g: h.pct })
  });

  N({
    id: 'comision-tarjetas', prioridad: 12, titulo: 'Comisión por cobrar con tarjeta o Yappy', tituloCorto: 'Comisión de tarjeta', corto: 'Cuánto te depositan por cada venta.',
    desc: 'Calcula cuánto te queda de una venta con tarjeta o billetera después de la comisión y su ITBMS.',
    fuentes: [F.itbms], ayuda: 'Pon la comisión de tu contrato: cambia según el banco, la tarjeta y el tamaño del negocio. La comisión lleva 7% de ITBMS. El 3% es un ejemplo, no una tarifa oficial.',
    campos: [din('m', 'Venta', 100), pct('c', 'Comisión', 3), num('k', 'Ventas como esta por mes', 100)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe la venta.'); const x = v.m * pos(v.c) / 100, i = x * 0.07; return salida('Te depositan', v.m - x - i, [['Comisión', x], ['ITBMS de la comisión', i], ['Costo por mes', (x + i) * pos(v.k)]], `De ${$f(v.m)} te quedan <strong>${$f(v.m - x - i)}</strong>.`); },
    claves: [/comision.*(tarjeta|yappy)|yappy|cobrar con tarjeta|\bpos\b/], desdeTexto: h => ({ m: primero(h), c: h.pct })
  });

  N({
    id: 'tarifa-por-hora', prioridad: 12, titulo: 'Cuánto cobrar por hora como independiente', tituloCorto: 'Tarifa por hora', corto: 'Con CSS, renta y tiempo sin cobrar.',
    desc: 'Calcula tu tarifa por hora para llegar al ingreso que quieres, contando la cuota de la CSS, la renta y tus gastos.',
    fuentes: [F.css, F.planilla], ayuda: `Suma lo que quieres recibir, tus gastos, la cuota de pensión de la CSS (${n(D.independiente)}%), la de salud si la eliges y el impuesto sobre la renta. Se divide entre las horas que de verdad cobras: las reuniones, los correos y los días libres no se cobran.`,
    campos: [din('m', 'Quieres recibir por mes', 1500), din('g', 'Gastos de trabajo por mes', 200), siNo('s', '¿Pagar también salud en la CSS?', 'si'), num('h', 'Horas cobradas por semana', 25, 'horas'), num('w', 'Semanas de trabajo por año', 46, 'semanas')],
    calcular(v) { const H = pos(v.h) * pos(v.w); if (!(v.m > 0 && H)) return error('Completa el ingreso y las horas.'); const g = pos(v.g) * 12, css = u => u * D.independiente / 100 + (v.s === 'si' ? Math.max(D.saludBase * 12, u) * D.saludVoluntaria / 100 : 0), q = v.m * 12; let a = q, b = q * 3 + g; for (let i = 0; i < 60; i++) { const x = (a + b) / 2, u = pos(x - g); if (u - css(u) - renta(u).x < q) a = x; else b = x; } const u = b - g; return salida('Cobra por hora', b / H, [['Facturación por mes', b / 12], ['CSS por mes', css(u) / 12], ['Renta por mes', renta(u).x / 12], ['Por día de 8 horas', b / H * 8]], `Cobra por lo menos <strong>${$f(b / H)}</strong> la hora. Si facturas más de B/. 36,000 por año, suma ITBMS.`); },
    claves: [/freelance|cobrar por hora|tarifa.*(hora|independiente)/], desdeTexto: h => ({ m: primero(h), h: h.horas })
  });

  N({
    id: 'punto-de-equilibrio', prioridad: 13, titulo: 'Cuánto tienes que vender para no perder', tituloCorto: 'Punto de equilibrio', corto: 'Ventas por día para cubrir los gastos.',
    desc: 'Calcula las ventas mínimas para cubrir el alquiler del local, la planilla y los demás gastos fijos de tu negocio.',
    fuentes: [F.css], ayuda: 'Divide los gastos fijos entre la parte de cada venta que te queda después del costo. A la planilla le suma cerca de 34% por cuotas, décimo y prestaciones.',
    campos: [din('a', 'Alquiler y servicios', 900), din('p', 'Salarios que pagas', 1300), din('o', 'Otros gastos fijos', 250), pct('g', 'Ganancia sobre el precio', 35), num('d', 'Días que abres por mes', 26, 'días'), din('t', 'Venta promedio por cliente', 8)],
    calcular(v) { const f = pos(v.a) + pos(v.p) * 1.34 + pos(v.o), g = pos(v.g) / 100; if (!(f && g && v.d > 0)) return error('Completa los gastos, la ganancia y los días.'); const x = f / g; return salida('Vende por mes', x, [['Por día', x / v.d], v.t > 0 && ['Clientes por día', Math.ceil(x / v.d / v.t), 'num'], ['Gastos fijos del mes', f]], `Con menos de <strong>${$f(x / v.d)}</strong> por día, pierdes.`); },
    claves: [/punto de equilibrio|cuanto.*vender/]
  });

  N({
    id: 'ganancia-uber', prioridad: 14, titulo: 'Cuánto se gana manejando Uber, inDrive o taxi', tituloCorto: 'Ganancia por manejar', corto: 'Con combustible, comisión y desgaste.',
    desc: 'Calcula cuánto te queda por hora y por mes manejando, después del combustible, la comisión y el desgaste del carro.',
    fuentes: [F.gasolina], ayuda: `Usa el precio máximo del combustible en tu zona hasta el ${D.gasolinaHasta}. La comisión y el desgaste son ejemplos: cámbialos por los tuyos. Si el carro es alquilado, pon la cuota en Otros gastos.`,
    campos: [din('m', 'Cobras por día', 75), num('k', 'Kilómetros por día', 160, 'km'), num('r', 'Rendimiento', 12, 'km por litro'), zona(), pct('c', 'Comisión de la app', 25), din('d', 'Desgaste por kilómetro', 0.06), din('o', 'Otros gastos por día', 0), num('h', 'Horas por día', 9, 'horas'), num('q', 'Días por mes', 24, 'días')],
    calcular(v) { if (!(v.m > 0 && v.r > 0 && v.h > 0)) return error('Completa lo que cobras, el rendimiento y las horas.'); const g = pos(v.k) / v.r * litros('91', v.z), c = v.m * pos(v.c) / 100, d = pos(v.k) * pos(v.d), x = v.m - g - c - d - pos(v.o); return salida('Te queda por día', x, [['Por hora', x / v.h], ['Por mes', x * pos(v.q)], ['Combustible', g], ['Comisión', c], ['Desgaste', d]], x > 0 ? `Ganas <strong>${$f(x / v.h)}</strong> por hora de verdad. El mínimo del transporte es ${$f(D.minimo.tra[1])} en la región 1.` : 'Con esos números <strong>pierdes plata</strong>.', { barra: [['Te queda', pos(x), COR.a], ['Combustible', g, COR.b], ['Comisión', c, COR.c], ['Desgaste', d + pos(v.o), COR.d]] }); },
    claves: [/uber|indrive|taxi|manej.*(app|gan)/], desdeTexto: h => ({ m: primero(h), z: deZona(h) })
  });

  N({
    id: 'vender-en-cuotas', prioridad: 17, titulo: 'Vender a crédito: cuota para tu cliente', tituloCorto: 'Vender en cuotas', corto: 'Con abono y recargo por esperar.',
    desc: 'Calcula la cuota de una venta a plazos con abono inicial y cuánto ganas por el financiamiento.',
    fuentes: [F.bancos], ayuda: 'Pon el recargo por mes que quieres cobrar. Entrega un papel con el precio al contado, el abono, la tasa y el total: la ley protege al consumidor que no fue informado.',
    campos: [din('p', 'Precio al contado', 400), din('e', 'Abono inicial', 80), pct('t', 'Recargo por mes', 1.5), num('k', 'Cuotas', 8, 'cuotas')],
    calcular(v) { const k = entero(v.k), m = v.p - pos(v.e); if (!(m > 0 && k)) return error('Completa el precio y las cuotas.'); const c = pago(m, pos(v.t) / 100, k), t = c * k + pos(v.e); return salida('Cuota', c, [['Total que paga', t], ['Ganas por financiar', t - v.p], ['Tasa por año', pos(v.t) * 12, 'pct']], `Son ${k} cuotas de <strong>${$f(c)}</strong>.`); },
    claves: [/vend.*(cuotas|credito|plazos)|abono/], desdeTexto: h => ({ p: h.montos[0], e: h.montos[1], k: h.meses })
  });
})();
