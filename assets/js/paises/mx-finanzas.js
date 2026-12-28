/* México: ahorro, crédito y vivienda */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.mx.util;
  const { $f, n, D, F, entero, pos, pago, tasaDe, alAnio, error, salida, R, din, pct, num, op, siNo, COR } = U;
  const G = d => R(Object.assign({ cat: 'finanzas' }, d));
  const primero = h => h.montos[0], IVA = 0.16;
  const FCET = { t: 'Tasas de Cetes, subasta del 22 de diciembre de 2026', url: 'https://cetes.app/cetes-hoy' };
  const FIND = { t: 'UDI, TIIE, inflación y tipo de cambio', url: 'https://tlcasociados.com/indicadores/' };
  const FINF = { t: 'Tasas del Infonavit por salario', url: 'https://terrava.com.mx/blog/tasa-de-interes-infonavit-2026' };
  const FCAT = { t: 'Banxico: CAT y comparadores', url: 'https://www.banxico.org.mx/CAT/' };
  const plazos = [['28', '28 días'], ['91', '91 días'], ['182', '182 días'], ['364', '364 días']];
  /* Crédito de pagos fijos con IVA sobre los intereses. Devuelve intereses e IVA totales y la mensualidad */
  const fijoIVA = (pv, i, k) => { const p = pago(pv, i * (1 + IVA), k), t = p * k - pv; return { p, int: t / (1 + IVA), iva: t - t / (1 + IVA) }; };

  G({
    id: 'cetes', prioridad: 9, titulo: 'Calculadora de Cetes', corto: 'Cuánto ganas a 28, 91, 182 o 364 días.',
    desc: 'Calcula cuánto rinde tu dinero en Cetes después del ISR y si le gana a la inflación.',
    fuentes: [FCET, F.recargos, FIND], ayuda: `Tasas de la subasta del 22 de diciembre de 2026: ${plazos.map(([k]) => `${k} días, ${n(D.cetes[k])}%`).join('; ')}. En 2027 la retención de ISR es de ${n(D.retInteres)}% anual sobre el capital, menor que el 0.90% de 2026. Si reinviertes, se supone la misma tasa. Los Cetes se compran por títulos de casi $10.`,
    campos: [din('m', 'Dinero que inviertes', 50000), op('p', 'Plazo', '28', plazos), num('v', 'Veces que reinviertes', 12, 'plazos en total'), pct('t', 'Tasa anual (vacía: la última)', '')],
    calcular(v) {
      if (!(v.m > 0)) return error('Escribe cuánto inviertes.');
      const d = +v.p, k = Math.max(1, entero(v.v)), t = v.t > 0 ? v.t : D.cetes[d], b = t / 100 * d / 360, r = D.retInteres / 100 * d / 365; let x = v.m, isr = 0; for (let j = 0; j < k; j++) { isr += x * r; x *= 1 + b - r; }
      const g = x - v.m, an = d * k / 365, real = (x / v.m) / Math.pow(1 + D.inflacion / 100, an) - 1;
      return salida('Ganancia neta', g, [['Tasa anual', t, 'pct'], ['Tiempo total', d * k, 'entero', 'días'], ['ISR retenido', -isr], ['Tendrás', x], ['Ganancia real, sin inflación', v.m * real]], [`En ${n(d * k)} días ganas <strong>${$f(g)}</strong> netos.`, real > 0 ? `Le ganas a la inflación de ${n(D.inflacion)}% anual.` : `No le gana a la inflación de ${n(D.inflacion)}% anual.`]);
    },
    claves: [/cetes|invertir|rinden?/], desdeTexto: h => ({ m: primero(h), p: h.dias && D.cetes[h.dias] ? String(h.dias) : undefined })
  });

  G({
    id: 'comparar-ahorro', prioridad: 8, titulo: '¿Cetes, banco o app? Dónde rinde más', corto: 'Compara dos opciones con impuestos e inflación.',
    desc: 'Compara el rendimiento de dos inversiones con distinta tasa, con ISR, e incluye la inflación para ver si de verdad ganas.',
    fuentes: [FCET, F.recargos, FIND], ayuda: `El rendimiento se capitaliza cada mes. A las dos se les descuenta ${n(D.retInteres)}% anual de ISR sobre el capital. Los Cetes los respalda el gobierno; los bancos tienen seguro del IPAB hasta 400,000 UDIS (${$f(400000 * D.udi)}) y las SOFIPOS, hasta 25,000 UDIS (${$f(25000 * D.udi)}).`,
    campos: [din('m', 'Dinero que inviertes', 100000), pct('a', 'Opción A: tasa anual', D.cetes[28], 'Por ejemplo, Cetes.'), pct('b', 'Opción B: tasa anual', 9, 'Por ejemplo, una cuenta o app.'), num('k', 'Meses', 12, 'meses')],
    calcular(v) {
      if (!(v.m > 0) || !(v.k > 0) || !(v.a >= 0) || !(v.b >= 0)) return error('Completa los datos.');
      const f = t => v.m * Math.pow(1 + (t - D.retInteres) / 1200, v.k), a = f(v.a), b = f(v.b), inf = v.m * (Math.pow(1 + D.inflacion / 100, v.k / 12) - 1);
      return salida('Diferencia', Math.abs(a - b), [['Ganas con A', a - v.m], ['Ganas con B', b - v.m], ['Necesitas para empatar la inflación', inf]], [`La opción <strong>${a >= b ? 'A' : 'B'}</strong> deja ${$f(Math.abs(a - b))} más.`, `En una SOFIPO no pongas más de ${$f(25000 * D.udi)}: es lo que cubre el seguro.`]);
    },
    claves: [/donde (invierto|rinde|pongo)|sofipo|\bnu\b/], desdeTexto: h => ({ m: primero(h) })
  });

  /* Puntos publicados [salario en UMA mensuales, tasa]; entre ellos se interpola */
  const INF = [[2.6, 3.69], [2.8, 4.07], [3.3, 5.02], [4.2, 6.72], [5, 8.19], [5.6, 9.04], [6.4, 10.17], [6.6, 10.45]];
  const tasaInf = s => { const u = s / D.umaMes; if (u <= 2.6) return 3.69; if (u >= 6.6) return 10.45; const j = INF.findIndex(x => u <= x[0]), a = INF[j - 1], b = INF[j]; return a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]); };
  G({
    id: 'infonavit', prioridad: 9, titulo: 'Calculadora de crédito Infonavit', corto: 'Tu tasa según tu sueldo y la mensualidad.',
    desc: 'Estima la tasa de interés de tu crédito Infonavit según tu salario y cuánto pagarías al mes.',
    fuentes: [FINF, { t: 'Montos y tope del crédito 2026', url: 'https://www.elimparcial.com/dinero/2026/10/16/cuanto-te-presta-el-infonavit-segun-tu-sueldo-ejemplos-por-rango-de-ingreso-y-lo-que-debes-saber-antes-de-pedir-tu-credito/' }], ayuda: `La tasa va de 3.69% (hasta 2.6 UMA mensuales) a 10.45% (desde 6.6 UMA). Entre esos puntos la calculamos en proporción, así que es aproximada. El pago es fijo en pesos. El tope del crédito en 2026 es de $2,935,002.35. La edad más el plazo no puede pasar de 70 años en hombres y 75 en mujeres. No incluye seguro ni cuota de administración.`,
    campos: [din('s', 'Sueldo mensual bruto', 15000), din('m', 'Monto del crédito', 650000), num('a', 'Plazo', 30, 'años')],
    calcular(v) {
      if (!(v.s > 0) || !(v.m > 0) || !(v.a > 0) || v.a > 30) return error('Completa sueldo, monto y un plazo de hasta 30 años.');
      const t = tasaInf(v.s), k = v.a * 12, p = pago(v.m, t / 1200, k), pat = v.s * U.factorSDI(1) * 0.05;
      return salida('Mensualidad', p, [['Tasa anual estimada', t, 'pct'], ['Parte de tu sueldo', p / v.s * 100, 'pct'], ['Aportación de tu patrón (5%), que también abona', pat], ['Pagas en total', p * k], ['Intereses', p * k - v.m]], [`Te descontarían unos <strong>${$f(p)}</strong> al mes.`, v.m > 2935002.35 ? 'El monto pasa del tope de crédito de 2026.' : p / v.s > 0.3 ? 'Es más de 30% de tu sueldo: es probable que te presten menos.' : '']);
    },
    claves: [/infonavit/], desdeTexto: h => ({ s: h.montos.filter(x => x < 200000)[0], m: h.montos.filter(x => x >= 200000)[0] })
  });

  G({
    id: 'credito-hipotecario', prioridad: 8, titulo: 'Simulador de crédito hipotecario', corto: 'Enganche, mensualidad e ingreso que te piden.',
    desc: 'Simula un crédito hipotecario bancario en México: mensualidad, intereses totales, enganche y el ingreso que necesitas comprobar.',
    fuentes: [FCAT], ayuda: 'Pago fijo mensual. Los intereses de créditos para casa habitación no llevan IVA. El seguro de vida y daños es una estimación que puedes cambiar. Los bancos suelen pedir que la mensualidad no pase de un tercio del ingreso. Usa la tasa que te ofrezcan y compara siempre el CAT.',
    campos: [din('p', 'Precio de la vivienda', 2000000), pct('e', 'Enganche', 20), pct('t', 'Tasa anual', 11), num('a', 'Plazo', 20, 'años'), din('s', 'Seguros y comisión al mes', 900)],
    calcular(v) {
      if (!(v.p > 0) || !(v.a > 0) || !(v.t >= 0) || pos(v.e) >= 100) return error('Completa los datos.');
      const m = v.p * (1 - pos(v.e) / 100), k = v.a * 12, x = pago(m, v.t / 1200, k), t = x + pos(v.s);
      return salida('Mensualidad con seguros', t, [['Enganche', v.p - m], ['Crédito', m], ['Pago a capital e intereses', x], ['Intereses totales', x * k - m], ['Ingreso que te pedirían', t * 3]], `Pagarías <strong>${$f(t)}</strong> al mes durante ${n(v.a)} años. En total, ${n((t * k + v.p - m) / v.p, 1)} veces el precio de la casa.`, { barra: [['Crédito', m, COR.a], ['Intereses', x * k - m, COR.b], ['Seguros', pos(v.s) * k, COR.c]] });
    },
    claves: [/hipotec|credito.*(casa|depa|vivienda)/], desdeTexto: h => ({ p: primero(h), a: h.anios || undefined, t: h.pct || undefined })
  });

  G({
    id: 'gastos-escrituracion', prioridad: 8, titulo: 'Gastos de escrituración', corto: 'Notario, impuesto de adquisición, registro y avalúo.',
    desc: 'Estima cuánto necesitas además del precio para escriturar una casa: impuesto de adquisición, notario, registro público y avalúo.',
    fuentes: [{ t: 'Impuesto de adquisición: cómo se calcula en cada lugar', url: 'https://praxiumconsultores.com/blog/isai-impuesto-de-adquisicion-de-inmuebles-por-estado-2026' }], ayuda: 'El impuesto de adquisición lo fija cada municipio, por lo general entre 2% y 4%: confirma el tuyo con el notario. Para la Ciudad de México elige su tarifa progresiva. Los honorarios del notario, el registro y el avalúo son supuestos que puedes cambiar.',
    campos: [din('p', 'Precio de la vivienda', 2000000), siNo('cd', '¿Está en la Ciudad de México?', 'no'), pct('i', 'Impuesto de adquisición de tu municipio', 2.5), pct('no', 'Honorarios del notario', 1), pct('r', 'Registro público', 0.5), din('av', 'Avalúo y certificados', 9000)],
    calcular(v) {
      if (!(v.p > 0)) return error('Escribe el precio.');
      const r = D.isai.filter(x => v.p >= x[0]).pop(), i = v.cd === 'si' ? r[1] + (v.p - r[0]) * r[2] : v.p * pos(v.i) / 100, no = v.p * pos(v.no) / 100 * 1.16, re = v.p * pos(v.r) / 100, t = i + no + re + pos(v.av);
      return salida('Gastos estimados', t, [['Impuesto de adquisición', i], ['Notario con IVA', no], ['Registro público', re], ['Avalúo y certificados', pos(v.av)], ['Parte del precio', t / v.p * 100, 'pct']], `Además del enganche, junta unos <strong>${$f(t)}</strong>.`);
    },
    claves: [/escritur|notari/], desdeTexto: h => ({ p: primero(h) })
  });

  G({
    id: 'credito-auto', prioridad: 8, titulo: 'Simulador de crédito automotriz', corto: 'Mensualidad, IVA de los intereses y costo total.',
    desc: 'Calcula la mensualidad de un crédito de auto con enganche, comisión por apertura, seguro e IVA de los intereses.',
    fuentes: [FCAT, F.liva], ayuda: 'En el crédito automotriz los intereses pagan 16% de IVA. La comisión por apertura también lleva IVA y aquí se paga al inicio. El seguro se reparte por mes.',
    campos: [din('p', 'Precio del auto', 350000), pct('e', 'Enganche', 20), pct('t', 'Tasa anual, sin IVA', 14), num('k', 'Plazo', 48, 'meses'), pct('ap', 'Comisión por apertura', 2), din('s', 'Seguro anual', 14000)],
    calcular(v) {
      if (!(v.p > 0) || !(v.k > 0) || !(v.t >= 0) || pos(v.e) >= 100) return error('Completa los datos.');
      const m = v.p * (1 - pos(v.e) / 100), f = fijoIVA(m, v.t / 1200, v.k), ap = m * pos(v.ap) / 100 * 1.16, s = pos(v.s) / 12;
      return salida('Mensualidad con seguro', f.p + s, [['Mensualidad del crédito', f.p], ['Seguro por mes', s], ['Pagas al inicio', v.p - m + ap], ['Intereses', f.int], ['IVA de los intereses', f.iva], ['Costo total del auto', v.p - m + ap + (f.p + s) * v.k]], `El auto de ${$f(v.p)} te cuesta <strong>${$f(v.p - m + ap + f.p * v.k)}</strong>, sin contar el seguro.`);
    },
    claves: [/credito.*(auto|carro|coche)|(auto|carro|coche).*(credito|mensualidad)/], desdeTexto: h => ({ p: primero(h), k: h.meses || undefined, t: h.pct || undefined })
  });

  G({
    id: 'prestamo-personal', prioridad: 7, titulo: 'Préstamo personal y CAT', corto: 'Mensualidad con IVA y el costo anual real.',
    desc: 'Calcula la mensualidad de un préstamo personal en México, con IVA sobre intereses y comisión, y estima su CAT.',
    fuentes: [FCAT, F.liva], ayuda: 'Los intereses de un préstamo personal pagan 16% de IVA. El CAT resume tasa y comisiones en un solo porcentaje anual; por norma se informa sin IVA, y así lo mostramos.',
    campos: [din('m', 'Monto', 50000), pct('t', 'Tasa anual, sin IVA', 36), num('k', 'Plazo', 24, 'meses'), pct('c', 'Comisión por apertura', 0)],
    calcular(v) {
      if (!(v.m > 0) || !(v.k > 0) || !(v.t >= 0)) return error('Completa los datos.');
      const f = fijoIVA(v.m, v.t / 1200, v.k), c = v.m * pos(v.c) / 100, cat = alAnio(tasaDe(v.m - c, pago(v.m, v.t / 1200, v.k), v.k));
      return salida('Mensualidad', f.p, [['CAT estimado, sin IVA', cat, 'pct'], ['Intereses', f.int], ['IVA de los intereses', f.iva], c && ['Comisión con IVA', c * 1.16], ['Pagas en total', f.p * v.k + c * 1.16]], `Por ${$f(v.m)} terminas pagando <strong>${$f(f.p * v.k + c * 1.16)}</strong>.`);
    },
    claves: [/prestamo personal|\bcat\b/], desdeTexto: h => ({ m: primero(h), k: h.meses || undefined, t: h.pct || undefined })
  });

  G({
    id: 'tarjeta-pago-minimo', prioridad: 9, titulo: 'Tarjeta de crédito: pagar solo el mínimo', corto: 'Cuántos años tardas y cuánto pagas de intereses.',
    desc: 'Mira cuánto tardas en liquidar tu tarjeta si solo pagas el mínimo y cuánto te ahorras con un pago fijo.',
    fuentes: [FCAT], ayuda: 'Usamos la fórmula habitual del pago mínimo: 1.5% del saldo más los intereses del mes con IVA, con un piso de 1.25% de la línea de crédito. Suponemos que no vuelves a usar la tarjeta. Tu estado de cuenta trae el dato exacto de tu banco.',
    campos: [din('s', 'Lo que debes', 25000), din('l', 'Límite de crédito', 40000), pct('t', 'Tasa anual, sin IVA', 55), din('f', 'O un pago fijo al mes de', 2500)],
    calcular(v) {
      if (!(v.s > 0) || !(v.t >= 0)) return error('Completa saldo y tasa.');
      const i = v.t / 1200 * 1.16, sim = fn => { let s = v.s, k = 0, t = 0; while (s > 0.5 && k < 1200) { const x = s * i, p = Math.min(s + x, fn(s, x)); if (p <= x && k > 0 && s >= v.s) return null; s = s + x - p; t += p; k++; } return { k, t }; };
      const a = sim((s, x) => Math.max(s * 0.015 + x, pos(v.l) * 0.0125)), b = sim(() => pos(v.f)), per = k => k < 24 ? `${k} meses` : `${n(k / 12, 1)} años`;
      return salida('Pagando el mínimo tardas', per(a.k), [['Total pagado', a.t], ['Intereses e IVA', a.t - v.s], b ? [`Con ${$f(v.f)} fijos tardas`, per(b.k), 'texto'] : ['Con ese pago fijo', 'No alcanza ni para los intereses', 'texto'], b && ['Y ahorras', a.t - b.t]], b ? `Con un pago fijo sales en <strong>${per(b.k)}</strong> y te ahorras ${$f(a.t - b.t)}.` : `Para bajar la deuda necesitas pagar más de ${$f(v.s * i)} al mes.`, { f: 'texto' });
    },
    claves: [/pago minimo|deb(o|er).*tarjeta|tarjeta.*(deuda|minimo)/], desdeTexto: h => ({ s: primero(h) })
  });

  G({
    id: 'msi-o-contado', prioridad: 8, titulo: '¿Meses sin intereses o descuento de contado?', corto: 'Cuál sale más barato de verdad.',
    desc: 'Compara pagar a meses sin intereses con pagar de contado con descuento, tomando en cuenta lo que rinde tu dinero.',
    fuentes: [FCET], ayuda: 'Si pagas a meses, puedes dejar el dinero invertido y retirar cada mensualidad. Traemos los pagos a valor de hoy con ese rendimiento y los comparamos con el precio de contado.',
    campos: [din('p', 'Precio a meses', 12000), num('k', 'Meses sin intereses', 12, 'meses'), pct('d', 'Descuento de contado', 5), pct('r', 'Lo que rinde tu dinero al año', D.cetes[28])],
    calcular(v) {
      if (!(v.p > 0) || !(v.k > 0)) return error('Completa precio y meses.');
      const i = pos(v.r) / 1200, c = v.p * (1 - pos(v.d) / 100), h = i ? v.p / v.k * (1 - Math.pow(1 + i, -v.k)) / i : v.p;
      return salida(c < h ? 'De contado ahorras' : 'A meses ahorras', Math.abs(c - h), [['Precio de contado', c], ['Costo real de los meses, hoy', h], ['Mensualidad', v.p / v.k], ['Descuento que empata', (1 - h / v.p) * 100, 'pct']], `Te conviene pagar <strong>${c < h ? 'de contado' : 'a meses'}</strong>. Con más de ${n((1 - h / v.p) * 100, 1)}% de descuento gana el contado.`);
    },
    claves: [/meses sin intereses|\bmsi\b|contado/], desdeTexto: h => ({ p: primero(h), k: h.meses || undefined, d: h.pct || undefined })
  });

  G({
    id: 'tanda', prioridad: 9, titulo: 'Calculadora de tandas', corto: 'Cuánto recibes y qué número te conviene.',
    desc: 'Calcula cuánto recibes en una tanda, cuándo te toca y cuánto ganarías o pierdes según tu número.',
    fuentes: [FCET], ayuda: 'En una tanda todos ponen lo mismo y cada turno se lo lleva uno. No hay intereses, pero sí ventaja: los primeros números reciben un préstamo gratis y los últimos dejan de ganar rendimiento. Esa diferencia se mide con la tasa que elijas.',
    campos: [din('a', 'Aportación por turno', 1000), num('p', 'Participantes', 10), num('n', 'Tu número', 4), op('c', 'Cada cuánto', '15', [['7', 'Cada semana'], ['15', 'Cada quincena'], ['30', 'Cada mes']]), pct('r', 'Tasa anual de referencia', D.cetes[28])],
    calcular(v) {
      const p = entero(v.p), k = entero(v.n); if (!(v.a > 0) || p < 2 || k < 1 || k > p) return error('Revisa la aportación, los participantes y tu número.');
      const i = pos(v.r) / 100 * +v.c / 365; let vf = 0; for (let j = 1; j <= p; j++) vf += v.a * Math.pow(1 + i, p - j); const x = v.a * p, d = x * Math.pow(1 + i, p - k) - vf;
      return salida('Recibes en tu turno', x, [['Ya habrás puesto', v.a * k], ['Te adelantan', x - v.a * k], ['Te toca a los', +v.c * (k - 1), 'entero', 'días'], ['Dura en total', +v.c * (p - 1), 'entero', 'días'], [d >= 0 ? 'Ventaja de tu número' : 'Costo de tu número', Math.abs(d)]], [d >= 0 ? `El número ${k} te favorece: recibes antes de terminar de pagar.` : `Con el número ${k} ahorras, pero dejas de ganar unos ${$f(-d)} de rendimiento.`, 'El riesgo es que alguien deje de pagar: entra solo con gente de confianza.']);
    },
    claves: [/tanda/], desdeTexto: h => ({ a: primero(h) })
  });

  G({
    id: 'remesas', cat: 'dolar', prioridad: 8, titulo: 'Calculadora de remesas', corto: 'Cuántos pesos llegan después de comisión y tipo de cambio.',
    desc: 'Calcula cuántos pesos recibe tu familia cuando mandas dólares y cuánto se queda la remesadora entre comisión y tipo de cambio.',
    fuentes: [FIND], ayuda: `Llegan (dólares − comisión) × tipo de cambio que te ofrecen. El costo oculto es la diferencia con el tipo de cambio de referencia: ${$f(D.dolar)} el 24 de diciembre de 2026. Cámbialo por el del día.`,
    campos: [num('u', 'Dólares que mandas', 300, 'US$'), num('c', 'Comisión', 4, 'US$'), num('t', 'Tipo de cambio que te dan', 19.4, 'pesos'), num('r', 'Tipo de cambio de referencia', D.dolar, 'pesos')],
    calcular(v) {
      if (!(v.u > 0) || !(v.t > 0) || !(v.r > 0) || pos(v.c) >= v.u) return error('Completa los datos.');
      const x = (v.u - pos(v.c)) * v.t, i = v.u * v.r;
      return salida('Llegan a México', x, [['Comisión en pesos', pos(v.c) * v.r], ['Costo por tipo de cambio', (v.u - pos(v.c)) * (v.r - v.t)], ['Costo total', i - x], ['Costo como porcentaje', (i - x) / i * 100, 'pct']], `De ${n(v.u)} dólares llegan <strong>${$f(x)}</strong>. El envío cuesta en total ${$f(i - x)}.`);
    },
    claves: [/remesa|mandar dolares|envi.*dolares/], desdeTexto: h => ({ u: primero(h) })
  });

  let ultimo = null;
  G({
    id: 'conversor-dolar', cat: 'dolar', prioridad: 6, titulo: 'Dólar a peso mexicano', corto: 'Convierte con el tipo de cambio del día.',
    desc: 'Convierte dólares a pesos mexicanos o pesos a dólares con el tipo de cambio del día o el que te ofrezcan.',
    fuentes: [{ t: 'DolarAPI México', url: 'https://mx.dolarapi.com' }, FIND], ayuda: `Si dejas vacío el tipo de cambio, usamos la última cotización disponible. Si no se puede consultar, la del 24 de diciembre de 2026 (${$f(D.dolar)}). Los bancos y casas de cambio compran más barato y venden más caro.`,
    campos: [num('m', 'Monto', 100), op('modo', 'Convertir', 'u', [['u', 'Dólares a pesos'], ['p', 'Pesos a dólares']]), num('t', 'Tipo de cambio (opcional)', '', 'pesos')],
    cargar: () => C.cargarDolar('mx').then(c => { if (c && c.USD) ultimo = c.USD; }),
    calcular(v) {
      if (!(v.m > 0)) return error('Escribe un monto.');
      const t = v.t > 0 ? v.t : ultimo ? ultimo.venta : D.dolar, u = v.modo === 'u', x = u ? v.m * t : v.m / t;
      return salida(u ? 'En pesos' : 'En dólares', u ? $f(x) : $f(x, 'usd'), [['Tipo de cambio usado', $f(t), 'texto'], ['Con 3% menos, como en ventanilla', u ? $f(x * 0.97) : $f(x * 0.97, 'usd'), 'texto']], u ? `${n(v.m)} dólares son <strong>${$f(x)}</strong>.` : `${$f(v.m)} son <strong>${$f(x, 'usd')}</strong>.`, { f: 'texto' });
    },
    claves: [/dolar/], desdeTexto: h => ({ m: primero(h), modo: /pesos a dolar/.test(h.texto) ? 'p' : undefined })
  });

  G({
    id: 'udis', prioridad: 8, titulo: 'Convertir UDIS a pesos', corto: 'Seguros, créditos y exenciones que vienen en UDIS.',
    desc: 'Pasa de UDIS a pesos y de pesos a UDIS, y mira cuánto cubre el seguro de tus ahorros.',
    fuentes: [FIND], ayuda: `La UDI vale ${n(D.udi, 6)} pesos el 28 de diciembre de 2026 y cambia todos los días con la inflación. Banxico publica el valor diario: escríbelo si necesitas otra fecha.`,
    campos: [num('m', 'Cantidad', 25000), op('modo', 'Convertir', 'u', [['u', 'De UDIS a pesos'], ['p', 'De pesos a UDIS']]), num('v', 'Valor de la UDI', D.udi, 'pesos')],
    calcular(v) {
      if (!(v.m > 0) || !(v.v > 0)) return error('Completa cantidad y valor.');
      const u = v.modo === 'u', x = u ? v.m * v.v : v.m / v.v;
      return salida(u ? 'En pesos' : 'En UDIS', x, [['Seguro bancario del IPAB (400,000 UDIS)', 400000 * v.v], ['Seguro de SOFIPOS (25,000 UDIS)', 25000 * v.v], ['Exención al vender tu casa (700,000 UDIS)', 700000 * v.v]], u ? `${n(v.m)} UDIS son <strong>${$f(x)}</strong>.` : `${$f(v.m)} son <strong>${n(x)} UDIS</strong>.`, { f: u ? undefined : 'num' });
    },
    claves: [/\budis?\b/], desdeTexto: h => ({ m: primero(h) })
  });

  G({
    id: 'abonos-a-capital', prioridad: 9, titulo: 'Abonar a capital: cuánto ahorras', corto: 'Menos plazo y menos intereses por pagar de más.',
    desc: 'Calcula cuánto tiempo e intereses te ahorras si abonas dinero extra a tu hipoteca, tu auto o tu préstamo.',
    fuentes: [FCAT], ayuda: 'Se mantiene la mensualidad y cada abono extra baja el saldo. Pide que el pago se aplique a capital y que se reduzca el plazo. En hipotecas no hay penalización por pagar antes. Si tu crédito cobra IVA de intereses, escribe la tasa con IVA (tasa × 1.16).',
    campos: [din('s', 'Saldo que debes', 900000), pct('t', 'Tasa anual', 10.5), num('k', 'Meses que faltan', 180, 'meses'), din('x', 'Extra cada mes', 1500), din('u', 'Abono único hoy', 0)],
    calcular(v) {
      if (!(v.s > 0) || !(v.k > 0) || !(v.t >= 0)) return error('Completa saldo, tasa y meses.');
      const i = v.t / 1200, p = pago(v.s, i, v.k), base = p * v.k; let s = v.s - pos(v.u), t = pos(v.u), k = 0; if (s <= 0) return error('Con ese abono liquidas toda la deuda.');
      while (s > 0.01 && k < v.k) { const q = Math.min(s * (1 + i), p + pos(v.x)); s = s * (1 + i) - q; t += q; k++; }
      return salida('Te ahorras', base - t, [['Mensualidad actual', p], ['Terminas en', k, 'entero', 'meses'], ['Meses que te quitas', v.k - k, 'entero'], ['Pagarías sin abonos', base], ['Pagas con abonos', t]], `Acabas <strong>${n((v.k - k) / 12, 1)} años antes</strong> y dejas de pagar ${$f(base - t)}.`);
    },
    claves: [/abon|pago anticipado|a capital/], desdeTexto: h => ({ s: primero(h) })
  });

  G({
    id: 'empeno', prioridad: 8, titulo: 'Calculadora de empeño', corto: 'Cuánto pagas para recuperar tu prenda.',
    desc: 'Calcula cuánto te cuesta empeñar algo: intereses con IVA, refrendos y lo que pagas para desempeñarlo.',
    fuentes: [{ t: 'PROFECO: casas de empeño', url: 'https://www.gob.mx/profeco' }], ayuda: 'Interés mensual con IVA × préstamo × meses. Refrendar es pagar solo los intereses para ganar más tiempo: la deuda no baja. La tasa cambia mucho entre casas de empeño, así que escribe la de tu contrato.',
    campos: [din('m', 'Te prestan', 3000), pct('t', 'Interés mensual, sin IVA', 8), num('k', 'Meses hasta desempeñar', 4, 'meses')],
    calcular(v) {
      if (!(v.m > 0) || !(v.t >= 0) || !(v.k > 0)) return error('Completa los datos.');
      const i = v.m * v.t / 100 * 1.16;
      return salida('Pagas en total', v.m + i * v.k, [['Interés por mes con IVA', i], ['Intereses totales', i * v.k], ['Costo anual', v.t * 1.16 * 12, 'pct']], `Recuperar tu prenda cuesta <strong>${$f(i * v.k)}</strong> más de lo que te prestaron.`);
    },
    claves: [/empen/], desdeTexto: h => ({ m: primero(h), k: h.meses || undefined })
  });
})();
