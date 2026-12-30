/* Panamá: vivienda, luz, agua, carro y trámites */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pa.util;
  const { $f, n, D, F, entero, pos, luz, litros, parse, mas, dias, fecha, feriados, pago, error, salida, R, din, pct, dt, num, op, siNo, COR, primero, zona, deZona, COMB } = U;
  const T = d => R(Object.assign({ cat: 'hogar' }, d)), P = d => R(Object.assign({ cat: 'utiles' }, d));
  const conM = h => ({ m: primero(h) });
  const notaGas = `Usa los precios máximos que fija la Secretaría Nacional de Energía, vigentes hasta el ${D.gasolinaHasta}. Cambian cada 14 días, los viernes. Un galón tiene 3.785 litros.`;
  const deComb = h => /diesel/.test(h.texto) ? 'd' : /\b95\b|super/.test(h.texto) ? '95' : undefined;

  /* ---------- Vivienda ---------- */
  T({
    id: 'entrar-a-alquilar', prioridad: 11, titulo: 'Cuánto necesitas para alquilar un apartamento', tituloCorto: 'Entrar a alquilar', corto: 'Primer mes, depósito y mudanza.',
    desc: 'Suma todo lo que hay que pagar para entrar a un alquiler en Panamá: primer mes, depósito, conexiones y mudanza.',
    fuentes: [{ t: 'Caja de Ahorros y MIVIOT: depósito de alquiler', url: 'https://www.miviot.gob.pa/' }], ayuda: 'El depósito por ley es de un mes y no se lo queda el dueño: se consigna a nombre del Ministerio de Vivienda (MIVIOT) y lo recuperas al salir si todo está en orden. Pide el contrato por escrito y registrado, y toma fotos al entrar. Muchos dueños piden más de un mes: pon lo que te pidan y mira la diferencia.',
    campos: [din('m', 'Alquiler por mes', 550), num('g', 'Depósito, en meses', 1, 'meses'), din('l', 'Depósito de luz, agua e internet', 80), din('u', 'Mudanza y arreglos', 120)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el alquiler.'); const g = v.m * pos(v.g), t = v.m + g + pos(v.l) + pos(v.u); return salida('Necesitas al entrar', t, [['Primer mes', v.m], ['Depósito, que se recupera', g], ['Luz, agua e internet', pos(v.l)], ['Mudanza y arreglos', pos(v.u)], ['Ingreso recomendado del hogar', v.m / 0.3]], [`Ten listos <strong>${$f(t)}</strong>.`, pos(v.g) > 1 ? 'Te piden más de un mes de depósito: pregunta en el MIVIOT antes de pagar.' : ''], { barra: [['Primer mes', v.m, COR.a], ['Depósito', g, COR.c], ['Conexiones', pos(v.l), COR.b], ['Mudanza', pos(v.u), COR.d]] }); },
    claves: [/alquil|arrend|deposito.*(casa|apartamento)/], desdeTexto: conM
  });

  T({
    id: 'alquilar-o-comprar', prioridad: 16, titulo: 'Alquilar o comprar en Panamá', tituloCorto: 'Alquilar o comprar', corto: 'Qué te deja mejor en unos años.',
    desc: 'Compara comprar con una hipoteca y alquilar mientras inviertes la diferencia, a los años que elijas.',
    fuentes: [F.bancos], ayuda: 'Quien compra paga abono, gastos, letra y mantenimiento, y al final tiene la vivienda menos la deuda. Quien alquila invierte el abono y lo que se ahorra cada mes. Los gastos de compra se cuentan como 2.5% del precio. No incluye el interés preferencial.',
    campos: [din('p', 'Precio de la vivienda', 140000), pct('e', 'Abono', 10), pct('t', 'Tasa de la hipoteca', D.tasa.vivienda), num('y', 'Plazo', 30, 'años'), din('a', 'Alquiler de algo parecido', 750), pct('m', 'Mantenimiento e impuestos por año, del precio', 1.5), pct('s', 'Suba de la vivienda por año', 1.5), pct('i', 'Suba del alquiler por año', 1.5), pct('r', 'Lo que rinden tus ahorros por año', D.plazo[12]), num('k', 'Años a comparar', 10, 'años')],
    calcular(v) {
      const N = entero(v.y) * 12, K = Math.min(60, entero(v.k)) * 12; if (!(v.p > 0 && N && K && v.a > 0)) return error('Completa los datos.');
      const ent = v.p * pos(v.e) / 100, g = v.p * 0.025, i = pos(v.t) / 1200, r = pos(v.r) / 1200, c = pago(v.p - ent, i, N); let s = v.p - ent, inv = ent + g, casa = 0;
      for (let q = 0; q < K; q++) { const y = Math.floor(q / 12), cuo = q < N ? c : 0, man = v.p * Math.pow(1 + (v.s || 0) / 100, y) * pos(v.m) / 1200, al = v.a * Math.pow(1 + pos(v.i) / 100, y); if (q < N) s = s * (1 + i) - c; const d = cuo + man - al; inv = inv * (1 + r) + Math.max(0, d); casa = casa * (1 + r) + Math.max(0, -d); }
      const x = v.p * Math.pow(1 + (v.s || 0) / 100, K / 12) - pos(s) + casa, d = x - inv;
      return salida(d >= 0 ? 'Comprando tienes más' : 'Alquilando tienes más', Math.abs(d), [['Letra de la hipoteca', c], ['Abono y gastos', ent + g], ['Patrimonio si compras', x], ['Patrimonio si alquilas', inv]], `A los ${entero(v.k)} años, ${d >= 0 ? 'comprar' : 'alquilar e invertir la diferencia'} te deja <strong>${$f(Math.abs(d))}</strong> más. Cambia la suba de la vivienda y mira cómo se mueve.`);
    },
    claves: [/alquilar o comprar|comprar o alquilar/]
  });

  /* ---------- Luz, agua y gas ---------- */
  const EMP = Object.entries(D.luz).map(([k, x]) => [k, x[0]]), tramo = k => k <= 300 ? 0 : k <= 750 ? 1 : 2;
  const deEmp = h => /ensa|colon|este|darien/.test(h.texto) ? 'ensa' : /chiriqui|david|edechi|bocas/.test(h.texto) ? 'edechi' : undefined;
  T({
    id: 'recibo-de-luz', prioridad: 9, titulo: 'Calculadora del recibo de luz en Panamá', tituloCorto: 'Recibo de luz', corto: 'ENSA, EDEMET y EDECHI, con subsidio.',
    desc: 'Estima tu recibo de luz según los kWh y tu empresa eléctrica, con el subsidio y con la tarifa completa.',
    fuentes: [F.asep, F.subsidio], ayuda: 'La tarifa completa es la de la ASEP del 1 de septiembre al 31 de diciembre de 2026: un cargo fijo con los primeros 10 kWh y tres precios según el consumo. El Estado subsidia a la mayoría, sobre todo hasta 300 kWh. Para estimar el recibo con subsidio usamos lo que pagaron en promedio los clientes de cada empresa en enero de 2026. No incluye la tasa de aseo ni atrasos. La tarifa del primer semestre de 2027 todavía no estaba publicada.',
    campos: [num('m', 'Consumo del mes', 280, 'kWh'), op('e', 'Tu empresa', 'ensa', EMP), siNo('j', '¿Tienes descuento de jubilado?')],
    calcular(v) { if (!(v.m > 0)) return error('Escribe tu consumo.'); const c = luz(v.m, v.e), s = Math.min(c, v.m * D.luzReal[v.e][tramo(v.m)]), x = v.j === 'si' ? Math.min(v.m, 600) / v.m * s * 0.25 : 0; return salida('Pagas cerca de', s - x, [['Tarifa completa, sin subsidio', c], x && ['Descuento de jubilado', 0 - x], ['Precio por kWh', (s - x) / v.m], ['Por día', (s - x) / 30]], [`Tu recibo sería de unos <strong>${$f(s - x)}</strong>.`, v.m > 300 && v.m < 400 ? `Con 300 kWh pagarías cerca de ${$f(300 * D.luzReal[v.e][0])}: pasar de ahí te quita casi todo el subsidio.` : '', x ? 'El descuento de jubilado es de 25% sobre los primeros 600 kWh, para la vivienda a su nombre.' : '']); },
    claves: [/\bluz\b|kwh|electric|\bensa\b|naturgy|edemet|edechi/], desdeTexto: h => ({ m: primero(h), e: deEmp(h) })
  });

  const AP = { aire: ['Aire acondicionado de 12,000 BTU', 1100, 8], inv: ['Aire inverter de 12,000 BTU', 700, 8], refri: ['Refrigeradora', 60, 24], lavadora: ['Lavadora', 500, 0.7], secadora: ['Secadora', 4000, 0.4], abanico: ['Abanico', 60, 10], ducha: ['Calentador de agua', 4000, 0.4], plancha: ['Plancha', 1200, 0.4], tv: ['Televisor', 100, 5], compu: ['Computadora de escritorio', 200, 6] };
  T({
    id: 'gasto-de-un-aparato', prioridad: 13, titulo: 'Cuánto gasta el aire acondicionado y otros aparatos', tituloCorto: 'Gasto de un aparato', corto: 'En balboas por mes.',
    desc: 'Mira cuánto suma a tu recibo de luz el aire acondicionado, la refrigeradora o cualquier aparato según las horas de uso.',
    fuentes: [F.asep, F.subsidio], ayuda: 'Los vatios son de referencia: el dato exacto está en la etiqueta. El gasto es la diferencia entre tu recibo con y sin el aparato. Si te hace pasar de 300 kWh, pesa mucho más porque pierdes subsidio.',
    campos: [op('a', 'Aparato', 'aire', Object.entries(AP).map(([k, x]) => [k, x[0]])), num('w', 'Vatios (vacío: referencia)', '', 'W'), num('h', 'Horas por día (vacío: referencia)', '', 'horas'), num('k', 'Consumo del resto de la casa', 180, 'kWh'), op('e', 'Tu empresa', 'ensa', EMP)],
    calcular(v) { const A = AP[v.a], w = v.w > 0 ? v.w : A[1], h = v.h > 0 ? Math.min(24, v.h) : A[2], e = w * h * 30 / 1000, k = pos(v.k), r = q => q ? Math.min(luz(q, v.e), q * D.luzReal[v.e][tramo(q)]) : 0, x = r(k + e) - r(k), m = Math.min(e, w * 30 / 1000); return salida('Suma por mes', x, [['Consumo', e, 'num', 'kWh'], ['Horas por día', h, 'num'], ['Por año', x * 12], ['Una hora menos por día ahorra', r(k + e) - r(k + e - m)], ['Consumo total de la casa', k + e, 'num', 'kWh']], [`${A[0]}: cerca de <strong>${$f(x)}</strong> más por mes.`, k <= 300 && k + e > 300 ? 'Con este aparato pasas de 300 kWh y pierdes casi todo el subsidio.' : '']); },
    claves: [/aire acondicionado|electrodomestico|refriger|secadora|abanico|inverter/], desdeTexto: h => ({ a: /inverter/.test(h.texto) ? 'inv' : /refriger/.test(h.texto) ? 'refri' : /secadora/.test(h.texto) ? 'secadora' : /abanico/.test(h.texto) ? 'abanico' : 'aire', h: h.horas })
  });

  T({
    id: 'recibo-de-agua', prioridad: 14, titulo: 'Recibo de agua del IDAAN', tituloCorto: 'Recibo de agua', corto: 'Según los metros cúbicos o galones.',
    desc: 'Calcula tu recibo de agua y alcantarillado del IDAAN según tu consumo y dónde vives.',
    fuentes: [F.idaan], ayuda: 'Hay un mínimo que cubre 30 metros cúbicos (unos 8,000 galones): B/. 6.40 de agua en Panamá y Colón y B/. 5.68 en las ciudades del interior, más B/. 1.52 de alcantarillado. Lo que pasa se paga por metro cúbico, más caro cuanto más gastas. No incluye la tasa de aseo ni la valorización.',
    campos: [num('m', 'Consumo del mes', 38, 'm³'), op('z', 'Dónde vives', 'pc', Object.entries(D.agua).map(([k, x]) => [k, x[0]])), siNo('a', '¿Tienes alcantarillado?', 'si')],
    calcular(v) { if (!(v.m >= 0)) return error('Escribe tu consumo.'); const [, q, a0, c0] = D.agua[v.z]; let p = q, a = a0, c = c0; for (const [h, x, y] of D.aguaExtra) { const k = pos(Math.min(v.m, h) - p); a += k * (v.z === 'int' && h === 41 ? 0.19 : x); c += k * y; p = Math.max(p, Math.min(v.m, h)); } if (v.a !== 'si') c = 0; return salida('Pagas por mes', a + c, [['Agua', a], c && ['Alcantarillado', c], ['En galones', v.m * 264.17, 'entero'], ['Mínimo que cubre', q, 'num', 'm³']], [`Pagarías <strong>${$f(a + c)}</strong>, sin la tasa de aseo.`, v.m <= q ? 'Estás dentro del mínimo: gastar menos no baja el recibo.' : '']); },
    claves: [/\bagua\b|idaan/], desdeTexto: h => ({ m: primero(h), z: /chitre|david|santiago|penonome|interior/.test(h.texto) ? 'int' : undefined })
  });

  const GAS = [['panama', 'Panamá y San Miguelito', 4.37], ['tocumen', 'Tocumen', 4.47], ['anton', 'Antón', 4.87], ['cocle', 'Resto de Coclé', 4.97], ['azuero', 'Chitré, Las Tablas y Santiago', 4.89], ['azuero2', 'Resto de Herrera, Los Santos y Veraguas', 4.99], ['david', 'David', 5.12], ['paso', 'Paso Canoa y San Lorenzo', 5.52], ['renac', 'Renacimiento', 5.87], ['chgrande', 'Chiriquí Grande', 5.15], ['bocas', 'Isla Bocas', 6.40], ['palma', 'La Palma', 6.50]];
  T({
    id: 'tanque-de-gas', prioridad: 15, titulo: 'Precio del tanque de gas de 25 libras', tituloCorto: 'Tanque de gas', corto: 'Precio máximo por lugar y gasto al año.',
    desc: 'Mira el precio máximo del tanque de gas de 25 libras en tu zona y cuánto gastas por mes en cocinar.',
    fuentes: [F.gas], ayuda: 'El cilindro de 25 libras tiene subsidio y precio máximo por localidad. Son los precios que informó Acodeco en septiembre de 2026 para algunos lugares; en Colón va de B/. 4.72 a B/. 6.90. La entrega a domicilio se cobra aparte. El tanque de 100 libras no tiene subsidio.',
    campos: [op('z', 'Dónde vives', 'panama', GAS.map(x => [x[0], x[1]])), num('d', 'Días que te dura', 30, 'días'), din('e', 'Lo que pagas por la entrega', 1)],
    calcular(v) { const p = GAS.find(x => x[0] === v.z)[2]; if (!(v.d > 0)) return error('Escribe cuántos días te dura.'); const t = p + pos(v.e); return salida('Precio máximo del tanque', p, [['Con entrega', t], ['Gasto por mes', t * 30 / v.d], ['Gasto por año', t * 365 / v.d], ['Tanques por año', 365 / v.d, 'num']], `No te pueden cobrar más de <strong>${$f(p)}</strong> por el tanque en el local. Si te cobran de más, avisa a Acodeco.`); },
    claves: [/tanque de gas|cilindro|gas de 25/], desdeTexto: h => ({ z: /david/.test(h.texto) ? 'david' : /bocas/.test(h.texto) ? 'bocas' : /cocle|penonome/.test(h.texto) ? 'cocle' : undefined })
  });

  /* ---------- Carro y transporte ---------- */
  T({
    id: 'gasto-gasolina', prioridad: 10, titulo: 'Precio de la gasolina en Panamá y gasto por mes', tituloCorto: 'Gasto en gasolina', corto: 'Por litro, por galón y por tanque.',
    desc: 'Calcula cuánto cuesta llenar el tanque y cuánto gastas por mes con gasolina de 91, de 95 o diésel en tu ciudad.',
    fuentes: [F.gasolina, F.energia], ayuda: notaGas,
    campos: [zona(), op('c', 'Combustible', '91', COMB), num('l', 'Tanque', 45, 'litros'), num('k', 'Kilómetros por mes', 1200, 'km'), num('r', 'Rendimiento', 12, 'km por litro')],
    calcular(v) { const p = litros(v.c, v.z); if (!(v.l > 0 && v.r > 0)) return error('Completa el tanque y el rendimiento.'); const g = pos(v.k) / v.r; return salida('Llenar el tanque', v.l * p, [['Precio máximo por litro', C.fmt(p, 'dinero', 'pa').replace(/[\d.,]+$/, p.toFixed(3)), 'texto'], ['Precio por galón', p * D.galon], ['Gasto por mes', g * p], ['Costo por kilómetro', p / v.r], ['Kilómetros con un tanque', v.l * v.r, 'num', 'km']], `En ${D.gasolina[v.z][0]} un tanque de ${n(v.l)} litros cuesta hasta <strong>${$f(v.l * p)}</strong>. En el mes gastas ${$f(g * p)}.`); },
    claves: [/gasolina|diesel|combustible|tanque/], desdeTexto: h => ({ z: deZona(h), c: deComb(h) })
  });

  T({
    id: 'costo-viaje', prioridad: 11, titulo: 'Costo de un viaje al interior en carro', tituloCorto: 'Costo de un viaje', corto: 'Gasolina, peajes y por persona.',
    desc: 'Calcula cuánto gastas en gasolina y peajes para viajar en carro por Panamá y cuánto pone cada persona.',
    fuentes: [F.gasolina], ayuda: `${notaGas} Las distancias desde la ciudad de Panamá son aproximadas por la Interamericana. Los peajes los pones tú.`,
    campos: [op('d', 'Viaje desde la ciudad de Panamá a', 'david', [['colon', 'Colón (80 km)'], ['coronado', 'Coronado (85 km)'], ['penonome', 'Penonomé (150 km)'], ['chitre', 'Chitré (250 km)'], ['santiago', 'Santiago (250 km)'], ['tablas', 'Las Tablas (280 km)'], ['david', 'David (440 km)'], ['boquete', 'Boquete (480 km)'], ['otro', 'Otro: escribo los kilómetros']]), num('m', 'Kilómetros de ida, si elegiste otro', '', 'km'), op('v', '¿Ida y vuelta?', '2', [['2', 'Sí'], ['1', 'Solo ida']]), op('c', 'Combustible', '91', COMB), num('r', 'Rendimiento', 13, 'km por litro'), din('p', 'Peajes por sentido', 2), num('q', 'Personas', 3, 'personas')],
    calcular(v) { const km = v.d === 'otro' ? pos(v.m) : { colon: 80, coronado: 85, penonome: 150, chitre: 250, santiago: 250, tablas: 280, david: 440, boquete: 480 }[v.d]; if (!(km && v.r > 0)) return error('Completa los kilómetros y el rendimiento.'); const s = +v.v, l = km * s / v.r, a = l * litros(v.c, 'ciudad'), p = pos(v.p) * s, t = a + p, q = Math.max(1, entero(v.q)); return salida('Costo del viaje', t, [['Combustible', a], ['Peajes', p], ['Por persona', t / q], ['Litros', l, 'num'], ['Kilómetros en total', km * s, 'num', 'km']], `El viaje cuesta <strong>${$f(t)}</strong>, o ${$f(t / q)} por persona.`, { barra: [['Combustible', a, COR.a], ['Peajes', p, COR.c]] }); },
    claves: [/viaj|peaje|corredor/], desdeTexto: h => ({ d: /david/.test(h.texto) ? 'david' : /colon/.test(h.texto) ? 'colon' : /boquete/.test(h.texto) ? 'boquete' : /chitre/.test(h.texto) ? 'chitre' : /santiago/.test(h.texto) ? 'santiago' : undefined })
  });

  T({
    id: 'carro-o-metro', prioridad: 14, titulo: 'Ir en carro o en metro: cuánto ahorras', tituloCorto: 'Carro o metro', corto: 'Gasto por mes de ir a trabajar.',
    desc: 'Compara cuánto gastas por mes yendo a trabajar en carro o en metro y Metrobús.',
    fuentes: [F.gasolina, { t: 'Metro de Panamá', url: 'https://www.elmetrodepanama.com/' }], ayuda: 'El pasaje de la Línea 1 cuesta B/. 0.35 y el de la Línea 2, B/. 0.50. El Metrobús cuesta B/. 0.25 y las rutas por los corredores, B/. 0.75. Los jubilados y estudiantes tienen tarifa reducida. En el carro se cuenta combustible, estacionamiento, peajes y desgaste.',
    campos: [num('k', 'Kilómetros por día, ida y vuelta', 30, 'km'), num('r', 'Rendimiento', 10, 'km por litro'), din('e', 'Estacionamiento y peajes por día', 4), din('t', 'Pasajes por día, ida y vuelta', 1.2), num('d', 'Días por mes', 22, 'días')],
    calcular(v) { if (!(v.k > 0 && v.r > 0 && v.d > 0)) return error('Completa los datos.'); const a = (v.k / v.r * litros('91', 'ciudad') + pos(v.e) + v.k * 0.06) * v.d, b = pos(v.t) * v.d; return salida('Ahorras en transporte público', a - b, [['En carro, por mes', a], ['En metro y bus, por mes', b], ['Ahorro por año', (a - b) * 12]], `En metro gastas <strong>${$f(a - b)}</strong> menos por mes.`); },
    claves: [/metro|metrobus|transporte publico|pasaje.*bus/]
  });

  const PLA = { sedan: ['Sedán o cupé', 29], suv: ['SUV o 4x4', 44], pick: ['Pick-up', 36], moto: ['Moto', 16] }, MES = ['octubre', 'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre'];
  T({
    id: 'placa-y-revisado', prioridad: 12, titulo: 'Placa y revisado: cuánto pagas y qué mes te toca', tituloCorto: 'Placa y revisado', corto: 'Según el último número de tu placa.',
    desc: 'Calcula cuánto cuesta renovar la placa con el revisado y el seguro, y en qué mes te toca según el último número.',
    fuentes: [F.placa], ayuda: 'Los valores son los del municipio de Panamá, con el paz y salvo: B/. 29 el sedán, B/. 44 el SUV o 4x4, B/. 36 el pick-up y B/. 16 la moto. Otros municipios cobran distinto. Las placas que terminan en 1 se renuevan en enero, en 2 en febrero, y así hasta el 9 en septiembre y el 0 en octubre. El revisado cuesta entre B/. 10 y 20, y el seguro básico (SOAT) ronda los B/. 125 a 208 por año.',
    campos: [op('t', 'Tipo', 'sedan', Object.entries(PLA).map(([k, x]) => [k, x[0]])), num('d', 'Último número de la placa', 4), din('r', 'Revisado', 15), din('s', 'Seguro del año', 150), din('u', 'Multas pendientes', 0)],
    calcular(v) { const d = entero(v.d) % 10, p = PLA[v.t][1], s = p + pos(v.r) + pos(v.s) + pos(v.u); return salida('Total', s, [['Placa y paz y salvo', p], ['Revisado', pos(v.r)], ['Seguro', pos(v.s)], pos(v.u) && ['Multas', v.u], ['Te toca en', MES[d], 'texto']], `Te toca en <strong>${MES[d]}</strong>. Prepara ${$f(s)}. Circular con la placa vencida cuesta B/. 50 de multa.`, { barra: [['Placa', p, COR.a], ['Revisado', pos(v.r), COR.c], ['Seguro', pos(v.s), COR.d], ['Multas', pos(v.u), COR.b]] }); },
    claves: [/\bplaca\b|revisado|calcomania/]
  });

  T({
    id: 'costo-auto', prioridad: 18, titulo: 'Cuánto cuesta tener un carro en Panamá', tituloCorto: 'Costo de tener carro', corto: 'Gasolina, seguro, placa y desgaste.',
    desc: 'Suma todos los gastos de tu carro en el año y mira cuánto te sale por mes y por kilómetro.',
    fuentes: [F.gasolina, F.placa], ayuda: 'Usa gasolina de 91 al precio máximo de la ciudad de Panamá y 45 balboas de placa y revisado. El seguro, el mantenimiento y la pérdida de valor son ejemplos que puedes cambiar.',
    campos: [din('m', 'Valor del carro', 14000), num('k', 'Kilómetros por año', 14000, 'km'), num('r', 'Rendimiento', 12, 'km por litro'), din('s', 'Seguro por año', 600), din('t', 'Mantenimiento y llantas por año', 500), din('g', 'Estacionamiento y peajes por año', 300), pct('d', 'Pérdida de valor por año', 10)],
    calcular(v) { if (!(v.m > 0 && v.k > 0 && v.r > 0)) return error('Completa el valor, los kilómetros y el rendimiento.'); const g = v.k / v.r * litros('91', 'ciudad'), d = v.m * pos(v.d) / 100, o = pos(v.s) + pos(v.t) + pos(v.g) + 45, t = g + d + o; return salida('Costo por mes', t / 12, [['Gasolina por año', g], ['Seguro, placa y mantenimiento', o], ['Pérdida de valor', d], ['Costo por kilómetro', t / v.k]], `Tener el carro te cuesta <strong>${$f(t / 12)}</strong> por mes.`, { barra: [['Gasolina', g, COR.a], ['Seguro y mantenimiento', o, COR.c], ['Pérdida de valor', d, COR.d]] }); },
    claves: [/^(?!.*viaj).*(costo|cuesta|gasto|mantener).*\b(carro|auto)\b/], desdeTexto: conM
  });

  const MUL = { luz: ['Pasar la luz roja', 100, 6], vel: ['Exceso de velocidad', 50, 5], cel: ['Usar el celular al manejar', 75, 3], cin: ['No llevar cinturón', 75, 3], con: ['Ir contra la vía', 75, null], uve: ['Giro en U prohibido', 75, null], est: ['Mal estacionado', 10, 1], dis: ['Espacio para discapacidad', 300, null], pla: ['Placa vencida', 50, 3], lic: ['Manejar sin licencia', 50, null] };
  T({
    id: 'multas-de-transito', prioridad: 13, titulo: 'Multas de tránsito en Panamá: monto y puntos', tituloCorto: 'Multas de tránsito', corto: 'Luz roja, velocidad, celular y más.',
    desc: 'Mira cuánto cuesta cada multa de tránsito en Panamá y cuántos puntos suma en tu licencia.',
    fuentes: [F.multas, F.alcohol], ayuda: 'Los puntos se acumulan en tu historial: con más de 35 te pueden quitar la licencia. Los montos salen del reglamento de tránsito según medios panameños. Donde no pudimos confirmar los puntos, lo decimos. Hay que pagar las multas para renovar la placa y la licencia.',
    campos: [op('q', 'Infracción', 'vel', Object.entries(MUL).map(([k, x]) => [k, x[0]])), num('k', 'Cantidad de boletas', 1), num('p', 'Puntos que ya tienes', 0, 'puntos')],
    calcular(v) { const [t, x, u] = MUL[v.q], k = Math.max(1, entero(v.k)), s = pos(v.p) + (u || 0) * k; return salida('Multa', x * k, [['Puntos por esta infracción', u == null ? 'Sin confirmar' : String(u * k), 'texto'], u != null && ['Puntos en total', s, 'num'], u != null && ['Te faltan para el límite de 35', pos(35 - s), 'num']], [`${t}: <strong>${$f(x * k)}</strong>.`, s > 35 ? 'Pasas los 35 puntos: te pueden revocar la licencia.' : '']); },
    claves: [/multa|boleta|infraccion|puntos.*licencia|exceso de velocidad/], desdeTexto: h => ({ q: /roja|semaforo/.test(h.texto) ? 'luz' : /celular/.test(h.texto) ? 'cel' : /cinturon/.test(h.texto) ? 'cin' : /estacion/.test(h.texto) ? 'est' : undefined })
  });

  T({
    id: 'multa-alcohol', prioridad: 17, titulo: 'Multa por manejar con alcohol en Panamá', tituloCorto: 'Multa por alcohol', corto: 'Según las veces y si hubo accidente.',
    desc: 'Mira la multa y la suspensión de la licencia por manejar después de tomar en Panamá, según la reincidencia.',
    fuentes: [F.alcohol], ayuda: 'Son los valores del reglamento de tránsito según un corredor de seguros: B/. 150, 300 y 600 por la primera, segunda y tercera vez, y B/. 1,000, 1,500 y 2,500 si causaste un accidente. También hay retención del carro y charlas obligatorias. Un accidente con heridos puede ser además un delito. No calculamos cuánto puedes tomar: si vas a manejar, no tomes.',
    campos: [op('k', 'Sería', '0', [['0', 'La primera vez'], ['1', 'La segunda'], ['2', 'La tercera o más']]), siNo('a', '¿Causaste un accidente?')],
    calcular(v) { const a = v.a === 'si', x = (a ? [1000, 1500, 2500] : [150, 300, 600])[v.k], s = (a ? ['1 año', '3 años', 'Cancelación definitiva'] : ['3 meses', '6 meses', '2 años'])[v.k]; return salida('Multa', x, [['Licencia suspendida', s, 'texto']], `Son <strong>${$f(x)}</strong>, más la grúa y el corralón. Una app o un taxi cuesta mucho menos.`); },
    claves: [/alcohol|embriaguez|borracho|alcoholemia/]
  });

  const LIC = { nor: ['De 18 a 69 años', 40], joven: ['Jubilado o mayor, hasta 69 años', 36], may: ['Desde los 70 años', 16], dup: ['Duplicado', 20], dupj: ['Duplicado, jubilado', 10] };
  T({
    id: 'licencia-de-conducir', prioridad: 15, titulo: 'Cuánto cuesta la licencia de conducir en Panamá', tituloCorto: 'Licencia de conducir', corto: 'Sacarla, renovarla o pedir un duplicado.',
    desc: 'Calcula cuánto pagas por tu licencia de conducir en Panamá y suma el curso, los exámenes y las multas pendientes.',
    fuentes: [F.licencia], ayuda: 'La licencia común cuesta B/. 40; hay precio menor para jubilados y para mayores de 70 años, que la renuevan más seguido y necesitan un certificado médico. El duplicado cuesta B/. 20. Para sacarla por primera vez hay que aprobar un curso en una escuela autorizada. Paga antes tus multas.',
    campos: [op('q', 'Trámite', 'nor', Object.entries(LIC).map(([k, x]) => [k, x[0]])), din('e', 'Escuela y exámenes', 0), din('m', 'Multas pendientes', 0)],
    calcular(v) { const [t, x] = LIC[v.q], s = x + pos(v.e) + pos(v.m); return salida('Total', s, [['Licencia', x], pos(v.e) && ['Escuela y exámenes', v.e], pos(v.m) && ['Multas', v.m]], `${t}: la licencia cuesta <strong>${$f(x)}</strong>.`); },
    claves: [/licencia.*(conducir|manejar)|(sacar|renovar).*licencia|sertracen/]
  });

  /* ---------- Trámites y fechas ---------- */
  const DOC = { cv: ['Cédula, renovar porque venció', 0], cd: ['Cédula, duplicado por pérdida', 35], cn: ['Cédula, cambio de nombre', 25], cj: ['Cédula juvenil', 4], p: ['Pasaporte', 103], pj: ['Pasaporte de jubilado', 53] };
  P({
    id: 'cedula-y-pasaporte', prioridad: 13, titulo: 'Costo de la cédula y el pasaporte en Panamá', tituloCorto: 'Cédula y pasaporte', corto: 'Para una persona o toda la familia.',
    desc: 'Calcula cuánto cuesta renovar la cédula o sacar el pasaporte panameño para todas las personas de tu familia.',
    fuentes: [F.cedula, F.pasaporte], ayuda: 'Renovar una cédula vencida es gratis. El duplicado por pérdida cuesta B/. 35, el cambio de nombre B/. 25 y la cédula juvenil B/. 4. El pasaporte cuesta B/. 100, o B/. 50 para jubilados, más B/. 3 de timbres, y dura cinco años.',
    campos: [num('cv', 'Cédulas vencidas', 1), num('cd', 'Duplicados de cédula', 0), num('cn', 'Cédulas con cambio de nombre', 0), num('cj', 'Cédulas juveniles', 1), num('p', 'Pasaportes', 2), num('pj', 'Pasaportes de jubilados', 0)],
    calcular(v) { const t = Object.entries(DOC).reduce((a, [k, x]) => a + entero(v[k]) * x[1], 0), L = Object.entries(DOC).filter(([k]) => entero(v[k])); return salida('Total', t, L.map(([k, x]) => [`${x[0]} (${entero(v[k])})`, entero(v[k]) * x[1]]), L.length ? `Necesitas <strong>${$f(t)}</strong>.` : 'Pon cuántos documentos necesitas.'); },
    claves: [/pasaporte|cedula/]
  });

  P({
    id: 'pase-u', prioridad: 11, titulo: 'PASE-U: cuánto cobra tu familia', tituloCorto: 'PASE-U', corto: 'Primaria, premedia y media.',
    desc: 'Calcula cuánto cobra tu familia con el PASE-U en el año según el nivel de cada estudiante.',
    fuentes: [F.paseu], ayuda: 'En 2026 son B/. 270 por año en primaria, B/. 360 en premedia y B/. 450 en media, en tres pagos iguales. Para mantenerlo hay que sacar un promedio mínimo y no fracasar materias. Los montos de 2027 los confirma el IFARHU.',
    campos: [num('a', 'Hijos en primaria', 1), num('b', 'Hijos en premedia', 1), num('c', 'Hijos en media', 0)],
    calcular(v) { const a = entero(v.a) * 270, b = entero(v.b) * 360, c = entero(v.c) * 450, t = a + b + c; return salida('Por año', t, [['En cada pago', t / 3], a && ['Primaria', a], b && ['Premedia', b], c && ['Media', c]], t ? `La familia cobra <strong>${$f(t)}</strong> en el año, en tres pagos.` : 'Pon cuántos hijos tienes en cada nivel.'); },
    claves: [/pase ?-?u\b|beca universal|ifarhu/]
  });

  const DIA = d => d.toLocaleDateString('es-PA', { weekday: 'long', day: 'numeric', month: 'long' });
  P({
    id: 'feriados', prioridad: 12, titulo: 'Feriados en Panamá 2027', corto: 'Próximo día libre y puentes.',
    desc: 'Mira todos los días de fiesta y duelo nacional de Panamá en 2027 y cuánto falta para el próximo.',
    fuentes: [F.feriados, F.codigo], ayuda: 'Son 12 días de descanso obligatorio. Si uno cae domingo, el lunes siguiente es libre. El 10 de noviembre se celebra ese mismo día en 2027. El lunes de Carnaval, el Miércoles de Ceniza y el 4 de noviembre no son descanso obligatorio en la empresa privada, aunque el Gobierno suele darlos libres. No incluye las fiestas de cada ciudad, como el 15 de agosto en Panamá.',
    campos: [num('y', 'Año', 2027)],
    calcular(v) { const y = entero(v.y); if (y < 2026 || y > 2030) return error('Pon un año entre 2026 y 2030.'); const L = feriados(y), h = new Date(); h.setHours(0, 0, 0, 0); const p = L.find(x => x[0] >= h) || L[0], l = L.filter(x => [1, 5].includes(x[0].getDay())).length; return salida(p[0] >= h ? 'Próximo feriado' : 'Primer feriado', DIA(p[0]), L.map(x => [x[1] + (x[2] ? ' (cae domingo)' : ''), DIA(x[0]), 'texto']), [`${p[1]}${p[0] >= h ? `: faltan <strong>${dias(h, p[0])} días</strong>` : ''}.`, `En ${y} hay ${l} días libres que caen lunes o viernes.`], { f: 'texto' }); },
    claves: [/feriado|carnaval|semana santa|puente|dia libre/]
  });

  P({
    id: 'dias-habiles', prioridad: 14, titulo: 'Días hábiles en Panamá', tituloCorto: 'Días hábiles', corto: 'Sin fines de semana ni feriados.',
    desc: 'Cuenta los días hábiles entre dos fechas, con los feriados nacionales de Panamá.',
    fuentes: [F.feriados], ayuda: 'No cuenta sábados, domingos ni los días de fiesta o duelo nacional. Si un feriado cae domingo, descuenta el lunes. Las oficinas públicas pueden tener otros días libres por decreto.',
    campos: [dt('a', 'Desde', '2027-02-01'), dt('b', 'Hasta', '2027-02-26')],
    calcular(v) { const a = parse(v.a), b = parse(v.b); if (!a || !b || b < a || dias(a, b) > 4000) return error('Revisa las fechas.'); const M = new Map(); for (let y = a.getFullYear(); y <= b.getFullYear(); y++) feriados(y).forEach(x => M.set(+x[0], x[1])); let k = 0; const N = []; for (let d = a; d <= b; d = mas(d, 1)) { if (d.getDay() % 6 === 0) continue; if (M.has(+d)) N.push(M.get(+d)); else k++; } return salida('Días hábiles', k, [['Días corridos', dias(a, b) + 1, 'num'], ['Feriados que caen en día hábil', N.length, 'num'], N.length && ['Cuáles', N.join(', '), 'texto']], `Del ${fecha(a)} al ${fecha(b)}, contando los dos, hay <strong>${k} días hábiles</strong>.`, { f: 'num', u: 'días' }); },
    claves: [/dias habiles|dias laborables/]
  });

  P({
    id: 'litros-y-galones', cat: 'hogar', prioridad: 16, titulo: 'Litros a galones y precio por galón', tituloCorto: 'Litros y galones', corto: 'Para comparar el precio de la bomba.',
    desc: 'Pasa litros a galones, y el precio por litro de la estación a precio por galón.',
    fuentes: [F.energia], ayuda: 'En Panamá las estaciones muestran el precio por litro, pero mucha gente todavía piensa en galones. Un galón de Estados Unidos tiene 3.785 litros.',
    campos: [num('l', 'Litros', 40, 'litros'), din('p', 'Precio por litro', 1.009)],
    calcular(v) { if (!(v.l > 0)) return error('Escribe los litros.'); return salida('Galones', v.l / D.galon, [['Precio por galón', pos(v.p) * D.galon], ['Total', pos(v.p) * v.l], ['Con B/. 20 compras', pos(v.p) ? 20 / v.p : 0, 'num', 'litros']], `${n(v.l)} litros son <strong>${n(v.l / D.galon)} galones</strong>.`, { f: 'num', u: 'galones' }); },
    claves: [/galon|litros/], desdeTexto: h => ({ l: primero(h) })
  });
})();
