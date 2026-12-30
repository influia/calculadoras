/* Puerto Rico: luz, agua, carro, casa y feriados */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pr.util;
  const { $f, n, D, F, entero, pos, luz, kwhPrecio, agua, litro, pago, mensual, parse, mas, dias, fecha, feriados, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'hogar' }, d));
  const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const lista = l => `<ul class="resumen-lista">${l.map(([d, t]) => `<li><strong>${DIA[d.getDay()]} ${d.toLocaleDateString('es-PR', { day: 'numeric', month: 'long' })}</strong>: ${t}</li>`).join('')}</ul>`;
  const MARCAS = Object.keys(D.gasolina), TIPOS = [['0', 'Regular'], ['1', 'Premium'], ['2', 'Diésel']];
  const NOTA = `Precios por marca publicados por DACO, del ${D.gasolinaDia}. Cada estación puede cobrar distinto: mira el del día en <a href="gasolina.html">la gasolina, marca por marca</a>.`;
  const PL = Math.round(litro() * 1000) / 1000;

  T({
    id: 'factura-de-luz', prioridad: 13, titulo: 'Calculadora de la factura de luz', tituloCorto: 'Factura de luz', corto: 'Cuánto pagas según tus kWh.',
    desc: 'Calcula tu factura de LUMA según los kilovatios que consumes, con los factores de enero a marzo de 2027.',
    fuentes: [F.luz, F.luzOrden, F.neb], ayuda: `Tarifa residencial general: ${$f(D.luz.fijo)} de cargo fijo y ${n(kwhPrecio * 100, 1)} centavos por kWh entre la base y los factores del trimestre de ${D.luz.trimestre}. Los factores cambian cada tres meses. Si tienes tarifa con subsidio (LRS, RH3 o RFR), pagas menos.`,
    campos: [num('k', 'Consumo del mes', 800, 'kWh'), num('d', 'Días de la factura', 30, 'días')],
    calcular(v) { if (!(v.k > 0)) return error('Escribe tus kWh.'); const x = luz(v.k), a = D.luz.fijo + v.k * (D.luz.base + D.luz.antes); return salida('Tu factura', x, [['Cargo fijo', D.luz.fijo], ['Tarifa base', v.k * D.luz.base], ['Combustible, compra de energía y otros', v.k * D.luz.factores], ['Por día', x / Math.max(1, entero(v.d))], ['La misma de octubre a diciembre', a]], [`Pagas <strong>${$f(x)}</strong> por ${n(v.k)} kWh.`, a > x ? `Son ${$f(a - x)} menos que con los factores del trimestre anterior.` : ''], { barra: [['Combustible y otros', v.k * D.luz.factores, COR.b], ['Tarifa base', v.k * D.luz.base, COR.a], ['Cargo fijo', D.luz.fijo, COR.c]] }); },
    claves: [/\bluz\b|luma|kwh|kilovatio/], desdeTexto: h => ({ k: primero(h) })
  });

  T({
    id: 'consumo-de-aparatos', prioridad: 15, titulo: 'Cuánto gasta el aire, la nevera o el calentador', tituloCorto: 'Consumo de aparatos', corto: 'En dólares por mes.',
    desc: 'Calcula cuánto suma cada aparato a tu factura de luz en Puerto Rico.',
    fuentes: [F.luz], ayuda: `Los vatios son valores típicos: mira la etiqueta del tuyo. La nevera se calcula con su promedio, porque prende y apaga. Cada kWh cuesta ${n(kwhPrecio * 100, 1)} centavos de ${D.luz.trimestre}.`,
    campos: [op('w', 'Aparato', '1000', [['1000', 'Aire de 12,000 BTU, común'], ['600', 'Aire inverter de 12,000 BTU'], ['3500', 'Aire central'], ['60', 'Abanico'], ['80', 'Nevera, promedio'], ['4000', 'Calentador de agua'], ['3000', 'Secadora de ropa'], ['1500', 'Estufa, una hornilla'], ['100', 'Televisor'], ['1100', 'Bomba de piscina']]), num('h', 'Horas por día', 8, 'horas'), num('d', 'Días por mes', 30, 'días')],
    calcular(v) { const k = v.w / 1000 * Math.min(24, pos(v.h)) * pos(v.d); if (!k) return error('Escribe las horas y los días.'); const x = k * kwhPrecio; return salida('Suma a tu factura', x, [['Consumo', k, 'num', 'kWh'], ['Cada hora de uso', v.w / 1000 * kwhPrecio], ['En el año', x * 12]], `Usarlo así cuesta cerca de <strong>${$f(x)}</strong> al mes. Con dos horas menos por día ahorras ${$f(v.w / 1000 * Math.min(2, v.h) * v.d * kwhPrecio)}.`); },
    claves: [/aire|abanico|nevera|calentador|secadora/], desdeTexto: h => ({ h: h.horas, w: /abanico/.test(h.texto) ? '60' : /nevera/.test(h.texto) ? '80' : /calentador/.test(h.texto) ? '4000' : /secadora/.test(h.texto) ? '3000' : /inverter/.test(h.texto) ? '600' : /central/.test(h.texto) ? '3500' : null })
  });

  T({
    id: 'placas-solares', prioridad: 14, titulo: 'Placas solares: cuánto te ahorras', tituloCorto: 'Placas solares', corto: 'En cuántos años se pagan.',
    desc: 'Calcula el tamaño del sistema solar que necesitas, lo que cuesta y en cuántos años lo recuperas.',
    fuentes: [F.solar, F.luz, { t: 'Solar Clarity: costo y producción en Puerto Rico', url: 'https://solarclarity.co/' }], ayuda: 'Con medición neta, lo que mandas a la red se te acredita kWh por kWh. El cargo fijo se paga siempre. Usamos 1,600 kWh al año por cada kW instalado: tu techo puede dar más o menos. La batería no baja la factura, te da luz en los apagones. Pide tres cotizaciones antes de firmar.',
    campos: [num('k', 'Consumo por mes', 800, 'kWh'), pct('c', 'Parte que quieres cubrir', 100), din('w', 'Precio por vatio instalado', 3.25), din('b', 'Batería', 14000), pct('i', 'Subida de la luz por año', 2)],
    calcular(v) { const k = pos(v.k) * 12 * Math.min(100, pos(v.c)) / 100; if (!(k && v.w > 0)) return error('Completa el consumo y el precio.'); const kw = Math.ceil(k / 1600 * 10) / 10, p = kw * 1000 * v.w, a = k * kwhPrecio, t = p + pos(v.b); let s = 0, y = 0, q = a, yp = 0; while (s < t && y < 40) { s += q; y++; if (!yp && s >= p) yp = y; q *= 1 + pos(v.i) / 100; } return salida('Se paga en', y >= 40 ? 'Más de 40 años' : `${y} años`, [['Sistema que necesitas', kw, 'num', 'kW'], ['Costo de las placas', p], pos(v.b) && ['Batería', v.b], pos(v.b) && ['Sin la batería se paga en', yp || 40, 'num', 'años'], ['Ahorro del primer año', a], ['Tu factura quedaría en', luz(pos(v.k) - k / 12)]], `Te ahorras cerca de <strong>${$f(a / 12)}</strong> por mes el primer año. Si lo financias, compara el pago del préstamo con ese ahorro.`, { f: 'texto' }); },
    claves: [/placas?|solar|bateria/], desdeTexto: h => ({ k: primero(h) })
  });

  T({
    id: 'factura-de-agua', prioridad: 16, titulo: 'Calculadora de la factura de agua', tituloCorto: 'Factura de agua', corto: 'Con la tarifa de la AAA.',
    desc: 'Calcula tu factura de Acueductos según los metros cúbicos que gastas y si tienes alcantarillado.',
    fuentes: [F.agua], ayuda: 'Tarifa residencial con contador de 5/8 de pulgada, desde el 1 de julio de 2026. El cargo base incluye los primeros 10 metros cúbicos. No suma cargos especiales ni atrasos. Un metro cúbico son 264 galones.',
    campos: [num('m', 'Consumo del mes', 18, 'm³'), siNo('a', '¿Tienes alcantarillado?', 'si', 'Si usas pozo séptico, elige No.'), num('p', 'Personas en casa', 3)],
    calcular(v) { if (!(v.m >= 0)) return error('Escribe tu consumo.'); const s = v.a === 'si', x = agua(v.m, s), b = agua(0, s), p = Math.max(1, entero(v.p)); return salida('Tu factura', x, [['Cargo base', b], ['Consumo por encima de 10 m³', x - b], ['Galones por persona y día', v.m * 264.17 / 30 / p, 'entero'], ['Gastando 3 m³ menos', agua(pos(v.m - 3), s)]], v.m <= 10 ? 'Estás dentro del cargo base: gastar menos no baja la factura.' : `Los metros por encima de 10 te cuestan <strong>${$f(x - b)}</strong>.`); },
    claves: [/agua|acueductos|\baaa\b/], desdeTexto: h => ({ m: primero(h) })
  });

  T({
    id: 'gasto-del-generador', prioridad: 18, titulo: 'Cuánto cuesta usar la planta eléctrica', tituloCorto: 'Planta eléctrica', corto: 'Gasolina por día de apagón.',
    desc: 'Calcula cuánta gasolina gasta tu generador durante un apagón y cuánto te cuesta por día.',
    fuentes: [F.daco], ayuda: `Mira en el manual cuánto gasta por hora a media carga. Una planta de 5,000 vatios anda cerca de medio galón. ${NOTA}`,
    campos: [num('g', 'Gasto por hora', 0.5, 'galones'), num('h', 'Horas por día', 8, 'horas'), num('d', 'Días sin luz', 3, 'días'), din('p', 'Gasolina, por litro', PL)],
    calcular(v) { const q = pos(v.g) * pos(v.h) * D.galon, x = q * pos(v.p); if (!x) return error('Completa el gasto, las horas y el precio.'); return salida('Te cuesta', x * pos(v.d), [['Por día', x], ['Gasolina por día', q, 'num', 'litros'], ['Gasolina en total', q * pos(v.d), 'num', 'litros']], `Cada día de planta cuesta <strong>${$f(x)}</strong>. Nunca la uses dentro de la casa ni en la marquesina: el gas que suelta mata.`); },
    claves: [/planta electrica|generador|apagon/], desdeTexto: h => ({ d: h.dias, h: h.horas })
  });

  T({
    id: 'llenar-el-tanque', prioridad: 14, titulo: 'Cuánto cuesta llenar el tanque', tituloCorto: 'Llenar el tanque', corto: 'Precio por marca, por litro.',
    desc: 'Calcula lo que cuesta llenar tu tanque en cada marca de gasolina de Puerto Rico y cuánto te ahorras.',
    fuentes: [F.daco], ayuda: `Un galón son 3.785 litros. ${NOTA}`,
    campos: [num('g', 'Tamaño del tanque', 14, 'galones'), op('t', 'Combustible', '0', TIPOS), op('m', 'Tu marca', 'Shell', MARCAS.map(m => [m, m])), num('v', 'Tanques al mes', 4)],
    calcular(v) { if (!(v.g > 0)) return error('Escribe el tamaño del tanque.'); const L = v.g * D.galon, t = +v.t, f = MARCAS.map(m => ({ id: m, l: m, v: D.gasolina[m][t] / 100 * L })).sort((a, b) => a.v - b.v), x = D.gasolina[v.m][t] / 100; return salida(`Llenarlo en ${v.m}`, x * L, [['Por litro', n(x * 100, 1) + '¢', 'texto'], ['Por galón', x * D.galon], ['Litros', L, 'num'], ['En la marca más barata', f[0].v], ['Ahorro al mes', (x * L - f[0].v) * pos(v.v)]], x * L - f[0].v > 0.01 ? `En ${f[0].l} ahorras <strong>${$f(x * L - f[0].v)}</strong> por tanque.` : 'Ya estás en la marca más barata de la lista.', { ranking: { titulo: 'El mismo tanque, de la más barata a la más cara', filas: f, actual: v.m, nota: `Precios del ${D.gasolinaDia}.` } }); },
    claves: [/gasolina|tanque|diesel/], desdeTexto: h => ({ t: /diesel/.test(h.texto) ? '2' : /premium/.test(h.texto) ? '1' : null, m: (MARCAS.find(m => h.texto.includes(m.toLowerCase()))) })
  });

  T({
    id: 'costo-viaje', prioridad: 16, titulo: 'Cuánto cuesta un viaje en carro', tituloCorto: 'Costo de un viaje', corto: 'Gasolina y peajes, ida y vuelta.',
    desc: 'Calcula la gasolina y los peajes de un viaje por la isla y cuánto pone cada persona.',
    fuentes: [F.daco, F.peajes], ayuda: `De San Juan a Ponce hay unas 72 millas y a Mayagüez unas 100. ${NOTA}`,
    campos: [num('m', 'Millas de ida', 72, 'millas'), siNo('v', '¿Ida y vuelta?', 'si'), num('r', 'Rendimiento del carro', 28, 'mi/gal'), din('p', 'Gasolina, por litro', PL), din('t', 'Peajes en total', 9.6), num('n', 'Personas', 2)],
    calcular(v) { if (!(v.m > 0 && v.r > 0)) return error('Completa las millas y el rendimiento.'); const M = v.m * (v.v === 'si' ? 2 : 1), L = M / v.r * D.galon, g = L * pos(v.p), t = g + pos(v.t); return salida('El viaje cuesta', t, [['Gasolina', g], ['Peajes', pos(v.t)], ['Litros', L, 'num'], ['Por persona', t / Math.max(1, entero(v.n))]], `Son ${n(M)} millas y <strong>${$f(t)}</strong>.`); },
    claves: [/viaje|millas/], desdeTexto: h => ({ m: primero(h) })
  });

  T({
    id: 'peajes', prioridad: 15, titulo: 'Peajes 2027 en Puerto Rico: cuánto gastas', tituloCorto: 'Peajes 2027', corto: 'Precio de cada plaza y gasto del mes.',
    desc: 'Mira el precio de cada peaje desde el 1 de enero de 2027 y calcula cuánto gastas al mes.',
    fuentes: [F.peajes, F.autoexpreso], ayuda: 'Precios de AutoExpreso para carros de dos ejes desde el 1 de enero de 2027. Si te quedas sin balance tienes 120 horas para recargar antes de la multa.',
    campos: [op('a', 'Primer peaje', 'buchanan', Object.entries(D.peajes).map(([k, x]) => [k, x[0]])), op('b', 'Segundo peaje', 'toabaja', [['', 'Ninguno'], ...Object.entries(D.peajes).map(([k, x]) => [k, x[0]])]), num('v', 'Veces que pasas por semana', 10, 'veces', 'Ida y vuelta cinco días son 10. Algunas plazas cobran en una sola dirección.')],
    calcular(v) { if (!(v.v > 0)) return error('Escribe cuántas veces pasas.'); const x = D.peajes[v.a][1] + (v.b ? D.peajes[v.b][1] : 0), s = x * v.v; return salida('Gastas al mes', s * 52 / 12, [['Cada vez', x], ['Por semana', s], ['Por año', s * 52]], `Ten por lo menos <strong>${$f(s * 2)}</strong> en AutoExpreso para dos semanas.`, { ranking: { titulo: 'Precio de cada peaje', filas: Object.entries(D.peajes).map(([k, y]) => ({ id: k, l: y[0], v: y[1] })).sort((a, b) => b.v - a.v), actual: v.a, nota: 'Desde el 1 de enero de 2027.' } }); },
    claves: [/peaje/], desdeTexto: () => ({})
  });

  T({
    id: 'multas-autoexpreso', prioridad: 16, titulo: 'Multas de AutoExpreso en 2027', tituloCorto: 'Multas de AutoExpreso', corto: '$5 hasta marzo, después suben.',
    desc: 'Calcula cuánto debes por pasar el peaje sin balance, según la fecha de cada multa.',
    fuentes: [F.autoexpreso], ayuda: 'Una orden ejecutiva bajó la multa a $5 hasta el 31 de marzo de 2027. Sube a $7 de abril a junio, a $10 de julio a septiembre y vuelve a $15 en octubre. Si recargas en 120 horas no te multan. El peaje se paga aparte.',
    campos: [num('n', 'Veces sin balance', 6), op('f', 'Cuándo pasó', '5', [['5', 'Hasta el 31 de marzo de 2027'], ['7', 'De abril a junio de 2027'], ['10', 'De julio a septiembre de 2027'], ['15', 'Desde octubre de 2027']]), din('p', 'Peaje de cada vez', 1)],
    calcular(v) { const k = entero(v.n); if (!k) return error('Escribe cuántas veces.'); return salida('Debes', k * (+v.f + pos(v.p)), [['Multas', k * v.f], ['Peajes', k * pos(v.p)], ['Si recargas dentro de 120 horas', k * pos(v.p)]], `Recargar a tiempo te ahorra <strong>${$f(k * v.f)}</strong>.`); },
    claves: [/autoexpreso|sin balance/], desdeTexto: () => ({})
  });

  T({
    id: 'marbete', prioridad: 15, titulo: 'Cuánto cuesta renovar el marbete', tituloCorto: 'Marbete', corto: 'Derechos, seguro, ACAA e inspección.',
    desc: 'Calcula cuánto pagas por el marbete de un carro privado en Puerto Rico, con seguro compulsorio e inspección.',
    fuentes: [F.marbete, F.ley22, { t: 'ACAA: cubiertas', url: 'https://docs.pr.gov/files/ACAA/Folletos/ACAA%20asegura%20tu%20camino%20Landing%20Page%20copy.pdf' }], ayuda: `Para un carro privado común: derechos ${$f(D.marbete.derechos)}, ACAA ${$f(D.marbete.acaa)}, seguro compulsorio ${$f(D.marbete.seguro)} e inspección ${$f(D.marbete.inspeccion)}. Si tienes un seguro privado que cubre daños a terceros, no pagas el compulsorio. Las multas pendientes se cobran al renovar. Carros de lujo, comerciales y nuevos pueden pagar otros derechos.`,
    campos: [siNo('s', '¿Tienes seguro privado?', 'no'), op('a', 'Cubierta de ACAA', '35', [['35', 'Básica, $35'], ['50', 'Plus, $50'], ['70', 'Premium, $70']]), siNo('d', '¿Conductor sin multas? (30% menos de derechos)', 'no'), din('m', 'Multas pendientes', 0)],
    calcular(v) { const M = D.marbete, de = M.derechos * (v.d === 'si' ? 0.7 : 1), se = v.s === 'si' ? 0 : M.seguro, t = de + +v.a + se + M.inspeccion + pos(v.m); return salida('Pagas', t, [['Derechos', de], ['ACAA', +v.a], se && ['Seguro compulsorio', se], ['Inspección', M.inspeccion], pos(v.m) && ['Multas', v.m], ['Aparta por mes', t / 12]], `Renovarlo cuesta <strong>${$f(t)}</strong>. Lo puedes hacer desde CESCO Digital después de la inspección.`); },
    claves: [/marbete|inspeccion/], desdeTexto: () => ({})
  });

  T({
    id: 'costo-del-carro', prioridad: 16, titulo: 'Cuánto cuesta tener carro en Puerto Rico', tituloCorto: 'Costo del carro', corto: 'Todo lo que se va por mes.',
    desc: 'Suma pago, seguro, gasolina, peajes, marbete y mantenimiento para ver lo que gastas de verdad en tu carro.',
    fuentes: [F.daco, F.marbete, F.peajes], ayuda: `Gasolina, peajes y gomas se cuentan por mes; el marbete se reparte en 12. ${NOTA}`,
    campos: [din('p', 'Pago del préstamo', 380), din('s', 'Seguro', 90), num('m', 'Millas por mes', 1000, 'millas'), num('r', 'Rendimiento', 28, 'mi/gal'), din('t', 'Peajes y estacionamiento', 50), din('g', 'Mantenimiento y gomas', 55), din('b', 'Marbete por año', 99)],
    calcular(v) { if (!(v.r > 0)) return error('Escribe el rendimiento.'); const g = pos(v.m) / v.r * D.galon * litro(), t = pos(v.p) + pos(v.s) + g + pos(v.t) + pos(v.g) + pos(v.b) / 12; return salida('Tu carro cuesta por mes', t, [['Gasolina', g], ['En el año', t * 12], v.m > 0 && ['Por milla', t / v.m], ['Horas de salario mínimo', t / D.minimo, 'num']], `Tener el carro cuesta <strong>${$f(t)}</strong> al mes, ${$f(t / 30)} por día.`, { barra: [['Préstamo', pos(v.p), COR.a], ['Gasolina', g, COR.b], ['Seguro', pos(v.s), COR.c], ['Peajes', pos(v.t), COR.d], ['Mantenimiento y marbete', pos(v.g) + pos(v.b) / 12, COR.e]] }); },
    claves: [/(cuesta|costo|gasto).*(carro|guagua)/], desdeTexto: () => ({})
  });

  T({
    id: 'electrico-o-gasolina', prioridad: 18, titulo: 'Carro eléctrico o de gasolina', tituloCorto: 'Eléctrico o gasolina', corto: 'Con lo que cuesta la luz aquí.',
    desc: 'Compara lo que gastas por mes en gasolina con lo que costaría cargar un carro eléctrico en tu casa.',
    fuentes: [F.luz, F.daco], ayuda: `La luz en Puerto Rico es cara, así que la ventaja del eléctrico es menor que en otros lugares, salvo que tengas placas solares. Un eléctrico rinde cerca de 3.5 millas por kWh; sumamos 10% que se pierde al cargar. ${NOTA}`,
    campos: [num('m', 'Millas por mes', 1000, 'millas'), num('r', 'Tu carro de gasolina', 28, 'mi/gal'), num('e', 'Eléctrico', 3.5, 'mi/kWh'), din('x', 'Cuánto más cuesta el eléctrico', 6000)],
    calcular(v) { if (!(v.m > 0 && v.r > 0 && v.e > 0)) return error('Completa las millas y los rendimientos.'); const g = v.m / v.r * D.galon * litro(), l = v.m / v.e / 0.9 * kwhPrecio, d = g - l; return salida(d >= 0 ? 'El eléctrico ahorra por mes' : 'El eléctrico gasta de más por mes', Math.abs(d), [['Gasolina', g], ['Luz para cargarlo', l], ['Cada milla con gasolina', g / v.m], ['Cada milla con luz', l / v.m], d > 0 && v.x > 0 && ['Recuperas la diferencia en', v.x / d / 12, 'num', 'años']], d > 0 ? `Ahorras <strong>${$f(d * 12)}</strong> al año en combustible, más el mantenimiento.` : 'Con estos precios no ahorras en combustible.'); },
    claves: [/carro electrico|electrico/], desdeTexto: h => ({ m: primero(h) })
  });

  T({
    id: 'multas', prioridad: 15, titulo: 'Multas de tránsito en Puerto Rico', tituloCorto: 'Multas de tránsito', corto: 'Velocidad, celular, luz roja y más.',
    desc: 'Mira cuánto vale una multa de tránsito, con la cuenta de las millas por encima del límite.',
    fuentes: [F.ley22, F.cesco], ayuda: 'Por velocidad son $100 más $10 por cada milla sobre el límite; en zona escolar, $200 más $10. A más de 100 millas por hora son $1,000. Las leyes cambian montos con frecuencia: confirma el tuyo en CESCO Digital.',
    campos: [op('q', 'Falta', 'v', [['v', 'Velocidad'], ['e', 'Velocidad en zona escolar'], ['100c', 'Usar el celular'], ['300', 'Pasar la luz roja'], ['100s', 'Sin cinturón'], ['500', 'Niño sin asiento protector'], ['50', 'No llevar la licencia encima'], ['1000', 'Estacionamiento de impedidos sin permiso']]), num('l', 'Límite', 55, 'mi/h', 'Solo para velocidad.'), num('m', 'Ibas a', 72, 'mi/h', 'Solo para velocidad.')],
    calcular(v) { const vel = v.q === 'v' || v.q === 'e'; if (vel) { const d = Math.ceil(pos(v.m - v.l)); if (!d) return error('No pasaste el límite.'); const b = v.q === 'e' ? 200 : 100, x = v.m > 100 ? 1000 : b + d * 10; return salida('Multa', x, v.m > 100 ? [['Por pasar de 100 millas por hora', 1000]] : [['Cantidad fija', b], [`Por ${d} millas de más`, d * 10]], `Ibas ${d} millas por encima: la multa es de <strong>${$f(x)}</strong>.`); } const x = parseInt(v.q, 10); return salida('Multa', x, [], v.q === '300' ? 'La segunda vez sube a <strong>$500</strong>.' : `Son <strong>${$f(x)}</strong>. Si no la pagas, te la cobran al renovar el marbete.`); },
    claves: [/multa|boleto|velocidad/], desdeTexto: () => ({})
  });

  T({
    id: 'multa-por-alcohol', prioridad: 17, titulo: 'Multa por guiar borracho', tituloCorto: 'Guiar con alcohol', corto: 'Según el nivel y las veces.',
    desc: 'Calcula la multa por guiar con alcohol en Puerto Rico según tu nivel y si es la primera vez.',
    fuentes: [F.ley22, F.cesco], ayuda: 'El límite es 0.08% para adultos, 0.02% para choferes de vehículos comerciales y 0.00% para menores de 21. La primera vez son $500 más $50 por cada centésima sobre el límite; la segunda, $750 más $50. Además hay suspensión de licencia, cursos y puede haber cárcel.',
    campos: [num('a', 'Nivel de alcohol', 0.12, '%'), op('l', 'Conduces', '0.08', [['0.08', 'Carro privado, 21 años o más'], ['0.02', 'Vehículo comercial'], ['0', 'Tengo menos de 21']]), op('v', 'Es la', '1', [['1', 'Primera vez'], ['2', 'Segunda vez']])],
    calcular(v) { const c = Math.round((pos(v.a) - v.l) * 100); if (c < 0 || !(v.a > 0) || (v.l !== '0' && c === 0 && v.a < +v.l)) return salida('Multa', 0, [], 'Estás por debajo del límite legal, pero igual puedes manejar peor. Lo más seguro es no guiar.'); const b = v.v === '1' ? 500 : 750; return salida('Multa', b + c * 50, [['Cantidad fija', b], [`Por ${c} centésimas`, c * 50]], `La multa llega a <strong>${$f(b + c * 50)}</strong>, sin contar abogado, cursos ni el seguro. Un viaje en Uber cuesta mucho menos.`); },
    claves: [/alcohol|borracho|ebri/], desdeTexto: () => ({})
  });

  const sellos = p => { const m = Math.ceil(p / 1000), or = 2 + Math.max(0, m - 1), co = or / 2, z = Math.ceil(p / 50000); return { sellos: or + co + z * 7.5 + 2.5, registro: 65 + pos(Math.ceil((p - 25000) / 1000)) * 4 }; };
  T({
    id: 'gastos-de-cierre', prioridad: 14, titulo: 'Gastos de cierre al comprar una casa', tituloCorto: 'Gastos de cierre', corto: 'Notario, sellos y Registro.',
    desc: 'Calcula lo que cuestan el notario, los sellos y el Registro de la Propiedad en una compraventa.',
    fuentes: [F.notario, F.ley101], ayuda: 'La cuenta cubre la escritura de compraventa: honorarios del notario (de 0.5% a 1% del precio), sellos de la original y de la copia y derechos del Registro. Si hay hipoteca, esa escritura paga lo suyo aparte. Por costumbre el vendedor paga la original y el comprador la copia y el Registro, pero se puede acordar otra cosa.',
    campos: [din('p', 'Precio de la casa', 180000), pct('n', 'Honorarios del notario', 1), din('h', 'Hipoteca', 0, 'Pon el préstamo si quieres sumar esa escritura.')],
    calcular(v) { if (!(v.p > 0)) return error('Escribe el precio.'); const f = p => { if (!p) return null; const s = sellos(p), N = Math.max(p > 10000 ? 250 : 150, p * pos(v.n) / 100); return Object.assign(s, { N, t: s.sellos + s.registro + N }); }, a = f(v.p), b = f(pos(v.h)), S = k => a[k] + (b ? b[k] : 0); return salida('Gastos de escritura', S('t'), [['Notario', S('N')], ['Sellos de original y copia', S('sellos')], ['Registro de la Propiedad', S('registro')], ['Sobre el precio', S('t') / v.p * 100, 'pct']], `Aparta <strong>${$f(S('t'))}</strong>, además del pronto. El banco suma aparte tasación, estudio de título y seguros.`); },
    claves: [/gastos? de cierre|notario|escritura|sellos/], desdeTexto: h => ({ p: primero(h) })
  });

  T({
    id: 'rentar-o-comprar', prioridad: 15, titulo: 'Rentar o comprar casa', tituloCorto: 'Rentar o comprar', corto: 'Qué te deja mejor en unos años.',
    desc: 'Compara seguir rentando y ahorrar la diferencia con comprar una casa con hipoteca.',
    fuentes: [F.fha, F.notario], ayuda: 'Si compras pagas pronto, cierre, hipoteca, seguros, CRIM y arreglos, y te queda la casa menos lo que debes. Si rentas ahorras el pronto y la diferencia de cada mes. Nadie sabe cuánto valdrá la casa: prueba varios porcentajes.',
    campos: [din('p', 'Precio de la casa', 170000), din('a', 'Renta de una parecida', 950), num('y', 'Años que te quedarías', 8, 'años'), pct('t', 'Interés de la hipoteca', D.hipoteca), pct('e', 'Pronto', 5), pct('s', 'Subida de la casa por año', 3), pct('q', 'Subida de la renta por año', 3), pct('r', 'Lo que ganan tus ahorros', 3)],
    calcular(v) { const k = Math.min(360, entero(v.y * 12)); if (!(v.p > 0 && v.a > 0 && k)) return error('Completa el precio, la renta y los años.'); const m = v.p * (1 - pos(v.e) / 100), i = mensual(v.t), cu = pago(m, i, 360), c = cu + 120 + v.p * 0.01 / 12, g = Math.pow(1 + pos(v.r) / 100, 1 / 12) - 1; let x = v.p - m + v.p * 0.03, s = m, al = v.a, y = 0; for (let j = 0; j < k; j++) { if (j && j % 12 === 0) al *= 1 + pos(v.q) / 100; const d = c - al; x = x * (1 + g) + pos(d); y = y * (1 + g) + pos(-d); s = s * (1 + i) - cu; } const casa = v.p * Math.pow(1 + pos(v.s) / 100, k / 12) - pos(s) + y, z = casa >= x; return salida(z ? 'Comprar te deja más' : 'Rentar te deja más', Math.abs(casa - x), [['Si compras, tendrías', casa], ['Si rentas y ahorras', x], ['Comprar cuesta por mes', c], ['Renta del primer año', v.a]], `Con estos supuestos, en ${n(k / 12, 0)} años <strong>${z ? 'comprar' : 'rentar'}</strong> te deja mejor. Usamos 3% de gastos de cierre, $120 de seguros y CRIM y 1% del precio por año en arreglos.`); },
    claves: [/rentar o comprar|comprar o rentar|alquilar o comprar/], desdeTexto: h => ({ p: h.montos[0], a: h.montos[1] })
  });

  T({
    id: 'mudarme-a-un-apartamento', prioridad: 16, titulo: 'Cuánto necesitas para rentar un apartamento', tituloCorto: 'Mudarse a una renta', corto: 'Renta, fianza, luz, agua y mudanza.',
    desc: 'Suma lo que hace falta para entrar a un apartamento y mira si la renta va con tu sueldo.',
    fuentes: [F.agua, F.luz], ayuda: 'Casi siempre piden el primer mes y uno o dos de fianza. LUMA y Acueductos pueden pedir un depósito para abrir la cuenta. La fianza se devuelve si entregas todo como estaba: toma fotos el primer día.',
    campos: [din('r', 'Renta por mes', 700), num('f', 'Meses de fianza', 1, 'meses'), din('s', 'Depósitos de luz y agua', 200), din('m', 'Mudanza y muebles', 400), din('i', 'Tu sueldo neto por mes', 2200)],
    calcular(v) { if (!(v.r > 0)) return error('Escribe la renta.'); const t = v.r * (1 + pos(v.f)) + pos(v.s) + pos(v.m), p = v.i > 0 ? v.r / v.i * 100 : 0; return salida('Necesitas para entrar', t, [['Primer mes', v.r], ['Fianza', v.r * pos(v.f)], ['Luz, agua y mudanza', pos(v.s) + pos(v.m)], p && ['Renta sobre tu sueldo', p, 'pct']], !p ? '' : p <= 30 ? `La renta es <strong>${n(p, 0)}%</strong> de tu sueldo neto: va bien.` : `La renta se lleva <strong>${n(p, 0)}%</strong> de tu sueldo neto. Lo recomendable es no pasar de 30%.`); },
    claves: [/fianza|mudar|rentar|renta\b|apartamento/], desdeTexto: h => ({ r: primero(h) })
  });

  T({
    id: 'renta-corta', prioridad: 17, titulo: 'Rentar por Airbnb: cuánto te queda', tituloCorto: 'Renta corta', corto: 'Después de comisión, limpieza y contribución.',
    desc: 'Calcula lo que te deja un apartamento en renta a corto plazo en Puerto Rico y compáralo con la renta normal.',
    fuentes: [{ t: 'PwC: impuesto por ocupación de habitación', url: 'https://taxsummaries.pwc.com/Puerto-Rico/Corporate/Other-taxes' }, F.tasas], ayuda: 'El huésped paga el impuesto por ocupación de habitación aparte: confirma si la plataforma lo envía por ti y qué permisos pide tu municipio y tu condominio. Aquí restamos comisión, limpieza y gastos.',
    campos: [din('p', 'Precio por noche', 110), pct('o', 'Ocupación', 55), pct('c', 'Comisión de la plataforma', 3), din('g', 'Luz, agua, internet y suplidos por mes', 380), din('l', 'Limpieza por estadía', 60), num('e', 'Noches por estadía', 3, 'noches'), din('r', 'Renta normal del mismo lugar', 1000)],
    calcular(v) { if (!(v.p > 0 && v.e > 0)) return error('Completa el precio y las noches.'); const N = 30.4 * Math.min(100, pos(v.o)) / 100, b = N * v.p, l = N / v.e * pos(v.l), x = b * (1 - pos(v.c) / 100) - pos(v.g) - l, d = x - pos(v.r); return salida('Te queda por mes', x, [['Noches ocupadas', N, 'num'], ['Ingreso', b], ['Comisión', b * pos(v.c) / 100], ['Limpieza', l], ['Renta normal', pos(v.r)]], d >= 0 ? `Deja <strong>${$f(d)}</strong> más por mes que la renta normal, a cambio de más trabajo.` : `La renta normal deja <strong>${$f(-d)}</strong> más por mes.`); },
    claves: [/airbnb|renta corta|corto plazo/], desdeTexto: h => ({ p: primero(h) })
  });

  T({
    id: 'compra-con-ivu', prioridad: 18, titulo: 'La compra del supermercado y el IVU', tituloCorto: 'Compra e IVU', corto: 'Qué paga y qué no.',
    desc: 'Calcula el total de tu compra separando los alimentos sin IVU de lo que sí paga.',
    fuentes: [F.ivu], ayuda: 'Los alimentos sin preparar no pagan IVU. Sí pagan los dulces, los refrescos, los productos de limpieza, el papel y las bebidas alcohólicas. Lo que pagas con el PAN está exento. Revisa el recibo: a veces una caja cobra IVU de más.',
    campos: [din('a', 'Alimentos sin IVU', 130), din('o', 'Limpieza, refrescos, dulces y otros', 45), num('v', 'Compras por mes', 4), num('p', 'Personas en casa', 3)],
    calcular(v) { const i = pos(v.o) * 0.115, t = pos(v.a) + pos(v.o) + i; if (!t) return error('Escribe tu compra.'); return salida('Total de la compra', t, [['IVU', i], ['Por mes', t * pos(v.v)], ['Por persona al mes', t * pos(v.v) / Math.max(1, entero(v.p))], ['IVU en el año', i * pos(v.v) * 12]], `De esa compra <strong>${$f(i)}</strong> es IVU.`); },
    claves: [/\bcompra\b|supermercado|colmado/], desdeTexto: h => ({ a: primero(h) })
  });

  T({ cat: 'utiles',
    id: 'fines-de-semana-largos', prioridad: 14, titulo: 'Fines de semana largos de 2027', tituloCorto: 'Fines de semana largos', corto: 'Qué días pedir para descansar más.',
    desc: 'Mira qué feriados se juntan con el fin de semana en 2027 y cuántos días libres ganas pidiendo uno.',
    fuentes: [F.feriados], ayuda: 'Los feriados que caen domingo se observan el lunes. Cuenta sábado y domingo como días libres. Si trabajas el sábado, resta ese día. Un feriado que cae martes o jueves deja un puente: pidiendo un día de vacaciones juntas cuatro.',
    campos: [num('y', 'Año', 2027)],
    calcular(v) {
      const y = entero(v.y); if (y < 2016 || y > 2100) return error('Revisa el año.'); const f = feriados(y), set = new Set(f.map(x => +x[0])), libre = d => d.getDay() % 6 === 0 || set.has(+d), l = [], pu = [];
      for (const [d, t] of f) { if (d.getDay() % 6 === 0) continue; let a = d, b = d; while (libre(mas(a, -1))) a = mas(a, -1); while (libre(mas(b, 1))) b = mas(b, 1); const k = dias(a, b) + 1; if (k >= 3) { if (!l.some(x => +x[0] === +a)) l.push([a, `${t}, ${k} días seguidos`]); } else for (const p of [mas(a, -1), mas(b, 1)]) { if (!libre(mas(p, p < a ? -1 : 1)) || pu.some(x => +x[0] === +p)) continue; let x = p, z = p; while (libre(mas(x, -1))) x = mas(x, -1); while (libre(mas(z, 1))) z = mas(z, 1); pu.push([p, `pídelo y juntas ${dias(x, z) + 1} días con ${t}`]); } }
      return salida('Fines de semana largos', l.length, [['Puentes pidiendo un día', pu.length, 'num']], l.length ? `En ${y} hay <strong>${l.length}</strong> descansos de tres días o más.` : 'Ese año ningún feriado se junta solo con el fin de semana.', { f: 'num', html: `<h3>Descansos largos</h3>${lista(l)}<h3>Puentes</h3>${lista(pu)}` });
    },
    claves: [/puente|fin(es)? de semana largo/], desdeTexto: h => ({ y: h.montos.find(x => x > 2015 && x < 2101) })
  });

  T({ cat: 'utiles',
    id: 'dias-laborables', prioridad: 13, titulo: 'Calculadora de días laborables', tituloCorto: 'Días laborables', corto: 'Sin fines de semana ni feriados.',
    desc: 'Cuenta los días laborables entre dos fechas o suma días laborables a una fecha, sin los feriados de Puerto Rico.',
    fuentes: [F.feriados], ayuda: 'No cuenta sábados, domingos ni feriados nacionales. Usa los 18 feriados del gobierno. Los plazos de un tribunal o de una agencia pueden tener otras reglas: confírmalo.',
    campos: [dt('a', 'Desde', '2027-01-04'), op('q', 'Quieres', 's', [['s', 'Sumar días laborables'], ['c', 'Contar hasta otra fecha']]), num('k', 'Días a sumar', 15, 'días'), dt('b', 'Hasta, si cuentas', '2027-02-01')],
    calcular(v) { const a = parse(v.a), b = parse(v.b); if (!a) return error('Revisa la fecha.'); const ca = {}, h = d => { const y = d.getFullYear(); ca[y] = ca[y] || new Set(feriados(y).map(x => +x[0])); return d.getDay() % 6 !== 0 && !ca[y].has(+d); }; if (v.q === 's') { const k = Math.min(2000, entero(v.k)); let d = a, c = 0; while (c < k) { d = mas(d, 1); if (h(d)) c++; } return salida('Vence el', fecha(d), [['Cae', DIA[d.getDay()], 'texto'], ['Días corridos', dias(a, d), 'num']], `${k} días laborables después es el <strong>${fecha(d)}</strong>. Se empieza a contar al día siguiente.`, { f: 'texto' }); } if (!b || b < a || dias(a, b) > 4000) return error('Revisa las fechas.'); let c = 0; for (let d = mas(a, 1); d <= b; d = mas(d, 1)) if (h(d)) c++; return salida('Días laborables', c, [['Días corridos', dias(a, b), 'num']], `Hay <strong>${c}</strong> días laborables, sin contar el primero.`, { f: 'num' }); },
    claves: [/dias (habiles|laborables)/], desdeTexto: h => ({ k: h.dias })
  });


  T({
    cat: 'utiles', id: 'feriados', prioridad: 13, titulo: 'Feriados 2027 en Puerto Rico', tituloCorto: 'Feriados 2027', corto: 'Todos los días libres del año.',
    desc: 'Lista de los días feriados de Puerto Rico en 2027 y cuántos días faltan para el próximo.',
    fuentes: [F.feriados, F.ley88], ayuda: 'Son los 18 feriados del gobierno. Si uno cae domingo se observa el lunes. La empresa privada no está obligada a darlos todos: depende de tu contrato y de la industria. En 2027 los empleados públicos también tienen libre el 5 de enero, víspera de Reyes, por orden ejecutiva.',
    campos: [num('y', 'Año', 2027), dt('h', 'Contar desde', '2027-01-04')],
    calcular(v) { const y = entero(v.y), h = parse(v.h); if (y < 2023 || y > 2100 || !h) return error('Revisa el año y la fecha.'); const l = feriados(y), p = feriados(h.getFullYear()).concat(feriados(h.getFullYear() + 1)).find(x => x[0] >= h); return salida('Próximo feriado', fecha(p[0]), [['Es', p[1], 'texto'], ['Faltan', dias(h, p[0]), 'num', 'días'], [`Feriados en ${y}`, l.length, 'num'], ['Caen de lunes a viernes', l.filter(x => x[0].getDay() % 6).length, 'num']], `El próximo es <strong>${p[1]}</strong>.`, { f: 'texto', html: lista(l) }); },
    claves: [/feriado|dias? libres?|semana santa/], desdeTexto: h => ({ y: h.montos.find(x => x > 2022 && x < 2101) })
  });

})();
