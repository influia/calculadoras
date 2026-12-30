/* Guatemala: préstamos, vivienda, ahorro, dólar y remesas */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.gt.util;
  const { $f, n, D, F, entero, pos, pago, mensual, tasaDe, alAnio, neto, error, salida, R, din, pct, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'finanzas' }, d)), X = d => R(Object.assign({ cat: 'dolar' }, d));
  const conM = h => ({ m: primero(h) }), plata = h => ({ m: primero(h), k: h.meses, t: h.pct });
  const promedio = `Según el Banco de Guatemala, en diciembre de 2026 los bancos cobraban en promedio ${n(D.tasa.activa)}% por año en todos sus préstamos en quetzales. Los personales y las tarjetas cobran bastante más.`;
  const usd = v => $f(v, 'usd');

  T({
    id: 'prestamo-personal', prioridad: 8, titulo: 'Calculadora de préstamo personal', tituloCorto: 'Préstamo personal', corto: 'Cuota, intereses y costo real.',
    desc: 'Calcula la cuota de un préstamo personal con gastos y seguro, y mira cuánto pagas de verdad.',
    fuentes: [F.banguat], ayuda: `${promedio} El 18% es un ejemplo: pon la tasa que te ofrecen. Los gastos de apertura se descuentan muchas veces de lo que recibes.`,
    campos: [din('m', 'Monto del préstamo', 25000), pct('t', 'Tasa por año', 18), num('k', 'Plazo', 36, 'meses'), pct('c', 'Gastos de apertura', 2), din('s', 'Seguro por mes', 25)],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && k)) return error('Completa el monto y el plazo.'); const c = pago(v.m, mensual(v.t), k) + pos(v.s), g = v.m * pos(v.c) / 100, t = c * k + g, r = v.m - g; return salida('Cuota por mes', c, [['Recibes en la mano', r], ['Total que pagas', c * k], ['Intereses, seguro y gastos', t - v.m], ['Costo real por año', alAnio(tasaDe(r, c, k)), 'pct']], [`Pagas <strong>${$f(c)}</strong> por mes.`, `Por cada Q100 que recibes devuelves ${$f(c * k / r * 100)}.`], { barra: [['Recibes', r, COR.a], ['Gastos', g, COR.c], ['Intereses y seguro', c * k - v.m, COR.b]] }); },
    claves: [/prestamo|credito|cuota/], desdeTexto: plata
  });

  T({
    id: 'prestamo-de-carro', prioridad: 11, titulo: 'Calculadora de préstamo de carro', tituloCorto: 'Préstamo de carro', corto: 'Cuota, enganche y seguro.',
    desc: 'Calcula la cuota de un carro financiado en Guatemala con el enganche y el seguro.',
    fuentes: [F.banguat], ayuda: 'La tasa de 12% es un ejemplo: compara la del banco con la de la agencia. Mientras debas, el seguro completo suele ser obligatorio: pide el precio antes de firmar.',
    campos: [din('p', 'Precio del carro', 120000), pct('e', 'Enganche', 20), pct('t', 'Tasa por año', 12), num('k', 'Plazo', 60, 'meses'), din('s', 'Seguro por mes', 450)],
    calcular(v) { const k = entero(v.k), m = v.p * (1 - pos(v.e) / 100); if (!(v.p > 0 && k && m > 0)) return error('Completa el precio y el plazo.'); const c = pago(m, mensual(v.t), k), s = pos(v.s); return salida('Cuota con seguro', c + s, [['Cuota sola', c], ['Enganche', v.p - m], ['Intereses', c * k - m], ['Total del carro, con seguro', v.p - m + (c + s) * k], ['Salario recomendado', (c + s) / .25]], `Pagas <strong>${$f(c + s)}</strong> por mes durante ${n(k / 12, 1)} años.`, { barra: [['Carro', v.p, COR.a], ['Intereses', c * k - m, COR.b], ['Seguro', s * k, COR.c]] }); },
    claves: [/(prestamo|cuota|financ|credito).*(carro|auto|moto)|(carro|auto).*(cuota|financ|enganche)/], desdeTexto: h => ({ p: primero(h), k: h.meses })
  });

  T({
    id: 'tasa-escondida', prioridad: 13, titulo: 'Descubre la tasa real de un préstamo', tituloCorto: 'Tasa escondida', corto: 'Lo que cobra una financiera o un prestamista.',
    desc: 'Pon lo que recibiste y lo que pagas cada día, semana o mes y descubre qué tasa te cobran de verdad.',
    fuentes: [F.banguat], ayuda: `Saca la tasa que esconden tus pagos, con comisiones y seguros adentro. ${promedio} Los préstamos de pago diario suelen esconder tasas de más de 200% por año.`,
    campos: [din('m', 'Dinero que recibiste en la mano', 2000), din('c', 'Lo que pagas cada vez', 90), num('k', 'Cantidad de pagos', 30, 'pagos'), op('q', 'Pagas cada', '365', [['12', 'Mes'], ['24', 'Quincena'], ['52', 'Semana'], ['365', 'Día']])],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && v.c > 0 && k)) return error('Completa los datos.'); if (v.c * k <= v.m) return error('Los pagos suman menos que lo que recibiste.'); const t = tasaDe(v.m, v.c, k) * v.q * 100; return salida('Tasa por año', t, [['Total que devuelves', v.c * k], ['Pagas de más', v.c * k - v.m], ['Promedio de los bancos', D.tasa.activa, 'pct'], ['Por cada Q100 devuelves', v.c * k / v.m * 100]], t > 60 ? `Es una tasa de <strong>${n(t, 0)}%</strong> por año: mucho más cara que un banco, una cooperativa o una tarjeta.` : `Es una tasa de <strong>${n(t, 1)}%</strong> por año.`, { f: 'pct' }); },
    claves: [/financiera|prestamista|tasa.*(real|escond)|usura|gota a gota|pago diario/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1] })
  });

  T({
    id: 'tarjeta-de-credito', prioridad: 10, titulo: 'Deuda de tarjeta de crédito', corto: 'Cuánto tardas en pagarla.',
    desc: 'Calcula en cuántos meses terminas de pagar la tarjeta con un pago fijo y cuánto se va en intereses.',
    fuentes: [F.tarjeta], ayuda: 'En 2026 las tarjetas en Guatemala cobraban entre 21% y 38% por año según el banco y el tipo; en cooperativas, entre 18% y 25%. La ley no pone un tope. La cuenta supone que no vuelves a usarla. No suma seguros ni recargos por atraso.',
    campos: [din('m', 'Deuda', 12000), din('c', 'Lo que pagas por mes', 600), pct('t', 'Tasa por año', 32)],
    calcular(v) {
      if (!(v.m > 0 && v.c > 0)) return error('Completa la deuda y el pago.'); const i = mensual(v.t), f = c => { let s = v.m, k = 0, t = 0; while (s > .01 && k < 1200) { const q = s * i; if (c <= q) return null; t += q; s = s + q - c; k++; } return { k, t }; }, r = f(v.c), z = f(v.c * 1.5);
      if (!r) return error(`Con ese pago no cubres los intereses del mes (${$f(v.m * i)}). La deuda crece.`);
      return salida('Terminas de pagar en', r.k, [['Intereses', r.t], ['Total que pagas', v.m + r.t], ['Pagando la mitad más por mes', z.k, 'num', 'meses'], ['Ahorrarías', r.t - z.t]], `Tardas <strong>${r.k} meses</strong> y pagas ${$f(r.t)} de intereses.`, { f: 'num', u: 'meses' });
    },
    claves: [/tarjeta/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1] })
  });

  T({
    id: 'retiro-con-tarjeta', prioridad: 18, titulo: 'Sacar efectivo con la tarjeta de crédito', tituloCorto: 'Efectivo con tarjeta', corto: 'Comisión e interés desde el primer día.',
    desc: 'Calcula cuánto te cuesta retirar efectivo con la tarjeta de crédito y devolverlo en unos meses.',
    fuentes: [F.tarjeta], ayuda: 'Se cobra una comisión, de 5% como referencia, y el interés corre desde el mismo día, sin los días de gracia de las compras.',
    campos: [din('m', 'Efectivo', 2000), pct('c', 'Comisión', 5), pct('t', 'Tasa por año', 32), num('k', 'Lo pagas en', 6, 'meses')],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && k)) return error('Completa el monto y los meses.'); const g = v.m * pos(v.c) / 100, q = pago(v.m + g, mensual(v.t), k), x = q * k - v.m; return salida('Te cuesta', x, [['Comisión', g], ['Intereses', x - g], ['Pagas por mes', q], ['Costo real por año', alAnio(tasaDe(v.m, q, k)), 'pct']], `Por sacar ${$f(v.m)} pagas <strong>${$f(x)}</strong> de más.`); },
    claves: [/(efectivo|retiro|avance|adelanto).*tarjeta/], desdeTexto: h => ({ m: primero(h), k: h.meses })
  });

  T({
    id: 'contado-o-cuotas', prioridad: 14, titulo: 'Contado o cuotas: cuánto pagas de más', tituloCorto: 'Contado o cuotas', corto: 'El interés que esconde la tienda.',
    desc: 'Compara el precio al contado con el de las cuotas de una tienda y mira qué interés te cobran de verdad.',
    fuentes: [F.banguat], ayuda: 'Con el precio al contado, el enganche y las cuotas se saca la tasa por año. Revisa si en la cuota hay seguros o garantías que no pediste.',
    campos: [din('p', 'Precio al contado', 3500), din('e', 'Enganche', 0), din('c', 'Cuota por mes', 275), num('k', 'Cuotas', 18, 'cuotas')],
    calcular(v) { const k = entero(v.k), m = v.p - pos(v.e); if (!(v.p > 0 && v.c > 0 && k && m > 0)) return error('Completa los datos.'); const t = v.c * k + pos(v.e), a = v.c * k > m ? tasaDe(m, v.c, k) * 1200 : 0; return salida(t >= v.p ? 'Pagas de más' : 'Pagas de menos', Math.abs(t - v.p), [['Total en cuotas', t], ['Interés por año', a, 'pct'], ['Guardando la cuota lo compras en', Math.ceil(v.p / v.c), 'num', 'meses']], t > v.p + .01 ? `En cuotas pagas <strong>${$f(t - v.p)}</strong> más, un ${n((t / v.p - 1) * 100, 0)}% sobre el contado.` : 'Las cuotas no tienen recargo: si puedes pagarlas, convienen.'); },
    claves: [/contado|a cuotas|visacuotas|electrodomestico.*cuota/], desdeTexto: h => ({ p: h.montos[0], c: h.montos[1], k: h.meses })
  });

  T({
    id: 'consolidar-deudas', prioridad: 15, titulo: 'Juntar tus deudas en un solo préstamo', tituloCorto: 'Consolidar deudas', corto: 'Si conviene unir tarjetas y préstamos.',
    desc: 'Compara seguir pagando tus deudas por separado con juntarlas en un préstamo nuevo.',
    fuentes: [F.banguat], ayuda: 'Una cuota más baja no siempre es ahorro: si el plazo es más largo puedes pagar más en total. Pregunta si tu deuda actual cobra por cancelar antes y cancela las tarjetas que pagues.',
    campos: [din('m', 'Lo que debes en total', 30000), din('c', 'Lo que pagas hoy por mes', 1700), num('k', 'Meses que te faltan, en promedio', 28, 'meses'), pct('t', 'Tasa del préstamo nuevo', 18), pct('g', 'Gastos de apertura', 2), num('q', 'Plazo del préstamo nuevo', 36, 'meses')],
    calcular(v) { const k = entero(v.k), q = entero(v.q); if (!(v.m > 0 && v.c > 0 && k && q)) return error('Completa los datos.'); const c = pago(v.m * (1 + pos(v.g) / 100), mensual(v.t), q), d = v.c * k - c * q; return salida(d >= 0 ? 'Ahorras en total' : 'Pagas de más en total', Math.abs(d), [['Cuota nueva', c], ['Alivio por mes', v.c - c], ['Pagas hoy hasta terminar', v.c * k], ['Pagarías con el nuevo', c * q]], d >= 0 ? `La cuota queda en <strong>${$f(c)}</strong> y ahorras en total.` : `La cuota queda en ${$f(c)}, pero al final pagas <strong>${$f(-d)}</strong> más.`); },
    claves: [/consolid|refinanci|unificar|juntar.*deuda/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1], k: h.meses })
  });

  T({
    id: 'abonar-a-capital', prioridad: 17, titulo: 'Abonar a capital con el Bono 14', tituloCorto: 'Abonar a capital', corto: 'Cuánto interés te ahorras.',
    desc: 'Si te sobró dinero del Bono 14 o del aguinaldo, mira cuánto ahorras si lo pones en tu préstamo o hipoteca.',
    fuentes: [F.banguat], ayuda: 'El pago extra baja la deuda y se mantiene la misma cuota, así que terminas antes. Pide por escrito que vaya a capital y pregunta si cobran por hacerlo.',
    campos: [din('m', 'Saldo que debes', 150000), pct('t', 'Tasa por año', 10), num('k', 'Meses que faltan', 180, 'meses'), din('x', 'Abono extra', 5000)],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && k) || v.x >= v.m) return error('Revisa los datos: el abono tiene que ser menor que la deuda.'); const i = mensual(v.t), c = pago(v.m, i, k), s = v.m - pos(v.x), q = i ? -Math.log(1 - s * i / c) / Math.log(1 + i) : s / c, ah = c * k - (c * q + pos(v.x)), f = Math.ceil(q - 1e-6); return salida('Ahorro en intereses', ah, [['Tu cuota', c], ['Terminas antes', k - f, 'num', 'meses']], `Te ahorras <strong>${$f(ah)}</strong> y terminas ${k - f} meses antes.`); },
    claves: [/abon.*capital|adelantar|pago extra|cancelar antes/], desdeTexto: h => ({ m: h.montos[0], x: h.montos[1] })
  });

  /* ---------- Vivienda ---------- */
  T({
    id: 'mi-primera-casa', prioridad: 10, titulo: 'Crédito Mi Primera Casa: cuota y requisitos', tituloCorto: 'Mi Primera Casa', corto: 'Tasa de 5% o 5.5%, hasta 40 años.',
    desc: 'Calcula la cuota del crédito Mi Primera Casa del CHN con seguro FHA y mira si tu familia y la vivienda entran.',
    fuentes: [F.primeraCasa], ayuda: `La tasa es 5% (3.74% del banco y 1.26% del seguro FHA) para viviendas de hasta 91 salarios mínimos y 5.5% hasta 170. Pide 5% de enganche, un ingreso de hasta seis salarios mínimos y no tener otro inmueble. Calculamos los topes con el mínimo no agrícola de Guatemala de 2027, sin bonificación: ${$f(D.minimo.no[1][1])}. Confirma en el banco qué valor usan.`,
    campos: [din('p', 'Precio de la vivienda', 380000), pct('e', 'Enganche', 5), num('y', 'Plazo', 30, 'años'), din('i', 'Ingreso de la familia por mes', 12000)],
    calcular(v) { const s = D.minimo.no[1][1], N = Math.min(40, entero(v.y)) * 12, w = v.p / s, P = D.primeraCasa; if (!(v.p > 0 && N)) return error('Completa el precio y el plazo.'); if (w > P.alto) return error(`La vivienda pasa el tope del programa, cerca de ${$f(P.alto * s, 'entero')} quetzales.`); const t = P.tasa[w <= P.bajo ? 0 : 1], e = Math.max(5, pos(v.e)), m = v.p * (1 - e / 100), c = pago(m, mensual(t), N), z = pago(m, mensual(D.tasa.vivienda), N), tope = 6 * s + D.bono; return salida('Cuota por mes', c, [['Tasa, con el seguro FHA', t, 'pct'], ['Enganche', v.p - m], ['Con un crédito común', z], ['Te ahorras por mes', z - c], ['Es de tu ingreso', v.i > 0 ? c / v.i * 100 : 0, 'pct'], ['Ingreso máximo para entrar', tope]], [`Pagarías cerca de <strong>${$f(c)}</strong> por mes, sin IUSI ni mantenimiento.`, v.i > tope ? 'Tu ingreso pasa el máximo del programa.' : v.i > 0 && c / v.i > .35 ? 'La cuota se lleva más de un tercio del ingreso: puede que el banco pida un plazo más largo.' : '']); },
    claves: [/primera casa|\bfha\b|\bchn\b/], desdeTexto: h => ({ p: primero(h), y: h.anios })
  });

  T({
    id: 'interes-preferencial', prioridad: 14, titulo: 'Interés preferencial para vivienda (Decreto 27-2022)', tituloCorto: 'Interés preferencial', corto: 'El Estado paga parte del interés por siete años.',
    desc: 'Calcula la cuota de tu primera vivienda con el subsidio del Decreto 27-2022 y cuánto sube cuando baja y termina la ayuda.',
    fuentes: [F.primeraCasa, F.banguat], ayuda: 'La ley ayuda con la primera vivienda de hasta 170 salarios mínimos. El Estado cubre 40% de la tasa los primeros 48 meses y 30% los 36 siguientes. Después pagas la tasa completa. Depende de que haya fondos: pregunta en tu banco si lo está dando.',
    campos: [din('p', 'Precio de la vivienda', 550000), pct('e', 'Enganche', 5), pct('t', 'Tasa del banco', D.tasa.vivienda), num('y', 'Plazo', 25, 'años')],
    calcular(v) { const N = entero(v.y) * 12, m = v.p * (1 - pos(v.e) / 100); if (!(v.p > 0 && N > 84 && m > 0)) return error('Completa el precio y un plazo de más de 7 años.'); if (v.p > 170 * D.minimo.no[1][1]) return error('La vivienda pasa el tope de 170 salarios mínimos.'); const i = mensual(v.t), c = pago(m, i, N); let s = m, a = 0, a2 = 0; for (let k = 1; k <= 84; k++) { const q = s * i, r = q * (k <= 48 ? .4 : .3); if (k === 49) a2 = c - r; a += r; s = s + q - c; } const a1 = c - m * i * .4; return salida('Cuota al empezar', a1, [['Cuota desde el quinto año', a2], ['Cuota después del séptimo año', c], ['Ayuda total aproximada', a], ['Enganche', v.p - m], ['Ingreso recomendado', c / .35]], [`Empiezas con cerca de <strong>${$f(a1)}</strong> por mes.`, `Cuando termina la ayuda pasa a ${$f(c)}: pide un préstamo que puedas pagar también entonces.`]); },
    claves: [/preferencial|27-2022/], desdeTexto: h => ({ p: primero(h), y: h.anios })
  });

  T({
    id: 'hipoteca', prioridad: 12, titulo: 'Calculadora de crédito hipotecario', tituloCorto: 'Hipoteca', corto: 'Cuota, intereses y seguros.',
    desc: 'Calcula la cuota de un crédito para casa en Guatemala con el enganche y los seguros.',
    fuentes: [F.banguat], ayuda: `Usamos ${n(D.tasa.vivienda)}% por año, que era el promedio para vivienda en febrero de 2026. Con seguro FHA suele pedirse menos enganche. Suma los seguros de vida y de daños.`,
    campos: [din('p', 'Precio', 800000), pct('e', 'Enganche', 10), pct('t', 'Tasa por año', D.tasa.vivienda), num('y', 'Plazo', 25, 'años'), din('s', 'Seguros por mes', 300)],
    calcular(v) { const N = entero(v.y) * 12, m = v.p * (1 - pos(v.e) / 100); if (!(v.p > 0 && N && m > 0)) return error('Completa el precio y el plazo.'); const c = pago(m, mensual(v.t), N), s = pos(v.s); return salida('Cuota por mes', c + s, [['Préstamo', m], ['Enganche', v.p - m], ['Intereses en todo el plazo', c * N - m], ['Seguros en todo el plazo', s * N], ['Ingreso familiar recomendado', (c + s) / .35]], `Pagarías <strong>${$f(c + s)}</strong> por mes.`, { barra: [['Préstamo', m, COR.a], ['Intereses', c * N - m, COR.b], ['Seguros', s * N, COR.c]] }); },
    claves: [/hipotec|(casa|vivienda|apartamento).*(cuota|prestamo|credito)/], desdeTexto: h => ({ p: primero(h), y: h.anios })
  });

  T({
    id: 'cuanto-me-prestan', prioridad: 13, titulo: 'Cuánto te prestan para tu casa', corto: 'Según lo que gana tu familia.',
    desc: 'Con el ingreso de tu familia, mira qué cuota puedes pagar y hasta qué precio de vivienda llegas.',
    fuentes: [F.banguat, F.primeraCasa], ayuda: 'Calcula una cuota de hasta 35% del ingreso de la familia, menos lo que ya pagas de otras deudas. Cada banco usa su propia regla. Las remesas también pueden contar si las recibes por el banco.',
    campos: [din('m', 'Ingreso familiar por mes', 12000), din('o', 'Otras cuotas que pagas', 800), pct('t', 'Tasa por año', D.tasa.vivienda), num('y', 'Plazo', 25, 'años'), pct('e', 'Enganche que puedes dar', 10)],
    calcular(v) { const N = entero(v.y) * 12; if (!(v.m > 0 && N)) return error('Completa el ingreso y el plazo.'); const c = pos(v.m * .35 - pos(v.o)), x = c / pago(1, mensual(v.t), N), p = x / (1 - Math.min(90, pos(v.e)) / 100), q = c / pago(1, mensual(5), 480); return salida('Préstamo máximo', x, [['Cuota que puedes pagar', c], ['Precio de la vivienda', p], ['Enganche', p - x], ['Préstamo con Mi Primera Casa, a 40 años y 5%', q]], `Puedes mirar viviendas de hasta <strong>${$f(p)}</strong>.`); },
    claves: [/cuanto me prestan|capacidad de pago/], desdeTexto: h => ({ m: primero(h), y: h.anios })
  });

  T({
    id: 'gastos-de-compra', prioridad: 11, titulo: 'Gastos de comprar una casa', tituloCorto: 'Gastos de compra', corto: 'IVA o timbres, registro y notario.',
    desc: 'Calcula cuánto pagas de IVA o timbres, Registro de la Propiedad y notario al comprar una casa o un terreno en Guatemala.',
    fuentes: [F.iusi, F.alquiler], ayuda: 'La primera venta de un inmueble paga IVA de 12%, que suele venir dentro del precio de los proyectos nuevos. Desde la segunda venta se pagan timbres de 3%. El Registro cobra Q160 más Q1.50 por cada Q1,000 después de los primeros Q10,000, y Q50 por la certificación. El notario cobra según el valor y lo que acuerden: 2% es una referencia. Si hay crédito, la hipoteca suma gastos parecidos.',
    campos: [din('p', 'Precio', 600000), op('q', 'La vivienda es', 'u', [['u', 'Usada (segunda venta o más)'], ['n', 'Nueva (primera venta)'], ['i', 'Nueva, con el IVA dentro del precio']]), pct('a', 'Notario', 2), pct('e', 'Enganche', 10)],
    calcular(v) { if (!(v.p > 0)) return error('Escribe el precio.'); const b = v.q === 'i' ? v.p / 1.12 : v.p, i = v.q === 'u' ? v.p * .03 : v.q === 'n' ? v.p * .12 : 0, r = 160 + Math.ceil(pos(b - 10000) / 1000) * 1.5 + 50, h = b * pos(v.a) / 100, g = i + r + h, e = v.p * pos(v.e) / 100; return salida('Gastos', g, [[v.q === 'u' ? 'Timbres (3%)' : 'IVA', v.q === 'i' ? 'Ya está en el precio' : i, v.q === 'i' ? 'texto' : undefined], ['Registro de la Propiedad', r], ['Notario', h], ['Enganche', e], ['Efectivo que necesitas', g + e]], `Ten listos <strong>${$f(g + e)}</strong> entre enganche y gastos.`, { barra: [['Enganche', e, COR.a], ['IVA o timbres', i, COR.b], ['Notario', h, COR.c], ['Registro', r, COR.d]] }); },
    claves: [/escritura|registro de la propiedad|timbres|comprar.*(casa|terreno|apartamento|vivienda)|gastos de compra/], desdeTexto: h => ({ p: primero(h) })
  });

  /* ---------- Ahorro ---------- */
  T({
    id: 'plazo-fijo', prioridad: 12, titulo: 'Plazo fijo en Guatemala: cuánto ganas', tituloCorto: 'Plazo fijo', corto: 'Interés menos ISR e inflación.',
    desc: 'Calcula cuánto te rinde un depósito a plazo en quetzales después del ISR y si le ganas a la inflación.',
    fuentes: [F.banguat, F.leyIsr], ayuda: `Los bancos pagaban en promedio ${n(D.tasa.pasiva)}% por año en todos sus depósitos en quetzales en diciembre de 2026; un plazo fijo suele pagar más. Al interés le retienen 10% de ISR. El FOPA cubre hasta Q20,000 por persona y por banco.`,
    campos: [din('m', 'Monto', 20000), num('k', 'Plazo', 12, 'meses'), pct('t', 'Tasa por año', 6)],
    calcular(v) { if (!(v.m > 0 && v.k > 0)) return error('Completa el monto y el plazo.'); const g = v.m * pos(v.t) / 100 * v.k / 12, i = g * .1, f = v.m * D.inflacion / 100 * v.k / 12; return salida('Ganas, después del ISR', g - i, [['Interés', g], ['ISR (10%)', i], ['Recibes al final', v.m + g - i], ['Lo que se come la inflación', f], ['Ganancia real', g - i - f]], [`Ganas <strong>${$f(g - i)}</strong> en ${n(v.k)} meses.`, v.m > 20000 ? 'El FOPA cubre Q20,000 por persona en cada banco: puedes repartir.' : '']); },
    claves: [/plazo fijo|deposito|invertir|cuanto rinde/], desdeTexto: h => ({ m: primero(h), k: h.meses || (h.anios ? h.anios * 12 : undefined), t: h.pct })
  });

  T({
    id: 'fopa', prioridad: 19, titulo: 'Cuánto de tu ahorro está protegido por el FOPA', tituloCorto: 'Ahorro protegido', corto: 'Hasta Q20,000 por banco.',
    desc: 'Calcula qué parte de tus ahorros cubre el Fondo para la Protección del Ahorro y en cuántos bancos te conviene repartir.',
    fuentes: [F.banguat], ayuda: 'El Fondo para la Protección del Ahorro cubre hasta Q20,000, o su equivalente en dólares, por persona y por banco, sumando todas sus cuentas. No cubre cooperativas, que tienen su propio fondo, ni inversiones.',
    campos: [din('m', 'Ahorro total', 75000), num('k', 'Bancos donde lo tienes', 2, 'bancos')],
    calcular(v) { const k = Math.max(1, entero(v.k)); if (!(v.m > 0)) return error('Escribe tu ahorro.'); const c = Math.min(v.m, 20000 * k); return salida('Protegido', c, [['Sin cobertura', v.m - c], ['Bancos para cubrir todo', Math.ceil(v.m / 20000), 'num']], v.m > c ? `Quedan <strong>${$f(v.m - c)}</strong> sin cobertura si lo tienes repartido en partes iguales.` : 'Está todo cubierto, si lo tienes en partes iguales.', { barra: [['Protegido', c, COR.a], ['Sin cobertura', v.m - c, COR.b]] }); },
    claves: [/fopa|ahorro.*(protegid|segur)/], desdeTexto: conM
  });

  T({
    id: 'cuchubal', prioridad: 13, titulo: 'Calculadora de cuchubal', tituloCorto: 'Cuchubal', corto: 'Cuánto pones, cuánto recibes y qué turno conviene.',
    desc: 'Calcula cuánto pones y cuánto recibes en un cuchubal, cuándo te toca y qué turno conviene.',
    fuentes: [F.banguat], ayuda: 'Todos ponen lo mismo cada vez y una persona se lleva el total. Los primeros turnos funcionan como un préstamo sin interés; los últimos, como un ahorro que no gana nada. El riesgo es que alguien deje de pagar: arma el grupo con gente de confianza y anota los turnos.',
    campos: [din('m', 'Lo que pone cada persona', 500), num('k', 'Personas', 10, 'personas'), num('t', 'Tu turno', 3), op('q', 'Se paga cada', '12', [['12', 'Mes'], ['24', 'Quincena'], ['52', 'Semana']]), din('c', 'Lo que cobra quien organiza', 0)],
    calcular(v) { const k = entero(v.k), t = entero(v.t); if (!(v.m > 0 && k > 1)) return error('Completa el aporte y las personas.'); if (t < 1 || t > k) return error(`Tu turno tiene que estar entre 1 y ${k}.`); const x = v.m * k - pos(v.c); return salida('Recibes en tu turno', x, [['Habrás puesto hasta ese día', v.m * t], t < k && ['Todavía te falta poner', v.m * (k - t)], ['Dura en total', k / v.q * 12, 'num', 'meses'], ['Pones en todo el cuchubal', v.m * k]], t <= k / 2 ? `Con el turno ${t} recibes <strong>${$f(x)}</strong> habiendo puesto ${$f(v.m * t)}. Es de los turnos que más convienen.` : `Con el turno ${t} recibes <strong>${$f(x)}</strong>. Es más un ahorro que un préstamo.`); },
    claves: [/cuchubal/], desdeTexto: h => ({ m: h.montos[0], k: h.montos[1] })
  });

  T({
    id: 'inflacion', prioridad: 17, titulo: 'Cuánto pierde tu dinero con la inflación', tituloCorto: 'Inflación', corto: 'Lo que costará lo mismo en unos años.',
    desc: 'Mira cuánto costará dentro de unos años lo que hoy pagas y cuánto pierde el dinero guardado en casa.',
    fuentes: [F.ine, F.banguat], ayuda: `En noviembre de 2026 los precios estaban ${n(D.inflacion)}% más altos que un año antes, según el INE.`,
    campos: [din('m', 'Monto de hoy', 5000), pct('i', 'Inflación por año', D.inflacion), num('y', 'Años', 5, 'años')],
    calcular(v) { if (!(v.m > 0 && v.y > 0)) return error('Completa el monto y los años.'); const k = Math.pow(1 + (v.i || 0) / 100, v.y); return salida('Lo mismo costará', v.m * k, [['Subida total', (k - 1) * 100, 'pct'], ['Guardado sin rendir, alcanzará para', v.m / k], ['Poder de compra que pierdes', v.m - v.m / k]], `En ${n(v.y)} años tus ${$f(v.m)} comprarán lo que hoy compras con <strong>${$f(v.m / k)}</strong>.`); },
    claves: [/inflacion|poder (de compra|adquisitivo)/], desdeTexto: h => ({ m: primero(h), y: h.anios, i: h.pct })
  });

  T({
    id: 'presupuesto-del-mes', prioridad: 16, titulo: 'Cómo repartir tu salario', tituloCorto: 'Presupuesto del mes', corto: 'Gastos, gustos y ahorro por quincena.',
    desc: 'Reparte tu salario entre lo necesario, los gustos y el ahorro, y mira cuánto tardas en juntar un fondo de emergencia.',
    fuentes: [F.igss, F.ine], ayuda: `Una guía conocida es 50% para lo necesario, 30% para gustos y 20% para ahorrar o pagar deudas. Para comparar: solo la comida de una persona costaba ${$f(D.canasta.u[1])} por mes en la ciudad en noviembre de 2026, según el INE. El fondo de referencia cubre tres meses de gastos.`,
    campos: [din('m', 'Salario por mes, sin bonificación', 6000), pct('a', 'Para lo necesario', 65), pct('b', 'Para gustos', 20)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe tu salario.'); const l = neto(v.m).x, a = l * pos(v.a) / 100, b = l * pos(v.b) / 100, c = l - a - b; if (c < -.001) return error('Los porcentajes suman más de 100.'); return salida('Para ahorrar por mes', pos(c), [['Recibes', l], ['Lo necesario', a], ['Gustos', b], ['Ahorro por quincena', pos(c) / 2], ['Fondo de emergencia', a * 3], c > .01 && ['Lo juntas en', Math.ceil(a * 3 / c), 'num', 'meses']], `De ${$f(l)} que recibes, separa <strong>${$f(pos(c) / 2)}</strong> apenas cobras cada quincena.`, { barra: [['Necesario', a, COR.a], ['Gustos', b, COR.c], ['Ahorro', pos(c), COR.d]] }); },
    claves: [/presupuesto|repartir.*(sueldo|salario)|50.*30.*20/], desdeTexto: conM
  });

  /* ---------- Dólar y remesas ---------- */
  const TC = () => num('t', 'Tipo de cambio', D.dolar, 'quetzales por dólar');
  X({
    id: 'dolares-a-quetzales', prioridad: 8, titulo: 'Dólares a quetzales', corto: 'Y al revés, con el precio de tu banco.',
    desc: 'Convierte dólares a quetzales o quetzales a dólares y mira cuánto se queda el banco en la diferencia.',
    fuentes: [F.dolar, F.banguat], ayuda: 'El tipo de cambio de referencia del Banco de Guatemala era de Q7.65 a fines de diciembre de 2026. Los bancos te compran a menos, entre Q7.42 y Q7.55, y te venden a más, entre Q7.75 y Q7.85. Escribe el de tu banco.',
    campos: [num('m', 'Monto', 100), op('q', 'Tienes', 'u', [['u', 'Dólares'], ['q', 'Quetzales']]), TC()],
    calcular(v) { if (!(v.m > 0 && v.t > 0)) return error('Completa el monto y el tipo de cambio.'); const u = v.q === 'u', x = u ? v.m * v.t : v.m / v.t, r = u ? v.m * D.dolar : v.m / D.dolar, f = u ? undefined : 'usd'; return salida(u ? 'Son en quetzales' : 'Son en dólares', x, [['Con el cambio de referencia', r, f], ['Diferencia', x - r, f]], u ? `${usd(v.m)} son <strong>${$f(x)}</strong>.` : `${$f(v.m)} son <strong>${usd(x)}</strong>.`, { f }); },
    claves: [/dolar|quetzales|tipo de cambio/], desdeTexto: h => ({ m: primero(h), q: /quetzales a dolar/.test(h.texto) ? 'q' : undefined })
  });

  X({
    id: 'remesa', prioridad: 9, titulo: 'Cuánto llega de una remesa a Guatemala', tituloCorto: 'Cuánto llega de una remesa', corto: 'Comisión, impuesto y tipo de cambio.',
    desc: 'Calcula cuántos quetzales recibe tu familia y cuánto se pierde en la comisión, el impuesto de Estados Unidos y el cambio.',
    fuentes: [F.remesa, F.dolar], ayuda: 'Una remesadora puede cobrar poca comisión y ganar con un tipo de cambio más bajo: compara cuánto llega, no la comisión. Desde el 1 de enero de 2026 Estados Unidos cobra 1% a los envíos que se pagan en efectivo, giro postal o cheque de caja. Si pagas con una cuenta o tarjeta de un banco de ese país, no se cobra.',
    campos: [num('m', 'Dólares que envías', 300, 'US$'), num('c', 'Comisión', 5, 'US$'), num('t', 'Tipo de cambio que te dan', 7.5, 'quetzales por dólar'), siNo('e', '¿Se paga en efectivo en Estados Unidos?', 'si')],
    calcular(v) { if (!(v.m > 0 && v.t > 0)) return error('Completa el envío y el tipo de cambio.'); const x = v.m * v.t, i = v.e === 'si' ? v.m * .01 : 0, d = pos(v.m * (D.dolar - v.t)) / D.dolar, k = pos(v.c) + i + d; return salida('Tu familia recibe', x, [['Quien envía paga', v.m + pos(v.c) + i, 'usd'], ['Impuesto de 1%', i, 'usd'], ['Se pierde en el cambio', d, 'usd'], ['Costo total', k, 'usd'], ['Costo sobre el envío', k / v.m * 100, 'pct']], `Llegan <strong>${$f(x)}</strong>. Enviar costó ${usd(k)}, contando el cambio.`); },
    claves: [/remesa|enviar dinero|mandar dinero/], desdeTexto: h => ({ m: primero(h) })
  });

  X({
    id: 'comparar-remesadoras', prioridad: 12, titulo: 'Comparar dos formas de enviar remesas', tituloCorto: 'Comparar remesadoras', corto: 'Cuál deja más quetzales.',
    desc: 'Compara dos remesadoras o bancos por lo que recibe tu familia con el mismo dinero en la mano.',
    fuentes: [F.dolar, F.remesa], ayuda: 'Pones el total que sale de tu bolsillo y la cuenta resta la comisión antes de convertir. Así se comparan parejas, aunque una cobre comisión y la otra un cambio peor.',
    campos: [num('m', 'Dinero total en la mano', 305, 'US$'), num('a', 'Opción 1: comisión', 5, 'US$'), num('b', 'Opción 1: tipo de cambio', 7.55, 'quetzales'), num('c', 'Opción 2: comisión', 0, 'US$'), num('d', 'Opción 2: tipo de cambio', 7.4, 'quetzales'), num('k', 'Envíos por año', 12)],
    calcular(v) { const x = (v.m - pos(v.a)) * v.b, y = (v.m - pos(v.c)) * v.d; if (!(v.m > 0 && x > 0 && y > 0)) return error('Completa los datos de las dos opciones.'); const d = x - y; return salida(`Conviene la opción ${d >= 0 ? 1 : 2} por`, Math.abs(d), [['Con la opción 1 llegan', x], ['Con la opción 2 llegan', y], ['Diferencia por año', Math.abs(d) * pos(v.k)]], `En un año son <strong>${$f(Math.abs(d) * pos(v.k))}</strong> más para tu familia.`); },
    claves: [/comparar.*(remesa|remesador)|(western|ria|remitly|moneygram)/]
  });

  X({
    id: 'impuesto-remesas', prioridad: 13, titulo: 'Impuesto de 1% a las remesas: cuánto es', tituloCorto: 'Impuesto a las remesas', corto: 'Solo si se paga en efectivo.',
    desc: 'Calcula cuánto suma en el año el impuesto de Estados Unidos a las remesas y cómo no pagarlo.',
    fuentes: [F.remesa], ayuda: 'Rige desde el 1 de enero de 2026 y lo paga quien envía, sea ciudadano o no. Se cobra en envíos con efectivo, giro postal o cheque de caja. No se cobra si se paga desde una cuenta bancaria o con una tarjeta de débito o crédito emitida en Estados Unidos.',
    campos: [num('m', 'Dólares por envío', 300, 'US$'), num('k', 'Envíos por año', 12), siNo('e', '¿Se paga en efectivo?', 'si')],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el envío.'); const x = v.e === 'si' ? v.m * .01 : 0, t = x * pos(v.k); return salida('Impuesto en el año', t, [['Por envío', x, 'usd'], ['En quetzales, por año', t * D.dolar], ['Enviado en el año', v.m * pos(v.k), 'usd']], t ? `Son <strong>${usd(t)}</strong> por año. Pagando con tarjeta de débito o cuenta de banco de Estados Unidos, no se cobra.` : 'Así <strong>no se paga</strong> el impuesto.', { f: 'usd' }); },
    claves: [/impuesto.*remesa|remesa.*impuesto/], desdeTexto: h => ({ m: primero(h) })
  });

  X({
    id: 'ahorrar-remesa', prioridad: 14, titulo: 'Ahorrar una parte de la remesa', tituloCorto: 'Ahorrar la remesa', corto: 'Cuánto juntas para un terreno o una casa.',
    desc: 'Calcula cuánto juntas si guardas una parte de cada remesa y en cuánto tiempo llegas a tu meta.',
    fuentes: [F.banguat, F.dolar], ayuda: 'El interés es un ejemplo, ya con el ISR descontado. Recibir las remesas en una cuenta ayuda a ahorrar y a que un banco las cuente como ingreso para un crédito.',
    campos: [num('m', 'Dólares que recibes por mes', 400, 'US$'), pct('p', 'Parte que guardas', 25), num('t', 'Tipo de cambio', 7.5, 'quetzales por dólar'), pct('i', 'Interés por año', 4), din('g', 'Tu meta', 60000)],
    calcular(v) { const a = pos(v.m) * pos(v.t) * pos(v.p) / 100, i = mensual(v.i); if (!(a && v.g > 0)) return error('Completa los datos.'); const k = i ? Math.log(1 + v.g * i / a) / Math.log(1 + i) : v.g / a, y = i ? a * (Math.pow(1 + i, 12) - 1) / i : a * 12; return salida('Llegas a tu meta en', Math.ceil(k), [['Guardas por mes', a], ['Juntas en un año', y], ['Te queda para gastos', pos(v.m) * v.t - a], ['En años', k / 12, 'num']], `Guardando <strong>${$f(a)}</strong> por mes llegas en ${Math.ceil(k)} meses.`, { f: 'num', u: 'meses' }); },
    claves: [/ahorr.*remesa|remesa.*ahorr/], desdeTexto: h => ({ m: primero(h) })
  });

  X({
    id: 'salario-en-dolares', prioridad: 15, titulo: 'Tu salario en dólares', corto: 'Por mes, por hora y contra el mínimo.',
    desc: 'Pasa tu salario en quetzales a dólares por mes, por año y por hora, y compáralo con el salario mínimo.',
    fuentes: [F.dolar, F.minimo], ayuda: 'Sirve para comparar una oferta del exterior o un trabajo remoto. Cuenta también las prestaciones: en Guatemala son catorce salarios por año.',
    campos: [din('m', 'Salario por mes', 6000), TC()],
    calcular(v) { if (!(v.m > 0 && v.t > 0)) return error('Completa el salario y el tipo de cambio.'); const x = v.m / v.t; return salida('Ganas por mes', x, [['Por año, con aguinaldo y Bono 14', x * 14, 'usd'], ['Por hora', x / 240, 'usd'], ['Salario mínimo en dólares', D.minimo.no[1][1] / v.t, 'usd'], ['Tu salario, en mínimos', v.m / D.minimo.no[1][1], 'num']], `Son <strong>${usd(x)}</strong> por mes.`, { f: 'usd' }); },
    claves: [/salario.*dolares|sueldo.*dolares/], desdeTexto: conM
  });
})();
