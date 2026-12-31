/* Cuba: salario, licencias y fin del contrato */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.cu.util;
  const { $f, n, usd, D, F, entero, pos, contribucion, renta, neto, brutoDe, TASAS_LIBRES, parse, mas, masMeses, dias, fecha, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'trabajo' }, d));
  const conS = h => ({ s: primero(h) }), sinSalario = () => error('Escribe tu salario.');
  const AVISO27 = 'Los tramos de 2027 por encima de 6,900 pesos todavía no se publicaron completos. Usamos los porcentajes de 2026, así que lo que te descuenten puede ser algo menos.';

  T({
    id: 'salario-neto', prioridad: 10, titulo: 'Calculadora de salario neto', tituloCorto: 'Salario neto', corto: 'Menos seguridad social e impuesto.',
    desc: 'Calcula cuánto cobras después de la contribución a la seguridad social y del impuesto sobre los ingresos personales, con las reglas de 2026 o de 2027.',
    fuentes: [F.presupuesto, F.renta, F.reformaT], ayuda: 'Se descuenta 5% de seguridad social hasta 15,000 pesos y 10% de lo que pase. El impuesto se cobra por tramos. En 2026 no paga lo que está por debajo de 3,260 pesos; desde el 1 de enero de 2027, lo que está por debajo de 6,900. ' + AVISO27,
    campos: [din('s', 'Salario por mes', 7354), op('y', 'Reglas de', '2027', [['2027', '2027'], ['2026', '2026']]), din('o', 'Otros descuentos por mes', 0)],
    calcular(v) { if (!(v.s > 0)) return sinSalario(); const p = neto(v.s, v.y), t = p.t - pos(v.o); return salida('Cobras por mes', t, [['Seguridad social', -p.c], ['Impuesto sobre ingresos', 0 - p.r], pos(v.o) && ['Otros descuentos', -v.o], ['Te descuentan en total', (v.s - t) / v.s * 100, 'pct']], [`De ${$f(v.s)} te llegan <strong>${$f(t)}</strong>.`, p.r ? '' : 'Con ese salario no te descuentan el impuesto.', v.y === '2027' && v.s > 6900 ? 'El impuesto es aproximado: faltan publicar los tramos de 2027.' : ''], { barra: [['Tu bolsillo', t, COR.a], ['Seguridad social', p.c, COR.d], ['Impuesto', p.r, COR.b]] }); },
    claves: [/salario (neto|liquido)|sueldo|salario|cuanto (me queda|cobro)|descuentos/], desdeTexto: conS
  });

  T({
    id: 'salario-bruto', prioridad: 14, titulo: 'Qué salario pedir para cobrar lo que quieres', tituloCorto: 'De neto a bruto', corto: 'La cuenta al revés.',
    desc: 'Pon lo que quieres recibir en la mano y mira qué salario tienes que acordar antes de descuentos.',
    fuentes: [F.presupuesto, F.renta], ayuda: 'Busca el salario que, después de la seguridad social y el impuesto, deja lo que pides. Usa las reglas de 2027. ' + AVISO27,
    campos: [din('s', 'Quieres cobrar por mes', 20000)],
    calcular(v) { if (!(v.s > 0)) return error('Escribe cuánto quieres cobrar.'); const b = brutoDe(v.s), p = neto(b); return salida('Salario a acordar', b, [['Seguridad social', p.c], ['Impuesto sobre ingresos', p.r], ['Cobras', p.t]], `Para recibir ${$f(v.s)} necesitas un salario de unos <strong>${$f(b)}</strong>.`); },
    claves: [/bruto|que salario pedir/], desdeTexto: conS
  });

  T({
    id: 'salario-minimo', prioridad: 13, titulo: 'Salario mínimo en Cuba', tituloCorto: 'Salario mínimo', corto: 'Por mes y por tus horas.',
    desc: 'Mira cuánto es el salario mínimo por mes, qué parte te toca si trabajas menos horas y cuánto vale en dólares.',
    fuentes: [F.minimo, F.gaceta], ayuda: 'El salario mínimo es de 3,210 pesos por mes desde julio de 2026. Antes eran 2,100. Es para la jornada completa de 44 horas por semana. A tiempo parcial corresponde la parte proporcional.',
    campos: [num('h', 'Horas por semana', 44, 'horas'), din('s', 'Tu salario por mes, para comparar', 4000), U.tasa()],
    calcular(v) { if (!(v.h > 0 && v.k > 0)) return error('Completa las horas y el precio del dólar.'); const m = D.minimo * Math.min(44, v.h) / 44, x = pos(v.s) - m; return salida('Mínimo por mes', m, [['En dólares', usd(m / v.k), 'texto'], ['Cobras, menos 5% de seguridad social', m * 0.95], ['Mínimo anterior', D.minimoAntes], pos(v.s) && [x >= 0 ? 'Tu salario lo supera por' : 'A tu salario le faltan', Math.abs(x)]], `Por ${n(v.h)} horas a la semana no te pueden pagar menos de <strong>${$f(m)}</strong>.`); },
    claves: [/(salario|sueldo) minimo|minimo/], desdeTexto: h => ({ h: h.horas })
  });

  T({
    id: 'escala-salarial', prioridad: 14, titulo: 'Escala salarial del sector presupuestado', tituloCorto: 'Escala salarial', corto: 'Salario por grupo, con maestría o doctorado.',
    desc: 'Mira el salario básico de tu grupo en el sector presupuestado, con el pago por maestría o doctorado, y cuánto te queda.',
    fuentes: [F.minimo], ayuda: 'Es la escala para 44 horas por semana, vigente desde julio de 2026. Mostramos solo los grupos que pudimos confirmar: son 32 en total. El pago mensual por maestría es de 440 pesos y por doctorado, de 825. Para 2027 se anunciaron 963 y 1,605. Con 40 horas la escala es algo más baja.',
    campos: [op('g', 'Grupo', 'XVI', Object.keys(D.escala).map(k => [k, 'Grupo ' + k])), op('t', 'Título', 'no', [['no', 'Sin pago adicional'], ['m', 'Maestría o especialidad'], ['d', 'Doctorado']])],
    calcular(v) { const s = D.escala[v.g], a = v.t === 'm' ? D.maestria : v.t === 'd' ? D.doctorado : 0, p = neto(s + a); return salida('Salario por mes', s + a, [['Salario del grupo', s], a && ['Pago adicional', a], ['Cobras, aproximado', p.t], ['Contra el mínimo', $f(s - D.minimo) + ' más', 'texto']], `En el grupo ${v.g} cobras cerca de <strong>${$f(p.t)}</strong> después de los descuentos de 2027.`, { ranking: { titulo: 'Los grupos confirmados', filas: Object.entries(D.escala).map(([id, x]) => ({ id, l: 'Grupo ' + id, v: x })).reverse(), actual: v.g, nota: 'Salario básico por mes, 44 horas semanales.' } }); },
    claves: [/escala|grupo (salarial|[ivx]+)|maestria|doctorado/]
  });

  T({
    id: 'aumento-contra-inflacion', prioridad: 13, titulo: 'Tu aumento de salario contra la inflación', tituloCorto: 'Aumento e inflación', corto: '¿Ganas más o compras menos?',
    desc: 'Compara tu salario de antes con el de ahora y mira si le ganó a la inflación oficial.',
    fuentes: [F.inflacion], ayuda: `La inflación oficial de los últimos doce meses fue de ${n(D.inflacion)}% en noviembre de 2026, y la de los alimentos, de ${n(D.inflacionAlimentos)}%. Puedes cambiarla: muchos economistas creen que la real es más alta, porque la oficial mira poco los mercados informales.`,
    campos: [din('a', 'Salario de hace un año', 5000), din('b', 'Salario de ahora', 6740), pct('i', 'Inflación de ese tiempo', D.inflacion)],
    calcular(v) { if (!(v.a > 0 && v.b > 0)) return error('Completa los dos salarios.'); const x = v.a * (1 + pos(v.i) / 100), r = (v.b / x - 1) * 100; return salida(r >= 0 ? 'Compras más por' : 'Compras menos por', Math.abs(r), [['Te aumentaron', (v.b / v.a - 1) * 100, 'pct'], ['Para comprar lo mismo necesitas', x], [r >= 0 ? 'Le ganas por' : 'Te faltan', Math.abs(v.b - x)]], r >= 0 ? 'Tu aumento le ganó a la inflación.' : `Para comprar lo mismo que hace un año tendrías que ganar <strong>${$f(x)}</strong>.`, { f: 'pct' }); },
    claves: [/aumento.*(salari|sueldo)|(salari|sueldo).*(inflacion|aument)/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });

  T({
    id: 'salario-en-dolares', prioridad: 14, titulo: 'Tu salario en dólares', tituloCorto: 'Salario en dólares', corto: 'En la calle, en CADECA y en el banco.',
    desc: 'Pasa tu salario o tu pensión a dólares con el precio de la calle, el de CADECA y el del banco.',
    fuentes: [F.cambio, F.toque], ayuda: 'Para comprar dólares se usa el precio al que te los venden. Usamos los del 30 de diciembre de 2026. La cuenta sirve para comparar: que exista un precio no asegura que haya dólares para comprar.',
    campos: [din('s', 'Salario o pensión por mes', 7354)],
    calcular(v) { if (!(v.s > 0)) return sinSalario(); const d = k => v.s / D.cambio.usd[k][2]; return salida('En la calle son', usd(d('informal')), [['En CADECA', usd(d('cadeca')), 'texto'], ['En el banco', usd(d('banco')), 'texto'], ['Por día', usd(d('informal') / 30), 'texto']], `${$f(v.s)} equivalen a cerca de <strong>${usd(d('informal'))}</strong> por mes.`, { f: 'texto' }); },
    claves: [/(salario|sueldo|pension|gano).*(dolar|usd)/], desdeTexto: conS
  });

  T({
    id: 'valor-hora', prioridad: 12, titulo: 'Cuánto vale tu hora de trabajo', tituloCorto: 'Valor de tu hora', corto: 'De salario mensual a hora y día.',
    desc: 'Pasa tu salario mensual a valor por hora y por día para revisar feriados, noches y ausencias.',
    fuentes: [F.codigo], ayuda: 'Multiplicamos tus horas de la semana por 52 y dividimos entre 12 para saber cuántas horas trabajas en un mes promedio. Tu entidad puede usar un número de horas fijo un poco distinto.',
    campos: [din('s', 'Salario por mes', 6740), num('h', 'Horas por semana', 44, 'horas'), num('d', 'Días por semana', 5.5, 'días')],
    calcular(v) { if (!(v.s > 0 && v.h > 0 && v.d > 0)) return error('Completa el salario, las horas y los días.'); const q = v.h * 52 / 12, h = v.s / q; return salida('Tu hora vale', h, [['Tu día', v.s / (v.d * 52 / 12)], ['Horas por mes', q, 'num'], ['Hora trabajada en feriado', h * 2]], `Trabajas unas ${n(q, 0)} horas por mes y cada una vale <strong>${$f(h)}</strong>.`); },
    claves: [/valor.*hora|cuanto vale.*hora|tarifa horaria/], desdeTexto: conS
  });

  T({
    id: 'tiempo-parcial', prioridad: 14, titulo: 'Salario a tiempo parcial', tituloCorto: 'Tiempo parcial', corto: 'La parte que toca por tus horas.',
    desc: 'Calcula cuánto te corresponde si trabajas menos horas que la jornada completa.',
    fuentes: [F.codigo, F.minimo], ayuda: 'El Código de Trabajo dice que a tiempo parcial se paga en proporción al tiempo trabajado. La jornada completa es de 40 a 44 horas por semana. Las vacaciones y la seguridad social siguen la misma proporción.',
    campos: [din('s', 'Salario de la jornada completa', 6130), num('j', 'Horas de la jornada completa', 44, 'horas'), num('h', 'Horas que vas a trabajar', 22, 'horas')],
    calcular(v) { if (!(v.s > 0 && v.j > 0 && v.h > 0)) return error('Completa el salario y las horas.'); const x = v.s * v.h / v.j; return salida('Te corresponde por mes', x, [['Parte de la jornada', v.h / v.j * 100, 'pct'], ['Cobras, aproximado', neto(x).t], ['Mínimo por esas horas', D.minimo * Math.min(1, v.h / 44)]], `Por ${n(v.h)} horas a la semana corresponden <strong>${$f(x)}</strong>.`); },
    claves: [/tiempo parcial|medi[ao] (jornada|tiempo)/], desdeTexto: h => ({ s: primero(h), h: h.horas })
  });

  T({
    id: 'vacaciones', prioridad: 12, titulo: 'Calculadora de vacaciones', tituloCorto: 'Vacaciones', corto: 'Días y dinero que acumulas: 9.09%.',
    desc: 'Calcula cuántos días de vacaciones acumulaste y cuánto dinero te corresponde cobrar por ellas.',
    fuentes: [F.vacaciones, F.codigo], ayuda: 'Por cada 11 meses de trabajo efectivo tienes un mes de descanso, que son 30 días naturales. Se acumula 9.09% del tiempo trabajado y 9.09% de lo que ganaste.',
    campos: [din('s', 'Salario promedio por mes', 6000), num('k', 'Meses trabajados', 11, 'meses'), dt('a', 'Primer día de vacaciones', '2027-07-05')],
    calcular(v) { const a = parse(v.a); if (!(v.s > 0 && v.k > 0)) return error('Completa el salario y los meses.'); const m = v.s * v.k * 0.0909, d = v.k / 11 * 30; return salida('Te corresponde', m, [['Días de descanso', d, 'num', 'días'], ['Acumulas por mes', v.s * 0.0909], a && ['Vuelves a trabajar el', fecha(mas(a, Math.floor(d))), 'texto']], `Por ${n(v.k)} meses juntaste <strong>${$f(m)}</strong> y ${n(d, 1)} días, antes de los descuentos.`); },
    claves: [/vacacion/], desdeTexto: h => ({ s: primero(h), k: h.meses })
  });

  T({
    id: 'liquidacion-al-salir', prioridad: 14, titulo: 'Cuánto te pagan al dejar un trabajo', tituloCorto: 'Liquidación al salir', corto: 'Días trabajados más vacaciones acumuladas.',
    desc: 'Suma los días trabajados del último mes y las vacaciones acumuladas que te deben pagar cuando termina tu contrato.',
    fuentes: [F.vacaciones, F.derechos], ayuda: 'Al terminar el contrato, por el motivo que sea, te deben pagar lo trabajado y las vacaciones acumuladas y no disfrutadas. En Cuba no hay una indemnización por años si renuncias. Si la entidad te declara disponible, mira la calculadora de trabajador disponible.',
    campos: [din('s', 'Salario por mes', 6000), num('d', 'Días trabajados del último mes', 12, 'días'), num('m', 'Días laborables de ese mes', 24, 'días'), num('k', 'Meses sin tomar vacaciones', 7, 'meses')],
    calcular(v) { if (!(v.s > 0 && v.m > 0)) return error('Completa el salario y los días del mes.'); const a = v.s * Math.min(1, pos(v.d) / v.m), b = v.s * pos(v.k) * 0.0909, t = a + b; return salida('Te deben pagar', t, [['Días trabajados', a], ['Vacaciones acumuladas', b], ['Días de vacaciones', pos(v.k) / 11 * 30, 'num']], `Antes de los descuentos te corresponden <strong>${$f(t)}</strong>.`); },
    claves: [/liquidacion|renunci|dejar.*trabajo/], desdeTexto: h => ({ s: primero(h), k: h.meses })
  });

  T({
    id: 'dias-trabajados', prioridad: 14, titulo: 'Salario de un mes incompleto', tituloCorto: 'Mes incompleto', corto: 'Cuando entras, sales o faltas.',
    desc: 'Calcula cuánto cobras si trabajaste solo una parte del mes.',
    fuentes: [F.codigo], ayuda: 'Dividimos el salario entre los días laborables del mes y contamos solo los que trabajaste. Un mes tiene entre 24 y 26 días laborables con sábados alternos, y alrededor de 22 de lunes a viernes.',
    campos: [din('s', 'Salario por mes', 6130), num('d', 'Días que trabajaste', 15, 'días'), num('m', 'Días laborables del mes', 24, 'días')],
    calcular(v) { if (!(v.s > 0 && v.m > 0)) return error('Completa el salario y los días del mes.'); const x = v.s * Math.min(1, pos(v.d) / v.m); return salida('Te pagan', x, [['Valor de un día', v.s / v.m], ['Cobras, aproximado', neto(x).t], ['Dejas de ganar', v.s - x]], `Por ${n(v.d)} días corresponden <strong>${$f(x)}</strong>.`); },
    claves: [/dias trabajados|mes incompleto|falt[eao]/], desdeTexto: h => ({ s: primero(h), d: h.dias })
  });

  T({
    id: 'feriado-trabajado', prioridad: 15, titulo: 'Trabajar en un feriado', tituloCorto: 'Feriado trabajado', corto: 'Pago doble, o simple con otro día libre.',
    desc: 'Calcula cuánto te deben pagar si trabajas en un día feriado o de conmemoración nacional.',
    fuentes: [F.codigo], ayuda: 'El artículo 237 del Código de Trabajo de 2026 dice que el trabajo en feriado se paga doble. También se puede acordar el pago simple y un día de descanso.',
    campos: [din('s', 'Salario por mes', 6130), num('m', 'Días laborables del mes', 24, 'días'), num('d', 'Feriados trabajados', 1, 'días')],
    calcular(v) { if (!(v.s > 0 && v.m > 0 && v.d > 0)) return error('Completa el salario y los días.'); const d = v.s / v.m; return salida('Pago por esos feriados', d * 2 * v.d, [['Un día normal', d], ['De más por el feriado', d * v.d], ['O un pago simple de', d * v.d]], `Te deben pagar <strong>${$f(d * 2 * v.d)}</strong>, o la mitad más ${n(v.d)} ${v.d === 1 ? 'día' : 'días'} de descanso.`); },
    claves: [/(trabaj|pag).*feriado|feriado trabajado/], desdeTexto: h => ({ s: primero(h), d: h.dias })
  });

  T({
    id: 'horas-extra', prioridad: 13, titulo: 'Calculadora de horas extra', tituloCorto: 'Horas extra', corto: 'Con el recargo de tu contrato.',
    desc: 'Calcula cuánto te pagan por las horas que trabajas de más, con el recargo que aplica tu entidad.',
    fuentes: [F.codigo], ayuda: 'No pudimos confirmar en el texto del nuevo Código de Trabajo cuál es el recargo mínimo. Por eso ese dato lo pones tú: pregúntalo en tu entidad o míralo en el convenio colectivo. Con las reglas anteriores era de 25%.',
    campos: [din('s', 'Salario por mes', 6130), num('j', 'Horas por semana de tu jornada', 44, 'horas'), num('h', 'Horas extra en el mes', 10, 'horas'), pct('p', 'Recargo por hora extra', 25, 'Confírmalo en tu entidad.')],
    calcular(v) { if (!(v.s > 0 && v.j > 0)) return error('Completa el salario y la jornada.'); const h = v.s / (v.j * 52 / 12), x = h * pos(v.h) * (1 + pos(v.p) / 100); return salida('Horas extra', x, [['Hora común', h], ['Hora con recargo', h * (1 + pos(v.p) / 100)], ['Salario del mes con las extra', v.s + x]], `Con un recargo de ${n(pos(v.p))}% te corresponden <strong>${$f(x)}</strong> más.`); },
    claves: [/horas? extra|sobretiempo/], desdeTexto: h => ({ s: primero(h), h: h.horas })
  });

  T({
    id: 'trabajo-nocturno', prioridad: 15, titulo: 'Pago por trabajo nocturno', tituloCorto: 'Nocturnidad', corto: 'Pesos por hora según el horario.',
    desc: 'Calcula cuánto te suman las horas que trabajas de noche en el sector presupuestado.',
    fuentes: [F.minimo], ayuda: 'En el sector presupuestado se pagan 0.60 pesos más por cada hora entre las 7 y las 11 de la noche, y 1.15 pesos entre las 11 de la noche y las 7 de la mañana. En las empresas y en el sector privado puede ser otro monto.',
    campos: [num('a', 'Horas por noche de 7 p. m. a 11 p. m.', 4, 'horas'), num('b', 'Horas por noche de 11 p. m. a 7 a. m.', 8, 'horas'), num('k', 'Noches en el mes', 10, 'noches')],
    calcular(v) { const a = Math.min(4, pos(v.a)) * D.noche[0] * pos(v.k), b = Math.min(8, pos(v.b)) * D.noche[1] * pos(v.k); if (!(a + b > 0)) return error('Completa las horas y las noches.'); return salida('Te suman al mes', a + b, [['De 7 a 11 de la noche', a], ['De 11 de la noche a 7 de la mañana', b], ['Por noche', (a + b) / v.k]], `Por ${n(v.k)} noches te corresponden <strong>${$f(a + b)}</strong> más.`); },
    claves: [/noctur|de noche/]
  });

  T({
    id: 'trabajador-disponible', prioridad: 14, titulo: 'Te declaran disponible: cuánto te pagan', tituloCorto: 'Trabajador disponible', corto: 'Seis salarios básicos.',
    desc: 'Calcula cuánto te corresponde si tu entidad te declara disponible porque se cerró tu plaza.',
    fuentes: [F.codigo], ayuda: 'El artículo 210 del Código de Trabajo de 2026 fija un pago único de seis salarios básicos. Si te ofrecen otro empleo adecuado y lo rechazas sin una razón justificada, es un solo salario. Las vacaciones acumuladas se pagan aparte.',
    campos: [din('s', 'Salario básico por mes', 6130), siNo('r', '¿Rechazaste sin justificación otro empleo?', 'no'), num('k', 'Meses sin tomar vacaciones', 5, 'meses')],
    calcular(v) { if (!(v.s > 0)) return sinSalario(); const a = v.s * (v.r === 'si' ? 1 : 6), b = v.s * pos(v.k) * 0.0909; return salida('Total', a + b, [['Pago por quedar disponible', a], ['Vacaciones acumuladas', b]], v.r === 'si' ? 'Al rechazar otro empleo sin justificación, el pago baja a un salario.' : `Son seis salarios básicos: <strong>${$f(a)}</strong>, en un solo pago.`); },
    claves: [/disponible|desp(ido|idieron|edir)|indemniza|cerraron|reduccion de plantilla/], desdeTexto: conS
  });

  T({
    id: 'interrupcion-laboral', prioridad: 14, titulo: 'Interrupción laboral: cuánto cobras', tituloCorto: 'Interrupción laboral', corto: '100% por 24 días, después 60%.',
    desc: 'Calcula cuánto cobras si tu centro para por falta de electricidad, combustible o materiales.',
    fuentes: [F.codigo], ayuda: 'Cuando el trabajo se detiene por una causa que no es tuya y no te pueden ubicar en otra labor, cobras 100% del salario básico por los primeros 24 días laborables del año. Después, 60%. Si la suspensión es por un desastre, es 100% por un mes y luego 60%.',
    campos: [din('s', 'Salario básico por mes', 6130), num('d', 'Días laborables parado', 35, 'días'), num('u', 'Días que ya usaste este año', 0, 'días'), num('m', 'Días laborables por mes', 24, 'días')],
    calcular(v) { if (!(v.s > 0 && v.d > 0 && v.m > 0)) return error('Completa el salario y los días.'); const d = v.s / v.m, a = Math.min(v.d, pos(24 - pos(v.u))), b = v.d - a, x = a * d + b * d * 0.6; return salida('Cobras por esos días', x, [[`${n(a)} días al 100%`, a * d], [`${n(b)} días al 60%`, b * d * 0.6], ['Trabajando ganarías', v.d * d], ['Pierdes', v.d * d - x]], `Por ${n(v.d)} días parado te corresponden <strong>${$f(x)}</strong>.`, { barra: [['Al 100%', a * d, COR.a], ['Al 60%', b * d * 0.6, COR.c], ['Lo que pierdes', v.d * d - x, COR.b]] }); },
    claves: [/interrup|interrupto|parad[oa]|apagon.*(salario|trabajo)/], desdeTexto: h => ({ s: primero(h), d: h.dias })
  });

  T({
    id: 'aviso-de-renuncia', prioridad: 15, titulo: 'Hasta cuándo trabajar si renuncias', tituloCorto: 'Aviso de renuncia', corto: 'La fecha según tu contrato.',
    desc: 'Calcula el último día de trabajo si pides la baja, según el tipo de contrato.',
    fuentes: [F.codigo], ayuda: 'El Código de Trabajo de 2026 permite pedir hasta 30 días laborables de aviso con contrato indefinido y 15 con contrato por tiempo determinado. Algunos cargos que exigen nivel superior llegan a 60. La entidad puede dejarte ir antes. No contamos domingos ni feriados.',
    campos: [dt('a', 'Entregas la renuncia el', '2027-02-01'), op('q', 'Contrato', '30', [['30', 'Indefinido: 30 días'], ['15', 'Por tiempo determinado: 15 días'], ['60', 'Cargo de nivel superior: 60 días']]), siNo('b', '¿Trabajas los sábados?', 'no')],
    calcular(v) { const a = parse(v.a), k = +v.q; if (!a) return error('Revisa la fecha.'); let d = a, c = 0; const f = y => U.feriados(y).map(x => +x[0]); while (c < k) { d = mas(d, 1); if (d.getDay() !== 0 && (v.b === 'si' || d.getDay() !== 6) && !f(d.getFullYear()).includes(+d)) c++; } return salida('Último día, como máximo', fecha(d), [['Días laborables', k, 'num'], ['Días de calendario', dias(a, d), 'num']], `Si avisas el ${fecha(a)}, te pueden pedir que trabajes hasta el <strong>${fecha(d)}</strong>.`, { f: 'texto' }); },
    claves: [/preaviso|aviso.*renuncia|pedir la baja/]
  });

  T({
    id: 'licencia-por-enfermedad', prioridad: 14, titulo: 'Certificado médico: cuánto cobras', tituloCorto: 'Certificado médico', corto: 'Subsidio por enfermedad o accidente.',
    desc: 'Calcula el subsidio por enfermedad o accidente según los días de certificado médico.',
    fuentes: [F.enfermedad, F.ley105], ayuda: 'Por enfermedad o accidente común se paga desde el cuarto día: 60% del salario, o 50% mientras estás ingresado en el hospital. Por accidente de trabajo o enfermedad profesional se paga desde el primer día: 80%, o 70% si estás ingresado.',
    campos: [din('s', 'Salario promedio por mes', 6130), num('d', 'Días laborables con certificado', 12, 'días'), op('q', 'Motivo', 'c', [['c', 'Enfermedad o accidente común'], ['t', 'Accidente de trabajo o enfermedad profesional']]), siNo('h', '¿Estás ingresado en el hospital?', 'no'), num('m', 'Días laborables por mes', 24, 'días')],
    calcular(v) { if (!(v.s > 0 && v.d > 0 && v.m > 0)) return error('Completa el salario y los días.'); const t = v.q === 't', p = (t ? 80 : 60) - (v.h === 'si' ? 10 : 0), k = t ? v.d : pos(v.d - 3), d = v.s / v.m, x = d * k * p / 100; return salida('Cobras de subsidio', x, [['Días que se pagan', k, 'num'], ['Porcentaje', p, 'pct'], ['Trabajando ganarías', d * v.d], ['Diferencia', d * v.d - x]], k ? `Te pagan ${p}% por ${n(k)} días: <strong>${$f(x)}</strong>.` : 'Por enfermedad común los primeros tres días no se pagan.'); },
    claves: [/certificado|enferm|accidente|subsidio/], desdeTexto: h => ({ s: primero(h), d: h.dias })
  });

  T({
    id: 'licencia-maternidad', prioridad: 14, titulo: 'Licencia de maternidad: fechas y pago', tituloCorto: 'Licencia de maternidad', corto: '18 semanas con el salario completo.',
    desc: 'Calcula cuándo empieza y termina tu licencia de maternidad y cuánto cobras por las 18 semanas.',
    fuentes: [F.maternidad], ayuda: 'Son 6 semanas antes del parto y 12 después. Si esperas más de un bebé, son 8 antes. Cada semana se paga con el promedio de lo que ganaste en los últimos doce meses, dividido entre 52. No puede ser menos que el salario mínimo.',
    campos: [dt('p', 'Fecha probable de parto', '2027-05-10'), din('s', 'Salario promedio por mes, último año', 6130), siNo('g', '¿Embarazo múltiple?', 'no')],
    calcular(v) { const p = parse(v.p); if (!p || !(v.s > 0)) return error('Completa la fecha y el salario.'); const a = v.g === 'si' ? 8 : 6, w = Math.max(v.s, D.minimo) * 12 / 52; return salida('Cobras en total', w * (a + 12), [['Por semana', w], ['Empieza el', fecha(mas(p, -7 * a)), 'texto'], ['Termina el', fecha(mas(p, 84)), 'texto'], [`Antes del parto, ${a} semanas`, w * a], ['Después del parto, 12 semanas', w * 12]], `Tu licencia empieza el <strong>${fecha(mas(p, -7 * a))}</strong>.`); },
    claves: [/maternidad|embaraz|parto/], desdeTexto: conS
  });

  T({
    id: 'prestacion-social-maternidad', prioridad: 15, titulo: 'Prestación social hasta los 15 meses del bebé', tituloCorto: 'Prestación social', corto: '60% del salario mientras lo cuidas.',
    desc: 'Calcula cuánto cobra por mes quien cuida al bebé después de la licencia y hasta qué fecha.',
    fuentes: [F.maternidad15, F.maternidad], ayuda: 'Al terminar la licencia, la madre, el padre o un abuelo o abuela que trabaje puede cobrar 60% de la base de la licencia hasta que el bebé cumpla 15 meses. Si vuelves antes al trabajo, consulta qué parte puedes seguir cobrando.',
    campos: [dt('n', 'Nacimiento del bebé', '2027-05-10'), din('s', 'Salario promedio por mes', 6130)],
    calcular(v) { const a = parse(v.n); if (!a || !(v.s > 0)) return error('Completa la fecha y el salario.'); const i = mas(a, 85), f = masMeses(a, 15), x = Math.max(v.s, D.minimo) * 0.6; return salida('Cobras por mes', x, [['Desde el', fecha(i), 'texto'], ['Hasta el', fecha(f), 'texto'], ['En total, aproximado', x * dias(i, f) / 30.4], ['Trabajando ganarías por mes', v.s]], `Son <strong>${$f(x)}</strong> por mes hasta el ${fecha(f)}.`); },
    claves: [/prestacion social|cuidar.*(bebe|hijo)|15 meses/], desdeTexto: h => ({ s: h.montos.find(x => x > 100) })
  });
})();
