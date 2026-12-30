/* Nicaragua: casa, carro, compras, trámites y fechas */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.ni.util;
  const { $f, n, D, F, entero, pos, pago, parse, mas, dias, fecha, feriados, error, salida, R, din, pct, dt, txt, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'hogar' }, d)), us = x => C.fmt(x, 'usd', 'ni');
  const F_VIV = { t: 'Ley 677 de vivienda de interés social', url: 'https://nicaragua.justia.com/nacionales/leyes/ley-especial-para-el-fomento-de-la-construccion-de-vivienda-y-de-acceso-a-la-vivienda-de-interes-social-may-4-2009/gdoc/' };
  const COMB = `Precios del 28 de diciembre de 2026: súper ${$f(D.super)}, regular ${$f(D.regular)} y diésel ${$f(D.diesel)} por litro. Casi no se mueven desde hace varios años, porque el Estado cubre la diferencia.`;

  T({
    id: 'canasta-basica', prioridad: 8, titulo: 'Canasta básica y tu ingreso', tituloCorto: 'Canasta básica', corto: 'Cuántas canastas cubre tu hogar.',
    desc: 'Mirá cuánto cuesta la canasta básica de Nicaragua y qué parte cubre el ingreso de tu hogar.',
    fuentes: [F.canasta], ayuda: `La canasta oficial tiene 53 productos para una familia de seis personas. En noviembre de 2026 costaba ${$f(D.canasta)}: ${$f(D.canastaAlimentos)} en alimentos, ${$f(D.canastaHogar)} en usos del hogar y ${$f(D.canastaRopa)} en ropa. Cuenta apenas C$900 de alquiler y no incluye salud ni educación. Para otra cantidad de personas repartimos el costo en partes iguales.`, campos: [din('g', 'Ingreso neto del hogar', 18000), num('p', 'Personas en tu hogar', 5, 'personas')],
    calcular(v) { if (!(v.g > 0)) return error('Escribí el ingreso.'); const c = D.canasta * (entero(v.p) || 6) / 6, d = v.g - c; return salida('Tu ingreso cubre', v.g / c * 100, [['Canasta para tu hogar', $f(c), 'texto'], ['Solo alimentos', $f(c * D.canastaAlimentos / D.canasta), 'texto'], [d >= 0 ? 'Te sobran' : 'Te faltan', $f(Math.abs(d)), 'texto'], ['Canasta completa, 6 personas', $f(D.canasta), 'texto']], d >= 0 ? `Cubrís la canasta y te quedan <strong>${$f(d)}</strong>.` : `Te faltan <strong>${$f(-d)}</strong> por mes para la canasta.`, { f: 'pct' }); },
    claves: [/canasta/], desdeTexto: h => ({ g: primero(h) })
  });
  T({
    id: 'entrar-a-alquilar', prioridad: 14, titulo: 'Cuánto necesitás para alquilar', corto: 'Primer mes, depósito y mudanza.',
    desc: 'Sumá el primer mes, el depósito, la mudanza y lo que falta para entrar a un alquiler.',
    fuentes: [F.canasta], ayuda: 'Lo habitual es pagar el primer mes por adelantado y un depósito de uno o dos meses. Muchos alquileres se piden en dólares: pasalos a córdobas con el oficial. Firmá un contrato y pedí recibo del depósito.', campos: [din('a', 'Alquiler por mes', 9000), num('d', 'Meses de depósito', 1, 'meses'), din('m', 'Mudanza', 2000), din('o', 'Muebles, conexiones y otros', 5000), din('i', 'Ingreso neto del hogar', 30000)],
    calcular(v) { if (!(v.a > 0)) return error('Escribí el alquiler.'); const d = v.a * pos(v.d), t = v.a + d + pos(v.m) + pos(v.o); return salida('Necesitás para entrar', t, [['Primer mes', v.a], ['Depósito', d], ['Mudanza y otros', pos(v.m) + pos(v.o)], v.i > 0 && ['Parte de tu ingreso', v.a / v.i * 100, 'pct']], [`Tené listos <strong>${$f(t)}</strong>.`, v.i > 0 && v.a / v.i > 0.35 ? 'El alquiler se lleva más de un tercio de tu ingreso.' : '']); },
    claves: [/(entrar|necesito).*alquil|deposito/], desdeTexto: h => ({ a: primero(h) })
  });
  T({
    id: 'alquilar-o-comprar', prioridad: 18, titulo: 'Alquilar o comprar casa', corto: 'Qué te deja mejor en unos años.',
    desc: 'Compará comprar con préstamo y seguir alquilando con la prima ahorrada.',
    fuentes: [F.tasas, F.municipal], ayuda: 'Todo en dólares. Comprar suma cuotas, gastos de compra (4%), IBI y mantenimiento (1.5% por año), y al final te queda la casa menos la deuda. Alquilando, ahorrás la prima y la diferencia de cada mes. Son supuestos: cambialos.', campos: [num('p', 'Precio de la casa', 50000, 'US$'), num('a', 'Alquiler parecido', 280, 'US$'), pct('i', 'Prima', 15), pct('t', 'Tasa del préstamo', 8.4), num('y', 'Años que te quedarías', 10, 'años'), pct('s', 'La casa sube por año', 2), pct('r', 'Rendimiento de tus ahorros', 3)],
    calcular(v) {
      const k = Math.min(50, entero(v.y)) * 12; if (!(v.p > 0 && v.a > 0 && k)) return error('Completá precio, alquiler y años.'); const m = v.p * (1 - Math.min(100, pos(v.i)) / 100), i = pos(v.t) / 1200, q = pago(m, i, 240), g = v.p * 0.015 / 12, r = pos(v.r) / 1200; let s = m, A = v.p - m + v.p * 0.04, B = 0;
      for (let j = 0; j < k; j++) { const c = (j < 240 ? q : 0) + g, al = v.a * Math.pow(1.03, Math.floor(j / 12)); if (j < 240) s = s * (1 + i) - q; A *= 1 + r; B *= 1 + r; if (c > al) A += c - al; else B += al - c; }
      const com = v.p * Math.pow(1 + pos(v.s) / 100, k / 12) - pos(s) + B, d = com - A; return salida('Te deja mejor', d > 0 ? 'Comprar' : 'Alquilar', [['Si comprás, tenés', us(com), 'texto'], ['Si alquilás, tenés', us(A), 'texto'], ['Cuota a 20 años, con gastos', us(q + g), 'texto']], `La diferencia es de <strong>${us(Math.abs(d))}</strong> en ${n(v.y)} años.`, { f: 'texto' });
    },
    claves: [/alquilar o comprar|comprar o alquilar/], desdeTexto: h => ({ p: h.montos[0], a: h.montos[1] })
  });
  T({
    id: 'gastos-compra-casa', prioridad: 13, titulo: 'Gastos de comprar una casa', corto: 'Registro, abogado e IR del traspaso.',
    desc: 'Calculá los gastos de escriturar una casa o terreno en Nicaragua: registro, notario e impuesto del traspaso.',
    fuentes: [F.alicuotas, F.dgi], ayuda: 'Inscribir la compra en el Registro Público cuesta 1% del valor, con un mínimo de C$150 y un máximo de C$30,000. La retención de IR va de 1% a 7% según el valor en dólares y le toca a quien vende, pero muchas veces se negocia. El honorario del notario se acuerda. Faltan solvencias, avalúo y timbres.', campos: [num('p', 'Valor', 45000, 'US$'), pct('h', 'Honorarios del notario', 1.5), siNo('i', '¿Pagás vos el IR del traspaso?')],
    calcular(v) { if (!(v.p > 0)) return error('Escribí el valor.'); const x = v.p * D.dolar, r = Math.min(30000, Math.max(150, x * 0.01)), h = x * pos(v.h) / 100, p = v.p <= 50000 ? 1 : v.p <= 100000 ? 2 : v.p <= 200000 ? 3 : v.p <= 300000 ? 4 : v.p <= 400000 ? 5 : v.p <= 500000 ? 6 : 7, i = v.i === 'si' ? x * p / 100 : 0, t = r + h + i; return salida('Gastos', t, [['Registro Público', r], ['Notario', h], i ? [`IR del traspaso (${p}%)`, i] : ['IR a cargo de quien vende', x * p / 100], ['Sobre el valor', t / x * 100, 'pct']], `Sumá cerca de <strong>${$f(t)}</strong> al precio.`); },
    claves: [/gastos?.*(compr|escritura)|registro publico|escritura/], desdeTexto: h => ({ p: primero(h) })
  });
  T({
    id: 'bono-de-vivienda', prioridad: 12, titulo: 'Subsidio para vivienda del INVUR', tituloCorto: 'Subsidio de vivienda', corto: 'Cuánto baja lo que tenés que financiar.',
    desc: 'Mirá si tu ingreso entra en el subsidio de vivienda y cómo queda la cuota con ese apoyo.',
    fuentes: [F_VIV, F.minimos], ayuda: 'Según la prensa especializada, el subsidio llega hasta US$3,500 en casas de hasta US$30,000 y a unos US$2,000 en casas de hasta US$40,000. Se pide que el hogar gane hasta diez salarios mínimos. Depende de los fondos que tenga el INVUR: confirmalo con el banco o la urbanizadora antes de reservar.', campos: [din('g', 'Ingreso del hogar por mes', 28000), num('p', 'Precio de la casa', 28000, 'US$'), num('a', 'Prima que tenés', 3000, 'US$'), pct('t', 'Tasa anual con apoyo', 7), num('y', 'Plazo', 20, 'años')],
    calcular(v) { const k = entero(v.y * 12), tope = D.minimos[0][2] * 10; if (!(v.g > 0 && v.p > 0 && k)) return error('Completá los datos.'); const b = v.p <= 30000 ? 3500 : v.p <= 40000 ? 2000 : 0, m = pos(v.p - b - pos(v.a)), c = pago(m, pos(v.t) / 1200, k), s = pago(pos(v.p - pos(v.a)), pos(v.t) / 1200, k); return salida('Subsidio, hasta', us(b), [['Falta financiar', us(m), 'texto'], ['Cuota por mes', `${us(c)} (${$f(c * D.dolar)})`, 'texto'], b && ['Cuota sin subsidio', us(s), 'texto'], ['Parte de tu ingreso', `${n(c * D.dolar / v.g * 100, 1)}%`, 'texto']], b ? [`Con el apoyo pagarías <strong>${us(c)}</strong> por mes.`, v.g > tope ? `Tu ingreso pasa de diez salarios mínimos agropecuarios (${$f(tope)}): confirmá con cuál mínimo miden el tope.` : ''] : 'El precio pasa del máximo para este subsidio.', { f: 'texto' }); },
    claves: [/(bono|subsidio).*(vivienda|casa)|invur/], desdeTexto: h => ({ g: primero(h) })
  });
  T({
    id: 'precio-de-tu-luz', prioridad: 9, titulo: 'Cuánto pagás por cada kWh de luz', tituloCorto: 'Precio de tu kWh', corto: 'El precio real, con todo incluido.',
    desc: 'Con el total y los kWh de tu recibo, mirá cuánto te cuesta cada kilovatio y cuánto ahorrás si gastás menos.',
    fuentes: [F.luz], ayuda: 'Es un promedio con todo incluido: subsidio, alumbrado e IVA. Hasta 150 kWh por mes hay subsidio; si te pasás, lo perdés en todos los bloques. El ahorro real suele ser mayor que el que ves acá, porque los últimos kilovatios son los más caros. Para calcular el recibo desde cero, con la tarifa oficial, entrá a <a href="luz.html">Recibo de luz</a>.', campos: [din('m', 'Total de tu recibo', 1200), num('k', 'Consumo', 180, 'kWh'), pct('a', 'Querés bajar el consumo', 15)],
    calcular(v) { if (!(v.m > 0 && v.k > 0)) return error('Completá el total y los kWh.'); const p = v.m / v.k, a = v.m * Math.min(100, pos(v.a)) / 100, q = v.k * (1 - Math.min(100, pos(v.a)) / 100); return salida('Pagás por kWh', p, [['Consumo por día', v.k / 30, 'num', 'kWh'], ['Si bajás el consumo ahorrás', a], ['En el año', a * 12], ['Quedarías en', q, 'num', 'kWh']], [`Cada kilovatio te sale <strong>${$f(p)}</strong>.`, v.k > 150 && q <= 150 ? 'Con esa baja entrarías en el bloque con subsidio.' : v.k > 150 ? `Tendrías que bajar ${n(v.k - 150)} kWh para entrar en el límite del subsidio.` : 'Estás dentro del límite del subsidio.']); },
    claves: [/\bluz\b|electricidad|disnorte|dissur|\bkwh\b/], desdeTexto: h => ({ m: primero(h) })
  });
  const APARATOS = [['aire', 'Aire acondicionado', 1200], ['abanico', 'Abanico', 60], ['refri', 'Refrigeradora (motor en marcha)', 150], ['ducha', 'Ducha eléctrica', 4500], ['plancha', 'Plancha', 1200], ['cocina', 'Cocina eléctrica, un disco', 1500], ['lava', 'Lavadora', 500], ['bomba', 'Bomba de agua', 750], ['tv', 'Televisor', 100], ['compu', 'Computadora', 100], ['bombillo', 'Bujía LED', 9]];
  T({
    id: 'electrodomestico', prioridad: 17, titulo: 'Cuánto gasta cada aparato eléctrico', tituloCorto: 'Gasto de un aparato', corto: 'Aire, abanico, refri, plancha y más.',
    desc: 'Elegí un aparato y las horas de uso, y mirá cuánto suma a tu recibo de luz.',
    fuentes: [F.luz], ayuda: 'Las potencias son típicas: la exacta está en la etiqueta. Entre 151 y 500 kWh por mes, cada kilovatio de más cuesta unos C$9.74 en Managua con IVA. Si gastás hasta 150 kWh, usá 6.26, que es lo que pagás por los últimos con subsidio.', campos: [op('a', 'Aparato', 'aire', APARATOS.map(x => [x[0], x[1]])), num('w', 'Potencia, si la sabés', '', 'W', 'Vacío: usamos la típica.'), num('h', 'Horas por día', 6, 'horas'), num('q', 'Cantidad', 1), num('p', 'Precio por kWh', 9.74, 'córdobas')],
    calcular(v) { const w = v.w > 0 ? v.w : APARATOS.find(x => x[0] === v.a)[2], k = w / 1000 * pos(v.h) * 30 * (entero(v.q) || 1); if (!k) return error('Escribí las horas de uso.'); return salida('Por mes', k * pos(v.p), [['Consumo', k, 'num', 'kWh'], ['Potencia usada', w, 'num', 'W'], ['Por hora de uso', w / 1000 * pos(v.p)], ['En el año', k * pos(v.p) * 12]], `Suma <strong>${$f(k * pos(v.p))}</strong> a tu recibo cada mes.`); },
    claves: [/cuanto gasta|aire acondicionado|abanico|electrodomestico/]
  });
  T({
    id: 'gas-butano', prioridad: 15, titulo: 'Gas para cocinar: qué cilindro conviene', tituloCorto: 'Gas para cocinar', corto: '10, 25 o 100 libras.',
    desc: 'Compará el precio por libra de cada cilindro de gas y mirá cuánto gastás por mes.',
    fuentes: [F.ine], ayuda: `Precios del 28 de diciembre de 2026: ${$f(D.gas[10])} el cilindro de 10 libras, ${$f(D.gas[25])} el de 25 y ${$f(D.gas[100])} el de 100. Por libra, los chicos salen más baratos, porque tienen subsidio. En la pulpería puede haber un recargo por el acarreo.`, campos: [op('c', 'Cilindro', '25', [['10', '10 libras'], ['25', '25 libras'], ['100', '100 libras']]), num('d', 'Días que te dura', 35, 'días'), din('a', 'Acarreo', 0)],
    calcular(v) { const p = D.gas[v.c] + pos(v.a); if (!(v.d > 0)) return error('Escribí cuántos días te dura.'); return salida('Gastás por mes', p / v.d * 30, [['Precio del cilindro', p], ['Por libra', p / v.c], ['Por día', p / v.d], ['Libras por mes', v.c / v.d * 30, 'num']], `Gastás <strong>${$f(p / v.d)}</strong> por día en gas.`, { ranking: { titulo: 'Precio por libra', filas: [10, 25, 100].map(x => ({ id: String(x), l: `Cilindro de ${x} libras`, v: D.gas[x] / x })), actual: v.c } }); },
    claves: [/\bgas\b|butano|cilindro|tanque de gas/]
  });
  T({
    id: 'gasolina', prioridad: 10, titulo: 'Precio de la gasolina y tanque lleno', tituloCorto: 'Gasolina', corto: 'Súper, regular y diésel.',
    desc: 'Mirá cuánto cuesta llenar el tanque en Nicaragua y cuánto gastás por mes, por litro y por galón.',
    fuentes: [F.comb], ayuda: `${COMB} Son los promedios de 74 estaciones de Managua, y casi todas cobran lo mismo. La más barata en regular y súper es la UNO de Ciudad Jardín, con cerca de un córdoba menos por litro. En otros departamentos suelen ser un poco más altos.`, campos: [op('t', 'Combustible', 'regular', [['regular', 'Regular'], ['super', 'Súper'], ['diesel', 'Diésel']]), num('l', 'Litros', 40, 'litros'), num('k', 'Kilómetros por mes', 800, 'km'), num('r', 'Rendimiento', 11, 'km por litro')],
    calcular(v) { if (!(v.l > 0 && v.r > 0)) return error('Completá litros y rendimiento.'); const p = D[v.t], m = pos(v.k) / v.r * p; return salida('Llenar el tanque', v.l * p, [['Precio por litro', p], ['Precio por galón', p * 3.78541], ['Con un tanque hacés', v.l * v.r, 'num', 'km'], ['Costo por kilómetro', p / v.r], ['Gasto por mes', m]], `Con C$500 cargás <strong>${n(500 / p, 1)} litros</strong>.`); },
    claves: [/gasolina|combustible|diesel|tanque/], desdeTexto: h => ({ t: /super/.test(h.texto) ? 'super' : /diesel/.test(h.texto) ? 'diesel' : 'regular' })
  });
  T({
    id: 'costo-moto', prioridad: 16, titulo: 'Moto, bus o carro para ir a trabajar', tituloCorto: 'Moto, bus o carro', corto: 'Cuánto gastás por mes con cada uno.',
    desc: 'Compará cuánto te cuesta por mes ir al trabajo en moto, en bus urbano o en carro.',
    fuentes: [F.ine, { t: 'NicaBuses: tarifas urbanas', url: 'https://nicabuses.com/urbanos' }], ayuda: `El pasaje de Managua es de C$2.50. En otras ciudades va de C$5 a C$10. Para la moto y el carro contamos gasolina regular a ${$f(D.regular)} y un monto de taller por kilómetro: C$0.80 la moto y C$2.50 el carro, que son supuestos.`, campos: [num('k', 'Kilómetros de ida', 12, 'km'), num('d', 'Días por mes', 24, 'días'), din('p', 'Pasaje de bus', D.bus), num('b', 'Buses por viaje', 2, 'buses'), num('m', 'Rendimiento de la moto', 40, 'km por litro'), num('c', 'Rendimiento del carro', 11, 'km por litro')],
    calcular(v) { const km = pos(v.k) * 2 * pos(v.d); if (!(km && v.m > 0 && v.c > 0)) return error('Completá kilómetros, días y rendimiento.'); const b = pos(v.p) * Math.max(1, entero(v.b)) * 2 * v.d, m = km * (D.regular / v.m + 0.8), c = km * (D.regular / v.c + 2.5); return salida('En bus, por mes', b, [['En moto', m], ['En carro', c], ['El carro te cuesta de más que la moto', c - m], ['Kilómetros por mes', km, 'num', 'km']], `En moto gastarías <strong>${$f(m)}</strong> por mes y en carro <strong>${$f(c)}</strong>, sin contar la compra.`, { barra: [['Bus', b, COR.a], ['Moto', m, COR.c], ['Carro', c, COR.b]] }); },
    claves: [/\bmoto\b(?!.*(credito|prestamo|multa|sticker|rodamiento))|\bbus\b|pasaje/]
  });
  T({
    id: 'costo-carro', prioridad: 19, titulo: 'Cuánto cuesta tener carro', corto: 'Gasolina, taller, seguro y desgaste.',
    desc: 'Sumá todos los gastos de tu carro en el año y mirá cuánto te cuesta por mes y por kilómetro.',
    fuentes: [F.ine, F.rodamiento], ayuda: 'Incluye el sticker de rodamiento de C$100. El seguro obligatorio, el mantenimiento y lo que pierde de valor son supuestos: poné los tuyos.', campos: [din('v', 'Valor del carro', 350000), num('k', 'Kilómetros por año', 12000, 'km'), num('r', 'Rendimiento', 11, 'km por litro'), din('s', 'Seguro por año', 2500), din('m', 'Mantenimiento y llantas por año', 18000), din('p', 'Lavado y parqueo por mes', 500), pct('d', 'Pierde de valor por año', 8)],
    calcular(v) { if (!(v.v > 0 && v.k > 0 && v.r > 0)) return error('Completá valor, kilómetros y rendimiento.'); const g = v.k / v.r * D.regular, o = pos(v.s) + pos(v.m) + pos(v.p) * 12 + 100, d = v.v * pos(v.d) / 100, t = g + o + d; return salida('Por mes', t / 12, [['Gasolina, año', g], ['Seguro, taller y otros', o], ['Pérdida de valor', d], ['Total del año', t], ['Por kilómetro', t / v.k]], `Tu carro te cuesta <strong>${$f(t / 12)}</strong> por mes.`, { barra: [['Gasolina', g, COR.c], ['Otros', o, COR.a], ['Valor', d, COR.d]] }); },
    claves: [/cuesta.*(tener|mantener).*(carro|auto)/], desdeTexto: h => ({ v: primero(h) })
  });
  const ROD = [['moto', 'Moto', 50], ['carro', 'Carro, camioneta o jeep', 100], ['taxi', 'Taxi o camioneta comercial', 125], ['micro', 'Microbús', 150], ['remolque', 'Remolque', 250], ['bus', 'Bus', 300], ['c7', 'Camión de menos de 7 toneladas', 400], ['c12', 'Camión de 7 a 12 toneladas', 600], ['cabezal', 'Cabezal', 600], ['c13', 'Camión de más de 12 toneladas', 1000], ['tractor', 'Tractor', 75], ['pesado', 'Equipo pesado', 800]];
  T({
    id: 'rodamiento', prioridad: 11, titulo: 'Sticker de rodamiento: cuánto pagás', tituloCorto: 'Sticker de rodamiento', corto: 'Por tipo de vehículo.',
    desc: 'Mirá cuánto cuesta el sticker de rodamiento de tu vehículo y hasta cuándo podés comprarlo.',
    fuentes: [F.rodamiento], ayuda: 'Son los precios de Managua en 2026. Se compra en la alcaldía o en los puestos autorizados hasta el 31 de marzo. Después la Policía puede multar. Los de 2027 se confirman cuando arranque la venta. Otras alcaldías pueden cobrar distinto.', campos: [op('t', 'Vehículo', 'carro', ROD.map(x => [x[0], x[1]])), num('q', 'Cantidad', 1)],
    calcular(v) { const x = ROD.find(x => x[0] === v.t), q = entero(v.q) || 1, h = new Date(); h.setHours(0, 0, 0, 0); let l = new Date(h.getFullYear(), 2, 31); if (l < h) l = new Date(h.getFullYear() + 1, 2, 31); return salida('Pagás', x[2] * q, [['Próxima fecha límite', fecha(l), 'texto'], ['Faltan', dias(h, l), 'num', 'días']], `${x[1]}: <strong>${$f(x[2])}</strong> por año.`, { ranking: { titulo: 'Precio por vehículo', filas: ROD.map(x => ({ id: x[0], l: x[1], v: x[2] })), actual: v.t } }); },
    claves: [/rodamiento|sticker/]
  });
  const MUL = [['alc3', 'Alcohol, más de 2 g por litro', 5000], ['alc2', 'Alcohol, de 1 a 2 g por litro', 4000], ['alc1', 'Alcohol, de 0.5 a 1 g por litro', 1000], ['droga', 'Manejar drogado', 4000], ['vel', 'Exceso de velocidad', 2500], ['carril', 'Invadir carril', 800], ['linea', 'Adelantar en línea continua', 500], ['casco', 'Moto sin casco', 500], ['cinto', 'Sin cinturón', 350], ['cel', 'Usar el celular', 250], ['lic', 'Licencia vencida', 250], ['segm', 'Moto sin seguro', 500], ['segl', 'Carro sin seguro', 1500], ['segp', 'Vehículo pesado sin seguro', 3000]];
  T({
    id: 'multas-de-transito', prioridad: 10, titulo: 'Multas de tránsito en Nicaragua', tituloCorto: 'Multas de tránsito', corto: 'Cuánto cuesta cada infracción.',
    desc: 'Elegí la infracción y mirá cuánto cuesta la multa de tránsito en Nicaragua, y sumá dos si te pusieron más de una.',
    fuentes: [F.transito], ayuda: 'Son los montos vigentes según la Ley 431 y sus reformas, como los resume la prensa. La Policía puede sumar otras infracciones: por ejemplo, conducción temeraria (C$2,500) a quien va sin casco. Manejar tomado también puede costarte la licencia. El monto que vale es el de la boleta.', campos: [op('a', 'Infracción', 'vel', MUL.map(x => [x[0], x[1]])), op('b', 'Otra, si hubo', '', [['', 'Ninguna'], ...MUL.map(x => [x[0], x[1]])])],
    calcular(v) { const a = MUL.find(x => x[0] === v.a), b = MUL.find(x => x[0] === v.b), t = a[2] + (b ? b[2] : 0), s = D.minimos.find(m => m[0] === 'com')[2] / 30; return salida('Multa', t, [[a[1], a[2]], b && [b[1], b[2]], ['Equivale a', t / s, 'num', 'días de salario mínimo']], `Pagás <strong>${$f(t)}</strong>.`, { ranking: { titulo: 'Montos por infracción', filas: MUL.map(x => ({ id: x[0], l: x[1], v: x[2] })), actual: v.a } }); },
    claves: [/multa(?!.*(dgi|aguinaldo))|infraccion/]
  });
  const TR = [['cond', 'Certificado de conducta', 80], ['esc', 'Certificado de escuela de manejo', 150], ['sem', 'Seminario para licencia nueva', 200], ['exa', 'Examen práctico', 150]];
  T({
    id: 'licencia-de-conducir', cat: 'utiles', prioridad: 12, titulo: 'Costo de la licencia de conducir', tituloCorto: 'Licencia de conducir', corto: 'Sacarla por primera vez o renovarla.',
    desc: 'Sumá lo que cuesta sacar o renovar la licencia de conducir en Nicaragua con los aranceles de 2026.',
    fuentes: [F.tramites], ayuda: 'Son los aranceles de Tránsito desde el 16 de marzo de 2026: licencia C$300, certificado de conducta C$80, certificado de escuela de manejo C$150, seminario C$200 y examen práctico C$150. El curso de manejo y los exámenes médicos los cobra cada lugar.', campos: [op('t', 'Trámite', 'n', [['n', 'Primera licencia'], ['r', 'Renovación']]), din('c', 'Curso de manejo', 4000), din('m', 'Exámenes médicos', 500)],
    calcular(v) { const nu = v.t === 'n', L = nu ? TR : [], a = L.reduce((s, x) => s + x[2], 0), t = 300 + a + pos(v.m) + (nu ? pos(v.c) : 0); return salida('Total', t, [['Licencia', 300], ...L.map(x => [x[1], x[2]]), ['Exámenes médicos', pos(v.m)], nu && ['Curso de manejo', pos(v.c)]], `Prepará cerca de <strong>${$f(t)}</strong>. De eso, ${$f(300 + a)} van a Tránsito.`); },
    claves: [/licencia(?!.*(matern|patern))/]
  });
  const SEM = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  T({
    id: 'feriados', cat: 'utiles', prioridad: 8, titulo: 'Feriados de Nicaragua 2027', corto: 'Todas las fechas y el próximo feriado.',
    desc: 'Mirá los feriados nacionales de Nicaragua, los asuetos de Managua y cuánto falta para el próximo.',
    fuentes: [F.feriados, F.codigo], ayuda: 'En 2027 hay 14 feriados nacionales pagados. El 1 y el 10 de agosto son asueto solo en Managua, por Santo Domingo. Otros municipios tienen el de su santo patrono. Si trabajás en un feriado, te pagan doble.', campos: [num('y', 'Año', 2027)],
    calcular(v) { const y = entero(v.y); if (y < 2026 || y > 2100) return error('Escribí un año desde 2026.'); const L = feriados(y), h = new Date(); h.setHours(0, 0, 0, 0); const p = L.find(x => x[0] >= h); return salida('Próximo feriado', p ? p[1] : 'Ya pasaron todos', [p && ['Faltan', dias(h, p[0]), 'num', 'días'], ...L.map(x => [x[1], `${SEM[x[0].getDay()]} ${fecha(x[0])}`, 'texto'])], p ? `Cae el <strong>${SEM[p[0].getDay()]} ${fecha(p[0])}</strong>.` : '', { f: 'texto' }); },
    claves: [/feriado(?!.*(trabaj|pag))|asueto/]
  });
  T({
    id: 'dias-habiles', cat: 'utiles', prioridad: 15, titulo: 'Días hábiles en Nicaragua', corto: 'Sin fines de semana ni feriados.',
    desc: 'Contá los días hábiles entre dos fechas, o sabé qué día vence un plazo.',
    fuentes: [F.feriados], ayuda: 'No cuenta sábados, domingos ni feriados nacionales. El primer día no se cuenta. El Estado cierra además varios días en Semana Santa y a fin de año.', campos: [dt('a', 'Desde', '2027-01-04'), dt('b', 'Hasta', '2027-01-29'), num('k', 'O sumar días hábiles', '', 'días', 'Si lo completás, ignora la segunda fecha.'), siNo('m', '¿Contar los asuetos de Managua?')],
    calcular(v) { const a = parse(v.a), b = parse(v.b); if (!a) return error('Elegí la fecha de inicio.'); const h = d => d.getDay() % 6 && !feriados(d.getFullYear()).some(x => +x[0] === +d && (!x[2] || v.m === 'si')), k = Math.min(2000, entero(v.k)); if (k) { let d = a, c = 0; while (c < k) { d = mas(d, 1); if (h(d)) c++; } return salida('El plazo vence', fecha(d), [['Días corridos', dias(a, d), 'num']], `Son <strong>${k}</strong> días hábiles.`, { f: 'texto' }); } if (!b || b < a) return error('La segunda fecha tiene que ser posterior.'); if (dias(a, b) > 4000) return error('Elegí un período más corto.'); let c = 0; for (let d = mas(a, 1); d <= b; d = mas(d, 1)) if (h(d)) c++; return salida('Días hábiles', c, [['Días corridos', dias(a, b), 'num']], `Hay <strong>${c}</strong> días hábiles.`, { f: 'num' }); },
    claves: [/dias habiles|plazo/]
  });
  const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXY';
  T({
    id: 'validar-cedula', cat: 'utiles', prioridad: 9, titulo: 'Validador de cédula de Nicaragua', tituloCorto: 'Validar cédula', corto: 'Comprobá que la letra coincida.',
    desc: 'Escribí un número de cédula nicaragüense y comprobá si la letra del final corresponde a los números.',
    fuentes: [{ t: 'Cómo se calcula la letra de la cédula', url: 'https://dev.to/mubeenkhaaan/nicaraguas-cedula-ends-in-a-letter-and-three-letters-can-never-appear-1jb0' }], ayuda: 'La cédula tiene 13 números y una letra: tres del municipio, seis de la fecha de nacimiento, cuatro de orden y la letra de control. El Consejo Supremo Electoral no publica la cuenta: es la que usan los programas de validación. Detecta errores al copiar, pero no dice si la cédula existe. El número no sale de tu dispositivo.', campos: [txt('c', 'Número de cédula', '001-010190-0001N')],
    calcular(v) { const s = String(v.c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), m = /^(\d{3})(\d\d)(\d\d)(\d\d)(\d{4})([A-Z])$/.exec(s); if (!m) return error('Tienen que ser 13 números y una letra.'); const r = [...s.slice(0, 13)].reduce((a, d) => (a * 10 + +d) % 23, 0), ok = LETRAS[r] === m[6], f = new Date(2000, +m[3] - 1, +m[2]), fok = f.getMonth() === m[3] - 1 && f.getDate() === +m[2]; return salida('Resultado', ok && fok ? 'Bien escrita' : 'Hay un error', [['Letra que corresponde', LETRAS[r], 'texto'], ['Fecha de nacimiento', fok ? `${m[2]}/${m[3]}/${m[4]}` : 'No existe', 'texto'], ['Código del municipio', m[1], 'texto']], ok && fok ? 'La letra <strong>coincide</strong> con los números.' : ok ? 'La fecha dentro del número no existe: revisalo.' : 'La letra no coincide: revisá los números.', { f: 'texto' }); },
    claves: [/cedula/]
  });
  T({
    id: 'iban', cat: 'utiles', prioridad: 14, titulo: 'Validador de cuenta IBAN de Nicaragua', tituloCorto: 'Validar cuenta IBAN', corto: 'Para transferencias y remesas.',
    desc: 'Pegá una cuenta IBAN de Nicaragua y comprobá si está bien escrita antes de recibir o mandar plata.',
    fuentes: [{ t: 'SWIFT: registro de formatos IBAN', url: 'https://www.swift.com/standards/data-standards/iban-international-bank-account-number' }], ayuda: 'La cuenta empieza con NI y dos números de control, sigue con cuatro letras del banco y termina con 20 números: 28 en total. La cuenta no sale de tu dispositivo. Que sea válida no dice de quién es ni si está activa.', campos: [txt('c', 'Cuenta IBAN', 'NI45 BAPR 0000 0013 0000 0355 8124')],
    calcular(v) { const s = String(v.c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!s) return error('Pegá la cuenta.'); if (!/^NI\d\d[A-Z]{4}\d{20}$/.test(s)) return error(`Tiene que ser NI, 2 números, 4 letras y 20 números. La tuya tiene ${s.length} caracteres de 28.`); const r = [...s.slice(4) + s.slice(0, 4)].map(c => parseInt(c, 36)).join('').split('').reduce((a, d) => (a * 10 + +d) % 97, 0), ok = r === 1; return salida('Resultado', ok ? 'Bien escrita' : 'Hay un error', [['Código del banco', s.slice(4, 8), 'texto'], ['En grupos', s.replace(/(.{4})(?=.)/g, '$1 '), 'texto']], ok ? 'Los números de control <strong>coinciden</strong>.' : 'Los números de control no coinciden: revisá la cuenta.', { f: 'texto' }); },
    claves: [/\biban\b/]
  });
})();
