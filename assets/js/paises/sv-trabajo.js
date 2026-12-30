/* El Salvador: salario, prestaciones, licencias y fin del contrato */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.sv.util;
  const { $f, n, D, F, entero, pos, renta, planilla, brutoDe, patronal, diasAguinaldo, SECTORES, parse, mas, dias, fecha, antiguedad, pendientes, porAnios, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'trabajo' }, d));
  const conS = h => ({ s: primero(h) }), sinSalario = () => error('Escribe tu salario.');
  const FIN = '2027-01-31', INI = '2021-03-15', SM = D.sm.comercio;
  const DESC = 'Se descuenta 3% del ISSS, con un salario máximo de 1,000 dólares, y 7.25% de la AFP. Sobre lo que queda se aplica la tabla de renta: hasta 550 dólares por mes no se paga.';

  T({
    id: 'salario-neto', prioridad: 9, titulo: 'Calculadora de salario neto', tituloCorto: 'Salario neto', corto: 'Menos ISSS, AFP y renta.',
    desc: 'Calcula cuánto recibes después de los descuentos del ISSS, la AFP y el impuesto sobre la renta, por mes o por quincena.',
    fuentes: [F.descuentos, F.renta], ayuda: `${DESC} Los préstamos, la cuota alimenticia y otros descuentos ponlos en Otros. En junio y diciembre la empresa hace un recálculo de renta y ese mes puede cambiar.`,
    campos: [din('s', 'Salario por mes', 700), din('o', 'Otros descuentos por mes', 0)],
    calcular(v) { if (!(v.s > 0)) return sinSalario(); const p = planilla(v.s), t = p.neto - pos(v.o); return salida('Recibes por mes', t, [['ISSS (3%)', -p.isss], ['AFP (7.25%)', -p.afp], ['Renta', 0 - p.renta], pos(v.o) && ['Otros descuentos', -v.o], ['Por quincena, aproximado', t / 2]], [`De ${$f(v.s)} te llegan <strong>${$f(t)}</strong>.`, p.renta ? '' : 'Con ese salario no te descuentan renta.'], { barra: [['Tu bolsillo', t, COR.a], ['AFP', p.afp, COR.d], ['ISSS', p.isss, COR.c], ['Renta', p.renta, COR.b]] }); },
    claves: [/salario (neto|liquido)|sueldo|\bafp\b|cuanto (me queda|recibo|cobro)|\bisss\b|descuentos/], desdeTexto: conS
  });

  T({
    id: 'salario-bruto', prioridad: 14, titulo: 'De salario neto a salario nominal', tituloCorto: 'Salario nominal', corto: 'Cuánto pedir para recibir lo que quieres.',
    desc: 'Pon lo que quieres recibir y mira qué salario nominal tienes que negociar y cuánto le cuesta a la empresa.',
    fuentes: [F.descuentos, F.renta, F.patronal], ayuda: `Busca el salario que, después de los descuentos, da lo que pides. ${DESC}`,
    campos: [din('s', 'Quieres recibir por mes', 800)],
    calcular(v) { if (!(v.s > 0)) return sinSalario(); const b = brutoDe(v.s), p = planilla(b), e = patronal(b); return salida('Salario nominal a pedir', b, [['ISSS', p.isss], ['AFP', p.afp], ['Renta', p.renta], ['Costo mensual para la empresa', b + e.isss + e.afp]], `Para recibir ${$f(v.s)} necesitas un salario de <strong>${$f(b)}</strong>.`); },
    claves: [/nominal|bruto/], desdeTexto: conS
  });

  T({
    id: 'salario-minimo', prioridad: 8, titulo: 'Salario mínimo 2027 en El Salvador', tituloCorto: 'Salario mínimo', corto: 'Por sector: mes, día y hora.',
    desc: 'Mira cuánto es el salario mínimo de tu sector por mes, por día y por hora, y cuánto te queda después de los descuentos.',
    fuentes: [F.sm, F.smProx], ayuda: 'Las tarifas rigen desde el 1 de junio de 2025. Al 30 de diciembre de 2026 no había un decreto que las cambiara para 2027. La ley pide revisarlas por lo menos cada tres años, así que la próxima revisión toca a más tardar en 2028.',
    campos: [op('q', 'Sector', 'comercio', SECTORES), din('s', 'Tu salario por mes, para comparar', 450)],
    calcular(v) { const [l, m, d, h] = D.sm[v.q], p = planilla(m), x = pos(v.s) - m; return salida('Mínimo por mes', m, [['Por día', d], ['Por hora', $f(h), 'texto'], ['Recibes, menos ISSS y AFP', p.neto], pos(v.s) && [x >= 0 ? 'Tu salario lo supera por' : 'A tu salario le faltan', Math.abs(x)]], [`En ${l.toLowerCase()} no te pueden pagar menos de <strong>${$f(m)}</strong> por la jornada completa.`, pos(v.s) && x < 0 ? 'Si trabajas jornada completa, puedes denunciarlo en el Ministerio de Trabajo.' : '']); },
    claves: [/salario minimo|sueldo minimo|minimo/], desdeTexto: h => ({ q: /maquila|textil/.test(h.texto) ? 'maquila' : /\bcana\b|beneficio/.test(h.texto) ? 'cafe' : /campo|agro|pesca|cafe/.test(h.texto) ? 'agro' : undefined })
  });

  T({
    id: 'quincena-25', prioridad: 13, titulo: 'Calculadora de la Quincena 25', tituloCorto: 'Quincena 25', corto: 'La mitad de tu salario, en enero.',
    desc: 'Calcula cuánto te toca de la Quincena 25 en enero de 2027, completa o en proporción a los días trabajados.',
    fuentes: [F.q25, F.q25b], ayuda: 'Desde enero de 2027 es obligatoria también en la empresa privada. Es la mitad del salario básico, para quienes ganan hasta 1,500 dólares por mes. Se paga del 15 al 25 de enero, en un solo pago y sin descuentos. Para cobrarla completa hay que tener un año de trabajo al 14 de enero: con menos, se paga por los días trabajados. Las comisiones no cuentan. En el Estado las reglas de tiempo son otras.',
    campos: [din('s', 'Salario básico por mes', 500), dt('a', 'Fecha de ingreso', '2024-06-01'), dt('b', 'Corte', '2027-01-14')],
    calcular(v) { const a = parse(v.a), b = parse(v.b); if (!(v.s > 0)) return sinSalario(); if (!a || !b || b < a) return error('Revisa las fechas.'); if (v.s > D.topeQ25) return salida('Te corresponde', 0, [['Salario máximo para recibirla', D.topeQ25]], 'La ley cubre salarios básicos de hasta 1,500 dólares. Con el tuyo, la empresa no está obligada.'); const d = Math.min(365, dias(a, b) + 1), x = v.s / 2 * d / 365; return salida('Te corresponde', x, [['Días que cuentan', d, 'num'], ['Completa sería', v.s / 2], ['Se paga', 'del 15 al 25 de enero', 'texto'], ['ISSS, AFP y renta', 0]], d >= 365 ? `Te toca completa: <strong>${$f(x)}</strong>, sin descuentos.` : `Por ${d} días te tocan <strong>${$f(x)}</strong>, sin descuentos.`); },
    claves: [/quincena (25|veinticinco)/], desdeTexto: h => ({ s: h.montos.find(x => x !== 25) })
  });

  T({
    id: 'aguinaldo', prioridad: 13, titulo: 'Calculadora de aguinaldo en El Salvador', tituloCorto: 'Aguinaldo', corto: '15, 19 o 21 días según tus años.',
    desc: 'Calcula tu aguinaldo según tu salario y tu antigüedad al 12 de diciembre, y cuánto queda exento de renta.',
    fuentes: [F.aguinaldo], ayuda: 'Son 15 días de salario si tienes de 1 a menos de 3 años, 19 días de 3 a menos de 10 y 21 desde 10. Con menos de un año se paga en proporción. La antigüedad se mira al 12 de diciembre. Desde 2026 se puede pagar del 1 de octubre al 20 de diciembre. En 2026 los primeros 1,500 dólares quedaron libres de renta: esa exención se aprueba cada año, así que falta confirmar la de 2027.',
    campos: [din('s', 'Salario por mes', 600), dt('a', 'Fecha de ingreso', '2022-05-02'), dt('b', 'Corte', '2027-12-12')],
    calcular(v) { const a = parse(v.a), b = parse(v.b); if (!(v.s > 0)) return sinSalario(); if (!a || !b || b <= a) return error('Revisa las fechas.'); const t = antiguedad(a, b).t, k = t < 1 ? 15 * Math.min(1, (dias(a, b) + 1) / 365) : diasAguinaldo(t), x = v.s / 30 * k, g = pos(x - D.exentoAguinaldo); return salida('Tu aguinaldo', x, [['Días que te pagan', k, 'num'], ['Años en la empresa', t, 'num'], ['Salario de un día', v.s / 30], g && ['Parte que paga renta', g]], [`Te corresponden <strong>${$f(x)}</strong>.`, t < 1 ? 'Es la parte proporcional del primer año.' : '']); },
    claves: [/aguinaldo/], desdeTexto: h => { const y = h.anios; return { s: h.montos.find(x => x > 30), a: y ? `${2027 - Math.floor(y)}-06-01` : undefined }; }
  });

  T({
    id: 'vacaciones', prioridad: 10, titulo: 'Calculadora de vacaciones', tituloCorto: 'Vacaciones', corto: '15 días con 30% más.',
    desc: 'Calcula cuánto te pagan por tus vacaciones anuales: 15 días de salario más el recargo del 30%.',
    fuentes: [F.leyes, F.renuncia], ayuda: 'Después de un año de trabajo te corresponden 15 días seguidos, pagados con 30% más. Se pagan antes de salir. La vacación lleva los descuentos normales de ISSS, AFP y renta, junto con el resto del salario del mes.',
    campos: [din('s', 'Salario por mes', 600), dt('a', 'Primer día de vacaciones', '2027-03-15')],
    calcular(v) { const a = parse(v.a); if (!(v.s > 0)) return sinSalario(); if (!a) return error('Revisa la fecha.'); const b = v.s / 2, r = b * 0.3, m = planilla(v.s + r), q = planilla(v.s); return salida('Pago de la vacación', b + r, [['Los 15 días', b], ['Recargo del 30%', r], ['Vuelves a trabajar el', fecha(mas(a, 15)), 'texto'], ['Lo que recibes de más en el mes', m.neto - q.neto]], `Te pagan <strong>${$f(b + r)}</strong> antes de los descuentos. Tu salario del mes sube ${$f(r)}.`); },
    claves: [/vacacion/], desdeTexto: conS
  });

  T({
    id: 'vacacion-proporcional', prioridad: 16, titulo: 'Vacación proporcional al salir', tituloCorto: 'Vacación proporcional', corto: 'Lo que te deben por los meses trabajados.',
    desc: 'Calcula la vacación que te deben pagar por los meses trabajados desde tu último aniversario en la empresa.',
    fuentes: [F.c187, F.renuncia], ayuda: 'Se paga la parte de los 15 días y del 30% que corresponde al tiempo trabajado desde el último aniversario. La ley la reconoce cuando te despiden sin causa o cuando la empresa es responsable, y también en la renuncia con preaviso. Si ya cumpliste un año y no saliste, se debe completa.',
    campos: [din('s', 'Salario por mes', 600), num('k', 'Meses desde tu último aniversario', 7, 'meses'), num('p', 'Vacaciones completas sin tomar', 0)],
    calcular(v) { if (!(v.s > 0)) return sinSalario(); const c = v.s / 2 * 1.3, x = c * Math.min(12, pos(v.k)) / 12, t = x + c * entero(v.p); return salida('Te deben', t, [['Parte del año en curso', x], entero(v.p) && ['Vacaciones pendientes', c * entero(v.p)], ['Una vacación completa', c]], `Por ${n(pos(v.k))} meses corresponden <strong>${$f(x)}</strong>.`); },
    claves: [/vacacion.*(proporcional|pendiente|no )/], desdeTexto: h => ({ s: primero(h), k: h.meses })
  });

  T({
    id: 'valor-hora', prioridad: 12, titulo: 'Cuánto vale tu hora de trabajo', tituloCorto: 'Valor de tu hora', corto: 'De salario mensual a día y hora.',
    desc: 'Pasa tu salario mensual a valor por día y por hora para revisar horas extra, asuetos y descuentos.',
    fuentes: [F.leyes, F.sm], ayuda: 'El salario de un día es el del mes dividido entre 30. La hora sale de dividir el día entre 8. Con el mínimo oficial las cifras cambian unos centavos, porque el decreto usa el promedio de días del año.',
    campos: [din('s', 'Salario por mes', 600)],
    calcular(v) { if (!(v.s > 0)) return sinSalario(); const d = v.s / 30, h = d / 8; return salida('Tu hora vale', h, [['Tu día', d], ['Hora extra de día', h * 2], ['Hora extra de noche', h * 2.5], ['Hora normal de noche', h * 1.25]], `Cada hora común vale <strong>${$f(h)}</strong>.`); },
    claves: [/valor.*hora|cuanto vale.*hora/], desdeTexto: conS
  });

  T({
    id: 'horas-extra', prioridad: 11, titulo: 'Calculadora de horas extra', tituloCorto: 'Horas extra', corto: 'De día al doble; de noche, algo más.',
    desc: 'Calcula cuánto te deben pagar por horas extra de día y de noche según tu salario.',
    fuentes: [F.c169, F.c168, F.leyes], ayuda: 'La hora extra se paga con 100% más. Si es de noche, entre las 7 p. m. y las 6 a. m., primero se suma el 25% de nocturnidad y sobre eso el 100%: queda en dos veces y media la hora común. La jornada normal de día es de 8 horas, con 44 por semana.',
    campos: [din('s', 'Salario por mes', 500), num('a', 'Horas extra de día', 8, 'horas'), num('b', 'Horas extra de noche', 2, 'horas')],
    calcular(v) { if (!(v.s > 0)) return sinSalario(); const h = v.s / 240, a = pos(v.a) * h * 2, b = pos(v.b) * h * 2.5, t = a + b; return salida('Horas extra', t, [['Hora común', h], ['De día', a], ['De noche', b], ['Recibes, menos descuentos', planilla(v.s + t).neto - planilla(v.s).neto]], `Te deben pagar <strong>${$f(t)}</strong> más en el mes.`); },
    claves: [/horas? extra|tiempo extra/], desdeTexto: h => ({ s: primero(h), a: h.horas })
  });

  T({
    id: 'trabajo-nocturno', prioridad: 18, titulo: 'Recargo por trabajo nocturno', tituloCorto: 'Nocturnidad', corto: '25% más entre las 7 p. m. y las 6 a. m.',
    desc: 'Calcula el recargo del 25% por las horas que trabajas de noche dentro de tu jornada normal.',
    fuentes: [F.c168, F.leyes], ayuda: 'El trabajo de noche se paga por lo menos con 25% más que el de día. La noche va de las 7 p. m. a las 6 a. m. La jornada nocturna es de 7 horas, con 39 por semana.',
    campos: [din('s', 'Salario por mes', 500), num('h', 'Horas de noche por turno', 7, 'horas'), num('k', 'Noches en el mes', 22, 'noches')],
    calcular(v) { if (!(v.s > 0)) return sinSalario(); const q = pos(v.h) * pos(v.k), t = v.s / 240 * 0.25 * q; return salida('Recargo del mes', t, [['Horas de noche', q, 'num', 'horas'], ['Recargo por hora', $f(v.s / 960), 'texto'], ['Salario con recargo', v.s + t]], `Te corresponden <strong>${$f(t)}</strong> más por mes.`); },
    claves: [/noctur|de noche/], desdeTexto: conS
  });

  T({
    id: 'asueto-trabajado', prioridad: 15, titulo: 'Trabajar en un día de asueto', tituloCorto: 'Asueto trabajado', corto: 'Ese día se paga doble.',
    desc: 'Calcula cuánto te deben pagar si trabajas en un asueto, con sus horas extra.',
    fuentes: [F.c192, F.c190], ayuda: 'Si trabajas en un asueto te pagan el salario de ese día más un recargo del 100%. Las horas extra de ese día se calculan sobre ese pago doble, así que valen cuatro veces la hora común. Como tu salario mensual ya incluye el día, lo nuevo es el recargo.',
    campos: [din('s', 'Salario por mes', 500), num('d', 'Asuetos trabajados', 1, 'días'), num('e', 'Horas extra en esos días', 0, 'horas')],
    calcular(v) { if (!(v.s > 0 && v.d > 0)) return error('Completa el salario y los días.'); const d = v.s / 30, r = d * v.d, e = pos(v.e) * d / 8 * 4; return salida('Te suman al mes', r + e, [['Un día normal', d], ['Valor del asueto trabajado', d * 2], e && ['Horas extra', e]], `Además de tu salario te corresponden <strong>${$f(r + e)}</strong>.`); },
    claves: [/(trabaj|pag).*(asueto|feriado)|asueto trabajado/], desdeTexto: h => ({ s: primero(h), d: h.dias })
  });

  T({
    id: 'descanso-trabajado', prioridad: 18, titulo: 'Trabajar en tu día de descanso', tituloCorto: 'Descanso trabajado', corto: '50% más y otro día libre pagado.',
    desc: 'Calcula cuánto te pagan si trabajas en tu día de descanso semanal y qué más te corresponde.',
    fuentes: [F.c175], ayuda: 'Si aceptas trabajar en tu día de descanso, te pagan ese día con un recargo de por lo menos 50% y te dan otro día libre pagado para compensar. El salario mensual ya incluye el día básico.',
    campos: [din('s', 'Salario por mes', 500), num('d', 'Días de descanso trabajados', 1, 'días')],
    calcular(v) { if (!(v.s > 0 && v.d > 0)) return error('Completa el salario y los días.'); const d = v.s / 30, r = d * 0.5 * v.d; return salida('Pago por esos días', (d * 1.5) * v.d, [['Salario del día', d * v.d], ['Recargo del 50%', r], ['Días libres que te deben', v.d, 'num']], `Por ${n(v.d)} ${v.d === 1 ? 'día' : 'días'} corresponden <strong>${$f(d * 1.5 * v.d)}</strong>, más ${n(v.d)} de descanso pagado.`); },
    claves: [/(domingo|dia de descanso|septimo)/], desdeTexto: h => ({ s: primero(h), d: h.dias })
  });

  T({
    id: 'dias-trabajados', prioridad: 20, titulo: 'Salario de un mes incompleto', tituloCorto: 'Días trabajados', corto: 'Cuando entras, sales o faltas.',
    desc: 'Calcula cuánto te pagan si trabajaste solo una parte del mes.',
    fuentes: [F.leyes, F.descuentos], ayuda: 'El mes se cuenta de 30 días. Una falta sin permiso hace perder ese día y también el pago del descanso de la semana: por eso puedes sumar esos días aparte.',
    campos: [din('s', 'Salario por mes', 500), num('d', 'Días a pagar', 18, 'días')],
    calcular(v) { if (!(v.s > 0)) return sinSalario(); const d = Math.min(30, pos(v.d)), t = v.s * d / 30; return salida('Te pagan', t, [['Valor del día', v.s / 30], ['Menos descuentos', planilla(t).neto], ['Días que no se pagan', 30 - d, 'num']], `Por ${n(d)} días corresponden <strong>${$f(t)}</strong>.`); },
    claves: [/dias trabajados|mes incompleto|falta/], desdeTexto: h => ({ s: primero(h), d: h.dias })
  });

  const fechas = v => { const a = parse(v.a), b = parse(v.b); return a && b && b > a ? { a, b, t: antiguedad(a, b) } : null; };
  const camposFin = () => [din('s', 'Último salario por mes', 600), dt('a', 'Fecha de ingreso', INI), dt('b', 'Fecha de salida', FIN)];
  T({
    id: 'indemnizacion', prioridad: 12, titulo: 'Calculadora de indemnización por despido', tituloCorto: 'Indemnización por despido', corto: 'Un mes por año, más lo pendiente.',
    desc: 'Calcula tu indemnización si te despiden sin causa, con vacación, aguinaldo y Quincena 25 en proporción.',
    fuentes: [F.despido, F.leyes, F.q25b], ayuda: `Son 30 días de salario por cada año, y la parte que toque por la fracción. El mínimo son 15 días. El salario de un día que se toma no puede pasar de cuatro mínimos: ${$f(SM[2] * 4)} en comercio, servicios e industria. Se suman la vacación, el aguinaldo y la Quincena 25 en proporción, y los días del mes. Si no hubo causa justa, puedes reclamar en el Ministerio de Trabajo: actúa rápido, porque los plazos son cortos.`,
    campos: camposFin(),
    calcular(v) {
      const f = fechas(v); if (!(v.s > 0)) return sinSalario(); if (!f) return error('Revisa las fechas.'); const i = porAnios(v.s, f.t.t, 30, 4), x = Math.max(i.x, Math.min(v.s / 30, i.tope) * 15), p = pendientes(v.s, f.a, f.b), o = p.mes + p.vac + p.agui + p.q25, t = x + o;
      return salida('Total aproximado', t, [['Indemnización', x], ['Años que cuentan', f.t.t, 'num'], ['Vacación proporcional', p.vac], ['Aguinaldo proporcional', p.agui], p.q25 && ['Quincena 25 proporcional', p.q25], ['Días del mes', p.mes]], [`Te corresponden cerca de <strong>${$f(t)}</strong>.`, i.topado ? 'Tu salario pasa el tope, así que la indemnización se calcula con el máximo.' : '', 'La cuenta usa el mínimo de comercio para el tope.'], { barra: [['Indemnización', x, COR.b], ['Vacación', p.vac, COR.a], ['Aguinaldo', p.agui, COR.c], ['Quincena 25 y días', p.q25 + p.mes, COR.d]] });
    },
    claves: [/desp(ido|idieron|iden|edir)|indemniza|me echaron|liquidacion/], desdeTexto: conS
  });

  T({
    id: 'renuncia', prioridad: 11, titulo: 'Cuánto te pagan si renuncias', tituloCorto: 'Renuncia voluntaria', corto: '15 días por año desde los 2 años.',
    desc: 'Calcula la prestación por renuncia voluntaria, con vacación, aguinaldo y Quincena 25, y la fecha de tu preaviso.',
    fuentes: [F.renuncia], ayuda: `Con dos años o más de trabajo seguido te corresponden 15 días de salario por año. El salario de un día no puede pasar de dos mínimos: ${$f(SM[2] * 2)} en comercio, servicios e industria. Hay que avisar por escrito 15 días antes, o 30 si tienes un puesto de dirección o especializado. La empresa tiene 15 días para pagarte desde que la renuncia se hace efectiva.`,
    campos: [...camposFin(), op('p', 'Preaviso', '15', [['15', '15 días'], ['30', '30 días: jefaturas y especializados']])],
    calcular(v) {
      const f = fechas(v); if (!(v.s > 0)) return sinSalario(); if (!f) return error('Revisa las fechas.'); const ok = f.t.t >= 2, i = porAnios(v.s, f.t.t, 15, 2), x = ok ? i.x : 0, p = pendientes(v.s, f.a, f.b), t = x + p.mes + p.vac + p.agui + p.q25;
      return salida('Total aproximado', t, [['Prestación por renuncia', x], ['Vacación proporcional', p.vac], ['Aguinaldo proporcional', p.agui], p.q25 && ['Quincena 25 proporcional', p.q25], ['Días del mes', p.mes], ['Avisa antes del', fecha(mas(f.b, -v.p)), 'texto']], [`Te corresponden cerca de <strong>${$f(t)}</strong>.`, ok ? '' : 'Con menos de dos años no hay prestación por renuncia: solo lo pendiente.', ok && i.topado ? 'Tu salario pasa el tope de dos mínimos.' : '']);
    },
    claves: [/renunci|preaviso/], desdeTexto: conS
  });

  T({
    id: 'contrato-a-plazo', prioridad: 19, titulo: 'Despido antes de que termine el contrato', tituloCorto: 'Contrato a plazo', corto: 'Te pagan el tiempo que faltaba, con un tope.',
    desc: 'Calcula la indemnización si te despiden sin causa antes de la fecha final de tu contrato.',
    fuentes: [F.despido], ayuda: 'En un contrato con fecha de fin, la indemnización es el salario del tiempo que faltaba. No puede ser mayor que la que te tocaría con un contrato indefinido, que es de 30 días por año con un mínimo de 15.',
    campos: [din('s', 'Salario por mes', 500), num('k', 'Meses trabajados', 8, 'meses'), num('r', 'Meses que faltaban', 4, 'meses')],
    calcular(v) { if (!(v.s > 0 && v.r > 0)) return error('Completa el salario y los meses que faltaban.'); const r = v.s * v.r, i = Math.max(porAnios(v.s, pos(v.k) / 12, 30, 4).x, Math.min(v.s / 30, SM[2] * 4) * 15), x = Math.min(r, i); return salida('Indemnización', x, [['Salario que faltaba', r], ['Tope: como contrato indefinido', i]], `Te corresponden <strong>${$f(x)}</strong>, más vacación, aguinaldo y Quincena 25 en proporción.`); },
    claves: [/contrato.*(plazo|temporal|termin)/], desdeTexto: h => ({ s: primero(h), k: h.meses })
  });

  T({
    id: 'incapacidad-isss', prioridad: 13, titulo: 'Incapacidad del ISSS: cuánto te pagan', tituloCorto: 'Incapacidad del ISSS', corto: '75% desde el cuarto día.',
    desc: 'Calcula cuánto paga el ISSS por una incapacidad por enfermedad o accidente de trabajo y qué parte pone la empresa.',
    fuentes: [F.isss, F.c307], ayuda: 'Por enfermedad o accidente común el ISSS paga 75% desde el cuarto día. Por accidente de trabajo, desde el segundo. El salario que se toma en cuenta llega hasta 1,000 dólares por mes. Los primeros días quedan a cargo de la empresa: el Código de Trabajo fija por lo menos 75%, y muchas pagan más. Puede durar hasta 52 semanas por la misma enfermedad.',
    campos: [din('s', 'Salario por mes', 600), num('d', 'Días de incapacidad', 10, 'días'), op('q', 'Motivo', 'e', [['e', 'Enfermedad o accidente común'], ['t', 'Accidente de trabajo']]), pct('p', 'Lo que paga tu empresa los primeros días', 75)],
    calcular(v) { if (!(v.s > 0 && v.d > 0)) return error('Completa el salario y los días.'); const k = v.q === 't' ? 1 : 3, e = Math.min(k, v.d), i = pos(v.d - k), a = v.s / 30 * e * pos(v.p) / 100, b = Math.min(v.s, D.topeIsss) / 30 * 0.75 * i, x = v.s / 30 * v.d; return salida('Recibes por esos días', a + b, [['De la empresa', a], [`Del ISSS, por ${n(i)} días`, b], ['Trabajando ganarías', x], ['Diferencia', x - a - b]], `Por ${n(v.d)} días recibes cerca de <strong>${$f(a + b)}</strong>.`, { barra: [['ISSS', b, COR.a], ['Empresa', a, COR.c], ['Lo que pierdes', x - a - b, COR.b]] }); },
    claves: [/incapacidad|enfermedad|accidente/], desdeTexto: h => ({ s: primero(h), d: h.dias })
  });

  T({
    id: 'licencia-maternidad', prioridad: 14, titulo: 'Licencia de maternidad: fechas y pago', tituloCorto: 'Licencia de maternidad', corto: '16 semanas pagadas.',
    desc: 'Calcula cuándo termina tu licencia de maternidad y cuánto te paga el ISSS por los 112 días.',
    fuentes: [F.isss, F.c309, F.c312], ayuda: 'Son 16 semanas, o 112 días, y al menos 10 semanas tienen que ser después del parto. El ISSS paga 100% del salario con el que cotizas, hasta 1,000 dólares por mes. Al volver tienes una hora diaria para lactancia, pagada, que puedes partir en dos pausas de 30 minutos.',
    campos: [dt('a', 'Inicio de la licencia', '2027-02-01'), dt('p', 'Fecha probable de parto', '2027-03-01'), din('s', 'Salario por mes', 600)],
    calcular(v) { const a = parse(v.a), p = parse(v.p); if (!a || !p || !(v.s > 0)) return error('Completa las fechas y el salario.'); const f = mas(a, 111), t = Math.min(v.s, D.topeIsss) / 30 * 112, q = dias(p, f); if (p < a) return error('El inicio tiene que ser antes del parto.'); return salida('Tu licencia termina el', fecha(f), [['Días', 112, 'num'], ['Te paga el ISSS', t], ['Semanas después del parto', Math.max(0, q) / 7, 'num'], ['Vuelves el', fecha(mas(f, 1)), 'texto']], [`Vuelves el <strong>${fecha(mas(f, 1))}</strong>.`, q < 70 ? 'Quedan menos de 10 semanas después del parto: conviene empezar la licencia más tarde.' : ''], { f: 'texto' }); },
    claves: [/maternidad|embaraz|parto/], desdeTexto: conS
  });

  T({
    id: 'licencia-paternidad', prioridad: 17, titulo: 'Licencia de paternidad', corto: 'Tres días pagados.',
    desc: 'Mira hasta qué día puedes usar los tres días de licencia de paternidad y cuánto valen.',
    fuentes: [F.paternidad], ayuda: 'Son tres días con salario por nacimiento o adopción. Puedes tomarlos seguidos desde el nacimiento o repartirlos en los primeros 15 días. La empresa puede pedirte la partida de nacimiento.',
    campos: [dt('a', 'Fecha de nacimiento', '2027-02-01'), din('s', 'Salario por mes', 600)],
    calcular(v) { const a = parse(v.a); if (!a) return error('Revisa la fecha.'); return salida('Úsalos hasta el', fecha(mas(a, 15)), [['Días con salario', 3, 'num'], pos(v.s) && ['Lo que valen', v.s / 10]], `Tienes tres días y vencen el <strong>${fecha(mas(a, 15))}</strong>.`, { f: 'texto' }); },
    claves: [/paternidad|nacio mi hij/]
  });

  T({
    id: 'permiso-por-duelo', prioridad: 21, titulo: 'Permiso por duelo o enfermedad de un familiar', tituloCorto: 'Permiso familiar', corto: 'Dos días pagados por mes, hasta 15 al año.',
    desc: 'Calcula cuántos días de permiso pagado te quedan por muerte o enfermedad grave de un familiar.',
    fuentes: [F.duelo, F.despido], ayuda: 'La empresa tiene que darte permiso para cumplir obligaciones familiares urgentes, como la muerte o la enfermedad grave de tu pareja, padres, hijos o personas que dependen de ti. Paga dos días por mes y hasta 15 por año. Los hermanos no están nombrados en la ley: pregunta en tu empresa.',
    campos: [din('s', 'Salario por mes', 600), num('m', 'Días que necesitas este mes', 3, 'días'), num('u', 'Días que ya usaste este año', 2, 'días')],
    calcular(v) { if (!(v.s > 0)) return sinSalario(); const k = Math.min(2, pos(v.m), pos(15 - pos(v.u))), r = pos(pos(v.m) - k); return salida('Días con salario', k, [['Días sin salario', r, 'num'], ['Dejas de ganar', v.s / 30 * r], ['Te quedan en el año', pos(15 - pos(v.u) - k), 'num']], `Te pagan <strong>${n(k)} ${k === 1 ? 'día' : 'días'}</strong> este mes.`, { f: 'num', u: 'días' }); },
    claves: [/duelo|falleci|permiso/], desdeTexto: h => ({ m: h.dias })
  });

  T({
    id: 'dos-trabajos', prioridad: 19, titulo: 'Descuentos con dos trabajos', tituloCorto: 'Dos trabajos', corto: 'El segundo lleva 10% de renta.',
    desc: 'Calcula cuánto recibes si tienes dos empleos en planilla y cuánta renta te descuenta cada uno.',
    fuentes: [F.renta, F.descuentos], ayuda: 'La tabla de renta se aplica al trabajo donde ganas más. En el otro te retienen 10%. Si la suma de los dos no llega al mínimo que paga renta, no se retiene. En los dos se cotiza a la AFP y al ISSS. Avisa a cada empresa en enero, y cuando cambien tus ingresos. Al declarar en abril se ajusta todo.',
    campos: [din('s', 'Salario mayor', 800), din('t', 'Salario menor', 400)],
    calcular(v) { if (!(v.s > 0 && v.t > 0)) return error('Completa los dos salarios.'); const g = Math.max(v.s, v.t), m = Math.min(v.s, v.t), a = planilla(g), b = planilla(m), r = a.base + b.base > 550 ? b.base * 0.1 : 0, t = a.neto + b.base - r; return salida('Recibes entre los dos', t, [['Del trabajo mayor', a.neto], ['Del menor', b.base - r], ['Renta en el mayor', a.renta], ['Renta en el menor', r]], `Sumando los dos te quedan <strong>${$f(t)}</strong> por mes.`); },
    claves: [/dos (trabajos|empleos)|segundo (trabajo|empleo)/], desdeTexto: h => ({ s: h.montos[0], t: h.montos[1] })
  });

  T({
    id: 'aumento-de-salario', prioridad: 16, titulo: 'Cuánto te queda de un aumento', tituloCorto: 'Aumento de salario', corto: 'Después de ISSS, AFP y renta.',
    desc: 'Mira cuánto sube tu pago después de los descuentos y si el aumento le gana a la inflación.',
    fuentes: [F.descuentos, F.inflacion], ayuda: `Compara el salario neto de antes y de después. La inflación anual fue de ${n(D.inflacion)}% en noviembre de 2026: si tu aumento es menor, compras menos que hace un año.`,
    campos: [din('s', 'Salario actual', 700), pct('p', 'Aumento', 6)],
    calcular(v) { if (!(v.s > 0)) return sinSalario(); const b = v.s * (1 + pos(v.p) / 100), x = planilla(b).neto - planilla(v.s).neto, g = pos(v.p) - D.inflacion; return salida('Recibes de más por mes', x, [['Salario nuevo', b], ['Aumento nominal', b - v.s], ['Se va en descuentos', b - v.s - x], ['Contra la inflación', g, 'pct']], `De ${$f(b - v.s)} de aumento te quedan <strong>${$f(x)}</strong>. ${g >= 0 ? 'Le gana a la inflación.' : 'No alcanza a la inflación del último año.'}`); },
    claves: [/aumento/], desdeTexto: h => ({ s: primero(h), p: h.pct })
  });

  T({
    id: 'ingreso-anual', prioridad: 16, titulo: 'Cuánto ganas en un año', tituloCorto: 'Ingreso anual', corto: 'Con aguinaldo, Quincena 25 y vacación.',
    desc: 'Suma los doce salarios, el aguinaldo, la Quincena 25 y el recargo de vacaciones para ver tu ingreso real del año.',
    fuentes: [F.aguinaldo, F.q25, F.descuentos], ayuda: 'Suma lo que recibes cada mes después de descuentos, el aguinaldo según tus años, la Quincena 25 si ganas hasta 1,500 dólares y el 30% de la vacación. No cuenta el recálculo de renta.',
    campos: [din('s', 'Salario por mes', 700), num('y', 'Años en la empresa', 4, 'años')],
    calcular(v) { if (!(v.s > 0)) return sinSalario(); const p = planilla(v.s), l = p.neto * 12, a = v.s / 30 * diasAguinaldo(pos(v.y)), q = v.s <= D.topeQ25 ? v.s / 2 : 0, w = planilla(v.s * 1.15).neto - p.neto, t = l + a + q + w; return salida('Recibes en el año', t, [['Los doce salarios', l], ['Aguinaldo', a], q && ['Quincena 25', q], ['Recargo de vacación', w], ['Promedio por mes', t / 12]], `En el año recibes cerca de <strong>${$f(t)}</strong>.`, { barra: [['Salarios', l, COR.a], ['Aguinaldo', a, COR.c], ['Quincena 25', q, COR.d], ['Vacación', w, COR.e]] }); },
    claves: [/(salario|gano|ganas|ingreso).*(anual|al ano|en un ano)/], desdeTexto: h => ({ s: primero(h), y: h.anios })
  });

  T({
    id: 'empleada-domestica', prioridad: 15, titulo: 'Trabajo doméstico: pago y prestaciones', tituloCorto: 'Trabajo doméstico', corto: 'Salario, aguinaldo, vacación y ISSS.',
    desc: 'Calcula cuánto cuesta por mes y por año una trabajadora del hogar con sus prestaciones.',
    fuentes: [{ t: 'Miblog: cuánto pagar a una empleada doméstica', url: 'https://miblog.org/cuanto-pagar-a-una-empleada-domestica-en-el-salvador/' }, F.aguinaldo], ayuda: 'No hay una tarifa mínima propia para el trabajo en casas: como referencia se usa la de comercio. Tiene derecho a aguinaldo, a 15 días de vacación con 30% más y a los asuetos. La inscripción al ISSS para el hogar es de salud: 7.5% la paga la casa y 3% la trabajadora. Incluimos la Quincena 25 con las mismas reglas de la empresa privada: confírmalo en el Ministerio de Trabajo.',
    campos: [din('s', 'Salario por mes', 400), num('y', 'Años trabajando', 2, 'años'), siNo('i', '¿Está inscrita en el ISSS?', 'si')],
    calcular(v) { if (!(v.s > 0)) return error('Escribe el salario.'); const i = v.i === 'si' ? Math.min(v.s, 1000) * 0.075 : 0, a = v.s / 30 * diasAguinaldo(pos(v.y)), w = v.s * 0.15, q = v.s <= D.topeQ25 ? v.s / 2 : 0, t = (v.s + i) * 12 + a + w + q; return salida('Costo promedio por mes', t / 12, [['Salario e ISSS de cada mes', v.s + i], ['Aguinaldo', a], ['Recargo de vacación', w], q && ['Quincena 25', q], ['Total del año', t]], [`Reserva cerca de <strong>${$f(t / 12)}</strong> por mes para cubrir todo.`, v.s < SM[1] ? `Es menos que el mínimo de comercio (${$f(SM[1])}), que se usa como referencia para jornada completa.` : '']); },
    claves: [/domestica|empleada|trabajadora del hogar/], desdeTexto: conS
  });

  T({
    id: 'embargo-de-salario', prioridad: 20, titulo: 'Cuánto te pueden embargar del salario', tituloCorto: 'Embargo de salario', corto: 'El mínimo no se toca.',
    desc: 'Calcula la parte de tu salario que un juez puede embargar por deudas.',
    fuentes: [F.c133, F.sm], ayuda: 'El salario mínimo no se puede embargar. De lo que pasa de ahí, hasta 20%. La cuota alimenticia es la excepción: puede tocar también el mínimo, y su monto lo fija la Procuraduría o un juez. La Quincena 25 no se puede embargar.',
    campos: [din('s', 'Salario por mes', 900), op('q', 'Sector', 'comercio', SECTORES)],
    calcular(v) { if (!(v.s > 0)) return sinSalario(); const m = D.sm[v.q][1], x = pos(v.s - m) * 0.2; return salida('Pueden embargarte hasta', x, [['Mínimo protegido', m], ['Parte por encima del mínimo', pos(v.s - m)], ['Por año', x * 12]], x ? `Hasta <strong>${$f(x)}</strong> por mes, en total.` : 'Ganas el mínimo o menos: por deudas comunes no te pueden embargar.'); },
    claves: [/embarg/], desdeTexto: conS
  });

  T({
    id: 'renta-por-quincena', prioridad: 17, titulo: 'Descuentos por quincena o por semana', tituloCorto: 'Pago por quincena', corto: 'Con las tablas propias de cada período.',
    desc: 'Calcula los descuentos de tu quincena o de tu semana con las tablas de renta oficiales de cada período.',
    fuentes: [F.renta], ayuda: 'Hacienda publica una tabla para cada forma de pago. Por quincena no se paga renta hasta 275 dólares, y por semana hasta 137.50, después de restar ISSS y AFP. El tope del ISSS se reparte según el período.',
    campos: [din('s', 'Lo que ganas en ese período', 400), op('q', 'Te pagan por', 'quincena', [['quincena', 'Quincena'], ['semana', 'Semana'], ['mes', 'Mes']])],
    calcular(v) { if (!(v.s > 0)) return sinSalario(); const k = { quincena: 2, semana: 52 / 12, mes: 1 }[v.q], i = Math.min(v.s, 1000 / k) * 0.03, a = v.s * 0.0725, b = v.s - i - a, r = renta(b, v.q).x; return salida('Recibes', b - r, [['ISSS', i], ['AFP', a], ['Renta', r]], `De ${$f(v.s)} por ${v.q} te quedan <strong>${$f(b - r)}</strong>.`); },
    claves: [/quincenal|por (quincena|semana)|semanal/], desdeTexto: h => ({ s: primero(h), q: /seman/.test(h.texto) ? 'semana' : 'quincena' })
  });
})();
