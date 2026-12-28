/* Uruguay: jubilación, pensiones y prestaciones del BPS */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.uy.util;
  const { $f, n, D, F, entero, pos, tasaFonasa, aportes, franjas, tasaTope, liquido, parse, fecha, pago, mensual, error, salida, R, din, pct, dt, num, op, siNo, COR, primero, notaBPC } = U;
  const T = d => R(Object.assign({ cat: 'jubilacion' }, d));
  const LEY = { t: 'Ley 20.130: reforma de la seguridad social', url: 'https://www.impo.com.uy/bases/leyes/20130-2023' };
  const LEY95 = { t: 'Ley 16.713: régimen jubilatorio anterior', url: 'https://www.impo.com.uy/bases/leyes/16713-1995' };
  const F_IASS = { t: 'DGI: IASS', url: 'https://www.gub.uy/direccion-general-impositiva/comunicacion/publicaciones/impuesto-asistencia-seguridad-social-iass' };
  const F_ASIG = { t: 'MEF: Asignación Única para la infancia', url: 'https://www.gub.uy/ministerio-economia-finanzas/politicas-y-gestion/combate-pobreza-infantil-asignacion-unica-para-infancia-adolescencia' };
  const ANIO = 2026, sbj = (v = 60000) => din('sbj', 'Sueldo promedio para jubilarte', v, 'Nominal, a valores de hoy. En general, los últimos 10 años o los 20 mejores.');
  const aclara = 'Es una estimación: la cifra oficial la da el BPS con tu historia laboral.';

  /* Edad normal con 30 años de trabajo según año de nacimiento */
  const edadNormal = y => y <= 1972 ? 60 : Math.min(65, 60 + y - 1972);
  /* Menos de 30 años de trabajo: [edad, años que hacen falta] */
  const AVANZADA = [[65, 25], [66, 23], [67, 21], [68, 19], [69, 17], [70, 15]];
  /* Régimen nuevo, art. 46: % por cada año de trabajo, según la edad */
  const TASA = { 60: 1.20, 61: 1.26, 62: 1.31, 63: 1.37, 64: 1.43, 65: 1.50, 66: 1.57, 67: 1.66, 68: 1.75, 69: 1.85, 70: 1.96 };

  T({
    id: 'edad-jubilacion', prioridad: 9, titulo: 'A qué edad me jubilo en Uruguay', corto: 'Según el año en que naciste y tus años de trabajo.',
    desc: 'Poné tu año de nacimiento y tus años de trabajo registrados y mirá a qué edad te podés jubilar por el BPS.',
    fuentes: [LEY], ayuda: 'Con 30 años de trabajo, quienes nacieron hasta 1972 se jubilan a los 60. La edad sube un año por cada año de nacimiento hasta llegar a 65 para los nacidos desde 1977. Con menos de 30 años de trabajo hacen falta entre 65 años de edad con 25 de trabajo y 70 con 15.',
    campos: [num('y', 'Año de nacimiento', 1974, ''), num('t', 'Años de trabajo registrados hasta hoy', 25, 'años'), pct('d', '¿Qué parte del año trabajás con aportes?', 100)],
    calcular(v) {
      const y = entero(v.y), t = pos(v.t); if (y < 1930 || y > 2015) return error('Revisá el año de nacimiento.');
      const hoy = ANIO - y, dens = Math.min(1, pos(v.d) / 100), aportaA = e => t + Math.max(0, e - hoy) * dens, min = edadNormal(y);
      let com = null, av = null;
      for (let e = Math.max(min, hoy); e <= 85 && com == null; e++) if (aportaA(e) >= 30) com = e;
      for (let e = Math.max(65, hoy); e <= 85 && av == null; e++) if (aportaA(e) >= (AVANZADA.find(x => x[0] === Math.min(70, e))[1])) av = e;
      const x = Math.min(com ?? 99, av ?? 99);
      if (x === 99) return salida('Edad para jubilarte', 'Faltan años de trabajo', [['Edad mínima con 30 años', min, 'num', 'años']], 'Con estos datos no llegás a los 15 años que se piden a los 70. Revisá tu historia laboral y mirá la pensión por vejez.', { f: 'texto' });
      return salida('Edad para jubilarte', x, [['Año', y + x, 'texto'], ['Edad mínima con 30 años de trabajo', min, 'num', 'años'], ['Años de trabajo que tendrías', aportaA(x), 'num', 'años'], av != null && ['Por edad avanzada, desde', av, 'num', 'años']],
        [`Podrías jubilarte a los <strong>${x} años</strong>, hacia ${y + x}.`, x === com ? 'Llegás con 30 años de trabajo o más.' : 'Sería por edad avanzada, con menos de 30 años de trabajo.', 'Trabajos insalubres o de mucha exigencia física pueden tener una edad menor.'], { f: 'num', u: 'años' });
    },
    claves: [/edad.*jubil|cuando me (puedo )?jubil|jubilarme/], desdeTexto: h => ({ y: h.anio })
  });

  T({
    id: 'jubilacion-bps', prioridad: 9, titulo: 'Calculadora de jubilación BPS', corto: 'Cuánto cobrarías con 30 años de trabajo o más.',
    desc: 'Estimá tu jubilación común del BPS si naciste hasta 1972, según tu sueldo promedio, tus años de trabajo y la edad en que te retirás.',
    fuentes: [LEY95, LEY, F.pasividades], ayuda: `Régimen anterior: 45 % del sueldo promedio con 30 años de trabajo, 1 % más por cada año hasta 35 y 0,5 % más hasta 40. Si trabajaste 35 años o más, esperar después de los 60 suma 3 % por año, con un máximo de 30 %. No incluye la parte de una AFAP. ${aclara}`,
    campos: [sbj(), num('t', 'Años de trabajo', 35, 'años'), num('e', 'Edad al retirarte', 62, 'años')],
    calcular(v) {
      if (!(v.sbj > 0)) return error('Escribí tu sueldo promedio.'); if (v.t < 30) return error('Con menos de 30 años de trabajo usá la calculadora de edad avanzada.'); if (v.e < 60) return error('La edad mínima es 60 años.');
      const t = Math.min(entero(v.t), 60), e = Math.min(70, entero(v.e)), base = 45 + Math.min(5, t - 30) + Math.min(5, Math.max(0, t - 35)) * 0.5;
      const dif = t >= 35 ? Math.min(30, (e - 60) * 3) : Math.min(30, (e - 60) * 2), p = Math.min(82.5, base + dif), bruto = v.sbj * p / 100, x = Math.max(Math.min(bruto, D.pasividad.topeTransicion), D.pasividad.minima);
      return salida('Jubilación nominal estimada', x, [['Tasa básica', base, 'pct'], ['Por seguir trabajando después de los 60', dif, 'pct'], ['Porcentaje total', p, 'pct'], ['Resultado de la cuenta', bruto], bruto > x && ['Se aplica el máximo', D.pasividad.topeTransicion], bruto < x && ['Se aplica el mínimo', D.pasividad.minima]],
        [`Cobrarías cerca de <strong>${$f(x)}</strong> nominales, el ${n(p, 1)} % de tu sueldo promedio.`, 'De ahí se descuentan FONASA e IASS. Si aportaste a una AFAP, esa renta se cobra aparte.']);
    },
    claves: [/(cuanto|calcul|monto).*jubil|jubilacion/], desdeTexto: h => ({ sbj: primero(h) })
  });

  T({
    id: 'jubilacion-edad-avanzada', prioridad: 14, titulo: 'Jubilación por edad avanzada', corto: 'Con menos de 30 años de trabajo.',
    desc: 'Si no llegás a los 30 años de trabajo, mirá si podés jubilarte por edad avanzada y cuánto cobrarías.',
    fuentes: [LEY95, F.pasividades], ayuda: `Se puede a los 65 años con 25 de trabajo, 66 con 23, 67 con 21, 68 con 19, 69 con 17 y 70 con 15. Paga 50 % del sueldo promedio más 1 % por cada año que supere el mínimo pedido, con un tope de 14 %. Es la regla del régimen anterior. ${aclara}`,
    campos: [sbj(45000), num('t', 'Años de trabajo', 20, 'años'), num('e', 'Edad al retirarte', 68, 'años')],
    calcular(v) {
      if (!(v.sbj > 0)) return error('Escribí tu sueldo promedio.'); const e = Math.min(70, entero(v.e)), t = entero(v.t); if (e < 65) return error('La edad avanzada empieza a los 65 años.');
      const pide = AVANZADA.find(x => x[0] === e)[1];
      if (t < pide) { const s = AVANZADA.find(x => x[0] > e && t + x[0] - e >= x[1]); return salida('Todavía no llegás', `Faltan ${pide - t} años`, [['A tu edad se piden', pide, 'num', 'años']], s ? `Si seguís trabajando, llegarías a los <strong>${s[0]} años</strong>, cuando se piden ${s[1]}.` : 'Mirá la pensión por vejez, que no pide aportes.', { f: 'texto' }); }
      const p = 50 + Math.min(14, t - pide), b = v.sbj * p / 100, x = Math.max(Math.min(b, D.pasividad.topeTransicion), D.pasividad.minima);
      return salida('Jubilación nominal estimada', x, [['Años pedidos a tu edad', pide, 'num'], ['Porcentaje', p, 'pct'], ['Resultado de la cuenta', b], b < x && ['Se aplica el mínimo', D.pasividad.minima]], `Cobrarías cerca de <strong>${$f(x)}</strong> nominales por mes, el ${n(p)} % de tu sueldo promedio.`);
    },
    claves: [/edad avanzada|jubil.*(pocos anos|sin 30)/], desdeTexto: h => ({ sbj: primero(h) })
  });

  T({
    id: 'jubilacion-sistema-nuevo', prioridad: 18, titulo: 'Jubilación con la reforma', corto: 'La parte del BPS con las reglas nuevas.',
    desc: 'Para quienes se jubilan con el sistema de la reforma: estimá la parte del BPS según tu edad y tus años de trabajo.',
    fuentes: [LEY], ayuda: `En el sistema nuevo cada año de trabajo vale un porcentaje que depende de la edad: 1,20 % a los 60, 1,50 % a los 65 y 1,96 % a los 70. Se aplica sobre el promedio de los 20 mejores años. Durante la transición se mezcla con el cálculo anterior y falta sumar la renta de la AFAP. ${aclara}`,
    campos: [sbj(), num('t', 'Años de trabajo', 35, 'años'), num('e', 'Edad al retirarte', 65, 'años')],
    calcular(v) {
      if (!(v.sbj > 0)) return error('Escribí tu sueldo promedio.'); const e = entero(v.e), t = pos(v.t); if (e < 60 || t < 15) return error('Hace falta tener al menos 60 años y 15 de trabajo.');
      const q = k => TASA[Math.min(70, k)] * (t + k - e), p = q(e), x = v.sbj * p / 100;
      return salida('Parte del BPS, nominal', x, [['Vale cada año trabajado', TASA[Math.min(70, e)], 'pct'], ['Porcentaje total', p, 'pct'], e < 70 && ['Si esperás un año más', v.sbj * q(e + 1) / 100]], [`El BPS te pagaría cerca de <strong>${$f(x)}</strong> por mes, el ${n(p, 1)} % de tu sueldo promedio.`, 'A eso se le suma la renta de tu cuenta en la AFAP y, si te corresponde, el suplemento solidario.']);
    },
    claves: [/reforma.*jubil|jubil.*(reforma|sistema nuevo)/], desdeTexto: h => ({ sbj: primero(h) })
  });

  T({
    id: 'iass', prioridad: 10, titulo: 'Calculadora de IASS', corto: 'El impuesto a jubilaciones y pensiones.',
    desc: 'Calculá cuánto IASS te descuentan de la jubilación o pensión y cuánto cobrás después de FONASA.',
    fuentes: [F_IASS, F.valores], ayuda: `Hasta 9 BPC por mes (${$f(9 * D.bpc)}) no se paga. De 9 a 15 BPC, 6 %; de 15 a 50, 24 %; más de 50, 30 %. Cada tasa se aplica solo a su franja. ${notaBPC}`,
    campos: [din('x', 'Jubilación o pensión nominal por mes', 80000), pct('fo', 'FONASA que te descuentan', 4.5, 'Mirá tu recibo: depende del monto y de si sumás a tu cónyuge.')],
    calcular(v) {
      if (!(v.x > 0)) return error('Escribí tu jubilación o pensión.');
      const i = franjas(v.x, D.iass), f = v.x * pos(v.fo) / 100;
      return salida('IASS por mes', i, [['Mínimo no imponible', 9 * D.bpc], ['Franja más alta', tasaTope(v.x, D.iass), 'pct'], ['FONASA', f], ['Cobrás en la mano', v.x - i - f], ['IASS en el año', i * 12]], [i ? `Te descuentan <strong>${$f(i)}</strong> por mes, el ${n(i / v.x * 100, 1)} % de lo que cobrás.` : 'Por debajo de 9 BPC no te descuentan IASS.', 'Si tenés dos pasividades, el BPS las suma en el ajuste anual.'], { barra: [['En la mano', v.x - i - f, COR.a], ['IASS', i, COR.b], ['FONASA', f, COR.c]] });
    },
    claves: [/\biass\b|impuesto.*jubila/], desdeTexto: h => ({ x: primero(h) })
  });

  T({
    id: 'devolucion-fonasa', prioridad: 31, titulo: 'Devolución de FONASA', corto: 'Cuánto te puede devolver el BPS en el año.',
    desc: 'Si aportaste más de lo que costó tu cobertura, el BPS te devuelve la diferencia. Calculá cuánto puede ser.',
    fuentes: [F.fonasa, F.valores], ayuda: `Se compara lo que aportaste en el año con el costo de tu cobertura más 25 %. Ese costo es de ${$f(D.cpe)} por mes y por persona (diciembre de 2026). Usa el mismo costo para todo el año, así que es una estimación. Si los dos padres aportan, los hijos se reparten entre ambos.`,
    campos: [din('x', 'Ingreso nominal por mes', 200000), pct('t', 'Tu porcentaje de FONASA', 6), num('m', 'Meses aportados en el año', 12, 'meses'), num('c', 'Personas cubiertas, contándote', 2, 'personas', 'Un hijo compartido cuenta 0,5.')],
    calcular(v) {
      if (!(v.x > 0)) return error('Escribí tu ingreso.');
      const a = v.x * pos(v.t) / 100 * pos(v.m), tope = Math.max(1, v.c) * D.cpe * 1.25 * pos(v.m), d = pos(a - tope), min = tope / (pos(v.t) / 100 * pos(v.m));
      return salida('Devolución estimada', d, [['Aportaste en el año', a], ['Costo de tu cobertura más 25 %', tope], ['Ingreso mensual desde el que hay devolución', min]], d ? `Te devolverían cerca de <strong>${$f(d)}</strong>. El BPS suele descontar una parte por IRPF al pagarte.` : `Con estos datos no hay devolución: haría falta un ingreso mayor a ${$f(min)} por mes.`);
    },
    claves: [/devol.*fonasa|fonasa.*devol/], desdeTexto: h => ({ x: primero(h) })
  });

  T({
    id: 'pension-sobrevivencia', prioridad: 20, titulo: 'Pensión por fallecimiento', corto: 'Cuánto cobra el cónyuge o los hijos.',
    desc: 'Estimá la pensión de sobrevivencia para cónyuge, concubino, hijos o padres, y por cuánto tiempo se cobra.',
    fuentes: [LEY], ayuda: `Es 66 % del sueldo de pensión si cobran solo el cónyuge o solo los hijos, 75 % si concurren los dos y 50 % si son padres o solo una persona divorciada. El cónyuge cobra 2 años si tiene menos de 30, 5 años entre 30 y 39 y toda la vida desde los 40. ${aclara}`,
    campos: [din('x', 'Jubilación o sueldo promedio de quien falleció', 60000), op('q', '¿Quiénes cobran?', 'c', [['c', 'Cónyuge o concubino'], ['h', 'Solo hijos'], ['ch', 'Cónyuge e hijos'], ['p', 'Padres o divorciado']]), num('e', 'Edad de quien cobra', 45, 'años')],
    calcular(v) {
      if (!(v.x > 0)) return error('Escribí la jubilación o el sueldo.');
      const p = { c: 66, h: 66, ch: 75, p: 50 }[v.q], x = v.x * p / 100, t = v.q === 'h' ? 'Hasta los 21 años, o 23 si estudian y no tienen ingresos' : v.q === 'p' ? 'Según cada caso' : v.e < 30 ? '2 años' : v.e < 40 ? '5 años' : 'Toda la vida';
      return salida('Pensión nominal', x, [['Porcentaje', p, 'pct'], ['Se cobra durante', t, 'texto']], `La pensión sería de <strong>${$f(x)}</strong> por mes para todos los beneficiarios juntos. Hay topes de ingresos y requisitos de matrimonio o concubinato.`);
    },
    claves: [/viud|sobreviv|pension.*(fallec|muerte)/], desdeTexto: h => ({ x: primero(h) })
  });

  T({
    id: 'pension-vejez', prioridad: 16, titulo: 'Pensión por vejez o invalidez', corto: 'La ayuda del BPS que no pide aportes.',
    desc: 'Mirá si te puede corresponder la pensión no contributiva del BPS y cuánto se cobra según tus ingresos.',
    fuentes: [F.pasividades, { t: 'BPS: prestaciones', url: 'https://www.bps.gub.uy/24264/' }], ayuda: `La pensión completa es de ${$f(D.pasividad.vejez)} en 2026. Por vejez se pide desde los 70 años, con residencia en el país y pocos ingresos. Tus propios ingresos se restan del monto. También se miran los ingresos de quienes viven con vos y de tus hijos.`,
    campos: [num('e', 'Edad', 70, 'años'), siNo('inv', '¿Tenés una invalidez reconocida?'), din('ing', 'Tus ingresos por mes', 0)],
    calcular(v) {
      if (v.e < 70 && v.inv !== 'si') return salida('Pensión estimada', 0, [['Años que faltan', 70 - entero(v.e), 'num']], 'Por vejez se pide desde los 70 años. Entre los 65 y los 69 el MIDES tiene una asistencia a la vejez para hogares con muy pocos recursos.');
      const x = pos(D.pasividad.vejez - pos(v.ing));
      return salida('Pensión estimada', x, [['Monto completo', D.pasividad.vejez], ['Tus ingresos', 0 - pos(v.ing)]], x ? `Podrías cobrar <strong>${$f(x)}</strong> por mes, si tu familia también cumple los límites de ingresos.` : 'Tus ingresos superan el monto de la pensión.');
    },
    claves: [/pension.*(vejez|invalidez|no contributiva)/]
  });

  T({
    id: 'asignacion-unica', prioridad: 12, titulo: 'Asignación Única para la infancia', corto: 'La ayuda nueva por hijo desde enero de 2027.',
    desc: 'Estimá cuánto cobraría tu hogar con la Asignación Única que empieza en enero de 2027.',
    fuentes: [F_ASIG], ayuda: 'Hay tres montos por hijo según la situación del hogar: 10.000 pesos para el 20 % de hogares más vulnerables, 6.600 para el grupo siguiente y 3.300 para el resto de quienes cobran. Con discapacidad, entre 4 y 17 años, se suma 50 %. En 2027 entran primero los nacidos después de 2025; los demás siguen con las asignaciones actuales.',
    campos: [op('g', 'Situación del hogar', 'm', [['a', 'Más vulnerable'], ['m', 'Intermedia'], ['b', 'Resto']]), num('h', 'Hijos que entran', 1, 'hijos'), num('dis', 'De ellos, con discapacidad (4 a 17 años)', 0, 'hijos'), siNo('inc', '¿Falta algún control de salud o la escuela?')],
    calcular(v) {
      const m = { a: 10000, m: 6600, b: 3300 }[v.g], h = entero(v.h), d = Math.min(h, entero(v.dis)), b = m * h + m * d * 0.5, x = v.inc === 'si' ? b * 0.8 : b;
      if (!h) return error('Poné cuántos hijos entran.');
      return salida('Por mes', x, [['Monto por hijo', m], d && ['Suplemento por discapacidad', m * d * 0.5], b > x && ['Descuento por falta de controles', x - b], ['En el año', x * 12]], [`El hogar cobraría <strong>${$f(x)}</strong> por mes.`, 'El grupo lo define el Estado con los datos del hogar, no se elige.']);
    },
    claves: [/asignacion|afam|mides/]
  });

  T({
    id: 'ahorro-retiro', prioridad: 17, titulo: 'Ahorro para completar la jubilación', corto: 'Cuánto separar por mes para no perder nivel de vida.',
    desc: 'Mirá la distancia entre tu sueldo y tu jubilación futura, y cuánto tenés que ahorrar por mes para cubrirla.',
    fuentes: [F.ui], ayuda: 'Trabaja en pesos de hoy, por eso el rendimiento es el que queda después de la inflación. Primero calcula el capital que hace falta para cobrar la diferencia durante los años que elijas y después la cuota mensual para juntarlo.',
    campos: [din('q', 'Cuánto querés cobrar por mes', 50000), din('j', 'Jubilación que esperás', 30000), num('a', 'Años que faltan para jubilarte', 20, 'años'), num('r', 'Años que querés cubrir después', 20, 'años'), pct('t', 'Rendimiento anual sobre la inflación', 2.5), din('ya', 'Ahorro que ya tenés', 0)],
    calcular(v) {
      const f = v.q - pos(v.j); if (f <= 0) return salida('Ahorro por mes', 0, [], 'La jubilación que esperás ya cubre lo que querés cobrar.'); if (!(v.a > 0 && v.r > 0)) return error('Completá los años.');
      const i = mensual(pos(v.t)), k = v.a * 12, m = v.r * 12, cap = i ? f * (1 - Math.pow(1 + i, -m)) / i : f * m, falta = pos(cap - pos(v.ya) * Math.pow(1 + i, k)), c = i ? falta * i / (Math.pow(1 + i, k) - 1) : falta / k;
      return salida('Ahorro por mes', c, [['Te falta por mes', f], ['Capital necesario al jubilarte', cap], ['Ponés de tu bolsillo', c * k]], `Separando <strong>${$f(c)}</strong> por mes durante ${n(v.a)} años cubrís ${$f(f)} mensuales por ${n(v.r)} años más.`);
    },
    claves: [/ahorr.*(retiro|jubil)|\bafap\b/], desdeTexto: h => ({ q: primero(h) })
  });

  T({
    id: 'esperar-para-jubilarse', prioridad: 60, titulo: 'Conviene esperar para jubilarse', corto: 'Cobrar menos antes o más después.',
    desc: 'Compará jubilarte ahora con esperar unos años: cuánto dejás de cobrar y a qué edad recuperás la espera.',
    fuentes: [LEY95, LEY], ayuda: 'Suma lo que dejás de cobrar mientras esperás y lo divide por lo que ganás de más cada mes después. No cuenta el sueldo que seguirías cobrando ni la inflación.',
    campos: [din('a', 'Jubilación si te retirás ahora', 40000), din('b', 'Jubilación si esperás', 46000), num('e', 'Tu edad hoy', 60, 'años'), num('k', 'Años de espera', 3, 'años')],
    calcular(v) {
      if (!(v.a > 0 && v.b > 0 && v.k > 0)) return error('Completá los montos y los años.'); if (v.b <= v.a) return error('Si esperar no aumenta la jubilación, no conviene esperar por el monto.');
      const p = v.a * 12 * v.k, m = p / (v.b - v.a), e = v.e + v.k + m / 12;
      return salida('Recuperás la espera a los', e, [['Dejás de cobrar', p], ['Ganás de más por mes', v.b - v.a], ['Meses para recuperar', m, 'num']], `Esperar conviene si vivís más allá de los <strong>${n(e, 1)} años</strong>, sin contar el sueldo que ganás mientras tanto.`, { f: 'num', u: 'años' });
    },
    claves: [/conviene.*jubil|esperar.*jubil/]
  });
})();
