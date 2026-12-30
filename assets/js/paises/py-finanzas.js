/* Paraguay: dólar, préstamos, vivienda y ahorro */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.py.util;
  const { $f, n, D, F, entero, pos, pago, mensual, tasaDe, alAnio, error, salida, R, din, pct, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'finanzas' }, d)), us = x => C.fmt(x, 'usd', 'py'), usd = (id, label, valor, nota) => num(id, label, valor, 'US$', nota);
  const F_DOLAR = { t: 'Cambios Chaco: cotizaciones', url: 'https://www.cambioschaco.com.py/' };
  const IVAI = 1.1, conM = h => ({ m: primero(h) });
  const plata = h => ({ m: primero(h), k: h.meses, t: h.pct });

  /* ---------- Dólar ---------- */
  const notaTC = `Viene con la cotización del 29 de diciembre de 2026: ${$f(D.dolar.compra)} a la compra y ${$f(D.dolar.venta)} a la venta. Cambiala por la de hoy.`;
  T({
    id: 'conversor-dolar', cat: 'dolar', prioridad: 7, titulo: 'Dólar a guaraní', corto: 'Con la cotización que te ofrecen.',
    desc: 'Convertí dólares a guaraníes o guaraníes a dólares con el precio de la casa de cambio.',
    fuentes: [F_DOLAR], ayuda: `Si tenés dólares, te pagan el precio de compra. Si querés comprarlos, pagás el de venta. ${notaTC}`,
    campos: [num('m', 'Monto', 100), op('q', '¿Qué querés hacer?', 'v', [['v', 'Vender dólares'], ['c', 'Comprar dólares'], ['g', 'Saber cuántos dólares son mis guaraníes']]), num('a', 'Cotización de compra', D.dolar.compra, 'Gs'), num('b', 'Cotización de venta', D.dolar.venta, 'Gs')],
    calcular(v) {
      if (!(v.m > 0 && v.a > 0 && v.b > 0)) return error('Completá el monto y la cotización.');
      if (v.q === 'g') return salida('Te alcanzan para', us(v.m / v.b), [['Cotización usada', $f(v.b), 'texto']], `Con ${$f(v.m)} comprás <strong>${us(v.m / v.b)}</strong>.`, { f: 'texto' });
      const t = v.q === 'v' ? v.a : v.b, x = v.m * t; return salida(v.q === 'v' ? 'Te dan' : 'Pagás', x, [['Cotización usada', t]], `${v.q === 'v' ? 'Por' : 'Para comprar'} ${us(v.m)} ${v.q === 'v' ? 'te dan' : 'necesitás'} <strong>${$f(x)}</strong>.`);
    },
    claves: [/dolar/], desdeTexto: h => ({ m: primero(h), q: /comprar/.test(h.texto) ? 'c' : /guarani.* a dolar/.test(h.texto) ? 'g' : 'v' })
  });
  T({
    id: 'dolar-que-pierde', cat: 'dolar', prioridad: 22, titulo: 'Cuánto perdés al cambiar dólares', corto: 'La diferencia entre dos casas de cambio.',
    desc: 'Compará dos cotizaciones para el mismo monto y mirá cuánta plata hay de diferencia.',
    fuentes: [F_DOLAR], ayuda: 'También muestra cuánto se pierde si cambiás y volvés a cambiar el mismo día, por la diferencia entre compra y venta.',
    campos: [usd('m', 'Dólares a cambiar', 1000), num('a', 'Cotización del primer lugar', D.dolar.compra, 'Gs'), num('b', 'Cotización del segundo lugar', 6120, 'Gs')],
    calcular(v) { if (!(v.m > 0 && v.a > 0 && v.b > 0)) return error('Completá los tres datos.'); const d = Math.abs(v.a - v.b) * v.m; return salida('Diferencia', d, [['En el primer lugar', v.a * v.m], ['En el segundo lugar', v.b * v.m], ['En porcentaje', d / (Math.min(v.a, v.b) * v.m) * 100, 'pct'], ['Comprar y vender el mismo día te cuesta', (D.dolar.venta - D.dolar.compra) * v.m]], `Por ${us(v.m)}, elegir bien te deja <strong>${$f(d)}</strong>.`); },
    claves: [/cambiar dolares|casa de cambio/], desdeTexto: conM
  });
  T({
    id: 'sueldo-en-dolares', cat: 'dolar', prioridad: 18, titulo: 'Tu sueldo en dólares', corto: 'Por mes, por hora y comparado con el mínimo.',
    desc: 'Pasá tu sueldo en guaraníes a dólares, bruto y líquido, y comparalo con el salario mínimo.',
    fuentes: [F_DOLAR, F.decreto], ayuda: `Usa el precio de venta, que es lo que pagarías por comprar esos dólares. ${notaTC}`,
    campos: [din('m', 'Sueldo bruto', 4000000), num('b', 'Cotización de venta', D.dolar.venta, 'Gs')],
    calcular(v) { if (!(v.m > 0 && v.b > 0)) return error('Completá el sueldo y la cotización.'); const l = v.m * 0.91; return salida('Líquido por mes', us(l / v.b), [['Bruto', us(v.m / v.b), 'texto'], ['Por hora, bruto', us(v.m / 240 / v.b), 'texto'], ['Salario mínimo', us(D.sm / v.b), 'texto'], ['En salarios mínimos', v.m / D.sm, 'num']], `Tu líquido de ${$f(l)} equivale a <strong>${us(l / v.b)}</strong>.`, { f: 'texto' }); },
    claves: [/sueldo.*dolar/], desdeTexto: conM
  });

  /* ---------- Préstamos ---------- */
  const veredicto = (t, tope) => t > tope ? `Esa tasa <strong>pasa el tope legal</strong> de ${n(tope)} % por año. Podés denunciarla en el Banco Central.` : `La tasa está por debajo del tope legal (${n(tope)} %).`;
  T({
    id: 'prestamo-personal', prioridad: 8, titulo: 'Calculadora de préstamo personal', tituloCorto: 'Préstamo personal', corto: 'Cuota con IVA sobre los intereses.',
    desc: 'Calculá la cuota de un préstamo en guaraníes, con el IVA de los intereses, y comparala con el promedio y el tope legal.',
    fuentes: [F.usura, F.promedios], ayuda: `En noviembre de 2026 los préstamos de consumo promediaban ${n(D.promedio.consumo)} % por año. El tope legal de diciembre es ${n(D.usura.prestamo)} %. A los intereses se les suma 10 % de IVA. Los seguros y gastos administrativos van aparte: pedí que te los detallen.`,
    campos: [din('m', 'Monto', 20000000), pct('t', 'Tasa anual efectiva', D.promedio.consumo), num('k', 'Cuotas', 24, 'cuotas'), din('s', 'Seguro y gastos por mes', 0)],
    calcular(v) {
      const k = entero(v.k); if (!(v.m > 0 && k)) return error('Completá el monto y las cuotas.'); const i = mensual(pos(v.t)) * IVAI, c = pago(v.m, i, k) + pos(v.s), t = c * k;
      return salida('Cuota por mes', c, [['Total a pagar', t], ['Intereses, IVA y gastos', t - v.m], ['Costo real por año', alAnio(tasaDe(v.m, c, k)), 'pct']], [`Pagás <strong>${$f(c)}</strong> por mes. Por cada 100.000 que pedís devolvés ${$f(t / v.m * 1e5)}.`, veredicto(v.t, D.usura.prestamo)], { barra: [['Préstamo', v.m, COR.a], ['Intereses y gastos', t - v.m, COR.b]] });
    },
    claves: [/prestamo|credito personal|cuota/], desdeTexto: plata
  });
  T({
    id: 'tasa-maxima', prioridad: 12, titulo: 'Usura: la tasa máxima que te pueden cobrar', tituloCorto: 'Tasa máxima legal', corto: 'Descubrí la tasa escondida en tu cuota.',
    desc: 'Poné lo que te prestaron y lo que pagás por mes y mirá si la tasa supera el máximo que fija el Banco Central.',
    fuentes: [F.usura, F.promedios], ayuda: `Calcula la tasa que sale de tus cuotas, le resta el IVA de los intereses y la compara con el tope de diciembre de 2026: ${n(D.usura.prestamo)} % para préstamos en guaraníes y ${n(D.usura.tarjeta)} % para tarjetas. Cambia todos los meses.`,
    campos: [din('m', 'Dinero que recibiste', 5000000), din('c', 'Cuota por mes, sin seguros', 500000), num('k', 'Cuotas', 12, 'cuotas'), op('q', 'Tipo', 'prestamo', [['prestamo', 'Préstamo'], ['tarjeta', 'Tarjeta de crédito']])],
    calcular(v) {
      const k = entero(v.k); if (!(v.m > 0 && v.c > 0 && k)) return error('Completá los datos.'); if (v.c * k <= v.m) return error('Las cuotas suman menos que lo que te prestaron.'); const t = alAnio(tasaDe(v.m, v.c, k) / IVAI), p = D.usura[v.q];
      return salida('Tasa anual que te cobran', t, [['Tope legal', p, 'pct'], ['Total que devolvés', v.c * k], ['Cuota máxima con el tope', pago(v.m, mensual(p) * IVAI, k)]], veredicto(t, p), { f: 'pct' });
    },
    claves: [/usura|tasa (maxima|legal)|tope.*tasa/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1], k: h.meses })
  });
  T({
    id: 'contado-o-cuotas', prioridad: 10, titulo: 'Contado o cuotas de una casa de electrodomésticos', tituloCorto: 'Contado o cuotas', corto: 'La tasa que esconde la cuota.',
    desc: 'Compará el precio al contado con el de las cuotas de una tienda y mirá cuánto interés pagás de verdad.',
    fuentes: [F.usura], ayuda: 'Muchas tiendas publican solo la cuota. Con el precio al contado y la cantidad de cuotas se puede sacar la tasa por año. La comparación incluye el IVA de los intereses.',
    campos: [din('p', 'Precio al contado', 2500000), din('e', 'Entrega inicial', 0), din('c', 'Cuota', 230000), num('k', 'Cuotas', 18, 'cuotas')],
    calcular(v) {
      const k = entero(v.k), m = v.p - pos(v.e); if (!(v.p > 0 && v.c > 0 && k && m > 0)) return error('Completá los datos.'); const t = v.c * k + pos(v.e), a = v.c * k > m ? alAnio(tasaDe(m, v.c, k)) : 0;
      return salida('Pagás de más', t - v.p, [['Total en cuotas', t], ['Interés por año, con IVA', a, 'pct'], ['Veces el precio', t / v.p, 'num'], ['Guardando la cuota lo comprás en', Math.ceil(v.p / v.c), 'num', 'meses']], t > v.p ? `En cuotas pagás <strong>${$f(t - v.p)}</strong> más, un ${n((t / v.p - 1) * 100, 0)} % sobre el contado.` : 'Las cuotas no tienen recargo: si podés pagarlas, convienen.');
    },
    claves: [/contado|electrodomestico.*cuota|cuotas.*(heladera|celular|moto|tele)/], desdeTexto: h => ({ p: h.montos[0], c: h.montos[1], k: h.meses })
  });
  T({
    id: 'tarjeta-de-credito', prioridad: 13, titulo: 'Deuda de tarjeta de crédito', corto: 'Cuánto tardás en pagarla.',
    desc: 'Calculá en cuántos meses terminás de pagar la tarjeta con un pago fijo y cuánto se va en intereses.',
    fuentes: [F.usura], ayuda: `El máximo legal para tarjetas en diciembre de 2026 es ${n(D.usura.tarjeta)} % por año, más 10 % de IVA sobre los intereses. Supone que no volvés a usar la tarjeta.`,
    campos: [din('m', 'Deuda', 6000000), din('c', 'Lo que pagás por mes', 400000), pct('t', 'Tasa anual', D.usura.tarjeta)],
    calcular(v) {
      if (!(v.m > 0 && v.c > 0)) return error('Completá la deuda y el pago.'); const i = mensual(pos(v.t)) * IVAI, f = c => { let s = v.m, k = 0, t = 0; while (s > 1 && k < 1200) { const q = s * i; if (c <= q) return null; t += q; s = s + q - c; k++; } return { k, t }; }, r = f(v.c), r2 = f(v.c * 1.5);
      if (!r) return error(`Con ese pago no cubrís los intereses del mes (${$f(v.m * i)}). La deuda crece.`);
      return salida('Terminás de pagar en', r.k, [['Intereses e IVA', r.t], ['Total que pagás', v.m + r.t], ['Pagando la mitad más por mes', r2.k, 'num', 'meses'], ['Ahorrarías', r.t - r2.t]], `Tardás <strong>${r.k} meses</strong> y pagás ${$f(r.t)} de intereses.`, { f: 'num', u: 'meses' });
    },
    claves: [/tarjeta/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1] })
  });
  T({
    id: 'cambiar-de-prestamo', prioridad: 19, titulo: 'Pasar tu préstamo a otro banco', tituloCorto: 'Cambiar de préstamo', corto: 'Si conviene una tasa más baja.',
    desc: 'Compará seguir con tu préstamo o pagarlo con uno nuevo a menor tasa, contando los gastos del cambio.',
    fuentes: [F.promedios], ayuda: `La tasa promedio de consumo era de ${n(D.promedio.consumo)} % en noviembre de 2026. Pedí en tu banco el saldo para cancelar y si cobran por pagar antes.`,
    campos: [din('m', 'Saldo que debés', 15000000), din('c', 'Cuota actual', 900000), num('k', 'Cuotas que faltan', 24, 'cuotas'), pct('t', 'Tasa nueva', 18), din('g', 'Gastos del préstamo nuevo', 400000)],
    calcular(v) {
      const k = entero(v.k); if (!(v.m > 0 && v.c > 0 && k)) return error('Completá los datos.'); const c = pago(v.m + pos(v.g), mensual(pos(v.t)) * IVAI, k), d = (v.c - c) * k;
      return salida(d >= 0 ? 'Ahorrás' : 'Perdés', Math.abs(d), [['Cuota nueva', c], ['Cuota actual', v.c], ['Tasa actual, con IVA', v.c * k > v.m ? alAnio(tasaDe(v.m, v.c, k)) : 0, 'pct']], d >= 0 ? `Con el mismo plazo pagás ${$f(v.c - c)} menos por mes: <strong>${$f(d)}</strong> en total.` : 'Con esos números no conviene cambiar.');
    },
    claves: [/refinanci|(pasar|cambiar|mover).*(prestamo|credito|banco)|unificar deuda/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1], k: h.meses })
  });
  T({
    id: 'adelantar-cuotas', prioridad: 20, titulo: 'Adelantar pagos de un préstamo', tituloCorto: 'Adelantar cuotas', corto: 'Cuánto interés te ahorrás.',
    desc: 'Si te sobró plata, por ejemplo del aguinaldo, mirá cuánto ahorrás si la ponés en tu préstamo.',
    fuentes: [F.promedios], ayuda: 'El pago extra baja la deuda y se mantiene la misma cuota, así que terminás antes. Avisá en el banco que querés acortar el plazo.',
    campos: [din('m', 'Saldo que debés', 15000000), pct('t', 'Tasa anual', D.promedio.consumo), num('k', 'Cuotas que faltan', 24, 'cuotas'), din('x', 'Pago extra', 3000000)],
    calcular(v) {
      const k = entero(v.k); if (!(v.m > 0 && k) || v.x >= v.m) return error('Revisá los datos: el pago extra tiene que ser menor que la deuda.'); const i = mensual(pos(v.t)) * IVAI, c = pago(v.m, i, k), s = v.m - pos(v.x), q = i ? -Math.log(1 - s * i / c) / Math.log(1 + i) : s / c, ah = c * k - (c * q + pos(v.x));
      return salida('Ahorro en intereses', ah, [['Tu cuota', c], ['Cuotas que te quedan', Math.ceil(q - 1e-6), 'num'], ['Terminás antes', k - Math.ceil(q - 1e-6), 'num', 'meses']], `Te ahorrás <strong>${$f(ah)}</strong> y terminás ${k - Math.ceil(q - 1e-6)} meses antes.`);
    },
    claves: [/adelantar|pago extra|cancelar antes|amortizar/], desdeTexto: h => ({ m: h.montos[0], x: h.montos[1] })
  });

  /* ---------- Vivienda ---------- */
  const PLAN = { crp: ['Che Róga Porã, hasta 6 mínimos', 6.5, 225], crp2: ['Che Róga Porã, de 6 a 9 mínimos', 9.9, 250], pv: ['Primera Vivienda', 10.9, 260], b: ['Banco, promedio', D.promedio.vivienda, null] };
  const plan = () => op('t', 'Programa', 'crp', [...Object.entries(PLAN).map(([k, x]) => [k, `${x[0]} (${n(x[1])} %)`])]);
  T({
    id: 'credito-vivienda', prioridad: 9, titulo: 'Cuota de Che Róga Porã y otros créditos de vivienda', tituloCorto: 'Crédito de vivienda', corto: 'Cuota e ingreso que te piden.',
    desc: 'Calculá la cuota de un crédito para tu casa con Che Róga Porã, Primera Vivienda o un banco y cuánto tenés que ganar.',
    fuentes: [F.afd, F.promedios], ayuda: `Che Róga Porã presta hasta 225 salarios mínimos al 6,5 % si el hogar gana hasta 6 mínimos, y hasta 250 al 9,9 % si gana de 6 a 9. El plazo llega a 30 años y la cuota no puede pasar el 40 % del ingreso. Primera Vivienda cobra hasta 10,9 %. Son tasas máximas: cada banco puede ofrecer menos. La cuenta no incluye los seguros.`,
    campos: [din('m', 'Monto del crédito', 350000000), plan(), num('y', 'Plazo', 30, 'años')],
    calcular(v) {
      const N = entero(v.y) * 12, [l, t, x] = PLAN[v.t]; if (!(v.m > 0 && N)) return error('Completá el monto y el plazo.'); const c = pago(v.m, mensual(t), N), tope = x && x * D.sm;
      return salida('Cuota por mes', c, [['Ingreso que necesita el hogar', c / 0.4], ['En salarios mínimos', c / 0.4 / D.sm, 'num'], ['Total a pagar', c * N], ['Intereses', c * N - v.m], tope && ['Máximo que presta el programa', tope]], [`Pagarías cerca de <strong>${$f(c)}</strong> por mes, sin seguros.`, tope && v.m > tope ? 'Ese monto pasa el máximo del programa.' : ''], { barra: [['Crédito', v.m, COR.a], ['Intereses', c * N - v.m, COR.b]] });
    },
    claves: [/che roga|vivienda|hipotec|casa propia/], desdeTexto: h => ({ m: primero(h), y: h.anios })
  });
  T({
    id: 'cuanto-me-prestan', prioridad: 11, titulo: 'Cuánto te prestan para tu casa', corto: 'Según lo que gana tu hogar.',
    desc: 'Con el ingreso de tu hogar, mirá a qué programa podés entrar, qué cuota te aceptan y qué monto te prestarían.',
    fuentes: [F.afd], ayuda: 'La cuota no puede pasar el 40 % del ingreso del hogar. Che Róga Porã pide ganar entre 1 y 9 salarios mínimos. Restamos las cuotas de otros préstamos que ya pagás.',
    campos: [din('m', 'Ingreso del hogar por mes', 7000000), din('o', 'Otras cuotas que pagás', 0), num('y', 'Plazo', 30, 'años')],
    calcular(v) {
      const N = entero(v.y) * 12; if (!(v.m > 0 && N)) return error('Completá el ingreso y el plazo.'); const s = v.m / D.sm, k = s < 1 ? null : s <= 6 ? 'crp' : s <= 9 ? 'crp2' : 'b', c = pos(v.m * 0.4 - pos(v.o));
      if (!k) return error(`El hogar tiene que ganar por lo menos un salario mínimo (${$f(D.sm)}).`);
      const [l, t, x] = PLAN[k], i = mensual(t), cap = c * (1 - Math.pow(1 + i, -N)) / i, m = x ? Math.min(cap, x * D.sm) : cap;
      return salida('Te prestarían hasta', m, [['Programa', l, 'texto'], ['Tasa', t, 'pct'], ['Cuota máxima', c], ['Ingreso en salarios mínimos', s, 'num'], x && ['Tope del programa', x * D.sm]], `Con ese ingreso podés aspirar a <strong>${$f(m)}</strong> en ${l}. La última palabra la tiene el banco.`);
    },
    claves: [/cuanto me prestan|capacidad/], desdeTexto: conM
  });

  /* ---------- Ahorro ---------- */
  const TRAMO = d => d <= 180 ? 0 : d <= 365 ? 1 : 2;
  T({
    id: 'cda', prioridad: 14, titulo: 'Calculadora de CDA', tituloCorto: 'CDA en guaraníes o dólares', corto: 'Cuánto rinde tu plata a plazo.',
    desc: 'Calculá cuánto ganás con un Certificado de Depósito de Ahorro en guaraníes o en dólares y si le gana a la inflación.',
    fuentes: [F.cda, F.ipc], ayuda: `Tasas promedio de octubre de 2026 en guaraníes: ${n(D.cda.gs[0])} % hasta 180 días, ${n(D.cda.gs[1])} % hasta un año y ${n(D.cda.gs[2])} % a más de un año. En dólares: ${n(D.cda.us[0])}, ${n(D.cda.us[1])} y ${n(D.cda.us[2])} %. Las personas no pagan impuesto por los intereses de bancos y cooperativas supervisadas. Dejá la tasa vacía para usar el promedio.`,
    campos: [num('m', 'Monto', 20000000), op('q', 'Moneda', 'gs', [['gs', 'Guaraníes'], ['us', 'Dólares']]), num('d', 'Plazo', 366, 'días'), pct('t', 'Tasa por año (vacía: el promedio)', '')],
    calcular(v) {
      if (!(v.m > 0 && v.d > 0)) return error('Completá el monto y el plazo.'); const t = v.t > 0 ? v.t : D.cda[v.q][TRAMO(v.d)], g = v.m * t / 100 * v.d / 365, F2 = v.q === 'gs' ? x => $f(x) : us, inf = v.m * D.inflacion / 100 * v.d / 365;
      return salida('Interés que ganás', F2(g), [['Tasa usada', t, 'pct'], ['Recibís al final', F2(v.m + g), 'texto'], v.q === 'gs' && ['Lo que se come la inflación', $f(inf), 'texto'], v.q === 'gs' && ['Ganancia real', $f(g - inf), 'texto']], [`Ganás <strong>${F2(g)}</strong> en ${n(v.d)} días.`, v.q === 'gs' && v.m > D.sm * 75 ? `Pasás la garantía de depósitos (${$f(D.sm * 75)} por persona y por entidad): repartí en más de una.` : ''], { f: 'texto' });
    },
    claves: [/\bcda\b|plazo fijo|invertir|cuanto rinde/], desdeTexto: h => ({ m: primero(h), d: h.dias || (h.meses ? h.meses * 30 : h.anios ? h.anios * 365 : undefined), t: h.pct })
  });
  T({
    id: 'guaranies-o-dolares', prioridad: 17, titulo: 'Ahorrar en guaraníes o en dólares', corto: 'Cuánto tiene que subir el dólar para empatar.',
    desc: 'Compará un CDA en guaraníes con uno en dólares y mirá cuánto tendría que subir el dólar para que convenga.',
    fuentes: [F.cda, F_DOLAR], ayuda: 'Comprás dólares al precio de venta, los ponés a plazo y al final los vendés al precio de compra. Con las tasas promedio, el guaraní paga más: el dólar solo gana si sube bastante.',
    campos: [din('m', 'Monto en guaraníes', 50000000), num('d', 'Plazo', 366, 'días'), pct('s', 'Cuánto creés que sube el dólar por año', 2)],
    calcular(v) {
      if (!(v.m > 0 && v.d > 0)) return error('Completá el monto y el plazo.'); const y = v.d / 365, a = v.m * (1 + D.cda.gs[TRAMO(v.d)] / 100 * y), r = v.m / D.dolar.venta * (1 + D.cda.us[TRAMO(v.d)] / 100 * y) * D.dolar.compra, b = r * (1 + (v.s || 0) / 100 * y), e = (a / r - 1) / y * 100;
      return salida(a >= b ? 'En guaraníes tenés más' : 'En dólares tenés más', Math.abs(a - b), [['Al final, en guaraníes', a], ['Al final, en dólares pasados a guaraníes', b], ['Suba del dólar para empatar, por año', e, 'pct']], `Si el dólar sube menos de <strong>${n(e, 1)} %</strong> por año, conviene el guaraní.`);
    },
    claves: [/(guarani|ahorr).* o .*dolar|dolar(es)? o guarani/], desdeTexto: conM
  });
  T({
    id: 'garantia-de-depositos', prioridad: 24, titulo: 'Cuánto de tu ahorro está garantizado', tituloCorto: 'Garantía de depósitos', corto: 'Hasta 75 salarios mínimos por entidad.',
    desc: 'Mirá cuánto te devuelve el fondo de garantía si un banco o financiera cierra y en cuántas entidades te conviene repartir.',
    fuentes: [F.cda], ayuda: `La Ley 2334/03 cubre hasta 75 salarios mínimos (${$f(D.sm * 75)}) por persona en cada banco o financiera. Se suman tus cuentas y CDA en la misma entidad. Las cooperativas tienen otro sistema.`,
    campos: [din('m', 'Total que tenés en una entidad', 300000000)],
    calcular(v) { if (!(v.m > 0)) return error('Escribí el monto.'); const t = D.sm * 75, g = Math.min(t, v.m); return salida('Garantizado', g, [['Sin garantía', v.m - g], ['Tope por entidad', t], ['Entidades para cubrir todo', Math.ceil(v.m / t), 'num']], v.m > t ? `Te quedan <strong>${$f(v.m - g)}</strong> sin cubrir. Repartiendo en ${Math.ceil(v.m / t)} entidades queda todo garantizado.` : 'Todo tu dinero está cubierto.'); },
    claves: [/garantia de deposito|banco.*(cierra|quiebra)|seguro.*banco/], desdeTexto: conM
  });
  T({
    id: 'presupuesto-del-mes', prioridad: 21, titulo: 'Cómo repartir el sueldo del mes', tituloCorto: 'Presupuesto del mes', corto: 'Gastos, gustos y ahorro.',
    desc: 'Repartí tu sueldo líquido entre lo necesario, los gustos y el ahorro, y mirá cuántos meses tardás en juntar un fondo de emergencia.',
    fuentes: [F.ips], ayuda: 'La regla conocida es 50 % para lo necesario, 30 % para gustos y 20 % para ahorrar o pagar deudas. Es una guía: con un sueldo cerca del mínimo lo necesario suele llevarse más. El fondo de emergencia de referencia cubre tres meses de gastos.',
    campos: [din('m', 'Sueldo bruto', 5000000), pct('a', 'Para lo necesario', 50), pct('b', 'Para gustos', 30)],
    calcular(v) {
      if (!(v.m > 0)) return error('Escribí tu sueldo.'); const l = v.m * 0.91, a = l * pos(v.a) / 100, b = l * pos(v.b) / 100, c = l - a - b; if (c < 0) return error('Los porcentajes suman más de 100.');
      return salida('Para ahorrar por mes', c, [['Sueldo líquido', l], ['Lo necesario', a], ['Gustos', b], ['Fondo de emergencia', a * 3], c > 0 && ['Lo juntás en', Math.ceil(a * 3 / c), 'num', 'meses']], `De ${$f(l)} que cobrás, separá <strong>${$f(c)}</strong> apenas te depositan.`, { barra: [['Necesario', a, COR.a], ['Gustos', b, COR.c], ['Ahorro', c, COR.d]] });
    },
    claves: [/presupuesto|repartir.*sueldo|50.*30.*20/], desdeTexto: conM
  });
})();
