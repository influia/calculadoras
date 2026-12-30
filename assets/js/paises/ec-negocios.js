/* Ecuador: negocios y trabajo por cuenta propia */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.ec.util;
  const { $f, n, D, F, entero, pos, renta, rentaEmpleado, pago, tasaDe, alAnio, error, salida, R, din, pct, num, op, siNo, COR, primero } = U;
  const N = d => R(Object.assign({ cat: 'negocios' }, d));

  N({
    id: 'precio-de-venta', prioridad: 10, titulo: 'Precio de venta con IVA y ganancia', tituloCorto: 'Precio de venta', corto: 'Del costo al precio de la etiqueta.',
    desc: 'Calcula a cuánto vender un producto para ganar lo que quieres después de la comisión de la tarjeta y el IVA.',
    fuentes: [F.calendario], ayuda: 'La ganancia es un porcentaje del precio sin IVA, no del costo. La comisión de la tarjeta se calcula sobre el total con IVA. Los negocios populares del RIMPE no cobran IVA aparte: elige No.',
    campos: [din('c', 'Costo del producto', 10), pct('g', 'Ganancia que quieres', 30), pct('t', 'Comisión de tarjeta', 4), siNo('i', '¿Cobras IVA de 15%?', 'si')],
    calcular(v) { const k = v.i === 'si' ? 1.15 : 1, q = 1 - pos(v.g) / 100 - pos(v.t) / 100 * k; if (!(v.c > 0)) return error('Escribe el costo.'); if (q <= 0) return error('La ganancia y la comisión suman demasiado: no hay precio que alcance.'); const b = v.c / q, p = b * k; return salida('Precio al público', p, [['Precio sin IVA', b], ['IVA', p - b], ['Comisión de la tarjeta', p * pos(v.t) / 100], ['Te queda de ganancia', b * pos(v.g) / 100], ['Recargo sobre el costo', (b / v.c - 1) * 100, 'pct']], `Véndelo a <strong>${$f(p)}</strong>.`, { barra: [['Costo', v.c, COR.a], ['Ganancia', b * pos(v.g) / 100, COR.c], ['Tarjeta', p * pos(v.t) / 100, COR.d], ['IVA', p - b, COR.b]] }); },
    claves: [/precio.*(venta|vender)|a cuanto.*vend/], desdeTexto: h => ({ c: primero(h), g: h.pct })
  });

  N({
    id: 'comision-tarjetas', prioridad: 11, titulo: 'Comisión por cobrar con tarjeta', tituloCorto: 'Comisión de tarjeta', corto: 'Cuánto te depositan por cada venta.',
    desc: 'Calcula cuánto te queda de una venta con tarjeta o billetera después de la comisión y su IVA.',
    fuentes: [F.calendario], ayuda: 'Pon la comisión de tu contrato: cambia según el banco, si es débito o crédito y si el pago es diferido. La comisión lleva 15% de IVA. El 4% es un ejemplo. No se le puede cobrar un recargo al cliente por pagar con tarjeta.',
    campos: [din('m', 'Venta', 100), pct('c', 'Comisión', 4), num('k', 'Ventas como esta por mes', 100)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe la venta.'); const x = v.m * pos(v.c) / 100, i = x * 0.15; return salida('Te depositan', v.m - x - i, [['Comisión', x], ['IVA de la comisión', i], ['Costo por mes', (x + i) * pos(v.k)]], `De ${$f(v.m)} te quedan <strong>${$f(v.m - x - i)}</strong>.`); },
    claves: [/comision.*tarjeta|datafono|datafast|cobrar con tarjeta/], desdeTexto: h => ({ m: primero(h), c: h.pct })
  });

  N({
    id: 'tarifa-freelance', prioridad: 12, titulo: 'Cuánto cobrar por hora como independiente', tituloCorto: 'Tarifa por hora', corto: 'Con IESS, renta y tiempo sin cobrar.',
    desc: 'Calcula tu tarifa por hora para llegar al ingreso que quieres, contando afiliación, impuesto a la renta y gastos.',
    fuentes: [F.iess, F.renta], ayuda: 'Suma lo que quieres recibir, la afiliación al IESS (17,60% sobre lo que declares, con el salario básico como mínimo), tus gastos y el impuesto a la renta. Se divide para las horas que de verdad cobras. El IVA va aparte en la factura.',
    campos: [din('m', 'Quieres recibir por mes', 1200), din('b', 'Ingreso que declaras al IESS', D.sbu), din('g', 'Gastos de trabajo por mes', 150), num('h', 'Horas cobradas por semana', 25, 'horas'), num('w', 'Semanas de trabajo por año', 46, 'semanas')],
    calcular(v) { const H = pos(v.h) * pos(v.w); if (!(v.m > 0 && H)) return error('Completa el ingreso y las horas.'); const s = Math.max(D.sbu, pos(v.b)) * 0.176 * 12, g = pos(v.g) * 12, q = v.m * 12; let a = q, b = q * 3 + g + s; for (let i = 0; i < 60; i++) { const x = (a + b) / 2; if (x - g - s - renta(pos(x - g - s)).x < q) a = x; else b = x; } return salida('Cobra por hora', b / H, [['Facturación por mes, sin IVA', b / 12], ['IESS por mes', s / 12], ['Renta por mes', renta(pos(b - g - s)).x / 12], ['Por día de 8 horas', b / H * 8], ['Con IVA, por hora', b / H * 1.15]], `Cobra por lo menos <strong>${$f(b / H)}</strong> la hora, más IVA.`); },
    claves: [/freelance|cobrar por hora|tarifa/], desdeTexto: h => ({ m: primero(h), h: h.horas })
  });

  N({
    id: 'sueldo-o-factura', prioridad: 13, titulo: 'Contrato con sueldo o facturar', tituloCorto: 'Sueldo o factura', corto: 'Qué factura equivale a tu sueldo.',
    desc: 'Compara un empleo con afiliación contra cobrar con factura y mira cuánto tendrías que facturar para empatar.',
    fuentes: [F.iess, F.decimos, F.renta], ayuda: 'Al sueldo se le suman décimos y fondos de reserva y se le resta el IESS y la renta. A la factura se le resta la afiliación voluntaria, los gastos y la renta. Si cumples horario y recibes órdenes, la ley lo considera un empleo aunque te pidan factura.',
    campos: [din('s', 'Sueldo ofrecido', 1000), din('f', 'Factura ofrecida por mes, sin IVA', 1300), din('g', 'Gastos de trabajar por tu cuenta', 80)],
    calcular(v) {
      if (!(v.s > 0 && v.f > 0)) return error('Completa las dos ofertas.'); const a = (v.s * 12 * (1 - D.iess / 100) - rentaEmpleado(v.s, 0, 0).x + v.s + D.sbu + v.s * 12 * 0.0833) / 12, neto = f => { const s = Math.max(D.sbu, f * 0.6) * 0.176, b = pos(f - s - pos(v.g)) * 12; return (b - renta(b).x) / 12; }, y = neto(v.f), d = a - y; let p = 0, q = v.s * 4; for (let i = 0; i < 60; i++) { const x = (p + q) / 2; if (neto(x) < a) p = x; else q = x; }
      return salida(d >= 0 ? 'Con sueldo recibes más' : 'Con factura recibes más', Math.abs(d), [['Con sueldo, promedio por mes', a], ['Con factura, por mes', y], ['Factura que empata', q]], `Para igualar ese sueldo tendrías que facturar cerca de <strong>${$f(q)}</strong> por mes. La afiliación se calcula sobre 60% de lo facturado.`);
    },
    claves: [/(sueldo|contrato|dependencia).*factur|factur.*(sueldo|contrato)/], desdeTexto: h => ({ s: h.montos[0], f: h.montos[1] })
  });

  N({
    id: 'cuanto-tengo-que-vender', prioridad: 14, titulo: 'Cuánto tienes que vender para no perder', tituloCorto: 'Punto de equilibrio', corto: 'Ventas por día para cubrir los gastos.',
    desc: 'Calcula las ventas mínimas para cubrir arriendo, sueldos, luz e IESS y llegar a la ganancia que buscas.',
    fuentes: [F.sbu, F.iess], ayuda: 'Los empleados se cuentan al salario básico con aporte patronal, décimos y vacaciones. El margen es lo que te queda de cada dólar vendido después de pagar la mercadería.',
    campos: [din('a', 'Arriendo, luz y otros gastos fijos por mes', 450), num('e', 'Empleados con salario básico', 1), pct('g', 'Margen sobre la venta', 30), din('q', 'Ganancia que quieres por mes', 600), num('d', 'Días que abres por mes', 26, 'días')],
    calcular(v) { const g = pos(v.g) / 100, d = pos(v.d); if (!g || !d) return error('Completa el margen y los días.'); const e = entero(v.e) * D.sbu * (1 + 0.1115 + 2 / 12 + 1 / 24), f = pos(v.a) + e, t = (f + pos(v.q)) / g; return salida('Tienes que vender por mes', t, [['Por día', t / d], ['Solo para no perder', f / g], ['Costo de los empleados', e], ['Ventas por año', t * 12]], [`Necesitas vender <strong>${$f(t / d)}</strong> por día.`, t * 12 > 300000 ? 'Con esas ventas estás en el régimen general.' : t * 12 > 20000 ? 'Con esas ventas eres emprendedor RIMPE, no negocio popular.' : '']); },
    claves: [/cuanto.*vender|punto de equilibrio/], desdeTexto: h => ({ a: primero(h) })
  });

  N({
    id: 'ganancia-uber-taxi', prioridad: 13, titulo: 'Cuánto ganas con Uber, inDrive o taxi', tituloCorto: 'Ganancia con tu carro', corto: 'Después de gasolina, comisión y desgaste.',
    desc: 'Calcula tu ganancia real por mes y por hora manejando con una aplicación o haciendo entregas.',
    fuentes: [F.gasolina], ayuda: `La gasolina Extra y la Ecopaís cuestan ${$f(3.08)} por galón hasta el ${D.gasolinaHasta}. La comisión cambia según la aplicación: mírala en tus viajes. El desgaste junta llantas, aceite, frenos y lo que baja de precio el carro.`,
    campos: [din('m', 'Lo que pagan los pasajeros por semana', 350), pct('c', 'Comisión de la aplicación', 20), num('k', 'Kilómetros por semana', 900, 'km'), num('r', 'Rendimiento', 40, 'km por galón'), num('x', 'Desgaste por kilómetro', 0.05, 'dólares'), num('h', 'Horas por semana', 45, 'horas')],
    calcular(v) { if (!(v.m > 0 && v.r > 0 && v.h > 0)) return error('Completa los datos.'); const c = v.m * pos(v.c) / 100, g = pos(v.k) / v.r * D.gasolina.extra[1], x = pos(v.k) * pos(v.x), t = v.m - c - g - x; return salida('Ganas por mes', t * 52 / 12, [['Por semana', t], ['Por hora', t / v.h], ['Comisión', 0 - c], ['Gasolina', 0 - g], ['Desgaste', 0 - x]], `Te quedan <strong>${$f(t / v.h)}</strong> por hora. La hora con salario básico vale ${$f(D.sbu / 240)}.`, { barra: [['Te queda', pos(t), COR.a], ['Comisión', c, COR.b], ['Gasolina', g, COR.c], ['Desgaste', x, COR.d]] }); },
    claves: [/uber|indrive|didi|taxi|pedidosya|rappi/], desdeTexto: h => ({ m: primero(h) })
  });

  N({
    id: 'vender-en-cuotas', prioridad: 16, titulo: 'Vender en cuotas en tu negocio', tituloCorto: 'Vender en cuotas', corto: 'La cuota y el interés que cobras.',
    desc: 'Calcula la cuota si le das crédito a un cliente y revisa que el interés no pase el máximo legal.',
    fuentes: [F.bce], ayuda: `El máximo para consumo en diciembre de 2026 es ${n(D.tasa.consumo[0])}% por año, según el Banco Central. Cobrar más es usura. Pon tu costo para ver cuántas cuotas tardas en recuperarlo.`,
    campos: [din('p', 'Precio al contado', 400), din('e', 'Entrada', 80), pct('t', 'Interés por año', 15), num('k', 'Cuotas', 6, 'cuotas'), din('c', 'Lo que te costó', 280)],
    calcular(v) { const k = entero(v.k), m = v.p - pos(v.e); if (!(v.p > 0 && k && m > 0)) return error('Completa los datos.'); const q = pago(m, pos(v.t) / 1200, k), t = q * k; return salida('Cuota por mes', q, [['Total que paga el cliente', t + pos(v.e)], ['Interés que ganas', t - m], ['Recuperas tu costo en', Math.max(0, Math.ceil((pos(v.c) - pos(v.e)) / q)), 'num', 'cuotas'], ['Tu ganancia total', t + pos(v.e) - pos(v.c)]], pos(v.t) > D.tasa.consumo[0] ? `Ese interés pasa el máximo de ${n(D.tasa.consumo[0])}%: bájalo.` : `Son ${k} cuotas de <strong>${$f(q)}</strong>.`); },
    claves: [/vend.*(cuotas|credito)|fiado/], desdeTexto: h => ({ p: primero(h), k: h.meses })
  });
})();
