/* Honduras: préstamos, ahorro, cuchubal, remesas y dólar */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.hn.util;
  const { $f, n, D, F, entero, pos, pago, mensual, tasaDe, alAnio, error, salida, R, din, pct, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'finanzas' }, d)), W = d => R(Object.assign({ cat: 'dolar' }, d));
  const plata = h => ({ m: primero(h), k: h.meses || (h.anios ? h.anios * 12 : undefined), t: h.pct });

  T({
    id: 'prestamo-personal', prioridad: 5.5, titulo: 'Calculadora de préstamo personal', tituloCorto: 'Préstamo personal', corto: 'Cuota, intereses y costo real.',
    desc: 'Calculá la cuota de un préstamo en Honduras con seguro y gastos, y su costo real por año.',
    fuentes: [F.credito, F.tasas], ayuda: `Los préstamos de hasta 500,000 lempiras promediaban ${n(D.tasa.consumo)}% por año a mediados de 2026. Si el banco descuenta comisión o gastos al entregar el dinero, ponelos para ver el costo real.`,
    campos: [din('m', 'Monto', 100000), pct('t', 'Tasa por año', D.tasa.consumo), num('k', 'Cuotas', 36, 'meses'), din('s', 'Seguro por mes', 0), pct('g', 'Comisión y gastos', 2)],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && k)) return error('Completá el monto y las cuotas.'); const c = pago(v.m, mensual(v.t), k) + pos(v.s), g = v.m * Math.min(90, pos(v.g)) / 100, t = c * k; return salida('Cuota por mes', c, [['Total a pagar', t], ['Intereses y seguro', t - v.m], g && ['Recibís en tu cuenta', v.m - g], ['Costo real por año', t > v.m - g ? alAnio(tasaDe(v.m - g, c, k)) : 0, 'pct']], `Por cada 100 lempiras que te prestan devolvés <strong>${n(t / (v.m - g) * 100, 0)}</strong>.`, { barra: [['Préstamo', v.m, COR.a], ['Intereses y seguro', t - v.m, COR.b]] }); },
    claves: [/prestamo|credito|cuota/], desdeTexto: plata
  });

  T({
    id: 'prestamista', prioridad: 6, titulo: 'Préstamo de un prestamista: qué tasa te cobran', tituloCorto: 'Tasa del prestamista', corto: 'El interés escondido en tu cuota.',
    desc: 'Poné lo que recibiste y lo que pagás por día, semana o mes y mirá cuánto es el interés por año.',
    fuentes: [F.credito], ayuda: `Muchos préstamos informales dicen "20 por ciento" y es por mes, o piden una cuota diaria. Acá se saca la tasa por año para compararla con la de un banco: ${n(D.tasa.consumo)}% a mediados de 2026. Nunca entregues tu tarjeta de cobro como garantía.`,
    campos: [din('m', 'Dinero que recibiste', 5000), din('c', 'Cuota', 300), op('p', 'Pagás cada', '312', [['312', 'Día, de lunes a sábado'], ['52', 'Semana'], ['24', 'Quincena'], ['12', 'Mes']]), num('k', 'Cantidad de cuotas', 20, 'cuotas')],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && v.c > 0 && k)) return error('Completá los datos.'); if (v.c * k <= v.m) return error('Las cuotas suman menos que lo que te prestaron.'); const a = tasaDe(v.m, v.c, k) * v.p * 100; return salida('Te cobran por año', a, [['Por mes', a / 12, 'pct'], ['Total que devolvés', v.c * k], ['Solo intereses', v.c * k - v.m], ['En un banco pagarías de cuota', pago(v.m, D.tasa.consumo / 100 / v.p, k)]], `Pagás <strong>${$f(v.c * k - v.m)}</strong> por usar ${$f(v.m)}. Es ${n(a / D.tasa.consumo, 0)} veces la tasa de un banco.`, { f: 'pct' }); },
    claves: [/prestamista|usur|agiotista|gota a gota/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1] })
  });

  T({
    id: 'tarjeta-de-credito', prioridad: 5.8, titulo: 'Deuda de tarjeta de crédito', tituloCorto: 'Tarjeta de crédito', corto: 'Cuánto tardás en salir.',
    desc: 'Calculá en cuántos meses terminás de pagar la tarjeta y cuánto se va en intereses según lo que pagás.',
    fuentes: [F.tarjeta], ayuda: `En 2025 las tarjetas en lempiras cobraban entre ${n(D.tasa.tarjetaMin)}% y ${n(D.tasa.tarjetaMax)}% por año. El 48% es un ejemplo: la tuya está en el estado de cuenta. La cuenta supone que no volvés a usarla.`,
    campos: [din('m', 'Deuda', 30000), din('c', 'Lo que pagás por mes', 2500), pct('t', 'Tasa por año', D.tasa.tarjeta)],
    calcular(v) { if (!(v.m > 0 && v.c > 0)) return error('Completá la deuda y el pago.'); const i = mensual(v.t), f = c => { let s = v.m, k = 0, t = 0; while (s > 0.01 && k < 1200) { const q = s * i; if (c <= q) return null; t += q; s = s + q - c; k++; } return { k, t }; }, r = f(v.c), z = f(v.c * 1.5); if (!r) return error(`Con ese pago no cubrís los intereses del mes (${$f(v.m * i)}). La deuda crece.`); return salida('Terminás de pagar en', r.k, [['Intereses', r.t], ['Total que pagás', v.m + r.t], ['Pagando la mitad más por mes', z.k, 'num', 'meses'], ['Ahorrarías', r.t - z.t]], `Tardás <strong>${r.k} meses</strong> y pagás ${$f(r.t)} de intereses. Pasar la deuda a un préstamo personal suele bajar la tasa.`, { f: 'num', u: 'meses' }); },
    claves: [/tarjeta/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1], t: h.pct })
  });

  T({
    id: 'contado-o-cuotas', prioridad: 6, titulo: 'Contado o cuotas en la tienda', tituloCorto: 'Contado o cuotas', corto: 'Cuánto pagás de más.',
    desc: 'Compará el precio al contado con el de las cuotas de una tienda y mirá qué interés te cobran de verdad.',
    fuentes: [F.credito], ayuda: 'Con el precio al contado, la prima y las cuotas se saca la tasa por año. Mirá si la cuota trae seguros o garantías que no pediste.',
    campos: [din('p', 'Precio al contado', 12000), din('e', 'Prima', 1000), din('c', 'Cuota por mes', 950), num('k', 'Cuotas', 18, 'meses')],
    calcular(v) { const k = entero(v.k), m = v.p - pos(v.e); if (!(v.p > 0 && v.c > 0 && k && m > 0)) return error('Completá los datos.'); const t = v.c * k + pos(v.e), a = v.c * k > m ? tasaDe(m, v.c, k) * 1200 : 0; return salida(t >= v.p ? 'Pagás de más' : 'Pagás de menos', Math.abs(t - v.p), [['Total en cuotas', t], ['Interés por año', a, 'pct'], ['Guardando la cuota lo comprás en', Math.ceil(v.p / v.c), 'num', 'meses']], t > v.p ? `En cuotas pagás un <strong>${n((t / v.p - 1) * 100, 0)}%</strong> más. ${a > D.tasa.consumo ? `Un préstamo de banco, a ${n(D.tasa.consumo)}%, saldría más barato.` : ''}` : 'Las cuotas no tienen recargo: si podés pagarlas, convienen.'); },
    claves: [/contado|prima.*cuota|tienda.*cuota/], desdeTexto: h => ({ p: h.montos[0], c: h.montos[1], k: h.meses })
  });

  T({
    id: 'cambiar-de-prestamo', prioridad: 12, titulo: 'Pasar tu préstamo a otro banco', tituloCorto: 'Cambiar de préstamo', corto: 'Si conviene una tasa más baja.',
    desc: 'Compará tu préstamo actual con la oferta de otro banco o cooperativa, contando los gastos de cambiarte.',
    fuentes: [F.credito], ayuda: 'Pedí la constancia de saldo a tu banco y preguntá si hay penalidad por pagar antes. En una hipoteca sumá abogado, avalúo y registro.',
    campos: [din('m', 'Lo que debés hoy', 300000), num('k', 'Meses que faltan', 60, 'meses'), pct('a', 'Tasa actual', 22), pct('b', 'Tasa del otro banco', 17), din('g', 'Gastos y penalidad', 12000)],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && k)) return error('Completá la deuda y los meses.'); const a = pago(v.m, mensual(v.a), k), b = pago(v.m, mensual(v.b), k), x = (a - b) * k - pos(v.g); return salida(x > 0 ? 'Te ahorrás en total' : 'Perdés si te cambiás', Math.abs(x), [['Cuota actual', a], ['Cuota nueva', b], a > b && ['Recuperás los gastos en', Math.ceil(pos(v.g) / (a - b)), 'num', 'meses']], x > 0 ? `La cuota baja <strong>${$f(a - b)}</strong> por mes. Mantené el mismo plazo: si lo alargás, podés terminar pagando más.` : 'La diferencia no alcanza para cubrir los gastos.'); },
    claves: [/(cambiar|pasar|mudar).*(prestamo|hipoteca|banco)|refinanci|consolidar/], desdeTexto: h => ({ m: primero(h), k: h.meses })
  });

  T({
    id: 'abono-a-capital', prioridad: 13, titulo: 'Abonar a capital: cuánto te ahorrás', tituloCorto: 'Abono a capital', corto: 'Menos meses y menos intereses.',
    desc: 'Mirá cuántos meses e intereses te quitás si pagás un monto extra a tu préstamo, por ejemplo el aguinaldo.',
    fuentes: [], ayuda: 'Pedí que el pago extra vaya a capital y que mantengan la cuota, así se acorta el tiempo. Si el banco baja la cuota y deja el mismo plazo, el ahorro es menor.',
    campos: [din('m', 'Lo que debés hoy', 200000), num('k', 'Meses que faltan', 48, 'meses'), pct('t', 'Tasa por año', 20), din('x', 'Abono extra hoy', 15000), din('e', 'Extra cada mes', 0)],
    calcular(v) { const k = entero(v.k), i = mensual(v.t); if (!(v.m > 0 && k)) return error('Completá la deuda y los meses.'); if (v.x >= v.m) return error('Con ese abono cancelás el préstamo completo.'); const c = pago(v.m, i, k); let s = v.m - pos(v.x), t = 0, j = 0; while (s > 0.01 && j < 1200) { const q = s * i; t += q; s = s + q - c - pos(v.e); j++; } const o = c * k - v.m; return salida('Te ahorrás en intereses', o - t, [['Cuota', c], ['Terminás en', j, 'num', 'meses'], ['Meses menos', k - j, 'num'], ['Intereses que quedaban', o]], `Terminás <strong>${k - j} meses antes</strong>.`); },
    claves: [/abon.*capital|adelantar.*(cuota|prestamo)|pago extra/], desdeTexto: h => ({ m: h.montos[0], x: h.montos[1], k: h.meses })
  });

  T({
    id: 'cuanto-me-prestan', prioridad: 7, titulo: 'Cuánto me prestan según mi sueldo', tituloCorto: 'Cuánto me prestan', corto: 'Para una casa, un carro u otro gasto.',
    desc: 'Calculá el préstamo máximo que cabe en tu sueldo, con las deudas que ya tenés.',
    fuentes: [F.credito], ayuda: `Los bancos miran que todas tus cuotas no pasen de una parte de tu ingreso: entre 30% y 40% es lo habitual. Para vivienda usamos ${n(D.tasa.casa)}% y para lo demás ${n(D.tasa.consumo)}%, promedios de mediados de 2026.`,
    campos: [din('s', 'Ingresos del hogar por mes, ya con descuentos', 30000), din('d', 'Cuotas que ya pagás', 2000), pct('p', 'Parte del ingreso para cuotas', 35), op('q', 'Es para', 'casa', [['casa', 'Vivienda'], ['consumo', 'Carro u otro gasto']]), num('y', 'Años para pagar', 20, 'años')],
    calcular(v) { const k = entero(v.y * 12), c = pos(v.s) * Math.min(100, pos(v.p)) / 100 - pos(v.d); if (!(v.s > 0 && k)) return error('Completá los ingresos y los años.'); if (c <= 0) return error('Las cuotas que ya pagás ocupan todo el espacio.'); const t = D.tasa[v.q], m = c / pago(1, mensual(t), k); return salida('Te prestarían hasta', m, [['Cuota máxima', c], ['Tasa usada', t, 'pct'], v.q === 'casa' && ['Vivienda, con 10% de prima', m / 0.9]], `Con una cuota de ${$f(c)} podés pedir cerca de <strong>${$f(m)}</strong>.`); },
    claves: [/cuanto me prest|capacidad de|me presta/], desdeTexto: h => ({ s: primero(h), y: h.anios })
  });

  T({
    id: 'prestamo-vivienda', prioridad: 6, titulo: 'Calculadora de préstamo para vivienda', tituloCorto: 'Préstamo de vivienda', corto: 'Cuota, prima y sueldo que piden.',
    desc: 'Calculá la cuota de un préstamo para comprar o construir casa en Honduras y qué ingreso hace falta.',
    fuentes: [F.credito, F.vivienda], ayuda: `Los préstamos de vivienda de más de un millón promediaban ${n(D.tasa.casa)}% por año a mediados de 2026, y los de hasta 500,000, 14.47%. Con fondos de Banhprovi o del RAP la tasa puede ser mucho más baja: comparalos en la calculadora de al lado. Sumá los seguros.`,
    campos: [din('p', 'Precio de la vivienda', 1500000), pct('i', 'Prima', 10), pct('t', 'Tasa por año', D.tasa.casa), num('y', 'Años', 20, 'años'), din('s', 'Seguros por mes', 900)],
    calcular(v) { const m = pos(v.p) * (1 - Math.min(100, pos(v.i)) / 100), k = entero(v.y * 12); if (!(m > 0 && k)) return error('Completá el precio y los años.'); const c = pago(m, mensual(v.t), k) + pos(v.s), I = (c - pos(v.s)) * k - m; return salida('Cuota por mes', c, [['Prima', v.p - m], ['Préstamo', m], ['Ingreso del hogar que piden (35%)', c / 0.35], ['Total de intereses', I], ['Cuota si la tasa sube 3 puntos', pago(m, mensual(v.t + 3), k) + pos(v.s)]], `Pagás <strong>${$f(c)}</strong> por mes durante ${n(v.y)} años. Preguntá si la tasa es fija o si el banco la puede cambiar.`, { barra: [['Prima', v.p - m, COR.c], ['Préstamo', m, COR.a], ['Intereses', I, COR.b]] }); },
    claves: [/hipotec|(comprar|prestamo|construir).*(casa|apartamento|vivienda)/], desdeTexto: h => ({ p: primero(h), y: h.anios })
  });

  T({
    id: 'banhprovi-o-rap', prioridad: 6.5, titulo: 'Banhprovi, RAP o banco: qué cuota te queda', tituloCorto: 'Banhprovi o RAP', corto: 'La misma casa con cada tasa.',
    desc: 'Compará la cuota de la misma vivienda con un préstamo de Banhprovi, del RAP y de un banco.',
    fuentes: [F.vivienda, F.credito], ayuda: 'Banhprovi presta a 4% para vivienda social de hasta 1.3 millones y a 7% hasta 4 millones, con plazos de hasta 30 años. El RAP presta a sus afiliados a 9% si ganan hasta dos salarios mínimos y a 10.5% si ganan más. Los fondos se terminan y hay requisitos de ingresos: preguntá en tu banco o cooperativa.',
    campos: [din('m', 'Préstamo que necesitás', 1200000), num('y', 'Años', 25, 'años'), siNo('b', '¿Tu hogar gana hasta dos salarios mínimos?')],
    calcular(v) {
      const k = entero(v.y * 12); if (!(v.m > 0 && k)) return error('Completá el monto y los años.');
      const L = [v.m <= 1.3e6 ? ['ban', 'Banhprovi, 4%', 4] : v.m <= 4e6 && ['ban', 'Banhprovi, 7%', 7], v.m <= 5e6 && ['rap', `RAP, ${v.b === 'si' ? 9 : 10.5}%`, v.b === 'si' ? 9 : 10.5], ['bco', `Banco, ${n(D.tasa.casa)}%`, D.tasa.casa]].filter(Boolean).map(([id, l, t]) => ({ id, l, v: pago(v.m, mensual(t), k) })).sort((a, b) => a.v - b.v), a = L[0], b = L[L.length - 1];
      return salida('La cuota más baja', a.v, [['Con', a.l, 'texto'], ['Con la opción más cara', b.v], ['Te ahorrás en todo el plazo', (b.v - a.v) * k]], v.m > 4e6 ? 'Con ese monto no entrás en Banhprovi.' : `Con Banhprovi pagarías <strong>${$f(b.v - a.v)}</strong> menos por mes que en un banco.`, { ranking: { titulo: 'La cuota por mes, de la más cara a la más barata', filas: L, actual: a.id, nota: 'Sin seguros ni gastos.' } });
    },
    claves: [/banhprovi|vivienda social|rap.*(casa|vivienda|prestamo)/], desdeTexto: h => ({ m: primero(h), y: h.anios })
  });

  T({
    id: 'financiar-carro', prioridad: 14, titulo: 'Financiar un carro: cuota y costo total', tituloCorto: 'Financiar un carro', corto: 'Con prima, seguro y matrícula.',
    desc: 'Calculá la cuota de un carro financiado y cuánto te cuesta de verdad por mes con seguro y matrícula.',
    fuentes: [F.credito, F.matricula], ayuda: 'El banco pide prima y un seguro de cobertura completa mientras debés. A eso se suman la matrícula y el combustible. La tasa cambia mucho entre un carro nuevo y uno usado.',
    campos: [din('p', 'Precio del carro', 350000), pct('i', 'Prima', 20), pct('t', 'Tasa por año', 15), num('k', 'Meses', 60, 'meses'), din('s', 'Seguro por año', 14000), din('c', 'Combustible y arreglos por mes', 4000)],
    calcular(v) { const m = pos(v.p) * (1 - Math.min(100, pos(v.i)) / 100), k = entero(v.k); if (!(m > 0 && k)) return error('Completá el precio y los meses.'); const c = pago(m, mensual(v.t), k), g = pos(v.s) / 12 + pos(v.c) + 100; return salida('Cuota por mes', c, [['Prima', v.p - m], ['Intereses en total', c * k - m], ['Cuota más seguro, matrícula y combustible', c + g], ['Ingreso sugerido del hogar', (c + g) / 0.3]], `Tener ese carro te cuesta cerca de <strong>${$f(c + g)}</strong> por mes.`); },
    claves: [/(financiar|prestamo|cuota).*(carro|vehiculo|moto|pickup)/], desdeTexto: h => ({ p: primero(h), k: h.meses })
  });

  T({
    id: 'deposito-a-plazo', prioridad: 8, titulo: 'Depósito a plazo: cuánto te rinde', tituloCorto: 'Depósito a plazo', corto: 'Intereses, impuesto e inflación.',
    desc: 'Calculá cuánto ganás con un certificado de depósito en lempiras después del impuesto y de la inflación.',
    fuentes: [F.tasas, F.inflacion, F.fosede], ayuda: `En noviembre de 2026 los depósitos nuevos en lempiras pagaban en promedio ${n(D.tasa.plazo)}% y la inflación de un año era ${n(D.inflacion)}%. El banco puede retener impuesto sobre los intereses según tus ahorros: el 10% es un valor prudente, confirmá el tuyo.`,
    campos: [din('m', 'Monto', 50000), pct('t', 'Tasa por año', D.tasa.plazo), num('k', 'Plazo', 12, 'meses'), pct('r', 'Retención sobre los intereses', 10), siNo('c', '¿Los intereses se quedan en el depósito?')],
    calcular(v) { const k = pos(v.k); if (!(v.m > 0 && k)) return error('Completá el monto y el plazo.'); const i = mensual(v.t) * (1 - Math.min(100, pos(v.r)) / 100), g = v.c === 'si' ? v.m * (Math.pow(1 + i, k) - 1) : v.m * i * k, e = v.m * (Math.pow(1 + D.inflacion / 100, k / 12) - 1); return salida('Ganás en total', g, [['Recibís por mes', v.m * i], ['Al final tenés', v.m + g], ['Lo que se come la inflación', e], ['Ganancia real', g - e]], [`En ${n(k)} meses ganás <strong>${$f(g)}</strong>.`, g < e ? 'No alcanza para empatar con la inflación, pero perdés menos que con el dinero guardado.' : '']); },
    claves: [/certificado|plazo fijo|deposito|invertir|rinde/], desdeTexto: plata
  });

  T({
    id: 'seguro-de-depositos', prioridad: 17, titulo: 'Qué recuperás si quiebra tu banco', tituloCorto: 'Seguro de depósitos', corto: 'Lo que garantiza Fosede.',
    desc: 'Mirá cuánto de tu dinero está cubierto por Fosede si tu banco cierra y cómo repartirlo para cubrirlo todo.',
    fuentes: [F.fosede, F.dolar], ayuda: `Fosede cubre a cada persona hasta ${n(D.fosede)} dólares, o su valor en lempiras, por institución. La cobertura en lempiras se fija con el dólar de fin de año, así que acá es aproximada. Las cooperativas tienen su propio sistema: preguntá en la tuya.`,
    campos: [din('m', 'Dinero que tenés en ese banco', 400000), num('t', 'Dólar', D.dolar[1], 'lempiras')],
    calcular(v) { if (!(v.m > 0 && v.t > 0)) return error('Escribí el monto.'); const c = D.fosede * v.t, x = Math.min(v.m, c); return salida('Cubierto', x, [['Sin cobertura', v.m - x], ['Máximo por persona y banco', c], ['Bancos para cubrirlo todo', Math.ceil(v.m / c), 'num']], v.m > x ? `Quedan <strong>${$f(v.m - x)}</strong> sin cobertura. Podés repartirlos en otro banco.` : 'Todo tu dinero está cubierto.'); },
    claves: [/quiebr.*banco|fosede|seguro.*deposito/], desdeTexto: h => ({ m: primero(h) })
  });

  T({
    id: 'cuchubal', prioridad: 9, titulo: 'Calculadora de cuchubal: turnos y totales', tituloCorto: 'El cuchubal', corto: 'Cuánto recibís y si te conviene tu turno.',
    desc: 'Organizá un cuchubal: cuánto recibe cada uno, cuánto dura y si tu número es un préstamo o un ahorro.',
    fuentes: [F.tasas], ayuda: 'En el cuchubal todos ponen lo mismo y en cada turno uno recibe todo. Nadie paga ni gana intereses: los primeros reciben un préstamo sin costo y los últimos ahorran sin ganancia. No hay garantía legal, así que depende de la confianza en el grupo.',
    campos: [din('c', 'Lo que pone cada uno por turno', 1000), num('k', 'Personas', 12), op('p', 'Se paga cada', '24', [['52', 'Semana'], ['24', 'Quincena'], ['12', 'Mes']]), num('t', 'Tu turno', 5)],
    calcular(v) { const k = entero(v.k), t = entero(v.t); if (!(v.c > 0 && k > 1)) return error('Completá el aporte y las personas.'); if (t < 1 || t > k) return error(`Tu turno tiene que estar entre 1 y ${k}.`); const r = v.c * k, i = D.tasa.plazo / 100 / v.p, x = r * Math.pow(1 + i, k - t) - v.c * ((Math.pow(1 + i, k) - 1) / i); return salida('Recibís en tu turno', r, [['Dura', k / (v.p / 12), 'num', 'meses'], ['Cuando te toca, ya pusiste', v.c * t], ['Te adelantan los demás', v.c * (k - t)]], [t <= k / 2 ? `Con el turno ${t} recibís temprano: es como un préstamo sin intereses.` : `Con el turno ${t} recibís tarde: es un ahorro sin ganancia.`, x < 0 ? `En un depósito a plazo habrías ganado cerca de ${$f(-x)}.` : '']); },
    claves: [/cuchubal|\btanda\b/], desdeTexto: h => ({ c: primero(h) })
  });

  T({
    id: 'inflacion', prioridad: 15, titulo: 'Calculadora de inflación', tituloCorto: 'Inflación', corto: 'Cuánto va a comprar tu dinero.',
    desc: 'Mirá cuánto poder de compra pierde tu dinero guardado y qué monto vas a necesitar para comprar lo mismo.',
    fuentes: [F.inflacion], ayuda: `En noviembre de 2026 los precios de Honduras habían subido ${n(D.inflacion)}% en un año. Es un promedio: en tu casa puede ser más si gastás mucho en comida, luz o transporte.`,
    campos: [din('m', 'Monto', 10000), pct('i', 'Inflación por año', D.inflacion), num('a', 'Años', 5, 'años')],
    calcular(v) { if (!(v.m > 0 && v.a > 0)) return error('Completá el monto y los años.'); const f = Math.pow(1 + pos(v.i) / 100, v.a); return salida('Vas a necesitar', v.m * f, [['Tu dinero guardado compraría como', v.m / f], ['Pierde poder de compra', (1 - 1 / f) * 100, 'pct']], `Lo que hoy cuesta ${$f(v.m)} costaría <strong>${$f(v.m * f)}</strong> en ${n(v.a)} años.`); },
    claves: [/inflacion|poder adquisitivo/], desdeTexto: h => ({ m: primero(h), a: h.anios })
  });

  T({
    id: 'presupuesto', prioridad: 10, titulo: 'Presupuesto familiar por mes', tituloCorto: 'Presupuesto familiar', corto: 'Qué te queda y dónde se va.',
    desc: 'Armá el presupuesto de tu casa y mirá cuánto queda, qué gasto pesa más y cuánto podrías ahorrar.',
    fuentes: [F.canasta], ayuda: `Poné lo que entra después de descuentos y lo que gastás en un mes normal. Como guía, los alimentos básicos de una familia rondaban los ${$f(D.canasta)} por mes en diciembre de 2026.`,
    campos: [din('s', 'Ingresos del hogar', 25000), din('c', 'Comida', 9100), din('v', 'Alquiler o cuota', 5500), din('l', 'Luz, agua, gas e internet', 2800), din('t', 'Transporte', 2500), din('d', 'Deudas', 1500), din('o', 'Escuela, salud y otros', 2000)],
    calcular(v) { if (!(v.s > 0)) return error('Escribí los ingresos.'); const L = [['Comida', v.c, COR.a], ['Vivienda', v.v, COR.d], ['Servicios', v.l, COR.c], ['Transporte', v.t, COR.e], ['Deudas', v.d, COR.b], ['Otros', v.o, '#a9b4c2']].map(x => [x[0], pos(x[1]), x[2]]), t = L.reduce((a, b) => a + b[1], 0), q = v.s - t, M = L.slice().sort((a, b) => b[1] - a[1])[0]; return salida(q >= 0 ? 'Te queda por mes' : 'Te falta por mes', Math.abs(q), [['Gastos', t], ['Lo que más pesa', `${M[0]}, ${n(M[1] / v.s * 100, 0)}%`, 'texto'], ['Deudas sobre el ingreso', pos(v.d) / v.s * 100, 'pct'], ['Para ahorrar 10%', v.s * 0.1]], q >= v.s * 0.1 ? `Podés ahorrar <strong>${$f(q)}</strong> por mes.` : q >= 0 ? 'Llegás justo. Empezá por el gasto que más pesa.' : 'Gastás más de lo que entra: esa diferencia termina en deuda.', { barra: L.concat(q > 0 ? [['Queda', q, '#7ed957']] : []) }); },
    claves: [/presupuesto|gastos (de la casa|del mes)/], desdeTexto: h => ({ s: primero(h) })
  });

  T({
    id: 'fondo-de-emergencia', prioridad: 16, titulo: 'Fondo de emergencia: cuánto guardar', tituloCorto: 'Fondo de emergencia', corto: 'Y en cuántos meses lo juntás.',
    desc: 'Calculá cuánto dinero necesitás para vivir unos meses sin ingresos y cuánto tardás en juntarlo.',
    fuentes: [], ayuda: 'Tres meses de gastos es un buen comienzo si tenés empleo fijo. Si trabajás por tu cuenta o sos el único ingreso, apuntá a seis. Guardalo en una cuenta aparte, de donde puedas sacarlo rápido.',
    campos: [din('g', 'Gastos indispensables por mes', 18000), num('k', 'Meses que querés cubrir', 3, 'meses'), din('h', 'Ya tenés', 5000), din('a', 'Podés guardar por mes', 2000)],
    calcular(v) { if (!(v.g > 0 && v.k > 0)) return error('Completá los gastos y los meses.'); const m = v.g * v.k, f = pos(m - pos(v.h)); return salida('Tu fondo tiene que ser de', m, [['Te falta', f], v.a > 0 && f > 0 && ['Lo juntás en', Math.ceil(f / v.a), 'num', 'meses'], f > 0 && ['Guardando el aguinaldo y el catorceavo, te faltaría', pos(f - v.g * 2)]], f ? 'Empezá con un mes de gastos: ya evita que una urgencia termine en la tarjeta.' : 'Ya lo tenés completo.'); },
    claves: [/emergencia|imprevisto/], desdeTexto: h => ({ g: primero(h), k: h.meses })
  });

  T({
    id: 'canasta-basica', prioridad: 11, titulo: 'Canasta básica: ¿te alcanza el sueldo?', tituloCorto: 'Canasta básica', corto: 'Lo que cuesta comer en familia.',
    desc: 'Compará tus ingresos con el costo de la canasta básica de alimentos de Honduras según las personas de tu hogar.',
    fuentes: [F.canasta, F.minimo], ayuda: `En diciembre de 2026 los 30 productos de la canasta básica rondaban los ${$f(D.canasta)} por mes para una familia de cinco. Con vivienda, transporte, ropa y otros gastos, las estimaciones pasan de 16,000. La parte por persona es aproximada.`,
    campos: [din('s', 'Ingresos del hogar por mes', 18000), num('k', 'Personas en el hogar', 4)],
    calcular(v) { const k = entero(v.k); if (!(v.s > 0 && k)) return error('Completá los ingresos y las personas.'); const c = D.canasta * k / 5; return salida('Comida básica de tu hogar', c, [['De tus ingresos', c / v.s * 100, 'pct'], ['Te queda para lo demás', v.s - c], ['Por persona y por día', D.canasta / 5 / 30], ['Salarios mínimos de comercio que hacen falta', c / D.minimos[5][2], 'num']], c <= v.s ? `La comida se lleva <strong>${n(c / v.s * 100, 0)}</strong> de cada 100 lempiras.` : 'Los ingresos no alcanzan para la canasta básica.'); },
    claves: [/canasta/], desdeTexto: h => ({ s: primero(h) })
  });

  /* ---------- Dólar y remesas ---------- */
  W({
    id: 'dolar-a-lempiras', prioridad: 1, titulo: 'Dólares a lempiras y lempiras a dólares', tituloCorto: 'Dólar a lempiras', corto: 'Con el precio de compra o de venta.',
    desc: 'Convertí dólares a lempiras o lempiras a dólares y mirá cuánto cambia según el banco.',
    fuentes: [F.dolar], ayuda: `El 24 de diciembre de 2026 el Banco Central tenía el dólar a ${n(D.dolar[0])} para la compra y ${n(D.dolar[1])} para la venta. Si vendés dólares te pagan el de compra; si los comprás, pagás el de venta. Cambiá el número por el de tu banco.`,
    campos: [num('m', 'Monto', 100), op('q', 'Querés', 'v', [['v', 'Vender dólares'], ['c', 'Comprar dólares con lempiras']]), num('t', 'Precio del dólar', D.dolar[0], 'lempiras')],
    calcular(v) { if (!(v.m > 0 && v.t > 0)) return error('Completá el monto y el precio.'); const s = v.q === 'v'; return salida(s ? 'Te dan' : 'Comprás', s ? v.m * v.t : v.m / v.t, [s ? ['Si te pagan 20 centavos menos por dólar', v.m * (v.t - 0.2)] : ['Con un dólar 20 centavos más caro', v.m / (v.t + 0.2), 'num', 'dólares']], s ? `Por ${n(v.m)} dólares te dan <strong>${$f(v.m * v.t)}</strong>.` : `Con ${$f(v.m)} comprás <strong>${n(v.m / v.t)} dólares</strong>. Usá el precio de venta, que es más alto que el de compra.`, s ? {} : { f: 'num', u: 'dólares' }); },
    claves: [/dolar|\busd\b|lempiras a/], desdeTexto: h => ({ m: primero(h), q: /lempiras a dolar|comprar/.test(h.texto) ? 'c' : undefined })
  });

  W({
    id: 'remesas', prioridad: 2, titulo: 'Remesas: cuánto llega a Honduras', tituloCorto: 'Remesas', corto: 'Con comisión, cambio e impuesto de 1%.',
    desc: 'Calculá cuántos lempiras recibe tu familia por una remesa desde Estados Unidos después de la comisión, el cambio y el impuesto.',
    fuentes: [F.dolar], ayuda: 'Desde enero de 2026 Estados Unidos cobra 1% a las remesas que se pagan en efectivo o con giros. No se cobra si se envían desde una cuenta bancaria o con una tarjeta emitida en ese país. Además de la comisión, mirá el cambio que te dan: ahí suele estar el costo escondido.',
    campos: [num('m', 'Envío', 300, 'dólares'), num('c', 'Comisión', 4, 'dólares'), num('t', 'Lempiras por dólar que te pagan', 26.6, 'lempiras'), siNo('e', '¿Se envía pagando en efectivo?', 'si')],
    calcular(v) { if (!(v.m > 0 && v.t > 0)) return error('Completá el envío y el cambio.'); const i = v.e === 'si' ? v.m * 0.01 : 0, r = v.m * v.t, o = v.m * pos(D.dolar[0] - v.t); return salida('Recibe tu familia', r, [['Paga quien envía', v.m + pos(v.c) + i, 'num', 'dólares'], i && ['Impuesto de 1%', i, 'num', 'dólares'], ['Se pierde por el cambio', o], ['Costo total del envío', ((pos(v.c) + i) * D.dolar[0] + o) / r * 100, 'pct']], i ? `Enviando desde una cuenta de banco se ahorran <strong>${n(i)} dólares</strong> de impuesto.` : 'Al enviar desde una cuenta o tarjeta de Estados Unidos no se paga el 1%.'); },
    claves: [/remesa|enviar dinero|mandar (dinero|dolares)/], desdeTexto: h => ({ m: primero(h) })
  });

  W({
    id: 'comparar-remesadoras', prioridad: 3, titulo: 'Qué empresa de envíos conviene más', tituloCorto: 'Comparar envíos', corto: 'Comisión baja o mejor cambio.',
    desc: 'Compará dos empresas de remesas por los lempiras que llegan de verdad por cada dólar que sale.',
    fuentes: [F.dolar], ayuda: 'Una empresa puede anunciar envío gratis y pagar menos lempiras por dólar. Para compararlas se mira cuántos lempiras llegan por cada dólar que gasta quien envía.',
    campos: [num('m', 'Envío', 300, 'dólares'), num('a', 'Comisión de la primera', 0, 'dólares'), num('b', 'Lempiras por dólar de la primera', 26.2, 'lempiras'), num('c', 'Comisión de la segunda', 3.99, 'dólares'), num('d', 'Lempiras por dólar de la segunda', 26.75, 'lempiras')],
    calcular(v) { if (!(v.m > 0 && v.b > 0 && v.d > 0)) return error('Completá el envío y los dos cambios.'); const T = v.m + pos(v.a), x = v.m * v.b, y = pos(T - pos(v.c)) * v.d, d = x - y; return salida(d >= 0 ? 'La primera entrega más' : 'La segunda entrega más', Math.abs(d), [['Con la primera llegan', x], ['Con la segunda, gastando lo mismo', y], ['En un año, con un envío por mes', Math.abs(d) * 12]], `Gastando los mismos ${n(T)} dólares, conviene <strong>${d >= 0 ? 'la primera' : 'la segunda'}</strong>. Con otro monto puede cambiar.`); },
    claves: [/(comparar|mejor).*(remesa|envio)|western union|remitly/], desdeTexto: h => ({ m: primero(h) })
  });

  W({
    id: 'compra-en-dolares', prioridad: 4, titulo: 'Compra en dólares con tu tarjeta', tituloCorto: 'Compra en dólares', corto: 'Cuánto te cobran en lempiras.',
    desc: 'Calculá cuántos lempiras te cuesta una compra o suscripción en dólares con el cambio y el cargo de tu banco.',
    fuentes: [F.dolar], ayuda: 'El banco usa su precio de venta y puede sumar un cargo por compras en el exterior. Muchas tarjetas llevan la deuda en dólares aparte: si la pagás en lempiras, se convierte el día del pago.',
    campos: [num('m', 'Compra', 15, 'dólares'), num('t', 'Dólar de venta del banco', D.dolar[1], 'lempiras'), pct('c', 'Cargo del banco', 2), num('k', 'Veces por año', 12)],
    calcular(v) { if (!(v.m > 0 && v.t > 0)) return error('Completá la compra y el dólar.'); const x = v.m * v.t * (1 + pos(v.c) / 100), k = Math.max(1, entero(v.k)); return salida('Pagás', x, [['Cargo del banco', x - v.m * v.t], k > 1 && ['En el año', x * k]], `Una compra de ${n(v.m)} dólares te cuesta <strong>${$f(x)}</strong>.`); },
    claves: [/(compra|suscripcion|netflix|spotify).*(dolar)?/], desdeTexto: h => ({ m: primero(h) })
  });

  W({
    id: 'ahorrar-en-dolares', prioridad: 5, titulo: 'Ahorrar en lempiras o en dólares', tituloCorto: 'Ahorrar en dólares', corto: 'Qué te deja más según la suba del dólar.',
    desc: 'Compará guardar tu dinero en lempiras con interés o pasarlo a dólares y mirá cuánto tendría que subir el dólar para empatar.',
    fuentes: [F.tasas, F.dolar], ayuda: `En noviembre de 2026 los depósitos nuevos pagaban en promedio ${n(D.tasa.plazo)}% en lempiras y 4.37% en dólares. Los dólares se compran al precio de venta y se venden al de compra: esa diferencia es un costo.`,
    campos: [din('m', 'Ahorros', 50000), num('k', 'Meses', 12, 'meses'), pct('a', 'Interés en lempiras por año', D.tasa.plazo), pct('b', 'Interés en dólares por año', 4.37), pct('s', 'Suba del dólar por año', 1.5)],
    calcular(v) { if (!(v.m > 0 && v.k > 0)) return error('Completá los ahorros y los meses.'); const y = v.k / 12, a = v.m * (1 + pos(v.a) / 100 * y), u = v.m / D.dolar[1] * (1 + pos(v.b) / 100 * y), b = u * D.dolar[0] * Math.pow(1 + v.s / 100, y); return salida(a >= b ? 'En lempiras ganás más' : 'En dólares ganás más', Math.abs(a - b), [['En lempiras tendrías', a], ['En dólares tendrías', b], ['Para empatar, el dólar tendría que subir por año', (Math.pow(a / (u * D.dolar[0]), 1 / y) - 1) * 100, 'pct']], 'Nadie sabe cuánto va a subir el dólar. Tener una parte en cada moneda baja el riesgo.'); },
    claves: [/ahorrar.*dolar|dolar.*ahorr/], desdeTexto: h => ({ m: primero(h), k: h.meses })
  });
})();
