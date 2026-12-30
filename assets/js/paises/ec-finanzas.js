/* Ecuador: préstamos, vivienda y ahorro. No hay conversor de dólar: es la moneda del país */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.ec.util;
  const { $f, n, D, F, entero, pos, pago, mensual, tasaDe, alAnio, error, salida, R, din, pct, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'finanzas' }, d));
  const conM = h => ({ m: primero(h) }), plata = h => ({ m: primero(h), k: h.meses, t: h.pct });
  const F_BIESS = { t: 'Primicias: préstamos hipotecarios del BIESS', url: 'https://www.primicias.ec/economia/tasas-interes-creditos-hipotecarios-ecuador-junio-biess-plazos-requisitos-126377/' };
  const F_CASA = { t: 'Expreso: CrediCasa del BIESS', url: 'https://www.expreso.ec/economia-y-negocios/credicasa-biess-aplicar-prestamo-casa-propia-tasa-2-99-283244.html' };
  const F_QUI = { t: 'Vistazo: quirografarios del BIESS desde 6,5%', url: 'https://www.vistazo.com/amp/actualidad/nacional/2026-06-04-creditos-quirografarios-biess-ecuador-tasas-interes-ED11034527' };
  const F_MITI = { t: 'Vistazo: montos del crédito Miti-Miti en 2027', url: 'https://www.vistazo.com/negocios/economia/2026-12-25-credito-miti-miti-ecuador-nuevos-montos-comprar-vivienda-AL11384334' };
  const veredicto = (t, tope) => t > tope + 0.005 ? `Esa tasa <strong>pasa el máximo legal</strong> de ${n(tope)}% por año. Puedes denunciarla en la Superintendencia de Bancos o en la de Economía Popular y Solidaria.` : `La tasa está dentro del máximo legal (${n(tope)}%).`;
  const TIPOS = [['consumo', 'Consumo'], ['vivienda', 'Vivienda'], ['educativo', 'Educación'], ['minorista', 'Microcrédito minorista'], ['simple', 'Microcrédito de acumulación simple'], ['ampliada', 'Microcrédito de acumulación ampliada'], ['pymes', 'Empresa pequeña']];
  const listaTasas = 'Las tasas máximas las fija la Junta de Política Financiera y las publica el Banco Central cada mes.';

  T({
    id: 'prestamo-personal', prioridad: 8, titulo: 'Calculadora de préstamo personal', tituloCorto: 'Préstamo personal', corto: 'Cuota con seguro y aporte a SOLCA.',
    desc: 'Calcula la cuota de un préstamo de consumo en Ecuador y compara la tasa con el promedio y el máximo legal.',
    fuentes: [F.bce], ayuda: `En diciembre de 2026 los préstamos de consumo promedian ${n(D.tasa.consumo[1])}% por año y el máximo legal es ${n(D.tasa.consumo[0])}%. Al recibir el dinero te descuentan 0,5% para SOLCA. El seguro de desgravamen cambia según el banco.`,
    campos: [din('m', 'Monto', 5000), pct('t', 'Tasa por año', D.tasa.consumo[1]), num('k', 'Cuotas', 24, 'cuotas'), din('s', 'Seguro y otros por mes', 0)],
    calcular(v) {
      const k = entero(v.k); if (!(v.m > 0 && k)) return error('Completa el monto y las cuotas.'); const c = pago(v.m, mensual(v.t), k) + pos(v.s), t = c * k, so = v.m * 0.005;
      return salida('Cuota por mes', c, [['Total a pagar', t], ['Intereses y seguro', t - v.m], ['Aporte a SOLCA', so], ['Recibes en tu cuenta', v.m - so], ['Costo real por año', alAnio(tasaDe(v.m - so, c, k)), 'pct']], [`Pagas <strong>${$f(c)}</strong> por mes. Por cada 100 dólares que pides devuelves ${$f(t / v.m * 100)}.`, veredicto(pos(v.t), D.tasa.consumo[0])], { barra: [['Préstamo', v.m, COR.a], ['Intereses y seguro', t - v.m, COR.b]] });
    },
    claves: [/prestamo|credito|cuota/], desdeTexto: plata
  });

  T({
    id: 'tasa-maxima', prioridad: 12, titulo: 'Usura: la tasa máxima que te pueden cobrar', tituloCorto: 'Tasa máxima legal', corto: 'Descubre la tasa escondida en tu cuota.',
    desc: 'Pon lo que te prestaron y lo que pagas por mes y mira si la tasa pasa el máximo legal de Ecuador.',
    fuentes: [F.bce], ayuda: `Saca la tasa por año que esconden tus cuotas y la compara con el máximo de diciembre de 2026 para cada tipo de crédito. ${listaTasas}`,
    campos: [din('m', 'Dinero que recibiste', 1000), din('c', 'Cuota por mes, sin seguros', 95), num('k', 'Cuotas', 12, 'cuotas'), op('q', 'Tipo de crédito', 'consumo', TIPOS)],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && v.c > 0 && k)) return error('Completa los datos.'); if (v.c * k <= v.m) return error('Las cuotas suman menos que lo que te prestaron.'); const t = tasaDe(v.m, v.c, k) * 1200, p = D.tasa[v.q][0]; return salida('Tasa anual que te cobran', t, [['Máximo legal', p, 'pct'], ['Promedio del mercado', D.tasa[v.q][1], 'pct'], ['Total que devuelves', v.c * k], ['Cuota máxima con esa tasa', pago(v.m, p / 1200, k)]], [veredicto(t, p), t > p ? 'El prestamista informal o chulquero comete un delito, tengas o no un papel firmado.' : ''], { f: 'pct' }); },
    claves: [/usura|chulco|tasa (maxima|legal)/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1], k: h.meses })
  });

  T({
    id: 'contado-o-diferido', prioridad: 10, titulo: 'Contado o diferido: cuánto pagas de más', tituloCorto: 'Contado o diferido', corto: 'La tasa que esconde la cuota.',
    desc: 'Compara el precio al contado con el de las cuotas de un almacén y mira qué interés te cobran de verdad.',
    fuentes: [F.bce], ayuda: `Con el precio al contado, la entrada y las cuotas se saca la tasa por año. El máximo para consumo es ${n(D.tasa.consumo[0])}% en diciembre de 2026. Fíjate si en la cuota hay seguros o garantías que no pediste.`,
    campos: [din('p', 'Precio al contado', 600), din('e', 'Entrada', 0), din('c', 'Cuota', 45), num('k', 'Cuotas', 18, 'cuotas')],
    calcular(v) { const k = entero(v.k), m = v.p - pos(v.e); if (!(v.p > 0 && v.c > 0 && k && m > 0)) return error('Completa los datos.'); const t = v.c * k + pos(v.e), a = v.c * k > m ? tasaDe(m, v.c, k) * 1200 : 0; return salida('Pagas de más', t - v.p, [['Total en cuotas', t], ['Interés por año', a, 'pct'], ['Veces el precio', t / v.p, 'num'], ['Guardando la cuota lo compras en', Math.ceil(v.p / v.c), 'num', 'meses']], t > v.p + 0.01 ? `En cuotas pagas <strong>${$f(t - v.p)}</strong> más, un ${n((t / v.p - 1) * 100, 0)}% sobre el contado. ${a > D.tasa.consumo[0] ? 'Esa tasa pasa el máximo legal: pide el detalle.' : ''}` : 'Las cuotas no tienen recargo: si puedes pagarlas, convienen.'); },
    claves: [/contado|diferi|electrodomestico.*cuota/], desdeTexto: h => ({ p: h.montos[0], c: h.montos[1], k: h.meses })
  });

  T({
    id: 'tarjeta-de-credito', prioridad: 13, titulo: 'Deuda de tarjeta de crédito', corto: 'Cuánto tardas en pagarla.',
    desc: 'Calcula en cuántos meses terminas de pagar la tarjeta con un pago fijo y cuánto se va en intereses.',
    fuentes: [F.bce], ayuda: `La tarjeta de una persona entra en el segmento de consumo: el máximo es ${n(D.tasa.consumo[0])}% por año en diciembre de 2026. La cuenta supone que no vuelves a usarla.`,
    campos: [din('m', 'Deuda', 1500), din('c', 'Lo que pagas por mes', 100), pct('t', 'Tasa por año', D.tasa.consumo[0])],
    calcular(v) {
      if (!(v.m > 0 && v.c > 0)) return error('Completa la deuda y el pago.'); const i = mensual(v.t), f = c => { let s = v.m, k = 0, t = 0; while (s > 0.01 && k < 1200) { const q = s * i; if (c <= q) return null; t += q; s = s + q - c; k++; } return { k, t }; }, r = f(v.c), z = f(v.c * 1.5);
      if (!r) return error(`Con ese pago no cubres los intereses del mes (${$f(v.m * i)}). La deuda crece.`);
      return salida('Terminas de pagar en', r.k, [['Intereses', r.t], ['Total que pagas', v.m + r.t], ['Pagando la mitad más por mes', z.k, 'num', 'meses'], ['Ahorrarías', r.t - z.t]], `Tardas <strong>${r.k} meses</strong> y pagas ${$f(r.t)} de intereses.`, { f: 'num', u: 'meses' });
    },
    claves: [/tarjeta/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1] })
  });

  T({
    id: 'cambiar-de-prestamo', prioridad: 19, titulo: 'Pasar tu préstamo a otro banco', tituloCorto: 'Cambiar de préstamo', corto: 'Si conviene una tasa más baja.',
    desc: 'Compara seguir con tu préstamo o pagarlo con uno nuevo a menor tasa, contando los gastos del cambio.',
    fuentes: [F.bce], ayuda: 'El préstamo nuevo cubre tu saldo y los gastos, y se paga en el mismo plazo. Pide a tu banco el saldo para cancelar. En Ecuador puedes pagar antes sin multa.',
    campos: [din('m', 'Saldo que debes', 6000), din('c', 'Cuota actual', 300), num('k', 'Cuotas que faltan', 24, 'cuotas'), pct('t', 'Tasa nueva', 13), din('g', 'Gastos del préstamo nuevo', 60)],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && v.c > 0 && k)) return error('Completa los datos.'); const c = pago(v.m + pos(v.g), mensual(v.t), k), d = (v.c - c) * k; return salida(d >= 0 ? 'Ahorras' : 'Pierdes', Math.abs(d), [['Cuota nueva', c], ['Cuota actual', v.c], ['Tasa actual', v.c * k > v.m ? tasaDe(v.m, v.c, k) * 1200 : 0, 'pct']], d >= 0 ? `Con el mismo plazo pagas ${$f(v.c - c)} menos por mes: <strong>${$f(d)}</strong> en total.` : 'Con esos números no conviene cambiar.'); },
    claves: [/refinanci|(pasar|cambiar).*(prestamo|credito|banco)|unificar deuda|compra de deuda/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1], k: h.meses })
  });

  T({
    id: 'adelantar-cuotas', prioridad: 20, titulo: 'Adelantar pagos de un préstamo', tituloCorto: 'Adelantar cuotas', corto: 'Cuánto interés te ahorras.',
    desc: 'Si te sobró dinero, por ejemplo de un décimo o de las utilidades, mira cuánto ahorras si lo pones en tu préstamo.',
    fuentes: [F.bce], ayuda: 'El pago extra baja la deuda y se mantiene la misma cuota, así que terminas antes. Avisa en el banco que quieres acortar el plazo y no bajar la cuota.',
    campos: [din('m', 'Saldo que debes', 6000), pct('t', 'Tasa por año', D.tasa.consumo[1]), num('k', 'Cuotas que faltan', 24, 'cuotas'), din('x', 'Pago extra', 700)],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && k) || v.x >= v.m) return error('Revisa los datos: el pago extra tiene que ser menor que la deuda.'); const i = mensual(v.t), c = pago(v.m, i, k), s = v.m - pos(v.x), q = i ? -Math.log(1 - s * i / c) / Math.log(1 + i) : s / c, ah = c * k - (c * q + pos(v.x)), f = Math.ceil(q - 1e-6); return salida('Ahorro en intereses', ah, [['Tu cuota', c], ['Cuotas que te quedan', f, 'num'], ['Terminas antes', k - f, 'num', 'meses']], `Te ahorras <strong>${$f(ah)}</strong> y terminas ${k - f} meses antes.`); },
    claves: [/adelantar|pago extra|abonar|cancelar antes|amortizar/], desdeTexto: h => ({ m: h.montos[0], x: h.montos[1] })
  });

  const tasaQ = k => k <= 6 ? 6.5 : k <= 9 ? 7.5 : k <= 12 ? 8.5 : k <= 48 ? 11 : 12.99;
  T({
    id: 'prestamo-quirografario', prioridad: 11, titulo: 'Préstamo quirografario del BIESS', tituloCorto: 'Quirografario del BIESS', corto: 'Cuota según el plazo, hasta 60 meses.',
    desc: 'Calcula la cuota de un préstamo quirografario del BIESS y compárala con la de un banco.',
    fuentes: [F_QUI, F.bce], ayuda: `La tasa sube con el plazo: 6,5% hasta 6 meses, 7,5% hasta 9, 8,5% hasta 12 y 12,99% de 49 a 60. Para los plazos de 13 a 48 meses usamos 11% como referencia: el valor exacto lo ves en el simulador del BIESS. Puedes escribir otra tasa. El máximo son 80 salarios básicos (${$f(D.sbu * 80)}) y depende de tus fondos de reserva, cesantía y capacidad de pago.`,
    campos: [din('m', 'Monto', 4000), num('k', 'Plazo', 24, 'meses'), pct('t', 'Tasa (vacío: la del plazo)', '')],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && k)) return error('Completa el monto y el plazo.'); if (k > 60) return error('El plazo máximo es de 60 meses.'); if (v.m > D.sbu * 80) return error(`El máximo es de ${$f(D.sbu * 80)}.`); const t = v.t > 0 ? v.t : tasaQ(k), c = pago(v.m, t / 1200, k), b = pago(v.m, D.tasa.consumo[1] / 1200, k); return salida('Cuota por mes', c, [['Tasa usada', t, 'pct'], ['Total a pagar', c * k], ['Intereses', c * k - v.m], ['Cuota en un banco, al promedio', b], ['Ahorras contra el banco', (b - c) * k]], `Pagarías <strong>${$f(c)}</strong> por mes, sin el seguro de saldos.`); },
    claves: [/quirografario|biess.*(prestamo|consumo)|prestamo.*(biess|iess)/], desdeTexto: plata
  });

  const H = { cc: ['CrediCasa', 2.99], pr: ['Vivienda preferencial', 6.99], o: ['Otros planes de vivienda', 8.74], mi: ['Migrantes', 7], te: ['Terreno y construcción', 8.74] };
  T({
    id: 'credito-biess', prioridad: 12, titulo: 'Crédito hipotecario del BIESS', tituloCorto: 'Hipotecario del BIESS', corto: 'CrediCasa desde 2,99% y otros planes.',
    desc: 'Calcula la cuota de un crédito hipotecario del BIESS según el plan y el plazo, y cuánto tienes que ganar.',
    fuentes: [F_CASA, F_BIESS], ayuda: `CrediCasa presta hasta 65.000 dólares a 30 años al 2,99%, para la primera vivienda de quienes ganan hasta 3,17 salarios básicos (${$f(D.sbu * 3.17)}). Las tasas de los demás planes son de referencia: en 2026 se movieron entre 5,99% y 9,10% según el valor de la vivienda y el plazo. Si el simulador del BIESS te dio otra, escríbela. La cuota no incluye seguros. El ingreso se calcula con una cuota de 40%.`,
    campos: [din('m', 'Monto del crédito', 60000), op('t', 'Plan', 'cc', Object.entries(H).map(([k, x]) => [k, `${x[0]} (${n(x[1])}%)`])), pct('r', 'Tu tasa (vacío: la del plan)', ''), num('y', 'Plazo', 25, 'años')],
    calcular(v) { const N = entero(v.y) * 12, l = H[v.t][0], t = v.r > 0 ? v.r : H[v.t][1]; if (!(v.m > 0 && N)) return error('Completa el monto y el plazo.'); if (v.t === 'cc' && v.m > 65000) return error('CrediCasa presta hasta 65.000 dólares. Baja el monto o elige otro plan.'); const c = pago(v.m, t / 1200, N), b = pago(v.m, D.tasa.vivienda[1] / 1200, N); return salida('Cuota por mes', c, [['Ingreso que necesitas', c / 0.4], ['Total a pagar', c * N], ['Intereses', c * N - v.m], ['Cuota en un banco, al promedio', b]], [`Con ${l} pagarías cerca de <strong>${$f(c)}</strong> por mes, sin seguros.`, v.t === 'cc' && c / 0.4 > D.sbu * 3.17 ? 'Ojo: para esa cuota tendrías que ganar más de lo que permite CrediCasa.' : ''], { barra: [['Crédito', v.m, COR.a], ['Intereses', c * N - v.m, COR.b]] }); },
    claves: [/hipotecario|credicasa|biess|casa propia/], desdeTexto: h => ({ m: primero(h), y: h.anios })
  });

  T({
    id: 'credito-vivienda-vip-vis', prioridad: 11, titulo: 'Crédito Miti-Miti para vivienda VIS y VIP', tituloCorto: 'Crédito Miti-Miti', corto: 'Entrada de 5% y tasa de 4,99%.',
    desc: 'Calcula la entrada y la cuota de una vivienda de interés social o público con la tasa subsidiada.',
    fuentes: [F_MITI, { t: 'Primicias: tasa y precios del crédito Miti-Miti', url: 'https://www.primicias.ec/economia/credito-miti-casas-vis-vip-tasa-interes-subsidiada-precio-140290/' }], ayuda: `Es para una vivienda nueva de hasta 229 salarios básicos: ${$f(D.sbu * 229)} en 2027. Hasta 178 (${$f(D.sbu * 178)}) es de interés social (VIS) y desde ahí, de interés público (VIP). La entrada mínima es 5% y la tasa llega a 4,99% por año. La casa tiene que estar en un proyecto calificado.`,
    campos: [din('p', 'Precio de la vivienda', 80000), pct('e', 'Entrada', 5), num('y', 'Plazo', 25, 'años')],
    calcular(v) { const N = entero(v.y) * 12; if (!(v.p > 0 && N)) return error('Completa el precio y el plazo.'); const s = v.p / D.sbu; if (s > 229) return error(`El precio pasa el máximo de ${$f(D.sbu * 229)}: corresponde un crédito de vivienda común.`); const e = v.p * pos(v.e) / 100, m = v.p - e, c = pago(m, 4.99 / 1200, N), b = pago(m, D.tasa.vivienda[1] / 1200, N); return salida('Cuota por mes', c, [['Entrada', e], ['Crédito', m], ['Tipo de vivienda', s <= 178 ? 'Interés social (VIS)' : 'Interés público (VIP)', 'texto'], ['Ingreso de referencia, con cuota de 40%', c / 0.4], ['Cuota sin subsidio', b], ['Ahorro en todo el plazo', (b - c) * N]], [pos(v.e) < 5 ? 'La entrada mínima es de 5%.' : '', `Necesitas <strong>${$f(e)}</strong> de entrada y pagas ${$f(c)} por mes, sin seguros.`]); },
    claves: [/miti|\bvis\b|\bvip\b|vivienda|interes social/], desdeTexto: h => ({ p: primero(h), y: h.anios })
  });

  T({
    id: 'cuanto-me-prestan', prioridad: 13, titulo: 'Cuánto te prestan para tu casa', corto: 'Según lo que gana tu familia.',
    desc: 'Con el ingreso de tu familia, mira qué cuota puedes pagar y qué monto te prestarían con cada tasa.',
    fuentes: [F.bce, F_CASA], ayuda: 'Calcula una cuota de hasta 40% de lo que te queda después de otras deudas. Cada institución usa su propia regla: algunas prestan menos. Las tasas son las de CrediCasa, el crédito Miti-Miti y el promedio de los bancos.',
    campos: [din('m', 'Ingreso familiar por mes', 1400), din('o', 'Otras cuotas que pagas', 0), num('y', 'Plazo', 25, 'años')],
    calcular(v) { const N = entero(v.y) * 12; if (!(v.m > 0 && N)) return error('Completa el ingreso y el plazo.'); const c = pos(v.m * 0.4 - pos(v.o)), f = t => c / pago(1, t / 1200, N), k = v.m <= D.sbu * 3.17; return salida('En un banco, hasta', f(D.tasa.vivienda[1]), [['Cuota máxima', c], ['Con el crédito Miti-Miti', f(4.99)], k && ['Con CrediCasa', Math.min(65000, f(2.99))]], `Podrías pedir cerca de <strong>${$f(f(D.tasa.vivienda[1]))}</strong>. ${k ? '' : 'Con ese ingreso no entras en CrediCasa.'}`); },
    claves: [/cuanto me prestan|capacidad de pago/], desdeTexto: h => ({ m: primero(h), y: h.anios })
  });

  T({
    id: 'microcredito', prioridad: 14, titulo: 'Calculadora de microcrédito', tituloCorto: 'Microcrédito', corto: 'Las tasas son más altas que en consumo.',
    desc: 'Calcula la cuota de un microcrédito para tu negocio con la tasa promedio y la máxima de cada segmento.',
    fuentes: [F.bce], ayuda: `En diciembre de 2026 el máximo es ${n(D.tasa.minorista[0])}% para el minorista, ${n(D.tasa.simple[0])}% para el de acumulación simple y ${n(D.tasa.ampliada[0])}% para el de acumulación ampliada. El segmento depende de tus ventas y del saldo que debes. Compara siempre dos o tres cooperativas.`,
    campos: [din('m', 'Monto', 3000), op('q', 'Segmento', 'simple', TIPOS.filter(x => /Micro/.test(x[1]))), num('k', 'Cuotas', 18, 'cuotas')],
    calcular(v) { const k = entero(v.k), [a, b] = D.tasa[v.q]; if (!(v.m > 0 && k)) return error('Completa el monto y las cuotas.'); const c = pago(v.m, b / 1200, k), d = pago(v.m, a / 1200, k); return salida('Cuota con la tasa promedio', c, [['Cuota con la tasa máxima', d], ['Total con la promedio', c * k], ['Total con la máxima', d * k], ['Diferencia por comparar', (d - c) * k]], `Buscar una buena tasa te ahorra hasta <strong>${$f((d - c) * k)}</strong>.`); },
    claves: [/microcredito/], desdeTexto: h => ({ m: primero(h), k: h.meses })
  });

  T({
    id: 'credito-educativo', prioridad: 18, titulo: 'Crédito para estudiar', tituloCorto: 'Crédito educativo', corto: 'Con meses de gracia mientras estudias.',
    desc: 'Calcula la cuota de un crédito educativo contando los meses en que todavía no pagas porque estás estudiando.',
    fuentes: [F.bce], ayuda: `El promedio de los créditos educativos es ${n(D.tasa.educativo[1])}% por año y el máximo ${n(D.tasa.educativo[0])}% en diciembre de 2026. Suponemos que los intereses de los meses de gracia se suman a la deuda.`,
    campos: [din('m', 'Monto', 8000), pct('t', 'Tasa por año', D.tasa.educativo[1]), num('g', 'Meses de gracia', 24, 'meses'), num('k', 'Cuotas', 60, 'cuotas')],
    calcular(v) { const k = entero(v.k), i = mensual(v.t); if (!(v.m > 0 && k)) return error('Completa el monto y las cuotas.'); const s = v.m * (1 + i * entero(v.g)), c = pago(s, i, k); return salida('Cuota por mes', c, [['Deuda al empezar a pagar', s], ['Total a pagar', c * k], ['Intereses', c * k - v.m]], [`Después de la gracia pagas <strong>${$f(c)}</strong> por mes.`, veredicto(pos(v.t), D.tasa.educativo[0])]); },
    claves: [/educativ|estudi/], desdeTexto: plata
  });

  /* ---------- Ahorro ---------- */
  const tasaPlazo = d => D.plazo.find(([h]) => d <= h)[1];
  T({
    id: 'plazo-fijo', prioridad: 12, titulo: 'Depósito a plazo o póliza: cuánto ganas', tituloCorto: 'Depósito a plazo', corto: 'Interés, retención e inflación.',
    desc: 'Calcula cuánto te rinde una póliza o depósito a plazo fijo en Ecuador, con la retención y la inflación.',
    fuentes: [F.bce, F.inec, F.retencion], ayuda: `Usa las tasas promedio de diciembre de 2026: ${n(D.plazo[0][1])}% a 60 días, ${n(D.plazo[3][1])}% a 180, ${n(D.plazo[4][1])}% a 360 y ${n(D.plazo[5][1])}% a más de un año. Las cooperativas suelen pagar más. A menos de 180 días te retienen 3% del interés; desde ahí no hay retención. Puedes escribir la tasa que te ofrecen.`,
    campos: [din('m', 'Monto', 5000), num('d', 'Plazo', 365, 'días'), pct('t', 'Tasa por año (vacío: el promedio)', '')],
    calcular(v) { if (!(v.m > 0 && v.d > 0)) return error('Completa el monto y el plazo.'); const t = v.t > 0 ? v.t : tasaPlazo(v.d), g = v.m * t / 100 * v.d / 360, r = v.d < 180 ? g * 0.03 : 0, i = v.m * D.inflacion / 100 * v.d / 365; return salida('Interés que ganas', g - r, [['Tasa usada', t, 'pct'], ['Retención', r], ['Recibes al final', v.m + g - r], ['Lo que se come la inflación', i], ['Ganancia real', g - r - i]], [`Ganas <strong>${$f(g - r)}</strong> en ${n(v.d)} días.`, v.m > D.cosede ? `Pasas el seguro de depósitos (${$f(D.cosede)} por persona y por entidad): reparte en más de una.` : '']); },
    claves: [/plazo fijo|poliza|deposito|invertir|cuanto rinde/], desdeTexto: h => ({ m: primero(h), d: h.dias || (h.meses ? h.meses * 30 : h.anios ? h.anios * 360 : undefined), t: h.pct })
  });

  T({
    id: 'seguro-de-depositos', prioridad: 17, titulo: 'Cuánto de tu ahorro está asegurado', tituloCorto: 'Seguro de depósitos', corto: 'Hasta 32.000 dólares por entidad.',
    desc: 'Mira cuánto te devuelve la COSEDE si cierra tu banco o cooperativa y en cuántas entidades te conviene repartir.',
    fuentes: [F.cosede], ayuda: `La COSEDE cubre hasta ${$f(D.cosede)} por persona en cada banco y en las cooperativas más grandes. En las cooperativas chicas la cobertura puede ser menor: pregunta a qué segmento pertenece la tuya. Se suman todas tus cuentas en la misma entidad.`,
    campos: [din('m', 'Total que tienes en una entidad', 45000)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const g = Math.min(D.cosede, v.m), k = Math.ceil(v.m / D.cosede); return salida('Asegurado', g, [['Sin seguro', v.m - g], ['Entidades para cubrir todo', k, 'num']], v.m > g ? `Te quedan <strong>${$f(v.m - g)}</strong> sin cubrir. Repartiendo en ${k} entidades queda todo asegurado.` : 'Todo tu dinero está cubierto.'); },
    claves: [/cosede|seguro de deposito|(banco|cooperativa).*(cierra|quiebra)/], desdeTexto: conM
  });

  T({
    id: 'inflacion', prioridad: 19, titulo: 'Cuánto pierde tu dinero con la inflación', tituloCorto: 'Inflación', corto: 'Lo que costará lo mismo en unos años.',
    desc: 'Mira cuánto costará dentro de unos años lo que hoy pagas y cuánto pierde el dinero guardado en casa.',
    fuentes: [F.inec], ayuda: `En noviembre de 2026 la inflación anual fue de ${n(D.inflacion)}% y la del mes, de ${n(D.inflacionMes)}%. Aunque Ecuador usa el dólar, los precios internos tienen su propia inflación.`,
    campos: [din('m', 'Monto de hoy', 1000), pct('i', 'Inflación por año', D.inflacion), num('y', 'Años', 5, 'años')],
    calcular(v) { if (!(v.m > 0 && v.y > 0)) return error('Completa el monto y los años.'); const k = Math.pow(1 + (v.i || 0) / 100, v.y); return salida('Lo mismo costará', v.m * k, [['Suba total', (k - 1) * 100, 'pct'], ['Guardado sin rendir, alcanzará para', v.m / k], ['Poder de compra que pierdes', v.m - v.m / k]], `En ${n(v.y)} años tus ${$f(v.m)} comprarán lo que hoy compras con <strong>${$f(v.m / k)}</strong>.`); },
    claves: [/inflacion|poder (de compra|adquisitivo)/], desdeTexto: h => ({ m: primero(h), y: h.anios, i: h.pct })
  });

  T({
    id: 'presupuesto-del-mes', prioridad: 21, titulo: 'Cómo repartir el sueldo del mes', tituloCorto: 'Presupuesto del mes', corto: 'Gastos, gustos y ahorro.',
    desc: 'Reparte tu sueldo entre lo necesario, los gustos y el ahorro, y mira cuánto tardas en juntar un fondo de emergencia.',
    fuentes: [F.iess, F.inec], ayuda: `Una guía conocida es 50% para lo necesario, 30% para gustos y 20% para ahorrar o pagar deudas. Con un sueldo cerca del básico, lo necesario se lleva más: la canasta básica de una familia costaba ${$f(D.canasta)} en noviembre de 2026. El fondo de referencia cubre tres meses de gastos.`,
    campos: [din('m', 'Sueldo por mes, antes del IESS', 900), pct('a', 'Para lo necesario', 60), pct('b', 'Para gustos', 25)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe tu sueldo.'); const l = v.m * (1 - D.iess / 100), a = l * pos(v.a) / 100, b = l * pos(v.b) / 100, c = l - a - b; if (c < -0.001) return error('Los porcentajes suman más de 100.'); return salida('Para ahorrar por mes', pos(c), [['Recibes', l], ['Lo necesario', a], ['Gustos', b], ['Fondo de emergencia', a * 3], c > 0.01 && ['Lo juntas en', Math.ceil(a * 3 / c), 'num', 'meses']], `De ${$f(l)} que recibes, separa <strong>${$f(pos(c))}</strong> apenas te depositan.`, { barra: [['Necesario', a, COR.a], ['Gustos', b, COR.c], ['Ahorro', pos(c), COR.d]] }); },
    claves: [/presupuesto|repartir.*sueldo|50.*30.*20/], desdeTexto: conM
  });
})();
