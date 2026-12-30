/* Uruguay: UI, dólar, préstamos e inversiones */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.uy.util;
  const { $f, n, D, F, entero, pos, liquido, pago, mensual, tasaDe, alAnio, error, salida, R, din, pct, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'finanzas' }, d)), us = x => C.fmt(x, 'usd', 'uy'), usd = (id, label, valor, nota) => num(id, label, valor, 'US$', nota);
  const F_USURA = { t: 'BCU: tasas medias y topes de usura', url: 'https://usuariofinanciero.bcu.gub.uy/tasas/topes-de-tasas-de-interes-y-usura/' }, F_LEY = { t: 'Ley 18.212: tasas de interés y usura', url: 'https://www.impo.com.uy/bases/leyes/18212-2007' };
  const F_DOLAR = { t: 'DolarAPI Uruguay', url: 'https://uy.dolarapi.com' }, F_LRM = { t: 'BCU: licitaciones de letras', url: 'https://www.bcu.gub.uy/' };
  let hoy = null; const cargar = () => C.cargarDolar('uy').then(c => { if (c && c.USD) hoy = c.USD; });
  const cambio = v => v > 0 ? v : hoy ? hoy.venta : D.dolar, compra = v => v > 0 ? v : (hoy && hoy.compra) || 40.25;
  const notaTC = `Si dejás vacía la cotización usamos la última disponible y, si no se puede consultar, la del 28 de diciembre de 2026 (compra ${$f(40.25)}, venta ${$f(D.dolar)}).`;
  const tc = () => num('tc', 'Cotización (opcional)', '', 'pesos', 'Vacío: la del día.');

  T({
    id: 'conversor-ui-ur-bpc', prioridad: 9, titulo: 'Conversor de UI, UR y BPC a pesos', corto: 'Las unidades de alquileres, hipotecas e impuestos.',
    desc: 'Pasá Unidades Indexadas, Unidades Reajustables, BPC o BFC a pesos uruguayos, y al revés.',
    fuentes: [F.ui, F.valores], ayuda: `UI del 28 de diciembre de 2026: ${n(D.ui, 4)}. UR de diciembre: ${$f(D.ur)}. BPC de 2026: ${$f(D.bpc)}. BFC: ${$f(D.bfc)}. La UI cambia todos los días con la inflación, la UR cada mes con los salarios y la BPC una vez por año.`,
    campos: [num('m', 'Monto', 1000), op('u', 'Unidad', 'ui', [['ui', 'UI'], ['ur', 'UR'], ['bpc', 'BPC'], ['bfc', 'BFC']]), op('q', 'Convertir', 'p', [['p', 'A pesos'], ['u', 'De pesos a la unidad']])],
    calcular(v) {
      if (!(v.m > 0)) return error('Escribí un monto.'); const k = D[v.u], N = v.u.toUpperCase(), a = v.q === 'p', x = a ? v.m * k : v.m / k;
      return salida(a ? 'En pesos' : 'En ' + N, a ? $f(x) : `${n(x, 4)} ${N}`, [[`Valor de la ${N}`, k < 100 ? n(k, 4) : $f(k), 'texto'], ['En dólares', us((a ? x : v.m) / D.dolar), 'texto']], a ? `${n(v.m)} ${N} son <strong>${$f(x)}</strong>.` : `${$f(v.m)} son <strong>${n(x, 4)} ${N}</strong>.`, { f: 'texto' });
    },
    claves: [/\b(ui|ur|bpc|bfc)\b|unidad(es)? (indexada|reajustable)/], desdeTexto: h => ({ m: primero(h), u: (/\b(ui|ur|bpc|bfc)\b/.exec(h.texto) || [])[1], q: /pesos a/.test(h.texto) ? 'u' : 'p' })
  });

  T({
    id: 'actualizar-deuda-ui', prioridad: 20, titulo: 'Actualizar una deuda en UI', corto: 'Cuánto es hoy un monto pactado hace tiempo.',
    desc: 'Actualizá un préstamo, una pensión o una deuda por la Unidad Indexada entre dos fechas.',
    fuentes: [F.ui], ayuda: 'Divide el monto por la UI del día en que se pactó y lo multiplica por la UI de hoy. Buscá la UI de la fecha original en la página del INE.',
    campos: [din('m', 'Monto original', 100000), num('a', 'UI del día original', 6.4237, '', 'Está en la tabla del INE.'), num('b', 'UI de hoy', D.ui), pct('i', 'Interés anual pactado sobre la UI', 0), num('y', 'Años transcurridos', 1, 'años')],
    calcular(v) { if (!(v.m > 0 && v.a > 0 && v.b > 0)) return error('Completá el monto y las dos UI.'); const x = v.m * v.b / v.a, t = x * Math.pow(1 + pos(v.i) / 100, pos(v.y)); return salida('Monto actualizado', t, [['Solo por la UI', x], pos(v.i) && ['Intereses', t - x], ['En UI', v.m / v.a, 'num'], ['Aumento', (t / v.m - 1) * 100, 'pct']], `${$f(v.m)} de aquel día equivalen a <strong>${$f(t)}</strong> hoy.`); },
    claves: [/actualizar.*(deuda|ui)/], desdeTexto: h => ({ m: primero(h) })
  });

  T({
    id: 'conversor-dolar', cat: 'dolar', prioridad: 6, titulo: 'Dólar a peso uruguayo', corto: 'Con la cotización del día.',
    desc: 'Convertí dólares a pesos uruguayos o pesos a dólares con la cotización del día o la que te ofrezcan.',
    fuentes: [F_DOLAR], ayuda: `Al vender dólares te pagan el precio de compra y al comprar, el de venta. ${notaTC}`,
    campos: [num('m', 'Monto', 100), op('q', '¿Qué querés hacer?', 'v', [['v', 'Tengo dólares'], ['c', 'Quiero comprar dólares']]), tc()], cargar,
    calcular(v) { if (!(v.m > 0)) return error('Escribí un monto.'); const a = v.q === 'v', t = a ? compra(v.tc) : cambio(v.tc), x = v.m * t; return salida(a ? 'Te dan' : 'Pagás', $f(x), [['Cotización usada', $f(t), 'texto']], a ? `Por ${us(v.m)} te dan <strong>${$f(x)}</strong>.` : `Para comprar ${us(v.m)} necesitás <strong>${$f(x)}</strong>.`, { f: 'texto' }); },
    claves: [/dolar/], desdeTexto: h => ({ m: primero(h), q: /comprar/.test(h.texto) ? 'c' : 'v' })
  });

  T({
    id: 'sueldo-en-dolares', cat: 'dolar', prioridad: 20, titulo: 'Tu sueldo en dólares', corto: 'Cuántos dólares ganás por mes y por hora.',
    desc: 'Pasá tu sueldo nominal en pesos a dólares, en nominal y en líquido, para comparar ofertas de otros países.',
    fuentes: [F_DOLAR, F.irpf], ayuda: `Usa el precio de venta, que es lo que pagarías por comprar esos dólares. ${notaTC}`,
    campos: [din('s', 'Sueldo nominal', 60000), tc()], cargar,
    calcular(v) { if (!(v.s > 0)) return error('Escribí tu sueldo.'); const t = cambio(v.tc), l = liquido(v.s).liquido; return salida('Líquido por mes', us(l / t), [['Nominal', us(v.s / t), 'texto'], ['Líquido por año, sin aguinaldo', us(l * 12 / t), 'texto'], ['Cotización usada', $f(t), 'texto']], `Tu líquido de ${$f(l)} equivale a <strong>${us(l / t)}</strong> por mes.`, { f: 'texto' }); },
    claves: [/sueldo.*dolar/], desdeTexto: h => ({ s: primero(h) })
  });

  T({
    id: 'dolar-que-pierde', cat: 'dolar', prioridad: 25, titulo: 'Cuánto perdés al cambiar dólares', corto: 'La diferencia entre compra y venta.',
    desc: 'Mirá cuánto se queda la casa de cambio entre el precio de compra y el de venta, y cuánto ahorrás con una cotización mejor.',
    fuentes: [F_DOLAR], ayuda: 'Compara dos cotizaciones para la misma operación. En montos grandes conviene pedir precio preferencial en el banco o en la aplicación.',
    campos: [usd('m', 'Dólares a cambiar', 1000), num('a', 'Cotización del primer lugar', 40.25, 'pesos'), num('b', 'Cotización del segundo lugar', 40.75, 'pesos')],
    calcular(v) { if (!(v.m > 0 && v.a > 0 && v.b > 0)) return error('Completá los tres datos.'); const d = Math.abs(v.a - v.b) * v.m; return salida('Diferencia', $f(d), [['En el primer lugar', $f(v.a * v.m), 'texto'], ['En el segundo lugar', $f(v.b * v.m), 'texto'], ['Diferencia', d / (Math.min(v.a, v.b) * v.m) * 100, 'pct']], `Por ${us(v.m)}, elegir bien te deja <strong>${$f(d)}</strong> de diferencia.`, { f: 'texto' }); },
    claves: [/cambiar dolares|casa de cambio/]
  });

  T({
    id: 'prestamo-personal', prioridad: 10, titulo: 'Calculadora de préstamo personal', corto: 'Cuota con IVA sobre los intereses.',
    desc: 'Calculá la cuota de un préstamo en pesos con el IVA de los intereses y mirá si la tasa supera el tope legal.',
    fuentes: [F_USURA, F_LEY], ayuda: 'La tasa anual que informa el banco es efectiva. A los intereses se les suma 22 % de IVA. El tope compara la tasa sin IVA con el máximo del Banco Central vigente desde el 1 de noviembre de 2026.',
    campos: [din('m', 'Monto', 100000), pct('t', 'Tasa efectiva anual, sin IVA', 45), num('k', 'Cuotas', 24, 'cuotas'), siNo('d', '¿Se descuenta de tu sueldo?')],
    calcular(v) {
      const k = entero(v.k); if (!(v.m > 0 && k)) return error('Completá el monto y las cuotas.');
      const i = mensual(pos(v.t)) * 1.22, c = pago(v.m, i, k), tot = c * k, [tope] = topeDe(v.m, k * 30, v.d === 'si');
      return salida('Cuota estimada', c, [['Total a pagar', tot], ['Intereses con IVA', tot - v.m], ['Costo efectivo anual con IVA', alAnio(i), 'pct'], ['Tope legal de la tasa', tope, 'pct']], [`Pagás <strong>${$f(c)}</strong> por mes. Por cada $ 100 que pedís devolvés ${$f(tot / v.m * 100)}.`, v.t > tope ? 'Esa tasa supera el tope legal.' : 'La tasa está dentro del tope legal, pero comparala con otras: el tope es alto.'], { barra: [['Préstamo', v.m, COR.a], ['Intereses con IVA', tot - v.m, COR.b]] });
    },
    claves: [/prestamo|credito personal|cuota/], desdeTexto: h => ({ m: primero(h), k: h.meses, t: h.pct })
  });

  /* Tope de usura según monto (hasta o más de 10.000 UI), plazo y descuento de sueldo */
  function topeDe(m, d, desc) {
    const S = D.usura, chico = m < 10000 * D.ui, corto = d <= 366;
    return S[desc && chico ? (corto ? 'descChicoCorto' : 'descChicoLargo') : chico ? (corto ? 'chicoCorto' : 'chicoLargo') : corto ? 'grandeCorto' : 'grandeLargo'];
  }
  T({
    id: 'tasa-maxima', prioridad: 18, titulo: 'Tasa máxima legal: hay usura o no', corto: 'El tope del Banco Central para tu préstamo.',
    desc: 'Poné lo que te prestaron y lo que pagás y mirá si la tasa supera el máximo que permite la ley en Uruguay.',
    fuentes: [F_USURA, F_LEY], ayuda: 'Calcula la tasa que sale de tus cuotas, le resta el IVA de los intereses y la compara con el tope para personas en pesos. Hay topes distintos hasta 10.000 UI, por plazo y si se descuenta del sueldo. Son los vigentes desde el 1 de noviembre de 2026.',
    campos: [din('m', 'Dinero que recibiste', 30000), din('c', 'Cuota mensual, sin seguros', 3600), num('k', 'Cuotas', 12, 'cuotas'), siNo('d', '¿Se descuenta de tu sueldo?')],
    calcular(v) {
      const k = entero(v.k); if (!(v.m > 0 && v.c > 0 && k)) return error('Completá los datos.'); if (v.c * k <= v.m) return error('Las cuotas suman menos que lo que te prestaron.');
      const i = tasaDe(v.m, v.c, k) / 1.22, t = alAnio(i), [a, b] = topeDe(v.m, k * 30, v.d === 'si');
      return salida('Tu tasa anual, sin IVA', t, [['Tope legal', a, 'pct'], ['Tope si estás atrasado', b, 'pct'], ['Total que devolvés', v.c * k]], t > a ? 'La tasa <strong>supera el tope</strong>. Podés reclamar en el Banco Central y en Defensa del Consumidor.' : `La tasa es de <strong>${n(t, 1)} %</strong> y no supera el tope. Igual puede ser cara: compará.`, { f: 'pct' });
    },
    claves: [/usura|tasa (maxima|legal)|tope.*tasa/], desdeTexto: h => ({ m: h.montos[0], c: h.montos[1], k: h.meses })
  });

  const tea = () => pct('t', 'Tasa efectiva anual en UI', 4, 'A fines de 2026, los bancos ofrecían entre 3,75 % y 4 %.');
  T({
    id: 'credito-hipotecario', prioridad: 11, titulo: 'Crédito hipotecario en UI', corto: 'Cuota, ingresos que piden y total.',
    desc: 'Simulá un préstamo para vivienda en Unidades Indexadas: la cuota de hoy, los ingresos que piden y los intereses.',
    fuentes: [F.ui, { t: 'BHU: préstamos para vivienda', url: 'https://www.bhu.com.uy/' }], ayuda: 'Las hipotecas en Uruguay suelen ser en UI: la cuota queda fija en UI y sube en pesos con la inflación. Los préstamos para vivienda propia no pagan IVA en los intereses. No incluye seguros.',
    campos: [usd('p', 'Precio de la vivienda', 130000), pct('f', 'Parte que te financian', 80), tea(), num('y', 'Plazo', 25, 'años'), pct('r', 'Parte del ingreso para la cuota', 30)],
    calcular(v) {
      const k = entero(v.y) * 12; if (!(v.p > 0 && k && v.f > 0 && v.r > 0)) return error('Completá los datos.');
      const m = v.p * D.dolar * Math.min(100, v.f) / 100, i = mensual(pos(v.t)), c = pago(m, i, k);
      return salida('Cuota de hoy', c, [['Préstamo', m], ['Préstamo en UI', m / D.ui, 'entero'], ['Ahorro previo', v.p * (1 - Math.min(100, v.f) / 100), 'usd'], ['Ingreso líquido que piden', c / (v.r / 100)], ['Intereses, en pesos de hoy', c * k - m]], [`Pagarías <strong>${$f(c)}</strong> por mes, unas ${n(c / D.ui, 0)} UI.`, 'Si el precio está en dólares y la cuota en UI, el riesgo del dólar es solo hasta el día de la firma.'], { barra: [['Préstamo', m, COR.a], ['Intereses', c * k - m, COR.b]] });
    },
    claves: [/hipotec|credito.*(casa|vivienda|apartamento)|\bbhu\b/], desdeTexto: h => ({ p: primero(h), y: h.anios })
  });

  T({
    id: 'cuanto-me-prestan', prioridad: 14, titulo: 'Cuánto me prestan para una casa', corto: 'Según lo que gana tu hogar.',
    desc: 'Con los ingresos líquidos de tu hogar, calculá el préstamo máximo y hasta qué precio de vivienda podés buscar.',
    fuentes: [F.ui, { t: 'BHU: préstamos para vivienda', url: 'https://www.bhu.com.uy/' }], ayuda: 'Los bancos aceptan que la cuota use entre 30 % y 35 % del ingreso del hogar. Si pagás otras deudas, se restan. No incluye seguros.',
    campos: [din('g', 'Ingreso líquido del hogar', 100000), din('o', 'Otras cuotas por mes', 0), pct('r', 'Parte del ingreso para la cuota', 30), tea(), num('y', 'Plazo', 25, 'años'), pct('f', 'Parte que te financian', 80)],
    calcular(v) {
      const k = entero(v.y) * 12, c = pos(v.g) * pos(v.r) / 100 - pos(v.o); if (!(c > 0 && k && v.f > 0)) return error('Con esos ingresos y deudas no queda lugar para una cuota.');
      const i = mensual(pos(v.t)), m = i ? c * (1 - Math.pow(1 + i, -k)) / i : c * k, p = m / (Math.min(100, v.f) / 100);
      return salida('Te prestarían hasta', m, [['Cuota máxima', c], ['Préstamo en dólares', m / D.dolar, 'usd'], ['Precio de vivienda que podés buscar', p / D.dolar, 'usd'], ['Ahorro previo necesario', (p - m) / D.dolar, 'usd']], `Podés buscar hasta <strong>${us(p / D.dolar)}</strong>, con ${us((p - m) / D.dolar)} de ahorro previo más los gastos de compra.`);
    },
    claves: [/cuanto me prestan/], desdeTexto: h => ({ g: primero(h) })
  });

  T({
    id: 'adelantar-hipoteca', prioridad: 24, titulo: 'Adelantar pagos de la hipoteca', corto: 'Cuántos años te ahorrás.',
    desc: 'Mirá cuántas cuotas e intereses te ahorrás si ponés un monto extra una vez o todos los meses.',
    fuentes: [F.ui], ayuda: 'Todo está en pesos de hoy, porque la deuda en UI sube con la inflación. Preguntá en tu banco si cobra por cancelar antes y pedí que el pago extra acorte el plazo.',
    campos: [din('m', 'Saldo de la deuda, en pesos de hoy', 3000000), pct('t', 'Tasa efectiva anual en UI', 5), num('k', 'Cuotas que faltan', 180, 'cuotas'), din('u', 'Pago extra una sola vez', 200000), din('e', 'Pago extra todos los meses', 0)],
    calcular(v) {
      const k = entero(v.k), i = mensual(pos(v.t)); if (!(v.m > 0 && k)) return error('Completá el saldo y las cuotas.'); const c = pago(v.m, i, k), s = pos(v.m - pos(v.u)), q = c + pos(v.e), k2 = s ? i ? Math.ceil(-Math.log(1 - s * i / q) / Math.log(1 + i)) : Math.ceil(s / q) : 0;
      const exacto = s ? i ? -Math.log(1 - s * i / q) / Math.log(1 + i) : s / q : 0, a = c * k - v.m, b = q * exacto - s;
      return salida('Terminás antes', k - k2, [['Cuota actual', c], ['Cuotas que quedarían', k2, 'num'], ['Intereses que ahorrás', a - b]], `Te ahorrás <strong>${k - k2} cuotas</strong> y ${$f(a - b)} de intereses, en pesos de hoy.`, { f: 'num', u: 'cuotas' });
    },
    claves: [/(adelantar|cancelar|amortizar).*(hipoteca|prestamo)/], desdeTexto: h => ({ m: primero(h) })
  });

  T({
    id: 'credito-auto', prioridad: 19, titulo: 'Financiar un auto', corto: 'Cuota en dólares o en UI.',
    desc: 'Calculá la cuota de un auto financiado según la entrega, la tasa y el plazo, con el IVA de los intereses.',
    fuentes: [F_USURA], ayuda: 'Las automotoras y bancos suelen financiar en dólares o en UI. La tasa es editable: usá la de tu oferta. A los intereses se les suma 22 % de IVA. Si ganás en pesos, una cuota en dólares sube cuando sube el dólar.',
    campos: [usd('p', 'Precio del auto', 18000), usd('e', 'Entrega', 7000), pct('t', 'Tasa efectiva anual, sin IVA', 9), num('k', 'Cuotas', 36, 'cuotas')],
    calcular(v) { const m = v.p - pos(v.e), k = entero(v.k); if (!(m > 0 && k)) return error('Revisá el precio, la entrega y las cuotas.'); const c = pago(m, mensual(pos(v.t)) * 1.22, k); return salida('Cuota', c, [['Financiás', m, 'usd'], ['Intereses con IVA', c * k - m, 'usd'], ['Total del auto', c * k + pos(v.e), 'usd'], ['Cuota en pesos de hoy', c * D.dolar]], `Pagás <strong>${us(c)}</strong> por mes. Si el dólar sube 10 %, la cuota en pesos pasa a ${$f(c * D.dolar * 1.1)}.`, { f: 'usd' }); },
    claves: [/(financiar|credito|cuota).*(auto|camioneta|moto)/], desdeTexto: h => ({ p: h.montos[0], e: h.montos[1] })
  });

  T({
    id: 'letras-bcu', prioridad: 16, titulo: 'Letras de regulación monetaria', corto: 'Cuánto rinden y qué queda sobre la inflación.',
    desc: 'Calculá cuánto cobrás al vencimiento de una letra del Banco Central en pesos y cuánto le gana a la inflación.',
    fuentes: [F_LRM, { t: 'INE: índice de precios', url: 'https://www.gub.uy/instituto-nacional-estadistica/tematica/ipc' }], ayuda: 'Las letras se compran con descuento: ponés menos y cobrás el total al vencer. Las tasas vienen de las licitaciones del 18 al 23 de diciembre de 2026 y están exoneradas de IRPF. El corredor cobra una comisión que podés cargar.',
    campos: [din('m', 'Inversión', 200000), op('d', 'Plazo', '360', [['30', '30 días'], ['90', '90 días'], ['180', '180 días'], ['360', '1 año']]), pct('t', 'Tasa anual (vacío: la última)', ''), pct('c', 'Comisión total', 0.5)],
    calcular(v) { if (!(v.m > 0)) return error('Escribí cuánto invertís.'); const t = v.t > 0 ? v.t : D.letras[v.d], a = v.d / 360, x = v.m * (1 - pos(v.c) / 100) * Math.pow(1 + t / 100, a), g = x - v.m, r = (x / v.m / Math.pow(1 + D.inflacion / 100, a) - 1) * 100; return salida('Cobrás al vencer', x, [['Tasa anual', t, 'pct'], ['Ganancia', g], ['Contra una inflación de 5,04 % anual', r, 'pct']], `Ganás <strong>${$f(g)}</strong> en ${v.d === '360' ? 'un año' : v.d + ' días'}, ya con la comisión.`); },
    claves: [/letras?\b|\blrm\b/], desdeTexto: h => ({ m: primero(h) })
  });

  T({
    id: 'plazo-fijo', prioridad: 17, titulo: 'Plazo fijo en pesos, UI o dólares', corto: 'Interés después del IRPF.',
    desc: 'Compará cuánto te deja un plazo fijo en Uruguay después del impuesto, según la moneda y el plazo.',
    fuentes: [F.capital], ayuda: 'El IRPF depende de la moneda y el plazo: a un año, 5,5 % en pesos, 10 % en UI y 12 % en dólares. En UI el capital se actualiza además con la inflación. Poné la tasa que te ofrece tu banco.',
    campos: [din('c', 'Capital, en pesos', 200000), op('m', 'Moneda', 'p', [['p', 'Pesos'], ['u', 'UI'], ['d', 'Dólares']]), pct('t', 'Tasa anual', 5), pct('inf', 'Inflación anual esperada', D.inflacion), pct('dv', 'Cuánto cambia el dólar en el año', 0)],
    calcular(v) { if (!(v.c > 0)) return error('Escribí el capital.'); const g = v.c * pos(v.t) / 100, i = g * { p: 5.5, u: 10, d: 12 }[v.m] / 100, aj = v.m === 'u' ? pos(v.inf) : v.m === 'd' ? v.dv : 0, x = (v.c + g - i) * (1 + aj / 100), r = (x / v.c / (1 + pos(v.inf) / 100) - 1) * 100; return salida('Tenés en un año', x, [['Interés', g], ['IRPF', 0 - i], aj && ['Cambio por la moneda', x - v.c - g + i], ['Rendimiento sobre la inflación', r, 'pct']], `Al año tenés <strong>${$f(x)}</strong> en pesos. Contra la inflación, ${r >= 0 ? `ganás ${n(r, 1)} %` : `perdés ${n(-r, 1)} %`}.`); },
    claves: [/plazo fijo|deposito a plazo/], desdeTexto: h => ({ c: primero(h), t: h.pct })
  });

  T({
    id: 'pesos-ui-o-dolares', prioridad: 21, titulo: 'Ahorrar en pesos, UI o dólares', corto: 'Compará las tres opciones con tus supuestos.',
    desc: 'Mirá cuánto tendrías en un tiempo ahorrando en pesos, en UI o en dólares, según la inflación y el dólar que imagines.',
    fuentes: [F.ui, F.capital], ayuda: 'No adivina el futuro: vos ponés las tasas, la inflación y la suba del dólar. Resta el IRPF para plazos de hasta un año.',
    campos: [din('c', 'Ahorro', 200000), num('y', 'Años', 2, 'años'), pct('p', 'Tasa en pesos', 5.5), pct('u', 'Tasa en UI', 1.5), pct('d', 'Tasa en dólares', 2.5), pct('inf', 'Inflación anual', 5), pct('dv', 'Suba anual del dólar', 3)],
    calcular(v) { if (!(v.c > 0 && v.y > 0)) return error('Completá el ahorro y los años.'); const f = (t, i, a) => v.c * Math.pow((1 + pos(t) * (1 - i) / 100) * (1 + a / 100), v.y), L = [['Pesos', f(v.p, 0.055, 0)], ['UI', f(v.u, 0.1, v.inf)], ['Dólares', f(v.d, 0.12, v.dv)]], b = L.slice().sort((x, y) => y[1] - x[1])[0], real = b[1] / Math.pow(1 + v.inf / 100, v.y); return salida('Con tus números gana', b[0], [...L.map(([l, x]) => [l, $f(x), 'texto']), ['El mejor, en pesos de hoy', $f(real), 'texto']], `Con estos supuestos conviene <strong>${b[0] === 'UI' ? 'la UI' : b[0].toLowerCase()}</strong>. Probá otro valor del dólar: es lo que más cambia el resultado.`, { f: 'texto' }); },
    claves: [/(ahorrar|invertir).*(pesos|ui|dolar)/], desdeTexto: h => ({ c: primero(h) })
  });

  T({
    id: 'deuda-tarjeta', prioridad: 15, titulo: 'Pagar el mínimo de la tarjeta', corto: 'Cuánto tardás y cuánto terminás pagando.',
    desc: 'Mirá cuántos meses y cuántos intereses te cuesta una deuda de tarjeta según lo que pagues por mes.',
    fuentes: [F_USURA], ayuda: 'Los intereses pagan 22 % de IVA. La tasa está en tu estado de cuenta. Supone que no volvés a usar la tarjeta.',
    campos: [din('m', 'Deuda', 40000), pct('t', 'Tasa efectiva anual, sin IVA', 70), din('p', 'Pago por mes', 4000)],
    calcular(v) { if (!(v.m > 0 && v.p > 0)) return error('Completá la deuda y el pago.'); const i = mensual(pos(v.t)) * 1.22; if (v.p <= v.m * i) return error(`Con ese pago la deuda no baja: solo los intereses son ${$f(v.m * i)} por mes.`); const k = i ? -Math.log(1 - v.m * i / v.p) / Math.log(1 + i) : v.m / v.p, t = v.p * k, k2 = i ? -Math.log(1 - v.m * i / (v.p * 1.5)) / Math.log(1 + i) : k / 1.5; return salida('Terminás de pagar en', Math.ceil(k), [['Total que pagás', t], ['Intereses con IVA', t - v.m], ['Intereses del primer mes', v.m * i], ['Pagando 50 % más', Math.ceil(k2), 'num', 'meses']], `Vas a pagar <strong>${$f(t - v.m)}</strong> de intereses. Con ${$f(v.p * 1.5)} por mes ahorrás ${$f(t - v.p * 1.5 * k2)}.`, { f: 'num', u: 'meses' }); },
    claves: [/tarjeta|pago minimo/], desdeTexto: h => ({ m: h.montos[0], p: h.montos[1] })
  });
})();
