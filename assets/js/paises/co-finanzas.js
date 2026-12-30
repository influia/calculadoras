/* Colombia: ahorro, créditos y dólar. Las tasas se escriben efectivas anuales (EA), como las publican los bancos. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.co.util;
  const { $f, n, D, F, entero, pos, pago, tasaDe, aMes, alAnio, error, salida, R, din, pct, num, op, siNo, COR } = U;
  const Z = d => R(Object.assign({ cat: 'finanzas' }, d)), primero = h => h.montos[0];
  const us = x => 'US$ ' + n(x), tasa = i => `${n(i * 100, 2)}% mensual`;
  const F_CDT = { t: 'Tasas de CDT en diciembre de 2026', url: 'https://finanzasplus.co' }, F_VIV = { t: 'Decreto 583 de 2025: crédito de vivienda', url: 'https://normas.cra.gov.co/gestor/docs/decreto_0583_2025.htm' }, F_DOL = { t: 'DolarAPI Colombia', url: 'https://co.dolarapi.com' };
  const F_RCDT = { t: 'Retención de los CDT en 2027', url: 'https://www.rankia.co/noticias/cdts/7602751-cdt-ley-rescate-sigue-exencion-llega-tramo-9' };
  const notaEA = 'La tasa efectiva anual (EA) se pasa a mensual con la fórmula (1 + EA)^(1/12) − 1: no se divide entre 12.';
  /* Meses para pagar una deuda con cuota fija; null si no alcanza */
  const meses = (p, i, c) => i ? (c > p * i ? -Math.log(1 - p * i / c) / Math.log(1 + i) : null) : p / c;

  Z({
    id: 'cdt', prioridad: 11, titulo: 'Calculadora de CDT', corto: 'Cuánto te rinde, ya con la retención.',
    desc: 'Calcula los intereses de un CDT según el monto, el plazo y la tasa efectiva anual, con la retención de 4% descontada.',
    fuentes: [F_CDT, F_RCDT, { t: 'Seguro de depósitos de Fogafín', url: 'https://www.fogafin.gov.co' }], ayuda: `Interés = monto × [(1 + EA)^(días ÷ 365) − 1]. El banco retiene 4% de los intereses, que luego descuentas en tu declaración de renta. A finales de diciembre de 2026 los CDT a un año pagaban entre 10% y 13,6% EA, según la entidad. Fogafín protege hasta $50 millones por persona y por banco.`,
    campos: [din('m', 'Monto', 10000000), num('d', 'Plazo', 360, 'días'), pct('t', 'Tasa efectiva anual (EA)', 12), pct('i', 'Inflación esperada del año', D.ipcNov)],
    calcular(v) {
      if (!(v.m > 0) || !(v.d > 0) || !(v.t > 0)) return error('Completa monto, plazo y tasa.');
      const k = v.d / 365, g = v.m * (Math.pow(1 + v.t / 100, k) - 1), r = g * 0.04, x = v.m + g - r, real = x / Math.pow(1 + pos(v.i) / 100, k) - v.m;
      return salida('Recibes al final', x, [['Intereses', g], ['Retención (4%)', -r], ['Ganancia limpia', g - r], ['Ganancia descontando la inflación', real]], [`Ganas <strong>${$f(g - r)}</strong> en ${n(v.d, 0)} días.`, real < 0 ? 'Ojo: con esa inflación tu dinero pierde poder de compra.' : '', v.m > 5e7 ? 'Pasas de $50 millones: conviene repartir entre varios bancos para que todo quede asegurado.' : '']);
    },
    claves: [/\bcdts?\b|plazo fijo|rinden/], desdeTexto: h => ({ m: primero(h), t: h.pct || undefined, d: h.dias || (h.meses ? h.meses * 30 : h.anios ? h.anios * 365 : undefined) })
  });

  const credito = (p, i, k, c) => [['Tasa mensual', tasa(i), 'texto'], ['Total que pagas', c * k], ['Intereses', c * k - p]];
  Z({
    id: 'credito-de-consumo', prioridad: 9, titulo: 'Calculadora de crédito de libre inversión', corto: 'La cuota y lo que pagas de más.',
    desc: 'Calcula la cuota mensual de un crédito de consumo o libranza con la tasa EA y mira cuánto pagas de intereses.',
    fuentes: [F.usura], ayuda: `Cuota fija. ${notaEA} En diciembre de 2026 ningún crédito de consumo puede cobrar más de ${n(D.usura)}% EA. El seguro de vida se suma a la cuota.`,
    campos: [din('m', 'Dinero que pides', 15000000), num('k', 'Plazo', 36, 'meses'), pct('t', 'Tasa efectiva anual (EA)', 22), din('s', 'Seguro al mes', 0)],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0) || !k) return error('Completa monto y plazo.'); const i = aMes(v.t), c = pago(v.m, i, k), s = pos(v.s); return salida('Cuota mensual', c + s, credito(v.m, i, k, c + s), [`Pagas <strong>${$f(c + s)}</strong> al mes durante ${k} meses.`, v.t > D.usura ? `La tasa pasa del límite de usura de diciembre (${n(D.usura)}%). Revísala antes de firmar.` : `Por cada peso prestado devuelves ${n((c + s) * k / v.m)}.`], { barra: [['Lo que pediste', v.m, COR.a], ['Intereses y seguro', (c + s) * k - v.m, COR.b]] }); },
    claves: [/credito|prestamo|libranza|libre inversion/], desdeTexto: h => ({ m: primero(h), k: h.meses || (h.anios ? h.anios * 12 : undefined), t: h.pct || undefined })
  });

  Z({
    id: 'tarjeta-de-credito', prioridad: 10, titulo: 'Compra con tarjeta de crédito a cuotas', corto: 'El costo real de diferir una compra.',
    desc: 'Calcula cuánto terminas pagando por una compra diferida a cuotas con tarjeta de crédito en Colombia.',
    fuentes: [F.usura], ayuda: `Las tarjetas colombianas cobran abono a capital fijo más intereses sobre el saldo, así que la primera cuota es la más alta. ${notaEA} A una cuota no se pagan intereses. La cuota de manejo es aparte.`,
    campos: [din('m', 'Valor de la compra', 1500000), num('k', 'Cuotas', 12, 'cuotas'), pct('t', 'Tasa efectiva anual (EA)', 28), din('q', 'Cuota de manejo al mes', 0)],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0) || !k) return error('Completa compra y cuotas.'); const i = k === 1 ? 0 : aMes(v.t), int = v.m * i * (k + 1) / 2, q = pos(v.q) * k; return salida('Terminas pagando', v.m + int + q, [['Intereses', int], q && ['Cuota de manejo', q], ['Primera cuota', v.m / k + v.m * i + pos(v.q)], ['Última cuota', v.m / k * (1 + i) + pos(v.q)]], k === 1 ? 'A una cuota no pagas intereses: es la forma más barata de usar la tarjeta.' : `Diferir a ${k} cuotas te cuesta <strong>${$f(int + q)}</strong> más.`); },
    claves: [/tarjeta.*(credito|cuotas)|a \d+ cuotas|diferir/], desdeTexto: h => ({ m: primero(h), k: h.meses || undefined })
  });

  Z({
    id: 'tasa-de-usura', prioridad: 10, titulo: 'Tasa de usura: ¿te cobran de más?', corto: 'Compara tu crédito con el máximo legal.',
    desc: 'Compara la tasa de tu crédito o tarjeta con la usura vigente y mira cuánto te cobrarían de más.',
    fuentes: [F.usura], ayuda: `La usura de diciembre de 2026 es ${n(D.usura)}% EA para consumo y ordinario, y 73,19% EA para consumo de bajo monto. Es el máximo legal y la Superfinanciera lo cambia cada mes: confirma la de este mes antes de reclamar. Cobrar más es delito. Si te pasa con una entidad vigilada, reclama ante la Superintendencia Financiera.`,
    campos: [op('q', 'Tu tasa está en', 'ea', [['ea', 'Efectiva anual (EA)'], ['m', 'Mensual']]), pct('t', 'Tasa que te cobran', 32), din('m', 'Saldo de la deuda', 5000000), op('c', 'Tipo de crédito', 'c', [['c', 'Consumo, tarjeta u ordinario'], ['b', 'Consumo de bajo monto']])],
    calcular(v) { if (!(v.t > 0)) return error('Escribe la tasa.'); const e = v.q === 'm' ? alAnio(v.t / 100) : v.t, l = v.c === 'b' ? 73.19 : D.usura, x = pos(v.m) * (aMes(e) - aMes(l)); return salida('Resultado', e > l + 0.005 ? 'Pasa el límite' : 'Está dentro del límite', [['Tu tasa anual', e, 'pct'], ['Máximo de diciembre', l, 'pct'], ['Máximo al mes', aMes(l) * 100, 'pct'], x > 0 && ['Te cobran de más al mes', x]], e > l + 0.005 ? `Tu tasa supera el máximo por ${n(e - l)} puntos. Pide que la corrijan y que te devuelvan lo cobrado de más.` : `Estás ${n(l - e)} puntos por debajo del máximo.`, { f: 'texto' }); },
    claves: [/usura|tasa maxima/], desdeTexto: h => ({ t: h.pct || undefined, m: primero(h) })
  });

  Z({
    id: 'convertir-tasas', prioridad: 9, titulo: 'Convertir tasas EA, nominal y mensual', corto: 'Para comparar créditos y CDT.',
    desc: 'Convierte una tasa efectiva anual en mensual o nominal, y al revés, para comparar ofertas de bancos colombianos.',
    fuentes: [F.usura], fuentesTitulo: 'Referencia', ayuda: `${notaEA} La nominal anual mes vencido (NMV) sí se divide entre 12 para llegar a la mensual. Para comparar dos ofertas pásalas siempre a EA.`,
    campos: [pct('t', 'Tasa', 24), op('q', 'Es una tasa', 'ea', [['ea', 'Efectiva anual (EA)'], ['mv', 'Mensual vencida'], ['nmv', 'Nominal anual, mes vencido'], ['tv', 'Nominal anual, trimestre vencido']])],
    calcular(v) { if (!(v.t > 0)) return error('Escribe la tasa.'); const t = v.t / 100, i = v.q === 'ea' ? aMes(v.t) : v.q === 'mv' ? t : v.q === 'nmv' ? t / 12 : Math.pow(1 + t / 4, 1 / 3) - 1, e = alAnio(i); return salida('Efectiva anual', e, [['Mensual', i * 100, 'pct'], ['Nominal anual, mes vencido', i * 1200, 'pct'], ['Diaria', (Math.pow(1 + e / 100, 1 / 365) - 1) * 100, 'num', '%'], ['Un millón en un año gana o cuesta', e * 1e4]], `Equivale a <strong>${n(e)}% EA</strong> y a ${n(i * 100, 3)}% al mes.`, { f: 'pct' }); },
    claves: [/convertir.*tasa|efectiva anual|\bea\b|nominal|tasa mensual/], desdeTexto: h => ({ t: h.pct || undefined })
  });

  Z({
    id: 'credito-hipotecario', prioridad: 11, titulo: 'Calculadora de crédito hipotecario', corto: 'Cuota, cuota inicial e ingreso que piden.',
    desc: 'Calcula la cuota de un crédito de vivienda en pesos, la cuota inicial y los ingresos que te pediría el banco.',
    fuentes: [F_VIV], ayuda: `El banco financia hasta 70% del valor, o hasta 80% si es vivienda de interés social. La primera cuota no puede pasar de 40% de los ingresos de la familia. ${notaEA} En diciembre de 2026 una tasa de referencia era 13% EA para VIS y 13,59% para el resto. Los seguros de vida e incendio se suman.`,
    campos: [din('p', 'Precio de la vivienda', 250000000), pct('i', 'Parte que financias', 70), num('a', 'Plazo', 20, 'años'), pct('t', 'Tasa efectiva anual (EA)', 13.59), din('s', 'Seguros al mes', 90000)],
    calcular(v) { const k = Math.round(pos(v.a) * 12); if (!(v.p > 0) || !(v.i > 0) || v.i > 100 || !k) return error('Revisa precio, porcentaje y plazo.'); const m = v.p * v.i / 100, i = aMes(v.t), c = pago(m, i, k), q = c + pos(v.s); return salida('Cuota mensual', q, [['Crédito', m], ['Cuota inicial', v.p - m], ['Ingresos de la familia que piden', q / 0.4], ['Total que pagas', q * k], ['Intereses', c * k - m]], [`Con ${$f(v.p - m)} de cuota inicial pagas <strong>${$f(q)}</strong> al mes por ${n(v.a)} años.`, v.i > 80 ? 'Los bancos no financian más de 80%.' : v.i > 70 ? 'Más de 70% solo se financia en vivienda de interés social.' : '']); },
    claves: [/hipotec|credito.*(vivienda|casa|apartamento)|cuota.*(casa|apartamento)/], desdeTexto: h => ({ p: primero(h), a: h.anios || undefined, t: h.pct || undefined })
  });

  Z({
    id: 'capacidad-de-endeudamiento', prioridad: 9, titulo: 'Capacidad de endeudamiento', corto: 'Cuánto te prestaría un banco.',
    desc: 'Calcula la cuota máxima que puedes asumir y el crédito que te darían según tus ingresos y tus deudas.',
    fuentes: [F_VIV], ayuda: 'Para vivienda la ley permite que la cuota llegue hasta 40% de los ingresos. Para consumo cada banco pone su límite; 30% es una referencia prudente. Restamos las cuotas que ya pagas.',
    campos: [din('g', 'Ingresos del hogar al mes', 5000000), din('d', 'Cuotas que ya pagas', 400000), pct('l', 'Parte del ingreso para deudas', 30), num('k', 'Plazo', 60, 'meses'), pct('t', 'Tasa efectiva anual (EA)', 22)],
    calcular(v) { const k = entero(v.k); if (!(v.g > 0) || !k) return error('Completa ingresos y plazo.'); const c = v.g * pos(v.l) / 100 - pos(v.d), i = aMes(v.t); if (c <= 0) return salida('Te prestarían', 0, [['Límite de cuotas', v.g * pos(v.l) / 100], ['Ya pagas', pos(v.d)]], 'Tus deudas actuales ya ocupan todo el espacio. Conviene bajar una antes de pedir otra.'); const m = i ? c * (1 - Math.pow(1 + i, -k)) / i : c * k; return salida('Te prestarían', m, [['Cuota máxima nueva', c], ['Intereses en todo el plazo', c * k - m]], `Con una cuota de ${$f(c)} puedes pedir hasta <strong>${$f(m)}</strong>.`); },
    claves: [/capacidad.*(deuda|endeuda)|cuanto me prestan/], desdeTexto: h => ({ g: primero(h) })
  });

  Z({
    id: 'abono-a-capital', prioridad: 10, titulo: 'Abono a capital: cuánto te ahorras', corto: 'Menos plazo o menos cuota.',
    desc: 'Mira cuántos intereses y cuántos meses te ahorras si haces un abono extra a capital en tu crédito.',
    fuentes: [{ t: 'Pago anticipado de créditos (Ley 1555 de 2012)', url: 'https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=48301' }], ayuda: `Puedes pagar antes sin multa los créditos de consumo de hasta 880 salarios mínimos y los de vivienda. Tú eliges si el abono baja el plazo o la cuota: pídelo por escrito. ${notaEA}`,
    campos: [din('s', 'Saldo del crédito', 80000000), num('k', 'Meses que faltan', 120, 'meses'), pct('t', 'Tasa efectiva anual (EA)', 13), din('a', 'Abono extra', 10000000)],
    calcular(v) { const k = entero(v.k); if (!(v.s > 0) || !k || !(v.a > 0)) return error('Completa los datos.'); if (v.a >= v.s) return error('Con ese abono pagas todo el crédito.'); const i = aMes(v.t), c = pago(v.s, i, k), p = v.s - v.a, m = meses(p, i, c), c2 = pago(p, i, k), h = c * k - (v.a + c * m), h2 = c * k - (v.a + c2 * k); return salida('Te ahorras bajando el plazo', h, [['Cuota actual', c], ['Meses que te quitas', k - m, 'num'], ['Si bajas la cuota, queda en', c2], ['Y te ahorras', h2]], `Bajar el plazo te ahorra <strong>${$f(h)}</strong> en intereses, ${$f(h - h2)} más que bajar la cuota.`); },
    claves: [/abon(o|ar).*(capital|credito|hipoteca)|pago anticipado/], desdeTexto: h => ({ a: h.montos[0], s: h.montos[1] })
  });

  Z({
    id: 'compra-de-cartera', prioridad: 9, titulo: 'Compra de cartera: ¿te conviene?', corto: 'Compara tu deuda con la oferta de otro banco.',
    desc: 'Compara lo que te falta pagar de tu deuda actual con lo que pagarías si otro banco te compra la cartera.',
    fuentes: [F.usura], fuentesTitulo: 'Referencia', ayuda: `Compara el total que falta en cada caso, no solo la cuota: una cuota más baja con más plazo puede salir más cara. ${notaEA} Suma en los costos el estudio, los seguros y el 4x1000 si te lo cobran.`,
    campos: [din('s', 'Saldo de tu deuda', 12000000), pct('t', 'Tasa actual (EA)', 28), num('k', 'Meses que faltan', 30, 'meses'), pct('t2', 'Tasa que te ofrecen (EA)', 20), num('k2', 'Plazo nuevo', 36, 'meses'), din('g', 'Costos del cambio', 100000)],
    calcular(v) { const a = entero(v.k), b = entero(v.k2); if (!(v.s > 0) || !a || !b) return error('Completa saldo y plazos.'); const c = pago(v.s, aMes(v.t), a), d = pago(v.s, aMes(v.t2), b), x = c * a, y = d * b + pos(v.g), q = x - y; return salida(q >= 0 ? 'Te ahorras' : 'Pagarías de más', Math.abs(q), [['Cuota actual', c], ['Cuota nueva', d], ['Total que falta hoy', x], ['Total con el cambio', y]], q >= 0 ? `El cambio te ahorra <strong>${$f(q)}</strong>.` : `Aunque la cuota ${d < c ? 'baja' : 'cambia'}, en total pagarías <strong>${$f(-q)}</strong> más.`); },
    claves: [/compra de cartera|unificar deudas|pasar.*deuda/], desdeTexto: h => ({ s: primero(h) })
  });

  Z({
    id: 'natillera', prioridad: 9, titulo: 'Calculadora de natillera', corto: 'Cuánto le toca a cada socio en diciembre.',
    desc: 'Calcula cuánto recibe cada socio de una natillera según su cuota, los préstamos, las rifas y los gastos del año.',
    fuentes: [F.usura], fuentesTitulo: 'Referencia', ayuda: 'Se suman los ahorros, los intereses de los préstamos, las rifas y las multas, y se restan los gastos. Las ganancias se reparten en partes iguales. Una natillera entre amigos o compañeros no tiene seguro de depósitos: lleva cuentas a la vista de todos y no prestes por encima de la tasa de usura.',
    campos: [num('p', 'Socios', 20), din('c', 'Cuota de cada uno', 50000), num('k', 'Cuotas en el año', 22, 'cuotas'), din('r', 'Ganancias: intereses, rifas y multas', 2400000), din('g', 'Gastos', 300000)],
    calcular(v) { const p = entero(v.p), k = entero(v.k); if (!p || !k || !(v.c > 0)) return error('Completa socios, cuota y número de cuotas.'); const a = v.c * k, u = (pos(v.r) - pos(v.g)) / p; return salida('Recibe cada socio', a + u, [['Ahorro de cada uno', a], ['Ganancia de cada uno', u], ['Rendimiento sobre el ahorro', u / a * 100, 'pct'], ['Total que deben tener en caja', (a + u) * p]], `Cada socio recibe <strong>${$f(a + u)}</strong> si todos pagaron completo.`); },
    claves: [/natillera|cadena de ahorro/], desdeTexto: h => ({ c: primero(h) })
  });

  Z({
    id: 'gota-a-gota', prioridad: 9, titulo: 'Gota a gota: la tasa que de verdad pagas', corto: 'Compáralo con un crédito legal.',
    desc: 'Calcula la tasa real de un préstamo gota a gota de pago diario y compárala con el máximo que permite la ley.',
    fuentes: [F.usura], ayuda: `Buscamos la tasa diaria que iguala lo que te dieron con lo que devuelves. El máximo legal en diciembre de 2026 es ${n(D.usura)}% EA. Si te amenazan por una deuda, llama al GAULA de la Policía: línea 165.`,
    campos: [din('m', 'Dinero que recibiste', 500000), din('c', 'Pago de cada día', 20000), num('k', 'Días de pago', 30, 'días')],
    calcular(v) { const k = entero(v.k); if (!(v.m > 0) || !(v.c > 0) || !k) return error('Completa los datos.'); if (v.c * k <= v.m) return error('Con esos pagos no devuelves más de lo que recibiste.'); const t = tasaDe(v.m, v.c, k), i = Math.pow(1 + t, 30) - 1, l = aMes(D.usura), leg = v.m * (Math.pow(1 + D.usura / 100, k / 365) - 1) / 2; return salida('Interés mensual que pagas', i * 100, [['Devuelves', v.c * k], ['Pagas de más', v.c * k - v.m], ['Máximo legal al mes', l * 100, 'pct'], ['Con un crédito legal pagarías de intereses, más o menos', leg]], `Pagas <strong>${n(i * 100, 0)}% al mes</strong>, unas ${n(i / l, 0)} veces el máximo legal.`, { f: 'pct' }); },
    claves: [/gota a gota|paga ?diario|prestamista/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1], k: h.dias || undefined })
  });

  Z({
    id: 'credito-de-vehiculo', prioridad: 10, titulo: 'Calculadora de crédito para carro o moto', corto: 'La cuota y el gasto completo del mes.',
    desc: 'Calcula la cuota de un crédito para carro o moto y súmale seguro y gasolina para saber si te alcanza.',
    fuentes: [F.usura], ayuda: `Cuota fija sobre el precio menos la cuota inicial. ${notaEA} La mayoría de los bancos pide seguro todo riesgo mientras debas. Recuerda el SOAT, el impuesto y la revisión técnico-mecánica.`,
    campos: [din('p', 'Precio del vehículo', 65000000), din('q', 'Cuota inicial', 20000000), num('k', 'Plazo', 60, 'meses'), pct('t', 'Tasa efectiva anual (EA)', 18), din('g', 'Seguro, gasolina y parqueadero al mes', 700000)],
    calcular(v) { const k = entero(v.k), m = v.p - pos(v.q); if (!(v.p > 0) || !k || m <= 0) return error('Revisa precio, cuota inicial y plazo.'); const i = aMes(v.t), c = pago(m, i, k); return salida('Cuota mensual', c, [['Crédito', m], ['Tasa mensual', tasa(i), 'texto'], ['Cuota y gastos del mes', c + pos(v.g)], ['Intereses', c * k - m], ['El carro te cuesta', pos(v.q) + c * k]], `Pagas <strong>${$f(c)}</strong> de cuota y unos ${$f(c + pos(v.g))} al mes con todo.`); },
    claves: [/(credito|cuota|financia).*(carro|moto|vehic)|(carro|moto).*(cuotas|credito)/], desdeTexto: h => ({ p: h.montos[0], q: h.montos[1] })
  });

  /* ---------- Dólar ---------- */
  let hoy = null; const cargar = () => C.cargarDolar('co').then(c => { if (c && c.USD) hoy = c.USD; });
  const cambio = v => v > 0 ? v : hoy ? hoy.venta : D.trm;
  const notaTC = `Si dejas vacío el precio del dólar usamos la última cotización disponible y, si no se puede consultar, la TRM del 28 de diciembre de 2026: ${$f(D.trm)}. Las casas de cambio y los bancos pagan un poco menos y cobran un poco más.`;
  const tc = { id: 'tc', label: 'Precio del dólar (opcional)', tipo: 'dinero', valor: '', nota: 'Vacío: última cotización.' };
  Z({
    id: 'conversor-dolar', cat: 'dolar', prioridad: 7, titulo: 'Dólar a peso colombiano', corto: 'Con la cotización del día.',
    desc: 'Convierte dólares a pesos colombianos o pesos a dólares con la última cotización disponible o la que tú escribas.',
    fuentes: [F_DOL], ayuda: `${notaTC} La TRM es un promedio oficial, no el precio al que compras en una casa de cambio.`,
    campos: [num('m', 'Cantidad', 100), op('q', 'Convertir', 'd', [['d', 'Dólares a pesos'], ['p', 'Pesos a dólares']]), tc], cargar,
    calcular(v) { if (!(v.m > 0)) return error('Escribe la cantidad.'); const t = cambio(v.tc), a = v.q === 'd', x = a ? v.m * t : v.m / t; return salida(a ? 'En pesos' : 'En dólares', a ? $f(x) : us(x), [['Cotización usada', t], a ? ['Si te cobran 3% de comisión', x * 0.97] : ['Si te cobran 3% de comisión', us(x * 0.97), 'texto']], a ? `${us(v.m)} son <strong>${$f(x)}</strong>.` : `${$f(v.m)} son <strong>${us(x)}</strong>.`, { f: 'texto' }); },
    claves: [/dolar|\btrm\b/], desdeTexto: h => ({ m: primero(h), q: /peso.*(a|en) dolar/.test(h.texto) || h.montos[0] > 50000 ? 'p' : 'd' })
  });
  Z({
    id: 'remesas', cat: 'dolar', prioridad: 9, titulo: 'Recibir una remesa en Colombia', corto: 'Lo que llega después de comisión y cambio.',
    desc: 'Calcula cuántos pesos llegan de una remesa según el precio del dólar que te pagan y la comisión del envío.',
    fuentes: [F_DOL], ayuda: `El costo de una remesa tiene dos partes: la comisión y la diferencia entre el dólar que te pagan y el del mercado. ${notaTC}`,
    campos: [num('m', 'Dinero enviado', 300, 'US$'), num('c', 'Comisión del envío', 5, 'US$'), din('p', 'Precio del dólar que te pagan', 3280), Object.assign({}, tc, { label: 'Dólar del mercado (opcional)' })], cargar,
    calcular(v) { if (!(v.m > 0) || !(v.p > 0)) return error('Completa el envío y el precio.'); const t = cambio(v.tc), x = v.m * v.p, id = (v.m + pos(v.c)) * t, k = id - x; return salida('Llegan', x, [['Al dólar del mercado serían', v.m * t], ['Pierdes por el cambio', v.m * (t - v.p)], ['Comisión en pesos', pos(v.c) * t], ['Costo total del envío', k / id * 100, 'pct']], `De ${us(v.m)} llegan <strong>${$f(x)}</strong>. Mandarlos costó en total ${$f(k)}.`); },
    claves: [/remesa|giro|enviar dinero|western/], desdeTexto: h => ({ m: primero(h) })
  });
})();
