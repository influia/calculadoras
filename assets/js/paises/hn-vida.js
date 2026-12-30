/* Honduras: casa, luz, carro, trámites y fechas */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.hn.util;
  const { $f, n, D, F, entero, pos, pago, mensual, luz, base, parse, mas, dias, fecha, feriados, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const H = d => R(Object.assign({ cat: 'hogar' }, d)), T = d => R(Object.assign({ cat: 'utiles' }, d)), E = d => R(Object.assign({ cat: 'fechas' }, d));
  const GAL = Object.entries(D.galon).filter(g => g[0] !== 'kerosene').map(([k, v]) => [k, v[0]]);
  const CIU = [['1', 'Tegucigalpa'], ['2', 'San Pedro Sula']];
  const galon = (k, c = '1') => D.galon[k][+c];
  const F_LIC = { t: 'La Prensa: precios de las licencias de conducir', url: 'https://www.laprensa.hn/sanpedro/honduras-precios-transito-vigentes-licencias-conducir-KL28239102' };
  const F_PAS = { t: 'TuNota: requisitos y precios del pasaporte', url: 'https://www.tunota.com/honduras-hoy/cuales-requisitos-precios-para-sacar-pasaporte-honduras-2026-2026-2026-10-15' };
  const F_MUL = { t: 'TuNota: lo que cuestan las multas de tránsito', url: 'https://www.tunota.com/honduras-hoy/dnvt-advierte-sobrel-costo-las-multas-recargos-por-reincidencia-2026-10-13' };
  const F_PEN = { t: 'Skilio: pensión alimenticia en Honduras', url: 'https://skilio.com/calculadoras/pension-alimenticia-honduras' };
  const km = h => +(h.texto.match(/(\d[\d.,]*)\s*(km|kilometro)/) || [])[1]?.replace(/,/g, '') || undefined;

  H({
    id: 'recibo-luz', prioridad: 4, titulo: 'Calculadora del recibo de luz de la ENEE', tituloCorto: 'Recibo de luz', corto: 'Según tus kWh, con la tarifa vigente.',
    desc: 'Calculá cuánto vas a pagar de luz a la ENEE según tus kilovatios, con la tarifa residencial del último trimestre de 2026.',
    fuentes: [F.luz, F.luzNueva], ayuda: `Es la tarifa residencial de octubre a ${D.luzHasta}, la última confirmada: ${n(D.luz.tramos[0][1], 4)} lempiras por kWh hasta 50 y ${n(D.luz.tramos[1][1], 4)} por los que siguen, más un cargo fijo de ${$f(D.luz.fijo)}. La CREE la revisa cada tres meses y propuso cambiar los tramos en 2027. No incluye alumbrado público ni deudas.`,
    campos: [num('k', 'Consumo del mes', 200, 'kWh')],
    calcular(v) { const k = pos(v.k); if (!k) return error('Escribí tu consumo: está en el recibo.'); const r = luz(k); return salida('Tu recibo', r.x, [['Cargo fijo', r.f], ['Energía', r.e], ['Cada kWh te sale en', r.x / k], ['Si bajás el consumo 10%, ahorrás', r.x - luz(k * 0.9).x], ['En el año', r.x * 12]], `Por ${n(k)} kWh pagás cerca de <strong>${$f(r.x)}</strong>.`); },
    claves: [/\bluz\b|kwh|\benee\b|electric|energia/], desdeTexto: h => ({ k: +(h.texto.match(/(\d[\d.,]*)\s*kwh/) || [])[1]?.replace(/,/g, '') || h.montos[0] })
  });

  H({
    id: 'luz-2027', prioridad: 8, titulo: 'Luz en 2027: cuánto cambiaría tu recibo', tituloCorto: 'Luz 2027', corto: 'La tarifa propuesta contra la actual.',
    desc: 'Compará tu recibo de la ENEE con la tarifa de fines de 2026 y con los tramos nuevos que propuso la CREE para 2027.',
    fuentes: [F.luzNueva, F.luz], ayuda: 'La propuesta baja el precio de los primeros kilovatios y sube el de los hogares que más consumen, con más tramos: hasta 50, 150, 300 y 500 kWh. Es una propuesta: puede cambiar antes de aprobarse. El precio para lo que pasa de 500 no está en la publicación, así que la cuenta llega hasta ahí.',
    campos: [num('k', 'Consumo del mes', 200, 'kWh')],
    calcular(v) { const k = pos(v.k); if (!k) return error('Escribí tu consumo.'); if (k > 500) return error('La propuesta publicada no trae el precio de lo que pasa de 500 kWh.'); const a = luz(k).x, b = luz(k, D.luzNueva).x, d = b - a; return salida(d > 0 ? 'Pagarías de más por mes' : 'Pagarías de menos por mes', Math.abs(d), [['Con la tarifa de 2026', a], ['Con la propuesta para 2027', b], ['En el año', Math.abs(d) * 12]], `Con ${n(k)} kWh tu recibo ${d > 0 ? 'subiría' : 'bajaría'} <strong>${n(Math.abs(d) / a * 100, 0)}%</strong> si se aprueba sin cambios.`); },
    claves: [/luz.*2027|tarifa nueva.*luz|nueva tarifa/], desdeTexto: h => ({ k: h.montos.find(x => x < 1000) })
  });

  H({
    id: 'consumo-aparatos', prioridad: 7, titulo: 'Cuánto gasta el aire, el ventilador o la refri', tituloCorto: 'Consumo de aparatos', corto: 'En kWh y en lempiras por mes.',
    desc: 'Calculá cuánta luz consume un aparato por mes y cuánto suma a tu recibo de la ENEE.',
    fuentes: [F.luz], ayuda: 'Los vatios son valores típicos: mirá la etiqueta del tuyo. Un aire inverter gasta cerca de la mitad cuando ya enfrió el cuarto. El costo se calcula según lo que ya consumís, porque los primeros 50 kWh son más baratos.',
    campos: [op('q', 'Aparato', '1100', [['1100', 'Aire acondicionado de 12,000 BTU'], ['600', 'Aire inverter de 12,000 BTU'], ['60', 'Ventilador'], ['120', 'Refrigeradora, promedio encendida'], ['1200', 'Plancha'], ['1500', 'Estufa eléctrica, una hornilla'], ['4500', 'Ducha eléctrica'], ['750', 'Bomba de agua'], ['100', 'Televisor']]), num('h', 'Horas por día', 8, 'horas'), num('b', 'Consumo del resto de la casa', 150, 'kWh')],
    calcular(v) { const k = v.q / 1000 * Math.min(24, pos(v.h)) * 30; if (!k) return error('Escribí las horas de uso.'); const a = luz(pos(v.b)).x, x = luz(pos(v.b) + k).x; return salida('Suma a tu recibo', x - a, [['Consumo del aparato', k, 'num', 'kWh'], ['Tu recibo sería', x], ['Cada hora de uso', (x - a) / (Math.min(24, v.h) * 30)]], `Usarlo ${n(v.h)} horas por día cuesta cerca de <strong>${$f(x - a)}</strong> al mes.`); },
    claves: [/aire acondicionado|ventilador|\brefri|inverter|cuanto (gasta|consume)|plancha/], desdeTexto: h => ({ h: h.horas, q: /ventilador/.test(h.texto) ? '60' : /refri/.test(h.texto) ? '120' : undefined })
  });

  H({
    id: 'paneles-solares', prioridad: 16, titulo: 'Paneles solares: en cuánto se pagan', tituloCorto: 'Paneles solares', corto: 'Lo que ahorrás de luz.',
    desc: 'Calculá cuánta luz te dan unos paneles solares en Honduras y en cuántos años recuperás lo que cuestan.',
    fuentes: [F.luz], ayuda: 'Un panel de 550 vatios da cerca de 2.4 kWh por día en Honduras, con unas cinco horas de sol pleno y las pérdidas normales. Sin baterías solo ahorrás lo que usás de día. Pedí por lo menos dos cotizaciones.',
    campos: [num('p', 'Paneles', 4), num('w', 'Vatios de cada uno', 550, 'W'), num('k', 'Tu consumo por mes', 300, 'kWh'), pct('u', 'Parte que usás o te reconocen', 70), din('c', 'Costo instalado', 75000)],
    calcular(v) { const g = pos(v.p) * pos(v.w) / 1000 * 5 * 0.87 * 30, a = Math.min(g * Math.min(100, pos(v.u)) / 100, pos(v.k)); if (!(a > 0)) return error('Completá los paneles y tu consumo.'); const x = luz(v.k).x - luz(v.k - a).x; return salida('Ahorrás por mes', x, [['Energía que producen', g, 'num', 'kWh'], ['La que aprovechás', a, 'num', 'kWh'], v.c > 0 && ['Recuperás el gasto en', v.c / (x * 12), 'num', 'años']], `Bajarías tu recibo en <strong>${$f(x)}</strong> por mes. Los paneles suelen durar 25 años; el inversor, entre 10 y 15.`); },
    claves: [/panel|solar/], desdeTexto: () => ({})
  });

  H({
    id: 'llenar-el-tanque', prioridad: 2, titulo: 'Cuánto cuesta llenar el tanque', tituloCorto: 'Llenar el tanque', corto: 'Con los precios de la semana.',
    desc: 'Calculá cuánto cuesta llenar el tanque de tu carro o moto en Tegucigalpa y en San Pedro Sula.',
    fuentes: [F.combustibles], ayuda: `Los precios máximos los fija la Secretaría de Energía cada semana y cambian según la ciudad. Estos rigen hasta el ${D.galonHasta}. Un carro pequeño carga entre 10 y 12 galones; una pickup, de 18 a 21.`,
    campos: [op('q', 'Combustible', 'regular', GAL), op('c', 'Ciudad', '1', CIU), num('g', 'Galones', 11, 'galones'), num('k', 'Kilómetros por galón', 40, 'km')],
    calcular(v) { const p = galon(v.q, v.c), g = pos(v.g), o = galon(v.q, v.c === '1' ? '2' : '1'); if (!g) return error('Escribí los galones.'); return salida('Pagás', p * g, [['Precio del galón', p], ['Alcanza para', g * pos(v.k), 'num', 'km'], v.k > 0 && ['Cada 100 km', p / v.k * 100], [`Lo mismo en ${CIU[v.c === '1' ? 1 : 0][1]}`, o * g], ['En 500 lempiras entran', 500 / p, 'num', 'galones']], `Llenar ${n(g)} galones de ${D.galon[v.q][0].toLowerCase()} cuesta <strong>${$f(p * g)}</strong>.`, { ranking: { titulo: 'Los combustibles, del más caro al más barato', filas: GAL.map(([k, l]) => ({ id: k, l, v: galon(k, v.c) })), actual: v.q, nota: `Precio por galón hasta el ${D.galonHasta}.` } }); },
    claves: [/combustible|gasolina|diesel|tanque|galon/], desdeTexto: h => ({ g: /galon/.test(h.texto) ? h.montos[0] : undefined, q: /super/.test(h.texto) ? 'superior' : /diesel/.test(h.texto) ? 'diesel' : undefined, c: /sula|\bsps\b/.test(h.texto) ? '2' : undefined })
  });

  H({
    id: 'chimbo-de-gas', prioridad: 4, titulo: 'Chimbo de gas: cuánto dura y cuánto gastás', tituloCorto: 'Chimbo de gas', corto: 'El de 25 libras, por mes y por día.',
    desc: 'Calculá cuánto te dura un chimbo de gas LPG de 25 libras y cuánto gastás por mes en cocinar.',
    fuentes: [F.combustibles], ayuda: `El cilindro de 25 libras cuesta ${$f(D.cilindro[0])} en Tegucigalpa y ${$f(D.cilindro[1])} en San Pedro Sula. Una familia que cocina todos los días gasta cerca de una libra por día. Si te lo llevan a la casa puede costar más.`,
    campos: [op('c', 'Ciudad', '1', CIU), num('d', 'Libras que gastás por día', 0.9, 'libras'), din('e', 'Envío a domicilio', 0)],
    calcular(v) { if (!(v.d > 0)) return error('Escribí cuánto gastás por día.'); const p = D.cilindro[v.c - 1] + pos(v.e), t = 25 / v.d; return salida('Te dura', t, [['Precio del chimbo', p], ['Gasto por mes', p / t * 30], ['Gasto por día', p / t], ['Chimbos por año', 365 / t, 'num']], `Cocinar te cuesta cerca de <strong>${$f(p / t * 30)}</strong> por mes. Un chimbo que dura mucho menos puede tener una fuga o venir incompleto.`, { f: 'num', u: 'días' }); },
    claves: [/chimbo|\bgas\b(?!olin)|\blpg\b|cilindro/], desdeTexto: () => ({})
  });

  H({
    id: 'costo-viaje', prioridad: 5, titulo: 'Costo de un viaje en carro con peajes', tituloCorto: 'Costo de un viaje', corto: 'Combustible y peajes entre todos.',
    desc: 'Calculá cuánto cuesta un viaje en carro por Honduras con combustible y peajes, y cuánto pone cada persona.',
    fuentes: [F.combustibles, F.peaje], ayuda: 'De Tegucigalpa a San Pedro Sula hay unos 245 km y tres casetas en la CA-5: Zambrano, Siguatepeque y Yojoa. Un vehículo liviano paga 22 lempiras en cada una: el aumento anunciado en 2026 quedó suspendido. Confirmalo antes de salir.',
    campos: [num('k', 'Kilómetros de ida', 245, 'km'), num('r', 'Kilómetros por galón', 40, 'km'), op('q', 'Combustible', 'regular', GAL), num('c', 'Casetas en la ida', 3), din('p', 'Peaje en cada caseta', 22), num('n', 'Personas', 4)],
    calcular(v) { if (!(v.k > 0 && v.r > 0)) return error('Completá los kilómetros y el rendimiento.'); const c = v.k * 2 / v.r * galon(v.q), q = entero(v.c) * 2 * pos(v.p), t = c + q, x = Math.max(1, entero(v.n)); return salida('Ida y vuelta', t, [['Combustible', c], ['Peajes', q], ['Galones', v.k * 2 / v.r, 'num'], x > 1 && ['Cada persona', t / x]], `El viaje cuesta <strong>${$f(t)}</strong>${x > 1 ? `, ${$f(t / x)} por persona` : ''}.`); },
    claves: [/viaje|peaje/], desdeTexto: h => ({ k: km(h) })
  });

  H({
    id: 'gas-o-gasolina', prioridad: 14, titulo: 'Convertir el carro a gas: cuándo recuperás el dinero', tituloCorto: 'Gas o gasolina', corto: 'Lo que ahorrás con LPG.',
    desc: 'Compará lo que gastás en gasolina con lo que gastarías en gas vehicular y en cuántos meses pagás la instalación.',
    fuentes: [F.combustibles], ayuda: 'Con gas el carro rinde menos por galón: entre 20% y 25% menos. El precio de la instalación cambia según el equipo: pedí cotización en un taller autorizado y preguntá qué pasa con la garantía.',
    campos: [num('k', 'Kilómetros por mes', 1800, 'km'), num('r', 'Kilómetros por galón de gasolina', 38, 'km'), op('q', 'Gasolina que usás', 'regular', GAL.filter(g => g[0] !== 'glp')), pct('m', 'Rinde menos con gas', 22), din('i', 'Costo de la instalación', 20000)],
    calcular(v) { if (!(v.k > 0 && v.r > 0)) return error('Completá los kilómetros y el rendimiento.'); if (v.m >= 100) return error('Revisá cuánto menos rinde.'); const a = v.k / v.r * galon(v.q), b = v.k / (v.r * (1 - pos(v.m) / 100)) * galon('glp'), d = a - b; return salida(d >= 0 ? 'Ahorrás por mes' : 'Gastás de más por mes', Math.abs(d), [['Gasto con gasolina', a], ['Gasto con gas', b], d > 0 && ['Pagás la instalación en', Math.ceil(pos(v.i) / d), 'num', 'meses']], `De ${$f(a)} pasarías a gastar <strong>${$f(b)}</strong> por mes.`); },
    claves: [/(convertir|pasar|cambiar).*gas\b|gas o gasolina|gas vehicular/], desdeTexto: () => ({})
  });

  H({
    id: 'matricula-vehicular', prioridad: 3, titulo: 'Matrícula vehicular: cuánto pagás y cuándo', tituloCorto: 'Matrícula vehicular', corto: 'Según el motor y tu número de placa.',
    desc: 'Calculá la matrícula de tu carro o moto en Honduras, el mes que te toca y el recargo si te atrasás.',
    fuentes: [F.matricula, F.matricula2], ayuda: 'La tasa única anual es de 1,200 lempiras para carros de hasta 2,500 cc y 2,200 para los más grandes. Las motos pagan 200. A eso se suma la tasa vial de tu alcaldía. El calendario es el de 2026: el Instituto de la Propiedad todavía no publicó el de 2027. Un carro nuevo paga 2% de su valor durante los primeros cinco años, con un mínimo de 3,000.',
    campos: [op('q', 'Vehículo', '1200', [['1200', 'Carro o pickup de hasta 2,500 cc'], ['2200', 'Carro o pickup de más de 2,500 cc'], ['200', 'Moto'], ['1000', 'Remolque u otro']]), num('p', 'Último número de la placa', 4), din('w', 'Tasa vial de tu alcaldía', 300), num('k', 'Meses de atraso', 0, 'meses')],
    calcular(v) { const m = v.q === '200', o = m || v.q === '1000', k = Math.ceil(pos(v.k)), r = !k ? 0 : m ? Math.min(200, 50 + 25 * (k - 1)) : Math.min(3000, 500 + 250 * (k - 1)), d = Math.min(9, entero(v.p)); return salida('Pagás', +v.q + pos(v.w) + r, [['Tasa única anual', +v.q], ['Tasa vial', pos(v.w)], r && ['Recargo por atraso', r], ['Mes que te toca', o ? 'diciembre' : ['julio', 'agosto', 'septiembre', 'octubre', 'noviembre'][Math.floor(d / 2)], 'texto']], `Con esa placa te toca en <strong>${o ? 'diciembre' : ['julio', 'agosto', 'septiembre', 'octubre', 'noviembre'][Math.floor(d / 2)]}</strong>, según el calendario de 2026. Las multas pendientes se pagan junto con la matrícula.`); },
    claves: [/matricula|\bplaca\b/], desdeTexto: h => ({ q: /moto/.test(h.texto) ? '200' : undefined })
  });

  H({
    id: 'matricula-carro-nuevo', prioridad: 17, titulo: 'Matrícula de un carro nuevo', tituloCorto: 'Matrícula de carro nuevo', corto: '2% del valor en los primeros años.',
    desc: 'Calculá cuánto vas a pagar de matrícula por un vehículo nuevo durante sus primeros cinco años.',
    fuentes: [F.matricula2, F.matricula], ayuda: 'Un vehículo nuevo paga 2% de su valor por año durante cinco años, con un mínimo de 3,000 lempiras. Desde el sexto pasa a la tasa fija de los demás. Acá se usa siempre el valor de compra: si el Instituto de la Propiedad lo ajusta por uso, pagarías menos.',
    campos: [din('m', 'Valor del vehículo', 550000), op('q', 'Motor', '1200', [['1200', 'Hasta 2,500 cc'], ['2200', 'Más de 2,500 cc']]), din('w', 'Tasa vial de tu alcaldía', 300)],
    calcular(v) { if (!(v.m > 0)) return error('Escribí el valor.'); const x = Math.max(3000, v.m * 0.02); return salida('Matrícula por año', x + pos(v.w), [['2% del valor', x], ['Tasa vial', pos(v.w)], ['En los primeros cinco años', (x + pos(v.w)) * 5], ['Desde el sexto año', +v.q + pos(v.w)]], `Sumá <strong>${$f((x + pos(v.w)) / 12)}</strong> por mes al costo de tener ese carro.`); },
    claves: [/matricula.*nuevo|carro nuevo/], desdeTexto: h => ({ m: primero(h) })
  });

  H({
    id: 'costo-de-tener-carro', prioridad: 12, titulo: 'Cuánto cuesta tener un carro', tituloCorto: 'Costo de tener carro', corto: 'Todo lo que gastás por mes.',
    desc: 'Sumá combustible, seguro, matrícula, arreglos y lo que pierde de valor tu carro, y mirá cuánto cuesta cada kilómetro.',
    fuentes: [F.combustibles, F.matricula], ayuda: 'La pérdida de valor no se ve cada mes, pero es de los gastos más grandes: un carro usado suele bajar entre 8% y 12% por año. Compará el total con lo que gastarías en taxi o bus.',
    campos: [din('m', 'Valor del carro hoy', 180000), num('k', 'Kilómetros por mes', 1000, 'km'), num('r', 'Kilómetros por galón', 38, 'km'), op('q', 'Combustible', 'regular', GAL), din('s', 'Seguro y matrícula por año', 8000), din('a', 'Arreglos y llantas por año', 12000), pct('d', 'Pierde de valor por año', 10)],
    calcular(v) { if (!(v.k > 0 && v.r > 0)) return error('Completá los kilómetros y el rendimiento.'); const c = v.k / v.r * galon(v.q), s = pos(v.s) / 12, a = pos(v.a) / 12, d = pos(v.m) * pos(v.d) / 1200, t = c + s + a + d; return salida('Por mes', t, [['Combustible', c], ['Seguro y matrícula', s], ['Arreglos', a], ['Pérdida de valor', d], ['Cada kilómetro', t / v.k]], `Cada kilómetro te cuesta <strong>${$f(t / v.k)}</strong>, no solo la gasolina.`, { barra: [['Combustible', c, COR.b], ['Seguro y matrícula', s, COR.d], ['Arreglos', a, COR.c], ['Pérdida de valor', d, COR.a]] }); },
    claves: [/(cuesta|costo).*tener.*(carro|moto)|mantener.*carro/], desdeTexto: h => ({ m: primero(h) })
  });

  H({
    id: 'bus-taxi-o-carro', prioridad: 15, titulo: 'Bus, taxi o carro propio para ir al trabajo', tituloCorto: 'Bus, taxi o carro', corto: 'Qué te sale menos por mes.',
    desc: 'Compará cuánto gastás por mes yendo a trabajar en bus, en taxi colectivo o en tu carro.',
    fuentes: [F.combustibles], ayuda: 'Los pasajes cambian según la ciudad y la ruta: poné los que pagás vos. En el carro se cuenta el combustible y el parqueo, no lo que se gasta solo por tenerlo.',
    campos: [num('d', 'Días que vas por mes', 24, 'días'), din('b', 'Pasaje de bus, cada viaje', 15), num('v', 'Buses por día, ida y vuelta', 4), din('t', 'Taxi o mototaxi por día', 120), num('k', 'Kilómetros por día en carro', 20, 'km'), num('r', 'Kilómetros por galón', 35, 'km'), din('p', 'Parqueo por día', 40)],
    calcular(v) { if (!(v.d > 0 && v.r > 0)) return error('Completá los días y el rendimiento.'); const L = [['bus', 'Bus', pos(v.b) * pos(v.v)], ['taxi', 'Taxi', pos(v.t)], ['carro', 'Carro', pos(v.k) / v.r * galon('regular') + pos(v.p)]].map(([id, l, x]) => ({ id, l, v: x * v.d })).sort((a, b) => a.v - b.v); return salida('Lo más barato', L[0].l, [['Cuesta por mes', L[0].v], ['La opción que sigue', L[1].v], ['Diferencia por año', (L[1].v - L[0].v) * 12]], `Ir en ${L[0].l.toLowerCase()} te cuesta <strong>${$f(L[0].v)}</strong> por mes.`, { f: 'texto', ranking: { titulo: 'Gasto por mes', filas: L, actual: L[0].id } }); },
    claves: [/\bbus\b|pasaje|rapidito/], desdeTexto: () => ({})
  });

  H({
    id: 'aumento-alquiler', prioridad: 9, titulo: 'Aumento de alquiler: ¿es razonable?', tituloCorto: 'Aumento de alquiler', corto: 'Compará lo que te piden con la inflación.',
    desc: 'Mirá qué porcentaje te suben el alquiler y compararlo con la inflación de Honduras para negociar.',
    fuentes: [F.inflacion], ayuda: `No encontramos en la ley hondureña un porcentaje máximo de aumento confirmado, así que manda lo que dice tu contrato. Para negociar sirve la inflación: ${n(D.inflacion)}% en un año a noviembre de 2026. Si el contrato está en dólares, mirá también cuánto subió el dólar.`,
    campos: [din('a', 'Alquiler actual', 6000), din('p', 'Alquiler que te piden', 7000), pct('i', 'Inflación desde el último aumento', D.inflacion)],
    calcular(v) { if (!(v.a > 0 && v.p > 0)) return error('Completá los dos alquileres.'); const s = (v.p / v.a - 1) * 100, x = v.a * (1 + pos(v.i) / 100); return salida('Te piden una suba de', s, [['Alquiler con la inflación', x], [v.p > x ? 'Te piden de más por mes' : 'Está por debajo en', Math.abs(v.p - x)], ['En el año pagarías de más', pos(v.p - v.a) * 12]], v.p > x + 0.5 ? `El aumento le gana a la inflación. Podés ofrecer <strong>${$f(x)}</strong> y pedir que quede por escrito.` : 'El aumento no pasa la inflación.', { f: 'pct' }); },
    claves: [/(sub|aument).*alquiler|alquiler.*(sub|aument)/], desdeTexto: h => ({ a: h.montos[0], p: h.montos[1] })
  });

  H({
    id: 'entrada-alquiler', prioridad: 10, titulo: 'Cuánto dinero necesitás para mudarte', tituloCorto: 'Mudarte a un alquiler', corto: 'Depósito, primer mes y mudanza.',
    desc: 'Sumá el depósito, el primer mes, la mudanza y los servicios antes de alquilar.',
    fuentes: [], ayuda: 'Lo habitual es pagar un mes adelantado y uno de depósito. Pedí recibo, anotá el estado de la vivienda con fotos y revisá que no queden deudas de luz ni de agua de quien vivía antes.',
    campos: [din('a', 'Alquiler por mes', 6500), num('d', 'Meses de depósito', 1, 'meses'), din('l', 'Contrato y otros', 500), din('m', 'Mudanza y contratos de luz y agua', 3500)],
    calcular(v) { if (!(v.a > 0)) return error('Escribí el alquiler.'); const t = v.a * (1 + pos(v.d)) + pos(v.l) + pos(v.m); return salida('Necesitás', t, [['Depósito, que te devuelven', v.a * pos(v.d)], ['Primer mes', v.a], ['Mudanza y otros', pos(v.l) + pos(v.m)], ['Ingreso sugerido del hogar', v.a / 0.3]], `Tené <strong>${$f(t)}</strong> antes de firmar.`); },
    claves: [/mudar|deposito.*alquiler|alquilar\b/], desdeTexto: h => ({ a: primero(h) })
  });

  H({
    id: 'gastos-compra-casa', prioridad: 11, titulo: 'Gastos al comprar una casa o un terreno', tituloCorto: 'Gastos de compra', corto: '1.5% de tradición, abogado y registro.',
    desc: 'Calculá los impuestos y gastos de comprar una vivienda en Honduras, además del precio.',
    fuentes: [F.casa], ayuda: 'El impuesto de tradición es 1.5% del valor. El registro cobra 200 lempiras más 1.50 por cada mil. El abogado o notario cobra según arancel, muchas veces entre 3% y 5%: preguntalo antes. El 10% sobre la ganancia lo paga quien vende.',
    campos: [din('p', 'Precio', 1500000), pct('a', 'Abogado o notario', 3), din('h', 'Préstamo', 1350000), din('o', 'Avalúo y otros', 8000)],
    calcular(v) { if (!(v.p > 0)) return error('Escribí el precio.'); const i = v.p * D.tradicion / 100, r = 200 + v.p * 0.0015, a = v.p * pos(v.a) / 100, t = i + r + a + pos(v.o); return salida('Gastos además del precio', t, [['Impuesto de tradición', i], ['Registro', r], ['Abogado o notario', a], ['Con la prima necesitás', pos(v.p - pos(v.h)) + t], ['Sobre el precio', t / v.p * 100, 'pct']], `Además de la prima, guardá <strong>${$f(t)}</strong>. Antes de pagar pedí la certificación del registro para ver que no tenga hipotecas.`); },
    claves: [/gastos.*(compra|casa|cierre)|tradicion|escritura/], desdeTexto: h => ({ p: primero(h) })
  });

  H({
    id: 'alquilar-o-comprar', prioridad: 13, titulo: 'Alquilar o comprar vivienda', tituloCorto: 'Alquilar o comprar', corto: 'Qué te deja mejor en unos años.',
    desc: 'Compará seguir alquilando e invertir la prima con comprar una vivienda con préstamo.',
    fuentes: [F.credito], ayuda: 'Si comprás: pagás prima, gastos, cuota y mantenimiento, y te queda la vivienda menos lo que debés. Si alquilás: invertís la prima y la diferencia de cada mes. Nadie conoce el precio futuro de las viviendas, así que probá varios.',
    campos: [din('p', 'Precio de la vivienda', 1500000), din('a', 'Alquiler de una parecida', 8500), num('y', 'Años que te quedarías', 10, 'años'), pct('t', 'Tasa del préstamo a 20 años', D.tasa.casa), pct('s', 'Suba de la vivienda por año', 5), pct('q', 'Suba del alquiler por año', 5), pct('r', 'Lo que ganan tus ahorros por año', 6.5)],
    calcular(v) { const k = Math.min(240, entero(v.y * 12)); if (!(v.p > 0 && v.a > 0 && k)) return error('Completá el precio, el alquiler y los años.'); const m = v.p * 0.9, i = mensual(v.t), c = pago(m, i, 240) + v.p * 0.01 / 12, g = Math.pow(1 + pos(v.r) / 100, 1 / 12) - 1; let x = v.p * 0.15, s = m, al = v.a, y = 0; for (let j = 0; j < k; j++) { if (j && j % 12 === 0) al *= 1 + pos(v.q) / 100; const d = c - al; x = x * (1 + g) + pos(d); y = y * (1 + g) + pos(-d); s = s * (1 + i) - pago(m, i, 240); } const casa = v.p * Math.pow(1 + pos(v.s) / 100, k / 12) - pos(s) + y; return salida(casa >= x ? 'Comprar te deja más' : 'Alquilar te deja más', Math.abs(casa - x), [['Si comprás, tendrías', casa], ['Si alquilás e invertís', x], ['Cuota y mantenimiento', c], ['Alquiler del primer año', v.a]], `Con estos supuestos, en ${n(k / 12, 0)} años <strong>${casa >= x ? 'comprar' : 'alquilar'}</strong> sale mejor. Alquilar solo gana si de verdad invertís la diferencia. Se usa 10% de prima y 5% de gastos.`); },
    claves: [/alquilar o comprar|comprar o alquilar/], desdeTexto: h => ({ p: h.montos[0], a: h.montos[1] })
  });

  /* ---------- Trámites y familia ---------- */
  T({
    id: 'licencia-de-conducir', prioridad: 1, titulo: 'Costo de la licencia de conducir', tituloCorto: 'Licencia de conducir', corto: 'De moto, carro o camión.',
    desc: 'Mirá cuánto cuesta sacar o renovar la licencia de conducir en Honduras y cuándo vence.',
    fuentes: [F_LIC], ayuda: 'Se puede sacar por dos o por cinco años. Son los montos informados en noviembre de 2025 y no incluyen el examen de la vista ni el tipo de sangre, que se pagan aparte. Confirmalos en la DNVT antes de ir.',
    campos: [op('q', 'Trámite', 'l', [['l', 'Liviana: carro'], ['m', 'Moto o mototaxi'], ['c', 'Camión o bus, primera vez'], ['r', 'Camión o bus, renovación'], ['x', 'Reposición por pérdida']]), op('y', 'Vigencia', '5', [['2', '2 años'], ['5', '5 años']]), dt('d', 'Fecha en que la sacás', '2027-02-01'), din('o', 'Examen de la vista y otros', 300)],
    calcular(v) { const d = parse(v.d), m = { l: [250, 600], m: [150, 300], c: [370, 630], r: [220, 480], x: [200, 200] }[v.q][v.y === '5' ? 1 : 0]; if (!d) return error('Elegí la fecha.'); return salida('Pagás', m + pos(v.o), [['Tarifa', m], ['Otros gastos', pos(v.o)], v.q !== 'x' && ['Vence el', fecha(new Date(d.getFullYear() + +v.y, d.getMonth(), d.getDate())), 'texto'], v.q !== 'x' && ['Tarifa por año', m / v.y]], v.q === 'x' ? 'La reposición mantiene el vencimiento de la licencia anterior.' : 'Llevá tu DNI y pagá las multas pendientes antes de ir.'); },
    claves: [/licencia (de )?(conducir|moto)|dnvt/], desdeTexto: h => ({ q: /moto/.test(h.texto) ? 'm' : undefined })
  });

  T({
    id: 'pasaporte', prioridad: 2, titulo: 'Costo del pasaporte para la familia', tituloCorto: 'Pasaporte', corto: 'De 5 o de 10 años.',
    desc: 'Calculá cuánto cuesta sacar o renovar el pasaporte hondureño para una o varias personas.',
    fuentes: [F_PAS, F.dolar], ayuda: 'El de cinco años cuesta 35 dólares y el de diez, 50. Se paga en lempiras al cambio del día, así que el monto cambia un poco.',
    campos: [num('a', 'Pasaportes de 10 años', 2), num('b', 'Pasaportes de 5 años', 1), num('t', 'Dólar', D.dolar[1], 'lempiras'), din('v', 'Transporte y otros gastos', 0)],
    calcular(v) { const a = entero(v.a), b = entero(v.b); if (!(a + b && v.t > 0)) return error('Escribí cuántos pasaportes necesitás.'); const x = (a * 50 + b * 35) * v.t; return salida('En total', x + pos(v.v), [a && ['Cada uno de 10 años', 50 * v.t], b && ['Cada uno de 5 años', 35 * v.t]], 'Renovalo con tiempo: muchos países piden seis meses de vigencia. El de diez años sale más barato por año de uso.'); },
    claves: [/pasaporte/], desdeTexto: () => ({})
  });

  T({
    id: 'multas-de-transito', prioridad: 3, titulo: 'Multas de tránsito: cuánto cuestan', tituloCorto: 'Multas de tránsito', corto: '300, 400 o 600 lempiras.',
    desc: 'Mirá cuánto se paga por cada multa de tránsito en Honduras y sumá las que tenés.',
    fuentes: [F_MUL], ayuda: 'Las faltas graves cuestan 600 lempiras, las menos graves 400 y las leves 300. Si repetís la misma falta dentro de doce meses, se suma 50%. Conducir ebrio tiene una multa mucho más alta, atada al salario mínimo, y te quitan la licencia.',
    campos: [num('a', 'Graves', 1), num('b', 'Menos graves', 1), num('c', 'Leves', 0), num('r', 'De esas, graves repetidas en el año', 0)],
    calcular(v) { const a = entero(v.a), b = entero(v.b), c = entero(v.c), r = Math.min(a, entero(v.r)); if (!(a + b + c)) return error('Escribí cuántas multas tenés.'); const t = a * 600 + b * 400 + c * 300 + r * 300; return salida('Pagás', t, [a && ['Graves', a * 600], b && ['Menos graves', b * 400], c && ['Leves', c * 300], r && ['Recargo por repetir', r * 300]], `Debés <strong>${$f(t)}</strong>. Las multas aparecen al pagar la matrícula y al renovar la licencia.`); },
    claves: [/multa|esquela/], desdeTexto: () => ({})
  });

  T({
    id: 'pension-alimenticia', prioridad: 4, titulo: 'Pensión alimenticia: cuánto sería por mes y por año', tituloCorto: 'Pensión alimenticia', corto: 'Con aguinaldo y por hijo.',
    desc: 'Calculá cuánto representa una pensión alimenticia en Honduras por mes, por hijo y en el año.',
    fuentes: [F_PEN], ayuda: 'En Honduras la ley no fija un porcentaje: lo decide el juez de familia, o lo acuerdan los padres, según lo que necesitan los hijos y lo que puede pagar quien la da. El 30% de acá es solo un ejemplo. En el aguinaldo y el catorceavo se paga si la sentencia o el acuerdo lo dice.',
    campos: [din('s', 'Ingresos de quien paga, por mes', 18000), pct('p', 'Porcentaje', 30), num('h', 'Hijos', 2), siNo('g', '¿También sobre los dos aguinaldos?', 'si'), din('n', 'Gastos de los hijos por mes', 9000)],
    calcular(v) { if (!(v.s > 0 && v.p > 0)) return error('Completá los ingresos y el porcentaje.'); const x = v.s * Math.min(100, v.p) / 100, h = Math.max(1, entero(v.h)); return salida('Pensión por mes', x, [['Por cada hijo', x / h], ['En el año', x * (v.g === 'si' ? 14 : 12)], ['Le queda a quien paga', v.s - x], v.n > 0 && ['De los gastos de los hijos cubre', x / v.n * 100, 'pct']], 'Juntá los recibos de comida, escuela, salud y vivienda: ayudan a que el juez vea cuánto hace falta.'); },
    claves: [/pension alimenticia|manutencion|cuota alimentaria/], desdeTexto: h => ({ s: primero(h), p: h.pct })
  });

  /* ---------- Fechas ---------- */
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  E({
    id: 'feriados', prioridad: 1, titulo: 'Feriados en Honduras 2027', tituloCorto: 'Feriados', corto: 'El próximo y todos los del año.',
    desc: 'Mirá cuánto falta para el próximo feriado y la lista del año, con el feriado morazánico.',
    fuentes: [F.feriados], ayuda: 'Los feriados del 3, el 12 y el 21 de octubre se juntan en el feriado morazánico: desde el mediodía del miércoles hasta el mediodía del sábado de la primera semana completa de octubre. El Gobierno puede ajustar la fecha por decreto. En Semana Santa son feriados el jueves, el viernes y el sábado.',
    campos: [dt('d', 'Desde', '2027-01-15')],
    calcular(v) { const d = parse(v.d); if (!d) return error('Elegí una fecha.'); const y = d.getFullYear(), L = feriados(y), p = L.concat(feriados(y + 1)).filter(f => f[0] >= d), x = p[0]; return salida('Próximo feriado', x[1], [['Cae', `${DIAS[x[0].getDay()]} ${fecha(x[0])}`, 'texto'], ['Faltan', dias(d, x[0]), 'num', 'días'], ['Después', `${p[1][1]}, ${fecha(p[1][0])}`, 'texto'], ['Quedan en el año', L.filter(f => f[0] >= d).length, 'num']], `En ${y} hay ${L.filter(f => f[0].getDay() % 6).length} feriados de lunes a viernes.`, { f: 'texto', html: `<div class="tabla-ancha"><table><thead><tr><th scope="col">Feriado de ${y}</th><th scope="col">Día</th></tr></thead><tbody>${L.map(f => `<tr><th scope="row">${f[1]}</th><td>${DIAS[f[0].getDay()]} ${f[0].getDate()} de ${f[0].toLocaleDateString('es-HN', { month: 'long' })}</td></tr>`).join('')}</tbody></table></div>` }); },
    claves: [/feriado|dia libre|puente/], desdeTexto: () => ({})
  });

  E({
    id: 'dias-laborables', prioridad: 2, titulo: 'Días laborables entre dos fechas', tituloCorto: 'Días laborables', corto: 'Sin fines de semana ni feriados.',
    desc: 'Contá los días laborables entre dos fechas con los feriados de Honduras.',
    fuentes: [F.feriados], ayuda: 'Cuenta de lunes a viernes y quita los feriados. Muchos comercios trabajan los sábados: podés incluirlos. Suma también el primer y el último día.',
    campos: [dt('a', 'Desde', '2027-01-15'), dt('b', 'Hasta', '2027-02-28'), siNo('s', '¿Contar los sábados?')],
    calcular(v) { const a = parse(v.a), b = parse(v.b); if (!a || !b || b < a) return error('Revisá las fechas.'); if (dias(a, b) > 3700) return error('Elegí un período de hasta diez años.'); let k = 0, f = 0; const Q = {}; for (let d = a; d <= b; d = mas(d, 1)) { const y = d.getFullYear(), L = Q[y] || (Q[y] = new Set(feriados(y).map(x => +x[0]))), w = d.getDay(); if (w === 0 || (w === 6 && v.s !== 'si')) continue; if (L.has(+d)) f++; else k++; } return salida('Días laborables', k, [['Días en total', dias(a, b) + 1, 'num'], ['Feriados que se descuentan', f, 'num'], ['Horas, a 8 por día', k * 8, 'num']], `Hay <strong>${k} días laborables</strong> en ese período.`, { f: 'num', u: 'días' }); },
    claves: [/dias laborables|dias habiles/], desdeTexto: () => ({})
  });
  E({
    id: 'aguinaldo-cuanto-falta', prioridad: 3, titulo: 'Cuánto falta para el aguinaldo y el catorceavo', tituloCorto: 'Cuánto falta para el aguinaldo', corto: 'Días que quedan y cuánto llevás ganado.',
    desc: 'Mirá cuántos días faltan para el próximo sueldo extra y qué parte ya te ganaste.',
    fuentes: [F.prestaciones], ayuda: 'El catorceavo se paga en junio y el aguinaldo en diciembre. Cada día trabajado suma una parte de los dos, así que si te vas antes te los pagan en proporción.',
    campos: [din('s', 'Sueldo promedio por mes', 18000), dt('d', 'Hoy', '2027-01-15')],
    calcular(v) { const d = parse(v.d); if (!d || !(v.s > 0)) return error('Completá el sueldo y la fecha.'); const y = d.getFullYear(), j = new Date(y, 5, 30), c = d <= j, f = c ? j : new Date(y, 11, 20), a = v.s * (dias(new Date(y, 0, 1), d) + 1) / 365, i = new Date(c ? y - 1 : y, 6, 1), b = v.s * (dias(i, d) + 1) / 365; return salida(c ? 'Días hasta el catorceavo' : d <= f ? 'Días hasta el aguinaldo' : 'El aguinaldo ya se tuvo que pagar', Math.max(0, dias(d, f)), [['Llevás ganado de aguinaldo', Math.min(v.s, a)], ['Llevás ganado de catorceavo', Math.min(v.s, b)]], 'La fecha exacta depende de tu empresa: usamos el 30 de junio y el 20 de diciembre como referencia.', { f: 'num', u: 'días' }); },
    claves: [/cuanto falta.*(aguinaldo|catorceavo)/], desdeTexto: () => ({})
  });
})();
