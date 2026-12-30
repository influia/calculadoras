/* Perú: casa, consumo, auto y trámites */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pe.util;
  const { $f, n, D, F, entero, pos, parse, mas, dias, fecha, habil, feriados, pago, mensual, error, salida, R, din, pct, dt, txt, num, op, siNo, COR, primero, notaUIT, notaRMV } = U;
  const H = d => R(Object.assign({ cat: 'hogar' }, d)), T = d => R(Object.assign({ cat: 'utiles' }, d));
  const F_LUZ = { t: 'Pliego tarifario BT5B de Lima', url: 'https://tramitesperu.com/calculadoras/recibo-luz/' }, F_FER = { t: 'Feriados nacionales de 2027', url: 'https://www.peru-retail.com/' }, F_SOAT = { t: 'SOAT: precios y coberturas', url: 'https://perugestiona.pe/transporte/soat-peru/' }, F_INEI = { t: 'INEI: pobreza y canasta 2025', url: 'https://conectacomunidad.org/observatorio/peru/' }, F_ALIM = { t: 'Pensión de alimentos: criterios y límites', url: 'https://lpderecho.pe/' };

  /* Energía de un recibo BT5B. Hasta 140 kWh los primeros 30 van a la tarifa baja; más de 140, todo a la alta */
  const energia = (k, e) => { const [, , a, b, c] = D.luz[e]; return k <= 30 ? k * a : k <= 140 ? 30 * a + (k - 30) * b : k * c; };
  const empresa = () => op('e', 'Empresa', 'pluz', Object.entries(D.luz).map(([k, x]) => [k, x[0]]));
  H({
    id: 'recibo-de-luz', prioridad: 9, titulo: 'Calculadora de recibo de luz', corto: 'Pluz y Luz del Sur, por kWh.',
    desc: 'Calcula tu recibo de luz en Lima con los kWh que consumes y la tarifa de Pluz o Luz del Sur.',
    fuentes: [F_LUZ], ayuda: 'Usa la tarifa residencial BT5B del 4 de noviembre de 2026, con IGV incluido. Hasta 140 kWh los primeros 30 se cobran más baratos. Si pasas de 140, todos los kWh van a la tarifa alta. El alumbrado público depende de tu consumo y tu distrito: cópialo de un recibo anterior. En otras regiones la tarifa es distinta.',
    campos: [num('k', 'Consumo del mes', 160, 'kWh'), empresa(), din('a', 'Alumbrado público y otros', 12, 'Míralo en tu último recibo.')],
    calcular(v) { if (!(v.k > 0)) return error('Escribe tu consumo.'); const x = energia(v.k, v.e), f = D.luz[v.e][1], t = x + f + pos(v.a), b = energia(140, v.e); return salida('Tu recibo', t, [['Energía', x], ['Cargo fijo', f], ['Alumbrado y otros', pos(v.a)], ['Precio medio por kWh', x / v.k]], [`Pagarías cerca de <strong>${$f(t)}</strong>.`, v.k > 140 ? `Si bajas a 140 kWh, la energía costaría ${$f(b)}: ahorras ${$f(x - b)} al mes.` : 'Mantente por debajo de 140 kWh para no pasar a la tarifa alta.']); },
    claves: [/(recibo|factura|cuenta).*luz|\bkwh\b|luz del sur|pluz|enel/], desdeTexto: h => ({ k: primero(h), e: /del sur/.test(h.texto) ? 'sur' : undefined })
  });
  const AP = [['ducha', 'Terma eléctrica', 1500], ['refri', 'Refrigeradora', 60], ['tv', 'Televisor', 90], ['lava', 'Lavadora', 500], ['aire', 'Aire acondicionado', 1200], ['vent', 'Ventilador', 60], ['plancha', 'Plancha', 1000], ['micro', 'Microondas', 1200], ['pc', 'Computadora', 200], ['foco', 'Foco LED', 9], ['otro', 'Otro (escribe la potencia)', 0]];
  H({
    id: 'consumo-de-aparatos', prioridad: 11, titulo: 'Cuánta luz gasta cada aparato', corto: 'Terma, aire, refrigeradora y más.',
    desc: 'Calcula cuánto gasta al mes en luz un aparato de tu casa en Perú, según su potencia y las horas de uso.',
    fuentes: [F_LUZ], ayuda: 'Multiplica la potencia por las horas y los días. Las potencias son valores comunes: la exacta está en la etiqueta del aparato. En la refrigeradora usamos el promedio de las 24 horas, porque el motor prende y apaga. El precio es el de la tarifa alta de Pluz, la que paga cada kWh extra en casas que consumen más de 140.',
    campos: [op('a', 'Aparato', 'ducha', AP.map(x => [x[0], x[1]])), num('w', 'Potencia, si la sabes', 0, 'watts', 'Deja 0 para usar la común.'), num('h', 'Horas por día', 1, 'horas'), num('d', 'Días al mes', 30, 'días'), num('k', 'Cantidad', 1), num('p', 'Precio del kWh', D.luz.pluz[4], 'soles')],
    calcular(v) { const w = pos(v.w) || AP.find(x => x[0] === v.a)[2]; if (!w) return error('Escribe la potencia del aparato.'); const k = w / 1000 * pos(v.h) * pos(v.d) * Math.max(1, entero(v.k)); return salida('Gasta al mes', k * pos(v.p), [['Consumo', k, 'num', 'kWh'], ['Al año', k * pos(v.p) * 12], ['Una hora de uso', w / 1000 * pos(v.p)]], `Gasta ${n(k, 1)} kWh al mes: <strong>${$f(k * pos(v.p))}</strong>.`); },
    claves: [/(gasta|consume|consumo).*(luz|terma|aire|refri|aparato|foco)|terma/], desdeTexto: h => ({ a: /aire/.test(h.texto) ? 'aire' : /refri/.test(h.texto) ? 'refri' : undefined })
  });
  H({
    id: 'balon-de-gas', prioridad: 10, titulo: 'Balón de gas o gas natural', corto: 'Cuánto dura y cuánto cuesta al mes.',
    desc: 'Calcula cuánto gastas al mes en balones de gas en Perú, cuánto te dura cada uno y si conviene el gas natural.',
    fuentes: [F.combustible], ayuda: `Un balón trae 10 kg. En Lima costaba cerca de ${$f(D.balon)} el 28 de diciembre de 2026. Un kilo de GLP rinde como 1.3 m³ de gas natural, aproximadamente. El precio del metro cúbico está en el recibo de tu distribuidora; escribe el tuyo con cargos incluidos. El vale FISE descuenta un monto a los hogares que cumplen los requisitos.`,
    campos: [din('p', 'Precio del balón de 10 kg', D.balon), num('d', 'Días que te dura', 30, 'días'), din('f', 'Vale FISE al mes', 0), din('g', 'Precio del m³ de gas natural', 1.8), din('c', 'Cargo fijo del gas natural', 4)],
    calcular(v) { if (!(v.p > 0 && v.d > 0)) return error('Completa precio y duración.'); const k = 10 / v.d * 30, m = Math.max(0, v.p / v.d * 30 - pos(v.f)), g = k * 1.3 * pos(v.g) + pos(v.c); return salida('Gastas al mes', m, [['Kilos al mes', k, 'num', 'kg'], ['Al año', m * 12], ['Lo mismo con gas natural', g], [m > g ? 'Ahorrarías por mes' : 'El balón sale menos por', Math.abs(m - g)]], `Tu gas cuesta <strong>${$f(m)}</strong> al mes. Con gas natural serían unos ${$f(g)}, sin contar la instalación.`); },
    claves: [/balon|gas natural|\bfise\b/], desdeTexto: h => ({ p: primero(h) })
  });
  const RUTAS = [['0', 'Escribo los kilómetros', 0], ['ica', 'Lima a Ica', 305], ['hyo', 'Lima a Huancayo', 305], ['hrz', 'Lima a Huaraz', 405], ['tru', 'Lima a Trujillo', 560], ['cix', 'Lima a Chiclayo', 770], ['piu', 'Lima a Piura', 980], ['aqp', 'Lima a Arequipa', 1010], ['cus', 'Lima a Cusco', 1105]];
  H({
    id: 'costo-de-viaje', prioridad: 10, titulo: 'Cuánto cuesta un viaje en auto', corto: 'Combustible y peajes desde Lima.',
    desc: 'Calcula el combustible y los peajes de un viaje en auto por Perú, y cuánto pone cada persona.',
    fuentes: [F.combustible], ayuda: `Las distancias por carretera desde Lima son aproximadas: confírmalas en un mapa antes de salir. Precios de Lima del 28 de diciembre de 2026: regular ${$f(D.gasolina)}, premium ${$f(D.premium)}, diésel ${$f(D.diesel)} y GLP ${$f(D.glp)} por galón. Fuera de Lima suelen cambiar.`,
    campos: [op('r', 'Viaje', 'tru', RUTAS.map(x => [x[0], x[1]])), num('km', 'Kilómetros de ida, si los escribes', 0, 'km'), num('g', 'Rinde tu auto', 40, 'km por galón'), din('p', 'Precio del galón', D.gasolina), din('t', 'Peajes de ida', 60), op('v', 'Tramo', '2', [['1', 'Solo ida'], ['2', 'Ida y vuelta']]), num('k', 'Personas', 3)],
    calcular(v) { const km = (pos(v.km) || RUTAS.find(x => x[0] === v.r)[2]) * v.v; if (!km || !(v.g > 0)) return error('Elige un viaje o escribe los kilómetros.'); const c = km / v.g * pos(v.p), t = pos(v.t) * v.v, k = Math.max(1, entero(v.k)); return salida('Costo del viaje', c + t, [['Kilómetros', km, 'entero'], ['Galones', km / v.g, 'num'], ['Combustible', c], ['Peajes', t], ['Por persona', (c + t) / k]], `El viaje cuesta <strong>${$f(c + t)}</strong>, ${$f((c + t) / k)} por persona.`); },
    claves: [/viaje|peaje|ir (de|a) /], desdeTexto: h => { const r = [['ica', 'ica'], ['huancayo', 'hyo'], ['huaraz', 'hrz'], ['trujillo', 'tru'], ['chiclayo', 'cix'], ['piura', 'piu'], ['arequipa', 'aqp'], ['cusco', 'cus']].find(x => new RegExp('\\b' + x[0] + '\\b').test(h.texto)); return r ? { r: r[1] } : {}; }
  });
  H({
    id: 'glp-o-gasolina', prioridad: 9, titulo: '¿Conviene pasar el auto a GLP?', corto: 'En cuántos meses recuperas la conversión.',
    desc: 'Calcula cuánto ahorras al convertir tu auto a GLP en Perú y en cuánto tiempo recuperas la inversión.',
    fuentes: [F.combustible], ayuda: `Con GLP el auto rinde cerca de 15% menos por galón. Usa precios de Lima del 28 de diciembre de 2026. Suma la revisión anual y el cambio de filtros. La conversión tiene que hacerse en un taller autorizado para que pase la revisión técnica.`,
    campos: [num('km', 'Kilómetros al mes', 2000, 'km'), num('r', 'Rinde con gasolina', 40, 'km por galón'), din('a', 'Precio de la gasolina', D.gasolina), din('b', 'Precio del GLP', D.glp), din('c', 'Costo de la conversión', 3500), din('m', 'Mantenimiento extra al año', 300)],
    calcular(v) { if (!(v.km > 0 && v.r > 0)) return error('Completa kilómetros y rendimiento.'); const a = v.km / v.r * pos(v.a), b = v.km / (v.r * 0.85) * pos(v.b) + pos(v.m) / 12, s = a - b; return salida('Ahorras al mes', s, [['Gasolina al mes', a], ['GLP al mes, con mantenimiento', b], s > 0 && ['Recuperas la conversión en', pos(v.c) / s, 'num', 'meses'], ['Ahorro en 3 años', s * 36 - pos(v.c)]], s > 0 ? `Ahorras <strong>${$f(s)}</strong> al mes y recuperas la conversión en ${n(pos(v.c) / s, 1)} meses.` : 'Con estos precios no conviene convertirlo.'); },
    claves: [/\bglp\b|\bgnv\b|gas.*(auto|carro)/], desdeTexto: h => ({ km: primero(h) })
  });
  H({
    id: 'costo-auto', prioridad: 10, titulo: 'Cuánto cuesta mantener un auto', corto: 'SOAT, impuesto, combustible y taller.',
    desc: 'Suma todos los gastos de tener un auto en Perú: combustible, SOAT, impuesto vehicular, revisión técnica, taller y pérdida de valor.',
    fuentes: [F.combustible, F_SOAT], ayuda: 'El impuesto vehicular se paga solo los tres primeros años: pon 0 si el tuyo ya pasó. La revisión técnica se exige según la antigüedad del auto. La pérdida de valor es la que más pesa y la que menos se ve.',
    campos: [din('p', 'Valor del auto', 55000), num('km', 'Kilómetros al mes', 1000, 'km'), num('r', 'Rinde', 40, 'km por galón'), din('g', 'Precio del galón', D.gasolina), din('s', 'SOAT y seguro al año', 1800), din('i', 'Impuesto y revisión técnica al año', 600), din('m', 'Mantenimiento al año', 1500), din('c', 'Cochera y lavado al mes', 150), pct('d', 'Pérdida de valor al año', 10)],
    calcular(v) { if (!(v.r > 0)) return error('Escribe cuánto rinde.'); const f = [['Combustible', pos(v.km) / v.r * pos(v.g), COR.a], ['SOAT y seguro', pos(v.s) / 12, COR.b], ['Impuesto y revisión', pos(v.i) / 12, COR.e], ['Mantenimiento', pos(v.m) / 12, COR.d], ['Cochera y lavado', pos(v.c), '#a5d6a0'], ['Pérdida de valor', pos(v.p) * pos(v.d) / 1200, COR.c]], t = f.reduce((a, b) => a + b[1], 0); return salida('Cuesta al mes', t, [...f.map(x => [x[0], x[1]]), v.km > 0 && ['Por kilómetro', t / v.km], ['Al año', t * 12]], `Tu auto cuesta <strong>${$f(t)}</strong> al mes${v.km > 0 ? `, ${$f(t / v.km)} por kilómetro` : ''}.`, { barra: f }); },
    claves: [/(mantener|cuesta|costo).*(auto|carro)/], desdeTexto: h => ({ p: primero(h) })
  });

  H({
    id: 'entrada-alquiler', prioridad: 9, titulo: 'Cuánto necesitas para alquilar', corto: 'Garantía, adelanto y mudanza.',
    desc: 'Calcula cuánto dinero necesitas para entrar a un departamento en alquiler en Perú: garantía, adelanto, comisión y mudanza.',
    fuentes: [{ t: 'Decreto Legislativo 1177: arrendamiento de vivienda', url: 'https://www.gob.pe/vivienda' }], ayuda: 'Lo más común es pedir dos meses de garantía y uno de adelanto. La garantía se devuelve al terminar, si no hay daños ni deudas: pide que el contrato lo diga. La comisión de la inmobiliaria la paga casi siempre el dueño, pero confírmalo. Como referencia, el alquiler no debería pasar de 30% de tu ingreso.',
    campos: [din('a', 'Alquiler mensual', 1500), num('g', 'Meses de garantía', 2, 'meses'), num('d', 'Meses de adelanto', 1, 'meses'), din('c', 'Comisión que pagas tú', 0), din('m', 'Mudanza y arreglos', 400), din('i', 'Ingreso neto del hogar', 5000)],
    calcular(v) { if (!(v.a > 0)) return error('Escribe el alquiler.'); const g = v.a * pos(v.g), d = v.a * pos(v.d), t = g + d + pos(v.c) + pos(v.m), p = v.i > 0 ? v.a / v.i * 100 : 0; return salida('Necesitas para entrar', t, [['Garantía', g], ['Adelanto', d], ['Comisión', pos(v.c)], ['Mudanza y arreglos', pos(v.m)], p && ['Parte de tu ingreso', p, 'pct']], [`Junta <strong>${$f(t)}</strong> antes de firmar.`, p > 30 ? `El alquiler se lleva ${n(p, 1)}% de tu ingreso: más de lo recomendado.` : '']); },
    claves: [/(entrar|garantia|adelanto).*alquil|alquil.*(garantia|necesito|adelanto)|alquilar/], desdeTexto: h => ({ a: primero(h) })
  });
  H({
    id: 'comprar-o-alquilar', prioridad: 11, titulo: '¿Comprar o alquilar vivienda?', corto: 'Compara tu patrimonio al final.',
    desc: 'Compara comprar una vivienda con crédito hipotecario contra alquilar e invertir la diferencia en Perú.',
    fuentes: [{ t: 'Tasas de crédito hipotecario', url: 'https://eximiahaus.pe/' }], ayuda: 'Quien compra termina con la casa menos la deuda. Quien alquila invierte la inicial y lo que ahorra cada mes frente a la cuota y los gastos de dueño. El resultado depende mucho de cuánto suban las casas y los alquileres: prueba varios escenarios. Los gastos de compra se estiman en 3% y los de dueño en 1% al año.',
    campos: [din('p', 'Precio de la vivienda', 350000), pct('i', 'Cuota inicial', 20), pct('t', 'TEA del crédito', D.hipoteca), din('a', 'Alquiler de una igual', 1700), num('y', 'Años', 10, 'años'), pct('s', 'Suben las casas al año', 3), pct('r', 'Gana tu inversión al año', 6)],
    calcular(v) { const k = entero(v.y) * 12; if (!(v.p > 0 && v.a > 0) || !k) return error('Completa los datos.'); const m = v.p * (1 - Math.min(99, pos(v.i)) / 100), i = mensual(pos(v.t)) + 0.0003, N = 240, q = pago(m, i, N), saldo = k >= N ? 0 : m * Math.pow(1 + i, k) - q * (Math.pow(1 + i, k) - 1) / i, r = mensual(pos(v.r)); let inv = v.p - m + v.p * 0.03; for (let j = 0; j < k; j++) inv = inv * (1 + r) + (j < N ? q : 0) + v.p * 0.01 / 12 - v.a * Math.pow(1 + pos(v.s) / 100, Math.floor(j / 12)); const casa = v.p * Math.pow(1 + pos(v.s) / 100, k / 12) - saldo; return salida(casa > inv ? 'Ganas más comprando' : 'Ganas más alquilando', Math.abs(casa - inv), [['Cuota del crédito a 20 años', q], ['Valor de tu casa menos la deuda', casa], ['Ahorro si alquilas', inv]], `En ${k / 12} años te conviene <strong>${casa > inv ? 'comprar' : 'alquilar e invertir'}</strong>, con estos supuestos.`); },
    claves: [/comprar o alquilar|alquilar o comprar/], desdeTexto: h => ({ p: primero(h), a: h.montos[1] })
  });
  H({
    id: 'gastos-compra-casa', prioridad: 9, titulo: 'Gastos al comprar una casa', corto: 'Alcabala, notaría, registros y tasación.',
    desc: 'Calcula cuánto dinero necesitas además del precio para comprar una casa o departamento en Perú.',
    fuentes: [F.inmueble, F.uit], ayuda: `La alcabala es 3% de lo que pase de 10 UIT. Registros Públicos cobra cerca de 3 por mil del precio más un derecho fijo, y la notaría entre 0.5% y 1%, según la oficina: pide presupuesto. El banco cobra la tasación y el estudio de títulos. ${notaUIT}`,
    campos: [din('p', 'Precio', 350000), siNo('n', '¿Es primera venta de constructora?'), din('t', 'Valor del terreno', 90000, 'Solo si compras a la constructora.'), pct('o', 'Notaría', 0.7), siNo('h', '¿Con crédito hipotecario?', 'si'), din('b', 'Tasación y estudio de títulos', 700)],
    calcular(v) { if (!(v.p > 0)) return error('Escribe el precio.'); const a = Math.max(0, (v.n === 'si' ? pos(v.t) : v.p) - 10 * D.uit) * 0.03, r = v.p * 0.003 * (v.h === 'si' ? 1.5 : 1), o = v.p * pos(v.o) / 100, b = v.h === 'si' ? pos(v.b) : 0, t = a + r + o + b; return salida('Gastos aparte del precio', t, [['Alcabala', a], ['Notaría', o], ['Registros Públicos, estimado', r], ['Tasación y títulos', b], ['Sobre el precio', t / v.p * 100, 'pct']], `Aparta <strong>${$f(t)}</strong> además de la cuota inicial.`, { barra: [['Alcabala', a, COR.b], ['Notaría', o, COR.a], ['Registros', r, COR.d], ['Banco', b, COR.c]].filter(x => x[1]) }); },
    claves: [/gastos.*(comprar|compra).*(casa|departamento)|notaria/], desdeTexto: h => ({ p: primero(h) })
  });

  T({
    id: 'pension-de-alimentos', prioridad: 9, titulo: 'Pensión de alimentos', corto: 'Una referencia y el límite de 60%.',
    desc: 'Estima una pensión de alimentos en Perú con los ingresos del padre o la madre y los gastos del hijo, y mira el límite legal.',
    fuentes: [F_ALIM], ayuda: 'No hay una tabla fija: el juez mira las necesidades del hijo y las posibilidades de quien paga. El máximo que se puede embargar es 60% de los ingresos por todos los hijos juntos. Esta calculadora reparte los gastos del hijo según lo que gana cada uno, que es una forma razonable de llegar a un acuerdo. Las gratificaciones y utilidades también suelen incluirse.',
    campos: [din('a', 'Ingreso neto de quien paga', 3000), din('b', 'Ingreso neto de quien vive con el hijo', 1500), din('g', 'Gastos del hijo al mes', 1200, 'Comida, colegio, salud, ropa y vivienda.'), num('k', 'Hijos', 1), din('o', 'Otras pensiones que ya paga', 0)],
    calcular(v) { if (!(v.a > 0 && v.g > 0)) return error('Completa ingresos y gastos.'); const k = Math.max(1, entero(v.k)), p = v.a / (v.a + pos(v.b)), t = v.g * k * p, mx = Math.max(0, v.a * 0.6 - pos(v.o)), x = Math.min(t, mx); return salida('Referencia de pensión al mes', x, [['Le toca aportar', p * 100, 'pct'], ['Por cada hijo', x / k], ['Límite de 60%', mx], ['Sobre su ingreso', x / v.a * 100, 'pct']], [`Una pensión proporcional sería de <strong>${$f(x)}</strong>.`, t > mx ? 'Los gastos pasan el límite legal, así que se muestra el máximo.' : '', 'Es una referencia para conversar, no lo que fijará el juez.']); },
    claves: [/aliment|pension.*(hij|mama|papa)/], desdeTexto: h => ({ a: primero(h), k: h.hijos || undefined })
  });

  const digitoDNI = s => { const P = [3, 2, 7, 6, 5, 4, 3, 2], r = 11 - s.split('').reduce((a, c, i) => a + c * P[i], 0) % 11; return [6, 7, 8, 9, 0, 1, 1, 2, 3, 4, 5][r === 11 ? 0 : r]; };
  const digitoRUC = s => { const P = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2], r = 11 - s.split('').reduce((a, c, i) => a + c * P[i], 0) % 11; return r === 10 ? 0 : r === 11 ? 1 : r; };
  T({
    id: 'digito-verificador-dni', prioridad: 11, titulo: 'Dígito verificador del DNI', corto: 'El número que va después del guion.',
    desc: 'Calcula el dígito verificador de un DNI peruano y el RUC que le corresponde a esa persona.',
    fuentes: [{ t: 'RENIEC: el DNI', url: 'https://www.gob.pe/reniec' }], ayuda: 'El dígito sale de una cuenta con los ocho números del DNI y sirve para detectar errores al escribirlo. No consultamos ninguna base de datos ni guardamos lo que escribes. El RUC de una persona natural es 10, su DNI y un dígito propio. Que exista el número no quiere decir que la persona tenga RUC activo.',
    campos: [txt('d', 'DNI, 8 números', '12345678')],
    calcular(v) { const s = String(v.d || '').replace(/\D/g, '').slice(0, 8); if (s.length !== 8) return error('El DNI tiene ocho números.'); const k = digitoDNI(s); return salida('DNI con dígito', `${s}-${k}`, [['Dígito verificador', String(k), 'texto'], ['RUC de persona natural', `10${s}${digitoRUC('10' + s)}`, 'texto']], `El dígito verificador es <strong>${k}</strong>. Compáralo con el que aparece después del guion en el documento.`, { f: 'texto' }); },
    claves: [/\bdni\b|digito verificador/], desdeTexto: h => { const m = /\b(\d{8})\b/.exec(h.texto); return m ? { d: m[1] } : {}; }
  });
  T({
    id: 'validar-ruc', prioridad: 11, titulo: 'Validar un RUC', corto: 'Revisa si está bien escrito.',
    desc: 'Revisa si un RUC peruano está bien escrito con su dígito verificador y a qué tipo de contribuyente corresponde.',
    fuentes: [{ t: 'SUNAT: consulta RUC', url: 'https://e-consultaruc.sunat.gob.pe/' }], ayuda: 'El RUC tiene 11 números y el último se calcula con los otros diez. Empieza en 10 para personas, en 20 para empresas, y en 15 o 17 para otros casos. Si el dígito no coincide, hay un número mal escrito. Para saber si está activo y habido, usa la consulta de SUNAT.',
    campos: [txt('r', 'RUC', '20131312955')],
    calcular(v) { const s = String(v.r || '').replace(/\D/g, ''); if (s.length !== 11) return error('El RUC tiene 11 números.'); const k = digitoRUC(s.slice(0, 10)), t = { 10: 'Persona natural', 15: 'Persona natural sin DNI', 17: 'Persona natural sin DNI', 20: 'Empresa o entidad' }[s.slice(0, 2)], ok = k === +s[10] && t; return salida('El RUC está', ok ? 'Bien escrito' : 'Mal escrito', [['Tipo', t || 'No existe ese comienzo', 'texto'], ['Dígito que corresponde', String(k), 'texto'], s.startsWith('10') && ['DNI', s.slice(2, 10), 'texto']], ok ? 'El número es <strong>correcto</strong>. Eso no confirma que esté activo.' : 'El dígito final <strong>no coincide</strong>: revisa que no haya un número cambiado.', { f: 'texto' }); },
    claves: [/\bruc\b/], desdeTexto: h => { const m = /\b(\d{11})\b/.exec(h.texto); return m ? { r: m[1] } : {}; }
  });

  R({
    id: 'dias-habiles', cat: 'fechas', prioridad: 10, titulo: 'Días hábiles en Perú', corto: 'Cuenta sin sábados, domingos ni feriados.',
    desc: 'Cuenta los días hábiles entre dos fechas en Perú o calcula en qué fecha vence un plazo, con los feriados nacionales.',
    fuentes: [F_FER], ayuda: 'No cuenta sábados, domingos ni feriados nacionales. En los trámites el plazo empieza el día hábil siguiente a la notificación. Los días no laborables del sector público se fijan por decreto y no están incluidos.',
    campos: [dt('a', 'Desde', '2027-01-04'), op('t', 'Quieres', 's', [['s', 'Sumar días hábiles'], ['c', 'Contar hasta otra fecha']]), num('k', 'Días hábiles', 30, 'días'), dt('b', 'Hasta', '2027-02-28')],
    calcular(v) { const a = parse(v.a), b = parse(v.b); if (!a) return error('Escribe la fecha de inicio.'); if (v.t === 's') { let d = a, k = Math.min(5000, entero(v.k)); while (k) { d = mas(d, 1); if (habil(d)) k--; } return salida('Vence el', fecha(d), [['Días calendario', dias(a, d), 'entero']], `El plazo de ${entero(v.k)} días hábiles vence el <strong>${fecha(d)}</strong>.`, { f: 'texto' }); } if (!b || b < a) return error('La segunda fecha tiene que ser posterior.'); if (dias(a, b) > 20000) return error('Elige un periodo más corto.'); let k = 0; for (let d = mas(a, 1); d <= b; d = mas(d, 1)) if (habil(d)) k++; return salida('Días hábiles', k, [['Días calendario', dias(a, b), 'entero']], `Hay <strong>${k} días hábiles</strong>, sin contar el primer día.`, { f: 'entero', u: 'días' }); },
    claves: [/dias habiles/], desdeTexto: h => ({ k: h.dias || undefined })
  });
  R({
    id: 'feriados', cat: 'fechas', prioridad: 9, titulo: 'Feriados en Perú', corto: 'Los 16 del año y los fines de semana largos.',
    desc: 'Mira todos los feriados nacionales de Perú en 2027 y otros años, cuánto falta para el próximo y cuáles hacen fin de semana largo.',
    fuentes: [F_FER], ayuda: 'Son 16 feriados nacionales por año. Jueves y Viernes Santo cambian con la Pascua. No incluye los días no laborables para el sector público, que el Gobierno fija por decreto y las empresas privadas pueden adoptar por acuerdo.',
    campos: [num('y', 'Año', 2027)],
    calcular(v) { const y = entero(v.y); if (y < 2025 || y > 2100) return error('Escribe un año desde 2025.'); const f = feriados(y), h = new Date(), hoy = new Date(h.getFullYear(), h.getMonth(), h.getDate()), p = f.find(x => x[0] >= hoy) || f[0], l = f.filter(x => [1, 5].includes(x[0].getDay())).length; const dia = d => d.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' }); return salida(p[0] >= hoy ? 'Próximo feriado' : 'Primer feriado del año', `${p[1]}, ${dia(p[0])}`, f.map(x => [x[1], dia(x[0]), 'texto']), [`En ${y} hay <strong>${f.length} feriados</strong> nacionales, y ${l} caen en lunes o viernes.`, p[0] >= hoy ? `Faltan ${dias(hoy, p[0])} días para el próximo.` : ''], { f: 'texto' }); },
    claves: [/feriado/], desdeTexto: () => ({})
  });

  T({
    id: 'soat', prioridad: 10, titulo: 'SOAT: precio y coberturas', corto: 'Qué cubre y cuánto cuesta por día.',
    desc: 'Compara el precio del SOAT en Perú con las referencias del mercado y mira cuánto cubre en un accidente.',
    fuentes: [F_SOAT, F.uit], ayuda: `Precios de referencia de 2026: auto particular de S/ 120 a 200, moto de S/ 100 a 180 y taxi de S/ 200 a 350. Cambian según la ciudad, el uso y el modelo. Las coberturas son iguales en todas las aseguradoras: hasta 5 UIT en gastos médicos, 4 UIT por muerte o invalidez permanente, hasta 1 UIT por incapacidad temporal y hasta 1 UIT por sepelio, por persona. ${notaUIT}`,
    campos: [op('t', 'Vehículo', 'a', [['a', 'Auto particular'], ['m', 'Moto'], ['x', 'Taxi']]), din('p', 'Precio que te ofrecen', 160)],
    calcular(v) { const [a, b] = { a: [120, 200], m: [100, 180], x: [200, 350] }[v.t]; return salida('Gastos médicos por persona, hasta', 5 * D.uit, [['Muerte o invalidez permanente', 4 * D.uit], ['Incapacidad temporal, hasta', D.uit], ['Sepelio, hasta', D.uit], ['Referencia de precio, desde', a], ['Referencia de precio, hasta', b], ['Te cuesta por día', pos(v.p) / 365]], [v.p > b ? 'El precio está <strong>por encima</strong> de la referencia: compara en otras aseguradoras.' : v.p < a ? 'El precio está por debajo de la referencia. Confirma que la aseguradora esté autorizada por la SBS.' : 'El precio está <strong>dentro</strong> de lo normal.', 'El SOAT cubre a personas, no los daños del vehículo.']); },
    claves: [/\bsoat\b/], desdeTexto: h => ({ p: primero(h) })
  });
  T({
    id: 'canasta-familiar', prioridad: 10, titulo: 'Canasta familiar y línea de pobreza', corto: `${$f(D.canasta)} por persona al mes.`,
    desc: 'Compara el gasto o ingreso de tu hogar con la canasta básica de Perú y la línea de pobreza del INEI.',
    fuentes: [F_INEI], ayuda: `En 2025 el INEI consideró pobre a quien gasta menos de ${$f(D.canasta)} al mes, y pobre extremo a quien gasta menos de S/ 260, que solo alcanza para la canasta de alimentos. Es un promedio nacional: en Lima es más alto y en el campo, más bajo. ${notaRMV}`,
    campos: [din('i', 'Gasto del hogar al mes', 2800), num('p', 'Personas', 4)],
    calcular(v) { const p = Math.max(1, entero(v.p)); if (!(v.i > 0)) return error('Escribe el gasto del hogar.'); const x = v.i / p, c = D.canasta * p; return salida('Canasta de tu hogar', c, [['Gasto por persona', x], ['Canasta de alimentos', 260 * p], [x >= D.canasta ? 'Pasas la línea por' : 'Falta para la línea', Math.abs(v.i - c)], ['Canastas que cubre un sueldo mínimo', D.rmv / D.canasta, 'num']], x < 260 ? 'El gasto por persona está por debajo de la línea de <strong>pobreza extrema</strong>. Pregunta en tu municipalidad por el SISFOH para acceder a programas sociales.' : x < D.canasta ? 'El gasto por persona está por debajo de la <strong>línea de pobreza</strong>. Pregunta en tu municipalidad por el SISFOH.' : `El gasto por persona es ${n(x / D.canasta, 1)} veces la canasta básica.`); },
    claves: [/canasta|linea de pobreza/], desdeTexto: h => ({ i: primero(h) })
  });
})();
