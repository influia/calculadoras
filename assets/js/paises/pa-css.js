/* Panamá: Caja de Seguro Social, pensiones y beneficios de jubilados */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pa.util;
  const { $f, n, D, F, entero, pos, patronal, luz, parse, fecha, pago, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const J = d => R(Object.assign({ cat: 'jubilacion' }, d));
  /* Sistema de beneficio definido: 60% con 240 cuotas, 1,25 puntos por cada 12 cuotas más y 2 por cada año después de la edad */
  const EDAD = { m: 57, h: 62 }, SEXO = [['m', 'Mujer'], ['h', 'Hombre']];
  const tasa = (q, despues) => 60 + Math.floor(pos(q - 240) / 12) * 1.25 + entero(despues) * 2;
  const maximo = (p, q) => q >= 360 && p >= 2500 ? 2500 : q >= 300 && p >= 2000 ? 2000 : D.pensionMax;
  const limitar = (x, p, q) => Math.min(maximo(p, q), Math.max(D.pensionMin, x));
  const REGLA = 'La Ley 462 de 2025 cambió el sistema. Estas cuentas son para quien está en el sistema de beneficio definido: mujeres de 57 años y hombres de 62, con 240 cuotas (20 años). Pregunta en la CSS en qué sistema estás.';

  J({
    id: 'pension-css', prioridad: 12, titulo: 'Calculadora de jubilación de la CSS', tituloCorto: 'Jubilación de la CSS', corto: 'Pensión según tu promedio y tus cuotas.',
    desc: 'Calcula cuánto recibirías de pensión de vejez de la Caja de Seguro Social según tu salario promedio y tus cuotas.',
    fuentes: [F.css], ayuda: `${REGLA} La pensión es 60% del promedio de tus diez mejores años, más 1.25% por cada 12 cuotas sobre las 240 y 2% por cada año que sigas cotizando después de la edad. La mínima es ${$f(D.pensionMin)} y la máxima ${$f(D.pensionMax)}, que sube a B/. 2,000 con 25 años de cuotas y ese mismo promedio, y a B/. 2,500 con 30.`,
    campos: [op('x', 'Sexo', 'm', SEXO), num('e', 'Edad al jubilarte', 57, 'años'), num('q', 'Cuotas', 300, 'cuotas'), din('p', 'Salario promedio de tus 10 mejores años', 900)],
    calcular(v) {
      const q = entero(v.q), r = EDAD[v.x]; if (!(v.p > 0)) return error('Escribe tu salario promedio.'); if (q < 180) return error('Con menos de 180 cuotas no hay pensión: mira la indemnización de vejez.');
      const pr = q < 240, t = pr ? 60 * q / 240 : tasa(q, v.e - r), b = v.p * t / 100, x = pr ? b : limitar(b, v.p, q);
      return salida(v.e >= r ? 'Tu pensión por mes' : 'Tu pensión, cuando cumplas la edad', x, [['Porcentaje de tu promedio', t, 'pct'], ['Pensión antes de límites', b], ['Años de cuotas', q / 12, 'num'], ['Máxima que te corresponde', maximo(v.p, q)]], [`Recibirías cerca de <strong>${$f(x)}</strong> por mes.`, v.e < r ? `Todavía no llegas a los ${r} años.` : '', pr ? 'Con menos de 240 cuotas la pensión es proporcional.' : b < D.pensionMin ? 'Tu cuenta da menos que la mínima, así que cobras la mínima.' : '']);
    },
    claves: [/jubila(cion|rme|r)\b|pension.*(css|vejez|caja)/], desdeTexto: h => ({ p: primero(h) })
  });

  J({
    id: 'cuando-me-jubilo', prioridad: 11, titulo: '¿Cuándo me puedo jubilar en Panamá?', tituloCorto: 'Cuándo te jubilas', corto: 'Edad y cuotas que te faltan.',
    desc: 'Pon tu edad y tus cuotas y mira a qué edad cumples los requisitos de la pensión de vejez de la CSS.',
    fuentes: [F.css], ayuda: `${REGLA} Hay jubilación anticipada desde los 55 años las mujeres y los 60 los hombres, con una pensión menor. La cuenta supone que sigues cotizando todos los meses.`,
    campos: [op('x', 'Sexo', 'h', SEXO), num('e', 'Tu edad', 48, 'años'), num('q', 'Cuotas pagadas', 190, 'cuotas'), num('k', 'Cuotas que pagas por año', 12, 'cuotas')],
    calcular(v) { const e = pos(v.e), q = entero(v.q), k = pos(v.k); if (!(e && (k || q >= 240))) return error('Completa tu edad y tus cuotas.'); const r = EDAD[v.x], c = pos(240 - q) / (k || 1), y = Math.max(r, e + c), a = Math.max(r - 2, e + c); return salida(y > e ? 'Te jubilas a los' : 'Ya puedes jubilarte', y, [['Te faltan', y - e, 'num', 'años'], ['Cuotas que te faltan', pos(240 - q), 'num'], ['Anticipada, desde los', a, 'num', 'años'], ['Cuotas que tendrías', Math.floor(q + (y - e) * k), 'num']], y > e ? `Cumples los requisitos a los <strong>${n(y, 1)} años</strong>.` : 'Ya tienes la edad y las cuotas.', { f: 'num', u: 'años' }); },
    claves: [/cuando.*jubil|edad.*jubil|cuotas.*jubil/], desdeTexto: h => ({ e: h.anios })
  });

  J({
    id: 'jubilacion-anticipada', prioridad: 14, titulo: 'Jubilación anticipada: cuánto pierdes', tituloCorto: 'Jubilación anticipada', corto: 'Uno o dos años antes, con descuento.',
    desc: 'Compara jubilarte uno o dos años antes con esperar a la edad completa y mira en cuánto tiempo se empatan.',
    fuentes: [F.css], ayuda: 'Puedes adelantar la pensión hasta dos años con 240 cuotas: desde los 55 las mujeres y los 60 los hombres. La pensión baja 8.72% si adelantas un año y 16.58% si son dos, y la rebaja es para siempre.',
    campos: [din('p', 'Pensión a la edad completa', 700), op('k', 'La adelantas', '2', [['1', 'Un año'], ['2', 'Dos años']])],
    calcular(v) { if (!(v.p > 0)) return error('Escribe la pensión.'); const k = +v.k, r = k === 1 ? 8.72 : 16.58, x = v.p * (1 - r / 100), c = x * 12 * k, m = c / (v.p - x); return salida('Pensión anticipada', x, [['Pierdes por mes', v.p - x], ['Rebaja', r, 'pct'], ['Cobras antes', c], ['Esperar empieza a rendir más después de', m / 12, 'num', 'años de cobro']], `Cobrarías <strong>${$f(x)}</strong> en vez de ${$f(v.p)}. Si vives más de ${n(m / 12, 0)} años después de la edad completa, esperar deja más dinero.`); },
    claves: [/anticipad|jubil.*antes/], desdeTexto: h => ({ p: primero(h) })
  });

  J({
    id: 'seguir-cotizando', prioridad: 16, titulo: 'Seguir cotizando después de la edad', tituloCorto: 'Seguir cotizando', corto: 'Cuánto sube tu pensión por año.',
    desc: 'Mira cuánto sube tu pensión de la CSS si sigues trabajando y cotizando unos años después de cumplir la edad.',
    fuentes: [F.css], ayuda: 'Cada año después de la edad suma 2% por seguir y 1.25% por las 12 cuotas nuevas, sobre tu salario promedio. Puede llegar al máximo, y ahí ya no sube.',
    campos: [din('p', 'Salario promedio de tus 10 mejores años', 900), num('q', 'Cuotas al cumplir la edad', 280, 'cuotas'), num('k', 'Años más', 3, 'años')],
    calcular(v) { const q = entero(v.q), k = entero(v.k); if (!(v.p > 0 && k)) return error('Completa el promedio y los años.'); if (q < 240) return error('La cuenta es para quien ya tiene 240 cuotas.'); const a = limitar(v.p * tasa(q, 0) / 100, v.p, q), b = limitar(v.p * tasa(q + 12 * k, k) / 100, v.p, q + 12 * k), d = b - a; return salida('Tu pensión sube', d, [['Pensión hoy', a], [`Pensión en ${k} años`, b], ['Pensiones que no cobras mientras', a * 12 * k], d > 0 && ['Las recuperas en', a * k / d, 'num', 'años']], d > 0 ? `Esperar te da <strong>${$f(d)}</strong> más por mes, mientras sigues con tu salario.` : 'Ya estás en el máximo o en la mínima: esperar no cambia la pensión.'); },
    claves: [/seguir (cotizando|trabajando)|esperar.*jubil/], desdeTexto: h => ({ p: primero(h), k: h.anios })
  });

  J({
    id: 'indemnizacion-de-vejez', prioridad: 17, titulo: 'No llegaste a las cuotas: qué te toca', tituloCorto: 'Cuotas insuficientes', corto: 'Pensión proporcional o pago único.',
    desc: 'Si llegas a la edad de jubilación sin las 240 cuotas, mira si te toca una pensión proporcional o un pago único.',
    fuentes: [F.css], ayuda: 'Con 180 a 239 cuotas hay una pensión proporcional. Con menos, la CSS paga una indemnización de vejez: un mes de la pensión que te habría tocado por cada seis cuotas. Es para el sistema de beneficio definido.',
    campos: [num('q', 'Cuotas pagadas', 130, 'cuotas'), din('p', 'Salario promedio de tus 10 mejores años', 700)],
    calcular(v) { const q = entero(v.q); if (!(v.p > 0 && q)) return error('Completa las cuotas y el promedio.'); if (q >= 240) return error('Con 240 cuotas o más te toca la pensión completa.'); const b = v.p * 0.6; if (q >= 180) return salida('Pensión proporcional por mes', b * q / 240, [['Porcentaje de tu promedio', 60 * q / 240, 'pct'], ['Cuotas para la completa', 240 - q, 'num']], `Te tocaría una pensión proporcional de <strong>${$f(b * q / 240)}</strong>.`); return salida('Pago único', b * q / 6, [['Meses de pensión que te pagan', q / 6, 'num'], ['Pensión de referencia', b], ['Cuotas para la proporcional', 180 - q, 'num']], `Recibirías <strong>${$f(b * q / 6)}</strong> una sola vez. Si puedes llegar a 180 cuotas, te conviene comparar.`); },
    claves: [/no.*llego.*cuotas|menos cuotas|indemnizacion de vejez/], desdeTexto: h => ({ p: primero(h) })
  });

  J({
    id: 'pension-sobrevivientes', prioridad: 15, titulo: 'Pensión de viudez y orfandad', tituloCorto: 'Viudez y orfandad', corto: '50% y 20% por hijo.',
    desc: 'Calcula cuánto recibe la familia de una persona pensionada o asegurada que fallece, por viudez y por cada hijo.',
    fuentes: [F.css], ayuda: 'El cónyuge recibe 50% de la pensión que tenía o le tocaba a la persona fallecida, y cada hijo 20%, o 50% si perdió a los dos padres. Entre todos no pueden pasar de 100%. Además hay una ayuda para el funeral de B/. 300.',
    campos: [din('p', 'Pensión de la persona fallecida', 700), siNo('v', '¿Deja cónyuge o pareja?', 'si'), num('h', 'Hijos con derecho', 2, 'hijos'), siNo('o', '¿Los hijos perdieron a los dos padres?')],
    calcular(v) { if (!(v.p > 0)) return error('Escribe la pensión.'); const a = v.v === 'si' ? 50 : 0, b = entero(v.h) * (v.o === 'si' ? 50 : 20), k = Math.min(1, 100 / Math.max(1, a + b)); return salida('Recibe la familia por mes', v.p * (a + b) * k / 100, [a && ['Cónyuge', v.p * a * k / 100], b && ['Todos los hijos', v.p * b * k / 100], entero(v.h) && ['Cada hijo', v.p * b * k / 100 / entero(v.h)], ['Ayuda para el funeral, una vez', 300]], k < 1 ? 'Los porcentajes pasan de 100, así que se reducen en proporción.' : `La familia recibiría <strong>${$f(v.p * (a + b) / 100)}</strong> por mes.`); },
    claves: [/viud|orfandad|huerfan|sobrevivient/], desdeTexto: h => ({ p: primero(h) })
  });

  J({
    id: 'asignaciones-familiares', prioridad: 19, titulo: 'Asignaciones por cónyuge e hijos en tu pensión', tituloCorto: 'Asignaciones familiares', corto: 'Hasta B/. 100 más por mes.',
    desc: 'Mira cuánto se suma a tu pensión de vejez o invalidez por tu cónyuge y tus hijos a cargo.',
    fuentes: [F.css], ayuda: 'La CSS suma B/. 20 por el cónyuge y B/. 10 por cada hijo con derecho, hasta B/. 100 por mes.',
    campos: [din('p', 'Tu pensión', 500), siNo('c', '¿Cónyuge a cargo?', 'si'), num('h', 'Hijos a cargo', 1, 'hijos')],
    calcular(v) { const x = Math.min(100, (v.c === 'si' ? 20 : 0) + entero(v.h) * 10); return salida('Te suman por mes', x, [['Pensión con asignaciones', pos(v.p) + x], ['Por año', x * 12]], `Son <strong>${$f(x)}</strong> más por mes. Hay que pedirlas con los documentos de la familia.`); },
    claves: [/asignacion(es)? familiar/]
  });

  J({
    id: 'pension-invalidez', prioridad: 18, titulo: 'Pensión de invalidez de la CSS', tituloCorto: 'Pensión de invalidez', corto: '60% de tu promedio, y más por cuotas.',
    desc: 'Estima la pensión de invalidez de la Caja de Seguro Social según tu salario promedio y tus cuotas.',
    fuentes: [F.css], ayuda: `Es 60% de tu salario promedio más 1.25% por cada 12 cuotas sobre 240. La mínima es ${$f(D.pensionMin)}. Una comisión médica de la CSS decide si corresponde, y se piden cuotas mínimas según tu edad.`,
    campos: [din('p', 'Salario promedio', 800), num('q', 'Cuotas', 200, 'cuotas')],
    calcular(v) { if (!(v.p > 0)) return error('Escribe tu salario promedio.'); const q = entero(v.q), t = tasa(q, 0), x = limitar(v.p * t / 100, v.p, q); return salida('Pensión por mes', x, [['Porcentaje', t, 'pct'], ['Por año', x * 12]], `Sería de unos <strong>${$f(x)}</strong> por mes.`); },
    claves: [/invalidez|discapacidad/], desdeTexto: h => ({ p: primero(h) })
  });

  J({
    id: 'cuota-css', prioridad: 10, titulo: 'Cuánto se paga a la CSS por tu salario', tituloCorto: 'Cuota de la CSS', corto: 'Tu parte y la de la empresa.',
    desc: 'Calcula cuánto te descuentan y cuánto pone la empresa cada mes en la Caja de Seguro Social por tu salario.',
    fuentes: [F.css, F.cuota], ayuda: 'El trabajador paga 9.75%. La empresa, 13.25% hasta febrero de 2027, 14.25% desde el 1 de marzo de 2027 y 15.25% desde marzo de 2029, más los riesgos profesionales. El seguro educativo va aparte: 1.25% tú y 1.5% la empresa.',
    campos: [din('s', 'Salario por mes', 900), op('c', 'Cuota de la empresa', '14.25', [['13.25', '13.25%, hasta febrero de 2027'], ['14.25', '14.25%, desde marzo de 2027'], ['15.25', '15.25%, desde marzo de 2029']])],
    calcular(v) { if (!(v.s > 0)) return error('Escribe tu salario.'); const a = v.s * D.css / 100, e = v.s * v.c / 100; return salida('Te descuentan', a, [['Pone la empresa', e], ['Total a la CSS por mes', a + e], ['Total por año, sin el décimo', (a + e) * 12]], `Cada mes van <strong>${$f(a + e)}</strong> a la CSS por ti. Revisa tus cuotas en Mi Caja Digital: si la empresa no paga, te falta para jubilarte.`, { barra: [['Tu cuota', a, COR.b], ['La empresa', e, COR.a]] }); },
    claves: [/cuota.*(css|seguro social)|seguro social|\bcss\b/], desdeTexto: h => ({ s: primero(h) })
  });

  J({
    id: 'css-independiente', prioridad: 13, titulo: 'Cuota de la CSS si trabajas por tu cuenta', tituloCorto: 'CSS para independientes', corto: 'Pensión y, si quieres, salud.',
    desc: 'Calcula cuánto pagas a la CSS como trabajador independiente por la pensión y por la atención médica.',
    fuentes: [F.css], ayuda: `La cuota para la pensión es de ${n(D.independiente)}% del ingreso. La atención médica es voluntaria: ${n(D.saludVoluntaria)}% sobre una base de por lo menos ${$f(D.saludBase)}, o sea desde ${$f(D.saludBase * D.saludVoluntaria / 100)} por mes. La CSS calcula lo tuyo con tu declaración de renta.`,
    campos: [din('m', 'Ingreso por mes', 1000), siNo('s', '¿Agregar atención médica?', 'si')],
    calcular(v) { if (!(v.m > 0)) return error('Escribe tu ingreso.'); const a = v.m * D.independiente / 100, b = v.s === 'si' ? Math.max(D.saludBase, v.m) * D.saludVoluntaria / 100 : 0; return salida('Pagas por mes', a + b, [['Pensión', a], b && ['Salud', b], ['Por año', (a + b) * 12], ['De tu ingreso', (a + b) / v.m * 100, 'pct']], `Serían <strong>${$f(a + b)}</strong> por mes.`, { barra: [['Te queda', v.m - a - b, COR.a], ['Pensión', a, COR.d], ['Salud', b, COR.c]] }); },
    claves: [/independiente.*(css|seguro|cuota)|(css|seguro social).*independiente/], desdeTexto: h => ({ m: primero(h) })
  });

  const DES = { res: ['Restaurante', 25], rap: ['Comida rápida', 15], med: ['Medicinas con receta', 20], con: ['Consulta médica', 20], den: ['Odontólogo', 15], opt: ['Óptica', 15], hos: ['Hospital o clínica privada', 15], hot1: ['Hotel, lunes a jueves', 50], hot2: ['Hotel, fin de semana', 30], bus: ['Bus interprovincial', 30], avi: ['Pasaje de avión', 25], cin: ['Cine, deportes y espectáculos', 50], cie: ['Comisión de cierre de un préstamo', 50], pas: ['Pasaporte', 50], fun: ['Funeraria y prótesis', 20] };
  J({
    id: 'descuentos-jubilados', prioridad: 10, titulo: 'Descuentos de jubilados en Panamá', tituloCorto: 'Descuentos de jubilados', corto: 'Restaurantes, medicinas, viajes y más.',
    desc: 'Calcula cuánto te tienen que descontar por ley en restaurantes, medicinas, hoteles, cines y pasajes si eres jubilado o de la tercera edad.',
    fuentes: [F.jubilados, { t: 'Ley 6 de 1987', url: 'https://docs.panama.justia.com/federales/leyes/6-de-1987-jun-22-1987.pdf' }], ayuda: 'La Ley 6 de 1987 da descuentos a jubilados, pensionados, mujeres desde los 55 años y hombres desde los 60, panameños o extranjeros residentes. Presenta la cédula o el carné antes de pagar. El descuento es para tu consumo, no para toda la mesa, y no se suma a una promoción. Si te lo niegan, quéjate en Acodeco.',
    campos: [din('m', 'Precio', 40), op('q', 'En qué', 'res', Object.entries(DES).map(([k, x]) => [k, `${x[0]} (${x[1]}%)`]))],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el precio.'); const [t, p] = DES[v.q], d = v.m * p / 100; return salida('Te descuentan', d, [['Pagas', v.m - d], ['Descuento', p, 'pct'], ['Si lo usas una vez por semana, ahorras al año', d * 52]], `${t}: pagas <strong>${$f(v.m - d)}</strong> en vez de ${$f(v.m)}.`); },
    claves: [/descuento.*(jubilad|tercera edad|pensionad)|jubilad.*descuento/], desdeTexto: h => ({ m: primero(h), q: /medicin|farmacia/.test(h.texto) ? 'med' : /cine/.test(h.texto) ? 'cin' : /avion|vuelo|pasaje/.test(h.texto) ? 'avi' : /hotel/.test(h.texto) ? 'hot1' : /\bbus\b/.test(h.texto) ? 'bus' : /restaurant/.test(h.texto) ? 'res' : undefined })
  });

  J({
    id: 'salidas-del-mes-jubilado', prioridad: 16, titulo: 'Cuánto ahorras por mes con tu carné de jubilado', tituloCorto: 'Ahorro del mes', corto: 'Suma tus gastos con descuento.',
    desc: 'Suma lo que gastas por mes en restaurantes, medicinas, consultas y paseos y mira cuánto ahorras con los descuentos de ley.',
    fuentes: [F.jubilados], ayuda: 'Usa los porcentajes de la Ley 6 de 1987: 25% en restaurantes, 20% en medicinas y consultas, 50% en cines y espectáculos, y 30% en buses interprovinciales. Pon los precios antes del descuento.',
    campos: [din('r', 'Restaurantes', 60), din('m', 'Medicinas y consultas', 80), din('c', 'Cine y espectáculos', 20), din('b', 'Buses al interior', 20)],
    calcular(v) { const a = pos(v.r) * 0.25, b = pos(v.m) * 0.2, c = pos(v.c) * 0.5, d = pos(v.b) * 0.3, t = a + b + c + d; return salida('Ahorras por mes', t, [['Restaurantes', a], ['Medicinas y consultas', b], ['Cine y espectáculos', c], ['Buses', d], ['Por año', t * 12]], `Pidiendo siempre el descuento ahorras <strong>${$f(t * 12)}</strong> al año.`, { barra: [['Restaurantes', a, COR.a], ['Salud', b, COR.b], ['Cine', c, COR.c], ['Buses', d, COR.d]] }); },
    claves: [/ahorr.*jubilad|carne.*jubilad/]
  });

  J({
    id: 'ayudas-mides', prioridad: 17, titulo: '120 a los 65, Ángel Guardián y Red de Oportunidades', tituloCorto: 'Ayudas del MIDES', corto: 'Cuánto cobra una familia.',
    desc: 'Suma lo que cobraría una familia con los programas del MIDES: 120 a los 65, Ángel Guardián y Red de Oportunidades.',
    fuentes: [F.mides, F.css], ayuda: 'El programa 120 a los 65 paga B/. 120 por mes a personas de 65 años o más sin pensión y en situación de pobreza. Ángel Guardián paga B/. 80 por personas con discapacidad severa y Red de Oportunidades B/. 50 por hogar en pobreza extrema. El MIDES evalúa cada caso y paga por períodos de varios meses juntos.',
    campos: [num('a', 'Personas en 120 a los 65', 1), num('b', 'Personas en Ángel Guardián', 0), op('c', 'Red de Oportunidades', 'no', [['no', 'No'], ['si', 'Sí']]), num('k', 'Meses que pagan juntos', 3, 'meses')],
    calcular(v) { const a = entero(v.a) * 120, b = entero(v.b) * 80, c = v.c === 'si' ? 50 : 0, t = a + b + c; return salida('Por mes', t, [a && ['120 a los 65', a], b && ['Ángel Guardián', b], c && ['Red de Oportunidades', c], ['En cada pago', t * Math.max(1, entero(v.k))], ['Por año', t * 12]], t ? `La familia recibiría <strong>${$f(t)}</strong> por mes. El trámite es gratis.` : 'Pon cuántas personas están en cada programa.'); },
    claves: [/120 a los 65|angel guardian|red de oportunidades|\bmides\b/]
  });

  J({
    id: 'ahorro-retiro', prioridad: 15, titulo: 'Cuánto ahorrar para tu retiro', tituloCorto: 'Ahorro para el retiro', corto: 'Con la rebaja de renta de un fondo privado.',
    desc: 'Calcula cuánto juntas para el retiro ahorrando todos los meses, cuánto te daría por mes y cuánta renta te ahorras.',
    fuentes: [F.deloitte, F.css], ayuda: 'Los aportes a un plan de jubilación privado autorizado se restan de tu renta, hasta 10% de tu ingreso bruto del año y B/. 15,000. El rendimiento es un supuesto que puedes cambiar. El retiro reparte lo juntado en 20 años con el mismo rendimiento.',
    campos: [din('m', 'Ahorro por mes', 100), num('y', 'Años hasta jubilarte', 25, 'años'), pct('t', 'Rendimiento por año', 5), din('s', 'Tu salario por mes', 1800)],
    calcular(v) { const N = entero(v.y) * 12, i = pos(v.t) / 1200; if (!(v.m > 0 && N)) return error('Completa el ahorro y los años.'); const f = i ? v.m * (Math.pow(1 + i, N) - 1) / i : v.m * N, a = pos(v.s) * 13, d = Math.min(v.m * 12, a * 0.1, 15000), r = U.renta(a).x - U.renta(a - d).x; return salida('Juntas', f, [['Pusiste', v.m * N], ['Rendimiento', f - v.m * N], ['Te daría por mes, 20 años', pago(f, i, 240)], ['Renta que te ahorras por año', r]], `En ${entero(v.y)} años tendrías <strong>${$f(f)}</strong>.`, { barra: [['Lo que pusiste', v.m * N, COR.a], ['Rendimiento', f - v.m * N, COR.c]] }); },
    claves: [/ahorr.*(retiro|jubilacion|vejez)|fondo.*(retiro|jubilacion)/], desdeTexto: h => ({ m: primero(h), y: h.anios })
  });
})();
