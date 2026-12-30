/* República Dominicana: préstamos, ahorro, San, remesas y dólar */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.do.util;
  const { $f, n, D, F, entero, pos, neto, pago, mensual, tasaDe, alAnio, error, salida, R, din, pct, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'finanzas' }, d));
  const plata = h => ({ m: primero(h), k: h.meses || (h.anios ? h.anios * 12 : undefined), t: h.pct });
  const F_GAR = { t: 'Revista Mercado: cuánto recuperas si quiebra un banco', url: 'https://revistamercado.do/money-invest/cuanto-recuperas-quiebra-banco-rd/' };

  T({
    id: 'prestamo-personal', prioridad: 1, titulo: 'Calculadora de préstamo personal', tituloCorto: 'Préstamo personal', corto: 'Cuota, intereses y costo real.',
    desc: 'Calcula la cuota de un préstamo en República Dominicana con seguro y gastos de cierre, y su costo real por año.',
    fuentes: [F.tasas], ayuda: `En noviembre de 2026 los préstamos de consumo de los bancos promediaban ${n(D.tasa.consumo)}% por año. Algunos bancos descuentan gastos de cierre al entregar el dinero: ponlos para ver el costo real.`,
    campos: [din('m', 'Monto', 200000), pct('t', 'Tasa por año', D.tasa.consumo), num('k', 'Cuotas', 36, 'meses'), din('s', 'Seguro por mes', 0), pct('g', 'Gastos de cierre', 0)],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && k)) return error('Completa el monto y las cuotas.'); const c = pago(v.m, mensual(v.t), k) + pos(v.s), g = v.m * Math.min(90, pos(v.g)) / 100, t = c * k; return salida('Cuota por mes', c, [['Total a pagar', t], ['Intereses y seguro', t - v.m], g && ['Recibes en tu cuenta', v.m - g], ['Costo real por año', alAnio(tasaDe(v.m - g, c, k)), 'pct']], `Por cada 100 pesos que te prestan devuelves <strong>${n(t / (v.m - g) * 100, 0)}</strong>.`, { barra: [['Préstamo', v.m, COR.a], ['Intereses y seguro', t - v.m, COR.b]] }); },
    claves: [/prestamo|credito|cuota/], desdeTexto: plata
  });

  T({
    id: 'prestamista', prioridad: 4, titulo: 'Préstamo de un prestamista: qué tasa te cobran', tituloCorto: 'Tasa del prestamista', corto: 'El interés escondido en tu cuota.',
    desc: 'Pon lo que recibiste y lo que pagas por semana, quincena o mes y mira cuánto es el interés por año.',
    fuentes: [F.tasas], ayuda: `Muchos préstamos informales dicen "10 por ciento" y es por mes, o piden una cuota diaria o semanal. Aquí se saca la tasa por año para compararla con la de un banco: ${n(D.tasa.consumo)}% en noviembre de 2026. Nunca entregues tu tarjeta de cobro ni tu clave como garantía.`,
    campos: [din('m', 'Dinero que recibiste', 10000), din('c', 'Cuota', 1300), op('p', 'Pagas cada', '52', [['52', 'Semana'], ['24', 'Quincena'], ['12', 'Mes'], ['312', 'Día, de lunes a sábado']]), num('k', 'Cantidad de cuotas', 13, 'cuotas')],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && v.c > 0 && k)) return error('Completa los datos.'); if (v.c * k <= v.m) return error('Las cuotas suman menos que lo que te prestaron.'); const i = tasaDe(v.m, v.c, k), a = i * v.p * 100, b = pago(v.m, D.tasa.consumo / 100 / v.p, k); return salida('Te cobran por año', a, [['Por mes', a / 12, 'pct'], ['Total que devuelves', v.c * k], ['Solo intereses', v.c * k - v.m], ['En un banco, la cuota sería', b]], `Pagas <strong>${$f(v.c * k - v.m)}</strong> por usar ${$f(v.m)}. Es ${n(a / D.tasa.consumo, 0)} veces la tasa de un banco.`, { f: 'pct' }); },
    claves: [/prestamista|usur|san antonio|10 por ciento mensual/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1] })
  });

  T({
    id: 'contado-o-cuotas', prioridad: 5, titulo: 'Contado o cuotas en la tienda', tituloCorto: 'Contado o cuotas', corto: 'Cuánto pagas de más.',
    desc: 'Compara el precio al contado con el de las cuotas de una tienda y mira qué interés te cobran de verdad.',
    fuentes: [F.tasas], ayuda: 'Con el precio al contado, la inicial y las cuotas se saca la tasa por año. Mira si la cuota trae seguros o garantías que no pediste.',
    campos: [din('p', 'Precio al contado', 28000), din('e', 'Inicial', 3000), din('c', 'Cuota por mes', 2300), num('k', 'Cuotas', 18, 'meses')],
    calcular(v) { const k = entero(v.k), m = v.p - pos(v.e); if (!(v.p > 0 && v.c > 0 && k && m > 0)) return error('Completa los datos.'); const t = v.c * k + pos(v.e), a = v.c * k > m ? tasaDe(m, v.c, k) * 1200 : 0; return salida('Pagas de más', t - v.p, [['Total en cuotas', t], ['Interés por año', a, 'pct'], ['Guardando la cuota lo compras en', Math.ceil(v.p / v.c), 'num', 'meses']], t > v.p ? `En cuotas pagas un <strong>${n((t / v.p - 1) * 100, 0)}%</strong> más. ${a > D.tasa.consumo ? `Un préstamo de banco, a ${n(D.tasa.consumo)}%, saldría más barato.` : ''}` : 'Las cuotas no tienen recargo: si puedes pagarlas, convienen.'); },
    claves: [/contado|inicial.*cuota|tienda.*cuota/], desdeTexto: h => ({ p: h.montos[0], c: h.montos[1], k: h.meses })
  });

  T({
    id: 'tarjeta-de-credito', prioridad: 3, titulo: 'Deuda de tarjeta de crédito', tituloCorto: 'Tarjeta de crédito', corto: 'Cuánto tardas en salir.',
    desc: 'Calcula en cuántos meses terminas de pagar la tarjeta y cuánto se va en intereses según lo que pagas.',
    fuentes: [F.tasas], ayuda: 'La tasa de tu tarjeta está en el estado de cuenta, como tasa anual. El 48% es un ejemplo: cambia según el banco y la tarjeta. La cuenta supone que no vuelves a usarla y no incluye cargos por mora.',
    campos: [din('m', 'Deuda', 60000), din('c', 'Lo que pagas por mes', 5000), pct('t', 'Tasa por año', D.tasa.tarjeta)],
    calcular(v) { if (!(v.m > 0 && v.c > 0)) return error('Completa la deuda y el pago.'); const i = mensual(v.t), f = c => { let s = v.m, k = 0, t = 0; while (s > 0.01 && k < 1200) { const q = s * i; if (c <= q) return null; t += q; s = s + q - c; k++; } return { k, t }; }, r = f(v.c), z = f(v.c * 1.5); if (!r) return error(`Con ese pago no cubres los intereses del mes (${$f(v.m * i)}). La deuda crece.`); return salida('Terminas de pagar en', r.k, [['Intereses', r.t], ['Total que pagas', v.m + r.t], ['Pagando la mitad más por mes', z.k, 'num', 'meses'], ['Ahorrarías', r.t - z.t]], `Tardas <strong>${r.k} meses</strong> y pagas ${$f(r.t)} de intereses. Pasar la deuda a un préstamo de consumo suele bajar la tasa.`, { f: 'num', u: 'meses' }); },
    claves: [/tarjeta/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1], t: h.pct })
  });

  T({
    id: 'cambiar-de-prestamo', prioridad: 11, titulo: 'Pasar tu préstamo a otro banco', tituloCorto: 'Cambiar de préstamo', corto: 'Si conviene una tasa más baja.',
    desc: 'Compara tu préstamo actual con la oferta de otro banco, contando los gastos y la penalidad por salir.',
    fuentes: [F.tasas], ayuda: 'Pide la carta de saldo a tu banco y pregunta si hay penalidad por pagar antes. En hipotecas suma abogado, tasación y registro de la nueva hipoteca.',
    campos: [din('m', 'Lo que debes hoy', 900000), num('k', 'Meses que faltan', 96, 'meses'), pct('a', 'Tasa actual', 16), pct('b', 'Tasa del otro banco', 12), din('g', 'Gastos y penalidad', 35000)],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && k)) return error('Completa la deuda y los meses.'); const a = pago(v.m, mensual(v.a), k), b = pago(v.m, mensual(v.b), k), x = (a - b) * k - pos(v.g); return salida(x > 0 ? 'Te ahorras en total' : 'Pierdes si te cambias', Math.abs(x), [['Cuota actual', a], ['Cuota nueva', b], a > b && ['Recuperas los gastos en', Math.ceil(pos(v.g) / (a - b)), 'num', 'meses']], x > 0 ? `La cuota baja <strong>${$f(a - b)}</strong> por mes. Mantén el mismo plazo: si lo alargas, puedes terminar pagando más.` : 'La diferencia no alcanza para cubrir los gastos.'); },
    claves: [/(cambiar|pasar|mudar|refinanci).*(prestamo|hipoteca|banco)|refinanci/], desdeTexto: h => ({ m: primero(h), k: h.meses })
  });

  T({
    id: 'abono-a-capital', prioridad: 12, titulo: 'Abonar a capital: cuánto te ahorras', tituloCorto: 'Abono a capital', corto: 'Menos meses y menos intereses.',
    desc: 'Mira cuántos meses e intereses te quitas si pagas un monto extra a tu préstamo.',
    fuentes: [], ayuda: 'Pide que el pago extra vaya a capital y que mantengan la cuota, así se acorta el tiempo. Si el banco baja la cuota y deja el mismo plazo, el ahorro es menor. Pregunta si hay penalidad.',
    campos: [din('m', 'Lo que debes hoy', 600000), num('k', 'Meses que faltan', 60, 'meses'), pct('t', 'Tasa por año', 14), din('x', 'Abono extra hoy', 50000), din('e', 'Extra cada mes', 0)],
    calcular(v) { const k = entero(v.k), i = mensual(v.t); if (!(v.m > 0 && k)) return error('Completa la deuda y los meses.'); if (v.x >= v.m) return error('Con ese abono saldas el préstamo completo.'); const c = pago(v.m, i, k); let s = v.m - pos(v.x), t = 0, j = 0; while (s > 0.01 && j < 1200) { const q = s * i; t += q; s = s + q - c - pos(v.e); j++; } const o = c * k - v.m; return salida('Te ahorras en intereses', o - t, [['Cuota', c], ['Terminas en', j, 'num', 'meses'], ['Meses menos', k - j, 'num'], ['Intereses que quedaban', o]], `Terminas <strong>${k - j} meses antes</strong>.`); },
    claves: [/abon.*capital|adelantar.*(cuota|prestamo)|pago extra/], desdeTexto: h => ({ m: h.montos[0], x: h.montos[1], k: h.meses })
  });

  T({
    id: 'cuanto-me-prestan', prioridad: 6, titulo: 'Cuánto me prestan según mi sueldo', tituloCorto: 'Cuánto me prestan', corto: 'Para una casa, un carro u otro gasto.',
    desc: 'Calcula el préstamo máximo que cabe en tu sueldo, con las deudas que ya tienes.',
    fuentes: [F.tasas, F.isr], ayuda: `Los bancos miran que todas tus cuotas no pasen de una parte de tu ingreso: 30% a 40% es lo habitual. Las tasas promedio de noviembre de 2026 eran ${n(D.tasa.casa)}% para vivienda y ${n(D.tasa.consumo)}% para consumo.`,
    campos: [din('s', 'Ingresos del hogar por mes, ya con descuentos', 80000), din('d', 'Cuotas que ya pagas', 6000), pct('p', 'Parte del ingreso para cuotas', 35), op('q', 'Es para', 'casa', [['casa', 'Vivienda'], ['consumo', 'Carro u otro gasto']]), num('y', 'Años para pagar', 20, 'años')],
    calcular(v) { const k = entero(v.y * 12), c = pos(v.s) * Math.min(100, pos(v.p)) / 100 - pos(v.d); if (!(v.s > 0 && k)) return error('Completa los ingresos y los años.'); if (c <= 0) return error('Las cuotas que ya pagas ocupan todo el espacio.'); const t = D.tasa[v.q], m = c / pago(1, mensual(t), k); return salida('Te prestarían hasta', m, [['Cuota máxima', c], ['Tasa usada', t, 'pct'], v.q === 'casa' && ['Vivienda, con 20% de inicial', m / 0.8]], `Con una cuota de ${$f(c)} puedes pedir cerca de <strong>${$f(m)}</strong>.`); },
    claves: [/cuanto me prest|capacidad de|me presta/], desdeTexto: h => ({ s: primero(h), y: h.anios })
  });

  T({
    id: 'prestamo-hipotecario', prioridad: 2, titulo: 'Calculadora de préstamo hipotecario', tituloCorto: 'Préstamo hipotecario', corto: 'Cuota, inicial y sueldo que piden.',
    desc: 'Calcula la cuota de un préstamo para comprar vivienda en República Dominicana y qué ingreso hace falta.',
    fuentes: [F.tasas], ayuda: `La tasa hipotecaria promedio era ${n(D.tasa.casa)}% en noviembre de 2026. Casi siempre es fija solo los primeros meses o años y después cambia: por eso te mostramos la cuota si sube tres puntos. Suma los seguros de vida y de incendio.`,
    campos: [din('p', 'Precio de la vivienda', 5500000), pct('i', 'Inicial', 20), pct('t', 'Tasa por año', D.tasa.casa), num('y', 'Años', 20, 'años'), din('s', 'Seguros por mes', 3000)],
    calcular(v) { const m = pos(v.p) * (1 - Math.min(100, pos(v.i)) / 100), k = entero(v.y * 12); if (!(m > 0 && k)) return error('Completa el precio y los años.'); const c = pago(m, mensual(v.t), k) + pos(v.s), d = pago(m, mensual(v.t + 3), k) + pos(v.s); return salida('Cuota por mes', c, [['Inicial', v.p - m], ['Préstamo', m], ['Ingreso del hogar que piden (35%)', c / 0.35], ['Total de intereses', (c - pos(v.s)) * k - m], ['Cuota si la tasa sube 3 puntos', d]], `Pagas <strong>${$f(c)}</strong> por mes durante ${n(v.y)} años. Antes de firmar pregunta hasta cuándo es fija la tasa.`, { barra: [['Inicial', v.p - m, COR.c], ['Préstamo', m, COR.a], ['Intereses', (c - pos(v.s)) * k - m, COR.b]] }); },
    claves: [/hipotec|(comprar|prestamo).*(casa|apartamento|vivienda)/], desdeTexto: h => ({ p: primero(h), y: h.anios })
  });

  T({
    id: 'certificado-financiero', prioridad: 7, titulo: 'Certificado financiero: cuánto te rinde', tituloCorto: 'Certificado financiero', corto: 'Intereses, impuesto e inflación.',
    desc: 'Calcula cuánto ganas con un certificado financiero en el banco después del impuesto y de la inflación.',
    fuentes: [F.tasas, F.inflacion, F_GAR], ayuda: `Los certificados pagaban en promedio ${n(D.tasa.certificado)}% por año en noviembre de 2026, y las cuentas de ahorro, ${n(D.tasa.ahorro)}%. La retención sobre los intereses la hace el banco: pregunta cuánto te aplican, porque la Ley 30-26 cambió estas reglas. El impuesto viene en 10% para que la cuenta sea prudente.`,
    campos: [din('m', 'Monto', 100000), pct('t', 'Tasa por año', D.tasa.certificado), num('k', 'Plazo', 12, 'meses'), pct('r', 'Retención sobre los intereses', 10), siNo('c', '¿Los intereses se quedan en el certificado?')],
    calcular(v) { const k = pos(v.k); if (!(v.m > 0 && k)) return error('Completa el monto y el plazo.'); const i = mensual(v.t) * (1 - Math.min(100, pos(v.r)) / 100), g = v.c === 'si' ? v.m * (Math.pow(1 + i, k) - 1) : v.m * i * k, e = v.m * (Math.pow(1 + D.inflacion / 100, k / 12) - 1); return salida('Ganas en total', g, [['Recibes por mes', v.m * i], ['Al final tienes', v.m + g], ['Lo que se come la inflación', e], ['Ganancia real', g - e]], [`En ${n(k)} meses ganas <strong>${$f(g)}</strong>.`, g < e ? 'No alcanza para empatar con la inflación, pero pierdes menos que con el dinero guardado.' : '', v.m > D.asegurado ? `El Estado garantiza hasta ${$f(D.asegurado)} por persona en cada banco.` : '']); },
    claves: [/certificado|plazo fijo|invertir|rinde/], desdeTexto: plata
  });

  T({
    id: 'deposito-garantizado', prioridad: 16, titulo: 'Qué recuperas si quiebra tu banco', tituloCorto: 'Depósitos garantizados', corto: `Hasta ${n(D.asegurado)} pesos por persona.`,
    desc: 'Mira cuánto de tu dinero está garantizado si tu banco cierra y cómo repartirlo para cubrirlo todo.',
    fuentes: [F_GAR], ayuda: 'El Fondo de Contingencia cubre a cada persona por banco, sumando todas sus cuentas y certificados. Cubre bancos y asociaciones de ahorros y préstamos. Las cooperativas no están en este fondo.',
    campos: [din('m', 'Dinero que tienes en ese banco', 3500000), op('q', 'Es un', 'banco', [['banco', 'Banco o asociación de ahorros'], ['coop', 'Cooperativa']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); if (v.q === 'coop') return salida('Garantizado por el fondo', 0, [['Sin esa garantía', v.m]], 'Las cooperativas no participan en el Fondo de Contingencia. Pregunta qué respaldo tiene la tuya y revisa que la supervise el Idecoop.'); const x = Math.min(v.m, D.asegurado); return salida('Garantizado', x, [['Sin garantía', v.m - x], ['Bancos para cubrirlo todo', Math.ceil(v.m / D.asegurado), 'num']], v.m > x ? `Quedan <strong>${$f(v.m - x)}</strong> sin garantía. Puedes repartirlos en otro banco.` : 'Todo tu dinero está dentro de la garantía.'); },
    claves: [/quiebr.*banco|garantizad|seguro.*deposito/], desdeTexto: h => ({ m: primero(h) })
  });

  T({
    id: 'san', prioridad: 8, titulo: 'Calculadora de San: turnos, manos y totales', tituloCorto: 'El San', corto: 'Cuánto recibes y si te conviene tu turno.',
    desc: 'Organiza un San: cuánto recibe cada uno, cuánto dura y si tu número es un préstamo o un ahorro.',
    fuentes: [F.tasas], ayuda: 'En el San todos ponen lo mismo y en cada turno uno recibe todo. Nadie paga ni gana intereses: los primeros reciben un préstamo sin costo y los últimos ahorran sin ganancia. No tiene respaldo legal ni garantía, así que depende de la confianza en el grupo. Si quien organiza cobra una mano, ponla.',
    campos: [din('c', 'Lo que pone cada uno por turno', 2000), num('k', 'Personas', 12), op('p', 'Se paga cada', '24', [['52', 'Semana'], ['24', 'Quincena'], ['12', 'Mes']]), num('t', 'Tu turno', 5), num('m', 'Manos que cobra quien organiza', 0)],
    calcular(v) { const k = entero(v.k), t = entero(v.t); if (!(v.c > 0 && k > 1)) return error('Completa el aporte y las personas.'); if (t < 1 || t > k) return error(`Tu turno tiene que estar entre 1 y ${k}.`); const r = v.c * k, tot = v.c * (k + pos(v.m)), meses = k / (v.p / 12), i = D.tasa.certificado / 100 / v.p, x = r * Math.pow(1 + i, k - t) - v.c * ((Math.pow(1 + i, k) - 1) / i); return salida('Recibes en tu turno', r, [['Pones en total', tot], ['Dura', meses, 'num', 'meses'], ['Cuando te toca, ya pusiste', v.c * t], v.m > 0 && ['Te cuesta la organización', tot - r]], [t <= k / 2 ? `Con el turno ${t} recibes temprano: es como un préstamo sin intereses.` : `Con el turno ${t} recibes tarde: es un ahorro sin ganancia.`, x < 0 ? `En un certificado habrías ganado cerca de ${$f(-x)}.` : ''], {}); },
    claves: [/\bsan\b|\bsociedad\b|tanda/], desdeTexto: h => ({ c: primero(h) })
  });

  T({
    id: 'inflacion', prioridad: 13, titulo: 'Calculadora de inflación', tituloCorto: 'Inflación', corto: 'Cuánto compra hoy tu dinero.',
    desc: 'Mira cuánto poder de compra pierde tu dinero guardado y qué monto necesitarás para comprar lo mismo.',
    fuentes: [F.inflacion], ayuda: `La inflación de los doce meses hasta noviembre de 2026 fue de ${n(D.inflacion)}%, según el Banco Central. Su meta es de 4% por año, con un punto de margen.`,
    campos: [din('m', 'Monto', 50000), pct('i', 'Inflación por año', D.inflacion), num('y', 'Años', 5, 'años')],
    calcular(v) { if (!(v.m > 0 && v.y > 0)) return error('Completa el monto y los años.'); const f = Math.pow(1 + pos(v.i) / 100, v.y); return salida('Necesitarás para comprar lo mismo', v.m * f, [['Si lo guardas, comprará como', v.m / f], ['Precios más caros en total', (f - 1) * 100, 'pct']], `En ${n(v.y)} años, ${$f(v.m)} guardados comprarán lo que hoy compran <strong>${$f(v.m / f)}</strong>.`); },
    claves: [/inflacion|poder de compra/], desdeTexto: h => ({ m: primero(h), y: h.anios, i: h.pct })
  });

  T({
    id: 'presupuesto', prioridad: 9, titulo: 'Presupuesto del hogar por quincena', tituloCorto: 'Presupuesto', corto: 'Que la quincena llegue.',
    desc: 'Reparte tu ingreso entre gastos fijos, comida, transporte, deudas y ahorro, y mira cuánto te sobra o falta.',
    fuentes: [F.canasta], ayuda: `Pon los montos del mes y te lo mostramos también por quincena. Como guía, una familia promedio gasta ${$f(D.canasta)} por mes en la canasta que mide el Banco Central.`,
    campos: [din('i', 'Ingresos del hogar por mes', 65000), din('a', 'Alquiler o cuota de la casa', 18000), din('s', 'Luz, agua, internet y gas', 6500), din('c', 'Comida', 18000), din('t', 'Transporte', 7000), din('d', 'Deudas', 5000), din('o', 'Otros gastos', 5000)],
    calcular(v) { if (!(v.i > 0)) return error('Escribe tus ingresos.'); const g = pos(v.a) + pos(v.s) + pos(v.c) + pos(v.t) + pos(v.d) + pos(v.o), x = v.i - g; return salida(x >= 0 ? 'Te sobra por mes' : 'Te falta por mes', Math.abs(x), [['Por quincena', Math.abs(x) / 2], ['Gastos por quincena', g / 2], ['La casa se lleva', (pos(v.a) + pos(v.s)) / v.i * 100, 'pct'], ['Las deudas se llevan', pos(v.d) / v.i * 100, 'pct'], x > 0 && ['Un fondo de tres meses lo juntas en', Math.ceil(g * 3 / x), 'num', 'meses']], x >= 0 ? `Gastas ${$f(g)} y te quedan <strong>${$f(x)}</strong>. Apártalos el día que cobras.` : `Gastas <strong>${$f(-x)}</strong> más de lo que entra. Mira primero las deudas con más interés.`, { barra: [['Casa y servicios', pos(v.a) + pos(v.s), COR.a], ['Comida', pos(v.c), COR.c], ['Transporte', pos(v.t), COR.d], ['Deudas', pos(v.d), COR.b], ['Otros', pos(v.o), COR.e]] }); },
    claves: [/presupuesto|quincena/], desdeTexto: h => ({ i: primero(h) })
  });

  T({
    id: 'meta-de-ahorro', prioridad: 10, titulo: 'Cuánto ahorrar para llegar a una meta', tituloCorto: 'Meta de ahorro', corto: 'Por quincena, para la inicial, un viaje o los quince.',
    desc: 'Calcula cuánto guardar cada quincena para juntar un monto en la fecha que quieres.',
    fuentes: [F.tasas], ayuda: `Divide la meta entre las quincenas que faltan y suma los intereses si lo guardas en el banco. Una cuenta de ahorro paga cerca de ${n(D.tasa.ahorro)}% por año y un certificado, cerca de ${n(D.tasa.certificado)}%.`,
    campos: [din('m', 'Meta', 150000), din('a', 'Ya tienes', 10000), num('k', 'Meses que faltan', 18, 'meses'), pct('t', 'Interés por año', D.tasa.ahorro)],
    calcular(v) { const q = entero(v.k * 2), i = pos(v.t) / 2400; if (!(v.m > 0 && q)) return error('Completa la meta y los meses.'); const f = Math.pow(1 + i, q), r = v.m - pos(v.a) * f; if (r <= 0) return error('Con lo que tienes ya llegas a la meta.'); const c = i ? r * i / (f - 1) : r / q; return salida('Guarda por quincena', c, [['Por mes', c * 2], ['Quincenas', q, 'num'], ['Ganas en intereses', v.m - pos(v.a) - c * q]], `Son ${q} quincenas de <strong>${$f(c)}</strong>. Si recibes la regalía, abónala y bajas la cuota.`); },
    claves: [/ahorrar|meta|juntar/], desdeTexto: h => ({ m: primero(h), k: h.meses || (h.anios ? h.anios * 12 : undefined) })
  });

  /* ---------- Dólar y remesas ---------- */
  const Q = d => R(Object.assign({ cat: 'dolar' }, d));
  const usd = (id, l, x, nota) => num(id, l, x, 'dólares', nota);
  Q({
    id: 'dolares-a-pesos', prioridad: 1, titulo: 'Dólares a pesos dominicanos', tituloCorto: 'Dólares a pesos', corto: 'Con el precio de tu banco.',
    desc: 'Pasa de dólares a pesos dominicanos o al revés con el precio que te da el banco o el agente de cambio.',
    fuentes: [F.dolar], ayuda: `El Banco Central publicó ${n(D.dolar[0])} para la compra y ${n(D.dolar[1])} para la venta el 30 de diciembre de 2026. Si tú vendes dólares te pagan el precio de compra, que es el más bajo. Cada banco tiene el suyo: cámbialo por el que te ofrecen.`,
    campos: [op('q', '¿Qué vas a hacer?', 'vendo', [['vendo', 'Vender dólares'], ['compro', 'Comprar dólares']]), usd('m', 'Dólares', 500), num('p', 'Precio por dólar', D.dolar[0], 'pesos', 'El que te ofrecen hoy.')],
    calcular(v) { if (!(v.m > 0 && v.p > 0)) return error('Completa los dólares y el precio.'); const x = v.m * v.p; return salida(v.q === 'vendo' ? 'Recibes' : 'Pagas', x, [['Si el precio cambia un peso', v.m], ['Al precio del Banco Central', v.m * D.dolar[v.q === 'vendo' ? 0 : 1]]], `${v.q === 'vendo' ? 'Por' : 'Para comprar'} ${n(v.m)} dólares ${v.q === 'vendo' ? 'te dan' : 'necesitas'} <strong>${$f(x)}</strong>.`); },
    claves: [/dolar|\busd\b/], desdeTexto: h => ({ m: primero(h), q: /comprar|compro/.test(h.texto) ? 'compro' : undefined })
  });
  Q({
    id: 'remesas', prioridad: 2, titulo: 'Remesas: cuánto llega de verdad', tituloCorto: 'Remesas', corto: 'Con comisión y tasa de cambio.',
    desc: 'Compara dos formas de enviar dinero a República Dominicana y mira por cuál llegan más pesos.',
    fuentes: [F.dolar], ayuda: `Una empresa puede cobrar poca comisión y dar un precio más bajo por el dólar. Lo que importa es cuántos pesos llegan. El Banco Central pagaba ${n(D.dolar[0])} el 30 de diciembre de 2026.`,
    campos: [usd('m', 'Dólares que envían', 200), num('ca', 'Comisión de la primera', 5, 'dólares'), num('pa', 'Precio del dólar en la primera', 60, 'pesos'), num('cb', 'Comisión de la segunda', 1.99, 'dólares'), num('pb', 'Precio del dólar en la segunda', 58.8, 'pesos')],
    calcular(v) { if (!(v.m > 0 && v.pa > 0 && v.pb > 0)) return error('Completa los datos.'); const a = pos(v.m - pos(v.ca)) * v.pa, b = pos(v.m - pos(v.cb)) * v.pb, x = Math.max(a, b); return salida(a >= b ? 'Con la primera llegan' : 'Con la segunda llegan', x, [['Primera', a], ['Segunda', b], ['Diferencia', Math.abs(a - b)], ['Costo total del mejor envío', pos(v.m * D.dolar[0] - x)]], `Con ${n(v.m)} dólares en total, contando la comisión, ${a >= b ? 'la primera' : 'la segunda'} deja <strong>${$f(Math.abs(a - b))}</strong> más.`); },
    claves: [/remesa|enviar dinero|western|remitly/], desdeTexto: h => ({ m: primero(h) })
  });
  Q({
    id: 'ahorrar-en-dolares', prioridad: 3, titulo: 'Ahorrar en pesos o en dólares', tituloCorto: 'Pesos o dólares', corto: 'Cuánto tiene que subir el dólar.',
    desc: 'Compara un certificado en pesos con guardar dólares y mira a qué precio del dólar quedan iguales.',
    fuentes: [F.tasas, F.dolar], ayuda: 'El certificado en pesos paga más interés. Los dólares ganan si el precio sube lo suficiente. Se cuenta también que compras caro y vendes barato.',
    campos: [din('m', 'Monto en pesos', 200000), pct('p', 'Interés en pesos por año', D.tasa.certificado), pct('u', 'Interés en dólares por año', 2), num('c', 'Dólar para comprar hoy', D.dolar[1], 'pesos'), num('b', 'Diferencia entre compra y venta', 2.8, 'pesos'), num('y', 'Años', 1, 'años')],
    calcular(v) { if (!(v.m > 0 && v.c > 0 && v.y > 0)) return error('Completa los datos.'); const a = v.m * Math.pow(1 + pos(v.p) / 100, v.y), d = v.m / v.c * Math.pow(1 + pos(v.u) / 100, v.y), e = a / d + pos(v.b); return salida('El dólar tendría que llegar a', e, [['Tendrías en pesos', a], ['Tendrías en dólares', d, 'num', 'dólares'], ['Suba necesaria', (e / v.c - 1) * 100, 'pct']], `Si dentro de ${n(v.y)} ${v.y === 1 ? 'año' : 'años'} el dólar se vende a más de <strong>${$f(e)}</strong>, habrías ganado más en dólares. Si no, en pesos.`); },
    claves: [/(ahorrar|guardar|invertir).*dolar|pesos o dolares/], desdeTexto: h => ({ m: primero(h), y: h.anios })
  });
})();
