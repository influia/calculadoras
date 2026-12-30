/* Puerto Rico: sueldo, bono de Navidad, licencias, despido y beneficios del trabajo */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pr.util;
  const { $f, n, D, F, entero, pos, cheque, brutoDe, fica, contribucion, exencion, parse, mas, dias, fecha, antiguedad, error, salida, R, din, pct, dt, num, op, siNo, MODOS, FRECUENCIAS, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'trabajo' }, d));
  const HOY = '2027-01-15', CORTE = '26 de enero de 2017';
  const EPOCA = [['d', `Desde el ${CORTE}`], ['a', `Antes del ${CORTE}`]];
  const falta = () => error('Escribe tu sueldo.');
  const nombreF = { 12: 'por mes', 26: 'cada dos semanas', 24: 'por quincena', 52: 'por semana', 1: 'por año' };
  const conS = h => ({ s: primero(h) });
  const opciones = v => ({ casado: v.c === 'c', dep: v.h, chofer: v.ch === 'si', joven: v.j === 'si' });
  const camposCheque = [op('q', '¿Cómo cobras?', '12', FRECUENCIAS), op('c', 'Estado civil', 's', MODOS, 'Casados: la cuenta supone que solo trabaja uno.'), num('h', 'Dependientes', 0), siNo('j', '¿Tienes entre 16 y 26 años?', 'no')];
  const NOTA = 'La retención de contribución es una estimación: repartimos en el año lo que daría tu planilla. Tu patrono usa las tablas de Hacienda y lo que declaraste en el formulario de exención (499 R-4), así que puede variar unos dólares.';

  T({
    id: 'sueldo-neto', prioridad: 12, titulo: 'Calculadora de sueldo neto en Puerto Rico', tituloCorto: 'Sueldo neto', corto: 'Lo que llega a tu cuenta en cada cheque.',
    desc: 'Calcula cuánto te queda del sueldo después de Seguro Social, Medicare, SINOT y la contribución sobre ingresos.',
    fuentes: [F.neto, F.nomina, F.tasas], ayuda: `Seguro Social ${D.ss}% hasta ${$f(D.topeSS)} al año, Medicare ${D.medicare}% sin tope, SINOT ${D.sinot}% hasta ${$f(D.topeSinot)} al año y la contribución de Hacienda. ${NOTA}`,
    campos: [din('s', 'Sueldo bruto', 2500), ...camposCheque, siNo('ch', '¿Pagas seguro choferil?', 'no', 'Si conduces como parte de tu trabajo.')],
    calcular(v) { if (!(v.s > 0)) return falta(); const k = +v.q, a = v.s * k, c = cheque(a, opciones(v)), m = x => x / k; return salida('Recibes ' + nombreF[k], m(c.neto), [['Seguro Social y Medicare', m(c.fica)], ['SINOT', m(c.sinot)], c.choferil && ['Seguro choferil', m(c.choferil)], ['Contribución sobre ingresos', m(c.contrib)], ['Total de descuentos', m(a - c.neto)], ['Te queda en el año', c.neto]], [`De ${$f(v.s)} ${nombreF[k]} te quedan cerca de <strong>${$f(m(c.neto))}</strong>: ${n(c.neto / a * 100, 1)}% del bruto.`, c.contrib === 0 ? 'Con este sueldo no pagas contribución sobre ingresos.' : ''], { barra: [['Te queda', c.neto, COR.a], ['Seguro Social y Medicare', c.fica, COR.b], ['Contribución', c.contrib, COR.c], ['SINOT y choferil', c.sinot + c.choferil, COR.d]] }); },
    claves: [/sueldo neto|salario neto|me queda|descuent|cheque|cuanto cobro/], desdeTexto: h => ({ s: primero(h), h: h.hijos || null, q: /seman/.test(h.texto) ? '52' : /ano|anual/.test(h.texto) ? '1' : null })
  });

  T({
    id: 'sueldo-bruto', prioridad: 15, titulo: 'De sueldo neto a sueldo bruto', tituloCorto: 'Sueldo bruto', corto: 'Cuánto pedir para recibir lo que quieres.',
    desc: 'Dinos cuánto quieres recibir en cada cheque y te decimos el sueldo bruto que tienes que pedir.',
    fuentes: [F.neto, F.tasas], ayuda: `Hacemos la cuenta al revés, hasta encontrar el bruto que deja ese neto. ${NOTA}`,
    campos: [din('s', 'Quiero recibir', 2500), ...camposCheque],
    calcular(v) { if (!(v.s > 0)) return error('Escribe cuánto quieres recibir.'); const k = +v.q, b = brutoDe(v.s * k, opciones(v)), c = cheque(b, opciones(v)); return salida('Sueldo bruto ' + nombreF[k], b / k, [['Bruto en el año', b], ['Seguro Social, Medicare y SINOT', (c.fica + c.sinot) / k], ['Contribución sobre ingresos', c.contrib / k], ['Equivale por hora, 40 horas', b / 2080]], `Para recibir ${$f(v.s)} ${nombreF[k]} necesitas un bruto cercano a <strong>${$f(b / k)}</strong>.`); },
    claves: [/sueldo bruto|salario bruto|quiero (recibir|cobrar|ganar)/], desdeTexto: conS
  });

  T({
    id: 'salario-minimo', prioridad: 13, titulo: 'Salario mínimo 2027 en Puerto Rico', tituloCorto: 'Salario mínimo', corto: '$10.50 la hora: cuánto es al mes.',
    desc: 'Calcula cuánto se gana con el salario mínimo por semana, mes y año, y cuánto queda después de descuentos.',
    fuentes: [F.minimo, F.nomina], ayuda: `El mínimo es de ${$f(D.minimo)} la hora desde el 1 de julio de 2024. Al 30 de diciembre de 2026 no encontramos un aumento aprobado para 2027. Los empleados con propinas tienen otra regla.`,
    campos: [num('h', 'Horas por semana', 40, 'horas'), din('s', 'Tu pago por hora', D.minimo)],
    calcular(v) { if (!(v.h > 0 && v.s > 0)) return error('Completa las horas y el pago.'); const e = pos(v.h - 40), sem = (v.h - e) * v.s + e * v.s * 1.5, a = sem * 52, c = cheque(a); return salida('Ganas por mes', a / 12, [['Por semana', sem], ['Por año', a], ['Te queda por mes', c.neto / 12], e && ['Horas extra por semana', e, 'num']], [v.s < D.minimo ? `Estás por debajo del mínimo: faltan <strong>${$f(D.minimo - v.s)}</strong> por hora. Si no recibes propinas, puedes reclamar en el Departamento del Trabajo.` : `Con ${n(v.h)} horas a ${$f(v.s)} ganas <strong>${$f(a / 12)}</strong> por mes antes de descuentos.`]); },
    claves: [/(salario|sueldo) minimo|minimo.*(hora|gana)/], desdeTexto: h => ({ h: h.horas })
  });

  T({
    id: 'propinas', prioridad: 14, titulo: 'Sueldo de meseros con propinas', tituloCorto: 'Sueldo con propinas', corto: 'Revisa si tu patrono te completa el mínimo.',
    desc: 'Comprueba si tu paga más las propinas llega al salario mínimo y cuánto te debe completar el patrono.',
    fuentes: [F.propina, F.minimo], ayuda: `El patrono puede pagar ${$f(D.propina)} la hora si con las propinas llegas a ${$f(D.minimo)}. Si no llegas, tiene que poner la diferencia. La hora extra se calcula sobre el mínimo completo: ${$f(D.minimo * 1.5)} menos el crédito por propinas.`,
    campos: [num('h', 'Horas regulares en la semana', 35, 'horas'), num('e', 'Horas extra en la semana', 0, 'horas'), din('p', 'Propinas en la semana', 220), din('s', 'Pago en efectivo por hora', D.propina)],
    calcular(v) { const h = pos(v.h), e = pos(v.e); if (!(h + e > 0)) return error('Escribe tus horas.'); const cr = Math.max(0, D.minimo - Math.max(v.s, D.propina)), ef = h * v.s + e * (D.minimo * 1.5 - cr), min = h * D.minimo + e * D.minimo * 1.5, t = ef + pos(v.p), f = pos(min - t); return salida(f ? 'Tu patrono te debe completar' : 'Ganas en la semana', f || t, [['Paga del patrono', ef], ['Propinas', pos(v.p)], ['Mínimo legal de la semana', min], ['Por hora, con propinas', Math.max(t, min) / (h + e)]], f ? `Con las propinas no llegas al mínimo: faltan <strong>${$f(f)}</strong> esta semana y los pone el patrono.` : `Con propinas ganas <strong>${$f(t / (h + e))}</strong> por hora, por encima del mínimo.`); },
    claves: [/meser|propinas|bartender/], desdeTexto: h => ({ h: h.horas, p: primero(h) })
  });

  T({
    id: 'valor-hora', prioridad: 17, titulo: 'De sueldo por hora a sueldo mensual y anual', tituloCorto: 'Hora, mes y año', corto: 'Convierte tu paga por hora.',
    desc: 'Pasa tu paga por hora a semana, mes y año, o tu sueldo anual a lo que vale cada hora.',
    fuentes: [F.nomina], ayuda: 'Un año de jornada completa tiene 2,080 horas: 40 por semana durante 52 semanas. Al mes salen 173.33 horas, no 160, porque los meses tienen más de cuatro semanas.',
    campos: [din('s', 'Lo que ganas', 15), op('q', 'Es por', 'h', [['h', 'Hora'], ['s', 'Semana'], ['m', 'Mes'], ['a', 'Año']]), num('h', 'Horas por semana', 40, 'horas')],
    calcular(v) { if (!(v.s > 0 && v.h > 0)) return error('Completa la paga y las horas.'); const a = { h: v.s * v.h * 52, s: v.s * 52, m: v.s * 12, a: v.s }[v.q], x = a / 52 / v.h; return salida('Por año', a, [['Por hora', x], ['Por semana', a / 52], ['Cada dos semanas', a / 26], ['Por mes', a / 12], ['Te queda por mes', cheque(a).neto / 12]], `Equivale a <strong>${$f(x)}</strong> la hora y ${$f(a / 12)} al mes, antes de descuentos.`); },
    claves: [/por hora.*(mes|ano)|valor.*hora|cuanto.*la hora/], desdeTexto: h => ({ s: primero(h), h: h.horas })
  });

  T({
    id: 'horas-extra', prioridad: 14, titulo: 'Calculadora de horas extra en Puerto Rico', tituloCorto: 'Horas extra', corto: 'A tiempo y medio desde la hora 8 o la 40.',
    desc: 'Calcula cuánto te deben por trabajar más de 8 horas en un día o más de 40 en la semana.',
    fuentes: [F.extra, F.guias], ayuda: 'Se paga a tiempo y medio lo que pasa de 8 horas en un día natural o de 40 en la semana. Una misma hora no se paga dos veces. Los ejecutivos, administradores y profesionales exentos no cobran horas extra. Si te contrataron antes de la reforma de 2017 puedes tener mejores condiciones.',
    campos: [din('s', 'Pago por hora', 14), num('h', 'Horas extra en la semana', 6, 'horas'), num('w', 'Horas regulares en la semana', 40, 'horas')],
    calcular(v) { if (!(v.s > 0 && v.h > 0)) return error('Completa el pago y las horas extra.'); const x = v.s * 1.5, t = x * v.h, r = v.s * pos(v.w); return salida('Te deben por las horas extra', t, [['Hora extra', x], ['Pago regular', r], ['Total de la semana', r + t], ['Si fuera todas las semanas, al mes', t * 52 / 12]], `Cada hora extra vale <strong>${$f(x)}</strong>.`); },
    claves: [/horas? extra|overtime|tiempo y medio/], desdeTexto: h => ({ s: primero(h), h: h.horas })
  });

  T({
    id: 'septimo-dia', prioridad: 18, titulo: 'Trabajar en tu día de descanso', tituloCorto: 'Séptimo día', corto: 'Tiempo y medio o doble, según tu fecha.',
    desc: 'Calcula cuánto te pagan por trabajar el séptimo día seguido, según cuándo te contrataron.',
    fuentes: [F.guias, F.extra], ayuda: `Después de seis días de trabajo hay derecho a un día de descanso. Si lo trabajas se paga a tiempo y medio. A quienes entraron antes del ${CORTE} se les paga al doble.`,
    campos: [din('s', 'Pago por hora', 14), num('h', 'Horas trabajadas ese día', 8, 'horas'), op('e', 'Te contrataron', 'd', EPOCA)],
    calcular(v) { if (!(v.s > 0 && v.h > 0)) return error('Completa el pago y las horas.'); const k = v.e === 'a' ? 2 : 1.5, t = v.s * v.h * k; return salida('Te pagan por ese día', t, [['Cada hora', v.s * k], ['Extra sobre un día normal', t - v.s * v.h]], `Ese día se paga <strong>${k === 2 ? 'al doble' : 'a tiempo y medio'}</strong>.`); },
    claves: [/septimo dia|dia (de descanso|libre)/], desdeTexto: h => ({ s: primero(h), h: h.horas })
  });

  T({
    id: 'periodo-de-alimentos', prioridad: 20, titulo: 'Período de alimentos trabajado', tituloCorto: 'Hora de almuerzo', corto: 'Si no te dejan almorzar, se paga aparte.',
    desc: 'Calcula lo que te deben cuando trabajas durante tu período de tomar alimentos.',
    fuentes: [F.guias], ayuda: 'El período de alimentos es de una hora y se puede acortar por acuerdo a 30 minutos. Si lo trabajas, ese tiempo se paga con una penalidad a tiempo y medio, además de lo que ganaste por trabajar.',
    campos: [din('s', 'Pago por hora', 13), num('m', 'Minutos trabajados de tu almuerzo', 30, 'min'), num('d', 'Días en que pasó', 10, 'días')],
    calcular(v) { if (!(v.s > 0 && v.m > 0 && v.d > 0)) return error('Completa todos los campos.'); const h = v.m / 60 * v.d, t = h * v.s * 1.5; return salida('Te deben por alimentos', t, [['Tiempo trabajado', h, 'num', 'horas'], ['Cada hora se paga a', v.s * 1.5]], `Por ${n(v.d)} días te deben cerca de <strong>${$f(t)}</strong>.`); },
    claves: [/almuerzo|periodo de (toma de )?alimentos|hora de comer/], desdeTexto: h => ({ s: primero(h), d: h.dias })
  });

  T({
    id: 'bono-de-navidad', prioridad: 11, titulo: 'Calculadora del bono de Navidad', tituloCorto: 'Bono de Navidad', corto: 'Cuánto te toca según tu fecha y tu patrono.',
    desc: 'Calcula tu bono de Navidad de la empresa privada según tus horas, tu sueldo, tu fecha de contratación y el tamaño del patrono.',
    fuentes: [F.bono], ayuda: `Cuenta lo trabajado del 1 de octubre al 30 de septiembre. Contratados desde el ${CORTE}: 1,350 horas y 2% del sueldo, con tope de $600 (o $300 si el patrono tiene 20 empleados o menos). Antes de esa fecha: 700 horas y 6% de hasta $10,000 (3% si hay 15 empleados o menos). El primer año de los nuevos se paga la mitad.`,
    campos: [din('s', 'Sueldo ganado de octubre a septiembre', 24000), num('h', 'Horas trabajadas en ese período', 2080, 'horas'), op('e', 'Te contrataron', 'd', EPOCA), op('t', 'Empleados de la empresa', 'g', [['g', 'Más de 20'], ['m', 'Entre 16 y 20'], ['p', '15 o menos']]), siNo('y', '¿Es tu primer año ahí?', 'no'), op('r', '¿Te lo pagaron a tiempo?', 'si', [['si', 'Sí, o todavía no toca'], ['t', 'Tarde, menos de 6 meses'], ['m', 'Más de 6 meses tarde']])],
    calcular(v) { if (!(v.s > 0)) return falta(); const a = v.e === 'a', min = a ? 700 : 1350; if (!(v.h >= min)) return error(`Con esas horas no alcanzas el requisito: hacen falta ${n(min)} horas entre el 1 de octubre y el 30 de septiembre.`); let b = a ? Math.min(v.s, 10000) * (v.t === 'p' ? 0.03 : 0.06) : Math.min(v.s * 0.02, v.t === 'g' ? 600 : 300); if (!a && v.y === 'si') b /= 2; const m = { si: 0, t: 0.5, m: 1 }[v.r] * b, t = b + m; return salida('Tu bono de Navidad', t, [['Bono', b], m && ['Penalidad por pago tarde', m], ['Horas requeridas', min, 'num']], [`Te tocan <strong>${$f(t)}</strong> antes de descuentos. Se paga entre el 15 de noviembre y el 15 de diciembre.`, 'La empresa puede quedar exenta si no tuvo ganancias suficientes y lo pidió a tiempo al Departamento del Trabajo.']); },
    claves: [/bono/], desdeTexto: conS
  });

  T({
    id: 'vacaciones', prioridad: 14, titulo: 'Cuántas vacaciones acumulas', tituloCorto: 'Vacaciones', corto: 'Días por mes según tu antigüedad.',
    desc: 'Calcula los días de vacaciones que acumulas según tus años en la empresa y cuánto valen en dinero.',
    fuentes: [F.ley180, F.guias], ayuda: `Acumulas cada mes en que trabajas 130 horas o más. Contratados desde el ${CORTE}: medio día por mes el primer año, ¾ de día hasta los 5 años, un día hasta los 15 y 1¼ después. Antes de esa fecha: 1¼ por mes. En empresas de 12 empleados o menos puede ser medio día por mes.`,
    campos: [num('y', 'Años en la empresa', 3, 'años'), num('m', 'Meses con 130 horas o más', 12, 'meses'), op('e', 'Te contrataron', 'd', EPOCA), siNo('p', '¿La empresa tiene 12 empleados o menos?', 'no'), din('s', 'Pago por hora', 14)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe los meses trabajados.'); const k = v.p === 'si' ? 0.5 : v.e === 'a' ? 1.25 : v.y < 1 ? 0.5 : v.y < 5 ? 0.75 : v.y < 15 ? 1 : 1.25, d = k * v.m; return salida('Acumulas', d, [['Días por mes', k, 'num'], ['En horas', d * 8, 'num', 'horas'], ['Valen, antes de descuentos', d * 8 * pos(v.s)]], `En ${n(v.m)} meses acumulas <strong>${n(d)} días</strong>, que valen ${$f(d * 8 * pos(v.s))}.`, { f: 'num', u: 'días' }); },
    claves: [/vacacion/], desdeTexto: h => ({ y: h.anios, m: h.meses })
  });

  T({
    id: 'dias-por-enfermedad', prioridad: 18, titulo: 'Licencia por enfermedad: días que acumulas', tituloCorto: 'Días por enfermedad', corto: 'Un día por cada mes trabajado.',
    desc: 'Calcula los días por enfermedad que tienes acumulados y cuánto te pagan si faltas.',
    fuentes: [F.ley180, F.guias], ayuda: 'Se acumula un día por cada mes con 130 horas o más, hasta 15 días. Hay que avisar lo antes posible, y el patrono puede pedir certificado médico si faltas más de dos días. Lo que no usas se guarda para el año siguiente, hasta ese tope.',
    campos: [num('m', 'Meses con 130 horas o más', 12, 'meses'), num('u', 'Días que ya usaste', 3, 'días'), num('f', 'Días que vas a faltar', 2, 'días'), din('s', 'Pago por hora', 14)],
    calcular(v) { const t = Math.min(15, pos(v.m)), q = pos(t - pos(v.u)), p = Math.min(q, pos(v.f)); return salida('Días disponibles', q, [['Acumulados', t, 'num'], ['Días que te pagan', p, 'num'], ['Te pagan por esos días', p * 8 * pos(v.s)], pos(v.f) > q && ['Días sin paga', v.f - q, 'num']], v.f > q ? `Te quedan ${n(q)} días: <strong>${n(v.f - q)}</strong> de los que vas a faltar serían sin paga, salvo que uses vacaciones.` : `Te pagan los <strong>${n(p)} días</strong> completos.`, { f: 'num', u: 'días' }); },
    claves: [/enfermedad|\benfermo|sick/], desdeTexto: h => ({ m: h.meses, f: h.dias })
  });

  T({
    id: 'liquidacion', prioridad: 13, titulo: 'Qué te pagan al terminar un trabajo', tituloCorto: 'Liquidación al salir', corto: 'Días trabajados y vacaciones acumuladas.',
    desc: 'Calcula lo que te deben al renunciar o al terminar: días sin cobrar y vacaciones acumuladas.',
    fuentes: [F.ley180, F.guias], ayuda: 'Al terminar te pagan los días trabajados y las vacaciones acumuladas. Los días por enfermedad no se liquidan por ley, salvo que tu contrato lo diga. Si te despiden sin justa causa se suma la mesada. El bono de Navidad se paga en su fecha si cumpliste las horas.',
    campos: [din('s', 'Pago por hora', 15), num('d', 'Días trabajados sin cobrar', 5, 'días'), num('v', 'Días de vacaciones acumulados', 8, 'días')],
    calcular(v) { if (!(v.s > 0)) return falta(); const a = v.s * 8 * pos(v.d), b = v.s * 8 * pos(v.v), t = a + b; return salida('Te deben, antes de descuentos', t, [['Días trabajados', a], ['Vacaciones', b], ['Seguro Social y Medicare', t * 0.0765]], `Al salir te deben <strong>${$f(t)}</strong>, sin contar la mesada si fue un despido injustificado.`); },
    claves: [/liquidacion|renunci/], desdeTexto: h => ({ s: primero(h), d: h.dias })
  });

  T({
    id: 'mesada', prioridad: 11, titulo: 'Calculadora de mesada por despido', tituloCorto: 'Mesada (Ley 80)', corto: 'Lo que te toca si te botan sin justa causa.',
    desc: 'Calcula la mesada de la Ley 80 por despido sin justa causa, según tu fecha de contratación y tus años.',
    fuentes: [F.ley80, F.guias], ayuda: `Contratados desde el ${CORTE}: tres meses de sueldo y dos semanas por cada año completo, con tope de nueve meses, y un año para reclamar. Antes: dos meses y una semana por año (hasta 5 años), tres meses y dos semanas (de 5 a 15) o seis meses y tres semanas (más de 15), sin ese tope y con tres años para reclamar. No aplica si terminaste el período probatorio sin quedarte o si tu contrato era temporero.`,
    campos: [din('s', 'Sueldo por mes', 2400), dt('a', 'Empezaste a trabajar', '2019-03-01'), dt('b', 'Te despidieron', HOY)],
    calcular(v) { const a = parse(v.a), b = parse(v.b); if (!(v.s > 0)) return falta(); if (!a || !b || a >= b) return error('Revisa las fechas.'); const y = antiguedad(a, b).y, sem = v.s * 12 / 52, nuevo = a >= new Date(2017, 0, 26), [m, w] = nuevo ? [3, 2] : y < 5 ? [2, 1] : y < 15 ? [3, 2] : [6, 3], x = v.s * m, z = sem * w * y, t = nuevo ? Math.min(x + z, v.s * 9) : x + z; return salida('Tu mesada', t, [[`${m} meses de sueldo`, x], [`${w} semanas por ${y} años`, z], nuevo && x + z > t && ['Tope de nueve meses', v.s * 9], ['Equivale a', t / v.s, 'num', 'meses de sueldo'], ['Puedes reclamar hasta', fecha(new Date(b.getFullYear() + (nuevo ? 1 : 3), b.getMonth(), b.getDate())), 'texto']], `Si el despido fue sin justa causa te tocan cerca de <strong>${$f(t)}</strong>, además de tus vacaciones acumuladas. Hasta el monto que fija la ley, la mesada no paga contribución sobre ingresos.`); },
    claves: [/mesada|despid|despedid|ley 80|me botaron/], desdeTexto: conS
  });

  T({
    id: 'desempleo', prioridad: 13, titulo: 'Desempleo: cuánto y por cuánto tiempo', tituloCorto: 'Desempleo', corto: 'De $60 a $240 por semana.',
    desc: 'Calcula cuánto suma tu desempleo y cuánto te alcanza para cubrir los gastos del mes.',
    fuentes: [F.desempleo], ayuda: 'El beneficio va de 60 a 240 dólares por semana, hasta 26 semanas. El monto exacto lo pone el Departamento del Trabajo en tu determinación, según tus sueldos anteriores: escríbelo aquí. Hay que reclamar cada semana y buscar trabajo.',
    campos: [din('b', 'Beneficio por semana', 240), num('w', 'Semanas', 26, 'semanas'), din('g', 'Tus gastos por mes', 1600)],
    calcular(v) { const b = Math.min(240, Math.max(60, pos(v.b))), w = Math.min(26, entero(v.w)); if (!w) return error('Escribe las semanas.'); const m = b * 52 / 12, t = b * w; return salida('Recibes en total', t, [['Por semana', b], ['Promedio por mes', m], ['Semanas', w, 'num'], v.g > 0 && ['Te falta cada mes', pos(v.g - m)]], [`Son <strong>${$f(m)}</strong> por mes${v.g > 0 ? `, ${n(Math.min(100, m / v.g * 100), 0)}% de tus gastos` : ''}.`, b !== v.b ? 'Ajustamos el beneficio a los límites de la ley.' : '']); },
    claves: [/desempleo|sin trabajo/], desdeTexto: h => ({ b: primero(h) })
  });

  T({
    id: 'sinot', prioridad: 16, titulo: 'SINOT: cuánto te paga por incapacidad', tituloCorto: 'SINOT', corto: 'Si te enfermas fuera del trabajo.',
    desc: 'Calcula el beneficio semanal del SINOT cuando no puedes trabajar por una enfermedad o accidente fuera del empleo.',
    fuentes: [F.sinot], ayuda: 'Paga el 65% de tu sueldo semanal, entre 12 y 113 dólares por semana, hasta 26 semanas en un año. Es para enfermedades y accidentes que no tienen que ver con el trabajo. Si tu patrono tiene un plan privado, puede pagar más.',
    campos: [din('s', 'Sueldo por semana', 520), num('w', 'Semanas sin trabajar', 6, 'semanas')],
    calcular(v) { if (!(v.s > 0 && v.w > 0)) return error('Completa el sueldo y las semanas.'); const b = Math.max(12, Math.min(113, v.s * 0.65)), w = Math.min(26, v.w); return salida('Recibes por semana', b, [['Semanas que cubre', w, 'num'], ['Total', b * w], ['Dejas de ganar', v.s * v.w], ['Diferencia', v.s * v.w - b * w]], `En ${n(w)} semanas recibes <strong>${$f(b * w)}</strong>: cubre ${n(b * w / (v.s * v.w) * 100, 0)}% de tu sueldo. Usa primero tus días por enfermedad.`); },
    claves: [/sinot|incapacidad|incapacitad/], desdeTexto: conS
  });

  T({
    id: 'fondo-del-seguro', prioridad: 17, titulo: 'Fondo del Seguro del Estado: dieta semanal', tituloCorto: 'Fondo del Seguro', corto: 'Si te lastimas en el trabajo.',
    desc: 'Estima la dieta que paga el Fondo cuando un accidente o enfermedad del trabajo te obliga a descansar.',
    fuentes: [F.fondo], ayuda: 'Mientras no puedas trabajar, el Fondo paga dos tercios de tu sueldo, entre 30 y 100 dólares por semana, por un máximo de 312 semanas. El tratamiento médico va aparte y no tiene costo para ti. Son los límites del texto de la ley: confirma tu caso en el Fondo.',
    campos: [din('s', 'Sueldo por semana', 520), num('w', 'Semanas de descanso', 8, 'semanas')],
    calcular(v) { if (!(v.s > 0 && v.w > 0)) return error('Completa el sueldo y las semanas.'); const b = Math.max(30, Math.min(100, v.s * 2 / 3)), w = Math.min(312, v.w); return salida('Dieta por semana', b, [['Total del período', b * w], ['Tu sueldo en ese tiempo', v.s * w], ['Diferencia', v.s * w - b * w]], `Recibirías <strong>${$f(b)}</strong> por semana. Tu patrono tiene que guardarte el puesto por 12 meses desde el accidente, con algunas condiciones.`); },
    claves: [/\bfondo del seguro|cfse|accidente.*trabajo/], desdeTexto: conS
  });

  T({
    id: 'maternidad', prioridad: 14, titulo: 'Licencia de maternidad: fechas y paga', tituloCorto: 'Maternidad', corto: 'Ocho semanas con sueldo completo.',
    desc: 'Calcula las fechas de tu licencia de maternidad y cuánto te paga el patrono.',
    fuentes: [F.mujer, F.guias], ayuda: 'Son ocho semanas con sueldo completo: cuatro antes y cuatro después del parto. Puedes trabajar hasta una semana antes, con permiso médico, y pasar el resto para después. Por adopción de un menor de hasta 5 años también son ocho semanas; de 6 o más, cinco.',
    campos: [dt('p', 'Fecha probable de parto', '2027-05-20'), op('a', 'Semanas antes del parto', '1', [['4', '4 semanas'], ['3', '3 semanas'], ['2', '2 semanas'], ['1', '1 semana, con certificado médico']]), din('s', 'Sueldo por semana', 520)],
    calcular(v) { const p = parse(v.p); if (!p) return error('Escribe la fecha de parto.'); const a = +v.a, i = mas(p, -a * 7), r = mas(p, (8 - a) * 7); return salida('Vuelves al trabajo', fecha(r), [['Empieza la licencia', fecha(i), 'texto'], ['Semanas después del parto', 8 - a, 'num'], v.s > 0 && ['Te pagan en total', v.s * 8]], `Tu licencia va del <strong>${fecha(i)}</strong> al ${fecha(mas(r, -1))}. El sueldo se paga completo al empezar la licencia.`, { f: 'texto' }); },
    claves: [/maternidad|embaraz|parto/], desdeTexto: conS
  });

  T({
    id: 'lactancia', prioridad: 21, titulo: 'Tiempo de lactancia en el trabajo', tituloCorto: 'Lactancia', corto: 'Una hora diaria pagada.',
    desc: 'Calcula cuánto tiempo pagado te toca para lactar o extraerte leche en el trabajo.',
    fuentes: [F.mujer, F.guias], ayuda: 'En jornada completa es una hora por día, que se puede partir en dos de 30 minutos o tres de 20, durante 12 meses desde que regresas. En jornada parcial de más de cuatro horas son 30 minutos por cada cuatro horas seguidas.',
    campos: [num('h', 'Horas de trabajo por día', 8, 'horas'), num('d', 'Días por semana', 5, 'días'), din('s', 'Pago por hora', 13)],
    calcular(v) { if (!(v.h > 0 && v.d > 0)) return error('Completa las horas y los días.'); const m = v.h >= 7.5 ? 60 : v.h > 4 ? 30 * Math.floor(v.h / 4) : 0; return salida('Tiempo por día', m, [['Por semana', m * v.d / 60, 'num', 'horas'], ['En 12 meses', m * v.d * 52 / 60, 'num', 'horas'], ['Vale en el año', m * v.d * 52 / 60 * pos(v.s)]], m ? `Tienes <strong>${m} minutos</strong> pagados por día, en un lugar privado que no sea el baño.` : 'Con cuatro horas o menos la ley no fija un tiempo pagado. Pregunta en tu trabajo.', { f: 'num', u: 'minutos' }); },
    claves: [/lactan|extraer.*leche/], desdeTexto: h => ({ h: h.horas })
  });

  T({
    id: 'dos-trabajos', prioridad: 17, titulo: 'Dos trabajos: cuánto te queda y qué debes', tituloCorto: 'Dos trabajos', corto: 'Evita la sorpresa en la planilla.',
    desc: 'Con dos sueldos cada patrono te retiene de menos. Mira cuánto podrías deber en abril.',
    fuentes: [F.tasas, F.neto], ayuda: 'Cada patrono calcula la retención como si su sueldo fuera el único, y descuenta la exención personal dos veces. Al sumar los dos en la planilla puedes subir de tramo y deber dinero. Puedes pedir en uno que te retengan más.',
    campos: [din('a', 'Sueldo del primer trabajo, por mes', 2200), din('b', 'Sueldo del segundo, por mes', 1200), num('h', 'Dependientes', 0)],
    calcular(v) { if (!(v.a > 0 && v.b > 0)) return error('Escribe los dos sueldos.'); const A = v.a * 12, B = v.b * 12, x = cheque(A, { dep: v.h }), y = cheque(B, {}), t = cheque(A + B, { dep: v.h }), d = t.contrib - x.contrib - y.contrib; return salida('Podrías deber en la planilla', pos(d), [['Contribución de los dos juntos', t.contrib], ['Retienen entre los dos', x.contrib + y.contrib], ['Te queda por mes, de verdad', t.neto / 12]], d > 0 ? `Aparta <strong>${$f(d / 12)}</strong> por mes o pide que te retengan esa cantidad adicional.` : 'La retención de los dos alcanza.'); },
    claves: [/dos (trabajos|empleos)|segundo (trabajo|empleo)|part.?time.*(otro|ademas)/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });

  T({
    id: 'aumento-de-sueldo', prioridad: 16, titulo: 'Cuánto te queda de un aumento', tituloCorto: 'Aumento de sueldo', corto: 'Después de descuentos y de la inflación.',
    desc: 'Mira cuánto sube tu cheque con un aumento y si le gana a la inflación.',
    fuentes: [F.tasas, F.inflacion], ayuda: `Comparamos lo que te queda antes y después. La inflación en Puerto Rico fue de ${n(D.inflacion)}% en el año hasta noviembre de 2026: un aumento menor te deja comprando menos.`,
    campos: [din('s', 'Sueldo actual por mes', 2500), pct('p', 'Aumento', 5)],
    calcular(v) { if (!(v.s > 0)) return falta(); const a = cheque(v.s * 12), N = v.s * (1 + pos(v.p) / 100), b = cheque(N * 12), x = (b.neto - a.neto) / 12, g = pos(v.p) - D.inflacion; return salida('Recibes de más por mes', x, [['Sueldo nuevo', N], ['Aumento bruto', N - v.s], ['Se va en descuentos', N - v.s - x], ['Contra la inflación', g, 'pct']], `De ${$f(N - v.s)} de aumento te quedan <strong>${$f(x)}</strong>. ${g >= 0 ? 'Le gana a la inflación.' : 'No alcanza a la inflación del último año.'}`); },
    claves: [/aumento/], desdeTexto: h => ({ s: primero(h), p: h.pct })
  });

  T({
    id: 'jovenes-sin-contribucion', prioridad: 15, titulo: 'Jóvenes de 16 a 26: sueldo sin contribución', tituloCorto: 'Exención para jóvenes', corto: 'Los primeros $40,000 no pagan.',
    desc: 'Calcula cuánto te ahorras con la exención de contribución para jóvenes de 16 a 26 años.',
    fuentes: [F.planilla, F.neto], ayuda: `Los primeros ${$f(D.exentoJoven)} de sueldo al año no pagan contribución sobre ingresos si tienes entre 16 y 26 años. Seguro Social y Medicare se pagan igual. Si ganas más, solo paga la parte que pasa.`,
    campos: [din('s', 'Sueldo por año', 28000), num('e', 'Edad', 22, 'años')],
    calcular(v) { if (!(v.s > 0)) return falta(); if (!(v.e >= 16 && v.e <= 26)) return error('La exención es para quienes tienen entre 16 y 26 años.'); const a = cheque(v.s), b = cheque(v.s, { joven: 1 }), x = a.contrib - b.contrib; return salida('Te ahorras en el año', x, [['Contribución sin la exención', a.contrib], ['Contribución con la exención', b.contrib], ['Te queda por mes', b.neto / 12], ['Años que te quedan de exención', 27 - v.e, 'num']], [`Te ahorras <strong>${$f(x)}</strong> este año.`, 'Avísale a tu patrono en el formulario 499 R-4 para que no te retenga de más. Si ya te retuvo, lo recuperas con la planilla.']); },
    claves: [/joven|26 anos|menor(es)? de 26/], desdeTexto: conS
  });

  T({
    id: 'comparar-ofertas', prioridad: 16, titulo: 'Comparar dos ofertas de trabajo', tituloCorto: 'Comparar trabajos', corto: 'Con plan médico, gasolina y peajes.',
    desc: 'Compara dos trabajos por lo que de verdad te queda: sueldo neto, plan médico y lo que gastas en llegar.',
    fuentes: [F.neto, F.tasas], ayuda: 'El sueldo más alto no siempre gana. Restamos los descuentos, lo que pagas de plan médico y el costo de ir y venir cada mes.',
    campos: [din('a', 'Oferta A: sueldo por año', 32000), din('ga', 'Oferta A: plan médico y transporte por mes', 180), din('b', 'Oferta B: sueldo por año', 36000), din('gb', 'Oferta B: plan médico y transporte por mes', 420)],
    calcular(v) { if (!(v.a > 0 && v.b > 0)) return error('Escribe los dos sueldos.'); const x = cheque(v.a).neto / 12 - pos(v.ga), y = cheque(v.b).neto / 12 - pos(v.gb), d = Math.abs(x - y); return salida(`Conviene la oferta ${x >= y ? 'A' : 'B'} por`, d, [['Te queda por mes con A', x], ['Te queda por mes con B', y], ['Diferencia en el año', d * 12]], d < 15 ? 'Son casi iguales: decide por horario, beneficios y crecimiento.' : `La oferta <strong>${x >= y ? 'A' : 'B'}</strong> te deja ${$f(d)} más por mes.`); },
    claves: [/(dos|comparar).*(ofertas|trabajos)|oferta de (trabajo|empleo)/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });
})();
