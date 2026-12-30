/* Cuba: dólar, remesas, inflación, ahorro y crédito */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.cu.util;
  const { $f, n, usd, D, F, entero, pos, TASAS, TASAS_LIBRES, pago, mensual, error, salida, R, din, pct, num, dol, op, siNo, tasa, COR, primero } = U;
  const K = d => R(Object.assign({ cat: 'dolar' }, d)), M = d => R(Object.assign({ cat: 'finanzas' }, d));
  const eur = x => '€ ' + n(x);
  const DIA = 'Son los precios del 30 de diciembre de 2026. Cambian todos los días: si tienes uno más nuevo, úsalo.';
  const CALLE = 'El de la calle es el promedio que calcula elTOQUE con anuncios de compra y venta. No es un precio oficial.';

  K({
    id: 'dolar-a-peso', prioridad: 14, titulo: 'Dólares a pesos cubanos', tituloCorto: 'Dólar a peso cubano', corto: 'Con cada una de las tasas.',
    desc: 'Convierte dólares a pesos cubanos y compara cuánto te dan en la calle, en CADECA y en el banco.',
    fuentes: [F.cambio, F.toque], ayuda: `${DIA} ${CALLE} Las tasas fijas de 24 y 120 pesos se usan para trámites y cuentas de empresas: casi nadie puede cambiar a ese precio.`,
    campos: [dol('d', 'Dólares', 100), op('q', 'Dónde los cambias', 'informal', TASAS), din('o', 'O el precio que te ofrecen', 0, 'Si lo completas, usamos este.')],
    calcular(v) { if (!(v.d > 0)) return error('Escribe cuántos dólares.'); const t = v.o > 0 ? v.o : D.cambio.usd[v.q][1], x = v.d * t, i = v.d * D.cambio.usd.informal[1]; return salida('Son', x, [['Pesos por dólar', t], ['En la calle serían', i], ['En CADECA', v.d * D.cambio.usd.cadeca[1]], ['En el banco', v.d * D.cambio.usd.banco[1]]], `${usd(v.d)} son <strong>${$f(x)}</strong>.`, { ranking: { titulo: 'Cuánto te dan en cada lugar', filas: TASAS_LIBRES.map(([id, l]) => ({ id, l, v: v.d * D.cambio.usd[id][1] })).sort((a, b) => b.v - a.v), actual: v.o > 0 ? '' : v.q, nota: 'Precios del 30 de diciembre de 2026.' } }); },
    claves: [/dolar|usd/], desdeTexto: h => ({ d: primero(h) })
  });

  K({
    id: 'peso-a-dolar', prioridad: 13, titulo: 'Pesos cubanos a dólares', tituloCorto: 'Peso cubano a dólar', corto: 'Cuántos dólares compras.',
    desc: 'Convierte pesos cubanos a dólares con el precio de la calle, el de CADECA y el del banco.',
    fuentes: [F.cambio, F.toque], ayuda: `${DIA} ${CALLE} En CADECA y en los bancos la venta tiene turnos y límites por persona.`,
    campos: [din('p', 'Pesos cubanos', 50000), op('q', 'Dónde los compras', 'informal', TASAS_LIBRES)],
    calcular(v) { if (!(v.p > 0)) return error('Escribe cuántos pesos.'); const f = k => v.p / D.cambio.usd[k][2]; return salida('Compras', usd(f(v.q)), [['Pesos por dólar', D.cambio.usd[v.q][2]], ['En la calle', usd(f('informal')), 'texto'], ['En CADECA', usd(f('cadeca')), 'texto'], ['En el banco', usd(f('banco')), 'texto']], `${$f(v.p)} son <strong>${usd(f(v.q))}</strong>.`, { f: 'texto' }); },
    claves: [/pesos?( cubanos?)? a dolar|cup a usd/], desdeTexto: h => ({ p: primero(h) })
  });

  K({
    id: 'euro-a-peso', prioridad: 15, titulo: 'Euros a pesos cubanos', tituloCorto: 'Euro a peso cubano', corto: 'Calle, CADECA y banco.',
    desc: 'Convierte euros a pesos cubanos y mira dónde te dan más.',
    fuentes: [F.cambio, F.toque], ayuda: `${DIA} ${CALLE}`,
    campos: [num('d', 'Euros', 100, 'EUR'), op('q', 'Dónde los cambias', 'cadeca', Object.entries(D.cambio.eur).map(([k, x]) => [k, x[0]]))],
    calcular(v) { if (!(v.d > 0)) return error('Escribe cuántos euros.'); const E = D.cambio.eur, x = v.d * E[v.q][1]; return salida('Te dan', x, [['Pesos por euro', E[v.q][1]], ['En la calle', v.d * E.informal[1]], ['En CADECA', v.d * E.cadeca[1]], ['En el banco', v.d * E.banco[1]]], `${eur(v.d)} son <strong>${$f(x)}</strong>.`); },
    claves: [/euro/], desdeTexto: h => ({ d: primero(h) })
  });

  K({
    id: 'mlc-a-peso', prioridad: 15, titulo: 'MLC a pesos cubanos', tituloCorto: 'MLC a peso', corto: 'Con el precio que te ofrezcan.',
    desc: 'Calcula cuánto valen tus MLC en pesos y en dólares, y cuánto pierdes contra el dólar en efectivo.',
    fuentes: [F.toque], ayuda: 'El MLC es saldo en una tarjeta cubana y no tiene un precio oficial en la calle. Al 30 de diciembre los sitios que lo siguen daban cifras muy distintas, entre 581 y 949 pesos. Por eso conviene que pongas el que te ofrecen.',
    campos: [num('m', 'MLC', 100, 'MLC'), din('p', 'Pesos por cada MLC', 900), tasa()],
    calcular(v) { if (!(v.m > 0 && v.p > 0 && v.k > 0)) return error('Completa los MLC y los precios.'); const x = v.m * v.p; return salida('Son', x, [['En dólares en efectivo', usd(x / v.k), 'texto'], ['Contra el dólar en efectivo', (v.p / v.k - 1) * 100, 'pct']], `Cada MLC vale <strong>${n(v.p / v.k)}</strong> dólares en efectivo.`); },
    claves: [/\bmlc\b/], desdeTexto: h => ({ m: primero(h) })
  });

  K({
    id: 'otras-monedas', prioridad: 13, titulo: 'Otras monedas a pesos cubanos', tituloCorto: 'Otras monedas', corto: 'Canadiense, mexicano, libra, franco, yuan y rublo.',
    desc: 'Convierte dólares canadienses, pesos mexicanos, libras, francos, yuanes o rublos a pesos cubanos con la tasa del Banco Central.',
    fuentes: [F.cambio], ayuda: `Usamos la tasa flotante del Banco Central de Cuba. ${DIA} El banco y CADECA pagan un poco menos.`,
    campos: [num('d', 'Cantidad', 100), op('q', 'Moneda', 'cad', Object.entries(D.otras).map(([k, x]) => [k, x[0]]))],
    calcular(v) { if (!(v.d > 0)) return error('Escribe la cantidad.'); const [l, t] = D.otras[v.q], x = v.d * t; return salida('Son', x, [['Pesos por cada uno', t], ['En dólares', usd(x / D.cambio.usd.bcc[1]), 'texto']], `${n(v.d)} en ${l.toLowerCase()} son <strong>${$f(x)}</strong>.`); },
    claves: [/canadiense|mexican|libras? esterlina|franco|yuan|rublo/], desdeTexto: h => ({ d: primero(h), q: /mexican/.test(h.texto) ? 'mxn' : /libra/.test(h.texto) ? 'gbp' : /franco/.test(h.texto) ? 'chf' : /yuan/.test(h.texto) ? 'cny' : /rublo/.test(h.texto) ? 'rub' : undefined })
  });

  K({
    id: 'remesa', prioridad: 16, titulo: 'Cuánto llega de una remesa a Cuba', tituloCorto: 'Remesa a Cuba', corto: 'Comisión, impuesto y cambio.',
    desc: 'Calcula cuántos pesos o dólares recibe tu familia en Cuba después de la comisión, el impuesto de Estados Unidos y el cambio.',
    fuentes: [F.remesaUSA, F.remesas, F.cambio], ayuda: 'Desde enero de 2026, las remesas que se pagan en efectivo o con giro en Estados Unidos llevan 1% de impuesto. Si pagas con cuenta bancaria o tarjeta emitida allí, no. La comisión cambia mucho según quién la lleve: algunas agencias cobran alrededor de 11 o 12 dólares por cada 100.',
    campos: [dol('d', 'Pagas en total', 200), pct('c', 'Comisión', 11), siNo('i', '¿Pagas en efectivo en Estados Unidos?', 'si'), din('k', 'Pesos por dólar que le dan allá', 970)],
    calcular(v) { if (!(v.d > 0 && v.k > 0)) return error('Completa los dólares y el cambio.'); const r = v.d / (1 + pos(v.c) / 100 + (v.i === 'si' ? 0.01 : 0)); return salida('Llega', r * v.k, [['En dólares', usd(r), 'texto'], ['Se van en comisión', usd(r * pos(v.c) / 100), 'texto'], v.i === 'si' && ['Impuesto de 1%', usd(r * 0.01), 'texto'], ['Se pierde contra el dólar de la calle', v.d * D.cambio.usd.informal[1] - r * v.k]], `De ${usd(v.d)}, tu familia recibe <strong>${usd(r)}</strong> o ${$f(r * v.k)}.`); },
    claves: [/remesa|(mandar|mando|enviar|envio).*(dinero|cuba|familia|mama|papa|hij)/], desdeTexto: h => ({ d: primero(h) })
  });

  K({
    id: 'remesa-para-meta', prioridad: 14, titulo: 'Cuánto mandar para que llegue lo que hace falta', tituloCorto: 'Cuánto mandar', corto: 'La cuenta al revés.',
    desc: 'Pon cuántos pesos necesita tu familia y mira cuántos dólares tienes que pagar con comisión incluida.',
    fuentes: [F.remesas, F.remesaUSA], ayuda: 'Pregunta siempre dos cosas: cuánto te cobran a ti y a qué precio pagan allá cada dólar. A veces una comisión baja esconde un cambio malo.',
    campos: [din('p', 'Pesos que tienen que llegar', 60000), pct('c', 'Comisión e impuesto', 12), din('k', 'Pesos por dólar que le dan allá', 970)],
    calcular(v) { if (!(v.p > 0 && v.k > 0)) return error('Completa los pesos y el cambio.'); const d = v.p / v.k, t = d * (1 + pos(v.c) / 100); return salida('Tienes que pagar', usd(t), [['Dólares que llegan', usd(d), 'texto'], ['Costo del envío', usd(t - d), 'texto'], ['Si le pagaran 50 pesos menos por dólar', usd(v.p / Math.max(1, v.k - 50) * (1 + pos(v.c) / 100)), 'texto']], `Para que lleguen ${$f(v.p)} paga <strong>${usd(t)}</strong>.`, { f: 'texto' }); },
    claves: [/cuanto (mandar|enviar)|para que lleguen/], desdeTexto: h => ({ p: primero(h) })
  });

  K({
    id: 'remesa-o-combo', prioridad: 13, titulo: '¿Mandar dinero o un combo de comida?', tituloCorto: 'Dinero o combo', corto: 'Qué le conviene a tu familia.',
    desc: 'Compara un combo de alimentos con mandar el mismo dinero para comprar lo mismo en Cuba.',
    fuentes: [F.remesas, F.toque], ayuda: 'Pregunta a tu familia cuánto cuesta lo mismo en su barrio. El combo puede ganar cuando un producto falta o está carísimo; el dinero deja elegir. Suma el costo de la entrega si el combo lo cobra aparte.',
    campos: [dol('b', 'Precio del combo, con entrega', 60), din('p', 'Lo mismo comprado en Cuba', 48000), pct('c', 'Comisión por mandar dinero', 11), din('k', 'Pesos por dólar que le dan allá', 970)],
    calcular(v) { if (!(v.b > 0 && v.p > 0 && v.k > 0)) return error('Completa los precios.'); const d = v.p / v.k * (1 + pos(v.c) / 100), x = Math.abs(d - v.b); return salida(d < v.b ? 'Mandar dinero sale menos por' : 'El combo sale menos por', usd(x), [['Combo', usd(v.b), 'texto'], ['Mandar el dinero', usd(d), 'texto'], ['Con el precio del combo recibirían', v.b / (1 + pos(v.c) / 100) * v.k]], d < v.b ? 'Con ese dinero tu familia compra lo mismo y le sobra.' : 'En este caso el combo rinde más.', { f: 'texto' }); },
    claves: [/combo|mandar comida/], desdeTexto: h => ({ b: primero(h) })
  });

  K({
    id: 'pagar-en-dolares-o-pesos', prioridad: 13, titulo: '¿Conviene pagar en dólares o en pesos?', tituloCorto: 'Pagar en dólares o pesos', corto: 'Compara la tienda en dólares con la mipyme.',
    desc: 'Compara el precio de un producto en una tienda en dólares con el precio en pesos de otro lugar.',
    fuentes: [F.toque], ayuda: 'Pasamos el precio en dólares a pesos con el dólar de la calle. Si pagas con la tarjeta Clásica, pon el descuento que te dé la tienda. Mira también la cantidad: a veces el envase no es igual.',
    campos: [dol('d', 'Precio en dólares', 4), pct('q', 'Descuento por pagar con tarjeta', 0), din('p', 'Precio en pesos', 3700), tasa()],
    calcular(v) { if (!(v.d > 0 && v.p > 0 && v.k > 0)) return error('Completa los dos precios.'); const a = v.d * (1 - pos(v.q) / 100) * v.k, x = Math.abs(a - v.p); return salida(a < v.p ? 'En dólares ahorras' : 'En pesos ahorras', x, [['El de dólares, en pesos', a], ['El de pesos', v.p], ['Son iguales con el dólar a', v.p / (v.d * (1 - pos(v.q) / 100))]], `Sale mejor pagar <strong>en ${a < v.p ? 'dólares' : 'pesos'}</strong>.`); },
    claves: [/pagar en (dolares|pesos)|tienda en dolares/], desdeTexto: h => ({ d: h.montos[0], p: h.montos[1] })
  });

  K({
    id: 'tarjeta-clasica', prioridad: 13, titulo: 'Tarjeta Clásica: cuándo se paga sola', tituloCorto: 'Tarjeta Clásica', corto: 'Costo contra descuentos.',
    desc: 'Calcula cuánto tienes que comprar para recuperar lo que cuesta la tarjeta Clásica con sus descuentos.',
    fuentes: [F.remesas], ayuda: 'La tarjeta costaba 4 dólares y varias tiendas dan entre 4% y 10% de descuento al pagar con ella. Confirma el precio y el descuento antes de comprarla, porque cambian.',
    campos: [dol('c', 'Costo de la tarjeta', 4), pct('p', 'Descuento en la tienda', 5), dol('g', 'Compras por mes', 60)],
    calcular(v) { if (!(v.p > 0 && v.g > 0)) return error('Completa el descuento y las compras.'); const m = v.g * v.p / 100, t = pos(v.c) / (v.p / 100); return salida('Se paga comprando', usd(t), [['Ahorras por mes', usd(m), 'texto'], ['La recuperas en', t / v.g, 'num', 'meses'], ['Ahorro del primer año', usd(m * 12 - pos(v.c)), 'texto']], `Con ${usd(v.g)} por mes ahorras <strong>${usd(m)}</strong> cada mes.`, { f: 'texto' }); },
    claves: [/clasica/]
  });

  K({
    id: 'ahorros-contra-dolar', prioridad: 13, titulo: 'Cuánto perdieron tus pesos contra el dólar', tituloCorto: 'Tus pesos contra el dólar', corto: 'Desde el precio al que estaba antes.',
    desc: 'Mira cuántos dólares compraban tus pesos antes y cuántos compran hoy.',
    fuentes: [F.toque, F.cambioMes], ayuda: 'Pon el precio del dólar de la fecha que quieras comparar. Como guía, en la calle rondaba los 435 pesos al terminar 2025, según promedios publicados por CiberCuba. Es una cuenta hacia atrás: nadie sabe cuánto valdrá mañana.',
    campos: [din('p', 'Pesos guardados', 100000), din('a', 'Dólar cuando los guardaste', 435), tasa()],
    calcular(v) { if (!(v.p > 0 && v.a > 0 && v.k > 0)) return error('Completa los pesos y los dos precios.'); const a = v.p / v.a, b = v.p / v.k; return salida('Compran hoy', usd(b), [['Antes compraban', usd(a), 'texto'], ['Diferencia', usd(b - a), 'texto'], ['El dólar cambió', (v.k / v.a - 1) * 100, 'pct'], ['Para igualar necesitarías', v.p * v.k / v.a]], `Tus pesos compran <strong>${n(Math.abs(1 - b / a) * 100, 0)}% ${b < a ? 'menos' : 'más'}</strong> dólares que antes.`, { f: 'texto' }); },
    claves: [/devalua|perdieron.*pesos|pesos.*contra/], desdeTexto: h => ({ p: primero(h) })
  });

  /* ---------- Inflación, ahorro y crédito ---------- */
  M({
    id: 'inflacion', prioridad: 14, titulo: 'Calculadora de inflación en Cuba', tituloCorto: 'Inflación de Cuba', corto: 'Cuánto vale hoy el dinero de antes.',
    desc: 'Calcula cuánto necesitas hoy para comprar lo mismo que al terminar un año pasado, con la inflación oficial.',
    fuentes: [F.inflacion, F.inflacion24], ayuda: 'Juntamos la inflación oficial de cada año: 2021, 77.33%; 2022, 39.07%; 2023, 31.34%; 2024, 24.88%; 2025, 14.07%; y 36.91% de enero a noviembre de 2026. La oficial mira sobre todo el mercado formal, así que lo que ves en la calle puede haber subido más.',
    campos: [din('p', 'Monto de entonces', 5000), op('y', 'Desde el final de', '2023', ['2020', '2021', '2022', '2023', '2024', '2025'].map(x => [x, x]))],
    calcular(v) { if (!(v.p > 0)) return error('Escribe el monto.'); const f = Object.entries(D.precios).filter(([y]) => y > v.y).reduce((t, [, x]) => t * (1 + x / 100), 1); return salida('Hoy equivale a', v.p * f, [['Los precios subieron', (f - 1) * 100, 'pct'], ['Lo que compran hoy esos mismos pesos', v.p / f], ['Inflación de los últimos doce meses', D.inflacion, 'pct']], `Lo que costaba ${$f(v.p)} al terminar ${v.y} cuesta cerca de <strong>${$f(v.p * f)}</strong>.`); },
    claves: [/inflacion|(costaba|valia).*(antes|en 20)/], desdeTexto: h => ({ p: h.montos.find(x => x < 2020 || x > 2026), y: (h.texto.match(/20(2[0-5])/) || [])[0] })
  });

  M({
    id: 'plazo-fijo', prioridad: 14, titulo: 'Depósito a plazo fijo en pesos cubanos', tituloCorto: 'Plazo fijo en pesos', corto: 'Lo que ganas y lo que se come la inflación.',
    desc: 'Calcula el interés de un depósito a plazo en un banco cubano y compáralo con la inflación.',
    fuentes: [F.plazos, F.plazos27, F.inflacion], ayuda: 'Las tasas publicadas en 2025 eran de 2% a 3 meses, 2.5% a 6, 4% a un año, 5% a dos y 6% a tres. El gobierno anunció que las va a cambiar: pregunta en tu banco y escribe la tasa que te den.',
    campos: [din('m', 'Monto', 50000), op('k', 'Plazo', '12', [['3', '3 meses'], ['6', '6 meses'], ['12', '1 año'], ['24', '2 años'], ['36', '3 años']]), pct('t', 'Tasa anual de tu banco, si es otra', 0), pct('i', 'Inflación anual', D.inflacion)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const t = v.t > 0 ? v.t : D.plazos[v.k], g = v.m * t / 100 * v.k / 12, r = (v.m + g) / Math.pow(1 + pos(v.i) / 100, v.k / 12); return salida('Ganas', g, [['Tasa anual', t, 'pct'], ['Recibes al final', v.m + g], ['Eso compra como', $f(r) + ' de hoy', 'texto']], r < v.m ? `Con esa inflación, tu dinero compraría <strong>${n((1 - r / v.m) * 100, 0)}% menos</strong> al final del plazo.` : 'El interés le gana a la inflación que pusiste.'); },
    claves: [/plazo fijo|deposito a plazo|interes.*banco/], desdeTexto: h => ({ m: primero(h), t: h.pct })
  });

  M({
    id: 'credito', prioridad: 13, titulo: 'Cuota de un crédito bancario en Cuba', tituloCorto: 'Crédito bancario', corto: 'Cuánto pagas por mes y en total.',
    desc: 'Calcula la cuota mensual y el interés total de un crédito en un banco cubano.',
    fuentes: [F.plazos27], ayuda: 'Los créditos a personas tenían tasas de 3% a 9% según el monto y el plazo. Usamos cuotas iguales con interés sobre lo que falta pagar. Con una inflación mucho más alta que la tasa, el valor real de la cuota baja con el tiempo, pero solo si tu ingreso sube.',
    campos: [din('m', 'Monto', 100000), pct('t', 'Tasa anual', 7), num('k', 'Plazo', 36, 'meses')],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0 && k)) return error('Completa el monto y el plazo.'); const c = pago(v.m, mensual(v.t), k); return salida('Cuota por mes', c, [['Interés total', c * k - v.m], ['Pagas en total', c * k], ['Ingreso sugerido', c / 0.335]], `Pagarías <strong>${$f(c)}</strong> por mes durante ${k} meses.`, { barra: [['Lo que te prestan', v.m, COR.a], ['Interés', c * k - v.m, COR.b]] }); },
    claves: [/credito|prestamo/], desdeTexto: h => ({ m: primero(h), k: h.meses || (h.anios && h.anios * 12), t: h.pct })
  });

  M({
    id: 'cuanto-me-prestan', prioridad: 14, titulo: 'Cuánto me presta el banco según mi salario', tituloCorto: 'Cuánto me prestan', corto: 'La cuota no pasa de un tercio.',
    desc: 'Calcula el crédito al que podrías llegar según tu ingreso, el plazo y la tasa.',
    fuentes: [F.plazos27], ayuda: 'Los bancos cubanos piden que la cuota no pase de alrededor de 33.5% del ingreso. Suelen pedir fiadores o una garantía. Es una guía: cada banco analiza el caso.',
    campos: [din('s', 'Ingreso por mes', 7354), din('d', 'Otras deudas por mes', 0), pct('t', 'Tasa anual', 7), num('k', 'Plazo', 60, 'meses')],
    calcular(v) { const k = entero(v.k), c = pos(pos(v.s) * 0.335 - pos(v.d)); if (!(c > 0 && k)) return error('Con esos datos no queda lugar para una cuota.'); const i = mensual(v.t), x = i ? c * (1 - Math.pow(1 + i, -k)) / i : c * k; return salida('Te prestarían hasta', x, [['Cuota máxima', c], ['Pagarías en total', c * k]], `Con una cuota de <strong>${$f(c)}</strong> por ${k} meses.`); },
    claves: [/cuanto me presta/], desdeTexto: h => ({ s: primero(h) })
  });

  M({
    id: 'ahorrar-para-comprar', prioridad: 13, titulo: 'Cuánto ahorrar por mes para comprar algo', tituloCorto: 'Ahorrar para comprar', corto: 'Contando que el precio sube.',
    desc: 'Calcula cuánto apartar cada mes para comprar algo que sigue subiendo de precio.',
    fuentes: [F.inflacion], ayuda: `Suponemos que el precio sube todos los meses. La inflación oficial de noviembre de 2026 fue de ${n(D.inflacionMes)}% en un mes. Si el producto sigue al dólar, prueba con lo que sube el dólar.`,
    campos: [din('p', 'Precio de hoy', 120000), din('a', 'Ya tienes', 20000), num('k', 'Meses', 8, 'meses'), pct('i', 'Suba del precio por mes', 3)],
    calcular(v) { const k = entero(v.k); if (!(v.p > 0 && k)) return error('Completa el precio y los meses.'); const f = v.p * Math.pow(1 + pos(v.i) / 100, k), x = pos(f - pos(v.a)) / k; return salida('Aparta por mes', x, [[`Precio en ${k} meses`, f], ['Si no subiera, apartarías', pos(v.p - pos(v.a)) / k]], `En ${k} meses puede costar <strong>${$f(f)}</strong>.`); },
    claves: [/ahorrar para|juntar para/], desdeTexto: h => ({ p: primero(h), k: h.meses })
  });

  M({
    id: 'compra-del-mes', prioridad: 13, titulo: 'Cuánto cuesta la compra del mes', tituloCorto: 'Compra del mes', corto: 'Arroz, aceite, huevos y carne contra tu ingreso.',
    desc: 'Suma los alimentos básicos del mes con los precios de tu barrio y mira qué parte de tu ingreso se llevan.',
    fuentes: [F.inflacion], ayuda: 'Los precios de ejemplo son los más altos que registró la ONEI en noviembre de 2026 en La Habana: no son un promedio. Cámbialos por los de tu barrio.',
    campos: [num('a', 'Arroz', 15, 'libras'), din('pa', 'Arroz, precio por libra', 545), num('h', 'Huevos', 30, 'unidades'), din('ph', 'Huevo, precio de cada uno', 170), num('l', 'Aceite', 2, 'litros'), din('pl', 'Aceite, precio por litro', 3667), num('c', 'Carne de cerdo', 6, 'libras'), din('pc', 'Cerdo, precio por libra', 2100), din('o', 'Otros alimentos', 5000), din('s', 'Ingreso de la casa por mes', 25000)],
    calcular(v) { const a = pos(v.a) * pos(v.pa), h = pos(v.h) * pos(v.ph), l = pos(v.l) * pos(v.pl), c = pos(v.c) * pos(v.pc), t = a + h + l + c + pos(v.o); if (!t) return error('Escribe las cantidades y los precios.'); return salida('Cuesta por mes', t, [['Arroz', a], ['Huevos', h], ['Aceite', l], ['Carne de cerdo', c], ['Otros', pos(v.o)], v.s > 0 && ['Parte de tu ingreso', t / v.s * 100, 'pct']], v.s > 0 ? (t > v.s ? `Faltan <strong>${$f(t - v.s)}</strong> para cubrirla.` : `Después de la compra quedan <strong>${$f(v.s - t)}</strong>.`) : '', { barra: [['Arroz', a, COR.a], ['Huevos', h, COR.c], ['Aceite', l, COR.d], ['Cerdo', c, COR.b], ['Otros', pos(v.o), COR.e]] }); },
    claves: [/compra del mes|alimentos|comida|canasta/], desdeTexto: h => ({ s: primero(h) })
  });
})();
