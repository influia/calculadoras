/* Guatemala: vivienda, luz, gas, carro, trámites y medidas */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.gt.util;
  const { $f, n, D, F, entero, pos, luz, reciboLuz, galon, parse, mas, dias, fecha, feriados, pago, error, salida, R, din, pct, dt, num, op, siNo, COR, primero, COMB, SERV, deComb } = U;
  const T = d => R(Object.assign({ cat: 'hogar' }, d)), P = d => R(Object.assign({ cat: 'utiles' }, d));
  const conM = h => ({ m: primero(h) });
  const notaGas = `Usa los precios promedio del Ministerio de Energía y Minas en la ciudad de Guatemala, del ${D.gasolinaFecha}. En los departamentos suele costar más: míralo en la página de la gasolina.`;

  /* ---------- Vivienda ---------- */
  T({
    id: 'entrar-a-alquilar', prioridad: 13, titulo: 'Cuánto necesitas para alquilar', tituloCorto: 'Entrar a alquilar', corto: 'Primer mes, depósito y mudanza.',
    desc: 'Suma todo lo que hay que pagar para entrar a un alquiler en Guatemala: primer mes, depósito, contrato y mudanza.',
    fuentes: [F.alquiler], ayuda: 'Lo común es pedir uno o dos meses de depósito, que te devuelven al salir si todo está en orden. Pide contrato escrito, recibo del depósito y toma fotos al entrar. El 12% de IVA suele estar dentro del alquiler: pide la factura.',
    campos: [din('m', 'Alquiler por mes', 3500), num('g', 'Depósito, en meses', 1, 'meses'), din('a', 'Contrato y abogado', 300), din('u', 'Mudanza y arreglos', 800)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el alquiler.'); const g = v.m * pos(v.g), t = v.m + g + pos(v.a) + pos(v.u); return salida('Necesitas al entrar', t, [['Primer mes', v.m], ['Depósito, que se recupera', g], ['Contrato', pos(v.a)], ['Mudanza y arreglos', pos(v.u)], ['Ingreso recomendado del hogar', v.m / .3]], `Ten listos <strong>${$f(t)}</strong>.`, { barra: [['Primer mes', v.m, COR.a], ['Depósito', g, COR.c], ['Contrato', pos(v.a), COR.b], ['Mudanza', pos(v.u), COR.d]] }); },
    claves: [/alquil|arrend|\brenta\b/], desdeTexto: conM
  });

  T({
    id: 'alquilar-o-comprar', prioridad: 17, titulo: 'Alquilar o comprar', corto: 'Qué te deja mejor en unos años.',
    desc: 'Compara comprar con un crédito y alquilar mientras inviertes la diferencia, a los años que elijas.',
    fuentes: [F.banguat], ayuda: 'Quien compra paga enganche, gastos, cuota y mantenimiento, y al final tiene la casa menos la deuda. Quien alquila invierte el enganche y lo que se ahorra cada mes. Los gastos de compra se cuentan como 5.5% del precio, para una casa usada. Las subidas de precios son ejemplos.',
    campos: [din('p', 'Precio de la casa', 700000), pct('e', 'Enganche', 10), pct('t', 'Tasa del crédito', D.tasa.vivienda), num('y', 'Plazo', 25, 'años'), din('a', 'Alquiler de algo parecido', 4500), pct('m', 'Mantenimiento por año, del precio', 1), pct('s', 'Subida de la casa por año', 4), pct('i', 'Subida del alquiler por año', 4), pct('r', 'Lo que rinden tus ahorros por año', 5), num('k', 'Años a comparar', 10, 'años')],
    calcular(v) {
      const N = entero(v.y) * 12, K = Math.min(60, entero(v.k)) * 12; if (!(v.p > 0 && N && K && v.a > 0)) return error('Completa los datos.');
      const ent = v.p * pos(v.e) / 100, g = v.p * .055, i = pos(v.t) / 1200, r = pos(v.r) / 1200, c = pago(v.p - ent, i, N); let s = v.p - ent, inv = ent + g, casa = 0;
      for (let q = 0; q < K; q++) { const y = Math.floor(q / 12), cuo = q < N ? c : 0, man = v.p * Math.pow(1 + (v.s || 0) / 100, y) * pos(v.m) / 1200, al = v.a * Math.pow(1 + pos(v.i) / 100, y); if (q < N) s = s * (1 + i) - c; const d = cuo + man - al; inv = inv * (1 + r) + Math.max(0, d); casa = casa * (1 + r) + Math.max(0, -d); }
      const x = v.p * Math.pow(1 + (v.s || 0) / 100, K / 12) - pos(s) + casa, d = x - inv;
      return salida(d >= 0 ? 'Comprando tienes más' : 'Alquilando tienes más', Math.abs(d), [['Cuota del crédito', c], ['Enganche y gastos', ent + g], ['Patrimonio si compras', x], ['Patrimonio si alquilas', inv]], `A los ${entero(v.k)} años, ${d >= 0 ? 'comprar' : 'alquilar e invertir la diferencia'} te deja <strong>${$f(Math.abs(d))}</strong> más. Cambia la subida de la casa y mira cómo se mueve.`);
    },
    claves: [/alquilar o comprar|comprar o alquilar/]
  });

  /* Cada departamento tiene una distribuidora principal: EEGSA en el centro, DEOCSA en el occidente y DEORSA en el oriente y el norte */
  const EMP = Object.entries(D.luz).map(([k, x]) => [k, x[0]]);
  const deEmp = h => /deocsa|xela|quetzaltenango|huehue|quiche|solola|san marcos|occidente/.test(h.texto) ? 'deocsa' : /deorsa|coban|verapaz|peten|izabal|zacapa|oriente|chiquimula/.test(h.texto) ? 'deorsa' : undefined;
  T({
    id: 'factura-de-luz', prioridad: 9, titulo: 'Calculadora de la factura de luz', tituloCorto: 'Factura de luz', corto: 'EEGSA, DEOCSA y DEORSA, con tarifa social.',
    desc: 'Estima tu factura de luz según los kWh y tu empresa, con la tarifa social, el aporte del INDE, el IVA y el alumbrado.',
    fuentes: [F.luz, F.cnee], ayuda: `Tarifas del 1 de noviembre de 2026 al ${D.luzHasta}. Hasta 300 kWh por mes rige la tarifa social y desde ahí la no social, un poco más cara. Si gastas 100 kWh o menos, el INDE paga una parte del precio. A todo se le suma 12% de IVA y la tasa de alumbrado de tu municipalidad, que va aparte: mira tu factura y escríbela.`,
    campos: [num('m', 'Consumo del mes', 180, 'kWh'), op('e', 'Tu empresa', 'eegsa', EMP), din('a', 'Alumbrado público', 25)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe tu consumo.'); const x = luz(v.m, v.e), i = (x.fijo + x.energia) * .12, t = x.fijo + x.energia + i + pos(v.a); return salida('Pagas cerca de', t, [['Energía', x.energia], ['Cargo fijo', x.fijo], ['IVA', i], ['Alumbrado', pos(v.a)], x.aporte && ['Te ahorra el aporte del INDE', x.aporte * 1.12], ['Precio por kWh, con todo', t / v.m]], [`Tu factura sería de unos <strong>${$f(t)}</strong>.`, v.m > 100 && v.m <= 140 ? `Con 100 kWh pagarías cerca de ${$f(reciboLuz(100, v.e, v.a))}: ahí entra el aporte del INDE.` : v.m > 300 ? 'Pasaste de 300 kWh: ya no te toca la tarifa social.' : ''], { barra: [['Energía', x.energia, COR.a], ['Cargo fijo', x.fijo, COR.d], ['IVA', i, COR.b], ['Alumbrado', pos(v.a), COR.c]] }); },
    claves: [/\bluz\b|kwh|electric|eegsa|energuate|deocsa|deorsa/], desdeTexto: h => ({ m: primero(h), e: deEmp(h) })
  });

  const AP = { refri: ['Refrigeradora', 60, 24], ducha: ['Ducha eléctrica', 4500, .5], plancha: ['Plancha', 1200, .4], lavadora: ['Lavadora', 500, .7], secadora: ['Secadora de ropa', 4000, .4], aire: ['Aire acondicionado de 12,000 BTU', 1100, 8], vent: ['Ventilador', 60, 10], micro: ['Microondas', 1200, .3], estufa: ['Estufa eléctrica, una hornilla', 1500, 1.5], tv: ['Televisor', 100, 5], compu: ['Computadora de escritorio', 200, 6], foco: ['Foco LED', 9, 6] };
  T({
    id: 'gasto-de-un-aparato', prioridad: 13, titulo: 'Cuánta luz gasta la ducha y otros aparatos', tituloCorto: 'Gasto de un aparato', corto: 'En quetzales por mes.',
    desc: 'Mira cuánto suma a tu factura de luz la ducha eléctrica, la refrigeradora o cualquier aparato según las horas de uso.',
    fuentes: [F.luz], ayuda: 'Los vatios son de referencia: el dato exacto está en la etiqueta. El gasto es la diferencia entre tu factura con y sin el aparato. Si te hace pasar de 100 kWh, pesa mucho más porque pierdes el aporte del INDE.',
    campos: [op('a', 'Aparato', 'ducha', Object.entries(AP).map(([k, x]) => [k, x[0]])), num('w', 'Vatios (vacío: referencia)', '', 'W'), num('h', 'Horas por día (vacío: referencia)', '', 'horas'), num('k', 'Consumo del resto de la casa', 90, 'kWh'), op('e', 'Tu empresa', 'eegsa', EMP)],
    calcular(v) { const A = AP[v.a], w = v.w > 0 ? v.w : A[1], h = v.h > 0 ? Math.min(24, v.h) : A[2], e = w * h * 30 / 1000, k = pos(v.k), r = q => reciboLuz(q, v.e, 0), x = r(k + e) - r(k); return salida('Suma por mes', x, [['Consumo', e, 'num', 'kWh'], ['Horas por día', h, 'num'], ['Por año', x * 12], ['Consumo total de la casa', k + e, 'num', 'kWh']], [`${A[0]}: cerca de <strong>${$f(x)}</strong> más por mes.`, k <= 100 && k + e > 100 ? 'Con este aparato pasas de 100 kWh y pierdes el aporte del INDE.' : '']); },
    claves: [/ducha|electrodomestico|refriger|secadora|ventilador|aire acondicionado|plancha/], desdeTexto: h => ({ a: /refriger/.test(h.texto) ? 'refri' : /secadora/.test(h.texto) ? 'secadora' : /plancha/.test(h.texto) ? 'plancha' : /aire/.test(h.texto) ? 'aire' : /ventilador/.test(h.texto) ? 'vent' : 'ducha', h: h.horas })
  });

  const LB = [['25', '25 libras'], ['35', '35 libras'], ['40', '40 libras'], ['60', '60 libras'], ['100', '100 libras']];
  T({
    id: 'tambo-de-gas', prioridad: 11, titulo: 'Precio del cilindro de gas propano', tituloCorto: 'Cilindro de gas', corto: 'Por empresa, por libra y gasto al mes.',
    desc: 'Compara el precio del cilindro de gas de 25, 35 y 100 libras en cada empresa y calcula cuánto gastas por mes.',
    fuentes: [F.mem], ayuda: `Precios de venta en planta o expendio que informó el Ministerio de Energía y Minas el ${D.gasolinaFecha}. La entrega a domicilio y las tiendas cobran más. El gas propano no paga IVA hasta el 30 de junio de 2027.`,
    campos: [op('l', 'Cilindro', '25', LB), num('d', 'Días que te dura', 35, 'días'), din('e', 'Lo que pagas por la entrega', 5)],
    calcular(v) { const L = Object.values(D.gas).filter(x => x[1][v.l]).map(x => [x[0], x[1][v.l]]).sort((a, b) => a[1] - b[1]), p = L[0][1]; if (!(v.d > 0)) return error('Escribe cuántos días te dura.'); const t = p + pos(v.e); return salida('El más barato', p, [...L.map(x => [x[0], x[1]]), ['Por libra', p / v.l], ['Gasto por mes, con entrega', t * 30 / v.d], ['Gasto por año', t * 365 / v.d]], `El cilindro de ${v.l} libras cuesta desde <strong>${$f(p)}</strong>. Pésalo al recibirlo: el vacío lleva su peso (tara) marcado.`); },
    claves: [/\bgas\b(?!olina)|tambo|cilindro|propano/], desdeTexto: h => ({ l: (/\b(25|35|40|60|100)\b/.exec(h.texto) || [])[1] })
  });

  T({
    id: 'canasta-basica', prioridad: 12, titulo: 'Canasta básica en Guatemala', tituloCorto: 'Canasta básica', corto: 'Para tu familia, en la ciudad o el campo.',
    desc: 'Calcula cuánto cuesta la canasta básica de alimentos y la ampliada para tu familia y cuántos salarios mínimos hacen falta.',
    fuentes: [F.ine], ayuda: `Son los costos por persona y por mes que publicó el INE para noviembre de 2026: ${$f(D.canasta.u[1])} de alimentos en la ciudad y ${$f(D.canasta.r[1])} en el campo. La ampliada suma vivienda, transporte, ropa, salud y educación. Se multiplica por persona, aunque un niño pequeño gasta menos.`,
    campos: [num('k', 'Personas en tu casa', 4, 'personas'), op('z', 'Dónde viven', 'u', [['u', D.canasta.u[0]], ['r', D.canasta.r[0]]]), din('m', 'Ingreso de la familia por mes', 7000)],
    calcular(v) { const k = entero(v.k), [, a, b] = D.canasta[v.z], m = pos(v.m), q = D.minimo.no[2][1] + D.bono; if (!k) return error('Escribe cuántas personas son.'); return salida('Alimentos por mes', a * k, [['Canasta ampliada, con todo', b * k], ['Por persona y por día, en comida', a / 30.4], ['Salarios mínimos para la ampliada', b * k / q, 'num'], m && ['Comida, de tu ingreso', a * k / m * 100, 'pct'], m && [m >= b * k ? 'Les sobran de la ampliada' : 'Les faltan para la ampliada', Math.abs(m - b * k)]], `Para ${k} personas la comida cuesta cerca de <strong>${$f(a * k)}</strong> por mes.`); },
    claves: [/canasta|comida.*(mes|familia)/], desdeTexto: h => ({ z: /rural|campo|aldea/.test(h.texto) ? 'r' : undefined })
  });

  T({
    id: 'subida-de-alquiler', prioridad: 18, titulo: 'Subida del alquiler: es mucho o poco', tituloCorto: 'Subida del alquiler', corto: 'Comparada con la inflación.',
    desc: 'Compara lo que te quieren subir del alquiler con la inflación de Guatemala y mira cuánto pagarías de más en el año.',
    fuentes: [F.ine], ayuda: `No hay un tope legal para subir un alquiler: vale lo que dice el contrato. La inflación de un año a noviembre de 2026 fue de ${n(D.inflacion)}% y sirve como punto de partida para negociar.`,
    campos: [din('a', 'Alquiler de hoy', 3500), din('b', 'Alquiler que te piden', 3900), num('y', 'Años desde la última subida', 1, 'años')],
    calcular(v) { if (!(v.a > 0 && v.b > 0)) return error('Completa los dos montos.'); const q = v.a * Math.pow(1 + D.inflacion / 100, Math.max(1, pos(v.y))), p = (v.b / v.a - 1) * 100; return salida('Te suben', p, [['Subiendo solo la inflación sería', q], ['Pagas de más por mes', v.b - v.a], ['Pagas de más por año', (v.b - v.a) * 12]], v.b > q ? `La subida es mayor que la inflación. Puedes proponer <strong>${$f(q)}</strong>.` : 'La subida no pasa la inflación.', { f: 'pct' }); },
    claves: [/sub(ir|ida|e|en).*alquiler|aumento.*alquiler/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });

  /* ---------- Carro y transporte ---------- */
  T({
    id: 'gasto-gasolina', prioridad: 10, titulo: 'Precio de la gasolina y gasto por mes', tituloCorto: 'Gasto en gasolina', corto: 'Por galón, por tanque y por kilómetro.',
    desc: 'Calcula cuánto cuesta llenar el tanque y cuánto gastas por mes con gasolina súper, regular o diésel en Guatemala.',
    fuentes: [F.mem], ayuda: notaGas,
    campos: [op('c', 'Combustible', 'reg', COMB), op('s', 'Cargas en', 'a', SERV), num('g', 'Tanque', 12, 'galones'), num('k', 'Kilómetros por mes', 1000, 'km'), num('r', 'Rendimiento', 38, 'km por galón')],
    calcular(v) { const p = galon(v.c, v.s); if (!(v.g > 0 && v.r > 0)) return error('Completa el tanque y el rendimiento.'); const m = pos(v.k) / v.r * p; return salida('Llenar el tanque', v.g * p, [['Precio por galón', p], ['Gasto por mes', m], ['Costo por kilómetro', p / v.r], ['Kilómetros con un tanque', v.g * v.r, 'num', 'km'], ['Con Q100 compras', 100 / p, 'num', 'galones'], v.s === 'c' && ['Autoservicio te ahorra por mes', pos(v.k) / v.r * (p - galon(v.c))]], `Un tanque de ${n(v.g)} galones cuesta <strong>${$f(v.g * p)}</strong> y en el mes gastas ${$f(m)}.`); },
    claves: [/gasolina|diesel|combustible|tanque/], desdeTexto: h => ({ c: deComb(h) })
  });

  const VI = { antigua: ['Antigua Guatemala', 45], escuintla: ['Escuintla', 60], puerto: ['Puerto San José', 110], monterrico: ['Monterrico', 125], pana: ['Panajachel', 145], reu: ['Retalhuleu', 190], xela: ['Quetzaltenango', 205], coban: ['Cobán', 215], esqui: ['Esquipulas', 225], huehue: ['Huehuetenango', 265], rio: ['Río Dulce', 275], barrios: ['Puerto Barrios', 295], flores: ['Flores, Petén', 490] };
  T({
    id: 'costo-viaje', prioridad: 11, titulo: 'Costo de un viaje al interior en carro', tituloCorto: 'Costo de un viaje', corto: 'Gasolina, parqueo y por persona.',
    desc: 'Calcula cuánto gastas en gasolina para viajar en carro por Guatemala y cuánto pone cada persona.',
    fuentes: [F.mem], ayuda: `${notaGas} Las distancias desde la capital son aproximadas.`,
    campos: [op('d', 'Viaje desde la capital a', 'xela', [...Object.entries(VI).map(([k, x]) => [k, `${x[0]} (${x[1]} km)`]), ['otro', 'Otro: escribo los kilómetros']]), num('m', 'Kilómetros de ida, si elegiste otro', '', 'km'), op('v', '¿Ida y vuelta?', '2', [['2', 'Sí'], ['1', 'Solo ida']]), op('c', 'Combustible', 'reg', COMB), num('r', 'Rendimiento', 42, 'km por galón'), din('p', 'Parqueo y otros gastos', 50), num('q', 'Personas', 3, 'personas')],
    calcular(v) { const km = v.d === 'otro' ? pos(v.m) : VI[v.d][1]; if (!(km && v.r > 0)) return error('Completa los kilómetros y el rendimiento.'); const g = km * v.v / v.r, a = g * galon(v.c), t = a + pos(v.p), q = Math.max(1, entero(v.q)); return salida('Costo del viaje', t, [['Combustible', a], ['Parqueo y otros', pos(v.p)], ['Por persona', t / q], ['Galones', g, 'num'], ['Kilómetros en total', km * v.v, 'num', 'km']], `El viaje cuesta <strong>${$f(t)}</strong>, o ${$f(t / q)} por persona.`, { barra: [['Combustible', a, COR.a], ['Otros', pos(v.p), COR.c]] }); },
    claves: [/viaj/], desdeTexto: h => ({ d: /antigua/.test(h.texto) ? 'antigua' : /xela|quetzaltenango/.test(h.texto) ? 'xela' : /coban/.test(h.texto) ? 'coban' : /peten|flores|tikal/.test(h.texto) ? 'flores' : /atitlan|panajachel/.test(h.texto) ? 'pana' : /puerto barrios|livingston/.test(h.texto) ? 'barrios' : /esquipulas/.test(h.texto) ? 'esqui' : undefined })
  });

  T({
    id: 'carro-o-transmetro', prioridad: 15, titulo: 'Ir en carro, en moto o en Transmetro', tituloCorto: 'Carro, moto o Transmetro', corto: 'Gasto por mes de ir a trabajar.',
    desc: 'Compara cuánto gastas por mes yendo a trabajar en carro, en moto o en Transmetro.',
    fuentes: [F.mem, F.transmetro], ayuda: 'El Transmetro cuesta Q1 por viaje y Q2 el expreso. Para la moto usamos 120 kilómetros por galón. Se cuenta gasolina regular, parqueo y un desgaste de Q0.50 por kilómetro en carro y Q0.20 en moto.',
    campos: [num('k', 'Kilómetros por día, ida y vuelta', 24, 'km'), num('r', 'Rendimiento del carro', 32, 'km por galón'), din('e', 'Parqueo por día', 25), din('t', 'Pasajes por día, ida y vuelta', 2), num('d', 'Días por mes', 22, 'días')],
    calcular(v) { if (!(v.k > 0 && v.r > 0 && v.d > 0)) return error('Completa los datos.'); const g = galon('reg'), a = (v.k / v.r * g + pos(v.e) + v.k * .5) * v.d, m = (v.k / 120 * g + v.k * .2) * v.d, b = pos(v.t) * v.d; return salida('Ahorras dejando el carro', a - b, [['En carro, por mes', a], ['En moto, por mes', m], ['En Transmetro o bus, por mes', b], ['Ahorro por año', (a - b) * 12]], `En Transmetro gastas <strong>${$f(a - b)}</strong> menos por mes que en carro.`); },
    claves: [/transmetro|transporte publico|pasaje|camioneta/]
  });

  T({
    id: 'costo-de-tener-carro', prioridad: 16, titulo: 'Cuánto cuesta tener carro', tituloCorto: 'Costo de tener carro', corto: 'Gasolina, seguro, calcomanía y desgaste.',
    desc: 'Suma todos los gastos de tu carro en el año y mira cuánto te sale por mes y por kilómetro.',
    fuentes: [F.mem, F.sat], ayuda: 'Usa gasolina regular en autoservicio. El seguro, el mantenimiento, la calcomanía y la pérdida de valor son ejemplos que puedes cambiar.',
    campos: [din('m', 'Valor del carro', 80000), num('k', 'Kilómetros por año', 12000, 'km'), num('r', 'Rendimiento', 38, 'km por galón'), din('s', 'Seguro por año', 3500), din('t', 'Mantenimiento y llantas por año', 4000), din('g', 'Calcomanía y parqueos por año', 2500), pct('d', 'Pérdida de valor por año', 8)],
    calcular(v) { if (!(v.m > 0 && v.k > 0 && v.r > 0)) return error('Completa el valor, los kilómetros y el rendimiento.'); const g = v.k / v.r * galon('reg'), d = v.m * pos(v.d) / 100, o = pos(v.s) + pos(v.t) + pos(v.g), t = g + d + o; return salida('Costo por mes', t / 12, [['Gasolina por año', g], ['Seguro, mantenimiento y calcomanía', o], ['Pérdida de valor', d], ['Costo por kilómetro', t / v.k]], `Tener el carro te cuesta <strong>${$f(t / 12)}</strong> por mes.`, { barra: [['Gasolina', g, COR.a], ['Seguro y mantenimiento', o, COR.c], ['Pérdida de valor', d, COR.d]] }); },
    claves: [/^(?!.*viaj).*(costo|cuesta|gasto|mantener).*\b(carro|auto)\b/], desdeTexto: conM
  });

  const MUL = { cel: ['Usar el celular al manejar', 100], dir: ['No poner la vía o la señal', 100], sen: ['No respetar una señal', 100], cin: ['No llevar cinturón', 200], tar: ['No llevar la licencia o la tarjeta de circulación', 200], lla: ['Llantas lisas', 200], vel: ['Exceso de velocidad', 300], ven: ['Licencia vencida', 300], pea: ['No dar paso a un peatón', 300], lic: ['Manejar sin licencia', 400], cas: ['Moto sin casco', 500], pla: ['Circular sin placas', 500], pas: ['Llevar más pasajeros de los permitidos', 500], agr: ['Dañar señales o agredir a un agente', 1000], car: ['Carreras en la calle', 25000] };
  T({
    id: 'multas-de-transito', prioridad: 12, titulo: 'Multas de tránsito: cuánto cuestan', tituloCorto: 'Multas de tránsito', corto: 'Velocidad, celular, casco y más.',
    desc: 'Mira cuánto cuesta cada multa de tránsito en Guatemala y cuánto ahorras si la pagas pronto.',
    fuentes: [F.multas], ayuda: 'Los montos salen del Reglamento de Tránsito. Hay 25% de descuento si pagas en los primeros días: confirma el plazo en la boleta. En la capital, Mixco, Villa Nueva y otros municipios las pone la Policía Municipal de Tránsito, que puede cobrar además grúa y depósito. Las multas pendientes traban la calcomanía y el traspaso.',
    campos: [op('q', 'Infracción', 'vel', Object.entries(MUL).map(([k, x]) => [k, x[0]])), num('k', 'Cantidad de boletas', 1), siNo('p', '¿La pagas dentro del plazo con descuento?', 'si')],
    calcular(v) { const [t, x] = MUL[v.q], k = Math.max(1, entero(v.k)), d = v.p === 'si' ? x * k * .25 : 0; return salida('Pagas', x * k - d, [['Multa', x * k], d && ['Descuento de 25%', 0 - d]], `${t}: <strong>${$f(x * k - d)}</strong>.`); },
    claves: [/multa|remision|infraccion|exceso de velocidad/], desdeTexto: h => ({ q: /celular/.test(h.texto) ? 'cel' : /casco/.test(h.texto) ? 'cas' : /cinturon/.test(h.texto) ? 'cin' : /sin licencia/.test(h.texto) ? 'lic' : /placa/.test(h.texto) ? 'pla' : undefined })
  });

  const ATR = [['0', 'No está vencida, o hace 30 días o menos', 0], ['1', 'Hasta un año', 50], ['2', 'De uno a dos años', 100], ['3', 'De dos a tres años', 150], ['4', 'De tres a cuatro años', 200], ['5', 'De cuatro a cinco años', 250], ['6', 'Más de cinco años', 300]];
  T({
    id: 'licencia-de-conducir', prioridad: 13, titulo: 'Cuánto cuesta la licencia de conducir', tituloCorto: 'Licencia de conducir', corto: 'Por uno a cinco años, con recargos.',
    desc: 'Calcula cuánto pagas por sacar, renovar o reponer la licencia de conducir en Guatemala según los años.',
    fuentes: [F.licencia], ayuda: 'La licencia cuesta Q100 por un año, Q185 por dos, Q260 por tres, Q320 por cuatro y Q390 por cinco. Para sacarla por primera vez hay que pagar también la evaluación de CECOVE, que cuesta Q700. Si la dejas vencer hay un recargo según el tiempo. El examen de la vista se paga aparte.',
    campos: [op('q', 'Trámite', 'r', [['r', 'Renovar'], ['p', 'Primera licencia'], ['d', 'Reposición por pérdida']]), op('y', 'Por cuántos años', '3', [['1', '1 año'], ['2', '2 años'], ['3', '3 años'], ['4', '4 años'], ['5', '5 años']]), op('a', 'Está vencida hace', '0', ATR.map(x => [x[0], x[1]])), din('e', 'Examen de la vista', 40)],
    calcular(v) { const l = v.q === 'd' ? 100 : [100, 185, 260, 320, 390][v.y - 1], c = v.q === 'p' ? 700 : 0, r = v.q === 'r' ? ATR[+v.a][2] : 0, e = v.q === 'd' ? 0 : pos(v.e), t = l + c + r + e; return salida('Total', t, [[v.q === 'd' ? 'Reposición' : 'Licencia', l], c && ['Evaluación de CECOVE', c], r && ['Recargo por atraso', r], e && ['Examen de la vista', e], v.q !== 'd' && ['Por cada año', l / v.y]], `Prepara <strong>${$f(t)}</strong>.${v.q === 'd' ? '' : ' Cuantos más años elijas, menos pagas por cada uno.'}`); },
    claves: [/licencia.*(conducir|manejar)|(sacar|renovar).*licencia|maycom|cecove/], desdeTexto: h => ({ q: /primera|sacar/.test(h.texto) ? 'p' : undefined })
  });

  /* ---------- Trámites y fechas ---------- */
  const DOC = { a: ['DPI de adulto, reposición', 100], b: ['Reposición del documento de un menor', 80], c: ['Certificación de nacimiento', 15], d: ['Otras certificaciones (matrimonio, defunción)', 25], e: ['Certificación literal', 75] };
  P({
    id: 'dpi-y-certificaciones', prioridad: 12, titulo: 'Costo del DPI y las certificaciones del RENAP', tituloCorto: 'DPI y certificaciones', corto: 'Con las tarifas nuevas de diciembre de 2026.',
    desc: 'Calcula cuánto pagas en el RENAP por el DPI, la partida de nacimiento y otras certificaciones para tu familia.',
    fuentes: [F.renap], ayuda: 'Son las tarifas que subieron el 23 de diciembre de 2026 (Acuerdo 54-2026): Q100 el DPI de adulto, Q80 la reposición del documento de un menor, que la primera vez es gratis, Q15 la certificación de nacimiento, Q25 las demás y Q75 la literal. Las certificaciones se pueden pedir por internet.',
    campos: [num('a', 'DPI de adultos', 1), num('b', 'Reposición de documento de menores', 0), num('c', 'Certificaciones de nacimiento', 2), num('d', 'Otras certificaciones', 0), num('e', 'Certificaciones literales', 0)],
    calcular(v) { const L = Object.entries(DOC).filter(([k]) => entero(v[k])), t = L.reduce((s, [k, x]) => s + entero(v[k]) * x[1], 0); return salida('Total', t, L.map(([k, x]) => [`${x[0]} (${entero(v[k])})`, entero(v[k]) * x[1]]), L.length ? `Necesitas <strong>${$f(t)}</strong>.` : 'Pon cuántos documentos necesitas.'); },
    claves: [/\bdpi\b|renap|partida de nacimiento|certificacion/]
  });

  P({
    id: 'pasaporte', prioridad: 12, titulo: 'Cuánto cuesta el pasaporte guatemalteco', tituloCorto: 'Pasaporte', corto: 'Por 5 o 10 años, en quetzales.',
    desc: 'Calcula cuánto cuesta en quetzales el pasaporte guatemalteco de 5 y de 10 años para ti y tu familia.',
    fuentes: [F.migracion, F.dolar], ayuda: 'Cuesta US$50 por cinco años y US$85 por diez. Se paga en quetzales al cambio del día en Banrural. Los menores solo pueden sacar el de cinco años. Pide tu cita en la página de Migración: es gratis.',
    campos: [num('a', 'Pasaportes de 5 años', 1), num('b', 'Pasaportes de 10 años', 1), num('t', 'Tipo de cambio', D.dolar, 'quetzales por dólar')],
    calcular(v) { const u = entero(v.a) * 50 + entero(v.b) * 85; if (!(u && v.t > 0)) return error('Pon cuántos pasaportes necesitas.'); return salida('Total', u * v.t, [['En dólares', u, 'usd'], ['El de 5 años, por año', 10 * v.t], ['El de 10 años, por año', 8.5 * v.t]], `Prepara cerca de <strong>${$f(u * v.t)}</strong>.`); },
    claves: [/pasaporte/]
  });

  const DIA = d => d.toLocaleDateString('es-GT', { weekday: 'long', day: 'numeric', month: 'long' });
  P({
    id: 'asuetos', prioridad: 10, titulo: 'Asuetos en Guatemala 2027', corto: 'Próximo día libre y descansos largos.',
    desc: 'Mira todos los asuetos de Guatemala en 2027 y cuánto falta para el próximo día libre.',
    fuentes: [F.asuetos, F.codigo], ayuda: 'Son los días de descanso pagado del artículo 127 del Código de Trabajo. El Día del Ejército, 30 de junio, se corre a un lunes. El 24 y el 31 de diciembre son libres desde el mediodía. Además es asueto la fiesta de cada localidad, como el 15 de agosto en la capital, el 10 de mayo para las madres que trabajan y el 26 de abril para las secretarias.',
    campos: [num('y', 'Año', 2027)],
    calcular(v) { const y = entero(v.y); if (y < 2026 || y > 2030) return error('Pon un año entre 2026 y 2030.'); const L = feriados(y), h = new Date(); h.setHours(0, 0, 0, 0); const p = L.find(x => x[0] >= h) || L[0], l = L.filter(x => !x[2] && [1, 5].includes(x[0].getDay())).length; return salida(p[0] >= h ? 'Próximo asueto' : 'Primer asueto', DIA(p[0]), L.map(x => [x[1], DIA(x[0]), 'texto']), [`${p[1]}${p[0] > h ? `: ${dias(h, p[0]) === 1 ? 'falta <strong>1 día</strong>' : `faltan <strong>${dias(h, p[0])} días</strong>`}` : ''}.`, `En ${y} hay ${l} asuetos que caen lunes o viernes.`], { f: 'texto' }); },
    claves: [/asueto|feriado|semana santa|puente|dia libre/]
  });

  P({
    id: 'dias-habiles', prioridad: 14, titulo: 'Días hábiles en Guatemala', tituloCorto: 'Días hábiles', corto: 'Sin fines de semana ni asuetos.',
    desc: 'Cuenta los días hábiles entre dos fechas, con los asuetos nacionales de Guatemala.',
    fuentes: [F.asuetos], ayuda: 'No cuenta sábados, domingos ni asuetos de día completo. El 24 y el 31 de diciembre, que son de medio día, sí cuentan. No incluye la fiesta de tu municipio. Un juzgado o una oficina puede tener días inhábiles propios.',
    campos: [dt('a', 'Desde', '2027-03-15'), dt('b', 'Hasta', '2027-04-02')],
    calcular(v) { const a = parse(v.a), b = parse(v.b); if (!a || !b || b < a || dias(a, b) > 4000) return error('Revisa las fechas.'); const M = new Map(); for (let y = a.getFullYear(); y <= b.getFullYear(); y++) feriados(y).filter(x => !x[2]).forEach(x => M.set(+x[0], x[1])); let k = 0; const N = []; for (let d = a; d <= b; d = mas(d, 1)) { if (d.getDay() % 6 === 0) continue; if (M.has(+d)) N.push(M.get(+d)); else k++; } return salida('Días hábiles', k, [['Días corridos', dias(a, b) + 1, 'num'], ['Asuetos que caen en día hábil', N.length, 'num'], N.length && ['Cuáles', N.join(', '), 'texto']], `Del ${fecha(a)} al ${fecha(b)}, contando los dos, hay <strong>${k} días hábiles</strong>.`, { f: 'num', u: 'días' }); },
    claves: [/dias habiles|dias laborables/]
  });

  /* Áreas en varas cuadradas: la manzana tiene 10,000; la cuerda cambia según el lugar */
  const AREA = { c20: ['Cuerda de 20 varas', 400], c25: ['Cuerda de 25 varas', 625], c30: ['Cuerda de 30 varas', 900], c40: ['Cuerda de 40 varas', 1600], c50: ['Cuerda de 50 varas', 2500], man: ['Manzana', 10000], cab: ['Caballería', 645816], v2: ['Vara cuadrada', 1], m2: ['Metro cuadrado', 1 / D.vara], ha: ['Hectárea', 10000 / D.vara] };
  P({
    id: 'manzanas-y-cuerdas', prioridad: 9, titulo: 'Manzanas, cuerdas y varas a metros cuadrados', tituloCorto: 'Manzanas y cuerdas', corto: 'Para medir y comparar terrenos.',
    desc: 'Convierte manzanas, cuerdas, varas y caballerías a metros cuadrados y hectáreas, y calcula el precio por vara de un terreno.',
    fuentes: [F.medidas], ayuda: 'Una vara mide 0.8359 metros y una vara cuadrada, 0.6987 metros cuadrados. La manzana tiene 10,000 varas cuadradas, casi 6,987 metros cuadrados. La cuerda cambia según el lugar: puede ser de 20, 25, 30, 40 o 50 varas por lado. Pregunta siempre de cuántas varas es antes de comprar.',
    campos: [num('m', 'Cantidad', 2), op('u', 'Medida', 'c40', Object.entries(AREA).map(([k, x]) => [k, x[0]])), din('p', 'Precio de todo el terreno (opcional)', 0)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe la cantidad.'); const q = v.m * AREA[v.u][1], m = q * D.vara, p = pos(v.p); return salida('Metros cuadrados', m, [['Varas cuadradas', q, 'num'], ['Manzanas', q / 10000, 'num'], ['Hectáreas', m / 10000, 'num'], ['Cuerdas de 25 varas', q / 625, 'num'], ['Cuerdas de 40 varas', q / 1600, 'num'], p && ['Precio por vara cuadrada', p / q], p && ['Precio por metro cuadrado', p / m]], `Son <strong>${n(m)} m²</strong>, o ${n(q)} varas cuadradas.`, { f: 'num', u: 'm²' }); },
    claves: [/manzana|cuerda|\bvaras?\b|caballeria|terreno/], desdeTexto: h => ({ m: primero(h), u: /manzana/.test(h.texto) ? 'man' : /caballeria/.test(h.texto) ? 'cab' : /vara/.test(h.texto) && !/cuerda/.test(h.texto) ? 'v2' : undefined })
  });

  P({
    id: 'quintales-y-libras', prioridad: 13, titulo: 'Quintales, arrobas y libras a kilos', tituloCorto: 'Quintales y libras', corto: 'Y cuánto vale la libra.',
    desc: 'Convierte quintales, arrobas y libras a kilos, y calcula el precio por libra de lo que compras o vendes por quintal.',
    fuentes: [F.medidas], ayuda: 'Un quintal son 100 libras y una arroba, 25. Usamos la libra inglesa de 0.4536 kilos, así que el quintal pesa 45.36 kilos; en algunas cosechas se redondea a 46. El café se compra por quintal en cereza, pergamino u oro, y no son lo mismo.',
    campos: [num('m', 'Cantidad', 3), op('u', 'Medida', 'q', [['q', 'Quintales'], ['a', 'Arrobas'], ['l', 'Libras'], ['k', 'Kilos']]), din('p', 'Precio por quintal', 200)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe la cantidad.'); const l = v.m * { q: 100, a: 25, l: 1, k: 1 / .45359237 }[v.u]; return salida('Libras', l, [['Kilos', l * .45359237, 'num'], ['Quintales', l / 100, 'num'], ['Arrobas', l / 25, 'num'], v.p > 0 && ['Precio por libra', v.p / 100], v.p > 0 && ['Vale en total', v.p * l / 100]], `Son <strong>${n(l)} libras</strong>, o ${n(l * .45359237)} kilos.`, { f: 'num', u: 'libras' }); },
    claves: [/quintal|arroba|\blibras?\b/], desdeTexto: h => ({ m: primero(h), u: /arroba/.test(h.texto) ? 'a' : /quintal/.test(h.texto) ? undefined : 'l' })
  });
})();
