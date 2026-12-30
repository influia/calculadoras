/* Panamá: salario, décimo, vacaciones, licencias y terminación del contrato */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pa.util;
  const { $f, n, D, F, entero, pos, rentaEmpleado, neto, decimoNeto, patronal, HORAS, SEM, valorHora, parse, mas, dias, fecha, antiguedad, partida, pendientes, semanas, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'trabajo' }, d));
  const conS = h => ({ s: primero(h) }), sinSueldo = () => error('Escribe tu salario.');
  const FIN = '2027-01-31', INI = '2021-03-15';
  const JOR = Object.entries(HORAS).map(([k, x]) => [k, x[0]]), jornada = () => op('j', 'Tu jornada', 'd', JOR);
  const REG = [['1', 'Región 1'], ['2', 'Región 2']], REG1 = 'Son región 1 los distritos de Panamá, San Miguelito, Colón, La Chorrera, Arraiján, Capira, Chame, San Carlos, Chepo, Taboga, David, Santiago, Chitré, Penonomé, Aguadulce, Antón, Natá, Las Tablas, Boquete, Bugaba, Barú, Changuinola y Bocas del Toro, entre otros. El resto es región 2.';

  T({
    id: 'salario-neto', prioridad: 9, titulo: 'Calculadora de salario neto', tituloCorto: 'Salario neto', corto: 'Menos Seguro Social, educativo y renta.',
    desc: 'Calcula cuánto recibes por mes y por quincena después del Seguro Social, el seguro educativo y el impuesto sobre la renta.',
    fuentes: [F.css, F.planilla], ayuda: 'El trabajador paga 9.75% a la Caja de Seguro Social y 1.25% de seguro educativo. El impuesto sobre la renta se calcula con trece salarios, porque el décimo cuenta: hasta B/. 11,000 al año no pagas, desde ahí hasta B/. 50,000 pagas 15% del excedente y después 25%. La empresa lo reparte en trece partes.',
    campos: [din('s', 'Salario por mes', 1200), din('o', 'Otros descuentos por mes', 0)],
    calcular(v) {
      if (!(v.s > 0)) return sinSueldo(); const r = neto(v.s), t = r.x - pos(v.o);
      return salida('Recibes por mes', t, [['Por quincena', t / 2], ['Seguro Social (9.75%)', 0 - r.css], ['Seguro educativo (1.25%)', 0 - r.edu], ['Impuesto sobre la renta', 0 - r.isr], pos(v.o) && ['Otros descuentos', 0 - v.o]], [`De ${$f(v.s)} te llegan <strong>${$f(t)}</strong>.`, r.isr ? '' : 'Con ese salario no te toca pagar impuesto sobre la renta.'], { barra: [['Recibes', pos(t), COR.a], ['Seguro Social', r.css, COR.d], ['Educativo', r.edu, COR.c], ['Renta', r.isr, COR.b]] });
    },
    claves: [/(salario|sueldo) (neto|liquido)|cuanto (me queda|recibo|cobro)|seguro educativo/], desdeTexto: conS
  });

  T({
    id: 'salario-bruto', prioridad: 14, titulo: 'De salario neto a salario bruto', tituloCorto: 'Salario bruto', corto: 'Cuánto pedir para recibir lo que quieres.',
    desc: 'Pon lo que quieres recibir en tu cuenta y mira qué salario bruto tienes que negociar.',
    fuentes: [F.css, F.planilla], ayuda: 'Busca el salario que, menos el 11% de seguros y la renta del mes, da lo que pides. No cuenta deducciones personales como los intereses de la hipoteca, que recuperas al declarar.',
    campos: [din('s', 'Quieres recibir por mes', 1200)],
    calcular(v) { if (!(v.s > 0)) return sinSueldo(); let a = v.s, b = v.s * 3; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (neto(m).x < v.s) a = m; else b = m; } const r = neto(b); return salida('Salario bruto a pedir', b, [['Seguro Social y educativo', r.css + r.edu], ['Impuesto sobre la renta', r.isr], ['Le cuesta a la empresa, con su cuota', b * (1 + (patronal() + D.educativoEmpresa + D.riesgos) / 100)]], `Para recibir ${$f(v.s)} necesitas un salario de <strong>${$f(b)}</strong>.`); },
    claves: [/bruto/], desdeTexto: conS
  });

  T({
    id: 'salario-minimo', prioridad: 8, titulo: 'Salario mínimo en Panamá 2026 y 2027', tituloCorto: 'Salario mínimo', corto: 'Por hora y por mes, según tu actividad.',
    desc: 'Mira el salario mínimo por hora y por mes según tu actividad, el tamaño de la empresa y la región donde trabajas.',
    fuentes: [F.minimo, F.minimoEY, F.minimoAct], ayuda: `En Panamá no hay un solo mínimo: cambia por actividad, tamaño de la empresa y región. Estas tasas rigen desde el 16 de enero de 2026 (Decreto Ejecutivo 13) y la ley manda revisarlas cada dos años. El mes se calcula con 48 horas por semana y 4.33 semanas. ${REG1} El decreto tiene más actividades de las que ves aquí.`,
    campos: [op('a', 'Actividad', 'comG', Object.entries(D.minimo).map(([k, x]) => [k, x[0]])), op('r', 'Región', '1', REG), num('h', 'Horas por semana', 48, 'horas'), din('s', 'Lo que ganas por mes (vacío: solo ver el mínimo)', '')],
    calcular(v) { const x = D.minimo[v.a], h = Math.min(48, pos(v.h)), t = x[+v.r]; if (!h) return error('Escribe las horas.'); const m = t * h * SEM, r = neto(m).x; return salida('Mínimo por hora', t, [['Por mes', m], ['Por quincena', m / 2], ['Por día de 8 horas', t * 8], ['Recibes por mes, menos seguros', r], v.s > 0 && [v.s >= m - 0.5 ? 'Ganas sobre el mínimo' : 'Te faltan por mes', Math.abs(v.s - m)]], [`${x[0]}: el mínimo es <strong>${$f(t)}</strong> por hora, unos ${$f(m)} al mes.`, v.s > 0 && v.s < m - 0.5 ? 'Tu salario está por debajo. Puedes reclamar en el Ministerio de Trabajo (MITRADEL).' : '']); },
    claves: [/(salario|sueldo) minimo|minimo.*(hora|mes)/], desdeTexto: h => ({ a: /restaurant/.test(h.texto) ? 'resG' : /hotel/.test(h.texto) ? 'hotG' : /construc/.test(h.texto) ? 'con' : /banco|financier/.test(h.texto) ? 'fin' : /supermercado/.test(h.texto) ? 'sup' : undefined, h: h.horas })
  });

  T({
    id: 'valor-hora', prioridad: 12, titulo: 'Cuánto vale tu hora de trabajo', tituloCorto: 'Valor de tu hora', corto: 'Según tu salario y tu jornada.',
    desc: 'Pasa tu salario mensual a valor por hora, por día y por semana para revisar horas extra, atrasos y ausencias.',
    fuentes: [F.extras, F.prestaciones], ayuda: 'El salario de la semana es el del mes dividido entre 4.33. La hora sale de dividir esa semana entre las horas de tu jornada: 48 la diurna, 45 la mixta y 42 la nocturna. Algunas empresas dividen el mes entre 30 días y el día entre 8 horas: da algo menos.',
    campos: [din('s', 'Salario por mes', 800), jornada()],
    calcular(v) { if (!(v.s > 0)) return sinSueldo(); const h = valorHora(v.s, v.j); return salida('Tu hora vale', h, [['Tu día', h * HORAS[v.j][2]], ['Tu semana', v.s / SEM], ['Hora extra de día (25%)', h * 1.25], ['Hora extra de noche (50%)', h * 1.5]], `Cada hora común vale <strong>${$f(h)}</strong>.`); },
    claves: [/valor.*hora|cuanto vale.*hora|por hora/], desdeTexto: conS
  });

  T({
    id: 'horas-extra', prioridad: 11, titulo: 'Calculadora de horas extra en Panamá', tituloCorto: 'Horas extra', corto: 'Recargo de 25%, 50% o 75%.',
    desc: 'Calcula cuánto te deben pagar por tus horas extra de día y de noche según tu salario y tu jornada.',
    fuentes: [F.extras, F.codigo], ayuda: 'La hora extra de día (6 a. m. a 6 p. m.) lleva 25% de recargo. La de noche, o la que alarga una jornada mixta que empezó de día, 50%. La que alarga una jornada nocturna, o una mixta que empezó de noche, 75%. El límite son 3 horas por día y 9 por semana: lo que pasa de ahí lleva 75% más sobre el recargo que ya tenía.',
    campos: [din('s', 'Salario por mes', 800), jornada(), num('a', 'Horas al 25%', 8, 'horas'), num('b', 'Horas al 50%', 4, 'horas'), num('c', 'Horas al 75%', 0, 'horas')],
    calcular(v) { if (!(v.s > 0)) return sinSueldo(); const h = valorHora(v.s, v.j), a = pos(v.a) * h * 1.25, b = pos(v.b) * h * 1.5, c = pos(v.c) * h * 1.75, t = a + b + c, q = pos(v.a) + pos(v.b) + pos(v.c); return salida('Horas extra', t, [['Tu hora común', h], ['Al 25%', a], ['Al 50%', b], pos(v.c) && ['Al 75%', c], ['Menos seguros (11%)', t * 0.89], ['Suman a tu próximo décimo', t / 12]], [`Te deben pagar <strong>${$f(t)}</strong> más.`, q > 39 ? 'Si son de un solo mes, pasan de 9 por semana: las que exceden el límite se pagan todavía más caras.' : '']); },
    claves: [/horas? extra|sobretiempo/], desdeTexto: h => ({ s: primero(h), a: h.horas })
  });

  T({
    id: 'domingo-trabajado', prioridad: 18, titulo: 'Trabajar un domingo o tu día libre', tituloCorto: 'Domingo trabajado', corto: '50% más y otro día de descanso.',
    desc: 'Calcula cuánto te corresponde si trabajas un domingo o tu día de descanso de la semana.',
    fuentes: [F.codigo, F.prestaciones], ayuda: 'El trabajo en domingo o en tu día de descanso se paga con 50% de recargo sobre la jornada común. Además te toca otro día de descanso en la misma semana. Si también trabajas ese día compensatorio, hay otro 50%.',
    campos: [din('s', 'Salario por mes', 800), jornada(), num('h', 'Horas trabajadas', 8, 'horas'), siNo('c', '¿Trabajaste también el día compensatorio?')],
    calcular(v) { if (!(v.s > 0 && v.h > 0)) return error('Completa el salario y las horas.'); const h = valorHora(v.s, v.j), a = h * v.h * 1.5, b = v.c === 'si' ? h * v.h * 1.5 : 0; return salida('Te corresponde', a + b, [['Hora con recargo', h * 1.5], ['Por el domingo', a], b && ['Por el día compensatorio', b]], [`Por ${n(v.h)} horas corresponden <strong>${$f(a + b)}</strong>.`, v.c === 'si' ? '' : 'Además te deben un día de descanso esa semana.']); },
    claves: [/(trabaj|pag).*domingo|domingo trabajado|dia libre/], desdeTexto: h => ({ s: primero(h), h: h.horas })
  });

  T({
    id: 'feriado-trabajado', prioridad: 17, titulo: 'Cuánto te pagan por trabajar un feriado', tituloCorto: 'Feriado trabajado', corto: '150% de recargo y un día libre.',
    desc: 'Calcula cuánto te deben pagar si trabajas un día de fiesta o de duelo nacional en Panamá.',
    fuentes: [F.extras, F.codigo], ayuda: 'El trabajo en día de fiesta o duelo nacional se paga con 150% de recargo: en total, dos veces y media la hora común. Además te toca un día de descanso compensatorio. Si ganas por mes, el día común ya está dentro de tu salario y lo que ves de más es el recargo.',
    campos: [din('s', 'Salario por mes', 800), jornada(), num('h', 'Horas trabajadas', 8, 'horas')],
    calcular(v) { if (!(v.s > 0 && v.h > 0)) return error('Completa el salario y las horas.'); const h = valorHora(v.s, v.j), t = h * v.h * 2.5; return salida('Te corresponde por ese día', t, [['Tu hora común', h], ['Hora en feriado', h * 2.5], ['De eso, recargo', h * v.h * 1.5]], `Por ${n(v.h)} horas corresponden <strong>${$f(t)}</strong>, y un día libre después.`); },
    claves: [/(trabaj|pag).*feriado|feriado trabajado|dia de fiesta/], desdeTexto: h => ({ s: primero(h), h: h.horas })
  });

  T({
    id: 'recargo-jornada-nocturna', prioridad: 20, titulo: 'Jornada nocturna y mixta: horas y pago', tituloCorto: 'Jornada nocturna', corto: 'Por qué tu hora de noche vale más.',
    desc: 'Mira cuántas horas tiene la jornada diurna, mixta y nocturna, y cuánto vale tu hora en cada una con el mismo salario.',
    fuentes: [F.extras, F.codigo], ayuda: 'La jornada diurna es de 8 horas por día y 48 por semana; la mixta, de 7 horas y media y 45, y la nocturna, de 7 y 42. Las tres se pagan como 8 horas de día: por eso cada hora de noche vale más. La jornada es nocturna si tiene más de tres horas entre las 6 p. m. y las 6 a. m.',
    campos: [din('s', 'Salario por mes', 800)],
    calcular(v) { if (!(v.s > 0)) return sinSueldo(); const [a, b, c] = ['d', 'm', 'n'].map(j => valorHora(v.s, j)); return salida('Tu hora de noche', c, [['Hora en jornada diurna', a], ['Hora en jornada mixta', b], ['Diferencia de la nocturna', (c / a - 1) * 100, 'pct'], ['Horas por semana de noche', 42, 'num', 'horas']], `Con el mismo salario, de noche cada hora vale <strong>${$f(c)}</strong> y de día ${$f(a)}.`); },
    claves: [/noctur|de noche|jornada mixta/], desdeTexto: conS
  });

  T({
    id: 'decimo-tercer-mes', prioridad: 13, titulo: 'Calculadora del décimo tercer mes', tituloCorto: 'Décimo tercer mes', corto: 'Cada partida y lo que recibes.',
    desc: 'Calcula cuánto te toca en cada partida del décimo tercer mes y cuánto recibes después del Seguro Social y la renta.',
    fuentes: [F.decimo, F.decimoAl], ayuda: 'Se suma todo lo que ganaste en los cuatro meses de la partida (salario, horas extra, comisiones, vacaciones) y se divide entre 12. Se paga el 15 de abril (por lo ganado del 16 de diciembre al 15 de abril), el 15 de agosto y el 15 de diciembre. Al décimo le descuentan 7.25% de Seguro Social y, si te toca, la renta. No paga seguro educativo.',
    campos: [din('s', 'Salario por mes', 900), din('x', 'Horas extra y comisiones de los 4 meses', 0), num('k', 'Meses trabajados en la partida', 4, 'meses')],
    calcular(v) { if (!(v.s > 0)) return sinSueldo(); const k = Math.min(4, pos(v.k)), d = (v.s * k + pos(v.x)) / 12, c = d * D.cssDecimo / 100, r = rentaEmpleado(v.s).mes * d / v.s; return salida('Tu partida del décimo', d, [['Seguro Social (7.25%)', 0 - c], ['Impuesto sobre la renta', 0 - r], ['Recibes', d - c - r], ['Las tres partidas del año, iguales', d * 3]], `Te tocan <strong>${$f(d)}</strong> y recibes ${$f(d - c - r)}.`, { barra: [['Recibes', d - c - r, COR.a], ['Seguro Social', c, COR.d], ['Renta', r, COR.b]] }); },
    claves: [/decimo|xiii|aguinaldo/], desdeTexto: h => ({ s: h.montos.find(x => x > 20), k: h.meses })
  });

  T({
    id: 'proxima-partida-decimo', prioridad: 15, titulo: 'Cuándo pagan el décimo y cuánto llevas ganado', tituloCorto: 'Próxima partida', corto: 'Fecha y monto acumulado a hoy.',
    desc: 'Mira cuándo se paga la próxima partida del décimo tercer mes y cuánto llevas acumulado según tu salario.',
    fuentes: [F.decimoAl], ayuda: 'Las tres partidas vencen el 15 de abril, el 15 de agosto y el 15 de diciembre. Si te vas antes, te pagan la parte acumulada en la liquidación.',
    campos: [din('s', 'Salario por mes', 900), dt('a', 'Fecha de ingreso', '2026-06-01')],
    calcular(v) { const a = parse(v.a), h = new Date(); h.setHours(0, 0, 0, 0); if (!(v.s > 0 && a)) return error('Completa el salario y la fecha.'); if (a > h) return error('La fecha de ingreso tiene que ser anterior a hoy.'); const p = partida(h), i = p.i > a ? p.i : a, t = v.s * dias(i, p.h) / 365, y = v.s * (dias(i, h) + 1) / 365; return salida('Se paga hasta el', fecha(p.h), [['Faltan', dias(h, p.h), 'num', 'días'], ['Llevas acumulado', y], ['Partida completa aproximada', t], ['Cuenta lo ganado desde', fecha(i), 'texto']], `La próxima partida vence el <strong>${fecha(p.h)}</strong>.`, { f: 'texto' }); },
    claves: [/cuando.*decimo|fecha.*decimo|proxima partida/], desdeTexto: conS
  });

  T({
    id: 'vacaciones', prioridad: 10, titulo: 'Calculadora de vacaciones en Panamá', tituloCorto: 'Vacaciones', corto: '30 días por cada 11 meses.',
    desc: 'Calcula cuántos días de vacaciones ganaste y cuánto te tienen que pagar, completas o proporcionales.',
    fuentes: [F.prestaciones, F.codigo], ayuda: 'Ganas un día por cada once trabajados: 30 días por cada 11 meses seguidos. Se paga un mes de salario, o el promedio de los últimos 11 meses si es más alto, por horas extra o comisiones. El pago tiene que llegar tres días antes de salir. Se descuentan los seguros.',
    campos: [din('s', 'Salario por mes', 900), din('x', 'Horas extra y comisiones, promedio por mes', 0), dt('a', 'Trabajas desde, o última vez que tomaste vacaciones', '2026-02-01'), dt('b', 'Calcular al', FIN)],
    calcular(v) { const a = parse(v.a), b = parse(v.b); if (!(v.s > 0)) return sinSueldo(); if (!a || !b || b <= a) return error('Revisa las fechas.'); const q = dias(a, b), k = q / 365 * 12 / 11 * 30, m = v.s + pos(v.x), t = m * k / 30; return salida('Días ganados', k, [['Pago de esos días', t], ['Menos seguros (11%)', t * 0.89], ['Días trabajados', q, 'num'], ['Completas (30 días)', fecha(new Date(a.getFullYear(), a.getMonth() + 11, a.getDate())), 'texto']], [`Ganaste <strong>${n(k, 1)} días</strong>, que valen ${$f(t)}.`, k > 60 ? 'Tienes más de dos períodos juntos: la ley limita cuánto se puede acumular. Pide fecha por escrito.' : ''], { f: 'num', u: 'días' }); },
    claves: [/vacacion/], desdeTexto: conS
  });

  T({
    id: 'salario-anual', prioridad: 16, titulo: 'Cuánto ganas en un año', tituloCorto: 'Salario anual', corto: 'Doce meses más el décimo.',
    desc: 'Suma los doce salarios y las tres partidas del décimo, con sus descuentos, para saber cuánto recibes de verdad en el año.',
    fuentes: [F.css, F.planilla], ayuda: 'En Panamá el año tiene trece salarios: doce meses y el décimo en tres partes. Al salario se le resta 11% de seguros y la renta; al décimo, 7.25% y la renta.',
    campos: [din('s', 'Salario por mes', 1000)],
    calcular(v) { if (!(v.s > 0)) return sinSueldo(); const a = neto(v.s).x * 12, d = decimoNeto(v.s).x, t = a + d; return salida('Recibes en el año', t, [['Doce meses', a], ['El décimo', d], ['Promedio por mes', t / 12], ['Antes de descuentos', v.s * 13], ['Renta del año', rentaEmpleado(v.s).x]], `En el año recibes <strong>${$f(t)}</strong>, unos ${$f(t / 12)} por mes.`, { barra: [['Meses', a, COR.a], ['Décimo', d, COR.c], ['Descuentos', v.s * 13 - t, COR.b]] }); },
    claves: [/(salario|sueldo|gano|ganas).*(anual|al ano|en un ano)/], desdeTexto: conS
  });

  T({
    id: 'dias-trabajados', prioridad: 21, titulo: 'Pago de una quincena o un mes incompleto', tituloCorto: 'Días trabajados', corto: 'Cuando entras, sales o faltas.',
    desc: 'Calcula cuánto te pagan si trabajaste solo una parte de la quincena o del mes.',
    fuentes: [F.codigo, F.css], ayuda: 'El mes se cuenta de 30 días, con los descansos incluidos. Se multiplica el valor del día por los días que corresponden.',
    campos: [din('s', 'Salario por mes', 800), num('d', 'Días a pagar', 9, 'días')],
    calcular(v) { if (!(v.s > 0)) return sinSueldo(); const d = Math.min(30, pos(v.d)), t = v.s * d / 30; return salida('Te pagan', t, [['Valor del día', v.s / 30], ['Menos seguros (11%)', t * 0.89]], `Por ${n(d)} días corresponden <strong>${$f(t)}</strong>.`); },
    claves: [/dias trabajados|quincena|mes incompleto/], desdeTexto: h => ({ s: primero(h), d: h.dias })
  });

  const fechas = v => { const a = parse(v.a), b = parse(v.b); return a && b && b > a ? { a, b } : null; };
  const COMUN = 'Las vacaciones son la onceava parte de lo ganado desde tu último aniversario y el décimo, la doceava de lo ganado en la partida en curso. La prima de antigüedad es una semana de salario por año, para contratos por tiempo indefinido. De las vacaciones te descuentan 9.75% y del décimo 7.25%.';
  T({
    id: 'despido', prioridad: 12, titulo: 'Calculadora de despido injustificado en Panamá', tituloCorto: 'Despido injustificado', corto: 'Indemnización, prima y lo pendiente.',
    desc: 'Calcula tu liquidación si te despiden sin causa: indemnización, prima de antigüedad, vacaciones, décimo y días trabajados.',
    fuentes: [F.prestaciones, F.descuentos, F.codigo], ayuda: `La indemnización es de 3.4 semanas de salario por año en los primeros diez años, y una semana más por cada año siguiente (artículo 225). La fracción de año se cuenta en proporción. En algunos casos, como tener menos de dos años en la empresa, se puede terminar el contrato con 30 días de preaviso o pagándolos. ${COMUN}`,
    campos: [din('s', 'Salario por mes', 850), dt('a', 'Fecha de ingreso', INI), dt('b', 'Fecha de salida', FIN), siNo('p', '¿Te deben el preaviso de 30 días?')],
    calcular(v) {
      const f = fechas(v); if (!(v.s > 0)) return sinSueldo(); if (!f) return error('Revisa las fechas.'); const p = pendientes(v.s, f.a, f.b), w = semanas(p.an.t), i = p.sem * w, pr = v.p === 'si' ? v.s : 0, t = i + pr + p.prima + p.vac + p.dec + p.sueldo;
      return salida('Liquidación aproximada', t, [[`Indemnización, ${n(w, 1)} semanas`, i], ['Prima de antigüedad', p.prima], pr && ['Preaviso', pr], ['Vacaciones proporcionales', p.vac], ['Décimo proporcional', p.dec], ['Salario del mes', p.sueldo]], [`Te corresponden cerca de <strong>${$f(t)}</strong> antes de descuentos.`, 'Si te quedaban vacaciones de otros años, súmalas aparte. Tienes un plazo corto para reclamar: consulta pronto en el MITRADEL.'], { barra: [['Indemnización', i + pr, COR.b], ['Prima', p.prima, COR.c], ['Pendientes', p.vac + p.dec + p.sueldo, COR.a]] });
    },
    claves: [/desp(ido|idieron|iden|edir)|indemniza|me botaron|liquidacion|prestaciones/], desdeTexto: conS
  });

  T({
    id: 'renuncia', prioridad: 11, titulo: 'Liquidación por renuncia en Panamá', tituloCorto: 'Renuncia', corto: 'Prima, vacaciones y décimo.',
    desc: 'Calcula cuánto te tienen que pagar si renuncias: prima de antigüedad, vacaciones, décimo proporcional y días trabajados.',
    fuentes: [F.prestaciones, F.descuentos], ayuda: `Hay que avisar por escrito con 15 días, o dos meses si eres técnico. Si no avisas, te pueden descontar una semana de salario. ${COMUN}`,
    campos: [din('s', 'Salario por mes', 850), dt('a', 'Fecha de ingreso', INI), dt('b', 'Fecha de salida', FIN), siNo('i', '¿Contrato por tiempo indefinido?', 'si'), siNo('p', '¿Avisaste con 15 días?', 'si')],
    calcular(v) {
      const f = fechas(v); if (!(v.s > 0)) return sinSueldo(); if (!f) return error('Revisa las fechas.'); const p = pendientes(v.s, f.a, f.b, v.i === 'si'), m = v.p === 'si' ? 0 : p.sem, t = p.prima + p.vac + p.dec + p.sueldo - m;
      return salida('Liquidación aproximada', t, [p.prima && ['Prima de antigüedad', p.prima], ['Vacaciones proporcionales', p.vac], ['Décimo proporcional', p.dec], ['Salario del mes', p.sueldo], m && ['Descuento por no avisar', 0 - m], ['Seguro Social de vacaciones y décimo', 0 - p.vac * 0.0975 - p.dec * 0.0725]], [`Te corresponden cerca de <strong>${$f(t)}</strong> antes de descuentos.`, 'Si te quedaban vacaciones de otros años, súmalas aparte.']);
    },
    claves: [/renunci/], desdeTexto: conS
  });

  T({
    id: 'prima-de-antiguedad', prioridad: 14, titulo: 'Calculadora de prima de antigüedad', tituloCorto: 'Prima de antigüedad', corto: 'Una semana de salario por año.',
    desc: 'Calcula tu prima de antigüedad con el promedio de lo que ganaste en los últimos cinco años.',
    fuentes: [F.prestaciones], ayuda: 'Se paga al terminar un contrato por tiempo indefinido, sea por renuncia, despido o acuerdo. Es una semana de salario por cada año, y la fracción va en proporción. La semana sale del promedio de los últimos cinco años: el total ganado dividido entre 260. La empresa la guarda en un fondo de cesantía.',
    campos: [din('s', 'Salario promedio por mes, últimos 5 años', 850), dt('a', 'Fecha de ingreso', INI), dt('b', 'Fecha de salida', FIN)],
    calcular(v) { const f = fechas(v); if (!(v.s > 0)) return sinSueldo(); if (!f) return error('Revisa las fechas.'); const t = antiguedad(f.a, f.b).t, w = v.s * 60 / 260; return salida('Prima de antigüedad', w * t, [['Tu semana promedio', w], ['Años trabajados', t, 'num'], ['Por cada año', w]], `Por ${n(t, 1)} años corresponden <strong>${$f(w * t)}</strong>.`); },
    claves: [/prima de antiguedad|antiguedad|cesantia/], desdeTexto: conS
  });

  T({
    id: 'renta-de-la-indemnizacion', prioridad: 21, titulo: 'Impuesto sobre la renta de tu indemnización', tituloCorto: 'Renta de la indemnización', corto: 'Las rebajas que te corresponden.',
    desc: 'Calcula cuánto impuesto sobre la renta te pueden retener de la indemnización, la prima y el preaviso.',
    fuentes: [F.planilla, F.descuentos], ayuda: 'De la suma de preaviso, prima, indemnización y bonos se resta 1% por cada año completo de trabajo y después B/. 5,000. A lo que queda se le aplica la tarifa de personas: nada hasta B/. 11,000 y 15% después. Las vacaciones y el décimo no entran en esta cuenta.',
    campos: [din('m', 'Indemnización, prima y preaviso', 25000), num('y', 'Años completos en la empresa', 12, 'años')],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const r = v.m * Math.min(100, entero(v.y)) / 100, b = pos(v.m - r - 5000), i = U.renta(b).x; return salida('Te retienen', i, [['Rebaja por años', r], ['Rebaja fija', 5000], ['Base del impuesto', b], ['Recibes', v.m - i]], i ? `Pagas <strong>${$f(i)}</strong> y recibes ${$f(v.m - i)}.` : 'Con esas rebajas <strong>no pagas</strong> impuesto sobre la renta.'); },
    claves: [/(renta|impuesto).*(indemniza|liquidacion|prima)/], desdeTexto: h => ({ m: primero(h), y: h.anios })
  });

  T({
    id: 'jornada-parcial', prioridad: 18, titulo: 'Salario por medio tiempo', tituloCorto: 'Medio tiempo', corto: 'Mínimo, décimo y vacaciones.',
    desc: 'Calcula el salario mínimo por trabajar menos horas por semana, con el décimo y las vacaciones que te tocan.',
    fuentes: [F.minimo, F.minimoAct], ayuda: 'El mínimo en Panamá es por hora, así que con menos horas se paga en proporción. Los demás derechos son los mismos: Seguro Social desde el primer día, décimo, vacaciones y prima.',
    campos: [op('a', 'Actividad', 'comG', Object.entries(D.minimo).map(([k, x]) => [k, x[0]])), op('r', 'Región', '1', REG), num('h', 'Horas por semana', 24, 'horas')],
    calcular(v) { const h = Math.min(48, pos(v.h)); if (!h) return error('Escribe las horas.'); const s = D.minimo[v.a][+v.r] * h * SEM; return salida('Salario mínimo por mes', s, [['Recibes, menos seguros', neto(s).x], ['Cada partida del décimo', s / 3], ['Vacaciones por año', s]], `Por ${n(h)} horas por semana no te pueden pagar menos de <strong>${$f(s)}</strong> al mes.`); },
    claves: [/medio tiempo|tiempo parcial|jornada parcial/], desdeTexto: h => ({ h: h.horas })
  });

  T({
    id: 'licencia-maternidad', prioridad: 15, titulo: 'Licencia de maternidad: fechas y subsidio', tituloCorto: 'Licencia de maternidad', corto: '14 semanas: 6 antes y 8 después.',
    desc: 'Calcula cuándo empieza y termina tu licencia de maternidad y cuánto cobras de subsidio de la Caja de Seguro Social.',
    fuentes: [F.css, F.codigo], ayuda: 'Son 14 semanas: seis antes del parto y ocho después. La CSS paga un subsidio igual a tu salario promedio si tienes 9 cuotas en los 12 meses anteriores al séptimo mes de embarazo. Si el subsidio es menor que tu salario, la empresa cubre la diferencia. Si no llegas a las cuotas, le toca pagar a la empresa.',
    campos: [dt('p', 'Fecha probable de parto', '2027-05-20'), din('s', 'Salario por mes', 850)],
    calcular(v) { const p = parse(v.p); if (!p || !(v.s > 0)) return error('Completa la fecha y el salario.'); const i = mas(p, -42), f = mas(p, 55), t = v.s / SEM * 14; return salida('Tu licencia empieza el', fecha(i), [['Termina el', fecha(f), 'texto'], ['Vuelves el', fecha(mas(f, 1)), 'texto'], ['Días', 98, 'num'], ['Total de las 14 semanas', t]], `Tienes 14 semanas, hasta el <strong>${fecha(f)}</strong>.`, { f: 'texto' }); },
    claves: [/maternidad|embaraz|parto/], desdeTexto: conS
  });

  T({
    id: 'incapacidad', prioridad: 16, titulo: 'Cuánto cobras si estás incapacitado', tituloCorto: 'Días de incapacidad', corto: 'Lo que paga la empresa y la CSS.',
    desc: 'Calcula cuánto te pagan la empresa y la Caja de Seguro Social por los días de incapacidad por enfermedad.',
    fuentes: [F.css, F.codigo], ayuda: 'La empresa paga con el fondo de licencia por enfermedad: ganas 12 horas por cada 26 jornadas, hasta 18 días por año, que puedes juntar por dos años. Desde el cuarto día la CSS paga un subsidio de 70% de tu salario promedio, hasta 26 semanas, si tienes 6 cuotas en los últimos 9 meses. La cuenta usa primero tus días de fondo y después el subsidio.',
    campos: [din('s', 'Salario por mes', 850), num('d', 'Días de incapacidad', 25, 'días'), num('f', 'Días que te quedan en tu fondo', 12, 'días')],
    calcular(v) { if (!(v.s > 0 && v.d > 0)) return error('Completa el salario y los días.'); const u = v.s / 30, a = Math.min(v.d, pos(v.f)), b = Math.max(0, v.d - Math.max(a, 3)), t = (a + b * 0.7) * u, k = Math.max(0, v.d - a - b); return salida('Cobras en total', t, [['De la empresa, por tu fondo', a * u], ['De la CSS, al 70%', b * 0.7 * u], ['Dejas de ganar', v.d * u - t], k && ['Días sin pago', k, 'num']], `Por ${n(v.d)} días cobras cerca de <strong>${$f(t)}</strong>.`, { barra: [['Empresa', a * u, COR.a], ['CSS', b * 0.7 * u, COR.c], ['No cobras', v.d * u - t, COR.b]] }); },
    claves: [/incapacid|enfermedad|subsidio.*css/], desdeTexto: h => ({ s: primero(h), d: h.dias })
  });

  T({
    id: 'accidente-de-trabajo', prioridad: 20, titulo: 'Accidente de trabajo: cuánto cobras', tituloCorto: 'Accidente de trabajo', corto: '100% dos meses y después 60%.',
    desc: 'Calcula el subsidio de la Caja de Seguro Social por un accidente de trabajo o de camino, según los días de incapacidad.',
    fuentes: [F.css], ayuda: 'En un accidente de trabajo o una enfermedad profesional la CSS paga 100% del salario los dos primeros meses y 60% después. No pide un mínimo de cuotas. Reporta el accidente enseguida.',
    campos: [din('s', 'Salario por mes', 850), num('d', 'Días de incapacidad', 90, 'días')],
    calcular(v) { if (!(v.s > 0 && v.d > 0)) return error('Completa el salario y los días.'); const u = v.s / 30, a = Math.min(60, v.d), b = v.d - a, t = (a + b * 0.6) * u; return salida('Subsidio total', t, [['Los primeros 60 días', a * u], ['Los siguientes, al 60%', b * 0.6 * u], ['Dejas de ganar', b * 0.4 * u]], `Cobras cerca de <strong>${$f(t)}</strong> por ${n(v.d)} días.`); },
    claves: [/accidente.*(trabajo|laboral)|riesgos profesionales/], desdeTexto: h => ({ s: primero(h), d: h.dias })
  });

  T({
    id: 'descuentos-permitidos', prioridad: 17, titulo: 'Cuánto te pueden descontar del salario', tituloCorto: 'Descuentos permitidos', corto: 'Los topes de la ley.',
    desc: 'Mira hasta cuánto te pueden descontar por préstamos, compras y embargos, y cuánto te queda por ley.',
    fuentes: [F.descuentos, F.codigo], ayuda: 'El artículo 161 del Código de Trabajo limita los descuentos: hasta 20% del salario por préstamos de bancos y crédito comercial autorizado, hasta 15% por anticipos de la empresa, y en total no más de 50% del salario en efectivo. La pensión alimenticia va aparte: la fija un juez. Algunos bancos calculan tu capacidad con otras reglas.',
    campos: [din('s', 'Salario por mes', 900), din('d', 'Descuentos que tienes, sin seguros ni renta', 220)],
    calcular(v) { if (!(v.s > 0)) return sinSueldo(); const t = v.s * 0.5, l = neto(v.s), x = pos(v.d); return salida('Tope total de descuentos', t, [['Por préstamos y crédito (20%)', v.s * 0.2], ['Por anticipos de la empresa (15%)', v.s * 0.15], ['Te descuentan hoy', x / v.s * 100, 'pct'], ['Te queda en la mano', l.x - x]], x > t ? 'Te descuentan <strong>más de la mitad</strong> del salario: revisa cada descuento con recursos humanos o en el MITRADEL.' : x > v.s * 0.2 ? 'Si todo eso es de préstamos y compras, pasa el 20% que marca la ley.' : `Tus descuentos están dentro del tope. Te quedan <strong>${$f(l.x - x)}</strong>.`); },
    claves: [/descuent.*(salario|sueldo|planilla|directo)|embargo/], desdeTexto: h => ({ s: h.montos[0], d: h.montos[1] })
  });

  T({
    id: 'gastos-de-representacion', prioridad: 19, titulo: 'Impuesto de los gastos de representación', tituloCorto: 'Gastos de representación', corto: '10% y 15%, con tarifa aparte.',
    desc: 'Calcula cuánto te retienen de renta por los gastos de representación y compáralo con cobrar todo como salario.',
    fuentes: [F.representacion, F.planilla], ayuda: 'Los gastos de representación tienen su propia tarifa de renta: 10% hasta B/. 25,000 al año y 15% sobre lo que pasa. No se suman a la del salario ni pueden ser más que el salario. La cuenta mira solo la renta, no los seguros.',
    campos: [din('s', 'Salario por mes', 2000), din('g', 'Gastos de representación por mes', 1000)],
    calcular(v) { if (!(v.s > 0 && v.g > 0)) return error('Completa los dos montos.'); const a = U.porTabla(v.g * 13, D.representacion).x / 13, b = rentaEmpleado(v.s).mes, c = rentaEmpleado(v.s + v.g).mes; return salida('Renta por los gastos de representación', a, [['Renta por el salario', b], ['Total de renta por mes', a + b], ['Si todo fuera salario', c], ['Diferencia por mes', c - a - b]], [`Te retienen <strong>${$f(a)}</strong> por mes por esa parte.`, v.g > v.s ? 'Ojo: los gastos de representación no pueden pasar tu salario.' : '', 'Pregunta si entran en tu décimo, vacaciones y prima: suelen quedar fuera y eso también cuesta.']); },
    claves: [/gastos? de representacion/], desdeTexto: h => ({ s: h.montos[0], g: h.montos[1] })
  });

  T({
    id: 'costo-empleado', cat: 'negocios', prioridad: 9, titulo: 'Cuánto cuesta un empleado en Panamá', tituloCorto: 'Costo de un empleado', corto: 'Salario, cuota patronal, décimo y reservas.',
    desc: 'Calcula el costo real por mes de contratar a una persona, con Seguro Social, décimo, vacaciones, prima e indemnización.',
    fuentes: [F.cuota, F.css, F.prestaciones], ayuda: 'La empresa paga a la CSS 13.25% hasta febrero de 2027, 14.25% desde el 1 de marzo de 2027 y 15.25% desde marzo de 2029. Suma 1.5% de seguro educativo y los riesgos profesionales, que van de 0.56% a 5.67% según la actividad: usamos 1.5% como ejemplo. Al décimo le toca 10.75%. También reserva vacaciones, prima de antigüedad y una parte de la indemnización para el fondo de cesantía.',
    campos: [din('s', 'Salario por mes', 800), op('c', 'Cuota patronal', '14.25', [['13.25', '13.25%, hasta febrero de 2027'], ['14.25', '14.25%, desde marzo de 2027'], ['15.25', '15.25%, desde marzo de 2029']]), pct('r', 'Riesgos profesionales', D.riesgos)],
    calcular(v) {
      if (!(v.s > 0)) return sinSueldo(); const k = (+v.c + D.educativoEmpresa + pos(v.r)) / 100, a = v.s * k, d = v.s / 12, dc = d * D.decimoEmpresa / 100, va = v.s / 11 - v.s / 12, pr = v.s / SEM / 12, ce = v.s / SEM * 3.4 / 12 * 0.05, t = v.s + a + d + dc + va + pr + ce;
      return salida('Costo por mes', t, [['Cuotas de la empresa', a], ['Décimo', d], ['Cuota sobre el décimo', dc], ['Vacaciones, costo extra', va], ['Prima de antigüedad', pr], ['Fondo por indemnización (5%)', ce], ['Costo por año', t * 12]], `Un salario de ${$f(v.s)} te cuesta <strong>${$f(t)}</strong> por mes, un ${n((t / v.s - 1) * 100, 0)}% más.`, { barra: [['Salario', v.s, COR.a], ['Cuotas', a + dc, COR.b], ['Décimo', d, COR.c], ['Reservas', va + pr + ce, COR.d]] });
    },
    claves: [/(costo|cuesta|contratar).*(emplead|trabajador)|cuota patronal/], desdeTexto: conS
  });

  T({
    id: 'trabajo-domestico', prioridad: 14, titulo: 'Salario y costo de una trabajadora doméstica', tituloCorto: 'Trabajo doméstico', corto: 'Mínimo, Seguro Social y décimo.',
    desc: 'Calcula el salario mínimo, las cuotas y el costo total por mes de contratar trabajo doméstico en Panamá.',
    fuentes: [F.minimo, F.css, F.prestaciones], ayuda: `El mínimo es por mes: ${$f(D.domestico[0])} en la región 1 y ${$f(D.domestico[1])} en la región 2, desde el 16 de enero de 2026. Le tocan Seguro Social, décimo, vacaciones y un día libre por semana. Las cuotas del hogar se calculan con la misma tasa que una empresa.`,
    campos: [op('r', 'Región', '1', REG), din('s', 'Salario acordado (vacío: el mínimo)', '')],
    calcular(v) { const m = D.domestico[v.r - 1], s = v.s > 0 ? v.s : m, a = s * (patronal() + D.educativoEmpresa + D.riesgos) / 100, d = s / 12 * (1 + D.decimoEmpresa / 100), va = s / 11 - s / 12; return salida('Costo por mes para el hogar', s + a + d + va, [['Salario', s], ['Cuotas del hogar', a], ['Décimo, por mes', d], ['Vacaciones, costo extra', va], ['La persona recibe, menos seguros', neto(s).x]], s < m ? `Ese salario está por debajo del mínimo, que es <strong>${$f(m)}</strong>.` : `El costo real es <strong>${$f(s + a + d + va)}</strong> por mes.`); },
    claves: [/domestic|empleada|trabajadora del hogar/], desdeTexto: h => ({ s: primero(h) })
  });

  T({
    id: 'pension-alimenticia', prioridad: 13, titulo: 'Repartir los gastos de los hijos', tituloCorto: 'Pensión alimenticia', corto: 'Una base para acordar la cuota.',
    desc: 'Reparte los gastos de los hijos según lo que gana cada padre, como punto de partida para acordar una pensión alimenticia.',
    fuentes: [{ t: 'Ley 42 de 2012, de pensión alimenticia', url: 'https://www.organojudicial.gob.pa/uploads/wp_repo/blogs.dir/cendoj/ley-42-de-2012.pdf' }, { t: 'Panamá América: límites de la pensión', url: 'https://www.panamaamerica.com.pa/sociedad/pension-alimenticia-en-panama-hasta-que-edad-se-paga-y-cuales-son-los-limites-legales' }], ayuda: 'En Panamá no hay una tabla ni un porcentaje fijo: el juez mira lo que necesitan los hijos y lo que puede pagar cada uno. Se paga hasta los 18 años, o hasta los 25 si estudia. Esta cuenta reparte los gastos en proporción a los ingresos: no es lo que va a decidir un juez.',
    campos: [din('g', 'Gastos de los hijos por mes', 450), din('a', 'Ingreso de quien paga la pensión', 1100), din('b', 'Ingreso de quien vive con los hijos', 800)],
    calcular(v) { if (!(v.g > 0 && v.a > 0)) return error('Completa los gastos y el ingreso.'); const k = v.a / (v.a + pos(v.b)), x = v.g * k; return salida('Le tocaría por mes', x, [['Parte de los gastos', k * 100, 'pct'], ['La otra persona pone', v.g - x], ['Es de su ingreso', x / v.a * 100, 'pct'], ['Por quincena', x / 2]], [`En proporción a los ingresos, serían <strong>${$f(x)}</strong> por mes.`, x / v.a > 0.5 ? 'Es más de la mitad de su ingreso: un juez difícilmente lo fije así.' : '']); },
    claves: [/aliment(o|icia)|manutencion|gastos.*hijos/], desdeTexto: h => ({ g: h.montos[0], a: h.montos[1], b: h.montos[2] })
  });

  T({
    id: 'aumento-de-salario', prioridad: 20, titulo: 'Aumento de salario contra la inflación', tituloCorto: 'Aumento de salario', corto: 'Si ganas o pierdes poder de compra.',
    desc: 'Compara tu aumento con la suba de los precios en Panamá y mira cuánto más recibes de verdad.',
    fuentes: [F.inec], ayuda: `La inflación de un año a noviembre de 2026 fue de ${n(D.inflacion)}%. Si tu último aumento fue hace más tiempo, suma la inflación de todo ese período.`,
    campos: [din('a', 'Salario anterior', 850), din('b', 'Salario nuevo', 900), pct('i', 'Inflación del período', D.inflacion)],
    calcular(v) { if (!(v.a > 0 && v.b > 0)) return error('Completa los dos salarios.'); const p = (v.b / v.a - 1) * 100, q = v.a * (1 + pos(v.i) / 100), r = (v.b / q - 1) * 100; return salida('Aumento real', r, [['Aumento en el papel', p, 'pct'], ['Salario para empatar', q], ['Recibes más por mes', neto(v.b).x - neto(v.a).x]], r >= 0 ? `Compras un <strong>${n(r, 1)}%</strong> más que antes.` : `Aunque ganas más, compras un <strong>${n(-r, 1)}%</strong> menos.`, { f: 'pct' }); },
    claves: [/aumento|subi.*(sueldo|salario)/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });

  T({
    id: 'planilla-o-servicios', prioridad: 19, titulo: 'Planilla o servicios profesionales', tituloCorto: 'Planilla o servicios', corto: 'Qué pago equivale a tu salario.',
    desc: 'Compara un empleo en planilla con décimo y Seguro Social contra cobrar por servicios profesionales sin beneficios.',
    fuentes: [F.css, F.planilla, F.prestaciones], ayuda: `En planilla se suman el décimo, las vacaciones extra y la prima, y se restan seguros y renta. Por servicios se restan la renta y, si quieres jubilarte, la cuota de independiente (${n(D.independiente)}%). Si cumples horario y recibes órdenes, la ley lo considera un empleo aunque te hagan facturar.`,
    campos: [din('s', 'Salario en planilla', 1200), din('f', 'Pago por servicios, por mes', 1500), siNo('c', '¿Pagarías tu cuota de independiente?', 'si')],
    calcular(v) { if (!(v.s > 0 && v.f > 0)) return error('Completa las dos ofertas.'); const a = (neto(v.s).x * 12 + decimoNeto(v.s).x) / 12 + v.s / SEM / 12, k = v.c === 'si' ? D.independiente / 100 : 0, g = f => f * (1 - k) - U.renta(f * 12).x / 12, b = g(v.f), d = a - b; let p = 0, q = v.s * 3; for (let i = 0; i < 60; i++) { const x = (p + q) / 2; if (g(x) < a) p = x; else q = x; } return salida(d >= 0 ? 'En planilla recibes más' : 'Por servicios recibes más', Math.abs(d), [['En planilla, promedio por mes', a], ['Por servicios, por mes', b], ['Pago por servicios que empata', q]], `Para igualar ese salario tendrías que cobrar cerca de <strong>${$f(q)}</strong> por mes. Falta contar que en planilla te pagan las vacaciones y las incapacidades.`); },
    claves: [/servicios profesionales|(planilla|contrato).*(servicio|factur)/], desdeTexto: h => ({ s: h.montos[0], f: h.montos[1] })
  });
})();
