/* Guatemala: IGSS, jubilación y ayudas del Gobierno */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.gt.util;
  const { $f, n, D, F, entero, pos, pago, error, salida, R, din, pct, num, op, siNo, COR, primero } = U;
  const J = d => R(Object.assign({ cat: 'jubilacion' }, d)), P = D.pension;
  /* Acuerdo 1124: 50% del promedio, 0,5 puntos por cada 6 cuotas sobre 120 y 10% de la pensión por carga familiar, hasta 80% del promedio */
  const calculo = (s, q, k) => { const b = Math.min(P.tope, pos(s)), p = 50 + Math.floor(pos(q - 120) / 6) * .5, a = b * p / 100, c = a * entero(k) * .1, x = Math.min(b * .8, a + c); return { b, p, a, c, x: Math.min(P.max, Math.max(P.min, x)), bruta: a + c }; };
  const REGLA = 'Son las reglas del programa de invalidez, vejez y sobrevivencia (Acuerdo 1124): 60 años de edad y 240 contribuciones, que son 20 años. Confirma tu caso con el IGSS.';

  J({
    id: 'pension-igss', prioridad: 10, titulo: 'Calculadora de jubilación del IGSS', tituloCorto: 'Jubilación del IGSS', corto: 'Según tu promedio y tus cuotas.',
    desc: 'Calcula cuánto recibirías de pensión por vejez del IGSS según tu salario promedio, tus cuotas y tu familia.',
    fuentes: [F.ivs], ayuda: `${REGLA} La pensión parte de 50% del promedio de tus últimos 60 salarios, hasta ${$f(P.tope)}, y suma medio punto por cada seis meses después de los primeros 120. Por cada carga familiar suma 10% de la pensión. No puede pasar de 80% del promedio.`,
    campos: [din('s', 'Salario promedio de los últimos 5 años', 5000), num('q', 'Contribuciones, en meses', 300, 'meses'), num('k', 'Cónyuge e hijos menores a tu cargo', 1, 'personas')],
    calcular(v) { const q = entero(v.q); if (!(v.s > 0)) return error('Escribe tu salario promedio.'); if (q < P.cuotas) return error(`Con ${q} contribuciones no hay pensión: te faltan ${P.cuotas - q}.`); const r = calculo(v.s, q, v.k); return salida('Tu pensión por mes', r.x, [['Porcentaje por tus cuotas', r.p, 'pct'], ['Pensión sin cargas familiares', r.a], r.c && ['Por tu familia', r.c], ['Parte de tu salario', r.x / v.s * 100, 'pct'], ['Años de cuotas', q / 12, 'num']], [`Recibirías cerca de <strong>${$f(r.x)}</strong> por mes.`, v.s > P.tope ? `El IGSS cuenta el salario solo hasta ${$f(P.tope)}.` : '', r.bruta > r.b * .8 ? 'Llegaste al tope de 80% del promedio.' : ''], { barra: [['Pensión', r.x, COR.a], ['Lo que dejas de recibir', pos(v.s - r.x), COR.b]] }); },
    claves: [/jubila(cion|rme|r)\b|pension.*(igss|vejez)/], desdeTexto: h => ({ s: primero(h) })
  });

  J({
    id: 'cuando-me-jubilo', prioridad: 11, titulo: '¿Cuándo me puedo jubilar?', tituloCorto: 'Cuándo te jubilas', corto: 'Edad y contribuciones que te faltan.',
    desc: 'Pon tu edad y tus contribuciones al IGSS y mira a qué edad cumples los requisitos para jubilarte.',
    fuentes: [F.ivs], ayuda: `${REGLA} Hacen falta las dos cosas. La cuenta supone que sigues contribuyendo lo mismo cada año.`,
    campos: [num('e', 'Tu edad', 45, 'años'), num('q', 'Contribuciones que tienes', 130, 'meses'), num('k', 'Meses que contribuyes por año', 12, 'meses')],
    calcular(v) { const e = pos(v.e), q = entero(v.q), k = Math.min(12, pos(v.k)), f = pos(P.cuotas - q); if (!e || (!k && f)) return error('Completa tu edad y tus contribuciones.'); const y = Math.max(P.edad, e + (f ? f / k : 0)); return salida(y > e ? 'Te jubilas a los' : 'Ya puedes jubilarte', y, [['Te faltan', y - e, 'num', 'años'], ['Contribuciones que te faltan', f, 'num'], ['Contribuciones que tendrías', Math.floor(q + (y - e) * k), 'num']], y > e ? `Cumples los requisitos a los <strong>${n(y, 1)} años</strong>.` : 'Ya tienes la edad y las contribuciones.', { f: 'num', u: 'años' }); },
    claves: [/cuando.*jubil|edad.*jubil/], desdeTexto: h => ({ e: h.anios })
  });

  J({
    id: 'cuotas-que-faltan', prioridad: 14, titulo: 'Cuánto cuesta completar tus contribuciones', tituloCorto: 'Contribuciones que faltan', corto: 'Pagarlas por tu cuenta o seguir en planilla.',
    desc: 'Si te faltan meses para la pensión del IGSS, calcula cuánto costaría completarlos por tu cuenta y en cuánto lo recuperas.',
    fuentes: [F.voluntaria, F.igss], ayuda: `Quien deja la planilla puede seguir con la contribución voluntaria: paga la parte del trabajador y la del patrono para la pensión, 5.5% del último salario. Hay que haber contribuido 12 meses en los últimos 36 y pedirlo por escrito dentro del año.`,
    campos: [num('q', 'Contribuciones que tienes', 190, 'meses'), din('s', 'Último salario con IGSS', 4500)],
    calcular(v) { const f = P.cuotas - entero(v.q); if (!(v.s > 0)) return error('Escribe tu último salario.'); if (f <= 0) return error('Ya tienes las 240 contribuciones.'); const m = v.s * 5.5 / 100, x = calculo(v.s, 240, 0).x; return salida('Te costaría en total', m * f, [['Contribuciones que faltan', f, 'num', 'meses'], ['Pagas por mes', m], ['Años que faltan', f / 12, 'num'], ['Pensión que lograrías', x], ['Lo recuperas en', m * f / x, 'num', 'meses de pensión']], `Con <strong>${$f(m)}</strong> por mes durante ${f} meses llegas a la pensión.`); },
    claves: [/(faltan|completar).*(cuota|contribucion)/], desdeTexto: h => ({ s: primero(h) })
  });

  J({
    id: 'seguir-trabajando', prioridad: 17, titulo: 'Seguir trabajando después de los 60', tituloCorto: 'Seguir trabajando', corto: 'Cuánto sube la pensión si esperas.',
    desc: 'Compara jubilarte ahora con seguir unos años más y mira cuánto sube tu pensión del IGSS.',
    fuentes: [F.ivs], ayuda: 'Cada año más de contribuciones suma un punto sobre tu promedio, y el promedio puede subir si ganas más. Mientras esperas no cobras la pensión, pero sí tu salario.',
    campos: [din('s', 'Salario promedio de los últimos 5 años', 5000), num('q', 'Contribuciones hoy', 260, 'meses'), num('y', 'Años más', 3, 'años'), din('z', 'Promedio que tendrías', 5500)],
    calcular(v) { const y = entero(v.y); if (!(v.s > 0 && y)) return error('Completa el salario y los años.'); if (v.q < P.cuotas) return error('La cuenta es para quien ya tiene 240 contribuciones.'); const a = calculo(v.s, v.q, 0).x, b = calculo(v.z > 0 ? v.z : v.s, v.q + 12 * y, 0).x, d = b - a; return salida(d >= 0 ? 'Tu pensión sube' : 'Tu pensión baja', Math.abs(d), [['Pensión hoy', a], [`Pensión en ${y} años`, b], ['Pensiones que no cobras mientras', a * 12 * y], d > 0 && ['Las recuperas en', a * y / d, 'num', 'años']], d > 0 ? `Esperar te da <strong>${$f(d)}</strong> más por mes.` : 'Esperar no te mejora la pensión.'); },
    claves: [/seguir (trabajando|contribuyendo)|esperar.*jubil/], desdeTexto: h => ({ s: primero(h), y: h.anios })
  });

  J({
    id: 'pension-sobrevivencia', prioridad: 15, titulo: 'Pensión de viudez y orfandad del IGSS', tituloCorto: 'Viudez y orfandad', corto: '50% para la pareja, 25% por hijo.',
    desc: 'Calcula cuánto recibe la familia de una persona asegurada o pensionada que fallece.',
    fuentes: [F.ivs], ayuda: 'La pareja recibe 50% de la pensión de la persona fallecida y cada hijo menor 25%, o 50% si perdió a los dos padres. El padre y la madre que dependían de ella, 25% cada uno. Entre todos no pueden pasar de 100%.',
    campos: [din('p', 'Pensión que tenía o le tocaba', 3000), siNo('v', '¿Deja esposa, esposo o pareja?', 'si'), num('h', 'Hijos menores', 2, 'hijos'), siNo('o', '¿Los hijos perdieron a los dos padres?'), num('m', 'Padres que dependían de ella', 0, 'personas')],
    calcular(v) { if (!(v.p > 0)) return error('Escribe la pensión.'); const a = v.v === 'si' ? 50 : 0, h = entero(v.h), b = h * (v.o === 'si' ? 50 : 25), c = Math.min(2, entero(v.m)) * 25, s = a + b + c, k = Math.min(1, 100 / Math.max(1, s)), t = v.p * s * k / 100; return salida('Recibe la familia por mes', t, [a && ['La pareja', v.p * a * k / 100], h && ['Cada hijo', v.p * b * k / 100 / h], c && ['Los padres', v.p * c * k / 100]], [`La familia recibiría <strong>${$f(t)}</strong> por mes.`, k < 1 ? 'Los porcentajes pasan de 100, así que se reducen en proporción.' : '']); },
    claves: [/viud|orfandad|huerfan|sobreviv/], desdeTexto: h => ({ p: primero(h) })
  });

  J({
    id: 'pension-invalidez', prioridad: 16, titulo: 'Pensión de invalidez del IGSS', tituloCorto: 'Pensión de invalidez', corto: 'Total o gran invalidez.',
    desc: 'Estima la pensión por invalidez del IGSS según tu salario promedio, tus contribuciones y tu familia.',
    fuentes: [F.ivs], ayuda: 'Se calcula como la de vejez. Hacen falta 36 contribuciones en los seis años anteriores y ser menor de 60 años. Si la persona necesita ayuda permanente de otra (gran invalidez) suma 25%. Una comisión médica del IGSS decide el grado.',
    campos: [din('s', 'Salario promedio', 4500), num('q', 'Contribuciones', 96, 'meses'), num('k', 'Cónyuge e hijos menores a tu cargo', 2, 'personas'), siNo('g', '¿Gran invalidez?')],
    calcular(v) { if (!(v.s > 0)) return error('Escribe tu salario.'); if (v.q < 36) return error('Hacen falta por lo menos 36 contribuciones.'); const r = calculo(v.s, v.q, v.k), e = v.g === 'si' ? r.a * .25 : 0, x = r.x + e; return salida('Pensión por mes', x, [['Base', r.a], r.c && ['Por tu familia', r.c], e && ['Por gran invalidez', e]], `Sería de unos <strong>${$f(x)}</strong> por mes.`); },
    claves: [/invalidez/], desdeTexto: h => ({ s: primero(h) })
  });

  J({
    id: 'suspension-igss', prioridad: 11, titulo: 'Cuánto te paga el IGSS si estás suspendido', tituloCorto: 'Suspensión del IGSS', corto: 'Dos tercios de tu salario.',
    desc: 'Calcula cuánto cobras del IGSS por los días de suspensión por enfermedad o accidente y cuánto dejas de ganar.',
    fuentes: [F.ayudas, F.ivs], ayuda: `El IGSS paga dos tercios de tu salario diario, hasta ${$f(D.subsidioTope)} por día. En una enfermedad paga desde el cuarto día; en un accidente, desde el segundo. Para enfermedad hacen falta cuatro meses de contribución en los últimos seis. Dura hasta 26 semanas, que se pueden alargar.`,
    campos: [din('s', 'Salario por mes, sin bonificación', 5000), op('q', 'Motivo', 'e', [['e', 'Enfermedad'], ['a', 'Accidente']]), num('d', 'Días de suspensión', 21, 'días')],
    calcular(v) { if (!(v.s > 0 && v.d > 0)) return error('Completa el salario y los días.'); const u = v.s / 30, x = Math.min(D.subsidioTope, u * 2 / 3), k = pos(entero(v.d) - (v.q === 'e' ? 3 : 1)), t = x * Math.min(k, 273); return salida('Cobras del IGSS', t, [['Por día', x], ['Días que te paga', Math.min(k, 273), 'num'], ['Dejas de ganar', pos(u * v.d - t)]], [`Por ${n(v.d)} días cobras <strong>${$f(t)}</strong>.`, u * 2 / 3 > D.subsidioTope ? 'Tu salario pasa el tope diario del IGSS.' : ''], { barra: [['Te paga el IGSS', t, COR.a], ['Dejas de ganar', pos(u * v.d - t), COR.b]] }); },
    claves: [/suspen|incapacid|enfermedad|accidente/], desdeTexto: h => ({ s: primero(h), d: h.dias, q: /accident/.test(h.texto) ? 'a' : undefined })
  });

  J({
    id: 'cuota-igss', prioridad: 12, titulo: 'Cuánto se paga al IGSS por tu salario', tituloCorto: 'Cuota del IGSS', corto: 'Tu parte y la del patrono.',
    desc: 'Calcula cuánto te descuentan y cuánto pone el patrono en el IGSS, el IRTRA y el INTECAP cada mes.',
    fuentes: [F.igss], ayuda: 'Tú pagas 4.83%: 1.83% para la pensión y 3% para enfermedad, maternidad y accidentes. El patrono paga 10.67% al IGSS, 1% al IRTRA y 1% al INTECAP. La bonificación incentivo, el aguinaldo y el Bono 14 no pagan cuota.',
    campos: [din('s', 'Salario por mes, sin bonificación', 5000)],
    calcular(v) { if (!(v.s > 0)) return error('Escribe tu salario.'); const a = v.s * D.igss / 100, b = v.s * .1067, c = v.s * .02; return salida('Te descuentan', a, [['De eso, para tu pensión', v.s * D.igssIvs / 100], ['El patrono al IGSS', b], ['IRTRA e INTECAP', c], ['Total por mes', a + b + c]], `Cada mes van <strong>${$f(a + b)}</strong> al IGSS por ti. Pide tu certificado de contribuciones: si el patrono no paga, te faltarán meses para jubilarte.`, { barra: [['Tu cuota', a, COR.b], ['Patrono', b, COR.a], ['IRTRA e INTECAP', c, COR.c]] }); },
    claves: [/\bigss\b|seguro social|irtra|intecap/], desdeTexto: h => ({ s: primero(h) })
  });

  J({
    id: 'igss-voluntario', prioridad: 15, titulo: 'Contribución voluntaria al IGSS', tituloCorto: 'IGSS voluntario', corto: 'Para seguir sumando si dejaste tu empleo.',
    desc: 'Calcula cuánto pagas por mes si dejaste la planilla y quieres seguir contribuyendo para tu pensión del IGSS.',
    fuentes: [F.voluntaria, F.igss], ayuda: 'Pagas la parte tuya (1.83%) y la del patrono (3.67%) sobre tu último salario con IGSS: 5.5%. Solo cuenta para vejez, invalidez y sobrevivencia, no da atención médica. Pide 12 contribuciones en los últimos 36 meses y se solicita por escrito en el año siguiente a la última.',
    campos: [din('s', 'Último salario con IGSS', 5000)],
    calcular(v) { if (!(v.s > 0)) return error('Escribe tu último salario.'); const m = v.s * 5.5 / 100; return salida('Pagas por mes', m, [['Tu parte', v.s * D.igssIvs / 100], ['La que pagaba el patrono', v.s * D.patronalIvs / 100], ['Por año', m * 12]], `Con <strong>${$f(m)}</strong> por mes sigues sumando para la pensión.`); },
    claves: [/voluntari|independiente.*igss|igss.*independiente/], desdeTexto: h => ({ s: primero(h) })
  });

  J({
    id: 'ayudas-sociales', prioridad: 14, titulo: 'Bono Social, adulto mayor y otras ayudas', tituloCorto: 'Ayudas del Gobierno', corto: 'Cuánto podría recibir tu familia.',
    desc: 'Suma lo que recibiría una familia con el Programa del Adulto Mayor, el Bono Social, la Bolsa Social y las becas del MIDES.',
    fuentes: [F.ayudas], ayuda: 'El Programa del Adulto Mayor paga Q500 por mes a personas de 65 años o más en extrema pobreza. El Bono Social son Q500 por entrega. La Bolsa Social, Q325 por acreditación, es para el departamento de Guatemala. La beca de educación media llega a Q2,500 por año y el apoyo por discapacidad son Q1,000, hasta diez veces por año. Cada programa evalúa el caso y depende del presupuesto.',
    campos: [num('a', 'Personas en Adulto Mayor', 1), num('b', 'Entregas de Bono Social en el año', 4), num('c', 'Acreditaciones de Bolsa Social en el año', 0), num('d', 'Becas de educación media', 0), num('e', 'Pagos por discapacidad en el año', 0)],
    calcular(v) { const a = entero(v.a) * 6000, b = entero(v.b) * 500, c = entero(v.c) * 325, d = entero(v.d) * 2500, e = Math.min(10, entero(v.e)) * 1000, t = a + b + c + d + e; return salida('En el año', t, [a && ['Adulto Mayor', a], b && ['Bono Social', b], c && ['Bolsa Social', c], d && ['Becas de media, como máximo', d], e && ['Discapacidad', e], ['Promedio por mes', t / 12]], t ? `La familia recibiría hasta <strong>${$f(t)}</strong> en el año. Los trámites son gratis: nadie te puede cobrar.` : 'Pon cuántas ayudas recibe tu familia.'); },
    claves: [/adulto mayor|bono social|bolsa social|\bmides\b|\bbeca/]
  });

  J({
    id: 'ahorro-retiro', prioridad: 16, titulo: 'Cuánto ahorrar para tu retiro', tituloCorto: 'Ahorro para el retiro', corto: 'Para completar la pensión del IGSS.',
    desc: 'Calcula cuánto juntas para el retiro ahorrando todos los meses y cuánto te daría por mes.',
    fuentes: [F.banguat], ayuda: 'El rendimiento es un supuesto que puedes cambiar; los intereses pagan 10% de ISR, así que pon el que te queda. El retiro reparte lo juntado en 20 años con el mismo rendimiento. No descuenta la inflación.',
    campos: [din('m', 'Ahorro por mes', 500), num('y', 'Años hasta jubilarte', 25, 'años'), pct('t', 'Rendimiento por año', 5)],
    calcular(v) { const N = entero(v.y) * 12, i = pos(v.t) / 1200; if (!(v.m > 0 && N)) return error('Completa el ahorro y los años.'); const f = i ? v.m * (Math.pow(1 + i, N) - 1) / i : v.m * N; return salida('Juntas', f, [['Pusiste', v.m * N], ['Rendimiento', f - v.m * N], ['Te daría por mes, 20 años', pago(f, i, 240)], ['En dinero de hoy', f / Math.pow(1 + D.inflacion / 100, entero(v.y))]], `En ${entero(v.y)} años tendrías <strong>${$f(f)}</strong>.`, { barra: [['Lo que pusiste', v.m * N, COR.a], ['Rendimiento', f - v.m * N, COR.c]] }); },
    claves: [/ahorr.*(retiro|jubilacion|vejez)/], desdeTexto: h => ({ m: primero(h), y: h.anios })
  });
})();
