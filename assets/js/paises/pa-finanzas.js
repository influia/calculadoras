/* Panamá: préstamos, vivienda y ahorro. No hay conversor de dólar: el balboa vale un dólar */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pa.util;
  const { $f, n, D, F, entero, pos, pago, mensual, tasaDe, alAnio, neto, error, salida, R, din, pct, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'finanzas' }, d));
  const conM = h => ({ m: primero(h) }), plata = h => ({ m: primero(h), k: h.meses, t: h.pct });
  const promedio = `Según la Superintendencia de Bancos, en junio de 2026 los préstamos personales promediaban ${n(D.tasa.personal)}% por año, los de auto ${n(D.tasa.auto)}%, los de vivienda ${n(D.tasa.vivienda)}% y las tarjetas ${n(D.tasa.tarjeta)}%.`;

  T({
    id: 'prestamo-personal', prioridad: 8, titulo: 'Calculadora de préstamo personal', tituloCorto: 'Préstamo personal', corto: 'Letra con comisión, FECI y seguro.',
    desc: 'Calcula la letra de un préstamo personal en Panamá con la comisión de cierre, el FECI y el seguro, y mira el costo real.',
    fuentes: [F.bancos, F.feci], ayuda: `${promedio} A la tasa se le suma el FECI, un recargo de 1% por año en los préstamos personales de más de B/. 5,000; los jubilados no lo pagan. La comisión de cierre cambia mucho: en un banco va de 4.5% a 11.5% según dónde trabajas. Aquí se suma a la deuda.`,
    campos: [din('m', 'Dinero que necesitas', 6000), pct('t', 'Tasa por año', D.tasa.personal), num('k', 'Plazo', 48, 'meses'), pct('c', 'Comisión de cierre', 6), din('s', 'Seguro por mes', 5), siNo('j', '¿Eres jubilado?')],
    calcular(v) {
      const k = entero(v.k); if (!(v.m > 0 && k)) return error('Completa el monto y el plazo.'); const M = v.m * (1 + pos(v.c) / 100), f = M > 5000 && v.j !== 'si' ? 1 : 0, c = pago(M, mensual(pos(v.t) + f), k) + pos(v.s), t = c * k;
      return salida('Letra por mes', c, [['Total a pagar', t], ['Comisión de cierre', M - v.m], ['Intereses, FECI y seguro', t - M], ['FECI', f ? '1% por año' : 'No paga', 'texto'], ['Costo real por año', alAnio(tasaDe(v.m, c, k)), 'pct']], [`Pagas <strong>${$f(c)}</strong> por mes, o ${$f(c / 2)} por quincena.`, `Por cada B/. 100 que recibes devuelves ${$f(t / v.m * 100)}.`], { barra: [['Recibes', v.m, COR.a], ['Comisión', M - v.m, COR.c], ['Intereses y seguro', t - M, COR.b]] });
    },
    claves: [/prestamo|credito|letra|cuota/], desdeTexto: plata
  });

  T({
    id: 'prestamo-de-auto', prioridad: 10, titulo: 'Calculadora de préstamo de auto', tituloCorto: 'Préstamo de auto', corto: 'Letra, abono y seguro.',
    desc: 'Calcula la letra de un carro financiado en Panamá con el abono, el FECI y el seguro completo.',
    fuentes: [F.bancos, F.feci], ayuda: `${promedio} Si te cobran el FECI, súmale 1% a la tasa. El seguro completo es obligatorio mientras debas: pide el precio antes de firmar, porque pesa casi tanto como los intereses.`,
    campos: [din('p', 'Precio del carro', 18000), pct('e', 'Abono', 10), pct('t', 'Tasa por año', D.tasa.auto), num('k', 'Plazo', 84, 'meses'), din('s', 'Seguro por mes', 65)],
    calcular(v) { const k = entero(v.k), m = v.p * (1 - pos(v.e) / 100); if (!(v.p > 0 && k && m > 0)) return error('Completa el precio y el plazo.'); const c = pago(m, mensual(v.t), k), s = pos(v.s); return salida('Letra con seguro', c + s, [['Letra sola', c], ['Abono', v.p - m], ['Intereses', c * k - m], ['Total del carro, con seguro', v.p - m + (c + s) * k], ['Salario recomendado', (c + s) / 0.2]], `Pagas <strong>${$f(c + s)}</strong> por mes durante ${n(k / 12, 1)} años.`, { barra: [['Carro', v.p, COR.a], ['Intereses', c * k - m, COR.b], ['Seguro', s * k, COR.c]] }); },
    claves: [/(prestamo|letra|financ|credito).*(auto|carro)|(auto|carro).*(cuota|letra|financ)/], desdeTexto: h => ({ p: primero(h), k: h.meses })
  });

  T({
    id: 'tasa-escondida', prioridad: 13, titulo: 'Descubre la tasa de tu financiera', tituloCorto: 'Tasa escondida', corto: 'La tasa real de tus letras.',
    desc: 'Pon lo que recibiste y lo que pagas por mes o quincena y descubre qué tasa te cobra de verdad una financiera o una casa de préstamos.',
    fuentes: [F.bancos], ayuda: `Saca la tasa que esconden tus letras: con la comisión y los seguros adentro. ${promedio} Muchas letras se descuentan por quincena: elige la opción correcta.`,
    campos: [din('m', 'Dinero que recibiste en la mano', 1000), din('c', 'Lo que pagas cada vez', 62), num('k', 'Cantidad de pagos', 24, 'pagos'), op('q', 'Pagas cada', '24', [['12', 'Mes'], ['24', 'Quincena'], ['52', 'Semana']])],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && v.c > 0 && k)) return error('Completa los datos.'); if (v.c * k <= v.m) return error('Los pagos suman menos que lo que recibiste.'); const t = tasaDe(v.m, v.c, k) * v.q * 100; return salida('Tasa por año', t, [['Total que devuelves', v.c * k], ['Pagas de más', v.c * k - v.m], ['Promedio de los bancos', D.tasa.personal, 'pct'], ['Con esa tasa pagarías cada vez', pago(v.m, D.tasa.personal / 100 / v.q, k)]], t > D.tasa.tarjeta ? `Es una tasa de <strong>${n(t, 0)}%</strong>, más cara que una tarjeta de crédito.` : `Es una tasa de <strong>${n(t, 1)}%</strong> por año.`, { f: 'pct' }); },
    claves: [/financiera|tasa.*(real|escond)|usura|agiot/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1], k: h.meses })
  });

  T({
    id: 'tarjeta-de-credito', prioridad: 11, titulo: 'Deuda de tarjeta de crédito', corto: 'Cuánto tardas en pagarla.',
    desc: 'Calcula en cuántos meses terminas de pagar la tarjeta con un pago fijo y cuánto se va en intereses.',
    fuentes: [F.bancos], ayuda: `La tasa promedio de las tarjetas en Panamá era de ${n(D.tasa.tarjeta)}% por año en junio de 2026. La cuenta supone que no vuelves a usarla y no suma seguros ni recargos por atraso.`,
    campos: [din('m', 'Deuda', 2000), din('c', 'Lo que pagas por mes', 100), pct('t', 'Tasa por año', D.tasa.tarjeta)],
    calcular(v) {
      if (!(v.m > 0 && v.c > 0)) return error('Completa la deuda y el pago.'); const i = mensual(v.t), f = c => { let s = v.m, k = 0, t = 0; while (s > 0.01 && k < 1200) { const q = s * i; if (c <= q) return null; t += q; s = s + q - c; k++; } return { k, t }; }, r = f(v.c), z = f(v.c * 1.5);
      if (!r) return error(`Con ese pago no cubres los intereses del mes (${$f(v.m * i)}). La deuda crece.`);
      return salida('Terminas de pagar en', r.k, [['Intereses', r.t], ['Total que pagas', v.m + r.t], ['Pagando la mitad más por mes', z.k, 'num', 'meses'], ['Ahorrarías', r.t - z.t]], `Tardas <strong>${r.k} meses</strong> y pagas ${$f(r.t)} de intereses.`, { f: 'num', u: 'meses' });
    },
    claves: [/tarjeta/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1] })
  });

  T({
    id: 'contado-o-letras', prioridad: 15, titulo: 'Contado o a letras: cuánto pagas de más', tituloCorto: 'Contado o a letras', corto: 'Lo que cuesta el crédito de la mueblería.',
    desc: 'Compara el precio al contado con el de las letras de un almacén y mira qué interés te cobran de verdad.',
    fuentes: [F.bancos], ayuda: 'Con el precio al contado, el abono y las letras se saca la tasa por año. Fíjate si en la letra hay seguros o garantías que no pediste.',
    campos: [din('p', 'Precio al contado', 700), din('e', 'Abono', 50), din('c', 'Letra por mes', 48), num('k', 'Letras', 18, 'letras')],
    calcular(v) { const k = entero(v.k), m = v.p - pos(v.e); if (!(v.p > 0 && v.c > 0 && k && m > 0)) return error('Completa los datos.'); const t = v.c * k + pos(v.e), a = v.c * k > m ? tasaDe(m, v.c, k) * 1200 : 0; return salida('Pagas de más', t - v.p, [['Total a letras', t], ['Interés por año', a, 'pct'], ['Veces el precio', t / v.p, 'num'], ['Guardando la letra lo compras en', Math.ceil(v.p / v.c), 'num', 'meses']], t > v.p + 0.01 ? `A letras pagas <strong>${$f(t - v.p)}</strong> más, un ${n((t / v.p - 1) * 100, 0)}% sobre el contado.` : 'Las letras no tienen recargo: si puedes pagarlas, convienen.'); },
    claves: [/contado|muebleria|a letras|electrodomestico.*(cuota|letra)/], desdeTexto: h => ({ p: h.montos[0], c: h.montos[1], k: h.meses })
  });

  T({
    id: 'consolidar-deudas', prioridad: 14, titulo: 'Consolidar tus deudas en un solo préstamo', tituloCorto: 'Consolidar deudas', corto: 'Si conviene juntar tarjetas y letras.',
    desc: 'Compara seguir pagando tus deudas por separado con juntarlas en un préstamo nuevo, contando la comisión de cierre.',
    fuentes: [F.bancos, F.feci], ayuda: 'El préstamo nuevo paga el saldo de todas y la comisión. Una letra más baja no siempre es ahorro: si el plazo es más largo puedes pagar más en total. Pregunta también si tu deuda actual tiene multa por cancelar antes: en un banco es 3% los primeros cinco años.',
    campos: [din('m', 'Lo que debes en total', 7000), din('c', 'Lo que pagas hoy por mes', 380), num('k', 'Meses que te faltan, en promedio', 26, 'meses'), pct('t', 'Tasa del préstamo nuevo', 10), pct('g', 'Comisión de cierre', 6), num('q', 'Plazo del préstamo nuevo', 36, 'meses')],
    calcular(v) { const k = entero(v.k), q = entero(v.q); if (!(v.m > 0 && v.c > 0 && k && q)) return error('Completa los datos.'); const c = pago(v.m * (1 + pos(v.g) / 100), mensual(v.t), q), d = v.c * k - c * q; return salida(d >= 0 ? 'Ahorras en total' : 'Pagas de más en total', Math.abs(d), [['Letra nueva', c], ['Alivio por mes', v.c - c], ['Pagas hoy hasta terminar', v.c * k], ['Pagarías con el nuevo', c * q]], d >= 0 ? `La letra baja a <strong>${$f(c)}</strong> y además ahorras.` : `La letra baja a ${$f(c)}, pero al final pagas <strong>${$f(-d)}</strong> más por el plazo.`); },
    claves: [/consolid|refinanci|unificar|juntar.*deuda/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1], k: h.meses })
  });

  T({
    id: 'abonar-a-capital', prioridad: 18, titulo: 'Abonar a capital con el décimo', tituloCorto: 'Abonar a capital', corto: 'Cuánto interés te ahorras.',
    desc: 'Si te sobró dinero del décimo o de un bono, mira cuánto ahorras si lo pones en tu préstamo o hipoteca.',
    fuentes: [F.bancos, F.feci], ayuda: 'El pago extra baja la deuda y se mantiene la misma letra, así que terminas antes. Pide por escrito que vaya a capital. Algunos bancos cobran por abonar en los primeros años: ponlo en el costo.',
    campos: [din('m', 'Saldo que debes', 60000), pct('t', 'Tasa por año', D.tasa.vivienda), num('k', 'Meses que faltan', 240, 'meses'), din('x', 'Abono extra', 1000), pct('g', 'Costo que cobra el banco por abonar', 0)],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && k) || v.x >= v.m) return error('Revisa los datos: el abono tiene que ser menor que la deuda.'); const i = mensual(v.t), c = pago(v.m, i, k), s = v.m - pos(v.x), q = i ? -Math.log(1 - s * i / c) / Math.log(1 + i) : s / c, g = pos(v.x) * pos(v.g) / 100, ah = c * k - (c * q + pos(v.x)) - g, f = Math.ceil(q - 1e-6); return salida('Ahorro en intereses', ah, [['Tu letra', c], ['Terminas antes', k - f, 'num', 'meses'], g && ['Costo de abonar', g]], `Te ahorras <strong>${$f(ah)}</strong> y terminas ${k - f} meses antes.`); },
    claves: [/abon.*capital|adelantar|pago extra|cancelar antes/], desdeTexto: h => ({ m: h.montos[0], x: h.montos[1] })
  });

  /* ---------- Vivienda ---------- */
  T({
    id: 'interes-preferencial', prioridad: 10, titulo: 'Hipoteca con interés preferencial en Panamá', tituloCorto: 'Interés preferencial', corto: 'Letra con subsidio y cuánto sube después.',
    desc: 'Calcula la letra de una vivienda nueva de hasta B/. 120,000 con interés preferencial y cuánto sube cuando termina el subsidio.',
    fuentes: [F.preferencial, F.bancos], ayuda: 'Desde el 1 de enero de 2026 (Ley 481 de 2025) el Estado paga una parte de la tasa en la primera vivienda nueva. En Panamá y Panamá Oeste cubre hasta 5 puntos si cuesta hasta B/. 50,000 (8 años), 4.5 hasta B/. 80,000 y 4 hasta B/. 120,000 (7 años). En el resto del país, 5.5 hasta B/. 80,000 (8 años) y 4 hasta B/. 120,000 (7 años). El subsidio no puede pasar de 85% de la tasa del banco. Al terminar, la letra sube.',
    campos: [din('p', 'Precio de la vivienda', 95000), op('r', 'Dónde queda', '1', [['1', 'Panamá o Panamá Oeste'], ['2', 'Resto del país']]), pct('e', 'Abono', 5), pct('t', 'Tasa del banco', 6.25), num('y', 'Plazo', 30, 'años')],
    calcular(v) {
      const N = entero(v.y) * 12; if (!(v.p > 0 && N && v.t > 0)) return error('Completa el precio, la tasa y el plazo.'); const f = D.preferencial[v.r].find(x => v.p <= x[0]); if (!f) return error('El interés preferencial es para viviendas nuevas de hasta B/. 120,000.');
      const m = v.p * (1 - pos(v.e) / 100), s = Math.min(f[2], v.t * 0.85), c = pago(m, mensual(v.t), N), k = Math.min(f[1] * 12, N), a = m * s / 1200, i = mensual(v.t), prom = (() => { let z = m, t = 0; for (let j = 0; j < k; j++) { t += z * s / 1200; z = z * (1 + i) - c; } return t; })();
      return salida('Letra al empezar', c - a, [['Letra cuando termina el subsidio', c], ['Dura', f[1], 'num', 'años'], ['Puntos que paga el Estado', s, 'pct'], ['Tu tasa al empezar', v.t - s, 'pct'], ['Abono', v.p - m], ['Ayuda total aproximada', prom], ['Salario familiar recomendado', c / 0.35]], [`Empiezas con cerca de <strong>${$f(c - a)}</strong> por mes, sin seguros.`, `A los ${f[1]} años pasa a ${$f(c)}: pide un préstamo que puedas pagar también entonces.`], { barra: [['Pagas tú al inicio', c - a, COR.a], ['Paga el Estado al inicio', a, COR.c]] });
    },
    claves: [/preferencial|hipoteca|(casa|vivienda|apartamento).*(cuota|letra|prestamo)/], desdeTexto: h => ({ p: primero(h), y: h.anios, r: /interior|david|chiriqui|veraguas|cocle|colon|herrera|santos|bocas|darien/.test(h.texto) ? '2' : undefined })
  });

  T({
    id: 'hipoteca', prioridad: 12, titulo: 'Calculadora de hipoteca en Panamá', tituloCorto: 'Hipoteca', corto: 'Letra, FECI y total de intereses.',
    desc: 'Calcula la letra de una hipoteca común en Panamá, para vivienda usada, de más de B/. 120,000 o segunda propiedad.',
    fuentes: [F.bancos, F.feci], ayuda: `La tasa promedio de vivienda era de ${n(D.tasa.vivienda)}% en junio de 2026. La vivienda principal no paga FECI; una segunda propiedad o un local, sí: 1% por año. Suma los seguros de vida e incendio.`,
    campos: [din('p', 'Precio', 160000), pct('e', 'Abono', 10), pct('t', 'Tasa por año', D.tasa.vivienda), num('y', 'Plazo', 30, 'años'), siNo('q', '¿Es tu vivienda principal?', 'si'), din('s', 'Seguros por mes', 45)],
    calcular(v) { const N = entero(v.y) * 12, m = v.p * (1 - pos(v.e) / 100); if (!(v.p > 0 && N && m > 0)) return error('Completa el precio y el plazo.'); const f = v.q === 'si' ? 0 : 1, c = pago(m, mensual(pos(v.t) + f), N), s = pos(v.s); return salida('Letra por mes', c + s, [['Préstamo', m], ['Abono', v.p - m], ['Intereses en todo el plazo', c * N - m], ['Seguros en todo el plazo', s * N], ['Salario familiar recomendado', (c + s) / 0.35]], `Pagarías <strong>${$f(c + s)}</strong> por mes.`, { barra: [['Préstamo', m, COR.a], ['Intereses', c * N - m, COR.b], ['Seguros', s * N, COR.c]] }); },
    claves: [/hipoteca/], desdeTexto: h => ({ p: primero(h), y: h.anios })
  });

  T({
    id: 'cuanto-me-prestan', prioridad: 13, titulo: 'Cuánto te prestan para tu casa', corto: 'Según lo que gana tu familia.',
    desc: 'Con el ingreso de tu familia, mira qué letra puedes pagar y hasta qué precio de vivienda llegas.',
    fuentes: [F.bancos, F.preferencial], ayuda: 'Calcula una letra de hasta 35% del ingreso de la familia, menos lo que ya pagas de otras deudas. Cada banco usa su propia regla. Para el interés preferencial usamos la letra completa, la que queda cuando termina el subsidio.',
    campos: [din('m', 'Ingreso familiar por mes', 1800), din('o', 'Otras letras que pagas', 150), pct('t', 'Tasa por año', D.tasa.vivienda), num('y', 'Plazo', 30, 'años'), pct('e', 'Abono que puedes dar', 5)],
    calcular(v) { const N = entero(v.y) * 12; if (!(v.m > 0 && N)) return error('Completa el ingreso y el plazo.'); const c = pos(v.m * 0.35 - pos(v.o)), x = c / pago(1, mensual(v.t), N), p = x / (1 - Math.min(90, pos(v.e)) / 100); return salida('Préstamo máximo', x, [['Letra que puedes pagar', c], ['Precio de la vivienda', p], ['Abono', p - x]], [`Puedes mirar viviendas de hasta <strong>${$f(p)}</strong>.`, p <= 120000 ? 'Si es nueva, entras en el interés preferencial.' : '']); },
    claves: [/cuanto me prestan|capacidad de pago/], desdeTexto: h => ({ m: primero(h), y: h.anios })
  });

  T({
    id: 'gastos-de-cierre', prioridad: 11, titulo: 'Gastos de cierre al comprar una vivienda', tituloCorto: 'Gastos de cierre', corto: 'Abogado, registro, avalúo y timbres.',
    desc: 'Calcula cuánto tienes que tener además del abono para comprar una vivienda en Panamá.',
    fuentes: [F.feci, F.kpmg], ayuda: 'Los gastos de Registro Público se calculan con B/. 3 por cada B/. 1,000 más B/. 10, una vez por la compra y otra por la hipoteca. Los timbres son B/. 0.10 por cada B/. 100 del préstamo. El abogado cobra desde 1% del precio y el avalúo cuesta entre B/. 160 y 630. El impuesto de transferencia lo paga quien vende. Pide la proforma: son valores de referencia.',
    campos: [din('p', 'Precio', 110000), pct('e', 'Abono', 5), pct('a', 'Abogado', 1), din('v', 'Avalúo', 250), din('c', 'Comisión del banco', 150)],
    calcular(v) { if (!(v.p > 0)) return error('Escribe el precio.'); const m = v.p * (1 - pos(v.e) / 100), ab = v.p * pos(v.a) / 100, r = v.p * 0.003 + 10 + (m > 0 ? m * 0.003 + 10 : 0), t = m / 1000, o = pos(v.v) + pos(v.c), g = ab + r + t + o; return salida('Gastos de cierre', g, [['Abogado', ab], ['Registro Público', r], ['Timbres', t], ['Avalúo y banco', o], ['Abono', v.p - m], ['Efectivo que necesitas', g + v.p - m]], `Ten listos <strong>${$f(g + v.p - m)}</strong> entre abono y gastos.`, { barra: [['Abono', v.p - m, COR.a], ['Abogado', ab, COR.b], ['Registro y timbres', r + t, COR.c], ['Avalúo y banco', o, COR.d]] }); },
    claves: [/gastos de cierre|escritura|registro publico|comprar.*(casa|apartamento|vivienda)/], desdeTexto: h => ({ p: primero(h) })
  });

  /* ---------- Ahorro ---------- */
  T({
    id: 'plazo-fijo', prioridad: 12, titulo: 'Plazo fijo en Panamá: cuánto ganas', tituloCorto: 'Plazo fijo', corto: 'Interés e inflación.',
    desc: 'Calcula cuánto te rinde un plazo fijo en un banco de Panamá y si le ganas a la inflación.',
    fuentes: [F.bancos, F.inec], ayuda: `En junio de 2026 los bancos pagaban en promedio ${n(D.plazo[6])}% por año a seis meses y ${n(D.plazo[12])}% a un año. Los intereses de cuentas y plazos fijos en bancos de Panamá no pagan renta. En Panamá no hay un seguro estatal de depósitos: mira la solidez del banco y reparte si el monto es grande.`,
    campos: [din('m', 'Monto', 5000), num('k', 'Plazo', 12, 'meses'), pct('t', 'Tasa por año', D.plazo[12])],
    calcular(v) { if (!(v.m > 0 && v.k > 0)) return error('Completa el monto y el plazo.'); const g = v.m * pos(v.t) / 100 * v.k / 12, i = v.m * D.inflacion / 100 * v.k / 12; return salida('Interés que ganas', g, [['Recibes al final', v.m + g], ['Lo que se come la inflación', i], ['Ganancia real', g - i], ['Por mes', g / v.k]], `Ganas <strong>${$f(g)}</strong> en ${n(v.k)} meses.`); },
    claves: [/plazo fijo|deposito|invertir|cuanto rinde/], desdeTexto: h => ({ m: primero(h), k: h.meses || (h.anios ? h.anios * 12 : undefined), t: h.pct })
  });

  T({
    id: 'ahorro-de-navidad', prioridad: 17, titulo: 'Cuenta de Navidad: cuánto juntas', tituloCorto: 'Ahorro de Navidad', corto: 'Ahorro por semana hasta diciembre.',
    desc: 'Calcula cuánto juntas para diciembre ahorrando una cantidad fija por semana, quincena o mes.',
    fuentes: [F.bancos], ayuda: 'Es el ahorro clásico de Navidad, que se retira en diciembre. Muchos bancos regalan la última cuota o pagan un interés: pregunta en el tuyo. Aquí el interés es un ejemplo.',
    campos: [din('m', 'Ahorro cada vez', 10), op('q', 'Ahorras cada', '52', [['52', 'Semana'], ['24', 'Quincena'], ['12', 'Mes']]), num('k', 'Veces hasta diciembre', 48), pct('t', 'Interés por año', 2)],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && k)) return error('Completa el ahorro y las veces.'); const i = pos(v.t) / 100 / v.q, f = i ? v.m * (Math.pow(1 + i, k) - 1) / i : v.m * k; return salida('Juntas', f, [['Pusiste', v.m * k], ['Interés', f - v.m * k]], `Llegas a diciembre con <strong>${$f(f)}</strong>.`); },
    claves: [/ahorro.*navid|cuenta de navidad/], desdeTexto: conM
  });

  T({
    id: 'inflacion', prioridad: 18, titulo: 'Cuánto pierde tu dinero con la inflación', tituloCorto: 'Inflación', corto: 'Lo que costará lo mismo en unos años.',
    desc: 'Mira cuánto costará dentro de unos años lo que hoy pagas y cuánto pierde el dinero guardado en casa.',
    fuentes: [F.inec], ayuda: `En noviembre de 2026 los precios estaban ${n(D.inflacion)}% más altos que un año antes, según el INEC. En ese mes bajaron ${n(-D.inflacionMes)}%.`,
    campos: [din('m', 'Monto de hoy', 1000), pct('i', 'Inflación por año', D.inflacion), num('y', 'Años', 5, 'años')],
    calcular(v) { if (!(v.m > 0 && v.y > 0)) return error('Completa el monto y los años.'); const k = Math.pow(1 + (v.i || 0) / 100, v.y); return salida('Lo mismo costará', v.m * k, [['Suba total', (k - 1) * 100, 'pct'], ['Guardado sin rendir, alcanzará para', v.m / k], ['Poder de compra que pierdes', v.m - v.m / k]], `En ${n(v.y)} años tus ${$f(v.m)} comprarán lo que hoy compras con <strong>${$f(v.m / k)}</strong>.`); },
    claves: [/inflacion|poder (de compra|adquisitivo)/], desdeTexto: h => ({ m: primero(h), y: h.anios, i: h.pct })
  });

  T({
    id: 'presupuesto-del-mes', prioridad: 19, titulo: 'Cómo repartir tu salario', tituloCorto: 'Presupuesto del mes', corto: 'Gastos, gustos y ahorro por quincena.',
    desc: 'Reparte tu salario entre lo necesario, los gustos y el ahorro, por mes y por quincena, y mira cuánto tardas en juntar un fondo de emergencia.',
    fuentes: [F.css, F.acodeco], ayuda: `Una guía conocida es 50% para lo necesario, 30% para gustos y 20% para ahorrar o pagar deudas. Para comparar: la canasta básica de alimentos de una familia costaba ${$f(D.canasta.super)} en los supermercados más baratos en diciembre de 2026, según Acodeco. El fondo de referencia cubre tres meses de gastos.`,
    campos: [din('m', 'Salario por mes, antes de descuentos', 1200), pct('a', 'Para lo necesario', 60), pct('b', 'Para gustos', 25)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe tu salario.'); const l = neto(v.m).x, a = l * pos(v.a) / 100, b = l * pos(v.b) / 100, c = l - a - b; if (c < -0.001) return error('Los porcentajes suman más de 100.'); return salida('Para ahorrar por mes', pos(c), [['Recibes', l], ['Lo necesario', a], ['Gustos', b], ['Ahorro por quincena', pos(c) / 2], ['Fondo de emergencia', a * 3], c > 0.01 && ['Lo juntas en', Math.ceil(a * 3 / c), 'num', 'meses']], `De ${$f(l)} que recibes, separa <strong>${$f(pos(c) / 2)}</strong> apenas cobras cada quincena.`, { barra: [['Necesario', a, COR.a], ['Gustos', b, COR.c], ['Ahorro', pos(c), COR.d]] }); },
    claves: [/presupuesto|repartir.*(sueldo|salario)|50.*30.*20/], desdeTexto: conM
  });
})();
