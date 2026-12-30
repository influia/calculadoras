/* Uruguay: vivienda, tarifas, auto y trámites */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.uy.util;
  const { $f, n, D, F, entero, pos, parse, mas, dias, fecha, feriados, pago, mensual, error, salida, R, din, pct, dt, txt, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'hogar' }, d)), P = d => R(Object.assign({ cat: 'utiles' }, d)), us = x => C.fmt(x, 'usd', 'uy'), usd = (id, label, valor, nota) => num(id, label, valor, 'US$', nota);
  const F_ALQ = { t: 'IMPO: coeficiente de reajuste de alquileres', url: 'https://www.impo.com.uy/valores/' }, F_UI = { t: 'UI Hoy: reajuste de alquileres', url: 'https://uihoy.com/reajuste-de-alquileres' };
  const F_LEY = { t: 'Decreto-ley 14.219: arrendamientos', url: 'https://www.impo.com.uy/bases/decretos-ley/14219-1974' };
  const F_FER = { t: 'MTSS: feriados', url: 'https://www.gub.uy/ministerio-trabajo-seguridad-social/institucional/derecho-laboral-uruguayo/feriados' };
  const sucio = s => String(s || '').replace(/\D/g, '');

  /* ---------- Vivienda ---------- */
  const COEF = [['2026-12', 'Diciembre de 2026', 1.0504], ['2026-11', 'Noviembre de 2026', 1.0487], ['2026-10', 'Octubre de 2026', 1.0468], ['2026-09', 'Setiembre de 2026', 1.0455], ['2026-08', 'Agosto de 2026', 1.0427], ['2026-07', 'Julio de 2026', 1.0425], ['2026-06', 'Junio de 2026', 1.0377], ['2026-05', 'Mayo de 2026', 1.0316], ['2026-04', 'Abril de 2026', 1.0294], ['2026-03', 'Marzo de 2026', 1.0311], ['2026-02', 'Febrero de 2026', 1.0346], ['2026-01', 'Enero de 2026', 1.0365]];
  C.coefAlquiler = COEF;
  T({
    id: 'reajuste-alquiler', prioridad: 9, titulo: 'Reajuste de alquiler en Uruguay', corto: 'Tu alquiler nuevo con el coeficiente del mes.',
    desc: 'Calculá cuánto sube tu alquiler al cumplirse el año, con el coeficiente oficial de cada mes de 2026.',
    fuentes: [F_ALQ, F_UI], ayuda: 'El contrato con el régimen de la ley se reajusta una vez por año con un coeficiente que se publica cada mes: es el menor entre la suba de la Unidad Reajustable de Alquileres y la de los precios. El de diciembre de 2026 es una estimación hasta que salga el decreto. Si tu contrato fija otro índice, por ejemplo UI, elegí "Otro".',
    campos: [din('a', 'Alquiler actual', 22000), op('m', 'Mes en que se cumple el año', '2026-12', [...COEF.map(c => [c[0], c[1]]), ['otro', 'Otro porcentaje']]), pct('o', 'Porcentaje, si elegiste otro', 5)],
    calcular(v) {
      if (!(v.a > 0)) return error('Escribí tu alquiler.'); const c = COEF.find(x => x[0] === v.m), k = c ? c[2] : 1 + pos(v.o) / 100, x = v.a * k;
      return salida('Alquiler nuevo', x, [['Coeficiente', n(k, 4), 'texto'], ['Aumento por mes', x - v.a], ['Aumento en porcentaje', (k - 1) * 100, 'pct'], ['De más en el año', (x - v.a) * 12]], [`Pasás de ${$f(v.a)} a <strong>${$f(x)}</strong> por mes.`, v.m === '2026-12' ? 'Coeficiente estimado: esperá el decreto para firmar el monto final.' : '']);
    },
    claves: [/(reajuste|aumento|actualiz).*alquiler|alquiler.*(aumento|sube|reajust)/], desdeTexto: h => ({ a: primero(h) })
  });

  T({
    id: 'entrada-alquiler', prioridad: 12, titulo: 'Cuánto necesitás para entrar a un alquiler', corto: 'Primer mes, comisión, garantía y mudanza.',
    desc: 'Sumá todo lo que hay que pagar para alquilar: primer mes, comisión de la inmobiliaria con IVA, garantía y mudanza.',
    fuentes: [{ t: 'OnceOnce: garantías de alquiler', url: 'https://onceonce.uy/garantias-de-alquiler-uruguay/' }], ayuda: 'La comisión habitual es de un mes de alquiler más IVA, pero se negocia. La garantía puede ser un depósito en el BHU de varios meses, que se recupera, o un servicio como ANDA o Contaduría, que cobra cerca de 3 % por mes y se descuenta del sueldo.',
    campos: [din('a', 'Alquiler por mes', 25000), num('c', 'Comisión, en meses de alquiler', 1, 'meses'), op('g', 'Garantía', 'd', [['d', 'Depósito'], ['s', 'ANDA o Contaduría'], ['o', 'Seguro de fianza']]), num('md', 'Meses de depósito', 5, 'meses'), pct('ps', 'Costo del seguro, del alquiler anual', 8), din('mu', 'Mudanza y conexiones', 12000)],
    calcular(v) {
      if (!(v.a > 0)) return error('Escribí el alquiler.'); const com = v.a * pos(v.c) * 1.22, g = v.g === 'd' ? v.a * pos(v.md) : v.g === 'o' ? v.a * 12 * pos(v.ps) / 100 : 0, t = v.a + com + g + pos(v.mu);
      return salida('Necesitás al entrar', t, [['Primer mes', v.a], ['Comisión con IVA', com], [v.g === 'd' ? 'Depósito, que se recupera' : 'Garantía', g], ['Mudanza y conexiones', pos(v.mu)], v.g === 's' && ['Garantía por mes (3 %)', v.a * 0.03]], [`Tené preparados <strong>${$f(t)}</strong>.`, v.g === 'd' ? `De eso, ${$f(g)} vuelven al terminar el contrato si entregás todo en orden.` : ''], { barra: [['Primer mes', v.a, COR.a], ['Comisión', com, COR.b], ['Garantía', g, COR.c], ['Mudanza', pos(v.mu), COR.d]] });
    },
    claves: [/(entrar|mudar|alquilar).*(alquiler|necesito|cuanto)|garantia.*alquiler/], desdeTexto: h => ({ a: primero(h) })
  });

  T({
    id: 'garantia-alquiler', prioridad: 20, titulo: 'Qué garantía de alquiler sale más barata', corto: 'Depósito, ANDA o Contaduría, o seguro.',
    desc: 'Compará lo que cuesta cada garantía durante todo el contrato.',
    fuentes: [{ t: 'OnceOnce: garantías de alquiler', url: 'https://onceonce.uy/garantias-de-alquiler-uruguay/' }], ayuda: 'El depósito vuelve, así que su costo es el arancel de apertura y lo que ese dinero deja de rendir. ANDA y Contaduría cobran cerca de 3 % del alquiler por mes. Los seguros varían mucho: pedí cotización y cambiá el porcentaje.',
    campos: [din('a', 'Alquiler por mes', 25000), num('m', 'Meses de contrato', 24, 'meses'), num('d', 'Meses de depósito', 5, 'meses'), pct('ar', 'Arancel del depósito', 5), pct('r', 'Lo que te rendiría ese dinero por año', 5), pct('s', 'ANDA o Contaduría, por mes', 3), pct('p', 'Seguro, del alquiler anual', 8)],
    calcular(v) {
      if (!(v.a > 0 && v.m > 0)) return error('Completá el alquiler y los meses.'); const de = v.a * pos(v.d), L = [['Depósito', de * pos(v.ar) / 100 + de * (Math.pow(1 + pos(v.r) / 100, v.m / 12) - 1)], ['ANDA o Contaduría', v.a * pos(v.s) / 100 * v.m], ['Seguro de fianza', v.a * 12 * pos(v.p) / 100 * v.m / 12]], b = L.slice().sort((x, y) => x[1] - y[1])[0];
      return salida('La más barata', b[0], [...L.map(([l, x]) => [l, $f(x), 'texto']), ['Dinero inmovilizado en el depósito', $f(de), 'texto']], `En ${n(v.m)} meses, <strong>${b[0]}</strong> cuesta ${$f(b[1])}. Fijate también cuál acepta el dueño.`, { f: 'texto' });
    },
    claves: [/garantia|\banda\b|contaduria/], desdeTexto: h => ({ a: primero(h) })
  });

  T({
    id: 'gastos-compra-casa', prioridad: 11, titulo: 'Gastos de comprar una casa en Uruguay', corto: 'Escribano, ITP, inmobiliaria e hipoteca.',
    desc: 'Calculá los gastos de comprar una vivienda: ITP, honorarios del escribano, Caja Notarial, inmobiliaria y certificados.',
    fuentes: [F.itp, { t: 'Asociación de Escribanos del Uruguay', url: 'https://www.aeu.org.uy/' }], ayuda: 'El arancel del escribano es 3 % del precio más IVA, y se suma 18,5 % de esos honorarios para la Caja Notarial. La inmobiliaria cobra en general 3 % más IVA a cada parte. El ITP es 2 % del valor de Catastro. Todo se puede consultar antes con tu escribano.',
    campos: [usd('p', 'Precio', 130000), usd('cat', 'Valor de Catastro', 70000), pct('e', 'Escribano, sin IVA', 3), pct('i', 'Inmobiliaria, sin IVA', 3), usd('c', 'Certificados y registros', 350), siNo('h', '¿Comprás con hipoteca?'), pct('hp', 'Costo de la hipoteca, del préstamo', 2), usd('hm', 'Monto del préstamo', 100000)],
    calcular(v) {
      if (!(v.p > 0)) return error('Escribí el precio.'); const h = v.p * pos(v.e) / 100, es = h * 1.22, cj = h * 0.185, im = v.p * pos(v.i) / 100 * 1.22, itp = pos(v.cat) * 0.02, hi = v.h === 'si' ? pos(v.hm) * pos(v.hp) / 100 : 0, t = es + cj + im + itp + pos(v.c) + hi;
      return salida('Gastos de compra', t, [['Escribano con IVA', es, 'usd'], ['Caja Notarial', cj, 'usd'], ['Inmobiliaria con IVA', im, 'usd'], ['ITP (2 %)', itp, 'usd'], ['Certificados', pos(v.c), 'usd'], hi && ['Hipoteca', hi, 'usd'], ['Total con la casa', v.p + t, 'usd']], `Sumá <strong>${us(t)}</strong> al precio, un ${n(t / v.p * 100, 1)} % más.`, { f: 'usd' });
    },
    claves: [/(gasto|escriban).*(compra|casa|apartamento)|comprar (una |un )?(casa|apartamento)/], desdeTexto: h => ({ p: primero(h) })
  });

  T({
    id: 'vender-casa', prioridad: 21, titulo: 'Cuánto te queda al vender una casa', corto: 'Después de inmobiliaria, ITP, IRPF e hipoteca.',
    desc: 'Restá la comisión, el ITP, el IRPF y la hipoteca pendiente para saber cuánto dinero recibís al vender.',
    fuentes: [F.itp], ayuda: 'El IRPF depende de cuánto ganaste con la venta: calculalo con la calculadora de IRPF por vender una propiedad y cargalo acá.',
    campos: [usd('p', 'Precio de venta', 130000), pct('i', 'Inmobiliaria, sin IVA', 3), usd('cat', 'Valor de Catastro', 70000), usd('ir', 'IRPF', 2300), usd('h', 'Hipoteca pendiente', 0)],
    calcular(v) { if (!(v.p > 0)) return error('Escribí el precio.'); const im = v.p * pos(v.i) / 100 * 1.22, itp = pos(v.cat) * 0.02, q = v.p - im - itp - pos(v.ir) - pos(v.h); return salida('Te queda', q, [['Inmobiliaria con IVA', 0 - im, 'usd'], ['ITP (2 %)', 0 - itp, 'usd'], ['IRPF', 0 - pos(v.ir), 'usd'], pos(v.h) && ['Hipoteca', 0 - v.h, 'usd'], ['En pesos', q * D.dolar]], `De ${us(v.p)} recibís <strong>${us(q)}</strong>.`, { f: 'usd' }); },
    claves: [/cuanto.*queda.*vend/], desdeTexto: h => ({ p: primero(h) })
  });

  T({
    id: 'alquilar-o-comprar', prioridad: 13, titulo: 'Alquilar o comprar en Uruguay', corto: 'Qué te deja mejor parado en unos años.',
    desc: 'Compará comprar con hipoteca en UI con alquilar e invertir la diferencia, a los años que elijas.',
    fuentes: [F.ui], ayuda: 'Trabaja en pesos de hoy. Quien compra paga entrada, gastos, cuota y mantenimiento, y al final tiene la casa menos la deuda. Quien alquila invierte la entrada y la diferencia de cada mes.',
    campos: [din('p', 'Precio de la vivienda', 5500000), pct('e', 'Entrada', 20), pct('t', 'Tasa de la hipoteca en UI', 4), num('y', 'Plazo de la hipoteca', 25, 'años'), din('a', 'Alquiler de algo parecido', 25000), pct('m', 'Mantenimiento e impuestos por año, del precio', 1.5), pct('s', 'Suba real de la vivienda por año', 0.5), pct('r', 'Rendimiento real de tus ahorros', 2), num('k', 'Años a comparar', 10, 'años')],
    calcular(v) {
      const N = entero(v.y) * 12, K = Math.min(60, entero(v.k)) * 12; if (!(v.p > 0 && N && K && v.a > 0)) return error('Completá los datos.');
      const ent = v.p * pos(v.e) / 100, g = v.p * 0.085, i = mensual(pos(v.t)), r = mensual(pos(v.r)), c = pago(v.p - ent, i, N); let s = v.p - ent, inv = ent + g, casa = 0;
      for (let q = 0; q < K; q++) { const cuo = q < N ? c : 0, man = v.p * pos(v.m) / 1200; if (q < N) s = s * (1 + i) - c; const dif = cuo + man - v.a; inv = inv * (1 + r) + Math.max(0, dif); casa = casa * (1 + r) + Math.max(0, -dif); }
      const x = v.p * Math.pow(1 + v.s / 100, K / 12) - pos(s) + casa, d = x - inv;
      return salida(d >= 0 ? 'Comprando tenés más' : 'Alquilando tenés más', Math.abs(d), [['Cuota de la hipoteca', c], ['Entrada y gastos', ent + g], ['Patrimonio si comprás', x], ['Patrimonio si alquilás', inv]], `A los ${entero(v.k)} años, ${d >= 0 ? 'comprar' : 'alquilar e invertir la diferencia'} te deja <strong>${$f(Math.abs(d))}</strong> más, en pesos de hoy. Cambiá la suba de la vivienda y mirá cómo cambia.`);
    },
    claves: [/alquilar o comprar|comprar o alquilar/]
  });

  /* ---------- Tarifas ---------- */
  const energia = k => D.ute.simple.reduce((a, [h, p]) => ({ x: a.x + Math.max(0, Math.min(k, h) - a.d) * p, d: h }), { x: 0, d: 0 }).x;
  const uteSimple = (k, kw) => (energia(k) + kw * D.ute.potencia) * 1.22 + D.ute.fijo;
  const marginal = k => D.ute.simple.find(([h]) => k <= h)[1] * 1.22;
  const potencia = () => num('kw', 'Potencia contratada', 3.7, 'kW', 'Está en tu factura.');
  T({
    id: 'ute', prioridad: 10, titulo: 'Calculadora de factura de UTE', corto: 'Tarifa residencial simple, con IVA.',
    desc: 'Estimá tu factura de luz según los kWh que gastás y la potencia contratada, con las tarifas de 2026.',
    fuentes: [F.ute], ayuda: 'La tarifa simple cobra los primeros 100 kWh más baratos, de 101 a 600 a un precio medio y desde 601 más caro. Se suman un cargo por potencia, un cargo fijo mensual y el IVA. No incluye alumbrado público, que cambia por departamento. UTE suele ajustar en enero.',
    campos: [num('k', 'Consumo del mes', 250, 'kWh'), potencia()],
    calcular(v) {
      if (!(v.k >= 0 && v.kw > 0)) return error('Completá consumo y potencia.'); const e = energia(v.k), p = v.kw * D.ute.potencia, t = uteSimple(v.k, v.kw);
      return salida('Factura del mes', t, [['Energía', e], ['Potencia', p], ['Cargo fijo', D.ute.fijo], ['IVA', (e + p) * 0.22], ['Cada kWh de más te cuesta', marginal(v.k)]], `Pagarías cerca de <strong>${$f(t)}</strong>, sin alumbrado público.`, { barra: [['Energía', e, COR.a], ['Potencia', p, COR.c], ['Cargo fijo', D.ute.fijo, COR.d], ['IVA', (e + p) * 0.22, COR.b]] });
    },
    claves: [/\bute\b|\bluz\b|kwh/], desdeTexto: h => ({ k: primero(h) })
  });

  T({
    id: 'ute-planes', prioridad: 14, titulo: 'Qué plan de UTE conviene', corto: 'Simple, doble horario o triple horario.',
    desc: 'Compará la tarifa simple con las inteligentes de UTE según cuánta luz usás en la punta y de madrugada.',
    fuentes: [F.ute], ayuda: 'La punta son cuatro horas seguidas que elegís entre las 17 y las 23 de los días hábiles. En el triple horario, la energía entre la medianoche y las 7 es la más barata. El cargo fijo es más alto que en la tarifa simple.',
    campos: [num('k', 'Consumo del mes', 350, 'kWh'), pct('p', 'Parte que usás en la punta', 15), pct('m', 'Parte que usás de 0 a 7', 25), potencia()],
    calcular(v) {
      if (!(v.k > 0) || v.p + v.m > 100) return error('Revisá el consumo y los porcentajes.'); const Q = D.ute, a = v.k * pos(v.p) / 100, b = v.k * pos(v.m) / 100, pw = v.kw * Q.potencia;
      const L = [['Simple', uteSimple(v.k, v.kw)], ['Doble horario', (a * Q.punta + (v.k - a) * Q.fuera + pw) * 1.22 + Q.fijoHorario], ['Triple horario', (a * Q.punta + b * Q.valle + (v.k - a - b) * Q.llano + pw) * 1.22 + Q.fijoHorario]], o = L.slice().sort((x, y) => x[1] - y[1]);
      return salida('Te conviene', o[0][0], [...L.map(([l, x]) => [l, $f(x), 'texto']), ['Ahorro contra la simple', $f(L[0][1] - o[0][1]), 'texto']], `Con esos hábitos, <strong>${o[0][0].toLowerCase()}</strong> es lo más barato: ${$f(o[0][1])} por mes. Lavá y calentá el agua fuera de la punta para bajar más.`, { f: 'texto' });
    },
    claves: [/(plan|tarifa).*(ute|horario|inteligente)|doble horario|triple horario/], desdeTexto: h => ({ k: primero(h) })
  });

  const AP = { calefon: ['Calefón', 1500, 3], aire: ['Aire acondicionado', 1000, 6], estufa: ['Estufa eléctrica', 2000, 4], secarropas: ['Secarropas', 2500, 1], heladera: ['Heladera', 60, 24], tv: ['Televisor', 100, 5], pc: ['Computadora', 150, 8], horno: ['Horno eléctrico', 2000, 1] };
  T({
    id: 'ute-electrodomestico', prioridad: 19, titulo: 'Cuánto gasta un electrodoméstico', corto: 'Calefón, aire, estufa y más, en pesos.',
    desc: 'Mirá cuánto suma a tu factura de UTE cada aparato según las horas que lo usás.',
    fuentes: [F.ute], ayuda: 'Los watts vienen como referencia: el dato exacto está en la etiqueta del aparato. El costo usa el precio del último kWh de tu factura, porque es lo que ahorrás si lo apagás.',
    campos: [op('a', 'Aparato', 'calefon', Object.entries(AP).map(([k, x]) => [k, x[0]])), num('w', 'Watts (vacío: los de referencia)', '', 'W'), num('h', 'Horas encendido por día (vacío: referencia)', '', 'horas'), num('k', 'Tu consumo total del mes', 300, 'kWh')],
    calcular(v) { const A = AP[v.a], w = v.w > 0 ? v.w : A[1], h = v.h > 0 ? Math.min(24, v.h) : A[2], e = w * h * 30 / 1000, x = e * marginal(pos(v.k)); return salida('Cuesta por mes', x, [['Consumo', e, 'num', 'kWh'], ['Horas por día', h, 'num'], ['Precio del último kWh, con IVA', marginal(pos(v.k))], ['Una hora menos por día ahorra', w * 30 / 1000 * marginal(pos(v.k))]], `${A[0]}: cerca de <strong>${$f(x)}</strong> por mes usándolo ${n(h)} horas por día.`); },
    claves: [/calefon|aire acondicionado|estufa|electrodomestico|secarropas/], desdeTexto: h => ({ a: /aire/.test(h.texto) ? 'aire' : /estufa/.test(h.texto) ? 'estufa' : /secarropas/.test(h.texto) ? 'secarropas' : 'calefon' })
  });

  /* OSE: hasta 15 m³ al precio básico; lo que pasa de 15 se cobra entero al precio del tramo del consumo total */
  function oseAgua(m, Q) { if (m <= 5) return Q.b1; const b = m <= 10 ? Q.b2 : Q.b2 + (Math.min(m, 15) - 10) * Q.m[0][1]; return m <= 15 ? b : b + (m - 15) * Q.m.find(([h]) => m <= h)[1]; }
  T({
    id: 'ose', prioridad: 13, titulo: 'Calculadora de factura de OSE', corto: 'Agua y saneamiento según los m³.',
    desc: 'Estimá la factura de agua de tu casa con las tarifas de OSE de 2026, con o sin saneamiento.',
    fuentes: [F.ose], ayuda: 'Hay un cargo fijo y un cargo por consumo. Hasta 15 m³ el agua es barata. Lo que pasa de 15 se cobra entero al precio del tramo donde cae tu consumo total. El saneamiento suma otro cargo fijo y el mismo monto que el consumo de agua. Si en el año promediás más de 15 m³ hay un recargo fijo de 101,45 pesos, y de 87,22 más con saneamiento.',
    campos: [num('m', 'Consumo del mes', 12, 'm³'), op('z', 'Zona', 'pais', [['pais', 'Montevideo e interior'], ['maldonado', 'Zona balnearia de Maldonado']]), siNo('s', '¿Tenés saneamiento?', 'si')],
    calcular(v) {
      if (!(v.m >= 0)) return error('Escribí tu consumo.'); const Q = D.ose[v.z], a = oseAgua(v.m, Q), s = v.s === 'si' ? D.ose.saneamiento + a : 0, r = v.m > 15 ? 101.45 + (s ? 87.22 : 0) : 0, t = Q.fijo + a + s;
      return salida('Factura del mes', t, [['Cargo fijo de agua', Q.fijo], ['Consumo de agua', a], s && ['Saneamiento', s], r && ['Recargo si tu promedio anual pasa de 15 m³', r], ['Precio promedio por m³', v.m > 0 ? t / v.m : 0]], [`Pagarías cerca de <strong>${$f(t)}</strong>.`, v.m > 15 ? 'Bajando a 15 m³ evitás los tramos caros: ' + $f(Q.fijo + oseAgua(15, Q) * (s ? 2 : 1) + (s ? D.ose.saneamiento : 0)) + '.' : 'Una canilla que gotea o una cisterna rota te puede pasar de 15 m³, donde el precio casi se triplica.']);
    },
    claves: [/\bose\b|factura.*agua|\bagua\b.*(pag|factura)/], desdeTexto: h => ({ m: primero(h) })
  });

  T({
    id: 'supergas', prioridad: 23, titulo: 'Cuánto dura una garrafa de supergás', corto: 'Y qué sale más barato para calefaccionar.',
    desc: 'Calculá cuántos días te dura una garrafa de 13 kg con tu estufa y compará el costo por hora con una estufa eléctrica.',
    fuentes: [F.combustible, F.ute], ayuda: `Usa el precio de diciembre de 2026: ${$f(D.supergas)} por kilo. Una estufa de tres pantallas al máximo gasta cerca de 0,3 kg por hora.`,
    campos: [num('kg', 'Kilos de la garrafa', 13, 'kg'), num('g', 'Consumo de la estufa', 0.3, 'kg por hora'), num('h', 'Horas por día', 4, 'horas')],
    calcular(v) { if (!(v.kg > 0 && v.g > 0 && v.h > 0)) return error('Completá los datos.'); const x = v.kg / v.g, c = v.g * D.supergas, kw = v.g * 12.8, el = kw * D.ute.simple[1][1] * 1.22, ai = el / 3; return salida('Te dura', x / v.h, [['Costo de la carga', v.kg * D.supergas], ['Horas de uso', x, 'num'], ['Supergás, por hora', c], ['Estufa eléctrica, el mismo calor', el], ['Aire acondicionado, el mismo calor', ai]], `La garrafa dura <strong>${n(x / v.h, 0)} días</strong> y cada hora cuesta ${$f(c)}.`, { f: 'num', u: 'días' }); },
    claves: [/garrafa|supergas/]
  });

  /* ---------- Auto y viajes ---------- */
  T({
    id: 'costo-viaje', prioridad: 10, titulo: 'Costo de un viaje en auto', corto: 'Nafta y peajes con precios de hoy.',
    desc: 'Calculá cuánto gastás en nafta y peajes para viajar por Uruguay y cuánto pone cada persona.',
    fuentes: [F.combustible, F.peajes], ayuda: `Precios de diciembre de 2026: nafta súper ${$f(D.nafta)}, gasoil ${$f(D.gasoil)}. Un peaje cuesta ${$f(D.peaje.tele)} con telepeaje y ${$f(D.peaje.basica)} con la tarifa básica para autos. De Montevideo a Punta del Este o a Colonia hay dos por sentido.`,
    campos: [num('km', 'Kilómetros de ida', 134, 'km'), op('iv', '¿Ida y vuelta?', '2', [['2', 'Sí'], ['1', 'Solo ida']]), num('r', 'Consumo cada 100 km', 7.5, 'litros'), op('c', 'Combustible', 'n', [['n', 'Nafta'], ['g', 'Gasoil']]), num('p', 'Peajes por sentido', 2, 'peajes'), op('t', 'Cómo pagás el peaje', 'tele', [['tele', 'Telepeaje'], ['basica', 'Tarifa básica'], ['sucive', 'SUCIVE']]), num('q', 'Personas', 2, 'personas')],
    calcular(v) { if (!(v.km > 0)) return error('Escribí los kilómetros.'); const s = +v.iv, a = v.km * s * pos(v.r) / 100 * (v.c === 'n' ? D.nafta : D.gasoil), p = entero(v.p) * s * D.peaje[v.t], t = a + p, q = Math.max(1, entero(v.q)); return salida('Costo del viaje', t, [['Combustible', a], ['Peajes', p], ['Por persona', t / q], ['Litros', v.km * s * pos(v.r) / 100, 'num']], `El viaje cuesta <strong>${$f(t)}</strong>, o ${$f(t / q)} por persona.`, { barra: [['Combustible', a, COR.a], ['Peajes', p, COR.c]] }); },
    claves: [/viaj|nafta|peaje|combustible/], desdeTexto: h => ({ km: primero(h) })
  });

  T({
    id: 'costo-auto', prioridad: 17, titulo: 'Cuánto cuesta tener un auto', corto: 'Nafta, patente, seguro, service y desvalorización.',
    desc: 'Sumá todos los gastos de tu auto en el año y mirá cuánto te sale por mes y por kilómetro.',
    fuentes: [F.combustible], ayuda: 'La patente se calcula como 4,5 % del valor con 20 % de descuento por pago anual. El seguro, el service y la pérdida de valor son referencias que podés cambiar.',
    campos: [din('v', 'Valor del auto', 600000), num('km', 'Kilómetros por año', 12000, 'km'), num('r', 'Consumo cada 100 km', 7.5, 'litros'), din('s', 'Seguro por año', 32000), din('m', 'Service, cubiertas y lavado por año', 30000), din('e', 'Garaje por mes', 0), pct('d', 'Pérdida de valor por año', 7)],
    calcular(v) { if (!(v.v > 0 && v.km > 0)) return error('Completá el valor y los kilómetros.'); const nf = v.km * pos(v.r) / 100 * D.nafta, pa = Math.max(D.patenteMinima, v.v * 0.045) * 0.8, d = v.v * pos(v.d) / 100, o = pos(v.s) + pos(v.m) + pos(v.e) * 12, t = nf + pa + d + o; return salida('Costo por mes', t / 12, [['Nafta por año', nf], ['Patente', pa], ['Seguro, service y garaje', o], ['Pérdida de valor', d], ['Costo por kilómetro', t / v.km]], `Tener el auto te cuesta <strong>${$f(t / 12)}</strong> por mes, ${$f(t / v.km)} por kilómetro.`, { barra: [['Nafta', nf, COR.a], ['Patente', pa, COR.b], ['Seguro y service', o, COR.c], ['Pérdida de valor', d, COR.d]] }); },
    claves: [/^(?!.*viaj).*(costo|cuesta|gasto).*\bauto\b/], desdeTexto: h => ({ v: primero(h) })
  });

  T({
    id: 'auto-electrico', prioridad: 18, titulo: 'Auto eléctrico o a nafta', corto: 'En cuántos años recuperás la diferencia.',
    desc: 'Compará el gasto en carga y en nafta y mirá en cuánto tiempo se paga la diferencia de precio de un eléctrico.',
    fuentes: [F.ute, F.combustible], ayuda: 'Supone que cargás en casa de madrugada con el triple horario de UTE. La patente usa 4,5 % para el naftero y 3 % para el eléctrico, sobre el valor de cada uno. No cuenta el seguro ni la reventa.',
    campos: [usd('a', 'Precio del auto a nafta', 18000), usd('b', 'Precio del eléctrico', 22000), num('km', 'Kilómetros por año', 15000, 'km'), num('r', 'Nafta cada 100 km', 7, 'litros'), num('e', 'Consumo eléctrico cada 100 km', 14, 'kWh'), din('m', 'Ahorro en service por año', 8000)],
    calcular(v) { if (!(v.a > 0 && v.b > 0 && v.km > 0)) return error('Completá precios y kilómetros.'); const nf = v.km * pos(v.r) / 100 * D.nafta, el = v.km * pos(v.e) / 100 * D.ute.valle * 1.22, p = (v.a * 0.045 - v.b * 0.03) * D.dolar * 0.8, ah = nf - el + p + pos(v.m), d = (v.b - v.a) * D.dolar; if (ah <= 0) return salida('Ahorro por año', ah, [['Nafta', nf], ['Electricidad', el]], 'Con estos datos el eléctrico no ahorra.'); return salida('Ahorro por año', ah, [['Nafta', nf], ['Electricidad de madrugada', el], ['Diferencia de patente', p], ['Diferencia de precio', d], d > 0 && ['Años para recuperarla', d / ah, 'num']], d > 0 ? `Ahorrás <strong>${$f(ah)}</strong> por año y recuperás la diferencia en ${n(d / ah, 1)} años.` : `Ahorrás <strong>${$f(ah)}</strong> por año desde el primer día.`); },
    claves: [/(auto|vehiculo) electrico/]
  });

  T({
    id: 'nafta-frontera', prioridad: 22, titulo: 'Descuento de nafta en la frontera', corto: '24 % con Argentina y 35 % con Brasil.',
    desc: 'Calculá cuánto ahorrás al cargar nafta en estaciones de frontera pagando con medios electrónicos.',
    fuentes: [F.combustible], ayuda: 'Desde el 1 de noviembre de 2026 el descuento es de 24 % en los pasos con Argentina y de 35 % en los pasos con Brasil, hasta 20 km. Entre 20 y 60 km es la mitad. Se paga con medios electrónicos, con un máximo de 50 litros por carga y 600 UI por mes por persona.',
    campos: [num('l', 'Litros por carga', 40, 'litros'), num('k', 'Cargas por mes', 3, 'cargas'), op('z', 'Zona', '35', [['24', 'Frontera con Argentina, hasta 20 km'], ['12', 'Frontera con Argentina, de 20 a 60 km'], ['35', 'Frontera con Brasil, hasta 20 km'], ['17.5', 'Frontera con Brasil, de 20 a 60 km']])],
    calcular(v) { const l = Math.min(50, pos(v.l)); if (!l) return error('Escribí los litros.'); const d = D.nafta * v.z / 100, b = l * d * entero(v.k), tope = 600 * D.ui, x = Math.min(b, tope); return salida('Ahorro por mes', x, [['Precio con descuento', D.nafta - d], ['Descuento por litro', d], ['Tope por mes (600 UI)', tope], ['Pagás por mes', l * D.nafta * entero(v.k) - x]], b > tope ? `Llegás al tope: ahorrás <strong>${$f(x)}</strong> por mes.` : `Ahorrás <strong>${$f(x)}</strong> por mes.`); },
    claves: [/(nafta|imesi).*frontera|frontera.*nafta|imesi/]
  });

  /* ---------- Trámites y fechas ---------- */
  P({
    id: 'cedula', prioridad: 10, titulo: 'Dígito verificador de la cédula uruguaya', corto: 'El número después del guion.',
    desc: 'Calculá el dígito verificador de una cédula de identidad uruguaya o comprobá si una cédula está bien escrita.',
    fuentes: [{ t: 'Dirección Nacional de Identificación Civil', url: 'https://www.gub.uy/ministerio-interior/' }], ayuda: 'Cada número de la cédula se multiplica por 2, 9, 8, 7, 6, 3 y 4. Se suman los resultados y lo que falta para la decena siguiente es el verificador. No consulta a quién pertenece y el número no sale de tu navegador.',
    campos: [txt('c', 'Cédula, con o sin el último dígito', '1.234.567')],
    calcular(v) {
      const t = String(v.c || ''), s = sucio(t); if (s.length < 6 || s.length > 8) return error('Escribí una cédula de 6 o 7 números, o de 8 con el verificador.');
      const ver = s.length === 8 || /[-–]\s*\d$/.test(t.trim()), b = (ver ? s.slice(0, -1) : s).padStart(7, '0'), d = (10 - [...b].reduce((a, x, i) => a + x * [2, 9, 8, 7, 6, 3, 4][i], 0) % 10) % 10, num = `${b[0] === '0' ? '' : b[0] + '.'}${b.slice(1, 4)}.${b.slice(4)}-${d}`;
      if (ver && +s.slice(-1) !== d) return salida('La cédula tiene un error', 'No coincide', [['El verificador correcto es', d, 'num'], ['Quedaría', num, 'texto']], 'Revisá si hay un número cambiado de lugar.', { f: 'texto' });
      return salida(ver ? 'Cédula bien escrita' : 'Dígito verificador', ver ? num : String(d), [['Cédula completa', num, 'texto']], ver ? 'El verificador coincide. No confirma que la cédula exista.' : `La cédula completa se escribe <strong>${num}</strong>.`, { f: 'texto' });
    },
    claves: [/cedula|digito verificador/], desdeTexto: h => ({ c: (/\d[\d.]{5,9}(-\d)?/.exec(h.texto) || [])[0] })
  });

  P({
    id: 'rut', prioridad: 20, titulo: 'Validador de RUT uruguayo', corto: 'Comprobá si los 12 números están bien.',
    desc: 'Verificá el RUT de una empresa uruguaya antes de emitir una factura.',
    fuentes: [{ t: 'DGI: consulta de RUT', url: 'https://www.gub.uy/direccion-general-impositiva/' }], ayuda: 'El RUT tiene 12 números y el último es un control que sale de los otros 11. Esta cuenta detecta errores al copiar. Para saber si la empresa está activa, consultá en la DGI.',
    campos: [txt('r', 'RUT', '210000010014')],
    calcular(v) {
      const s = sucio(v.r); if (s.length !== 12 && s.length !== 11) return error('El RUT tiene 12 números.'); const m = 11 - [...s.slice(0, 11)].reduce((a, x, i) => a + x * [4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2][i], 0) % 11, d = m === 11 ? 0 : m;
      if (d === 10) return salida('RUT', 'No es válido', [], 'Ese número base no puede tener verificador.', { f: 'texto' });
      return s.length === 11 ? salida('Dígito verificador', String(d), [], `El RUT completo es <strong>${s}${d}</strong>.`, { f: 'texto' }) : salida('RUT', +s[11] === d ? 'Bien escrito' : 'Tiene un error', [['Verificador que corresponde', d, 'num']], +s[11] === d ? 'El dígito de control coincide.' : 'Revisá los números: el último no coincide con el resto.', { f: 'texto' });
    },
    claves: [/\brut\b/], desdeTexto: h => ({ r: (/\d{11,12}/.exec(h.texto) || [])[0] })
  });

  P({
    id: 'dias-habiles', prioridad: 14, titulo: 'Días hábiles en Uruguay', corto: 'Sin fines de semana ni feriados.',
    desc: 'Contá los días hábiles entre dos fechas en Uruguay, con Carnaval, Turismo y los feriados que se corren.',
    fuentes: [F_FER], ayuda: 'Resta domingos, sábados si elegís, y los feriados. Los laborables, como Carnaval o Turismo, en muchos trabajos no se descansan: podés elegir contar solo los cinco feriados pagos.',
    campos: [dt('a', 'Desde', '2027-01-04'), dt('b', 'Hasta', '2027-01-29'), siNo('s', '¿El sábado es hábil?'), op('f', 'Qué feriados restar', 't', [['t', 'Todos'], ['p', 'Solo los pagos']])],
    calcular(v) {
      const a = parse(v.a), b = parse(v.b); if (!a || !b || b < a) return error('Revisá las fechas.'); if (dias(a, b) > 3700) return error('Elegí un período de hasta diez años.');
      const F2 = new Map(); for (let y = a.getFullYear(); y <= b.getFullYear(); y++) feriados(y).forEach(([d, l, p]) => { if (v.f === 't' || p) F2.set(+d, l); });
      let k = 0, fs = [], tot = 0; for (let d = a; d <= b; d = mas(d, 1)) { tot++; const w = d.getDay(), fin = w === 0 || (w === 6 && v.s !== 'si'); if (F2.has(+d)) { if (!fin) fs.push(`${F2.get(+d)} (${d.getDate()}/${d.getMonth() + 1})`); } else if (!fin) k++; }
      return salida('Días hábiles', k, [['Días corridos', tot, 'num'], ['Feriados en días de semana', fs.length, 'num']], [`Hay <strong>${k} días hábiles</strong>, contando el primero y el último.`, fs.length ? 'Feriados: ' + fs.join(', ') + '.' : ''], { f: 'num', u: 'días' });
    },
    claves: [/dias habiles/]
  });

  P({
    id: 'feriados', prioridad: 13, titulo: 'Feriados en Uruguay 2027', corto: 'Los pagos, los laborables y los que se corren.',
    desc: 'La lista de feriados de Uruguay por año, con el día de la semana, cuáles se pagan y cuáles se corren al lunes.',
    fuentes: [F_FER], ayuda: 'Los cinco feriados pagos y no laborables son 1 de enero, 1 de mayo, 18 de julio, 25 de agosto y 25 de diciembre. El 19 de abril, el 18 de mayo y el 12 de octubre se corren: martes y miércoles pasan al lunes anterior; jueves y viernes, al lunes siguiente.',
    campos: [op('y', 'Año', '2027', [['2027', '2027'], ['2028', '2028']]), op('f', 'Mostrar', 't', [['t', 'Todos'], ['p', 'Solo los pagos']])],
    calcular(v) {
      const L = feriados(+v.y).filter(x => v.f === 't' || x[2]), hab = L.filter(([d]) => d.getDay() % 6).length;
      return salida('Feriados en el año', L.length, L.map(([d, l, p]) => [l + (p ? ' · pago' : ''), d.toLocaleDateString('es-UY', { weekday: 'long', day: 'numeric', month: 'long' }), 'texto']), `En ${v.y} hay <strong>${hab}</strong> que caen de lunes a viernes. Los que no dicen "pago" son laborables: se trabajan si tu empresa abre.`, { f: 'num' });
    },
    claves: [/feriado|dia libre|carnaval|semana de turismo/]
  });

  P({
    id: 'pension-alimenticia', prioridad: 16, titulo: 'Pensión alimenticia en Uruguay', corto: 'Una referencia para hablar o ir a mediación.',
    desc: 'Repartí los gastos de los hijos según lo que gana cada padre y mirá qué porcentaje del ingreso representa.',
    fuentes: [{ t: 'Código de la Niñez y la Adolescencia', url: 'https://www.impo.com.uy/bases/codigo-ninez-adolescencia/17823-2004' }], ayuda: 'La ley no fija un porcentaje: el juez mira lo que necesitan los hijos y lo que puede pagar cada padre. Esta cuenta reparte los gastos en proporción a los ingresos. Es una guía para conversar, no un fallo.',
    campos: [din('g', 'Gastos de los hijos por mes', 30000, 'Comida, educación, salud, ropa, vivienda y paseos.'), din('a', 'Ingreso líquido de quien paga', 60000), din('b', 'Ingreso líquido de quien vive con los hijos', 40000)],
    calcular(v) { if (!(v.g > 0 && v.a > 0)) return error('Completá los gastos y el ingreso.'); const p = v.a / (v.a + pos(v.b)), x = v.g * p; return salida('Pensión de referencia', x, [['Parte de los gastos', p * 100, 'pct'], ['Parte de su ingreso', x / v.a * 100, 'pct'], ['Cubre el otro padre', v.g - x], ['En BPC', x / D.bpc, 'num']], [`Le tocarían <strong>${$f(x)}</strong> por mes, el ${n(x / v.a * 100, 1)} % de su ingreso.`, 'Conviene pactar cómo se actualiza: por IPC, por UR o por aumento de sueldo.']); },
    claves: [/pension alimenticia|manutencion|alimentos/], desdeTexto: h => ({ g: h.montos[0], a: h.montos[1] })
  });
})();
