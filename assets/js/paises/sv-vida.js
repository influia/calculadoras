/* El Salvador: casa, luz, gas, carro, trámites y fechas */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.sv.util;
  const { $f, n, D, F, entero, pos, kwh, luz, pago, mensual, parse, mas, dias, fecha, feriados, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const H = d => R(Object.assign({ cat: 'hogar' }, d)), T = d => R(Object.assign({ cat: 'utiles' }, d));
  const DIST = Object.entries(D.luz).map(([k, x]) => [k, x[0]]), ZONAS = [['central', 'Central'], ['occidental', 'Occidental'], ['oriental', 'Oriental']], COMB = [['1', 'Regular'], ['0', 'Superior'], ['2', 'Diésel']];
  const galon = v => D.gasolina[v.z || 'central'][v.q];
  const km = h => +(h.texto.match(/(\d[\d.,]*)\s*(km|kilometro)/) || [])[1]?.replace(/,/g, '') || undefined;
  const REF = `Son los precios de referencia del Gobierno hasta el ${D.gasolinaHasta}. Cambian cada 14 días y cada gasolinera puede cobrar un poco distinto.`;

  H({
    id: 'recibo-de-luz', prioridad: 7, titulo: 'Calculadora del recibo de luz', tituloCorto: 'Recibo de luz', corto: 'CAESS, DELSUR, EEO y CLESA.',
    desc: 'Calcula cuánto pagas de luz en tu casa según tu consumo y tu distribuidora, con la tarifa de diciembre de 2026.',
    fuentes: [F.luz], ayuda: 'Incluye energía, distribución, cargo fijo e IVA, con los pliegos del 1 de diciembre de 2026. El precio va por bloques: los primeros 99 kWh, los 100 siguientes y el resto. La alcaldía cobra sus tasas en el mismo recibo: escríbelas aparte. El precio de la energía se ajusta cada tres meses.',
    campos: [num('k', 'Consumo del mes', 180, 'kWh'), op('q', 'Distribuidora', 'caess', DIST), din('a', 'Tasas de la alcaldía', 5)],
    calcular(v) { const k = pos(v.k); if (!k) return error('Escribe tu consumo: está en el recibo.'); const x = luz(v.q, k), t = x + pos(v.a); return salida('Tu recibo', t, [['Energía y distribución', kwh(v.q, k)], ['Cargo fijo', D.luzFijo], ['Tasas de la alcaldía', pos(v.a)], ['Cada kWh te sale en', x / k], ['Si bajas el consumo 10%, ahorras', x - luz(v.q, k * 0.9)]], `Por ${n(k)} kWh pagas cerca de <strong>${$f(t)}</strong>.`, { ranking: { titulo: 'El mismo consumo en cada distribuidora', filas: DIST.map(([id, l]) => ({ id, l, v: luz(id, k) })).sort((a, b) => b.v - a.v), actual: v.q, nota: 'Sin tasas de la alcaldía. No se elige distribuidora: depende de dónde vives.' } }); },
    claves: [/\bluz\b|kwh|caess|delsur|clesa|\beeo\b|electric/], desdeTexto: h => ({ k: +(h.texto.match(/(\d[\d.,]*)\s*kwh/) || [])[1]?.replace(/,/g, '') || h.montos[0], q: (h.texto.match(/caess|delsur|clesa|eeo/) || [])[0] })
  });

  H({
    id: 'consumo-de-aparatos', prioridad: 12, titulo: 'Cuánto gasta el aire, el ventilador o la refri', tituloCorto: 'Consumo de aparatos', corto: 'En kWh y en dólares por mes.',
    desc: 'Calcula cuánta luz consume un aparato por mes y cuánto suma a tu recibo con la tarifa salvadoreña.',
    fuentes: [F.luz], ayuda: 'Los vatios son valores típicos: mira la etiqueta del tuyo. La refrigeradora se calcula con su promedio, porque prende y apaga todo el día. El costo usa el precio de los últimos kWh, que son los que suma el aparato.',
    campos: [op('w', 'Aparato', '1000', [['1000', 'Aire acondicionado de 12,000 BTU'], ['600', 'Aire inverter de 12,000 BTU'], ['60', 'Ventilador'], ['70', 'Refrigeradora, promedio encendida'], ['1200', 'Plancha'], ['1500', 'Cocina eléctrica, una hornilla'], ['4000', 'Ducha eléctrica'], ['100', 'Televisor'], ['200', 'Computadora']]), num('h', 'Horas por día', 8, 'horas'), num('b', 'Consumo del resto de la casa', 130, 'kWh'), op('q', 'Distribuidora', 'caess', DIST)],
    calcular(v) { const h = Math.min(24, pos(v.h)), k = v.w / 1000 * h * 30; if (!k) return error('Escribe las horas de uso.'); const x = luz(v.q, pos(v.b) + k), a = x - luz(v.q, pos(v.b)); return salida('Suma a tu recibo', a, [['Consumo del aparato', k, 'num', 'kWh'], ['Tu recibo sería, sin alcaldía', x], ['Cada hora de uso', $f(a / (h * 30)), 'texto']], `Usarlo ${n(h)} horas por día cuesta cerca de <strong>${$f(a)}</strong> al mes.`); },
    claves: [/aire acondicionado|ventilador|refri|cuanto (gasta|consume)|ducha/], desdeTexto: h => ({ h: h.horas, w: /ventilador/.test(h.texto) ? '60' : /refri/.test(h.texto) ? '70' : /inverter/.test(h.texto) ? '600' : /ducha/.test(h.texto) ? '4000' : undefined })
  });

  H({
    id: 'gas-propano', prioridad: 9, titulo: 'Gas propano: precio del cilindro y subsidio', tituloCorto: 'Gas propano', corto: 'De 10, 20, 25 y 35 libras.',
    desc: 'Mira cuánto cuesta el tambo de gas de cada tamaño, con y sin subsidio, y cuánto gastas por mes.',
    fuentes: [F.gas], ayuda: 'Son los precios máximos de diciembre de 2026. El subsidio focalizado es de 8.04 dólares por mes para los hogares inscritos en la lista del Gobierno, y las medidas actuales siguen hasta el 31 de mayo de 2027. El envío a domicilio se cobra aparte. Se actualizan cada mes.',
    campos: [op('q', 'Tamaño', '25', [['10', '10 libras'], ['20', '20 libras'], ['25', '25 libras'], ['35', '35 libras']]), siNo('s', '¿Recibes el subsidio?', 'no'), num('d', 'Días que te dura', 40, 'días'), din('e', 'Envío', 0)],
    calcular(v) { const [a, b] = D.gas[v.q], d = pos(v.d), x = v.s === 'si' ? b : a, mes = d ? pos((a + pos(v.e)) * 30 / d - (v.s === 'si' ? Math.min(8.04, a * 30 / d) : 0)) : 0; if (!d) return error('Escribe cuántos días te dura.'); return salida('Pagas por el cilindro', x + pos(v.e), [['Precio general', a], ['Con subsidio', b], ['Gasto por mes', mes], ['Cada libra', a / v.q]], `El de ${v.q} libras cuesta <strong>${$f(x + pos(v.e))}</strong>.`, { ranking: { titulo: 'Precio por libra, sin subsidio', filas: Object.entries(D.gas).map(([k, p]) => ({ id: k, l: `${k} libras`, v: p[0] / k })).sort((a, b) => b.v - a.v), actual: v.q, nota: 'Diciembre de 2026.' } }); },
    claves: [/\bgas\b|propano|cilindro|tambo/], desdeTexto: h => ({ q: (h.texto.match(/\b(10|20|25|35)\b/) || [])[1], s: /subsidio/.test(h.texto) ? 'si' : undefined })
  });

  H({
    id: 'gas-o-electrica', prioridad: 19, titulo: 'Cocinar con gas o con electricidad', tituloCorto: 'Gas o electricidad', corto: 'Cuál te sale más barato.',
    desc: 'Compara el gasto mensual de cocinar con gas propano y con una cocina eléctrica o de inducción.',
    fuentes: [F.gas, F.luz], ayuda: 'Una libra de propano tiene cerca de 6.3 kWh de calor. A la olla llega cerca de 45% con gas, 75% con una hornilla eléctrica y 85% con inducción. Si recibes el subsidio, el gas casi siempre gana.',
    campos: [num('l', 'Libras de gas que usas por mes', 20, 'libras'), op('e', 'Cocina eléctrica', '75', [['75', 'De hornillas'], ['85', 'De inducción']]), num('b', 'Consumo de luz de tu casa', 150, 'kWh'), op('q', 'Distribuidora', 'caess', DIST), siNo('s', '¿Recibes el subsidio del gas?')],
    calcular(v) { if (!(v.l > 0)) return error('Escribe cuánto gas usas.'); const g = pos(v.l * D.gas[25][0] / 25 - (v.s === 'si' ? 8.04 : 0)), k = v.l * 6.3 * 45 / v.e, e = luz(v.q, pos(v.b) + k) - luz(v.q, pos(v.b)), d = e - g; return salida(d >= 0 ? 'El gas te ahorra por mes' : 'La eléctrica te ahorra por mes', Math.abs(d), [['Con gas', g], ['Con electricidad', e], ['Consumo eléctrico', k, 'num', 'kWh']], `Cocinar con ${d >= 0 ? 'gas' : 'electricidad'} te cuesta <strong>${$f(Math.abs(d))}</strong> menos por mes, sin contar el precio de la cocina.`); },
    claves: [/cocina(r)?.*(gas|electric)|induccion/], desdeTexto: () => ({})
  });

  H({
    id: 'llenar-el-tanque', prioridad: 8, titulo: 'Precio de la gasolina y cuánto cuesta llenar el tanque', tituloCorto: 'Llenar el tanque', corto: 'Con los precios de tu zona.',
    desc: 'Calcula cuánto cuesta llenar el tanque de tu carro o moto con los precios de referencia de tu zona.',
    fuentes: [F.gasolina], ayuda: `${REF} Central: San Salvador, La Libertad, Chalatenango, Cuscatlán, Cabañas, La Paz y San Vicente. Occidental: Santa Ana, Ahuachapán y Sonsonate. Oriental: Usulután, San Miguel, Morazán y La Unión.`,
    campos: [op('q', 'Combustible', '1', COMB), op('z', 'Zona', 'central', ZONAS), num('g', 'Galones', 12, 'galones'), num('r', 'Rendimiento', 40, 'km por galón')],
    calcular(v) { const p = galon(v), g = pos(v.g); if (!g) return error('Escribe los galones.'); return salida('Pagas', p * g, [['Precio del galón', p], ['Alcanza para', g * pos(v.r), 'num', 'km'], v.r > 0 && ['Cada 100 km', p / v.r * 100], ['Con 10 dólares entran', 10 / p, 'num', 'galones']], `Llenar ${n(g)} galones cuesta <strong>${$f(p * g)}</strong>.`, { ranking: { titulo: 'Precio del galón en tu zona', filas: COMB.map(([id, l]) => ({ id, l, v: D.gasolina[v.z][id] })).sort((a, b) => b.v - a.v), actual: v.q, nota: `Hasta el ${D.gasolinaHasta}.` } }); },
    claves: [/gasolina|combustible|diesel|tanque|galon/], desdeTexto: h => ({ q: /diesel/.test(h.texto) ? '2' : /superior|especial/.test(h.texto) ? '0' : undefined, g: /galon/.test(h.texto) ? h.montos[0] : undefined })
  });

  H({
    id: 'costo-viaje', prioridad: 14, titulo: 'Costo de un viaje en carro', tituloCorto: 'Costo de un viaje', corto: 'Gasolina ida y vuelta entre todos.',
    desc: 'Calcula cuánto gastas de combustible en un viaje de ida y vuelta y cuánto pone cada persona.',
    fuentes: [F.gasolina], ayuda: `${REF} De San Salvador a Santa Ana hay cerca de 65 kilómetros, y a San Miguel, 138.`,
    campos: [num('k', 'Kilómetros de ida', 65, 'km'), num('r', 'Rendimiento', 40, 'km por galón'), op('q', 'Combustible', '1', COMB), din('p', 'Parqueo y otros', 5), num('n', 'Personas', 4)],
    calcular(v) { if (!(v.k > 0 && v.r > 0)) return error('Completa los kilómetros y el rendimiento.'); const c = v.k * 2 / v.r * galon(v), t = c + pos(v.p), x = Math.max(1, entero(v.n)); return salida('Ida y vuelta', t, [['Combustible', c], ['Galones', v.k * 2 / v.r, 'num'], x > 1 && ['Cada persona', t / x]], `El viaje cuesta <strong>${$f(t)}</strong>${x > 1 ? `, ${$f(t / x)} por persona` : ''}.`); },
    claves: [/viaje/], desdeTexto: h => ({ k: km(h) })
  });

  H({
    id: 'costo-del-carro', prioridad: 15, titulo: 'Cuánto cuesta tener carro por mes', tituloCorto: 'Costo de tener carro', corto: 'Gasolina, taller, refrenda y desgaste.',
    desc: 'Suma combustible, mantenimiento, refrenda, parqueo y lo que pierde de valor tu carro cada mes.',
    fuentes: [F.gasolina, F.refrenda], ayuda: `${REF} El carro pierde valor aunque no lo uses: 10% por año es una referencia para uno usado. Suma el seguro si tienes.`,
    campos: [num('k', 'Kilómetros por mes', 900, 'km'), num('r', 'Rendimiento', 38, 'km por galón'), din('v', 'Valor del carro', 7000), din('m', 'Taller, aceite y llantas por año', 450), din('f', 'Refrenda y otros trámites por año', 45), din('p', 'Parqueo, lavado y seguro por mes', 25)],
    calcular(v) { if (!(v.k > 0 && v.r > 0)) return error('Completa los kilómetros y el rendimiento.'); const g = v.k / v.r * D.gasolina.central[1], w = pos(v.v) * 0.1 / 12, o = (pos(v.m) + pos(v.f)) / 12 + pos(v.p), t = g + w + o; return salida('Te cuesta por mes', t, [['Gasolina', g], ['Taller, trámites y parqueo', o], ['Valor que pierde', w], ['Cada kilómetro', t / v.k], ['Por año', t * 12]], `Tener carro te cuesta cerca de <strong>${$f(t)}</strong> por mes.`, { barra: [['Gasolina', g, COR.b], ['Taller y trámites', o, COR.a], ['Valor que pierde', w, COR.c]] }); },
    claves: [/(tener|mantener).*(carro|moto)/], desdeTexto: h => ({ k: km(h) })
  });

  H({
    id: 'refrenda-de-vehiculo', prioridad: 13, titulo: 'Refrenda de la tarjeta de circulación', tituloCorto: 'Refrenda del vehículo', corto: 'Cada año, en el mes de tu cumpleaños.',
    desc: 'Calcula cuánto pagas por la refrenda de tu vehículo, con la multa si tienes años vencidos.',
    fuentes: [F.refrenda], ayuda: 'Se paga cada año, en el mes de cumpleaños del dueño. Hay un cobro por el servicio de 17.43 dólares y un derecho según el vehículo: 5.71 para motos, y para carros particulares va de 11.43 a 285.71 según el valor. Mira tu derecho en el recibo del año pasado. Por cada año vencido se suman 5.71 de multa y el pago atrasado. Circular con la tarjeta vencida cuesta 50 dólares.',
    campos: [op('q', 'Vehículo', '11.43', [['11.43', 'Carro particular'], ['5.71', 'Moto']]), din('x', 'Tu derecho, si es otro', 0), num('y', 'Años vencidos', 0, 'años')],
    calcular(v) { const d = v.x > 0 ? v.x : +v.q, y = entero(v.y), a = 17.43 + d, m = y * 5.71; return salida('Pagas', a * (1 + y) + m, [['Servicio', 17.43], ['Derecho', d], y && ['Años atrasados', a * y], y && ['Multa', m]], [`La refrenda cuesta <strong>${$f(a * (1 + y) + m)}</strong>.`, 'Con multas de tránsito pendientes no te la entregan.']); },
    claves: [/refrenda|tarjeta de circulacion/], desdeTexto: h => ({ q: /moto/.test(h.texto) ? '5.71' : undefined, y: h.anios })
  });

  H({
    id: 'traspaso-de-vehiculo', prioridad: 14, titulo: 'Traspaso de un vehículo usado', tituloCorto: 'Traspaso de vehículo', corto: 'Trámite, abogado y experticia.',
    desc: 'Calcula cuánto cuesta poner a tu nombre un carro o una moto usada en El Salvador.',
    fuentes: [F.traspaso], ayuda: 'El trámite cuesta 34.59 dólares, y el abogado que hace la compraventa suele cobrar entre 30 y 80. Hay 15 días hábiles para hacerlo: después se suma una multa de 11.43. Antes de pagar revisa que no tenga multas, deudas ni prenda.',
    campos: [din('m', 'Precio del vehículo', 5000), din('a', 'Abogado', 50), din('e', 'Experticia y otros', 20), siNo('t', '¿Pasaron los 15 días hábiles?')],
    calcular(v) { const x = v.t === 'si' ? 11.43 : 0, t = 34.59 + pos(v.a) + pos(v.e) + x; return salida('Pagas por el traspaso', t, [['Trámite', 34.59], ['Abogado', pos(v.a)], ['Experticia y otros', pos(v.e)], x && ['Multa por atraso', x], v.m > 0 && ['El vehículo te sale en', v.m + t]], `Suma <strong>${$f(t)}</strong> al precio. Hazlo enseguida: mientras tanto las multas siguen a nombre del dueño anterior.`); },
    claves: [/traspas|comprar.*(carro|moto) usad/], desdeTexto: h => ({ m: primero(h) })
  });

  const MULTAS = { cel: ['Usar el celular al manejar', 150], vel: ['Exceso de velocidad', 150], roja: ['Pasar un semáforo en rojo', 150], alc: ['Manejar con alcohol', 150], cin: ['No usar el cinturón', 100], g: ['Otra falta grave', 100], cir: ['Circular con la tarjeta vencida', 50], l: ['Falta leve', 50] };
  H({
    id: 'multas-de-transito', prioridad: 12, titulo: 'Multas de tránsito en El Salvador', tituloCorto: 'Multas de tránsito', corto: '50, 100 o 150 dólares.',
    desc: 'Mira cuánto cuesta cada multa de tránsito y suma las que tienes pendientes.',
    fuentes: [F.multas], ayuda: 'Las faltas leves cuestan 50 dólares, las graves 100 y las muy graves 150. Manejar con alcohol trae además detención y otras sanciones. Consulta tus multas con tu número de licencia o de placa en la página de Sertracen antes de pagar. Con multas pendientes no puedes refrendar.',
    campos: [op('q', 'Falta', 'cel', Object.entries(MULTAS).map(([k, x]) => [k, x[0]])), num('k', 'Cuántas', 1), din('o', 'Otras multas que debes', 0)],
    calcular(v) { const x = MULTAS[v.q][1], t = x * entero(v.k) + pos(v.o); return salida('Debes', t, [['Cada una', x], ['En días de salario mínimo', t / D.sm.comercio[2], 'num']], [`${MULTAS[v.q][0]}: <strong>${$f(x)}</strong>.`, v.q === 'alc' ? 'También puedes quedar detenido y perder la licencia.' : '']); },
    claves: [/multa/], desdeTexto: h => ({ q: /celular|telefono/.test(h.texto) ? 'cel' : /velocidad/.test(h.texto) ? 'vel' : /semaforo|rojo/.test(h.texto) ? 'roja' : /alcohol|ebri/.test(h.texto) ? 'alc' : /cinturon/.test(h.texto) ? 'cin' : undefined })
  });

  H({
    id: 'canasta-basica', prioridad: 11, titulo: 'Canasta básica: cuánto cuesta para tu familia', tituloCorto: 'Canasta básica', corto: 'En la ciudad y en el campo.',
    desc: 'Calcula cuánto cuesta la canasta básica de alimentos para tu familia y qué parte de tu ingreso se lleva.',
    fuentes: [F.canasta, F.canastaR], ayuda: `En la ciudad costaba ${$f(D.canasta.urbana[0])} en noviembre de 2026 para un hogar de 3.73 personas, y en el campo ${$f(D.canasta.rural[0])} en octubre para uno de 4.26. Aquí la llevamos a tu cantidad de personas. Solo cuenta alimentos: no incluye casa, luz, transporte ni ropa. La oficial tiene pocos productos, así que una compra normal suele costar más.`,
    campos: [op('q', 'Dónde vives', 'urbana', [['urbana', 'Ciudad'], ['rural', 'Campo']]), num('k', 'Personas en casa', 4), din('m', 'Ingreso del hogar por mes', 700)],
    calcular(v) { const k = entero(v.k), [x, p, mes] = D.canasta[v.q]; if (!k) return error('Escribe cuántos son.'); const t = x / p * k; return salida('Alimentos por mes', t, [['Por persona y por día', x / p / 30], ['Parte de tu ingreso', v.m > 0 ? t / v.m * 100 : 0, 'pct'], v.m > 0 && ['Queda para lo demás', v.m - t], ['Parte de un salario mínimo de comercio', t / D.sm.comercio[1] * 100, 'pct']], `Para ${k} personas son <strong>${$f(t)}</strong> por mes, con precios de ${mes} de 2026.`); },
    claves: [/canasta|comida|alimentos/], desdeTexto: h => ({ q: /campo|rural/.test(h.texto) ? 'rural' : 'urbana' })
  });

  H({
    id: 'gastos-compra-casa', prioridad: 13, titulo: 'Gastos al comprar una casa', tituloCorto: 'Gastos de compra', corto: 'Impuesto, registro y notario.',
    desc: 'Calcula los gastos de comprar una casa o un terreno además del precio: impuesto, inscripción en el CNR y notario.',
    fuentes: [F.casa, F.cnr], ayuda: `El impuesto de transferencia es 3% de lo que pasa de ${$f(D.bienesRaices)}. El CNR cobra 0.63 por cada 100 dólares, con un mínimo de 8.86. El notario suele cobrar entre 1% y 1.5%. Si hay crédito se inscribe también la hipoteca, y el banco puede sumar avalúo y comisión: pídelos por escrito.`,
    campos: [din('p', 'Precio', 60000), din('h', 'Crédito con hipoteca', 50000), pct('a', 'Notario', 1.25), din('o', 'Avalúo, certificaciones y otros', 200)],
    calcular(v) { if (!(v.p > 0)) return error('Escribe el precio.'); const reg = x => x > 0 ? Math.min(5400, Math.max(8.86, x * 0.0063)) : 0, i = pos(v.p - D.bienesRaices) * 0.03, c = reg(v.p) + reg(v.h), a = v.p * pos(v.a) / 100, t = i + c + a + pos(v.o); return salida('Gastos además del precio', t, [['Impuesto de transferencia', i], ['Inscripción en el CNR', c], ['Notario', a], ['Otros', pos(v.o)], ['Con la prima necesitas', pos(v.p - pos(v.h)) + t], ['Sobre el precio', t / v.p * 100, 'pct']], `Además de la prima, guarda <strong>${$f(t)}</strong>.`); },
    claves: [/gastos.*(compra|casa|escritura)|escritura|\bcnr\b/], desdeTexto: h => ({ p: primero(h) })
  });

  H({
    id: 'alquilar-o-comprar', prioridad: 15, titulo: 'Alquilar o comprar casa', tituloCorto: 'Alquilar o comprar', corto: 'Qué te deja mejor en unos años.',
    desc: 'Compara seguir alquilando y ahorrar la prima con comprar una casa con crédito.',
    fuentes: [F.fsv, F.casa], ayuda: 'Si compras: pagas prima, gastos, cuota y mantenimiento, y te queda la casa menos lo que debes. Si alquilas: ahorras la prima y la diferencia de cada mes. Nadie sabe cuánto valdrán las casas, así que prueba varios porcentajes.',
    campos: [din('p', 'Precio de la casa', 60000), din('a', 'Alquiler de una parecida', 300), num('y', 'Años que te quedarías', 10, 'años'), pct('t', 'Tasa del crédito a 25 años', 7), pct('s', 'Suba de la casa por año', 3), pct('q', 'Suba del alquiler por año', 3), pct('r', 'Lo que ganan tus ahorros por año', 3)],
    calcular(v) { const k = Math.min(300, entero(v.y * 12)); if (!(v.p > 0 && v.a > 0 && k)) return error('Completa el precio, el alquiler y los años.'); const m = v.p * 0.9, i = mensual(v.t), cu = pago(m, i, 300), c = cu + v.p * 0.01 / 12, g = Math.pow(1 + pos(v.r) / 100, 1 / 12) - 1; let x = v.p * 0.13, s = m, al = v.a, y = 0; for (let j = 0; j < k; j++) { if (j && j % 12 === 0) al *= 1 + pos(v.q) / 100; const d = c - al; x = x * (1 + g) + pos(d); y = y * (1 + g) + pos(-d); s = s * (1 + i) - cu; } const casa = v.p * Math.pow(1 + pos(v.s) / 100, k / 12) - pos(s) + y, z = casa >= x; return salida(z ? 'Comprar te deja más' : 'Alquilar te deja más', Math.abs(casa - x), [['Si compras, tendrías', casa], ['Si alquilas y ahorras', x], ['Cuota y mantenimiento', c], ['Alquiler del primer año', v.a]], `Con estos supuestos, en ${n(k / 12, 0)} años <strong>${z ? 'comprar' : 'alquilar'}</strong> te deja mejor. La cuenta usa una prima de 10% y 3% de gastos.`); },
    claves: [/alquilar o comprar|comprar o alquilar/], desdeTexto: h => ({ p: h.montos[0], a: h.montos[1] })
  });

  H({
    id: 'entrar-a-un-alquiler', prioridad: 16, titulo: 'Cuánto necesitas para alquilar una casa', tituloCorto: 'Entrar a un alquiler', corto: 'Depósito, primer mes y mudanza.',
    desc: 'Suma el depósito, el primer mes, el contrato, la mudanza y los servicios antes de alquilar.',
    fuentes: [F.canasta], ayuda: 'Lo más común es pagar un mes de depósito y el primer mes por adelantado, pero se negocia. Pide recibo, firma contrato y saca fotos del estado de la casa. Una guía es que el alquiler no pase de 30% del ingreso del hogar.',
    campos: [din('a', 'Alquiler por mes', 250), num('d', 'Meses de depósito', 1, 'meses'), din('l', 'Contrato y abogado', 25), din('m', 'Mudanza, luz y agua', 100)],
    calcular(v) { if (!(v.a > 0)) return error('Escribe el alquiler.'); const t = v.a * (1 + pos(v.d)) + pos(v.l) + pos(v.m); return salida('Necesitas', t, [['Depósito', v.a * pos(v.d)], ['Primer mes', v.a], ['Contrato y mudanza', pos(v.l) + pos(v.m)], ['Ingreso sugerido del hogar', v.a / 0.3]], `Ten <strong>${$f(t)}</strong> antes de firmar.`); },
    claves: [/alquil|mudar/], desdeTexto: h => ({ a: primero(h) })
  });

  H({
    id: 'aumento-de-alquiler', prioridad: 19, titulo: 'Aumento de alquiler', corto: 'Compáralo con la inflación.',
    desc: 'Mira qué porcentaje te suben el alquiler, cuánto pagas de más en el año y si pasa la inflación.',
    fuentes: [F.inflacion], ayuda: `Compara el aumento con la inflación anual, que fue de ${n(D.inflacion)}% en noviembre de 2026. Es un dato para conversar, no un límite legal. Lo que vale es lo que dice tu contrato, así que revisa si fija el aumento y cada cuánto.`,
    campos: [din('a', 'Alquiler actual', 250), din('b', 'Alquiler nuevo', 275)],
    calcular(v) { if (!(v.a > 0 && v.b > 0)) return error('Completa los dos montos.'); const p = (v.b / v.a - 1) * 100, x = v.a * (1 + D.inflacion / 100); return salida('Te suben', p, [['Pagas de más por mes', v.b - v.a], ['En el año', (v.b - v.a) * 12], ['Con la inflación sería', x]], p > D.inflacion ? `Es más que la inflación. Puedes proponer <strong>${$f(x)}</strong>.` : 'El aumento no pasa la inflación del último año.', { f: 'pct' }); },
    claves: [/(sub|aument).*alquiler|alquiler.*(sub|aument)/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });

  H({
    id: 'gastos-escolares', prioridad: 16, titulo: 'Cuánto cuesta el regreso a clases', tituloCorto: 'Regreso a clases', corto: 'Matrícula, colegiatura, útiles y uniforme.',
    desc: 'Suma los gastos del año escolar 2027 y mira cuánto necesitas en enero y cuánto por mes.',
    fuentes: [F.clases, F.q25, F.deducciones], ayuda: 'Las clases en las escuelas públicas empiezan el 25 de enero de 2027. En los colegios la fecha cambia. Si ganas más de 9,100 dólares por año, puedes restar hasta 800 de colegiaturas en tu declaración de renta: guarda las facturas.',
    campos: [num('k', 'Hijos', 1), din('m', 'Matrícula, por hijo', 80), din('c', 'Colegiatura por mes, por hijo', 60), din('u', 'Útiles y libros, por hijo', 60), din('z', 'Uniforme y zapatos, por hijo', 70), din('t', 'Transporte por mes, por hijo', 25)],
    calcular(v) { const k = entero(v.k); if (!k) return error('Escribe cuántos hijos.'); const e = k * (pos(v.m) + pos(v.u) + pos(v.z)), q = k * (pos(v.c) + pos(v.t)), t = e + q * 10; return salida('Cuesta en el año', t, [['Para empezar', e], ['Por mes', q], ['Repartido en 12 meses', t / 12], ['Días hasta el 25 de enero', pos(dias(new Date(), new Date(2027, 0, 25))), 'num']], `Necesitas <strong>${$f(e + q)}</strong> para empezar, con el primer mes incluido.`, { barra: [['Matrícula, útiles y uniforme', e, COR.a], ['Colegiatura y transporte', q * 10, COR.d]] }); },
    claves: [/escolar|colegio|utiles|clases|escuela/], desdeTexto: () => ({})
  });

  /* ---------- Trámites y fechas ---------- */
  const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const lista = l => `<ul>${l.map(([d, t]) => `<li><strong>${DIA[d.getDay()]} ${d.getDate()} de ${d.toLocaleDateString('es-SV', { month: 'long' })}</strong>: ${t}</li>`).join('')}</ul>`;
  T({
    id: 'asuetos', prioridad: 7, titulo: 'Asuetos 2027 en El Salvador', tituloCorto: 'Asuetos 2027', corto: 'Todos los días libres del año.',
    desc: 'Lista de los asuetos nacionales de 2027, con las fiestas agostinas, y cuántos días faltan para el próximo.',
    fuentes: [F.feriados, F.c190], ayuda: 'En El Salvador los asuetos no se cambian de día. El 3 y el 5 de agosto son solo para la ciudad de San Salvador: en los demás municipios se da el día principal de su fiesta patronal. El 17 de junio, Día del Padre, no es asueto para la empresa privada. El sector público tiene más días de vacación.',
    campos: [num('y', 'Año', 2027), siNo('s', '¿Trabajas en la ciudad de San Salvador?', 'si'), dt('h', 'Contar desde', '2027-01-04')],
    calcular(v) { const y = entero(v.y), h = parse(v.h); if (y < 2016 || y > 2100 || !h) return error('Revisa el año y la fecha.'); const l = feriados(y, v.s === 'si'), p = feriados(h.getFullYear(), v.s === 'si').concat(feriados(h.getFullYear() + 1, v.s === 'si')).find(x => x[0] >= h); return salida('Próximo asueto', fecha(p[0]), [['Es', p[1], 'texto'], ['Faltan', dias(h, p[0]), 'num', 'días'], [`Asuetos en ${y}`, l.length, 'num'], ['Caen de lunes a viernes', l.filter(x => x[0].getDay() % 6).length, 'num']], v.s === 'si' ? '' : 'Suma el día de la fiesta patronal de tu municipio.', { f: 'texto', html: lista(l) }); },
    claves: [/asueto|feriado|dias? libres?|semana santa|agostin/], desdeTexto: h => ({ y: h.montos.find(x => x > 2015 && x < 2101) })
  });

  T({
    id: 'fines-de-semana-largos', prioridad: 14, titulo: 'Fines de semana largos de 2027', tituloCorto: 'Fines de semana largos', corto: 'Qué días pedir para descansar más.',
    desc: 'Mira qué asuetos se juntan con el fin de semana en 2027 y cuántos días libres ganas pidiendo uno.',
    fuentes: [F.feriados], ayuda: 'Cuenta sábado y domingo como días libres. Si trabajas el sábado, resta ese día. Un asueto que cae martes o jueves deja un puente: pidiendo un día de vacación juntas cuatro.',
    campos: [num('y', 'Año', 2027), siNo('s', '¿Trabajas en la ciudad de San Salvador?', 'si')],
    calcular(v) {
      const y = entero(v.y); if (y < 2016 || y > 2100) return error('Revisa el año.'); const f = feriados(y, v.s === 'si'), set = new Set(f.map(x => +x[0])), libre = d => d.getDay() % 6 === 0 || set.has(+d), l = [], pu = [];
      for (const [d, t] of f) { if (d.getDay() % 6 === 0) continue; let a = d, b = d; while (libre(mas(a, -1))) a = mas(a, -1); while (libre(mas(b, 1))) b = mas(b, 1); const k = dias(a, b) + 1; if (k >= 3) { if (!l.some(x => +x[0] === +a)) l.push([a, `${t}, ${k} días seguidos`]); } else for (const p of [mas(a, -1), mas(b, 1)]) { if (!libre(mas(p, p < a ? -1 : 1)) || pu.some(x => +x[0] === +p)) continue; let x = p, z = p; while (libre(mas(x, -1))) x = mas(x, -1); while (libre(mas(z, 1))) z = mas(z, 1); pu.push([p, `pídelo y juntas ${dias(x, z) + 1} días con ${t}`]); } }
      return salida('Fines de semana largos', l.length, [['Puentes pidiendo un día', pu.length, 'num']], l.length ? `En ${y} hay <strong>${l.length}</strong> descansos de tres días o más.` : 'Ese año ningún asueto se junta solo con el fin de semana.', { f: 'num', html: `<h3>Descansos largos</h3>${lista(l)}<h3>Puentes</h3>${lista(pu)}` });
    },
    claves: [/puente|fin(es)? de semana largo/], desdeTexto: h => ({ y: h.montos.find(x => x > 2015 && x < 2101) })
  });

  T({
    id: 'dias-habiles', prioridad: 13, titulo: 'Calculadora de días hábiles', tituloCorto: 'Días hábiles', corto: 'Sin fines de semana ni asuetos.',
    desc: 'Cuenta los días hábiles entre dos fechas o suma días hábiles a una fecha, sin los asuetos de El Salvador.',
    fuentes: [F.feriados], ayuda: 'No cuenta sábados, domingos ni asuetos nacionales. Algunos plazos del Estado también paran en las vacaciones de Semana Santa, agosto y fin de año: confírmalo en la institución.',
    campos: [dt('a', 'Desde', '2027-01-04'), op('q', 'Quieres', 's', [['s', 'Sumar días hábiles'], ['c', 'Contar hasta otra fecha']]), num('k', 'Días a sumar', 15, 'días'), dt('b', 'Hasta, si cuentas', '2027-02-01')],
    calcular(v) { const a = parse(v.a), b = parse(v.b); if (!a) return error('Revisa la fecha.'); const ca = {}, h = d => { const y = d.getFullYear(); ca[y] = ca[y] || new Set(feriados(y, false).map(x => +x[0])); return d.getDay() % 6 !== 0 && !ca[y].has(+d); }; if (v.q === 's') { const k = Math.min(2000, entero(v.k)); let d = a, c = 0; while (c < k) { d = mas(d, 1); if (h(d)) c++; } return salida('Vence el', fecha(d), [['Cae', DIA[d.getDay()], 'texto'], ['Días corridos', dias(a, d), 'num']], `${k} días hábiles después es el <strong>${fecha(d)}</strong>. Se empieza a contar al día siguiente.`, { f: 'texto' }); } if (!b || b < a || dias(a, b) > 4000) return error('Revisa las fechas.'); let c = 0; for (let d = mas(a, 1); d <= b; d = mas(d, 1)) if (h(d)) c++; return salida('Días hábiles', c, [['Días corridos', dias(a, b), 'num']], `Hay <strong>${c}</strong> días hábiles, sin contar el primero.`, { f: 'num' }); },
    claves: [/dias habiles/], desdeTexto: h => ({ k: h.dias })
  });

  T({
    id: 'licencia-de-conducir', prioridad: 14, titulo: 'Renovar la licencia de conducir', tituloCorto: 'Licencia de conducir', corto: 'Costo y fecha para refrendarla.',
    desc: 'Calcula cuánto cuesta refrendar tu licencia de conducir y hasta cuándo te servirá la nueva.',
    fuentes: [F.licencia], ayuda: 'La refrenda para una persona adulta cuesta 52.82 dólares y dura cinco años. Se suma el examen de la vista, desde 3.39. Si ya venció hay un recargo de 5.71. Con multas pendientes no se puede renovar.',
    campos: [dt('a', 'Vence el', '2027-03-20'), dt('h', 'La vas a renovar el', '2027-03-01'), din('v', 'Examen de la vista', 3.39)],
    calcular(v) { const a = parse(v.a), h = parse(v.h); if (!a || !h) return error('Revisa las fechas.'); const t = h > a, x = 52.82 + pos(v.v) + (t ? 5.71 : 0); return salida('Pagas', x, [['Licencia', 52.82], ['Examen de la vista', pos(v.v)], t && ['Recargo por vencida', 5.71], ['Por año', x / 5]], t ? 'Ya está vencida: no manejes hasta renovarla.' : `Te quedan <strong>${dias(h, a)} días</strong> de vigencia.`); },
    claves: [/licencia de (conducir|manejar)|renovar.*licencia/]
  });

  T({
    id: 'dui-y-pasaporte', prioridad: 13, titulo: 'Cuánto cuestan el DUI y el pasaporte', tituloCorto: 'DUI y pasaporte', corto: 'Para ti y tu familia.',
    desc: 'Suma el costo de los DUI y pasaportes de tu familia en El Salvador o desde el exterior.',
    fuentes: [F.documentos], ayuda: 'El DUI cuesta 10.31 dólares en el país y 35 en el exterior. El pasaporte cuesta 25 dólares y dura seis años. En un consulado puede haber cobros distintos. La primera vez del DUI, al cumplir 18 años, es gratis en muchos casos: pregunta en el DUICENTRO.',
    campos: [num('d', 'DUI', 1), num('p', 'Pasaportes', 1), op('q', 'Trámite del DUI', '10.31', [['10.31', 'En El Salvador'], ['35', 'En el exterior']])],
    calcular(v) { const a = entero(v.d) * v.q, b = entero(v.p) * 25; if (!(a + b)) return error('Escribe cuántos documentos.'); return salida('Pagas', a + b, [['DUI', a], ['Pasaportes', b]], `En total son <strong>${$f(a + b)}</strong>.`); },
    claves: [/\bdui\b|pasaporte/], desdeTexto: () => ({})
  });
})();
