/* Cuba: luz, gas, agua, transporte, internet, trámites y fechas */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.cu.util;
  const { $f, n, usd, D, F, entero, pos, porConsumo, luz, tramoLuz, parse, mas, masMeses, dias, fecha, feriados, error, salida, R, din, pct, dt, num, dol, op, siNo, tasa, COR, primero } = U;
  const H = d => R(Object.assign({ cat: 'hogar' }, d)), T = d => R(Object.assign({ cat: 'utiles' }, d));
  const TRAMOS = 'La tarifa va por tramos: los primeros 100 kWh cuestan 0.33 pesos cada uno y los que siguen, cada vez más. Entre 500 y 600 kWh ya pagas 11.50.';

  H({
    id: 'recibo-de-luz', prioridad: 14, titulo: 'Recibo de luz en Cuba: cuánto pagas por tus kWh', tituloCorto: 'Recibo de luz', corto: 'La tarifa por tramos, paso a paso.',
    desc: 'Calcula el recibo de electricidad de tu casa con la tarifa residencial de la Unión Eléctrica, tramo por tramo.',
    fuentes: [F.luz], ayuda: `${TRAMOS} Resta la lectura anterior del metro contador de la actual para saber cuántos gastaste.`,
    campos: [num('k', 'Consumo del mes', 280, 'kWh')],
    calcular(v) { if (!(v.k > 0)) return error('Escribe cuántos kWh gastaste.'); const x = luz(v.k), t = tramoLuz(v.k); let a = 0; const f = []; for (const [h, p] of D.luz) { const q = Math.min(v.k, h) - a; if (q <= 0) break; f.push([`${n(q)} kWh a ${n(p)}`, q * p]); a = h; } return salida('Pagas', x, [...(f.length > 7 ? f.slice(-7) : f), ['Promedio por kWh', x / v.k]], `Por ${n(v.k)} kWh pagas <strong>${$f(x)}</strong>. Cada kWh de más te cuesta ${n(t[1])} pesos.`); },
    claves: [/recibo de (luz|corriente)|\bluz\b|corriente|electricidad|kwh/], desdeTexto: h => ({ k: (h.texto.match(/(\d+) ?kwh/) || [])[1] ? +h.texto.match(/(\d+) ?kwh/)[1] : primero(h) })
  });

  H({
    id: 'ahorrar-luz', prioridad: 13, titulo: 'Cuánto ahorras si gastas menos luz', tituloCorto: 'Ahorrar luz', corto: 'Los últimos kWh son los más caros.',
    desc: 'Mira cuánto baja tu recibo si reduces el consumo unos kWh por mes.',
    fuentes: [F.luz], ayuda: `${TRAMOS} Por eso bajar un poco el consumo ahorra más de lo que parece.`,
    campos: [num('k', 'Consumo de ahora', 520, 'kWh'), num('b', 'kWh que puedes bajar', 70, 'kWh')],
    calcular(v) { if (!(v.k > 0 && v.b > 0)) return error('Completa los dos consumos.'); const a = luz(v.k), b = luz(pos(v.k - v.b)); return salida('Ahorras por mes', a - b, [['Pagas ahora', a], ['Pagarías', b], ['En el año', (a - b) * 12], ['Baja el recibo', (1 - b / a) * 100, 'pct']], `Con ${n(Math.min(100, v.b / v.k * 100), 0)}% menos de consumo el recibo baja <strong>${n((1 - b / a) * 100, 0)}%</strong>.`); },
    claves: [/ahorrar (luz|corriente)|bajar.*(recibo|consumo)/], desdeTexto: h => ({ k: primero(h) })
  });

  H({
    id: 'gasto-de-un-equipo', prioridad: 13, titulo: 'Cuánto gasta un equipo eléctrico', tituloCorto: 'Gasto de un equipo', corto: 'Aire, refrigerador, hornilla o cargador.',
    desc: 'Calcula cuánto te suma al recibo un aire, un refrigerador, una hornilla u otro equipo.',
    fuentes: [F.luz], ayuda: 'La potencia está en la etiqueta del equipo, en watts. Calculamos lo que ese consumo agrega arriba de lo que ya gastas, que es lo que se nota en el recibo.',
    campos: [op('q', 'Equipo', '900', [['900', 'Aire de una tonelada (900 W)'], ['60', 'Ventilador (60 W)'], ['120', 'Refrigerador (120 W de promedio)'], ['1200', 'Hornilla eléctrica (1,200 W)'], ['700', 'Olla arrocera (700 W)'], ['80', 'Televisor (80 W)'], ['1500', 'Moto eléctrica cargando (1,500 W)'], ['0', 'Otro']]), num('w', 'Potencia, si es otro', 100, 'W'), num('h', 'Horas por día', 6, 'horas'), num('k', 'El resto de tu consumo', 200, 'kWh')],
    calcular(v) { const w = +v.q || pos(v.w), e = w * Math.min(24, pos(v.h)) * 30 / 1000; if (!e) return error('Completa la potencia y las horas.'); const x = luz(pos(v.k) + e) - luz(pos(v.k)); return salida('Suma a tu recibo', x, [['Gasta por mes', e, 'num', 'kWh'], ['Por día', x / 30], ['Tu recibo sería', luz(pos(v.k) + e)]], `Usarlo ${n(v.h)} horas por día te cuesta <strong>${$f(x)}</strong> por mes.`); },
    claves: [/(gasta|consume|cuesta).*(aire|ventilador|refrigerador|hornilla|equipo)|aire acondicionado/], desdeTexto: h => ({ h: h.horas })
  });

  H({
    id: 'respaldo-para-apagones', prioridad: 15, titulo: 'Cuánto dura una batería en un apagón', tituloCorto: 'Batería para apagones', corto: 'Horas de luz, ventilador y refrigerador.',
    desc: 'Calcula cuántas horas te dura una estación de energía o un inversor con batería según lo que conectes.',
    fuentes: [F.aduanaNueva], ayuda: 'La capacidad se mide en Wh. Si tu batería dice voltios y amperes hora, multiplica: 12 V por 100 Ah son 1,200 Wh. Contamos 15% de pérdida y dejamos sin usar la parte que cuida la batería. Un refrigerador prende y apaga, por eso ponemos su promedio, pero al arrancar pide mucho más.',
    campos: [num('b', 'Capacidad', 1000, 'Wh'), num('l', 'Bombillos de 9 W', 3), num('v', 'Ventiladores de 40 W', 2), num('r', 'Refrigeradores (100 W de promedio)', 0), num('o', 'Otros equipos', 20, 'W'), op('t', 'Tipo de batería', '90', [['90', 'Litio: se usa 90%'], ['50', 'Plomo o gel: se usa 50%']])],
    calcular(v) { const w = pos(v.l) * 9 + pos(v.v) * 40 + pos(v.r) * 100 + pos(v.o), e = pos(v.b) * v.t / 100 * 0.85; if (!(w && e)) return error('Completa la capacidad y lo que conectas.'); return salida('Te dura', e / w, [['Consumo de lo conectado', w, 'num', 'W'], ['Energía que puedes usar', e, 'num', 'Wh'], ['Para un apagón de 12 horas necesitas', w * 12 / 0.85 / (v.t / 100), 'num', 'Wh']], `Con todo prendido te dura unas <strong>${n(e / w, 1)} horas</strong>.`, { f: 'num', u: 'horas' }); },
    claves: [/apagon|bateria|inversor|ecoflow|estacion de energia/], desdeTexto: h => ({ b: primero(h) })
  });

  H({
    id: 'paneles-solares', prioridad: 14, titulo: 'Paneles solares: cuánto ahorras y cuánto te pagan', tituloCorto: 'Paneles solares', corto: 'Con los 90 pesos por kWh entregado.',
    desc: 'Calcula lo que generan tus paneles, cuánto baja tu recibo y cuánto te pagan por la energía que entregas a la red.',
    fuentes: [F.solar, F.luz], ayuda: 'En 2026 el pago por la energía renovable entregada a la red subió a 90 pesos por kWh. Para cobrarlo hace falta un contrato y un medidor de dos sentidos: confirma las condiciones con la Unión Eléctrica. En Cuba un panel de 1 kW genera unos 120 a 140 kWh por mes. Cuando hay apagón, un sistema sin baterías no entrega.',
    campos: [num('p', 'Potencia de los paneles', 3, 'kW'), num('g', 'Genera cada kW por mes', 125, 'kWh'), num('z', 'Tu consumo por mes', 350, 'kWh'), pct('u', 'De lo que generas, usas directo', 40), dol('c', 'Costo de la instalación', 2500), tasa()],
    calcular(v) { const g = pos(v.p) * pos(v.g); if (!(g && v.z > 0 && v.k > 0)) return error('Completa la potencia y el consumo.'); const u = Math.min(v.z, g * Math.min(100, pos(v.u)) / 100), e = g - u, a = luz(v.z) - luz(v.z - u), b = e * D.solar, m = a + b, d = v.k; return salida('Te deja por mes', m, [['Generas', g, 'num', 'kWh'], ['Baja tu recibo', a], [`Te pagan por ${n(e, 0)} kWh`, b], v.c > 0 && ['Recuperas la inversión en', v.c * d / (m * 12), 'num', 'años']], `Entre ahorro y pago son <strong>${$f(m)}</strong> por mes, con el dólar a ${n(d)}.`); },
    claves: [/panel|solar/], desdeTexto: h => ({ p: primero(h) })
  });

  H({
    id: 'gas-de-la-casa', prioridad: 13, titulo: 'Cuánto cuesta el gas de tu casa', tituloCorto: 'Gas de la casa', corto: 'Balita, gas de la calle o en dólares.',
    desc: 'Calcula el gasto por mes con la balita de gas licuado, el gas manufacturado o un cilindro en dólares.',
    fuentes: [F.gas, F.gasM], ayuda: 'La balita de 10 kilos cuesta 350 pesos y el gas manufacturado, 4.97 pesos por metro cúbico. Los cilindros que se venden en dólares rondan los 24 a 29. En la reventa el precio es mucho más alto: si compras así, usa la opción de otro precio.',
    campos: [op('q', 'Qué usas', 'b', [['b', 'Balita de 10 kg'], ['m', 'Gas manufacturado'], ['o', 'Otro precio, en pesos por balita']]), num('d', 'Días que te dura la balita', 30, 'días'), num('m', 'Metros cúbicos por mes', 30, 'm³'), din('p', 'Otro precio por balita', 25000)],
    calcular(v) { const m = v.q === 'm'; if (m ? !(v.m > 0) : !(v.d > 0)) return error('Completa el consumo.'); const x = m ? v.m * D.gas.m3 : (v.q === 'b' ? D.gas.kg * 10 : pos(v.p)) * 30 / v.d; return salida('Gastas por mes', x, [['Por día', x / 30], ['En el año', x * 12]], `El gas te cuesta <strong>${$f(x)}</strong> por mes.`); },
    claves: [/\bgas\b|balita|cilindro/]
  });

  H({
    id: 'recibo-de-agua', prioridad: 13, titulo: 'Recibo de agua', corto: 'Con metro o por persona.',
    desc: 'Calcula cuánto pagas de agua y alcantarillado, con metro contador o con la cuota por persona.',
    fuentes: [F.agua], ayuda: 'Sin metro son 7 pesos por persona. Con metro se divide el consumo entre las personas de la casa y cada una paga por tramos: 1.75 pesos por metro cúbico hasta 3, y sube hasta 21 desde 8.5. El alcantarillado agrega 30%. Son las tarifas de 2021: confirma si en tu municipio cambiaron.',
    campos: [num('p', 'Personas en la casa', 4), siNo('q', '¿Tienes metro contador?', 'si'), num('m', 'Consumo de la casa', 20, 'm³'), siNo('a', '¿Tienes alcantarillado?', 'si')],
    calcular(v) { const p = entero(v.p); if (!p) return error('Escribe cuántas personas viven en la casa.'); if (v.q === 'si' && !(v.m > 0)) return error('Escribe el consumo.'); const x = v.q === 'si' ? porConsumo(v.m / p, D.agua) * p : D.aguaFija * p, a = v.a === 'si' ? x * 0.3 : 0; return salida('Pagas por mes', x + a, [['Agua', x], a && ['Alcantarillado', a], ['Por persona', (x + a) / p], v.q === 'si' && ['Consumo por persona', v.m / p, 'num', 'm³']], `Son <strong>${$f(x + a)}</strong> por mes para ${p} ${p === 1 ? 'persona' : 'personas'}.`); },
    claves: [/\bagua\b|acueducto/]
  });

  /* ---------- Transporte ---------- */
  const COMB = op('q', 'Combustible', 'b94', Object.entries(D.combustible).map(([k, x]) => [k, `${x[0]}: ${usd(x[1])}`]));
  const NAFTA = 'Desde el 15 de mayo de 2026 el precio no es igual en todos los servicentros. Usamos la referencia de CIMEX de esa fecha, en dólares por litro. Si compras en pesos, pon el precio que pagas.';
  H({
    id: 'llenar-el-tanque', prioridad: 14, titulo: 'Cuánto cuesta llenar el tanque en Cuba', tituloCorto: 'Llenar el tanque', corto: 'En dólares y en pesos.',
    desc: 'Calcula cuánto cuesta llenar el tanque de tu carro o tu moto con gasolina o diésel.',
    fuentes: [F.combustible, F.toque], ayuda: NAFTA,
    campos: [COMB, num('l', 'Litros', 40, 'L'), dol('o', 'Precio por litro, si es otro', 0), tasa()],
    calcular(v) { if (!(v.l > 0 && v.k > 0)) return error('Completa los litros y el dólar.'); const p = v.o > 0 ? v.o : D.combustible[v.q][1], x = p * v.l; return salida('Pagas', usd(x), [['En pesos', x * v.k], ['Por litro', usd(p), 'texto'], ['Por litro, en pesos', p * v.k]], `Llenar ${n(v.l)} litros cuesta <strong>${usd(x)}</strong>, unos ${$f(x * v.k)}.`, { f: 'texto' }); },
    claves: [/tanque|gasolina|diesel|petroleo|combustible/], desdeTexto: h => ({ l: primero(h), q: /diesel|petroleo/.test(h.texto) ? 'diesel' : undefined })
  });

  H({
    id: 'costo-de-un-viaje', prioridad: 15, titulo: 'Cuánto combustible gastas en un viaje', tituloCorto: 'Costo de un viaje', corto: 'Entre provincias, repartido entre todos.',
    desc: 'Calcula el combustible de un viaje por carretera en Cuba y cuánto le toca a cada pasajero.',
    fuentes: [F.combustible], ayuda: `${NAFTA} De La Habana a Santiago de Cuba hay unos 870 kilómetros; a Santa Clara, unos 270.`,
    campos: [num('km', 'Kilómetros', 270, 'km'), num('r', 'Tu carro hace por litro', 10, 'km'), COMB, num('p', 'Personas', 3), siNo('i', '¿Ida y vuelta?', 'si'), tasa()],
    calcular(v) { if (!(v.km > 0 && v.r > 0 && v.k > 0)) return error('Completa los kilómetros y el rendimiento.'); const l = v.km * (v.i === 'si' ? 2 : 1) / v.r, x = l * D.combustible[v.q][1], p = Math.max(1, entero(v.p)); return salida('Gastas', usd(x), [['Litros', l, 'num'], ['En pesos', x * v.k], ['Por persona', x * v.k / p]], `Necesitas <strong>${n(l, 0)} litros</strong>. A cada persona le tocan ${$f(x * v.k / p)}.`, { f: 'texto' }); },
    claves: [/viaje|kilometros/], desdeTexto: h => ({ km: primero(h) })
  });

  H({
    id: 'moto-electrica-o-gasolina', prioridad: 14, titulo: 'Moto eléctrica o de gasolina: cuál gasta menos', tituloCorto: 'Moto eléctrica o gasolina', corto: 'Lo que cuesta cada mes.',
    desc: 'Compara lo que gastas por mes con una moto eléctrica cargada en casa y con una de gasolina.',
    fuentes: [F.luz, F.combustible, F.reforma], ayuda: 'La carga se suma arriba del resto de tu consumo, así que paga los tramos más caros. Contamos 15% de pérdida al cargar. No sumamos el cambio de batería, que es el gasto más grande de una moto eléctrica.',
    campos: [num('km', 'Kilómetros por mes', 600, 'km'), num('e', 'La eléctrica gasta cada 100 km', 4, 'kWh'), num('c', 'El resto de tu consumo', 250, 'kWh'), num('r', 'La de gasolina hace por litro', 35, 'km'), dol('p', 'Gasolina, por litro', 2), tasa()],
    calcular(v) { if (!(v.km > 0 && v.r > 0 && v.k > 0)) return error('Completa los kilómetros y el rendimiento.'); const w = v.km * pos(v.e) / 100 / 0.85, a = luz(pos(v.c) + w) - luz(pos(v.c)), b = v.km / v.r * pos(v.p) * v.k; return salida(a <= b ? 'Con la eléctrica ahorras' : 'Con la de gasolina ahorras', Math.abs(b - a), [['Eléctrica, por mes', a], ['Gasolina, por mes', b], ['Carga por mes', w, 'num', 'kWh'], ['En el año', Math.abs(b - a) * 12]], `Por ${n(v.km)} km la eléctrica cuesta <strong>${$f(a)}</strong> y la de gasolina, <strong>${$f(b)}</strong>.`); },
    claves: [/moto(rina)?/], desdeTexto: h => ({ km: primero(h) })
  });

  H({
    id: 'internet-movil', prioridad: 14, titulo: 'Qué plan de datos de ETECSA conviene', tituloCorto: 'Datos móviles de ETECSA', corto: 'Cuánto pagas por los GB que usas.',
    desc: 'Calcula cuánto gastas en datos móviles en pesos según los GB que usas por mes y cuánto cuesta cada GB.',
    fuentes: [F.etecsa], ayuda: 'El plan de 360 pesos trae 6 GB por 35 días y es el más grande de los comunes, porque la recarga en pesos tiene un límite de 360 por mes. Si necesitas más, los planes extra cuestan mucho: 3 GB por 3,360 pesos, 7 por 6,720 y 15 por 11,760. Los planes en dólares, desde 10 por 4 GB, se compran con recarga del exterior.',
    campos: [num('g', 'GB que usas por mes', 9, 'GB')],
    calcular(v) { if (!(v.g > 0)) return error('Escribe cuántos GB usas.'); const E = D.etecsa, b = ['p120', 'p240', 'p360'].map(k => E[k]).find(x => x[2] >= v.g) || E.p360; let falta = pos(v.g - b[2]), mejor = null; for (let i = 0; i <= 40; i++) for (let j = 0; j <= 2; j++) for (let k = 0; k <= 2; k++) if (i * 15 + j * 7 + k * 3 >= falta) { const p = i * E.e15[1] + j * E.e7[1] + k * E.e3[1]; if (!mejor || p < mejor.p) mejor = { p, i, j, k }; } if (!mejor) return error('Es demasiado para un mes. Prueba con menos de 600 GB.'); const t = b[1] + mejor.p, l = [[mejor.i, '15 GB'], [mejor.j, '7 GB'], [mejor.k, '3 GB']].filter(x => x[0]).map(x => `${x[0]} de ${x[1]}`).join(' y '); return salida('Pagas', t, [['Plan base', b[0], 'texto'], l && ['Planes extra', l, 'texto'], ['Por cada GB que usas', t / v.g], ['Parte del salario mínimo', t / D.minimo * 100, 'pct']], falta ? `Los GB extra cuestan <strong>${$f(mejor.p)}</strong>.` : 'Te alcanza con un plan común.'); },
    claves: [/etecsa|datos moviles|internet|\bgb\b|megas/], desdeTexto: h => ({ g: primero(h) })
  });

  H({
    id: 'planta-electrica', prioridad: 14, titulo: 'Cuánto cuesta prender una planta eléctrica', tituloCorto: 'Planta eléctrica', corto: 'Combustible por hora y por mes.',
    desc: 'Calcula el combustible que gasta tu planta eléctrica en los apagones y cuánto te cuesta cada kWh.',
    fuentes: [F.combustible, F.luz], ayuda: 'Una planta de gasolina de 2 a 3 kW gasta cerca de un litro por hora con media carga. Úsala siempre afuera: el humo mata aunque no se huela. Compara el costo con una batería antes de comprar.',
    campos: [num('l', 'Gasta por hora', 0.9, 'L'), num('h', 'Horas por día', 4, 'horas'), num('d', 'Días por mes', 25, 'días'), num('w', 'Lo que conectas', 800, 'W'), dol('p', 'Combustible, por litro', 2), tasa()],
    calcular(v) { const h = pos(v.h) * pos(v.d), x = pos(v.l) * h * pos(v.p); if (!(x && v.k > 0)) return error('Completa el consumo, las horas y el precio.'); return salida('Gastas por mes', x * v.k, [['En dólares', usd(x), 'texto'], ['Litros', pos(v.l) * h, 'num'], ['Por hora', x * v.k / h], v.w > 0 && ['Cada kWh te cuesta', x * v.k / (h * v.w / 1000)]], `Son <strong>${$f(x * v.k)}</strong> en combustible.`); },
    claves: [/planta (electrica|de gasolina)|generador/], desdeTexto: h => ({ h: h.horas })
  });

  /* ---------- Trámites y fechas ---------- */
  const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const lista = l => `<ul>${l.map(([d, t]) => `<li><strong>${DIA[d.getDay()]} ${d.getDate()} de ${d.toLocaleDateString('es-CU', { month: 'long' })}</strong>: ${t}</li>`).join('')}</ul>`;
  T({
    id: 'feriados', prioridad: 13, titulo: 'Feriados 2027 en Cuba', tituloCorto: 'Feriados 2027', corto: 'Todos los días libres del año.',
    desc: 'Lista de los feriados y días de conmemoración nacional de Cuba en 2027, y cuántos días faltan para el próximo.',
    fuentes: [F.codigo], ayuda: 'Son los días que marca el Código de Trabajo de 2026. En Cuba no se trasladan por ley, aunque el Ministerio de Trabajo a veces anuncia un receso o cambia un día laborable: mira el aviso de cada año.',
    campos: [num('y', 'Año', 2027), dt('h', 'Contar desde', '2027-01-04')],
    calcular(v) { const y = entero(v.y), h = parse(v.h); if (y < 2026 || y > 2100 || !h) return error('Revisa el año y la fecha.'); const l = feriados(y), p = feriados(h.getFullYear()).concat(feriados(h.getFullYear() + 1)).find(x => x[0] >= h); return salida('Próximo feriado', fecha(p[0]), [['Es', p[1], 'texto'], ['Faltan', dias(h, p[0]), 'num', 'días'], [`Feriados en ${y}`, l.length, 'num'], ['Caen de lunes a viernes', l.filter(x => x[0].getDay() % 6).length, 'num']], '', { f: 'texto', html: lista(l) }); },
    claves: [/feriado|dias? libres?|viernes santo|26 de julio/], desdeTexto: h => ({ y: h.montos.find(x => x > 2025 && x < 2101) })
  });

  T({
    id: 'fines-de-semana-largos', prioridad: 14, titulo: 'Fines de semana largos de 2027', tituloCorto: 'Fines de semana largos', corto: 'Cuándo descansar más días.',
    desc: 'Mira qué feriados de Cuba se juntan con el fin de semana y qué días conviene pedir de vacaciones.',
    fuentes: [F.codigo], ayuda: 'Cuenta sábado y domingo como días libres. Si trabajas sábados alternos, resta el que te toque.',
    campos: [num('y', 'Año', 2027)],
    calcular(v) {
      const y = entero(v.y); if (y < 2026 || y > 2100) return error('Revisa el año.'); const f = feriados(y), set = new Set([...feriados(y - 1), ...f, ...feriados(y + 1)].map(x => +x[0])), libre = d => d.getDay() % 6 === 0 || set.has(+d), l = [], pu = [];
      for (const [d, t] of f) { let a = d, b = d; while (libre(mas(a, -1))) a = mas(a, -1); while (libre(mas(b, 1))) b = mas(b, 1); const k = dias(a, b) + 1; if (k >= 3) { if (!l.some(x => +x[0] === +a)) l.push([a, `${t}, ${k} días seguidos`]); } else for (const p of [mas(a, -1), mas(b, 1)]) { if (!libre(mas(p, p < a ? -1 : 1)) || pu.some(x => +x[0] === +p)) continue; let x = p, z = p; while (libre(mas(x, -1))) x = mas(x, -1); while (libre(mas(z, 1))) z = mas(z, 1); pu.push([p, `pídelo y juntas ${dias(x, z) + 1} días con ${t}`]); } }
      return salida('Descansos largos', l.length, [['Puentes pidiendo un día', pu.length, 'num']], `En ${y} hay <strong>${l.length}</strong> descansos de tres días o más.`, { f: 'num', html: `<h3>Descansos largos</h3>${lista(l)}${pu.length ? `<h3>Puentes</h3>${lista(pu)}` : ''}` });
    },
    claves: [/puente|fin(es)? de semana largo/], desdeTexto: h => ({ y: h.montos.find(x => x > 2025 && x < 2101) })
  });

  T({
    id: 'dias-habiles', prioridad: 13, titulo: 'Calculadora de días hábiles', tituloCorto: 'Días hábiles', corto: 'Sin fines de semana ni feriados.',
    desc: 'Cuenta los días hábiles entre dos fechas o suma días hábiles a una fecha, sin los feriados de Cuba.',
    fuentes: [F.codigo], ayuda: 'No cuenta sábados, domingos ni feriados nacionales. En algunos trámites y reclamos los plazos se cuentan distinto: confírmalo en la oficina.',
    campos: [dt('a', 'Desde', '2027-01-04'), op('q', 'Quieres', 's', [['s', 'Sumar días hábiles'], ['c', 'Contar hasta otra fecha']]), num('k', 'Días a sumar', 30, 'días'), dt('b', 'Hasta, si cuentas', '2027-02-01')],
    calcular(v) { const a = parse(v.a), b = parse(v.b); if (!a) return error('Revisa la fecha.'); const ca = {}, h = d => { const y = d.getFullYear(); ca[y] = ca[y] || new Set(feriados(y).map(x => +x[0])); return d.getDay() % 6 !== 0 && !ca[y].has(+d); }; if (v.q === 's') { const k = Math.min(2000, entero(v.k)); let d = a, c = 0; while (c < k) { d = mas(d, 1); if (h(d)) c++; } return salida('Vence el', fecha(d), [['Cae', DIA[d.getDay()], 'texto'], ['Días corridos', dias(a, d), 'num']], `${k} días hábiles después es el <strong>${fecha(d)}</strong>. Se empieza a contar al día siguiente.`, { f: 'texto' }); } if (!b || b < a || dias(a, b) > 4000) return error('Revisa las fechas.'); let c = 0; for (let d = mas(a, 1); d <= b; d = mas(d, 1)) if (h(d)) c++; return salida('Días hábiles', c, [['Días corridos', dias(a, b), 'num']], `Hay <strong>${c}</strong> días hábiles, sin contar el primero.`, { f: 'num' }); },
    claves: [/dias habiles/], desdeTexto: h => ({ k: h.dias })
  });

  T({
    id: 'pasaporte', prioridad: 15, titulo: 'Cuánto cuesta el pasaporte cubano', tituloCorto: 'Pasaporte cubano', corto: 'En Cuba y en el exterior.',
    desc: 'Suma el costo de los pasaportes de tu familia, en Cuba en pesos o en un consulado en dólares o euros, y hasta cuándo valen.',
    fuentes: [F.pasaporte, F.pasaporteExt], ayuda: 'En Cuba cuesta 2,500 pesos. En los consulados, desde el 1 de octubre de 2026, son 200 dólares o euros desde los 16 años y 160 para menores. Si haces el trámite por una agencia, suma lo que cobra. Vale 10 años para adultos y 5 para menores de 16.',
    campos: [op('q', 'Dónde lo sacas', 'c', [['c', 'En Cuba'], ['e', 'En un consulado']]), num('a', 'Personas de 16 años o más', 2), num('m', 'Menores de 16', 1), dol('g', 'Agencia, por persona', 0), dt('d', 'Fecha del trámite', '2027-02-01')],
    calcular(v) { const a = entero(v.a), m = entero(v.m), d = parse(v.d), e = v.q === 'e'; if (!(a + m) || !d) return error('Completa las personas y la fecha.'); const x = e ? a * 200 + m * 160 + pos(v.g) * (a + m) : (a + m) * 2500; return salida('Pagan en total', e ? usd(x) : $f(x), [['Personas', a + m, 'num'], a && ['El de los adultos vale hasta', fecha(masMeses(d, 120)), 'texto'], m && ['El de los menores, hasta', fecha(masMeses(d, 60)), 'texto']], `Para ${a + m} ${a + m === 1 ? 'persona' : 'personas'} son <strong>${e ? usd(x) : $f(x)}</strong>.`, { f: 'texto' }); },
    claves: [/pasaporte/], desdeTexto: h => ({ q: /consulado|exterior|estados unidos|espana|miami/.test(h.texto) ? 'e' : undefined })
  });
})();
