/* El Salvador: préstamos, vivienda, ahorro y remesas. No hay conversor de dólar: es la moneda del país */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.sv.util;
  const { $f, n, D, F, entero, pos, planilla, pago, mensual, tasaDe, alAnio, error, salida, R, din, pct, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'finanzas' }, d));
  const plata = h => ({ m: primero(h), k: h.meses, t: h.pct });
  const USURA = 'La Ley contra la Usura fija una tasa máxima según el monto y el tipo de crédito, y se actualiza cada seis meses: búscala en la Superintendencia del Sistema Financiero.';

  T({
    id: 'prestamo-personal', prioridad: 8, titulo: 'Calculadora de préstamo personal', tituloCorto: 'Préstamo personal', corto: 'Cuota, seguro y comisión.',
    desc: 'Calcula la cuota de un préstamo de consumo en El Salvador y su costo real con comisión y seguro.',
    fuentes: [F.ssf], ayuda: `Compara siempre la tasa efectiva, que junta interés, comisión y seguro. En mayo de 2026 los bancos publicaban préstamos de consumo a un año cerca de 25% nominal como tasa de referencia, y suelen bajarla según tu historial. ${USURA}`,
    campos: [din('m', 'Monto', 3000), pct('t', 'Tasa por año', 20), num('k', 'Cuotas', 24, 'cuotas'), din('s', 'Seguro y otros por mes', 3), pct('c', 'Comisión por desembolso', 3)],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && k)) return error('Completa el monto y las cuotas.'); const c = pago(v.m, mensual(v.t), k) + pos(v.s), t = c * k, co = v.m * pos(v.c) / 100; return salida('Cuota por mes', c, [['Total a pagar', t], ['Intereses y seguro', t - v.m], co && ['Comisión que te descuentan', co], ['Recibes en tu cuenta', v.m - co], ['Costo real por año', alAnio(tasaDe(v.m - co, c, k)), 'pct']], `Pagas <strong>${$f(c)}</strong> por mes. Por cada 100 dólares que pides devuelves ${$f(t / v.m * 100)}.`, { barra: [['Préstamo', v.m, COR.a], ['Intereses y seguro', t - v.m, COR.b], ['Comisión', co, COR.c]] }); },
    claves: [/prestamo|credito|cuota/], desdeTexto: plata
  });

  T({
    id: 'tasa-de-un-prestamo', prioridad: 13, titulo: 'Qué tasa te cobran de verdad', tituloCorto: 'Tasa real de un préstamo', corto: 'Descubre el interés escondido en la cuota.',
    desc: 'Pon lo que te prestaron y lo que pagas por mes y mira la tasa anual, también con prestamistas.',
    fuentes: [F.ssf], ayuda: `Saca la tasa por año que esconden tus cuotas. Un 10% por mes suena poco, pero es 120% por año. ${USURA}`,
    campos: [din('m', 'Dinero que recibiste', 500), din('c', 'Cuota por mes', 60), num('k', 'Cuotas', 12, 'cuotas')],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && v.c > 0 && k)) return error('Completa los datos.'); if (v.c * k <= v.m) return error('Las cuotas suman menos que lo que te prestaron.'); const i = tasaDe(v.m, v.c, k); return salida('Tasa por año', i * 1200, [['Tasa por mes', i * 100, 'pct'], ['Tasa efectiva, con interés sobre interés', alAnio(i), 'pct'], ['Total que devuelves', v.c * k], ['Pagas de más', v.c * k - v.m], ['La misma deuda al 25% por año', pago(v.m, 25 / 1200, k)]], `Te cobran <strong>${n(i * 1200, 1)}%</strong> por año. Compárala con lo que ofrece un banco o una caja de crédito.`, { f: 'pct' }); },
    claves: [/usura|prestamista|tasa.*(cobran|real|maxima)/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1], k: h.meses })
  });

  T({
    id: 'contado-o-cuotas', prioridad: 10, titulo: 'Contado o a plazos: cuánto pagas de más', tituloCorto: 'Contado o a plazos', corto: 'El interés que esconde la cuota.',
    desc: 'Compara el precio al contado con el de las cuotas de un almacén y mira qué interés te cobran.',
    fuentes: [F.ssf], ayuda: 'Con el precio al contado, la prima y las cuotas se saca la tasa por año. Fíjate si en la cuota hay seguros o garantías que no pediste.',
    campos: [din('p', 'Precio al contado', 500), din('e', 'Prima', 0), din('c', 'Cuota', 40), num('k', 'Cuotas', 18, 'cuotas')],
    calcular(v) { const k = entero(v.k), m = v.p - pos(v.e); if (!(v.p > 0 && v.c > 0 && k && m > 0)) return error('Completa los datos.'); const t = v.c * k + pos(v.e), a = v.c * k > m ? tasaDe(m, v.c, k) * 1200 : 0; return salida('Pagas de más', t - v.p, [['Total a plazos', t], ['Interés por año', a, 'pct'], ['Veces el precio', t / v.p, 'num'], ['Guardando la cuota lo compras en', Math.ceil(v.p / v.c), 'num', 'meses']], t > v.p + 0.01 ? `A plazos pagas <strong>${$f(t - v.p)}</strong> más, un ${n((t / v.p - 1) * 100, 0)}% sobre el contado.` : 'Las cuotas no tienen recargo: si puedes pagarlas, convienen.'); },
    claves: [/contado|a plazos|electrodomestico/], desdeTexto: h => ({ p: h.montos[0], c: h.montos[1], k: h.meses })
  });

  T({
    id: 'tarjeta-de-credito', prioridad: 12, titulo: 'Deuda de tarjeta de crédito', corto: 'Cuánto tardas en pagarla.',
    desc: 'Calcula en cuántos meses terminas de pagar la tarjeta con un pago fijo y cuánto se va en intereses.',
    fuentes: [F.ssf], ayuda: 'La tasa está en tu estado de cuenta y cambia según la tarjeta: el 40% es un ejemplo. La cuenta supone que no vuelves a usarla y no suma membresía ni recargos por mora.',
    campos: [din('m', 'Deuda', 1200), din('c', 'Lo que pagas por mes', 80), pct('t', 'Tasa por año', 40)],
    calcular(v) {
      if (!(v.m > 0 && v.c > 0)) return error('Completa la deuda y el pago.'); const i = mensual(v.t), f = c => { let s = v.m, k = 0, t = 0; while (s > 0.01 && k < 1200) { const q = s * i; if (c <= q) return null; t += q; s = s + q - c; k++; } return { k, t }; }, r = f(v.c), z = f(v.c * 1.5);
      if (!r) return error(`Con ese pago no cubres los intereses del mes (${$f(v.m * i)}). La deuda crece.`);
      return salida('Terminas de pagar en', r.k, [['Intereses', r.t], ['Total que pagas', v.m + r.t], ['Pagando la mitad más por mes', z.k, 'num', 'meses'], ['Ahorrarías', r.t - z.t]], `Tardas <strong>${r.k} meses</strong> y pagas ${$f(r.t)} de intereses.`, { f: 'num', u: 'meses' });
    },
    claves: [/tarjeta/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1] })
  });

  T({
    id: 'juntar-deudas', prioridad: 17, titulo: 'Pasar tus deudas a un solo préstamo', tituloCorto: 'Consolidar deudas', corto: 'Si conviene una tasa más baja.',
    desc: 'Compara seguir con tu deuda o pagarla con un préstamo nuevo a menor tasa, contando los gastos del cambio.',
    fuentes: [F.ssf], ayuda: 'El préstamo nuevo cubre tu saldo y los gastos. Si alargas el plazo la cuota baja, pero puedes terminar pagando más en total. Pregunta si tu crédito actual cobra recargo por pagar antes.',
    campos: [din('m', 'Saldo que debes', 4000), din('c', 'Lo que pagas hoy por mes', 220), num('k', 'Cuotas que faltan', 24, 'cuotas'), pct('t', 'Tasa nueva', 15), num('q', 'Cuotas del préstamo nuevo', 24, 'cuotas'), din('g', 'Gastos del cambio', 100)],
    calcular(v) { const k = entero(v.k), q = entero(v.q); if (!(v.m > 0 && v.c > 0 && k && q)) return error('Completa los datos.'); const c = pago(v.m + pos(v.g), mensual(v.t), q), d = v.c * k - c * q; return salida(d >= 0 ? 'Ahorras' : 'Pagas de más', Math.abs(d), [['Cuota nueva', c], ['Cuota actual', v.c], ['Tasa actual', v.c * k > v.m ? tasaDe(v.m, v.c, k) * 1200 : 0, 'pct'], ['Total nuevo', c * q], ['Total actual', v.c * k]], d >= 0 ? `En total ahorras <strong>${$f(d)}</strong>.` : c < v.c ? 'La cuota baja, pero en total pagas más por el plazo.' : 'Con esos números no conviene.'); },
    claves: [/consolid|juntar deudas|refinanci|compra de deuda|(pasar|cambiar).*(prestamo|deuda)/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1], k: h.meses })
  });

  T({
    id: 'adelantar-cuotas', prioridad: 18, titulo: 'Adelantar pagos de un préstamo', tituloCorto: 'Adelantar cuotas', corto: 'Cuánto interés te ahorras.',
    desc: 'Si te sobró dinero del aguinaldo o la Quincena 25, mira cuánto ahorras si lo pones en tu préstamo.',
    fuentes: [F.ssf], ayuda: 'El pago extra baja la deuda y se mantiene la misma cuota, así que terminas antes. Pide que el abono vaya a capital y que se acorte el plazo. Revisa si tu contrato cobra recargo por pagar antes.',
    campos: [din('m', 'Saldo que debes', 4000), pct('t', 'Tasa por año', 18), num('k', 'Cuotas que faltan', 24, 'cuotas'), din('x', 'Pago extra', 300)],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && k) || v.x >= v.m) return error('Revisa los datos: el pago extra tiene que ser menor que la deuda.'); const i = mensual(v.t), c = pago(v.m, i, k), s = v.m - pos(v.x), q = i ? -Math.log(1 - s * i / c) / Math.log(1 + i) : s / c, ah = c * k - (c * q + pos(v.x)), f = Math.ceil(q - 1e-6); return salida('Ahorro en intereses', ah, [['Tu cuota', c], ['Cuotas que te quedan', f, 'num'], ['Terminas antes', k - f, 'num', 'meses']], `Te ahorras <strong>${$f(ah)}</strong> y terminas ${k - f} meses antes.`); },
    claves: [/adelantar|pago extra|abonar|abono/], desdeTexto: h => ({ m: h.montos[0], x: h.montos[1] })
  });

  T({
    id: 'credito-de-carro', prioridad: 14, titulo: 'Crédito para comprar un carro', tituloCorto: 'Crédito de carro', corto: 'Cuota con prima y seguro.',
    desc: 'Calcula la cuota de un carro nuevo o usado con prima, seguro y comisión, y cuánto pagas en total.',
    fuentes: [F.ssf], ayuda: 'El 12% es un ejemplo: pide la tasa por escrito a dos o tres bancos. El seguro contra daños suele ser obligatorio mientras debes. Además del crédito, un carro gasta en combustible, llantas y refrenda.',
    campos: [din('p', 'Precio del carro', 12000), pct('e', 'Prima', 20), pct('t', 'Tasa por año', 12), num('y', 'Plazo', 5, 'años'), din('s', 'Seguro por mes', 45)],
    calcular(v) { const k = entero(v.y * 12); if (!(v.p > 0 && k)) return error('Completa el precio y el plazo.'); const e = v.p * pos(v.e) / 100, m = v.p - e, c = pago(m, mensual(v.t), k); return salida('Pagas por mes', c + pos(v.s), [['Prima', e], ['Crédito', m], ['Cuota sin seguro', c], ['Intereses', c * k - m], ['Total con seguro', e + (c + pos(v.s)) * k]], `Pagas <strong>${$f(c + pos(v.s))}</strong> por mes. El carro termina costando ${$f(e + c * k)}, sin contar el seguro.`, { barra: [['Prima', e, COR.a], ['Crédito', m, COR.d], ['Intereses', c * k - m, COR.b]] }); },
    claves: [/(credito|prestamo|cuota|financi).*(carro|vehiculo|moto)/], desdeTexto: h => ({ p: primero(h), y: h.anios })
  });

  /* Fondo Social para la Vivienda: [nombre, máximo, formal: tasa, % que financia, años; variable: igual] */
  const FSV = { n: ['Vivienda nueva de hasta $40,000', 40000, [4, 100, 30], [5, 97, 25]], m: ['Vivienda nueva de más de $40,000', 100000, [7, 98, 25], [9, 92.5, 25]], u: ['Usada de hasta $40,000', 40000, [7.5, 92, 25], [9.99, 90, 15]], v: ['Usada de más de $40,000', 100000, [9.25, 91, 25], [11.75, 86, 15]], r: ['Recuperada por el FSV, hasta $25,000', 25000, [2, 100, 25], [2, 100, 25]] };
  T({
    id: 'credito-fsv', prioridad: 9, titulo: 'Crédito del Fondo Social para la Vivienda', tituloCorto: 'Crédito del FSV', corto: 'Desde 4% para vivienda nueva.',
    desc: 'Calcula la cuota de un crédito del FSV según el tipo de vivienda y si trabajas en planilla o por tu cuenta.',
    fuentes: [F.fsv], ayuda: 'El FSV cobra 4% en viviendas nuevas de hasta 40,000 dólares si trabajas en planilla y 5% si tienes ingresos por tu cuenta. En las más caras y en las usadas la tasa sube y pide prima. Entre 40,000 y 100,000 usamos el punto medio del rango oficial. Las viviendas recuperadas tienen condiciones especiales. La cuota no incluye seguros, que se suman aparte.',
    campos: [din('p', 'Precio de la vivienda', 38000), op('q', 'Tipo', 'n', Object.entries(FSV).map(([k, x]) => [k, x[0]])), op('i', 'Tus ingresos', 'f', [['f', 'En planilla'], ['v', 'Por mi cuenta']]), num('y', 'Plazo', 30, 'años')],
    calcular(v) { const o = FSV[v.q], [t, por, max] = o[v.i === 'f' ? 2 : 3]; if (!(v.p > 0 && v.y > 0)) return error('Completa el precio y el plazo.'); if (v.p > o[1]) return error(`Ese tipo de vivienda llega hasta ${$f(o[1])}. Elige otro.`); const y = Math.min(max, v.y), k = entero(y * 12), m = v.p * por / 100, c = pago(m, t / 1200, k); return salida('Cuota por mes', c, [['Tasa', t, 'pct'], ['Prima mínima', v.p - m], ['Crédito', m], ['Plazo', y, 'num', 'años'], ['Intereses', c * k - m], ['Ingreso de referencia, con cuota de 30%', c / 0.3]], [`Pagarías cerca de <strong>${$f(c)}</strong> por mes, más los seguros.`, v.y > max ? `El plazo máximo en este caso es de ${max} años.` : ''], { barra: [['Prima', v.p - m, COR.c], ['Crédito', m, COR.a], ['Intereses', c * k - m, COR.b]] }); },
    claves: [/\bfsv\b|fondo social|vivienda|casa.*(cuota|credito)|hipoteca/], desdeTexto: h => ({ p: primero(h), y: h.anios })
  });

  T({
    id: 'cuanto-me-prestan', prioridad: 13, titulo: 'Cuánto te prestan para tu casa', corto: 'Según lo que gana tu familia.',
    desc: 'Con el ingreso de tu familia, mira qué cuota puedes pagar y qué monto te prestarían para una vivienda.',
    fuentes: [F.fsv], ayuda: 'Calcula una cuota de hasta 30% del ingreso, menos otras deudas. Cada institución usa su propia regla. Las tasas son las del FSV para vivienda nueva y una de banco como ejemplo, que puedes cambiar.',
    campos: [din('m', 'Ingreso familiar por mes', 1000), din('o', 'Otras cuotas que pagas', 0), num('y', 'Plazo', 25, 'años'), pct('t', 'Tasa de un banco', 9)],
    calcular(v) { const N = entero(v.y * 12); if (!(v.m > 0 && N)) return error('Completa el ingreso y el plazo.'); const c = pos(v.m * 0.3 - pos(v.o)), f = t => c / pago(1, t / 1200, N), g = f(4); return salida('En un banco, hasta', f(pos(v.t)), [['Cuota máxima', c], ['Con el FSV al 4%, vivienda nueva', Math.min(40000, g)], ['Con el FSV al 7%', Math.min(98000, f(7))]], c ? `Con una cuota de ${$f(c)} podrías pedir cerca de <strong>${$f(f(pos(v.t)))}</strong> en un banco.` : 'Tus otras deudas ya ocupan el 30% del ingreso.'); },
    claves: [/cuanto me prestan|capacidad de pago/], desdeTexto: h => ({ m: primero(h), y: h.anios })
  });

  T({
    id: 'juntar-la-prima', prioridad: 16, titulo: 'Cuánto tardas en juntar la prima', tituloCorto: 'Juntar la prima', corto: 'Para una casa, un lote o un carro.',
    desc: 'Calcula en cuántos meses juntas la prima de tu casa y cuánto te ayudan el aguinaldo y la Quincena 25.',
    fuentes: [F.fsv, F.q25, F.aguinaldo], ayuda: 'Suma lo que guardas cada mes más el aguinaldo de 15 días y la Quincena 25 si eliges guardarlos. Los reparte en promedio durante el año.',
    campos: [din('p', 'Precio', 45000), pct('e', 'Prima', 10), din('a', 'Ya tienes', 500), din('m', 'Guardas por mes', 100), din('s', 'Tu salario, si guardas aguinaldo y Quincena 25', 600)],
    calcular(v) { const x = pos(v.p * pos(v.e) / 100 - pos(v.a)), e = pos(v.s) / 2 + (v.s <= D.topeQ25 ? pos(v.s) / 2 : 0), r = pos(v.m) + e / 12; if (!(v.p > 0 && r > 0)) return error('Completa el precio y lo que guardas.'); return salida('La juntas en', Math.ceil(x / r), [['Prima completa', v.p * pos(v.e) / 100], ['Te falta', x], ['Aguinaldo y Quincena 25 por año', e], v.m > 0 && ['Sin guardar esos pagos', Math.ceil(x / v.m), 'num', 'meses']], `Tardas <strong>${Math.ceil(x / r)} meses</strong>.`, { f: 'num', u: 'meses' }); },
    claves: [/prima/], desdeTexto: h => ({ p: h.montos[0], m: h.montos[1] })
  });

  /* ---------- Ahorro ---------- */
  const tasaBanco = (b, d) => { let j = 0; D.plazos.forEach((x, i) => { if (d >= x) j = i; }); return D.bancos[b][j + 1]; };
  T({
    id: 'deposito-a-plazo', prioridad: 11, titulo: 'Depósito a plazo: qué banco paga más', tituloCorto: 'Depósito a plazo', corto: 'Las tasas de 15 entidades.',
    desc: 'Compara cuánto rinde un depósito a plazo en los bancos y entidades de ahorro de El Salvador.',
    fuentes: [F.ssf, F.inflacion, F.igd], ayuda: `Son las tasas que cada entidad informó a la Superintendencia en mayo de 2026. Pueden haber cambiado, y a veces ofrecen más por montos altos: pregunta antes de abrirlo. A los intereses se les puede retener 10% de renta. La garantía de depósitos cubre hasta ${$f(D.igd)} por persona en cada entidad.`,
    campos: [din('m', 'Monto', 3000), op('d', 'Plazo', '360', D.plazos.map(x => [String(x), `${x} días`])), op('b', 'Banco', 'agricola', Object.entries(D.bancos).map(([k, x]) => [k, x[0]])), siNo('r', '¿Te retienen 10%?', 'si')],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const d = +v.d, k = v.r === 'si' ? 0.9 : 1, g = b => v.m * tasaBanco(b, d) / 100 * d / 360 * k, x = g(v.b), l = Object.entries(D.bancos).map(([id, b]) => ({ id, l: b[0], v: g(id) })).sort((a, b) => b.v - a.v), i = v.m * D.inflacion / 100 * d / 360; return salida('Interés que ganas', x, [['Tasa por año', tasaBanco(v.b, d), 'pct'], ['Recibes al final', v.m + x], [`El que más paga: ${l[0].l}`, l[0].v], ['Lo que sube el costo de vida', i]], [x < i ? 'Con esa tasa tu dinero pierde contra la inflación.' : 'Le gana a la inflación del último año.', v.m > D.igd ? 'Pasas el monto garantizado: reparte en más de una entidad.' : ''], { ranking: { titulo: 'Las entidades, de la que más paga a la que menos', filas: l, actual: v.b, nota: 'Interés que recibirías con ese monto y plazo. Tasas de mayo de 2026.' } }); },
    claves: [/deposito a plazo|plazo fijo|que banco paga|cuanto rinde|invertir/], desdeTexto: h => ({ m: primero(h) })
  });

  T({
    id: 'garantia-de-depositos', prioridad: 18, titulo: 'Cuánto de tu ahorro está garantizado', tituloCorto: 'Garantía de depósitos', corto: 'Hasta $12,054 por entidad.',
    desc: 'Mira cuánto te devuelve el IGD si cierra tu banco y en cuántas entidades te conviene repartir tu dinero.',
    fuentes: [F.igd], ayuda: `El Instituto de Garantía de Depósitos cubre hasta ${$f(D.igd)} por persona en cada banco miembro, para 2026 y 2027. Se suman todas tus cuentas en la misma entidad. Las cooperativas que no supervisa la Superintendencia no están cubiertas: revisa la lista del IGD.`,
    campos: [din('m', 'Total que tienes en una entidad', 20000)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const g = Math.min(D.igd, v.m), k = Math.ceil(v.m / D.igd); return salida('Garantizado', g, [['Sin garantía', v.m - g], ['Entidades para cubrir todo', k, 'num']], v.m > g ? `Te quedan <strong>${$f(v.m - g)}</strong> sin cubrir. Repartiendo en ${k} entidades queda todo garantizado.` : 'Todo tu dinero está cubierto.'); },
    claves: [/\bigd\b|garantia de deposito|banco.*(cierra|quiebra)/], desdeTexto: h => ({ m: primero(h) })
  });

  T({
    id: 'inflacion', prioridad: 17, titulo: 'Cuánto pierde tu dinero con la inflación', tituloCorto: 'Inflación', corto: 'Lo que costará lo mismo en unos años.',
    desc: 'Mira cuánto costará dentro de unos años lo que hoy pagas y cuánto pierde el dinero guardado en casa.',
    fuentes: [F.inflacion], ayuda: `En noviembre de 2026 la inflación anual fue de ${n(D.inflacion)}%, con el transporte 12.34% más caro y los alimentos 4.73%. Que la moneda sea el dólar no evita que suban los precios.`,
    campos: [din('m', 'Monto de hoy', 500), pct('i', 'Inflación por año', D.inflacion), num('y', 'Años', 5, 'años')],
    calcular(v) { if (!(v.m > 0 && v.y > 0)) return error('Completa el monto y los años.'); const k = Math.pow(1 + (v.i || 0) / 100, v.y); return salida('Lo mismo costará', v.m * k, [['Suba total', (k - 1) * 100, 'pct'], ['Guardado sin rendir, alcanzará para', v.m / k], ['Poder de compra que pierdes', v.m - v.m / k]], `En ${n(v.y)} años tus ${$f(v.m)} comprarán lo que hoy compras con <strong>${$f(v.m / k)}</strong>.`); },
    claves: [/inflacion|poder (de compra|adquisitivo)/], desdeTexto: h => ({ m: primero(h), y: h.anios, i: h.pct })
  });

  T({
    id: 'presupuesto-del-mes', prioridad: 19, titulo: 'Cómo repartir el salario del mes', tituloCorto: 'Presupuesto del mes', corto: 'Gastos, gustos y ahorro.',
    desc: 'Reparte tu salario entre lo necesario, los gustos y el ahorro, y mira cuánto tardas en juntar un fondo de emergencia.',
    fuentes: [F.descuentos, F.canasta], ayuda: `Una guía conocida es 50% para lo necesario, 30% para gustos y 20% para ahorrar o pagar deudas. Con un salario cerca del mínimo, lo necesario se lleva más: solo los alimentos de una familia de la ciudad costaban ${$f(D.canasta.urbana[0])} en noviembre de 2026. El fondo cubre tres meses de gastos.`,
    campos: [din('m', 'Salario por mes, antes de descuentos', 700), pct('a', 'Para lo necesario', 60), pct('b', 'Para gustos', 25)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe tu salario.'); const l = planilla(v.m).neto, a = l * pos(v.a) / 100, b = l * pos(v.b) / 100, c = l - a - b; if (c < -0.001) return error('Los porcentajes suman más de 100.'); return salida('Para ahorrar por mes', pos(c), [['Recibes', l], ['Lo necesario', a], ['Gustos', b], ['Fondo de emergencia', a * 3], c > 0.01 && ['Lo juntas en', Math.ceil(a * 3 / c), 'num', 'meses']], `De ${$f(l)} que recibes, separa <strong>${$f(pos(c))}</strong> apenas te pagan.`, { barra: [['Necesario', a, COR.a], ['Gustos', b, COR.c], ['Ahorro', pos(c), COR.d]] }); },
    claves: [/presupuesto|repartir.*(sueldo|salario)/], desdeTexto: h => ({ m: primero(h) })
  });

  /* ---------- Remesas y colones ---------- */
  T({
    id: 'remesas', prioridad: 9, titulo: 'Remesas a El Salvador: qué envío conviene', tituloCorto: 'Enviar remesas', corto: 'Compara el costo de dos empresas.',
    desc: 'Compara cuánto llega y cuánto pagas por enviar dinero a El Salvador con dos empresas distintas.',
    fuentes: [F.ehpm], ayuda: 'Pon lo que cobra cada empresa ese día: cambia según el monto, si pagas con tarjeta o cuenta y si se retira en efectivo o llega a un banco. Como El Salvador usa el dólar, desde Estados Unidos no hay cambio de moneda: la comisión es casi todo el costo. Si envías desde otro país, compara también el tipo de cambio.',
    campos: [din('m', 'Quieres enviar', 300), din('a', 'Comisión de la primera empresa', 3.99), din('b', 'Comisión de la segunda', 8), num('k', 'Envíos por año', 12)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe cuánto envías.'); const a = pos(v.a), b = pos(v.b), d = Math.abs(a - b), k = entero(v.k); return salida('Ahorras por año', d * k, [['Primera empresa', a / v.m * 100, 'pct'], ['Segunda empresa', b / v.m * 100, 'pct'], ['Ahorro por envío', d], ['Pagas por año con la más barata', Math.min(a, b) * k], k > 1 && ['Juntando dos envíos en uno', Math.min(a, b) * Math.ceil(k / 2)]], d ? `Con la ${a < b ? 'primera' : 'segunda'} empresa ahorras <strong>${$f(d * k)}</strong> por año.` : 'Las dos cuestan lo mismo.'); },
    claves: [/remesa|enviar dinero|mandar dinero/], desdeTexto: h => ({ m: primero(h) })
  });

  T({
    id: 'remesa-para-meta', prioridad: 15, titulo: 'Ahorrar una parte de la remesa', tituloCorto: 'Remesa y ahorro', corto: 'Para una casa, un negocio o estudios.',
    desc: 'Calcula cuánto juntas si guardas una parte de cada remesa y en cuánto tiempo llegas a tu meta.',
    fuentes: [F.ssf], ayuda: 'Separa una parte fija apenas llega el envío. El rendimiento es el de una cuenta o depósito: con montos chicos pesa poco, lo que más cuenta es no saltarse meses.',
    campos: [din('m', 'Remesa por mes', 300), pct('p', 'Parte que guardas', 20), din('x', 'Meta', 3000), pct('r', 'Rendimiento por año', 2)],
    calcular(v) { const a = v.m * pos(v.p) / 100; if (!(a > 0 && v.x > 0)) return error('Completa la remesa, la parte y la meta.'); const i = mensual(v.r), k = Math.ceil(i ? Math.log(1 + v.x * i / a) / Math.log(1 + i) : v.x / a); return salida('Llegas en', k, [['Guardas por mes', a], ['Queda para gastos', v.m - a], ['En un año juntas', i ? a * (Math.pow(1 + i, 12) - 1) / i : a * 12], ['Guardando 10% más de la remesa', Math.ceil(v.x / (a + v.m * 0.1)), 'num', 'meses']], `Guardando ${$f(a)} por mes llegas en <strong>${k} meses</strong>.`, { f: 'num', u: 'meses' }); },
    claves: [/remesa.*(ahorr|guardar|meta)|ahorr.*remesa/], desdeTexto: h => ({ m: h.montos[0], x: h.montos[1] })
  });

  T({
    id: 'colones-a-dolares', prioridad: 16, titulo: 'Colones salvadoreños a dólares', tituloCorto: 'Colones a dólares', corto: '8.75 colones por dólar.',
    desc: 'Convierte colones salvadoreños a dólares y al revés con el cambio fijo de 8.75.',
    fuentes: [{ t: 'Banco Central de Reserva: Ley de Integración Monetaria', url: 'https://www.bcr.gob.sv/' }], ayuda: 'El cambio quedó fijo en 8.75 colones por dólar con la Ley de Integración Monetaria, en 2001. Sirve para entender escrituras, contratos y multas viejas: por eso muchas tarifas oficiales tienen montos raros, como 11.43 dólares, que son 100 colones.',
    campos: [num('m', 'Monto', 1000), op('q', 'Convertir', 'd', [['d', 'De colones a dólares'], ['c', 'De dólares a colones']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const d = v.q === 'd', x = d ? v.m / 8.75 : v.m * 8.75; return salida(d ? 'En dólares' : 'En colones', d ? x : `₡${n(x)}`, [['Cambio fijo', '8.75 colones por dólar', 'texto']], d ? `${n(v.m)} colones son <strong>${$f(x)}</strong>.` : `${$f(v.m)} son <strong>${n(x)} colones</strong>.`, d ? {} : { f: 'texto' }); },
    claves: [/colon(es)?\b/], desdeTexto: h => ({ m: primero(h), q: /a colones|en colones/.test(h.texto) ? 'c' : 'd' })
  });
})();
