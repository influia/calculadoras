/* República Dominicana: casa, luz, carro, trámites, ayudas y fechas */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.do.util;
  const { $f, n, D, F, entero, pos, pago, mensual, parse, mas, dias, fecha, feriados, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const H = d => R(Object.assign({ cat: 'hogar' }, d)), T = d => R(Object.assign({ cat: 'utiles' }, d));
  const GAL = Object.entries(D.galon).map(([k, v]) => [k, v[0]]), galon = k => D.galon[k][1];
  const RM = u => 'https://revistamercado.do/' + u;
  const F_LIC = { t: 'CDN: cuánto cuesta la licencia', url: 'https://cdn.com.do/nacionales/cuanto-cuesta-obtener-la-licencia-por-primera-vez-y-renovarla/' };
  const F_PAS = { t: 'Revista Mercado: costo del pasaporte', url: RM('money-invest/daily-news/cuanto-cuesta-renovar-el-pasaporte-en-2026-y-cuanto-tarda-lo-que-cambio-con-el-electronico/') };
  const F_AYU = { t: 'Revista Mercado: bonos del Gobierno', url: RM('money-invest/daily-news/bonos-del-gobierno-rd/') };
  const F_TRA = { t: 'DGII: trámites de vehículos de motor', url: 'https://dgii.gov.do/servicios/Catlogos%20completos/Vehiculos-de-Motor.pdf' };
  /* Tarifa residencial BTS1, enero a marzo de 2027: [hasta, precio]. Con más de 700 kWh todo el consumo va al último precio */
  const LUZ = [[200, 5.97], [300, 8.51], [700, 13.83]], LUZ_ALTA = 14.04;
  const luz = k => { const f = k <= 100 ? 40.33 : 126.81; if (k > 700) return { f, x: k * LUZ_ALTA + f }; let a = 0, s = 0; for (const [h, p] of LUZ) { s += pos(Math.min(k, h) - a) * p; a = h; } return { f, x: s + f }; };

  H({
    id: 'factura-luz', prioridad: 1, titulo: 'Calculadora de la factura de luz', tituloCorto: 'Factura de luz', corto: 'EDESUR, EDENORTE y EDEESTE.',
    desc: 'Calcula cuánto vas a pagar de luz según tus kilovatios, con la tarifa residencial de enero a marzo de 2027.',
    fuentes: [F.luz], ayuda: 'Es la tarifa residencial BTS1, igual en las tres distribuidoras: 5.97 pesos por kWh hasta 200, 8.51 de 201 a 300 y 13.83 de 301 a 700. Si pasas de 700, todo el consumo se cobra a 14.04. El cargo fijo es de 40.33 hasta 100 kWh y de 126.81 si consumes más. La Superintendencia de Electricidad la revisa cada tres meses.',
    campos: [num('k', 'Consumo del mes', 350, 'kWh')],
    calcular(v) { const k = pos(v.k); if (!k) return error('Escribe tu consumo: está en la factura.'); const r = luz(k), m = luz(k * 0.9).x; return salida('Tu factura', r.x, [['Cargo fijo', r.f], ['Energía', r.x - r.f], ['Cada kWh te sale en', r.x / k], ['Si bajas el consumo 10%, ahorras', r.x - m]], [`Por ${n(k)} kWh pagas cerca de <strong>${$f(r.x)}</strong>.`, k > 700 && k < 760 ? `Si bajas a 700 kWh pagarías ${$f(luz(700).x)}: al pasar ese límite sube el precio de todo.` : k > 200 && k <= 300 ? 'Los kWh que pasan de 200 cuestan 43% más.' : k > 300 && k <= 700 ? 'Los kWh que pasan de 300 cuestan más del doble que los primeros 200.' : '']); },
    claves: [/\bluz\b|kwh|edesur|edenorte|edeeste|electric/], desdeTexto: h => ({ k: +(h.texto.match(/(\d[\d.,]*)\s*kwh/) || [])[1]?.replace(/,/g, '') || h.montos[0] })
  });

  H({
    id: 'consumo-aparatos', prioridad: 6, titulo: 'Cuánto gasta el aire, el abanico o la nevera', tituloCorto: 'Consumo de aparatos', corto: 'En kWh y en pesos por mes.',
    desc: 'Calcula cuánta luz consume un aparato por mes y cuánto suma a tu factura con la tarifa dominicana.',
    fuentes: [F.luz], ayuda: 'Los vatios son valores típicos: mira la etiqueta del tuyo. Un aire inverter gasta menos, cerca de la mitad cuando ya enfrió el cuarto. El costo se calcula según lo que ya consumes, porque los kWh de más se pagan al precio más alto.',
    campos: [op('q', 'Aparato', '1100', [['1100', 'Aire acondicionado de 12,000 BTU'], ['1700', 'Aire acondicionado de 18,000 BTU'], ['600', 'Aire inverter de 12,000 BTU'], ['60', 'Abanico'], ['120', 'Nevera, promedio encendida'], ['1000', 'Plancha'], ['750', 'Bomba de agua'], ['100', 'Televisor'], ['4000', 'Calentador de agua']]), num('h', 'Horas por día', 8, 'horas'), num('b', 'Consumo del resto de la casa', 250, 'kWh')],
    calcular(v) { const k = v.q / 1000 * Math.min(24, pos(v.h)) * 30; if (!k) return error('Escribe las horas de uso.'); const a = luz(pos(v.b)).x, x = luz(pos(v.b) + k).x; return salida('Suma a tu factura', x - a, [['Consumo del aparato', k, 'num', 'kWh'], ['Tu factura sería', x], ['Cada hora de uso', (x - a) / (Math.min(24, v.h) * 30)]], `Usarlo ${n(v.h)} horas por día cuesta cerca de <strong>${$f(x - a)}</strong> al mes.`); },
    claves: [/aire acondicionado|abanico|nevera|inverter|cuanto (gasta|consume)/], desdeTexto: h => ({ h: h.horas, q: /abanico/.test(h.texto) ? '60' : /nevera/.test(h.texto) ? '120' : undefined })
  });

  H({
    id: 'inversor-baterias', prioridad: 7, titulo: 'Cuánto dura el inversor cuando se va la luz', tituloCorto: 'Duración del inversor', corto: 'Según tus baterías y lo que enciendes.',
    desc: 'Calcula cuántas horas de luz te da tu inversor con las baterías que tienes y qué pasa si agregas más.',
    fuentes: [], ayuda: 'Una batería de 6 voltios y 225 amperios-hora guarda 1,350 vatios-hora. Las de ácido no conviene gastarlas más de la mitad, y las de litio aguantan 80% o más. El inversor pierde cerca de 15%. Las baterías viejas rinden menos.',
    campos: [num('b', 'Baterías', 4), num('v', 'Voltios de cada una', 6, 'V'), num('a', 'Amperios-hora de cada una', 225, 'Ah'), op('q', 'Tipo', '50', [['50', 'De ácido, de inversor'], ['80', 'De litio']]), num('w', 'Lo que tienes encendido', 350, 'vatios', 'Un abanico, 60. Bombillo LED, 10. Nevera, 120. Televisor, 100.')],
    calcular(v) { const e = pos(v.b) * pos(v.v) * pos(v.a) * v.q / 100 * 0.85; if (!(e > 0 && v.w > 0)) return error('Completa las baterías y el consumo.'); const h = e / v.w; return salida('Te dura cerca de', h, [['Energía que puedes usar', e / 1000, 'num', 'kWh'], ['Con el doble de baterías', h * 2, 'num', 'horas'], ['Apagando 100 vatios', v.w > 100 ? e / (v.w - 100) : h, 'num', 'horas']], `Con ${n(v.w)} vatios encendidos tienes cerca de <strong>${n(h, 1)} horas</strong>.`, { f: 'num', u: 'horas' }); },
    claves: [/inversor|bateria|apagon/], desdeTexto: h => ({ w: primero(h) })
  });

  H({
    id: 'llenar-el-tanque', prioridad: 2, titulo: 'Cuánto cuesta llenar el tanque', tituloCorto: 'Llenar el tanque', corto: 'Con los precios de la semana.',
    desc: 'Calcula cuánto cuesta llenar el tanque de tu carro o motor con los precios oficiales de los combustibles.',
    fuentes: [F.combustibles], ayuda: `Los precios son los mismos en todo el país y los fija el Ministerio de Industria y Comercio cada semana. Estos rigen hasta el ${D.galonHasta}. Un carro pequeño carga entre 10 y 12 galones; una yipeta, de 15 a 20.`,
    campos: [op('q', 'Combustible', 'regular', GAL), num('g', 'Galones', 12, 'galones'), num('k', 'Kilómetros por galón', 40, 'km')],
    calcular(v) { const p = galon(v.q), g = pos(v.g); if (!g) return error('Escribe los galones.'); return salida('Pagas', p * g, [['Precio del galón', p], ['Alcanza para', g * pos(v.k), 'num', 'km'], v.k > 0 && ['Cada 100 km', p / v.k * 100], ['En 1,000 pesos entran', 1000 / p, 'num', 'galones']], `Llenar ${n(g)} galones de ${D.galon[v.q][0].toLowerCase().replace('(glp)', '(GLP)')} cuesta <strong>${$f(p * g)}</strong>.`, { ranking: { titulo: 'Los combustibles, del más caro al más barato', filas: Object.entries(D.galon).map(([k, x]) => ({ id: k, l: x[0], v: x[1] })), actual: v.q, nota: `Precio por galón hasta el ${D.galonHasta}.` } }); },
    claves: [/combustible|gasolina|gasoil|tanque|galon/], desdeTexto: h => ({ g: /galon/.test(h.texto) ? h.montos[0] : undefined, q: /premium/.test(h.texto) ? 'premium' : /gasoil/.test(h.texto) ? 'gasoil' : undefined })
  });

  H({
    id: 'tanque-de-gas', prioridad: 5, titulo: 'Tanque de gas para cocinar: precio y cuánto dura', tituloCorto: 'Tanque de gas', corto: 'De 25, 50 o 100 libras.',
    desc: 'Calcula cuánto cuesta llenar un tanque de gas de 25, 50 o 100 libras y cuánto te dura.',
    fuentes: [F.combustibles], ayuda: `El GLP se vende por galón, a ${$f(galon('glp'))}, y un galón pesa cerca de 4.2 libras. Una familia que cocina todos los días gasta entre 1 y 1.5 libras por día. Los envíos a domicilio cobran aparte.`,
    campos: [op('l', 'Tamaño del tanque', '100', [['25', '25 libras'], ['50', '50 libras'], ['100', '100 libras']]), pct('p', 'Cuánto vas a llenar', 100), num('d', 'Libras que gastas por día', 1.2, 'libras'), siNo('b', '¿Recibes Bonogás?')],
    calcular(v) { const l = v.l * Math.min(100, pos(v.p)) / 100, g = l / 4.2, x = g * galon('glp'); if (!l) return error('Escribe cuánto vas a llenar.'); const b = v.b === 'si' ? Math.min(x, 470) : 0; return salida('Pagas', x - b, [['Galones', g, 'num'], b && ['Cubre el Bonogás', b], v.d > 0 && ['Te dura', l / v.d, 'num', 'días'], v.d > 0 && ['Gasto por mes', v.d * 30 / 4.2 * galon('glp')]], `Llenar ${n(l)} libras cuesta <strong>${$f(x)}</strong>.`); },
    claves: [/tanque de gas|\bglp\b|gas (propano|de cocina)|cilindro/], desdeTexto: () => ({})
  });

  H({
    id: 'costo-viaje', prioridad: 8, titulo: 'Costo de un viaje en carro con peajes', tituloCorto: 'Costo de un viaje', corto: 'Combustible y peajes entre todos.',
    desc: 'Calcula cuánto cuesta ir en carro a otra provincia, con combustible y peajes, y cuánto pone cada persona.',
    fuentes: [F.combustibles, F.peajes], ayuda: 'Desde el 28 de diciembre de 2026 la mayoría de los peajes cuesta 100 pesos para vehículos livianos. En la autopista a Samaná, Guaraguao y Naranjal cuestan 200 y El Catey, 400. En Duarte y 6 de Noviembre se paga de ida y de vuelta. Suma los que hay en tu ruta.',
    campos: [num('k', 'Kilómetros de ida', 155, 'km'), num('r', 'Kilómetros por galón', 40, 'km'), op('q', 'Combustible', 'regular', GAL), din('p', 'Peajes, ida y vuelta', 200), num('n', 'Personas', 4)],
    calcular(v) { if (!(v.k > 0 && v.r > 0)) return error('Completa los kilómetros y el rendimiento.'); const c = v.k * 2 / v.r * galon(v.q), t = c + pos(v.p), x = Math.max(1, entero(v.n)); return salida('Ida y vuelta', t, [['Combustible', c], ['Peajes', pos(v.p)], ['Galones', v.k * 2 / v.r, 'num'], x > 1 && ['Cada persona', t / x]], `El viaje cuesta <strong>${$f(t)}</strong>${x > 1 ? `, ${$f(t / x)} por persona` : ''}.`); },
    claves: [/viaje|peaje/], desdeTexto: h => ({ k: +(h.texto.match(/(\d[\d.,]*)\s*(km|kilometro)/) || [])[1]?.replace(/,/g, '') || undefined })
  });

  H({
    id: 'gas-o-gasolina', prioridad: 9, titulo: 'Convertir el carro a gas: cuándo recuperas el dinero', tituloCorto: 'Gas o gasolina', corto: 'Lo que ahorras con GLP.',
    desc: 'Compara lo que gastas en gasolina con lo que gastarías en GLP y en cuántos meses pagas la instalación.',
    fuentes: [F.combustibles], ayuda: 'Con GLP el carro rinde menos por galón: cerca de 20% a 25% menos. El precio de la instalación cambia según el equipo: pide cotización en un taller autorizado.',
    campos: [num('k', 'Kilómetros por mes', 1800, 'km'), num('r', 'Kilómetros por galón de gasolina', 38, 'km'), op('q', 'Gasolina que usas', 'regular', GAL.filter(g => g[0] !== 'glp')), pct('m', 'Rinde menos con gas', 22), din('i', 'Costo de la instalación', 45000)],
    calcular(v) { if (!(v.k > 0 && v.r > 0)) return error('Completa los kilómetros y el rendimiento.'); if (v.m >= 100) return error('Revisa cuánto menos rinde.'); const a = v.k / v.r * galon(v.q), b = v.k / (v.r * (1 - pos(v.m) / 100)) * galon('glp'), d = a - b; return salida('Ahorras por mes', d, [['Gasto con gasolina', a], ['Gasto con gas', b], d > 0 && ['Pagas la instalación en', Math.ceil(pos(v.i) / d), 'num', 'meses']], `Con gas gastarías <strong>${$f(d)}</strong> menos cada mes.`); },
    claves: [/(convertir|pasar|cambiar).*gas\b|gas o gasolina/], desdeTexto: () => ({})
  });

  H({
    id: 'marbete', prioridad: 3, titulo: 'Marbete 2026-2027: cuánto pagas', tituloCorto: 'Marbete', corto: '2,000 o 4,000 pesos según el año.',
    desc: 'Calcula el costo de renovar el marbete de tu vehículo, con el recargo si pasa la fecha o si debes años anteriores.',
    fuentes: [F.marbete], ayuda: 'Los vehículos de 2021 o antes pagan 2,000 pesos y los de 2022 en adelante, 4,000. Sin recargo hasta el 31 de enero de 2027: después se suman 2,000. Por internet se renueva hasta el 17 de enero; en bancos y colecturías, hasta el 31. Si no renovaste el de 2025-2026 se cobran también 2,100 de recargo.',
    campos: [num('a', 'Año del vehículo', 2018), dt('d', 'Cuándo lo vas a pagar', '2027-01-15'), siNo('p', '¿Debes también el marbete anterior?')],
    calcular(v) { const d = parse(v.d); if (!d || !(v.a > 1900)) return error('Completa el año y la fecha.'); const b = v.a >= 2022 ? 4000 : 2000, t = d > new Date(2027, 0, 31), r = t ? 2000 : 0; return salida('Pagas por este marbete', b + r, [['Marbete', b], r && ['Recargo por pagar tarde', r], v.p === 'si' && ['Recargo del marbete anterior, aparte', 2100]], [t ? 'Ya pasó el 31 de enero, así que hay recargo.' : `Te quedan <strong>${dias(d, new Date(2027, 0, 31))} días</strong> para renovarlo sin recargo.`, v.p === 'si' ? 'Además debes el valor del marbete anterior: consulta el total con tu placa en la página de la DGII.' : 'Con multas o deudas de la placa puede que no te dejen renovar.']); },
    claves: [/marbete/], desdeTexto: h => ({ a: h.montos.find(x => x > 1950 && x < 2030) })
  });

  H({
    id: 'traspaso-vehiculo', prioridad: 10, titulo: 'Traspaso de un vehículo usado', tituloCorto: 'Traspaso de vehículo', corto: '2% y los gastos del acto.',
    desc: 'Calcula cuánto cuesta poner a tu nombre un carro o motor usado: impuesto, abogado y placa.',
    fuentes: [F_TRA], ayuda: 'El impuesto es 2% del valor. La DGII usa el mayor entre el precio del contrato y el de su tabla. A eso se suma el abogado que legaliza el acto de venta. Haz el traspaso enseguida: mientras tanto, multas y accidentes siguen a nombre del dueño anterior.',
    campos: [din('m', 'Valor del vehículo', 450000), din('a', 'Abogado y legalización', 3000), din('o', 'Otros gastos', 1000)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el valor.'); const x = v.m * 0.02, t = x + pos(v.a) + pos(v.o); return salida('Pagas por el traspaso', t, [['Impuesto de 2%', x], ['Abogado y otros', pos(v.a) + pos(v.o)], ['El vehículo te sale en', v.m + t]], `Suma <strong>${$f(t)}</strong> al precio que negocias. Pide al vendedor la certificación de que no tiene deudas ni oposición.`); },
    claves: [/traspas|matricula|comprar.*(carro|motor|yipeta)/], desdeTexto: h => ({ m: primero(h) })
  });

  H({
    id: 'importar-vehiculo', prioridad: 14, titulo: 'Importar un vehículo: impuestos de Aduanas', tituloCorto: 'Importar un carro', corto: 'Arancel, ITBIS y primera placa.',
    desc: 'Estima los impuestos de traer un carro a República Dominicana: arancel, ITBIS y primera placa.',
    fuentes: [F_TRA, F.ley30], ayuda: 'Aduanas parte del valor que tiene en su lista, no del precio que pagaste, más flete y seguro. Se paga el arancel (20%, o menos si el carro se fabricó en Estados Unidos y cumple el tratado DR-CAFTA), 18% de ITBIS sobre el valor con arancel y 17% de primera placa. También hay un impuesto por emisiones que no está en esta cuenta. No se pueden importar carros de más de cinco años.',
    campos: [num('c', 'Valor con flete y seguro', 12000, 'dólares'), num('t', 'Dólar', D.dolar[1], 'pesos'), pct('a', 'Arancel', 20), din('g', 'Agente de aduanas y puerto', 40000)],
    calcular(v) { if (!(v.c > 0 && v.t > 0)) return error('Completa el valor y el dólar.'); const b = v.c * v.t, a = b * pos(v.a) / 100, i = (b + a) * 0.18, p = b * 0.17, t = a + i + p; return salida('Impuestos', t, [['Arancel', a], ['ITBIS', i], ['Primera placa', p], ['Te sale en total', b + t + pos(v.g)], ['Impuestos sobre el valor', t / b * 100, 'pct']], `Los impuestos suman cerca de <strong>${n(t / b * 100, 0)}%</strong> del valor. Pide la cuenta exacta a un agente de aduanas antes de comprar.`, { barra: [['Vehículo', b, COR.a], ['Impuestos', t, COR.b], ['Gastos', pos(v.g), COR.c]] }); },
    claves: [/importar.*(carro|vehiculo|yipeta|motor)/], desdeTexto: h => ({ c: primero(h) })
  });

  H({
    id: 'seguro-de-ley', prioridad: 12, titulo: 'Seguro de ley: cuánto cuesta lo mínimo', tituloCorto: 'Seguro de ley', corto: 'El obligatorio, con su impuesto.',
    desc: 'Mira la prima mínima del seguro obligatorio para tu carro, yipeta, camioneta o motor.',
    fuentes: [F.seguro], ayuda: 'El seguro de ley cubre el daño que les causas a otros, no el de tu vehículo. Estas son primas mínimas, y se les suma 16% de impuesto. Las aseguradoras cobran más si pides más cobertura, asistencia en la vía o casa del conductor.',
    campos: [op('q', 'Vehículo', '1305', [['1305', 'Carro'], ['1740', 'Yipeta o camioneta'], ['675', 'Motor de hasta 135 cc']]), din('x', 'Cobertura extra por año', 0)],
    calcular(v) { const b = +v.q + pos(v.x), i = b * 0.16; return salida('Pagas por año', b + i, [['Prima', b], ['Impuesto de 16%', i], ['Por mes', (b + i) / 12]], 'Con la cobertura mínima, un choque fuerte puede costarte mucho de tu bolsillo. Pregunta por los límites antes de elegir el más barato.'); },
    claves: [/seguro.*(ley|carro|vehiculo|motor)/], desdeTexto: () => ({})
  });

  H({
    id: 'aumento-alquiler', prioridad: 4, titulo: 'Aumento de alquiler: cuánto te pueden subir', tituloCorto: 'Aumento de alquiler', corto: 'Máximo 10% por año si el contrato no dice otra cosa.',
    desc: 'Calcula el alquiler nuevo con el límite de la Ley 85-25 y mira si el aumento que te piden es legal.',
    fuentes: [F.alquiler], ayuda: 'La Ley 85-25 deja que las partes pongan el aumento en el contrato. Si no lo pusieron, el alquiler puede subir una vez por año y no más de 10%. Para terminar el contrato hay que avisar 90 días antes en una vivienda y 180 en un local.',
    campos: [din('a', 'Alquiler actual', 18000), din('p', 'Alquiler que te piden', 21000), pct('c', 'Aumento que dice tu contrato', 0, 'Déjalo en cero si no dice nada.')],
    calcular(v) { if (!(v.a > 0)) return error('Escribe el alquiler.'); const t = v.c > 0 ? v.c : 10, x = v.a * (1 + t / 100), p = v.p > 0 ? (v.p / v.a - 1) * 100 : null; return salida('Pueden cobrarte hasta', x, [['Sube, por mes', x - v.a], p != null && ['Te piden una suba de', p, 'pct'], ['En el año pagarías de más', (x - v.a) * 12]], p == null ? '' : p > t + 0.01 ? `Te piden <strong>${$f(v.p - x)}</strong> por mes más de lo que corresponde. Muéstrale la ley al dueño y pide que quede por escrito.` : 'El aumento está dentro del límite.'); },
    claves: [/(sub|aument).*alquiler|alquiler.*(sub|aument)/], desdeTexto: h => ({ a: h.montos[0], p: h.montos[1] })
  });

  H({
    id: 'entrada-alquiler', prioridad: 11, titulo: 'Cuánto dinero necesitas para mudarte', tituloCorto: 'Mudarte a un alquiler', corto: 'Depósito, primer mes y mudanza.',
    desc: 'Suma el depósito, el primer mes, el abogado, la mudanza y los servicios antes de alquilar.',
    fuentes: [F.alquiler], ayuda: 'La Ley 85-25 limita el depósito a dos meses. El dueño debe devolverlo al terminar, menos daños o deudas. Pide recibo y anota el estado de la vivienda con fotos.',
    campos: [din('a', 'Alquiler por mes', 20000), num('d', 'Meses de depósito', 2, 'meses'), num('c', 'Comisión del corredor', 0, 'meses'), din('l', 'Abogado y contrato', 3000), din('m', 'Mudanza y contratos de luz y agua', 9000)],
    calcular(v) { if (!(v.a > 0)) return error('Escribe el alquiler.'); const t = v.a * (1 + pos(v.d) + pos(v.c)) + pos(v.l) + pos(v.m); return salida('Necesitas', t, [['Depósito, que te devuelven', v.a * pos(v.d)], ['Primer mes', v.a], v.c > 0 && ['Corredor', v.a * v.c], ['Ingreso sugerido del hogar', v.a / 0.3]], [`Ten <strong>${$f(t)}</strong> antes de firmar.`, v.d > 2 ? 'Te piden más depósito del que permite la ley: el máximo son dos meses.' : '']); },
    claves: [/mudar|deposito.*alquiler|alquilar\b/], desdeTexto: h => ({ a: primero(h) })
  });

  H({
    id: 'gastos-compra-casa', prioridad: 13, titulo: 'Gastos al comprar una casa o apartamento', tituloCorto: 'Gastos de compra', corto: '3% de transferencia, abogado e hipoteca.',
    desc: 'Calcula los impuestos y gastos de comprar una vivienda en República Dominicana, además del precio.',
    fuentes: [F.casa, F.ley30], ayuda: 'El impuesto de transferencia es 3% del mayor valor entre el contrato y la tasación de la DGII. El abogado suele cobrar entre 1% y 1.5%. Si pides préstamo, registrar la hipoteca paga 1% en 2027 y nada desde 2028. Las viviendas de bajo costo con el bono pueden tener exenciones: pregunta al vendedor.',
    campos: [din('p', 'Precio', 5500000), din('t', 'Valor según la DGII', 0, 'Si no lo sabes, déjalo en cero.'), pct('a', 'Abogado', 1.25), din('h', 'Préstamo hipotecario', 4400000), din('o', 'Tasación, registro y otros', 35000)],
    calcular(v) { if (!(v.p > 0)) return error('Escribe el precio.'); const i = Math.max(v.p, pos(v.t)) * 0.03, a = v.p * pos(v.a) / 100, h = pos(v.h) * 0.01, t = i + a + h + pos(v.o); return salida('Gastos además del precio', t, [['Impuesto de transferencia', i], ['Abogado', a], h && ['Registro de la hipoteca', h], ['Con la inicial necesitas', pos(v.p - pos(v.h)) + t], ['Sobre el precio', t / v.p * 100, 'pct']], `Además de la inicial, guarda <strong>${$f(t)}</strong>. El impuesto se paga dentro de los seis meses de firmar.`); },
    claves: [/gastos.*(compra|casa|cierre)|transferencia inmobiliaria/], desdeTexto: h => ({ p: primero(h) })
  });

  H({
    id: 'alquilar-o-comprar', prioridad: 15, titulo: 'Alquilar o comprar vivienda', tituloCorto: 'Alquilar o comprar', corto: 'Qué te deja mejor en unos años.',
    desc: 'Compara seguir alquilando e invertir la inicial con comprar una vivienda con préstamo.',
    fuentes: [F.tasas, F.alquiler], ayuda: 'Si compras: pagas inicial, gastos, cuota y mantenimiento, y te queda la vivienda menos lo que debes. Si alquilas: inviertes la inicial y la diferencia de cada mes. Nadie conoce el precio futuro de las viviendas, así que prueba varios.',
    campos: [din('p', 'Precio de la vivienda', 5500000), din('a', 'Alquiler de una parecida', 28000), num('y', 'Años que te quedarías', 10, 'años'), pct('t', 'Tasa del préstamo a 20 años', D.tasa.casa), pct('s', 'Suba de la vivienda por año', 5), pct('q', 'Suba del alquiler por año', 5), pct('r', 'Lo que ganan tus ahorros por año', 6.5)],
    calcular(v) { const k = Math.min(240, entero(v.y * 12)); if (!(v.p > 0 && v.a > 0 && k)) return error('Completa el precio, el alquiler y los años.'); const m = v.p * 0.8, i = mensual(v.t), c = pago(m, i, 240) + v.p * 0.01 / 12, g = Math.pow(1 + pos(v.r) / 100, 1 / 12) - 1; let x = v.p * 0.255, s = m, al = v.a, y = 0; for (let j = 0; j < k; j++) { if (j && j % 12 === 0) al *= 1 + pos(v.q) / 100; const d = c - al; x = x * (1 + g) + pos(d); y = y * (1 + g) + pos(-d); s = s * (1 + i) - pago(m, i, 240); } const casa = v.p * Math.pow(1 + pos(v.s) / 100, k / 12) - pos(s) + y; return salida(casa >= x ? 'Comprar te deja más' : 'Alquilar te deja más', Math.abs(casa - x), [['Si compras, tendrías', casa], ['Si alquilas e inviertes', x], ['Cuota y mantenimiento', c], ['Alquiler del primer año', v.a]], `Con estos supuestos, en ${n(k / 12, 0)} años <strong>${casa >= x ? 'comprar' : 'alquilar'}</strong> sale mejor. Alquilar solo gana si de verdad inviertes la diferencia. Se usa 20% de inicial y 5.5% de gastos.`); },
    claves: [/alquilar o comprar|comprar o alquilar/], desdeTexto: h => ({ p: h.montos[0], a: h.montos[1] })
  });

  /* ---------- Trámites y ayudas ---------- */
  T({
    id: 'licencia-de-conducir', prioridad: 2, titulo: 'Costo de la licencia de conducir', tituloCorto: 'Licencia de conducir', corto: 'Primera vez, renovación o duplicado.',
    desc: 'Mira cuánto cuesta sacar o renovar la licencia de conducir y cuándo te toca renovarla.',
    fuentes: [F_LIC], ayuda: 'La licencia dura cuatro años. La primera cuesta 2,500 pesos desde marzo de 2026 e incluye la clase, la evaluación médica y los exámenes. Los montos pueden cambiar: confírmalos en el INTRANT al sacar la cita.',
    campos: [op('q', 'Trámite', '2500', [['2500', 'Primera licencia'], ['1900', 'Renovación'], ['1250', 'Renovación para adultos mayores'], ['1901', 'Duplicado por pérdida']]), dt('d', 'Fecha en que la sacas', '2027-02-01'), din('o', 'Escuela de manejo y otros gastos', 0)],
    calcular(v) { const d = parse(v.d), m = v.q === '1901' ? 1900 : +v.q; if (!d) return error('Elige la fecha.'); return salida('Pagas', m + pos(v.o), [['Tarifa', m], v.q !== '1901' && ['Vence el', fecha(new Date(d.getFullYear() + 4, d.getMonth(), d.getDate())), 'texto'], ['Por año', m / 4]], v.q === '2500' ? 'Primero hace falta el permiso de aprendizaje y aprobar los exámenes teórico y práctico.' : 'Lleva tu cédula y paga las multas pendientes antes de ir.'); },
    claves: [/licencia (de )?conducir|intrant/], desdeTexto: h => ({ q: /renov/.test(h.texto) ? '1900' : undefined })
  });

  T({
    id: 'pasaporte', prioridad: 3, titulo: 'Costo del pasaporte para la familia', tituloCorto: 'Pasaporte', corto: 'El electrónico, por persona.',
    desc: 'Calcula cuánto cuesta sacar o renovar el pasaporte electrónico dominicano para una o varias personas.',
    fuentes: [F_PAS], ayuda: 'El pasaporte electrónico de adultos cuesta 6,700 pesos y dura 10 años. La entrega urgente y las penalidades por pérdida se pagan aparte.',
    campos: [num('k', 'Pasaportes', 2), din('p', 'Precio de cada uno', 6700), din('u', 'Servicio urgente, por persona', 0), din('v', 'Visa u otros gastos, en total', 0)],
    calcular(v) { const k = entero(v.k); if (!(k && v.p > 0)) return error('Completa la cantidad y el precio.'); const t = k * (v.p + pos(v.u)) + pos(v.v); return salida('En total', t, [['Por persona', v.p + pos(v.u)], ['Por año de uso', v.p / 10]], `Son <strong>${$f(t)}</strong>. Renueva con tiempo: muchos países piden seis meses de vigencia.`); },
    claves: [/pasaporte/], desdeTexto: () => ({})
  });

  T({
    id: 'multas-de-transito', prioridad: 5, titulo: 'Multas de tránsito: cuánto cuestan', tituloCorto: 'Multas de tránsito', corto: '1,000 o 1,667 pesos.',
    desc: 'Mira cuánto se paga por cada multa de tránsito en República Dominicana y suma las que tienes.',
    fuentes: [{ t: 'ConsultasRD: datos para conductores', url: 'https://consultasrd.com/peajes/' }], ayuda: 'En la práctica se cobran 1,000 pesos por la mayoría de las infracciones y 1,667 por siete más graves: no usar cinturón, exceso de velocidad, manejo temerario, conducir ebrio, cruzar en rojo, usar el celular y llevar niños delante. La Ley 63-17 prevé montos más altos.',
    campos: [num('a', 'Multas graves', 1), num('b', 'Otras multas', 1)],
    calcular(v) { const a = entero(v.a), b = entero(v.b); if (!(a + b)) return error('Escribe cuántas multas tienes.'); const t = a * 1667 + b * 1000; return salida('Pagas', t, [a && ['Graves', a * 1667], b && ['Otras', b * 1000]], `Debes <strong>${$f(t)}</strong>. Con multas pendientes no puedes renovar la licencia. El límite de alcohol es 0.5 gramos por litro de sangre, 0.2 en motor y cero en transporte público.`); },
    claves: [/multa/], desdeTexto: () => ({})
  });

  T({
    id: 'ayudas-superate', prioridad: 1, titulo: 'Supérate: Aliméntate, Bonogás y Bonoluz', tituloCorto: 'Ayudas de Supérate', corto: 'Cuánto suman por mes.',
    desc: 'Suma las ayudas del programa Supérate que recibe tu hogar y mira qué parte de la comida cubren.',
    fuentes: [F_AYU, F.canasta], ayuda: 'Aliméntate paga 1,650 pesos por mes por hogar, Bonogás 470 y Bonoluz cerca de 707 en promedio, según el consumo. Todo depende de tu categoría en el SIUBEN. La pensión solidaria para adultos mayores y la ayuda por discapacidad son de 6,000 por mes. Consultar y cobrar es gratis: no des tu clave a nadie.',
    campos: [siNo('a', 'Aliméntate', 'si'), siNo('g', 'Bonogás', 'si'), siNo('l', 'Bonoluz'), num('p', 'Personas con pensión solidaria o ayuda por discapacidad', 0), num('h', 'Personas en el hogar', 4)],
    calcular(v) { const s = x => x === 'si', t = (s(v.a) ? 1650 : 0) + (s(v.g) ? 470 : 0) + (s(v.l) ? 707 : 0) + entero(v.p) * 6000; if (!t) return error('Marca las ayudas que recibe tu hogar.'); return salida('Recibe tu hogar por mes', t, [s(v.a) && ['Aliméntate', 1650], s(v.g) && ['Bonogás', 470], s(v.l) && ['Bonoluz, promedio', 707], v.p > 0 && ['Pensión solidaria o discapacidad', entero(v.p) * 6000], ['Por año', t * 12], v.h > 0 && ['Por persona', t / v.h]], `Son <strong>${$f(t)}</strong> por mes. Si crees que te corresponde y no lo recibes, pide una evaluación en el SIUBEN.`); },
    claves: [/superate|alimentate|bonogas|bonoluz|ayuda|siuben/], desdeTexto: () => ({})
  });

  /* ---------- Fechas ---------- */
  const E = d => R(Object.assign({ cat: 'fechas' }, d));
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  E({
    id: 'feriados', prioridad: 1, titulo: 'Feriados en República Dominicana', tituloCorto: 'Feriados', corto: 'El próximo y todos los del año.',
    desc: 'Mira cuánto falta para el próximo feriado y la lista del año, con los que se cambian de día.',
    fuentes: [F.feriados], ayuda: 'La Ley 139-97 mueve algunos feriados para que caigan en lunes. Si caen martes o miércoles pasan al lunes anterior; si caen jueves o viernes, al siguiente. No se mueven Año Nuevo, la Altagracia, la Independencia, Viernes Santo, Corpus Christi, las Mercedes ni Navidad. La Restauración tampoco en los años de cambio de gobierno.',
    campos: [dt('d', 'Desde', '2027-01-15')],
    calcular(v) { const d = parse(v.d); if (!d) return error('Elige una fecha.'); const y = d.getFullYear(), L = feriados(y), p = L.concat(feriados(y + 1)).filter(f => f[0] >= d), x = p[0]; return salida('Próximo feriado', x[1], [['Cae', `${DIAS[x[0].getDay()]} ${fecha(x[0])}`, 'texto'], ['Faltan', dias(d, x[0]), 'num', 'días'], ['Después', `${p[1][1]}, ${fecha(p[1][0])}`, 'texto'], ['Quedan en el año', L.filter(f => f[0] >= d).length, 'num']], `En ${y} hay ${L.filter(f => f[0].getDay() % 6).length} feriados de lunes a viernes.`, { f: 'texto', html: `<div class="tabla-ancha"><table><thead><tr><th scope="col">Feriado de ${y}</th><th scope="col">Día</th></tr></thead><tbody>${L.map(f => `<tr><th scope="row">${f[1]}</th><td>${DIAS[f[0].getDay()]} ${f[0].getDate()} de ${f[0].toLocaleDateString('es-DO', { month: 'long' })}</td></tr>`).join('')}</tbody></table></div>` }); },
    claves: [/feriado|dia libre|puente/], desdeTexto: () => ({})
  });

  E({
    id: 'dias-laborables', prioridad: 2, titulo: 'Días laborables entre dos fechas', tituloCorto: 'Días laborables', corto: 'Sin fines de semana ni feriados.',
    desc: 'Cuenta los días laborables entre dos fechas con los feriados dominicanos y encuentra cuándo se cumple un plazo.',
    fuentes: [F.feriados], ayuda: 'Cuenta de lunes a viernes y quita los feriados. Muchos comercios trabajan los sábados: puedes incluirlos. Suma también el primer y el último día.',
    campos: [dt('a', 'Desde', '2027-01-15'), dt('b', 'Hasta', '2027-02-28'), siNo('s', '¿Contar los sábados?')],
    calcular(v) { const a = parse(v.a), b = parse(v.b); if (!a || !b || b < a) return error('Revisa las fechas.'); if (dias(a, b) > 3700) return error('Elige un período de hasta diez años.'); let k = 0, f = 0; const Q = {}; for (let d = a; d <= b; d = mas(d, 1)) { const y = d.getFullYear(), L = Q[y] || (Q[y] = new Set(feriados(y).map(x => +x[0]))), w = d.getDay(); if (w === 0 || (w === 6 && v.s !== 'si')) continue; if (L.has(+d)) f++; else k++; } return salida('Días laborables', k, [['Días en total', dias(a, b) + 1, 'num'], ['Feriados que se descuentan', f, 'num'], ['Horas, a 8 por día', k * 8, 'num']], `Hay <strong>${k} días laborables</strong> en ese período.`, { f: 'num', u: 'días' }); },
    claves: [/dias laborables|dias habiles/], desdeTexto: () => ({})
  });
})();
