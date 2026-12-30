/* Venezuela: dólar y bolívares, préstamos, tarjetas, ahorro e inflación */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.ve.util;
  const { $f, us, n, D, F, entero, pos, pago, saldar, tasaDe, tiempo, mesN, error, salida, R, din, pct, num, op, siNo, dol, sal, tasa, para, COR, primero } = U;
  const Z = d => R(Object.assign({ cat: 'dolar' }, d)), T = d => R(Object.assign({ cat: 'finanzas' }, d));
  const DOS = 'La tasa del BCV es la oficial y la que deben usar los comercios para cobrar en bolívares. El paralelo es el precio en la calle y en Binance. Los dos cambian casi todos los días.';
  const PM = m => Math.max(14, m * 0.003);

  Z({
    id: 'conversor-dolar', prioridad: 1, titulo: 'Dólares a bolívares', corto: 'Al BCV y al paralelo.',
    desc: 'Convierte dólares a bolívares o bolívares a dólares con la tasa del BCV y con el paralelo de hoy.',
    fuentes: [F.dolar, F.bcv], ayuda: `${DOS} Las tasas se actualizan solas cuando abres la página.`,
    campos: [num('m', 'Monto', 100), op('q', 'Qué quieres hacer', 'd', [['d', 'Dólares a bolívares'], ['b', 'Bolívares a dólares']]), tasa(), para()],
    calcular(v) { if (!(v.m > 0 && v.b > 0 && v.p > 0)) return error('Completa el monto y las tasas.'); const a = v.q === 'd', f = a ? $f : us, x = a ? v.m * v.b : v.m / v.b, y = a ? v.m * v.p : v.m / v.p; return salida('A la tasa del BCV', f(x), [['Al paralelo', f(y), 'texto'], ['Diferencia', f(Math.abs(x - y)), 'texto'], ['Brecha', (v.p / v.b - 1) * 100, 'pct']], `${a ? us(v.m) : $f(v.m)} son <strong>${f(x)}</strong> al BCV y ${f(y)} al paralelo.`, { f: 'texto' }); },
    claves: [/dolar|bolivares|divisas/], desdeTexto: h => ({ m: primero(h), q: /bolivares a dolar/.test(h.texto) ? 'b' : 'd' })
  });

  Z({
    id: 'euro-a-bolivares', prioridad: 7, titulo: 'Euros a bolívares', corto: 'Con la tasa del BCV.',
    desc: 'Convierte euros a bolívares y a dólares con la tasa oficial.',
    fuentes: [F.bcv, F.dolar], ayuda: `El 30 de diciembre de 2026 el euro del BCV estaba en ${$f(D.euro)}. Esta tasa no se actualiza sola: mírala en la página del BCV y escríbela. Algunos comercios cobran a la tasa del euro, que es más alta: revisa cuál te están aplicando.`,
    campos: [num('m', 'Monto', 100, 'euros'), num('e', 'Euro BCV', D.euro, 'Bs por euro'), tasa()],
    calcular(v) { if (!(v.m > 0 && v.e > 0 && v.b > 0)) return error('Completa el monto y las tasas.'); const x = v.m * v.e; return salida('En bolívares', x, [['En dólares', us(x / v.b), 'texto'], ['El euro contra el dólar', (v.e / v.b - 1) * 100, 'pct']], `${n(v.m)} euros son <strong>${$f(x)}</strong>.`); },
    claves: [/euro/], desdeTexto: h => ({ m: primero(h) })
  });

  Z({
    id: 'bcv-o-paralelo', prioridad: 2, titulo: '¿A qué tasa me están cobrando?', tituloCorto: 'Qué tasa te cobran', corto: 'Descubre si es BCV, euro o paralelo.',
    desc: 'Con el precio en dólares y lo que te piden en bolívares, descubre qué tasa están usando y cuánto te cobran de más.',
    fuentes: [F.dolar, F.bcv], ayuda: `Se divide lo que te piden en bolívares entre el precio en dólares. ${DOS} Cobrar por encima de la tasa del BCV se puede denunciar en la Sundde.`,
    campos: [dol('d', 'Precio en dólares', 10), din('m', 'Lo que te piden en bolívares', 10500), tasa(), para()],
    calcular(v) { if (!(v.d > 0 && v.m > 0 && v.b > 0)) return error('Completa los dos precios.'); const t = v.m / v.d, x = v.m - v.d * v.b, p = (t / v.b - 1) * 100; return salida('Te cobran el dólar a', t, [['Tasa BCV', v.b], [x >= 0 ? 'Pagas de más' : 'Pagas de menos', Math.abs(x)], ['Diferencia contra el BCV', p, 'pct'], v.p > 0 && ['Diferencia contra el paralelo', (t / v.p - 1) * 100, 'pct']], Math.abs(p) < 0.7 ? 'Es la tasa del BCV.' : p > 0 ? `Está <strong>${n(p, 1)}%</strong> por encima del BCV: te cobran ${$f(x)} de más.` : 'Está por debajo del BCV: revisa si es la tasa de otro día.'); },
    claves: [/que tasa|a que tasa|me (estan )?cobra/], desdeTexto: h => ({ d: h.montos[0], m: h.montos[1] })
  });

  Z({
    id: 'pagar-en-dolares-o-bolivares', prioridad: 3, titulo: 'Pagar en dólares o en bolívares: qué conviene', tituloCorto: '¿Dólares o bolívares?', corto: 'Con IGTF, descuento y brecha.',
    desc: 'Compara pagar una compra con tus dólares o cambiarlos primero y pagar en bolívares a la tasa del BCV.',
    fuentes: [F.dolar, F.deloitte], ayuda: 'Si vendes tus dólares al paralelo y pagas en bolívares al BCV, la brecha juega a tu favor. Si pagas en dólares puedes tener un descuento, pero en contribuyentes especiales te suman 3% de IGTF. Cuenta también la comisión de quien te cambia y el riesgo de cambiar en la calle.',
    campos: [dol('m', 'Precio de la compra', 40), siNo('i', '¿Te cobran IGTF de 3%?', 'si'), pct('o', 'Descuento por pagar en dólares', 0), tasa(), para('Al que te compran los dólares.'), pct('c', 'Comisión por cambiar', 1)],
    calcular(v) { if (!(v.m > 0 && v.b > 0 && v.p > 0)) return error('Completa el precio y las tasas.'); const a = v.m * (1 - pos(v.o) / 100) * (v.i === 'si' ? 1.03 : 1), b = v.m * v.b / v.p / (1 - Math.min(90, pos(v.c)) / 100), d = Math.abs(a - b); return salida('Conviene pagar en', a <= b ? 'Dólares' : 'Bolívares', [['Pagando en dólares gastas', us(a), 'texto'], ['Cambiando y pagando en bolívares', us(b), 'texto'], ['En bolívares son', $f(v.m * v.b), 'texto'], ['Ahorras', us(d), 'texto']], `Te ahorras <strong>${us(d)}</strong>, el ${n(d / Math.max(a, b) * 100, 1)}% de la compra.`, { f: 'texto' }); },
    claves: [/pagar en (dolares|bolivares|divisas)/], desdeTexto: h => ({ m: primero(h) })
  });

  Z({
    id: 'vuelto', prioridad: 4, titulo: 'Calculadora de vuelto en dólares y bolívares', tituloCorto: 'Calcular el vuelto', corto: 'Pagas en una moneda y te dan en otra.',
    desc: 'Calcula el vuelto cuando pagas parte en dólares y parte en bolívares, y en qué moneda te lo tienen que dar.',
    fuentes: [F.bcv], ayuda: 'El vuelto se calcula a la misma tasa con la que te cobraron. Si el comercio cobra a la tasa del BCV, también tiene que darte el vuelto a esa tasa.',
    campos: [dol('m', 'Total de la compra', 13.4), dol('d', 'Pagas en dólares', 20), din('p', 'Pagas en bolívares', 0), dol('k', 'Billetes que te devuelven', 5), tasa('La que usa el comercio.')],
    calcular(v) { if (!(v.m > 0 && v.b > 0)) return error('Completa el total y la tasa.'); const x = pos(v.d) + pos(v.p) / v.b - v.m, r = x - pos(v.k); if (x < -0.005) return salida('Te falta pagar', us(-x), [['En bolívares', $f(-x * v.b), 'texto']], `Faltan <strong>${$f(-x * v.b)}</strong>.`, { f: 'texto' }); return salida(r >= 0 ? 'Te deben en bolívares' : 'Tú debes en bolívares', $f(Math.abs(r) * v.b), [['Vuelto total', us(x), 'texto'], ['Ya te dieron en dólares', us(pos(v.k)), 'texto'], ['Falta, en dólares', us(Math.abs(r)), 'texto']], r >= 0 ? `Además de los ${us(pos(v.k))} te tienen que dar <strong>${$f(r * v.b)}</strong>.` : `Te dieron de más: devuelve ${$f(-r * v.b)}.`, { f: 'texto' }); },
    claves: [/vuelto|cambio de un billete/], desdeTexto: h => ({ m: h.montos[0], d: h.montos[1] })
  });

  Z({
    id: 'vender-dolares', prioridad: 6, titulo: 'Vender dólares: efectivo, Zelle o USDT', tituloCorto: 'Vender dólares', corto: 'Cuántos bolívares recibes en cada caso.',
    desc: 'Compara cuántos bolívares recibes según el precio y la comisión que te ofrecen en dos lugares.',
    fuentes: [F.dolar], ayuda: 'El efectivo, Zelle y los dólares digitales (USDT) no valen lo mismo: los billetes chicos o maltratados se pagan menos. Copia los precios que te ofrecen. Desconfía de quien paga mucho más que los demás y nunca sueltes el dinero antes de ver el pago en tu banco.',
    campos: [dol('m', 'Dólares que vendes', 100), Object.assign(para('Precio del primer lugar.'), { id: 'a', label: 'Precio A' }), pct('c', 'Comisión A', 0), Object.assign(num('p', 'Precio B', D.bcv, 'Bs por dólar', 'Por ejemplo, el de tu banco.'), { vivo: 'oficial' }), pct('d', 'Comisión B', 0)],
    calcular(v) { if (!(v.m > 0 && v.a > 0 && v.p > 0)) return error('Completa el monto y los precios.'); const a = v.m * v.a * (1 - pos(v.c) / 100), b = v.m * v.p * (1 - pos(v.d) / 100); return salida(`Recibes más en ${a >= b ? 'A' : 'B'}`, Math.max(a, b), [['En A', a], ['En B', b], ['Diferencia', Math.abs(a - b)]], `Elegir bien te deja <strong>${$f(Math.abs(a - b))}</strong> más.`); },
    claves: [/(vender|cambiar) (los |mis )?dolares|zelle|usdt|binance/], desdeTexto: h => ({ m: primero(h) })
  });

  Z({
    id: 'comprar-dolares-banco', prioridad: 8, titulo: 'Comprar dólares en el banco', corto: 'Con la comisión incluida.',
    desc: 'Calcula cuántos dólares recibes si compras en tu banco y si conviene más que el paralelo.',
    fuentes: [F.comisiones, F.dolar], ayuda: 'Los bancos venden a su propia tasa, cercana a la del BCV, cuando tienen disponibles. Pueden cobrar hasta 5% de comisión si te dan efectivo y cerca de 1% si queda en tu cuenta en divisas. Escribe la tasa que te muestra tu banco.',
    campos: [din('m', 'Bolívares que vas a usar', 100000), tasa('Escribe la de tu banco.'), pct('c', 'Comisión del banco', 5), para()],
    calcular(v) { if (!(v.m > 0 && v.b > 0 && v.p > 0)) return error('Completa el monto y las tasas.'); const a = v.m / (1 + pos(v.c) / 100) / v.b, b = v.m / v.p; return salida('En el banco recibes', us(a), [['Al paralelo', us(b), 'texto'], ['Diferencia', us(Math.abs(a - b)), 'texto'], ['Tasa real, con comisión', $f(v.m / a), 'texto']], a >= b ? `El banco te da <strong>${us(a - b)}</strong> más, si logras comprar.` : 'Con esa comisión no conviene el banco.', { f: 'texto' }); },
    claves: [/comprar dolares/], desdeTexto: h => ({ m: primero(h) })
  });

  Z({
    id: 'remesas', prioridad: 5, titulo: 'Remesas a Venezuela: cuánto llega de verdad', tituloCorto: 'Remesas', corto: 'Comisión, tasa y lo que rinde.',
    desc: 'Compara cuánto recibe tu familia según la comisión y la tasa de cada servicio para enviar dinero.',
    fuentes: [F.dolar, F.canasta], ayuda: 'Un envío sin comisión puede salir más caro si te dan una tasa baja. Lo que importa es cuántos bolívares llegan. Si reciben dólares en efectivo o por Zelle, pon la tasa a la que los van a cambiar.',
    campos: [dol('m', 'Dólares que envías', 100), dol('c', 'Comisión del envío', 5), Object.assign(num('t', 'Tasa que te ofrecen', D.bcv, 'Bs por dólar'), { vivo: 'oficial' }), para()],
    calcular(v) { const q = v.m - pos(v.c); if (!(q > 0 && v.t > 0 && v.p > 0)) return error('Completa el envío y la tasa.'); const x = q * v.t, id = v.m * v.p; return salida('Llegan', x, [['Si no hubiera costos, al paralelo', id], ['Costo total del envío', (1 - x / id) * 100, 'pct'], ['Parte de la canasta alimentaria', x / D.bcv / D.canasta * 100, 'pct']], `De ${us(v.m)} llegan <strong>${$f(x)}</strong>. Entre comisión y tasa se pierde ${n((1 - x / id) * 100, 1)}%.`); },
    claves: [/remesa|enviar (dinero|dolares)|mandar (dinero|plata)/], desdeTexto: h => ({ m: primero(h) })
  });

  Z({
    id: 'ahorrar-en-dolares', prioridad: 9, titulo: 'Guardar bolívares o comprar dólares', tituloCorto: 'Bolívares o dólares', corto: 'Contra la tasa del plazo fijo.',
    desc: 'Compara dejar bolívares en el banco con comprar dólares hoy, según cuánto creas que suba el dólar.',
    fuentes: [F.tasas, F.dolar], ayuda: `Los bancos pagan al menos ${D.ahorroMin}% por año en ahorro y ${D.plazoMin}% a plazo. En 2026 el dólar del BCV pasó de ${$f(298.14)} a ${$f(D.bcv)}: subió ${n((D.bcv / 298.14 - 1) * 100, 0)}%. Nadie sabe cuánto subirá: prueba varios números. Si compras al paralelo y vendes al paralelo, la brecha no te afecta.`,
    campos: [din('m', 'Bolívares que tienes', 200000), num('k', 'Meses', 6, 'meses'), pct('t', 'Tasa del banco por año', D.plazoMin), para('Al que compras hoy.'), pct('s', 'Sube el dólar por mes', 4)],
    calcular(v) { if (!(v.m > 0 && v.k > 0 && v.p > 0)) return error('Completa el monto, los meses y la tasa.'); const a = v.m * (1 + pos(v.t) / 1200 * v.k), g = Math.pow(1 + (v.s || 0) / 100, v.k), b = v.m * g, e = (Math.pow(a / v.m, 1 / v.k) - 1) * 100; return salida('Conviene más', a >= b ? 'Bolívares en el banco' : 'Dólares', [['En el banco terminas con', $f(a), 'texto'], ['Eso valdría', us(a / (v.p * g)), 'texto'], ['Si compras dólares hoy tienes', us(v.m / v.p), 'texto'], ['Empatan si el dólar sube por mes', n(e) + '%', 'texto']], `Si el dólar sube más de <strong>${n(e)}%</strong> por mes, ganan los dólares.`, { f: 'texto' }); },
    claves: [/ahorrar en dolares|(guardar|dejar).*bolivares/], desdeTexto: h => ({ m: primero(h), k: h.meses })
  });

  Z({
    id: 'brecha-cambiaria', prioridad: 10, titulo: 'Brecha entre el dólar BCV y el paralelo', tituloCorto: 'Brecha cambiaria', corto: 'Qué porcentaje los separa.',
    desc: 'Calcula la brecha entre el dólar oficial y el paralelo y lo que significa para un monto tuyo.',
    fuentes: [F.dolar], ayuda: 'La brecha es cuánto más caro está el paralelo que el oficial. Con una brecha de 20%, quien cobra en bolívares al BCV pierde casi 17% si compra dólares en la calle.',
    campos: [tasa(), para(), dol('m', 'Monto que cobras al BCV', 200)],
    calcular(v) { if (!(v.b > 0 && v.p > 0)) return error('Escribe las dos tasas.'); const x = (v.p / v.b - 1) * 100, q = pos(v.m) * v.b / v.p; return salida('Brecha', x, [['Diferencia por dólar', v.p - v.b], ['Tu monto rinde al paralelo', us(q), 'texto'], ['Pierdes', us(pos(v.m) - q), 'texto']], `El paralelo está <strong>${n(x, 1)}%</strong> ${x >= 0 ? 'más caro' : 'más barato'} que el BCV.`, { f: 'pct' }); },
    claves: [/brecha|paralelo/], desdeTexto: () => ({})
  });

  T({
    id: 'pago-movil', prioridad: 1, titulo: 'Comisión del pago móvil y de las transferencias', tituloCorto: 'Comisión del pago móvil', corto: '0,30%, con un mínimo de Bs. 14.',
    desc: 'Calcula cuánto te cobra el banco por un pago móvil o una transferencia a otro banco.',
    fuentes: [F.pagoMovil, F.comisiones], ayuda: 'Entre personas y a otro banco se cobra 0,30%, con un mínimo de Bs. 14. A un comercio, quien paga la comisión es el comercio. Entre cuentas del mismo banco, las transferencias suelen ser gratis. Cada banco tiene además un tope por día.',
    campos: [din('m', 'Monto que envías', 9500), num('k', 'Envíos como este por mes', 12)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const x = PM(v.m); return salida('Comisión', x, [['Sale de tu cuenta', v.m + x], ['Porcentaje real', x / v.m * 100, 'pct'], ['En el mes', x * pos(v.k)]], v.m * 0.003 < 14 ? `Pagas el mínimo, <strong>${$f(14)}</strong>. Hasta ${$f(14 / 0.003)} conviene juntar pagos en uno solo.` : `Te cobran <strong>${$f(x)}</strong>.`); },
    claves: [/pago ?movil|transferencia/], desdeTexto: h => ({ m: primero(h) })
  });

  T({
    id: 'tarjeta-de-credito', prioridad: 3, titulo: 'Deuda de tarjeta de crédito en bolívares', tituloCorto: 'Tarjeta de crédito', corto: 'Con 60% de interés por año.',
    desc: 'Calcula cuánto tardas en pagar tu tarjeta de crédito y cuánto pagas de intereses.',
    fuentes: [F.tasas, F.bcv], ayuda: `La tasa máxima de las tarjetas es de ${D.tarjetaMax}% por año, más ${D.moraTarjeta}% si te atrasas. Los límites altos, desde unos US$300, se manejan en UVC y suben con el dólar: esos usan otra tasa. Con una inflación mayor que el interés, financiar en bolívares puede salir barato, siempre que puedas pagar.`,
    campos: [din('m', 'Lo que debes', 50000), pct('t', 'Tasa por año', D.tarjetaMax), din('c', 'Pagas por mes', 8000)],
    calcular(v) { if (!(v.m > 0 && v.c > 0)) return error('Completa la deuda y el pago.'); const i = pos(v.t) / 1200, r = saldar(v.m, i, v.c); if (!r) return error(`Con ese pago la deuda no baja: solo de intereses son ${$f(v.m * i)} por mes.`); return salida('Terminas de pagar en', tiempo(r.k), [['Intereses', $f(r.int), 'texto'], ['Total que pagas', $f(v.m + r.int), 'texto']], `Pagas <strong>${$f(r.int)}</strong> de intereses.`, { f: 'texto' }); },
    claves: [/tarjeta/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1], t: h.pct })
  });

  T({
    id: 'prestamo-uvc', prioridad: 4, titulo: 'Préstamo en UVC: cuánto vas a pagar si sube el dólar', tituloCorto: 'Préstamo en UVC', corto: 'La cuota sigue al dólar del BCV.',
    desc: 'Calcula la cuota de un crédito comercial en Unidades de Valor de Crédito y cómo cambia si sube el dólar.',
    fuentes: [F.tasas, F.bcv], ayuda: `Los créditos comerciales y los microcréditos se dan en UVC, una unidad que sube igual que el dólar del BCV. Por eso la deuda se comporta como si fuera en dólares, con una tasa de al menos ${D.uvcComercial}% por año. La cartera productiva paga 12%, y 6% si la empresa es de mujeres. Algunos bancos cobran una parte por adelantado: pregunta.`,
    campos: [din('m', 'Monto que te prestan', 950000), pct('t', 'Tasa por año', D.uvcComercial), num('k', 'Plazo', 12, 'meses'), pct('s', 'Sube el dólar por mes', 2.5), tasa()],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && k && v.b > 0)) return error('Completa el monto, el plazo y la tasa.'); const c = pago(v.m, pos(v.t) / 1200, k), g = 1 + (v.s || 0) / 100; let t = 0; for (let j = 1; j <= k; j++) t += c * Math.pow(g, j); return salida('Primera cuota', c * g, [['Última cuota', c * Math.pow(g, k)], ['Total en bolívares', t], ['Cada cuota, en dólares', us(c / v.b), 'texto'], ['Total en dólares', us(c * k / v.b), 'texto']], `En dólares pagas ${us(c / v.b)} por mes, pero en bolívares la cuota sube hasta <strong>${$f(c * Math.pow(g, k))}</strong>.`); },
    claves: [/\buvc\b|prestamo|credito/], desdeTexto: h => ({ m: primero(h), k: h.meses, t: h.pct })
  });

  T({
    id: 'prestamo-entre-personas', prioridad: 5, titulo: 'Prestar o pedir prestado en dólares', tituloCorto: 'Préstamo en dólares', corto: 'Cuota y tasa real por mes y por año.',
    desc: 'Calcula la cuota de un préstamo en dólares entre personas y la tasa real que se está cobrando.',
    fuentes: [], ayuda: 'Muchos prestamistas dicen "10% mensual" y cobran ese porcentaje sobre el monto completo hasta el final, aunque ya hayas pagado una parte. La tasa real es más alta. Firma un papel con monto, moneda, tasa de cambio y fechas.',
    campos: [dol('m', 'Monto', 300), pct('t', 'Interés por mes sobre el monto inicial', 10), num('k', 'Cuotas por mes', 6, 'cuotas')],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && k)) return error('Completa el monto y las cuotas.'); const c = v.m / k + v.m * pos(v.t) / 100, r = tasaDe(v.m, c, k) * 100; return salida('Cada cuota', c, [['Total que se paga', c * k, 'usd'], ['Intereses', c * k - v.m, 'usd'], ['Tasa real por mes', r, 'pct'], ['Tasa real por año', (Math.pow(1 + r / 100, 12) - 1) * 100, 'pct']], `Dicen ${n(pos(v.t))}% por mes, pero de verdad es <strong>${n(r, 1)}%</strong>.`, { f: 'usd' }); },
    claves: [/prestamista|presta(r|do|n)/], desdeTexto: h => ({ m: primero(h), t: h.pct, k: h.meses })
  });

  T({
    id: 'compra-en-cuotas', prioridad: 2, titulo: 'Comprar en cuotas con una aplicación', tituloCorto: 'Compra en cuotas', corto: 'Inicial, cuotas y cuánto necesitas en bolívares.',
    desc: 'Calcula la inicial y las cuotas de una compra con Cashea u otra aplicación, y cuánto pagarías en bolívares.',
    fuentes: [F.dolar], ayuda: 'La inicial y el número de cuotas dependen de tu nivel en la aplicación y de la tienda: copia lo que te muestra. Las cuotas quedan fijas en dólares y las pagas en bolívares a la tasa del BCV de ese día. Compara también el precio de contado: a veces es más bajo.',
    campos: [dol('m', 'Precio en cuotas', 150), pct('i', 'Inicial', 40), num('k', 'Cuotas que quedan', 3, 'cuotas'), op('f', 'Cada cuánto pagas', '14', [['14', '14 días'], ['30', '30 días']]), dol('c', 'Precio de contado', 150), tasa(), pct('s', 'Sube el dólar por mes', 2.5)],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && k && v.b > 0)) return error('Completa el precio y las cuotas.'); const a = v.m * Math.min(100, pos(v.i)) / 100, c = (v.m - a) / k, g = j => Math.pow(1 + (v.s || 0) / 100, j * v.f / 30); return salida('Cada cuota', c, [['Inicial', a, 'usd'], ['Inicial en bolívares', $f(a * v.b), 'texto'], ['Última cuota en bolívares, si sube el dólar', $f(c * v.b * g(k)), 'texto'], ['Recargo contra el contado', v.m - pos(v.c || v.m), 'usd']], [`Pagas ${us(a)} hoy y después ${k} cuotas de <strong>${us(c)}</strong>.`, v.c > 0 && v.m > v.c ? `De contado te ahorras ${us(v.m - v.c)}.` : ''], { f: 'usd' }); },
    claves: [/cashea|cuotas?\b/], desdeTexto: h => ({ m: primero(h), k: h.meses })
  });

  T({
    id: 'plazo-fijo', prioridad: 7, titulo: 'Plazo fijo y ahorro en bolívares', tituloCorto: 'Plazo fijo', corto: 'Cuánto ganas y cuánto pierdes contra los precios.',
    desc: 'Calcula cuánto ganas con un depósito a plazo y si le gana a la inflación.',
    fuentes: [F.tasas, F.inpc], ayuda: `Desde el 1 de noviembre de 2026 los bancos pagan al menos ${D.ahorroMin}% por año en ahorro y ${D.plazoMin}% a plazo. En noviembre de 2026 los precios subieron ${n(D.inflacionMes, 1)}% en un solo mes.`,
    campos: [din('m', 'Monto', 100000), pct('t', 'Tasa por año', D.plazoMin), num('d', 'Plazo', 30, 'días'), pct('i', 'Inflación por mes que esperas', Math.round(D.inflacionMes * 10) / 10)],
    calcular(v) { if (!(v.m > 0 && v.d > 0)) return error('Completa el monto y el plazo.'); const x = v.m * pos(v.t) / 36000 * v.d, f = Math.pow(1 + pos(v.i) / 100, v.d / 30), r = ((v.m + x) / f / v.m - 1) * 100; return salida('Ganas', x, [['Recibes al final', v.m + x], ['En compras de hoy eso vale', (v.m + x) / f], ['Ganancia real', r, 'pct']], r >= 0 ? 'Le ganas a la inflación que pusiste.' : `Tienes más bolívares, pero compras <strong>${n(-r, 1)}%</strong> menos.`); },
    claves: [/plazo fijo|deposito a plazo|cuenta de ahorro/], desdeTexto: h => ({ m: primero(h), t: h.pct, d: h.dias })
  });

  const MESES = Object.keys(D.indice), nom = m => new Date(m + '-15T12:00:00').toLocaleDateString('es-VE', { month: 'long', year: 'numeric' }), OPS = MESES.map(m => [m, nom(m)]).reverse();
  T({
    id: 'inflacion-entre-meses', prioridad: 6, titulo: 'Calculadora de inflación de Venezuela', tituloCorto: 'Inflación', corto: 'Entre dos meses, desde 2021.',
    desc: 'Calcula cuánto subieron los precios entre dos meses y cuánto valdría hoy un monto de antes, con el índice del BCV.',
    fuentes: [F.inpc, F.bcv], ayuda: 'Divide el Índice Nacional de Precios al Consumidor (INPC) del mes final entre el del inicial. El 1 de octubre de 2021 se quitaron seis ceros a la moneda: para meses anteriores escribe el monto ya sin esos ceros. En algunos meses usamos la variación publicada, no el índice.',
    campos: [din('m', 'Monto', 1000), op('a', 'Desde', '2025-12', OPS), op('z', 'Hasta', D.ultimoIndice, OPS)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe un monto.'); if (v.a >= v.z) return error('El primer mes tiene que ser anterior al segundo.'); const k = D.indice[v.z] / D.indice[v.a], c = MESES.indexOf(v.z) - MESES.indexOf(v.a); return salida('Equivale a', v.m * k, [['Subieron los precios', (k - 1) * 100, 'pct'], ['Promedio por mes', (Math.pow(k, 1 / c) - 1) * 100, 'pct'], ['Lo guardado en efectivo compra', 100 / k, 'pct', 'de antes']], `Lo que costaba ${$f(v.m)} en ${nom(v.a)} pasó a costar <strong>${$f(v.m * k)}</strong> en ${nom(v.z)}.`); },
    claves: [/inflacion|\binpc\b/], desdeTexto: h => ({ m: primero(h) })
  });

  T({
    id: 'presupuesto', prioridad: 8, titulo: 'Presupuesto del hogar en dólares', tituloCorto: 'Presupuesto', corto: 'Qué te queda después de lo básico.',
    desc: 'Organiza los gastos de tu casa en dólares y mira qué parte se lleva cada uno.',
    fuentes: [F.canasta], ayuda: `Anota todo en dólares, aunque pagues en bolívares: así puedes comparar un mes con otro. La canasta alimentaria del Cendas-FVM costó US$${D.canasta.toLocaleString('es-VE', { minimumFractionDigits: D.canasta % 1 ? 2 : 0 })} en noviembre de 2026.`,
    campos: [dol('g', 'Entra por mes en tu casa', 600), dol('c', 'Comida', 320), dol('a', 'Alquiler y condominio', 120), dol('s', 'Internet, teléfono, gas y luz', 45), dol('t', 'Transporte', 40), dol('o', 'Salud, colegio y otros', 50), tasa()],
    calcular(v) { if (!(v.g > 0)) return error('Escribe cuánto entra.'); const t = ['c', 'a', 's', 't', 'o'].reduce((x, k) => x + pos(v[k]), 0), q = v.g - t; return salida(q >= 0 ? 'Te queda' : 'Te falta', Math.abs(q), [['Gastos', t, 'usd'], ['En bolívares', $f(Math.abs(q) * pos(v.b)), 'texto'], ['Parte que se va en comida', pos(v.c) / v.g * 100, 'pct']], q >= 0 ? `Puedes guardar hasta <strong>${us(q)}</strong> por mes.` : 'Gastas más de lo que entra: empieza por el gasto más grande.', { f: 'usd', barra: [['Comida', pos(v.c), COR.a], ['Vivienda', pos(v.a), COR.b], ['Servicios', pos(v.s), COR.c], ['Transporte', pos(v.t), COR.d], ['Otros', pos(v.o), COR.e]] }); },
    claves: [/presupuesto|gastos del mes/], desdeTexto: h => ({ g: primero(h) })
  });

  T({
    id: 'meta-de-ahorro', prioridad: 9, titulo: 'Cuánto ahorrar para llegar a una meta', tituloCorto: 'Meta de ahorro', corto: 'En dólares, por semana o por mes.',
    desc: 'Calcula cuánto apartar para comprar una moto, viajar o pagar un trámite en la fecha que quieres.',
    fuentes: [], ayuda: 'La cuenta va en dólares porque los bolívares guardados pierden valor. Si te pagan en bolívares, cambia la parte del ahorro apenas cobres.',
    campos: [dol('m', 'Tu meta', 800), dol('t', 'Ya tienes', 100), num('k', 'Meses', 10, 'meses'), para()],
    calcular(v) { const f = pos(v.m - pos(v.t)); if (!(v.m > 0 && v.k > 0)) return error('Completa la meta y los meses.'); return salida('Aparta por mes', f / v.k, [['Por semana', f / v.k * 12 / 52, 'usd'], ['En bolívares, por mes', $f(f / v.k * pos(v.p)), 'texto'], ['Te falta', f, 'usd']], `Con <strong>${us(f / v.k)}</strong> por mes llegas en ${n(v.k)} meses.`, { f: 'usd' }); },
    claves: [/meta|ahorrar para/], desdeTexto: h => ({ m: primero(h), k: h.meses })
  });

  T({
    id: 'fondo-de-emergencia', prioridad: 10, titulo: 'Fondo de emergencia', corto: 'Para tres meses o más.',
    desc: 'Calcula cuánto tener guardado para una enfermedad, una falla del carro o quedarte sin trabajo.',
    fuentes: [], ayuda: 'El paro forzoso y la pensión pagan muy poco, así que el fondo propio pesa más. Guárdalo en dólares y en billetes que se puedan cambiar fácil. Empieza con un mes de gastos y sube de a poco.',
    campos: [dol('g', 'Gastos básicos por mes', 400), num('m', 'Meses que quieres cubrir', 3, 'meses'), dol('t', 'Ya tienes guardado', 100), dol('a', 'Puedes ahorrar por mes', 50)],
    calcular(v) { const q = pos(v.g) * pos(v.m), f = pos(q - pos(v.t)); if (!q) return error('Completa los gastos y los meses.'); return salida('Tu fondo', q, [['Te falta', f, 'usd'], v.a > 0 && f && ['Lo juntas en', tiempo(Math.ceil(f / v.a)), 'texto']], f ? `Te faltan <strong>${us(f)}</strong>.` : 'Ya lo tienes completo.', { f: 'usd' }); },
    claves: [/emergencia/], desdeTexto: h => ({ g: primero(h) })
  });
})();
