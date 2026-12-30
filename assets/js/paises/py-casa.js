/* Paraguay: vivienda, tarifas, auto y trámites */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.py.util;
  const { $f, n, D, F, entero, pos, arancel, andePrecio, andeFactura, parse, mas, dias, fecha, feriados, pago, mensual, tasaDe, alAnio, patente, error, salida, R, din, pct, dt, txt, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'hogar' }, d)), P = d => R(Object.assign({ cat: 'utiles' }, d));
  const F_ESC = { t: 'HolaCasa: costos de transferir un inmueble', url: 'https://holacasa.com.py/transferencia-inmuebles-paraguay-costos/' };
  const F_VEH = { t: 'BuscaEscribanía: transferencia de vehículos', url: 'https://buscaescribania.com/py/es/blog/cuanto-cuesta-transferencia-vehiculo-paraguay' };
  const F_PEAJE = { t: 'MOPC: peajes', url: 'https://mopc.gov.py/rally-del-paraguay-asistencia-en-ruta-y-peajes-lo-que-hay-que-saber-antes-de-viajar/' };
  const F_ALC = { t: 'ABC Color: multas por alcohol al volante', url: 'https://www.abc.com.py/nacionales/2026/05/13/feriado-largo-las-multas-por-manejar-en-ruta-bajo-efectos-del-alcohol/' };
  const NAF = Object.entries(D.combustible).map(([k, x]) => [k, `${x[0]} (${n(x[1])})`]), precioDe = k => D.combustible[k][1];
  const conM = h => ({ m: primero(h) }), conP = h => ({ p: primero(h) });

  /* ---------- Vivienda ---------- */
  T({
    id: 'gastos-compra-casa', prioridad: 10, titulo: 'Gastos de comprar una casa o un terreno', tituloCorto: 'Gastos de compra', corto: 'Escribanía, IVA, plano y registro.',
    desc: 'Calculá cuánto tenés que sumar al precio de un inmueble en Paraguay por escribanía, IVA, plano y trámites.',
    fuentes: [F.arancel, F_ESC], ayuda: 'El arancel de la Ley 1307/87 va de 2 % a 0,75 %: cuanto más caro el inmueble, menor el porcentaje. Se le suma 10 % de IVA. El plano georreferenciado y las tasas del registro son referencias: pedí presupuesto en dos o tres escribanías. La inmobiliaria, cerca de 5 % más IVA, la paga en general quien vende.',
    campos: [din('p', 'Precio', 450000000), pct('e', 'Honorarios de escribanía (vacío: arancel de ley)', ''), din('g', 'Plano georreferenciado', 2600000), din('r', 'Registro, certificados y otras tasas', 2000000), pct('i', 'Inmobiliaria a tu cargo, sin IVA', 0)],
    calcular(v) {
      if (!(v.p > 0)) return error('Escribí el precio.'); const k = v.e > 0 ? v.e : arancel(v.p), h = v.p * k / 100 * 1.1, im = v.p * pos(v.i) / 100 * 1.1, t = h + im + pos(v.g) + pos(v.r);
      return salida('Gastos de compra', t, [[`Escribanía con IVA (${n(k)} %)`, h], ['Plano', pos(v.g)], ['Registro y tasas', pos(v.r)], im && ['Inmobiliaria con IVA', im], ['Total con el inmueble', v.p + t]], `Sumá <strong>${$f(t)}</strong> al precio, un ${n(t / v.p * 100, 1)} % más.`, { barra: [['Escribanía', h, COR.a], ['Plano', pos(v.g), COR.c], ['Registro', pos(v.r), COR.d], ['Inmobiliaria', im, COR.b]] });
    },
    claves: [/escriban|(gasto|transferencia).*(casa|terreno|inmueble)|comprar (una |un )?(casa|terreno|lote)/], desdeTexto: conP
  });

  T({
    id: 'vender-casa', prioridad: 19, titulo: 'Cuánto te queda al vender una casa', corto: 'Menos inmobiliaria, impuestos y deuda.',
    desc: 'Restá la comisión, el IRP y la deuda pendiente para saber cuánta plata recibís al vender tu casa o terreno.',
    fuentes: [F.rgc, F_ESC], ayuda: 'La comisión habitual es de 5 % más IVA. El IRP es 8 % de lo que sea menor: 30 % del precio o tu ganancia real.',
    campos: [din('p', 'Precio de venta', 450000000), din('c', 'Lo que te costó', 380000000), pct('i', 'Inmobiliaria, sin IVA', 5), din('d', 'Deuda que falta pagar', 0)],
    calcular(v) { if (!(v.p > 0)) return error('Escribí el precio.'); const im = v.p * pos(v.i) / 100 * 1.1, x = Math.min(v.p * 0.3, pos(v.p - pos(v.c))) * 0.08, q = v.p - im - x - pos(v.d); return salida('Te queda', q, [['Inmobiliaria con IVA', 0 - im], ['IRP', 0 - x], pos(v.d) && ['Deuda', 0 - v.d], ['Contra lo que te costó', q + pos(v.d) - pos(v.c)]], `De ${$f(v.p)} recibís <strong>${$f(q)}</strong>.`); },
    claves: [/cuanto.*queda.*vend/], desdeTexto: h => ({ p: h.montos[0], c: h.montos[1] })
  });

  T({
    id: 'terreno-en-cuotas', prioridad: 12, titulo: 'Terreno en cuotas: cuánto pagás de verdad', tituloCorto: 'Terreno en cuotas', corto: 'La tasa escondida en la mensualidad.',
    desc: 'Compará el precio al contado de un lote con el de las cuotas y mirá qué interés te cobran por año.',
    fuentes: [F.usura, F.promedios], ayuda: `Las loteadoras suelen vender a muchos años con una cuota baja. Esta cuenta saca el interés que pagás. El promedio de los créditos de vivienda era de ${n(D.promedio.vivienda)} % en noviembre de 2026. Si tu contrato sube la cuota cada año, poné ese aumento.`,
    campos: [din('p', 'Precio al contado', 60000000), din('e', 'Entrega inicial', 1000000), din('c', 'Cuota de hoy', 900000), num('k', 'Cantidad de cuotas', 130, 'cuotas'), pct('s', 'Aumento de la cuota por año', 0)],
    calcular(v) {
      const k = Math.min(600, entero(v.k)), m = v.p - pos(v.e); if (!(v.p > 0 && v.c > 0 && k && m > 0)) return error('Completá los datos.');
      const L = Array.from({ length: k }, (_, j) => v.c * Math.pow(1 + pos(v.s) / 100, Math.floor(j / 12))), t = L.reduce((a, b) => a + b, 0) + pos(v.e); let a = 0, b = 1; for (let q = 0; q < 60; q++) { const i = (a + b) / 2; if (L.reduce((s, x, j) => s + x / Math.pow(1 + i, j + 1), 0) > m) a = i; else b = i; }
      return salida('Pagás de más', t - v.p, [['Total en cuotas', t], ['Interés por año', t > v.p ? alAnio(a) : 0, 'pct'], ['Años', k / 12, 'num'], pos(v.s) && ['Última cuota', L[k - 1]], ['Cuota con un crédito al promedio', pago(m, mensual(D.promedio.vivienda), k)]], [`En cuotas el terreno sale <strong>${$f(t)}</strong>, ${n(t / v.p, 1)} veces el contado.`, 'Antes de firmar pedí el título, y fijate qué pasa con lo pagado si te atrasás.']);
    },
    claves: [/(terreno|lote).*cuota|cuotas.*(terreno|lote)/], desdeTexto: h => ({ p: h.montos[0], c: h.montos[1], k: h.meses })
  });

  T({
    id: 'entrada-alquiler', prioridad: 11, titulo: 'Cuánto necesitás para entrar a un alquiler', tituloCorto: 'Entrar a un alquiler', corto: 'Primer mes, garantía, comisión y mudanza.',
    desc: 'Sumá todo lo que hay que pagar para alquilar: primer mes con IVA, garantía, comisión de la inmobiliaria y mudanza.',
    fuentes: [F.iva], ayuda: 'El alquiler lleva 5 % de IVA si el dueño factura. La garantía y la comisión se negocian: lo más común es un mes de cada una, pero depende del dueño. La garantía se recupera al devolver la casa en orden.',
    campos: [din('m', 'Alquiler por mes', 2500000), siNo('i', '¿Le suman IVA de 5 %?'), num('g', 'Garantía, en meses', 1, 'meses'), num('c', 'Comisión, en meses', 1, 'meses'), din('u', 'Mudanza y conexiones', 800000)],
    calcular(v) { if (!(v.m > 0)) return error('Escribí el alquiler.'); const a = v.m * (v.i === 'si' ? 1.05 : 1), g = v.m * pos(v.g), c = v.m * pos(v.c) * 1.1, t = a + g + c + pos(v.u); return salida('Necesitás al entrar', t, [['Primer mes', a], ['Garantía, que se recupera', g], ['Comisión con IVA', c], ['Mudanza y conexiones', pos(v.u)], ['Ingreso recomendado para ese alquiler', a / 0.3]], [`Tené preparados <strong>${$f(t)}</strong>.`, `Para que no te apriete, el alquiler no debería pasar el 30 % de lo que cobra el hogar.`], { barra: [['Primer mes', a, COR.a], ['Garantía', g, COR.c], ['Comisión', c, COR.b], ['Mudanza', pos(v.u), COR.d]] }); },
    claves: [/alquil/], desdeTexto: conM
  });

  T({
    id: 'alquilar-o-comprar', prioridad: 16, titulo: 'Alquilar o comprar en Paraguay', tituloCorto: 'Alquilar o comprar', corto: 'Qué te deja mejor en unos años.',
    desc: 'Compará comprar con un crédito y alquilar mientras invertís la diferencia, a los años que elijas.',
    fuentes: [F.afd, F.cda], ayuda: 'Quien compra paga entrada, gastos, cuota y mantenimiento, y al final tiene la casa menos la deuda. Quien alquila invierte la entrada y lo que se ahorra cada mes. Los gastos de compra se cuentan como 3 % del precio.',
    campos: [din('p', 'Precio de la vivienda', 450000000), pct('e', 'Entrada', 20), pct('t', 'Tasa del crédito', D.promedio.vivienda), num('y', 'Plazo del crédito', 25, 'años'), din('a', 'Alquiler de algo parecido', 2500000), pct('m', 'Mantenimiento e impuestos por año, del precio', 1), pct('s', 'Suba de la vivienda por año', 3), pct('i', 'Suba del alquiler por año', 3), pct('r', 'Lo que rinden tus ahorros por año', 7), num('k', 'Años a comparar', 10, 'años')],
    calcular(v) {
      const N = entero(v.y) * 12, K = Math.min(60, entero(v.k)) * 12; if (!(v.p > 0 && N && K && v.a > 0)) return error('Completá los datos.');
      const ent = v.p * pos(v.e) / 100, g = v.p * 0.03, i = mensual(pos(v.t)), r = mensual(pos(v.r)), c = pago(v.p - ent, i, N); let s = v.p - ent, inv = ent + g, casa = 0;
      for (let q = 0; q < K; q++) { const y = Math.floor(q / 12), cuo = q < N ? c : 0, man = v.p * Math.pow(1 + (v.s || 0) / 100, y) * pos(v.m) / 1200, al = v.a * Math.pow(1 + pos(v.i) / 100, y); if (q < N) s = s * (1 + i) - c; const d = cuo + man - al; inv = inv * (1 + r) + Math.max(0, d); casa = casa * (1 + r) + Math.max(0, -d); }
      const x = v.p * Math.pow(1 + (v.s || 0) / 100, K / 12) - pos(s) + casa, d = x - inv;
      return salida(d >= 0 ? 'Comprando tenés más' : 'Alquilando tenés más', Math.abs(d), [['Cuota del crédito', c], ['Entrada y gastos', ent + g], ['Patrimonio si comprás', x], ['Patrimonio si alquilás', inv]], `A los ${entero(v.k)} años, ${d >= 0 ? 'comprar' : 'alquilar e invertir la diferencia'} te deja <strong>${$f(Math.abs(d))}</strong> más. Cambiá la suba de la vivienda y mirá cómo se mueve.`);
    },
    claves: [/alquilar o comprar|comprar o alquilar/]
  });

  /* ---------- Tarifas ---------- */
  T({
    id: 'ande', prioridad: 8, titulo: 'Calculadora de factura de ANDE', tituloCorto: 'Factura de ANDE', corto: 'Tarifa residencial con IVA y alumbrado.',
    desc: 'Estimá tu factura de luz según los kWh del mes y mirá cuánto bajaría si pasás a la faja de consumo anterior.',
    fuentes: [F.ande, { t: 'Ahendu: cómo se arma la factura de ANDE', url: 'https://ahendu.com.py/economia/factura-ande-consulta-nis-pago-reclamos' }], ayuda: 'La ANDE no cobra por escalones: todo tu consumo se paga al precio de la faja donde cae. Las fajas cortan en 50, 150, 300, 500 y 1.000 kWh. Al total se le suma 10 % de IVA. El alumbrado público depende de los metros de frente de tu terreno.',
    campos: [num('m', 'Consumo del mes', 350, 'kWh'), num('f', 'Metros de frente', 12, 'm')],
    calcular(v) {
      if (!(v.m >= 0)) return error('Escribí tu consumo.'); const p = andePrecio(Math.max(15, v.m)), e = Math.max(15, v.m) * p, a = pos(v.f) * D.alumbrado, t = (e + a) * 1.1, i = D.ande.findIndex(([h]) => v.m <= h), h = i > 0 && D.ande[i - 1][0], ah = h && t - (h * D.ande[i - 1][1] + a) * 1.1;
      return salida('Factura del mes', t, [['Energía', e], ['Alumbrado público', a], ['IVA (10 %)', (e + a) * 0.1], ['Precio del kWh en tu faja, con IVA', p * 1.1], h && [`Bajando a ${n(h)} kWh ahorrás`, ah]], [`Pagarías cerca de <strong>${$f(t)}</strong>.`, h && v.m - h <= 40 ? `Estás a ${n(v.m - h)} kWh de la faja más barata: si bajás, todo tu consumo cuesta menos.` : ''], { barra: [['Energía', e, COR.a], ['Alumbrado', a, COR.c], ['IVA', (e + a) * 0.1, COR.b]] });
    },
    claves: [/\bande\b|\bluz\b|kwh/], desdeTexto: conM
  });

  T({
    id: 'ande-tarifa-social', prioridad: 17, titulo: 'Tarifa social de la ANDE', corto: 'Hasta 75 % menos si gastás poco.',
    desc: 'Mirá cuánto pagarías con la tarifa social según tu consumo y cuánto te ahorrás contra la tarifa común.',
    fuentes: [F.ande], ayuda: 'El descuento es de 75 % hasta 100 kWh, 50 % de 101 a 200 y 25 % de 201 a 300. Con más de 300 no hay descuento. Es para hogares de bajos ingresos que se inscriben en la ANDE.',
    campos: [num('m', 'Consumo del mes', 180, 'kWh')],
    calcular(v) { if (!(v.m >= 0)) return error('Escribí tu consumo.'); const t = andeFactura(v.m), d = v.m <= 100 ? 75 : v.m <= 200 ? 50 : v.m <= 300 ? 25 : 0; return salida('Con tarifa social', t * (1 - d / 100), [['Tarifa común, con IVA', t], ['Descuento', d, 'pct'], ['Ahorro por mes', t * d / 100]], d ? `Pagarías <strong>${$f(t * (1 - d / 100))}</strong> por la energía. Fijate de no pasar los ${v.m <= 100 ? 100 : v.m <= 200 ? 200 : 300} kWh.` : 'Con más de 300 kWh no hay descuento de tarifa social.'); },
    claves: [/tarifa social/], desdeTexto: conM
  });

  const AP = { aire: ['Aire acondicionado de 12.000 BTU', 1100, 8], ducha: ['Ducha eléctrica', 5000, 0.5], heladera: ['Heladera', 60, 24], freezer: ['Congelador', 90, 24], ventilador: ['Ventilador', 70, 10], plancha: ['Plancha', 1500, 0.5], horno: ['Horno eléctrico', 2000, 0.5], tv: ['Televisor', 100, 5], cocina: ['Cocina eléctrica, una hornalla', 1500, 2] };
  T({
    id: 'consumo-electrodomestico', prioridad: 13, titulo: 'Cuánto gasta el aire, la ducha y otros aparatos', tituloCorto: 'Gasto de un aparato', corto: 'En guaraníes por mes, con tarifa de ANDE.',
    desc: 'Mirá cuánto suma a tu factura de ANDE cada aparato según las horas que lo usás por día.',
    fuentes: [F.ande], ayuda: 'Los watts son de referencia: el dato exacto está en la etiqueta. Usa el precio de tu faja con IVA. Si el aparato te hace pasar a otra faja, sube el precio de todo tu consumo, y eso también se cuenta.',
    campos: [op('a', 'Aparato', 'aire', Object.entries(AP).map(([k, x]) => [k, x[0]])), num('w', 'Watts (vacío: referencia)', '', 'W'), num('h', 'Horas por día (vacío: referencia)', '', 'horas'), num('k', 'Consumo del resto de la casa', 250, 'kWh')],
    calcular(v) { const A = AP[v.a], w = v.w > 0 ? v.w : A[1], h = v.h > 0 ? Math.min(24, v.h) : A[2], e = w * h * 30 / 1000, k = pos(v.k), x = andeFactura(k + e) - andeFactura(k), m = w * 30 / 1000; return salida('Suma por mes', x, [['Consumo', e, 'num', 'kWh'], ['Horas por día', h, 'num'], ['Factura sin el aparato', andeFactura(k)], ['Factura con el aparato', andeFactura(k + e)], ['Una hora menos por día ahorra', andeFactura(k + e) - andeFactura(k + pos(e - m))]], [`${A[0]}: cerca de <strong>${$f(x)}</strong> más por mes.`, andePrecio(k) < andePrecio(k + e) ? 'Te hace cambiar de faja: todo tu consumo pasa a costar más.' : '']); },
    claves: [/aire acondicionado|ducha|electrodomestico|heladera|congelador|ventilador/], desdeTexto: h => ({ a: /ducha/.test(h.texto) ? 'ducha' : /heladera/.test(h.texto) ? 'heladera' : /ventilador/.test(h.texto) ? 'ventilador' : 'aire' })
  });

  const agua = (m, [b, x, y, z]) => ({ b, c: Math.min(m, 15) * x + pos(Math.min(m, 40) - 15) * y + pos(m - 40) * z });
  T({
    id: 'essap', prioridad: 14, titulo: 'Calculadora de factura de ESSAP', tituloCorto: 'Factura de ESSAP', corto: 'Agua y desagüe según los m³.',
    desc: 'Estimá tu factura de agua según los metros cúbicos del mes, con o sin desagüe cloacal.',
    fuentes: [F.essap, { t: 'ESSAP: tarifario', url: 'https://portal.essap.com.py/public/sigirci/sg76/sg76.xhtml?codMenu=sg76' }], ayuda: 'Hay un cargo fijo y un precio por metro cúbico que sube a partir de 15 y de 40 m³. La cuenta supone que cada tramo se paga a su precio. El desagüe suma otra vez el consumo de agua. Todo lleva 10 % de IVA. Fuera de la zona de ESSAP, las juntas y aguateras tienen sus propias tarifas.',
    campos: [num('m', 'Consumo del mes', 18, 'm³'), op('t', 'Tipo', 'res', [['res', 'Casa'], ['com', 'Comercio']]), siNo('d', '¿Tenés desagüe cloacal?', 'si')],
    calcular(v) { if (!(v.m >= 0)) return error('Escribí tu consumo.'); const r = agua(v.m, D.essap[v.t]), d = v.d === 'si' ? r.c : 0, t = (r.b + r.c + d) * 1.1; return salida('Factura del mes', t, [['Cargo fijo', r.b], ['Agua', r.c], d && ['Desagüe', d], ['IVA (10 %)', t / 11], ['Precio promedio por m³', v.m > 0 ? t / v.m : 0]], `Pagarías cerca de <strong>${$f(t)}</strong>.${v.m > 25 ? ' Es bastante para una casa: revisá si hay una pérdida.' : ''}`); },
    claves: [/essap|\bagua\b/], desdeTexto: conM
  });

  /* ---------- Auto y viajes ---------- */
  T({
    id: 'costo-viaje', prioridad: 9, titulo: 'Costo de un viaje en auto por Paraguay', tituloCorto: 'Costo de un viaje', corto: 'Combustible y peajes.',
    desc: 'Calculá cuánto gastás en combustible y peajes para viajar en auto y cuánto pone cada persona.',
    fuentes: [F.combustible, F_PEAJE], ayuda: 'Precios de Petropar de diciembre de 2026. En la ruta PY02, de Asunción a Ciudad del Este, un auto paga cuatro peajes que suman 68.000 guaraníes por sentido: 15.000 en Ypacaraí y Nueva Londres, 19.000 en Pastoreo y Minga Guazú. En otras rutas poné lo que pagás.',
    campos: [num('m', 'Kilómetros de ida', 320, 'km'), op('v', '¿Ida y vuelta?', '2', [['2', 'Sí'], ['1', 'Solo ida']]), op('c', 'Combustible, por litro', 'o93', NAF), num('r', 'Consumo cada 100 km', 8, 'litros'), din('p', 'Peajes por sentido', 68000), num('q', 'Personas', 3, 'personas')],
    calcular(v) { if (!(v.m > 0)) return error('Escribí los kilómetros.'); const s = +v.v, l = v.m * s * pos(v.r) / 100, a = l * precioDe(v.c), p = pos(v.p) * s, t = a + p, q = Math.max(1, entero(v.q)); return salida('Costo del viaje', t, [['Combustible', a], ['Peajes', p], ['Por persona', t / q], ['Litros', l, 'num']], `El viaje cuesta <strong>${$f(t)}</strong>, o ${$f(t / q)} por persona.`, { barra: [['Combustible', a, COR.a], ['Peajes', p, COR.c]] }); },
    claves: [/viaj|peaje/], desdeTexto: conM
  });

  T({
    id: 'que-nafta-conviene', prioridad: 15, titulo: 'Precio de la nafta y el diésel en Paraguay', tituloCorto: 'Nafta y diésel', corto: 'Llenar el tanque y qué te conviene.',
    desc: 'Calculá cuánto sale llenar el tanque con cada combustible de Petropar y cuánto gastás por mes.',
    fuentes: [F.combustible], ayuda: 'Son los precios de Petropar de diciembre de 2026. Otros emblemas pueden cobrar distinto. Usar más octanos que los que pide el manual no le da más fuerza a un motor común.',
    campos: [num('l', 'Litros del tanque', 45, 'litros'), num('k', 'Kilómetros por mes', 1000, 'km'), num('r', 'Consumo cada 100 km', 8, 'litros'), op('c', 'Combustible que usás', 'o93', NAF)],
    calcular(v) { const L = pos(v.l), g = pos(v.k) * pos(v.r) / 100; if (!L) return error('Poné los litros del tanque.'); const [nom, p] = D.combustible[v.c]; return salida('Llenar el tanque', L * p, [...Object.entries(D.combustible).filter(([k]) => k !== v.c).map(([, [t, x]]) => [`Con ${t}`, L * x]), ['Gasto por mes', g * p]], `Un tanque de ${n(L)} litros de ${nom} cuesta <strong>${$f(L * p)}</strong>. En el mes gastás ${$f(g * p)}.`); },
    claves: [/nafta|diesel|combustible|gasoil|tanque/], desdeTexto: h => ({ l: primero(h) })
  });

  T({
    id: 'costo-auto', prioridad: 20, titulo: 'Cuánto cuesta tener un auto', corto: 'Nafta, patente, seguro y desvalorización.',
    desc: 'Sumá todos los gastos de tu auto en el año y mirá cuánto te sale por mes y por kilómetro.',
    fuentes: [F.combustible, F.patente], ayuda: 'La patente usa la regla nacional sobre el valor que pusiste. El seguro, el mantenimiento y la pérdida de valor son referencias que podés cambiar. La nafta es Oikoite 93 de Petropar.',
    campos: [din('m', 'Valor del auto', 70000000), num('a', 'Año del modelo', 2015), num('k', 'Kilómetros por año', 12000, 'km'), num('r', 'Consumo cada 100 km', 8, 'litros'), din('s', 'Seguro por año', 2200000), din('t', 'Mantenimiento y cubiertas por año', 3000000), pct('d', 'Pérdida de valor por año', 7)],
    calcular(v) { if (!(v.m > 0 && v.k > 0)) return error('Completá el valor y los kilómetros.'); const nf = v.k * pos(v.r) / 100 * precioDe('o93'), pa = patente(v.m, v.a || 2027, 2027).x, d = v.m * pos(v.d) / 100, o = pos(v.s) + pos(v.t), t = nf + pa + d + o; return salida('Costo por mes', t / 12, [['Nafta por año', nf], ['Patente', pa], ['Seguro y mantenimiento', o], ['Pérdida de valor', d], ['Costo por kilómetro', t / v.k]], `Tener el auto te cuesta <strong>${$f(t / 12)}</strong> por mes.`, { barra: [['Nafta', nf, COR.a], ['Patente', pa, COR.b], ['Seguro y mantenimiento', o, COR.c], ['Pérdida de valor', d, COR.d]] }); },
    claves: [/^(?!.*viaj).*(costo|cuesta|gasto).*\bauto\b/], desdeTexto: conM
  });

  T({
    id: 'transferencia-vehiculo', prioridad: 18, titulo: 'Transferencia de un auto o una moto', tituloCorto: 'Transferencia de vehículo', corto: 'Escribanía, IVA y tasa judicial.',
    desc: 'Estimá cuánto cuesta poner a tu nombre un vehículo usado: honorarios de escribanía, IVA y tasa judicial.',
    fuentes: [F_VEH, F.arancel], ayuda: 'Usa el arancel notarial de la Ley 1307/87 según el valor, 10 % de IVA y la tasa judicial de 0,85 % que rige desde el 14 de enero de 2026. Los certificados y la cédula verde se cargan aparte. Es una estimación: pedí el presupuesto antes.',
    campos: [din('m', 'Precio del vehículo', 60000000), pct('e', 'Honorarios (vacío: arancel de ley)', ''), din('o', 'Certificados, cédulas y otros', 500000)],
    calcular(v) { if (!(v.m > 0)) return error('Escribí el precio.'); const k = v.e > 0 ? v.e : arancel(v.m), h = v.m * k / 100, j = v.m * 0.0085, t = h * 1.1 + j + pos(v.o); return salida('Costo estimado', t, [[`Escribanía (${n(k)} %)`, h], ['IVA', h * 0.1], ['Tasa judicial (0,85 %)', j], ['Certificados y otros', pos(v.o)]], `Prepará cerca de <strong>${$f(t)}</strong>. Hacela enseguida: mientras no esté a tu nombre, las multas y los problemas siguen siendo del dueño anterior.`); },
    claves: [/transferencia.*(auto|vehic|moto)|cedula verde/], desdeTexto: conM
  });

  const MULTAS = [['Contramano', 20], ['Pasar en rojo', 15], ['Adelantarse mal por la izquierda', 12], ['Moto sin casco o chaleco', 11], ['Licencia vencida', 10], ['Adelantarse por la derecha', 10], ['Sin cinturón', 6], ['Habilitación vencida', 5], ['No llevar la licencia', 5], ['Luces apagadas', 4]];
  T({
    id: 'multas-caminera', prioridad: 11, titulo: 'Multas de la Patrulla Caminera en guaraníes', tituloCorto: 'Multas de la Caminera', corto: 'Cuánto sale cada infracción.',
    desc: 'Elegí la infracción y mirá cuánto cuesta hoy la multa de la Patrulla Caminera, en jornales y en guaraníes.',
    fuentes: [F.multas, F.decreto], ayuda: `Las multas se fijan en jornales mínimos. Cada jornal vale ${$f(D.jornal)} desde julio de 2026, así que suben cuando sube el salario mínimo. Las municipalidades tienen sus propias multas dentro de la ciudad.`,
    campos: [op('q', 'Infracción', '0', MULTAS.map((x, i) => [String(i), x[0]])), op('q2', 'Otra infracción en el mismo control', 'n', [['n', 'Ninguna'], ...MULTAS.map((x, i) => [String(i), x[0]])])],
    calcular(v) { const a = MULTAS[+v.q], b = v.q2 !== 'n' && MULTAS[+v.q2], j = a[1] + (b ? b[1] : 0); return salida('Multa', j * D.jornal, [[a[0], a[1], 'num', 'jornales'], b && [b[0], b[1], 'num', 'jornales'], ['Días de trabajo con el salario mínimo', j * D.jornal / (D.sm / 30), 'num']], `Son <strong>${$f(j * D.jornal)}</strong>. Pagá solo por los medios oficiales y pedí comprobante.`); },
    claves: [/multa|caminera|infraccion/]
  });

  T({
    id: 'multa-alcohol', prioridad: 21, titulo: 'Multa por manejar con alcohol', corto: 'Según lo que marca el alcotest.',
    desc: 'Mirá cuánto se paga de multa según el resultado del alcotest y desde cuándo pasa a la fiscalía.',
    fuentes: [F_ALC, F.multas], ayuda: 'En Paraguay la tolerancia es cero. La multa es de 3 jornales hasta 0,199 miligramos por litro de aire, 10 jornales de 0,200 a 0,250 y 20 desde 0,251. Por encima de 0,400 interviene la fiscalía. No calcula cuánto podés tomar: si vas a manejar, no tomes.',
    campos: [num('a', 'Resultado del alcotest', 0.22, 'mg/l')],
    calcular(v) { const a = pos(v.a), j = !a ? 0 : a < 0.2 ? 3 : a <= 0.25 ? 10 : 20; return salida('Multa', j * D.jornal, [['Jornales', j, 'num']], [j ? `Corresponden ${j} jornales: <strong>${$f(j * D.jornal)}</strong>.` : 'Sin alcohol no hay multa.', a > 0.4 ? 'Con más de 0,400 es un hecho punible: interviene la fiscalía.' : '']); },
    claves: [/alcohol|alcotest|borracho/]
  });

  /* ---------- Trámites y fechas ---------- */
  P({
    id: 'ruc', prioridad: 9, titulo: 'Dígito verificador del RUC', corto: 'El número después del guion.',
    desc: 'Calculá el dígito verificador de un RUC paraguayo o comprobá si está bien escrito antes de facturar.',
    fuentes: [{ t: 'Yo Facturo: validador de RUC', url: 'https://yo-facturo.com/herramientas/validador-ruc-paraguay/' }], ayuda: 'Se multiplica cada número, de derecha a izquierda, por 2, 3, 4 y así hasta 11. La suma se divide por 11: si el resto es mayor a 1, el verificador es 11 menos el resto. Si no, es 0. El RUC de una persona es su número de cédula más el verificador. No sale de tu navegador.',
    campos: [txt('r', 'RUC o cédula, con o sin el guion', '80009735-1')],
    calcular(v) {
      const t = String(v.r || '').trim(), g = /[-–]\s*(\d)$/.exec(t), s = (g ? t.slice(0, g.index) : t).replace(/\D/g, ''); if (s.length < 5 || s.length > 9) return error('Escribí un RUC de 5 a 9 números, con guion antes del verificador.');
      const r = [...s].reverse().reduce((a, x, i) => a + x * (i % 10 + 2), 0) % 11, d = r > 1 ? 11 - r : 0;
      if (g && +g[1] !== d) return salida('El RUC tiene un error', 'No coincide', [['El verificador correcto es', d, 'num'], ['Quedaría', `${s}-${d}`, 'texto']], 'Revisá si hay un número cambiado de lugar.', { f: 'texto' });
      return salida(g ? 'RUC bien escrito' : 'Dígito verificador', g ? `${s}-${d}` : String(d), [['RUC completo', `${s}-${d}`, 'texto']], g ? 'El verificador coincide. Para saber si está activo, consultá en la DNIT.' : `El RUC completo es <strong>${s}-${d}</strong>.`, { f: 'texto' });
    },
    claves: [/\bruc\b|digito verificador/], desdeTexto: h => ({ r: (/\d[\d.]{4,9}(-\d)?/.exec(h.texto) || [])[0] })
  });

  const DIA = d => d.toLocaleDateString('es-PY', { weekday: 'long', day: 'numeric', month: 'long' }), NOTAM = 'El 12 de junio, el 20 de junio y el 29 de setiembre se pueden correr por decreto. El de 2027 todavía no salió, así que acá figuran en su fecha original.';
  P({
    id: 'feriados', prioridad: 10, titulo: 'Feriados en Paraguay 2027', corto: 'Próximo feriado y lista del año.',
    desc: 'Mirá todos los feriados de Paraguay, cuánto falta para el próximo y cuáles caen junto al fin de semana.',
    fuentes: [F.feriados], ayuda: `Son 13 feriados. ${NOTAM} El Gobierno puede sumar hasta tres más por año.`,
    campos: [num('y', 'Año', 2027)],
    calcular(v) {
      const y = entero(v.y); if (y < 2026 || y > 2040) return error('Poné un año entre 2026 y 2040.'); const L = feriados(y), h = new Date(); h.setHours(0, 0, 0, 0); const p = L.find(x => x[0] >= h) || L[0], lar = L.filter(x => [1, 5].includes(x[0].getDay())).length;
      return salida(p[0] >= h ? 'Próximo feriado' : 'Primer feriado', DIA(p[0]), [...L.map(x => [x[1] + (x[2] ? ' (se puede correr)' : ''), DIA(x[0]), 'texto'])], [`${p[1]}${p[0] >= h ? `: faltan <strong>${dias(h, p[0])} días</strong>` : ''}.`, `En ${y} hay ${lar} feriados que caen lunes o viernes.`], { f: 'texto' });
    },
    claves: [/feriado|semana santa|finde largo/]
  });

  P({
    id: 'dias-habiles', prioridad: 13, titulo: 'Días hábiles en Paraguay', corto: 'Sin fines de semana ni feriados.',
    desc: 'Contá los días hábiles entre dos fechas, con los feriados de Paraguay, o mirá qué fecha es dentro de tantos días hábiles.',
    fuentes: [F.feriados], ayuda: `No cuenta sábados, domingos ni feriados, salvo que elijas contar los sábados. ${NOTAM}`,
    campos: [dt('a', 'Desde', '2027-01-04'), dt('b', 'Hasta', '2027-01-29'), siNo('s', '¿Contás los sábados?')],
    calcular(v) {
      const a = parse(v.a), b = parse(v.b); if (!a || !b || b < a || dias(a, b) > 4000) return error('Revisá las fechas.'); const F2 = new Map(); for (let y = a.getFullYear(); y <= b.getFullYear(); y++) feriados(y).forEach(x => F2.set(+x[0], x[1])); let k = 0, f = 0; const N = [];
      for (let d = a; d <= b; d = mas(d, 1)) { const w = d.getDay(), fin = w === 0 || (w === 6 && v.s !== 'si'); if (F2.has(+d) && !fin) { f++; N.push(F2.get(+d)); } else if (!fin) k++; }
      return salida('Días hábiles', k, [['Días corridos', dias(a, b) + 1, 'num'], ['Feriados que caen en día hábil', f, 'num'], f && ['Cuáles', N.join(', '), 'texto']], `Del ${fecha(a)} al ${fecha(b)}, contando los dos, hay <strong>${k} días hábiles</strong>.`, { f: 'num', u: 'días' });
    },
    claves: [/dias habiles/]
  });

  P({
    id: 'jornales-a-guaranies', prioridad: 12, titulo: 'Jornales mínimos a guaraníes', corto: 'Para multas, honorarios y aranceles.',
    desc: 'Pasá jornales o salarios mínimos a guaraníes, y al revés, con los valores vigentes desde julio de 2026.',
    fuentes: [F.decreto, F.sm], ayuda: `Un jornal mínimo vale ${$f(D.jornal)} y un salario mínimo, ${$f(D.sm)}. Las leyes usan estas medidas para multas, honorarios, topes y cuotas de alimentos.`,
    campos: [num('m', 'Cantidad', 10), op('q', 'Convertir', 'j', [['j', 'Jornales a guaraníes'], ['s', 'Salarios mínimos a guaraníes'], ['g', 'Guaraníes a jornales']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribí la cantidad.'); if (v.q === 'g') return salida('En jornales', v.m / D.jornal, [['En salarios mínimos', v.m / D.sm, 'num']], `${$f(v.m)} son <strong>${n(v.m / D.jornal)} jornales</strong>.`, { f: 'num', u: 'jornales' }); const u = v.q === 'j' ? D.jornal : D.sm; return salida('En guaraníes', v.m * u, [['Valor de cada uno', u], ['Con los valores anteriores a julio de 2026', v.m * (v.q === 'j' ? 111502 : D.smViejo)]], `${n(v.m)} ${v.q === 'j' ? 'jornales' : 'salarios mínimos'} son <strong>${$f(v.m * u)}</strong>.`); },
    claves: [/jornal/], desdeTexto: h => ({ m: primero(h), q: /guaranies a/.test(h.texto) ? 'g' : /salarios/.test(h.texto) ? 's' : 'j' })
  });

  P({
    id: 'tekopora', prioridad: 14, titulo: 'Cuánto se cobra de Tekoporã', tituloCorto: 'Tekoporã', corto: 'Según los integrantes de la familia.',
    desc: 'Estimá la transferencia del programa Tekoporã según la cantidad de niños y si hay una persona con discapacidad.',
    fuentes: [{ t: 'ABC Color: Tekoporã, montos y requisitos', url: 'https://www.abc.com.py/nacionales/2026/10/28/tekopora-detalles-alcance-y-responsabilidades-del-programa/' }], ayuda: 'Hay un monto base cercano a 120.000 guaraníes, 50.000 más por cada niño o adolescente y 187.000 más si hay una persona con discapacidad severa, con un máximo de 500.000. El ingreso al programa lo decide el Ministerio de Desarrollo Social después de censar a la familia.',
    campos: [num('h', 'Niños y adolescentes', 2, 'personas'), siNo('d', '¿Hay una persona con discapacidad severa?')],
    calcular(v) { const x = 120000 + entero(v.h) * 50000 + (v.d === 'si' ? 187000 : 0), t = Math.min(500000, x); return salida('Monto estimado', t, [['Base', 120000], ['Por los niños', entero(v.h) * 50000], v.d === 'si' && ['Por discapacidad severa', 187000], ['Máximo por familia', 500000]], `Tu familia recibiría cerca de <strong>${$f(t)}</strong>${x > t ? ', el máximo del programa' : ''}. Preguntá en tu municipio cómo pedir el censo.`); },
    claves: [/tekopora|transferencia.*estado|ayuda social/]
  });

  P({
    id: 'linea-de-pobreza', prioridad: 16, titulo: 'Canasta básica y línea de pobreza', tituloCorto: 'Línea de pobreza', corto: 'Cuánto necesita tu familia por mes.',
    desc: 'Compará el ingreso de tu hogar con el costo de la canasta básica que usa el Instituto Nacional de Estadística.',
    fuentes: [{ t: 'INE: pobreza monetaria 2025', url: 'https://www.ine.gov.py/Publicaciones/Biblioteca/documento/308/Pobreza%20Monetaria_%20EPHC_2025_INE.pdf' }], ayuda: 'En 2025 la línea de pobreza era de 933.108 guaraníes por persona y por mes en la ciudad y de 681.839 en el campo. La de pobreza extrema cuenta solo los alimentos: 412.618 y 376.816.',
    campos: [din('m', 'Ingreso líquido del hogar por mes', 5000000), num('p', 'Personas en el hogar', 4, 'personas'), op('z', 'Zona', 'u', [['u', 'Ciudad'], ['r', 'Campo']])],
    calcular(v) { const p = entero(v.p); if (!(v.m > 0 && p)) return error('Completá el ingreso y las personas.'); const [t, e] = v.z === 'u' ? [933108, 412618] : [681839, 376816], x = v.m / p; return salida('Tu ingreso por persona', x, [['Canasta básica por persona', t], ['Canasta de alimentos por persona', e], ['Canasta básica de tu familia', t * p], ['Diferencia', v.m - t * p]], x >= t ? `Tu hogar está por encima de la línea: le sobran <strong>${$f(v.m - t * p)}</strong> después de la canasta básica.` : `A tu hogar le faltan <strong>${$f(t * p - v.m)}</strong> por mes para cubrir la canasta básica.`); },
    claves: [/pobreza|canasta/], desdeTexto: conM
  });
})();
