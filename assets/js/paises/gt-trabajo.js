/* Guatemala: salario, prestaciones, jornadas y terminación del contrato */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.gt.util;
  const { $f, n, D, F, entero, pos, isrEmpleado, neto, HORAS, valorHora, parse, mas, dias, fecha, antiguedad, periodo, pendientes, error, salida, R, din, pct, dt, num, op, siNo, COR, primero, REG } = U;
  const T = d => R(Object.assign({ cat: 'trabajo' }, d));
  const conS = h => ({ s: primero(h) }), sinSueldo = () => error('Escribe tu salario.');
  const FIN = '2027-01-31', INI = '2023-03-15';
  const JOR = Object.entries(HORAS).map(([k, x]) => [k, x[0]]), jornada = () => op('j', 'Tu jornada', 'd', JOR);
  const SAL = 'Salario por mes, sin la bonificación', ACT = Object.entries(D.minimo).map(([k, x]) => [k, x[0]]);
  const deAct = h => /maquila|exporta/.test(h.texto) ? 'ma' : /agricol|finca|campo/.test(h.texto) ? 'ag' : undefined;
  const BON = 'La bonificación incentivo de Q250 no cuenta para esta prestación.';

  T({
    id: 'salario-neto', prioridad: 9, titulo: 'Calculadora de salario neto', tituloCorto: 'Salario neto', corto: 'Menos IGSS e ISR, más la bonificación.',
    desc: 'Calcula cuánto recibes por mes y por quincena después del IGSS y el ISR, con la bonificación incentivo.',
    fuentes: [F.igss, F.isr], ayuda: `Al salario se le descuenta 4.83% de IGSS. La bonificación incentivo, de por lo menos Q250, no paga IGSS pero sí cuenta para el ISR. En 2027 los empleados restan ${$f(D.isrDeduccion)} de su ingreso del año y pagan 5% por lo que pasa. El patrono lo retiene en partes.`,
    campos: [din('s', SAL, 6500), din('b', 'Bonificación por mes', D.bono), din('o', 'Otros descuentos por mes', 0)],
    calcular(v) {
      if (!(v.s > 0)) return sinSueldo(); const r = neto(v.s, pos(v.b)), t = r.x - pos(v.o);
      return salida('Recibes por mes', t, [['Por quincena', t / 2], ['Salario más bonificación', v.s + pos(v.b)], ['IGSS (4.83%)', 0 - r.igss], ['ISR', 0 - r.isr], pos(v.o) && ['Otros descuentos', 0 - v.o]], [`Te llegan <strong>${$f(t)}</strong> por mes.`, r.isr ? '' : 'Con ese ingreso no pagas ISR en 2027.'], { barra: [['Recibes', pos(t), COR.a], ['IGSS', r.igss, COR.d], ['ISR', r.isr, COR.b], ['Otros', pos(v.o), COR.c]] });
    },
    claves: [/(salario|sueldo) (neto|liquido)|cuanto (me queda|recibo|cobro)/], desdeTexto: conS
  });

  T({
    id: 'salario-bruto', prioridad: 14, titulo: 'De salario neto a salario bruto', tituloCorto: 'Salario bruto', corto: 'Cuánto pedir para recibir lo que quieres.',
    desc: 'Pon lo que quieres recibir en tu cuenta y mira qué salario tienes que negociar.',
    fuentes: [F.igss, F.isr], ayuda: 'Busca el salario que, con Q250 de bonificación y menos el IGSS y el ISR, da lo que pides. No cuenta la rebaja por la planilla del IVA, que recuperas aparte.',
    campos: [din('s', 'Quieres recibir por mes', 7000)],
    calcular(v) { if (!(v.s > D.bono)) return error('Escribe un monto mayor a Q250.'); let a = 0, b = v.s * 2; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (neto(m).x < v.s) a = m; else b = m; } const r = neto(b); return salida('Salario a pedir', b, [['Más la bonificación', D.bono], ['IGSS', r.igss], ['ISR', r.isr], ['Le cuesta al patrono, con su cuota', b * (1 + D.patronal / 100) + D.bono]], `Para recibir ${$f(v.s)} pide <strong>${$f(b)}</strong> más Q250 de bonificación.`); },
    claves: [/bruto/], desdeTexto: conS
  });

  T({
    id: 'salario-minimo', prioridad: 8, titulo: 'Salario mínimo en Guatemala 2027', tituloCorto: 'Salario mínimo', corto: 'Por actividad y por departamento.',
    desc: 'Mira el salario mínimo de 2027 por mes, por día y por hora según tu actividad y tu departamento, y revisa si te pagan menos.',
    fuentes: [F.minimo, F.minimoTabla], ayuda: 'Hay tres mínimos (no agrícola, agrícola y de exportadora o maquila) y dos zonas: el departamento de Guatemala y el resto del país. Rigen desde el 1 de enero de 2027 por el Acuerdo Gubernativo 244-2026. Aparte te toca la bonificación incentivo de Q250.',
    campos: [op('a', 'Actividad', 'no', ACT), op('r', 'Dónde trabajas', '0', REG), din('s', 'Lo que ganas por mes, sin bonificación (opcional)', '')],
    calcular(v) { const x = D.minimo[v.a], [d, m] = x[1 + +v.r], a = D.minimo26[v.a][+v.r], r = neto(m).x; return salida('Mínimo por mes, con bonificación', m + D.bono, [['Salario', m], ['Bonificación incentivo', D.bono], ['Por día', d], ['Por hora de día', d / 8], ['Recibes, menos IGSS', r], ['En 2026 era, con bonificación', a + D.bono], v.s > 0 && [v.s >= m - .5 ? 'Ganas sobre el mínimo' : 'Te faltan por mes', Math.abs(v.s - m)]], [`${x[0]}, ${+v.r ? 'fuera del departamento de Guatemala' : 'en el departamento de Guatemala'}: <strong>${$f(m + D.bono)}</strong> al mes.`, v.s > 0 && v.s < m - .5 ? 'Tu salario está por debajo del mínimo. Puedes denunciarlo gratis en la Inspección General de Trabajo.' : '']); },
    claves: [/(salario|sueldo) minimo|minimo.*(hora|mes|dia)/], desdeTexto: h => ({ a: deAct(h), r: /interior|xela|quetzaltenango|coban|peten|escuintla|huehue|otro departamento/.test(h.texto) ? '1' : undefined })
  });

  T({
    id: 'historia-salario-minimo', prioridad: 19, titulo: 'Cómo subió el salario mínimo por año', tituloCorto: 'Historia del mínimo', corto: 'De 2018 a 2027 en un cuadro.',
    desc: 'Mira cuánto era el salario mínimo de Guatemala cada año desde 2018 y compara tu salario de entonces con el de hoy.',
    fuentes: [F.minimoHistoria], ayuda: 'Es el mínimo no agrícola por mes, sin la bonificación. Hasta 2022 era igual en todo el país; desde 2023 son los valores del departamento de Guatemala.',
    campos: [op('y', 'Año', '2020', Object.keys(D.minimoHistoria).slice(0, -1).map(y => [y, y])), din('s', 'Lo que ganabas ese año', 4000)],
    calcular(v) { const H = D.minimoHistoria, a = H[v.y], b = H[2027], q = pos(v.s) / a; return salida('El mínimo subió', (b / a - 1) * 100, [[`Mínimo en ${v.y}`, a], ['Mínimo en 2027', b], q && ['Tu salario era, en mínimos', q, 'num'], q && ['Para ganar igual en mínimos hoy', q * b]], [`De ${v.y} a 2027 pasó de ${$f(a)} a <strong>${$f(b)}</strong>.`], { f: 'pct', ranking: undefined, html: `<div class="tabla-ancha"><table><thead><tr><th scope="col">Año</th><th scope="col">Por mes</th><th scope="col">Con bonificación</th></tr></thead><tbody>${Object.entries(H).map(([y, x]) => `<tr><th scope="row">${y}</th><td>${$f(x)}</td><td>${$f(x + D.bono)}</td></tr>`).join('')}</tbody></table></div>` }); },
    claves: [/(historia|evolucion|cuanto era|subio).*minimo|minimo.*(20[12]\d)/]
  });

  T({
    id: 'valor-hora', prioridad: 13, titulo: 'Cuánto vale tu hora de trabajo', tituloCorto: 'Valor de tu hora', corto: 'Según tu salario y tu jornada.',
    desc: 'Pasa tu salario mensual a valor por hora y por día para revisar horas extras, asuetos y ausencias.',
    fuentes: [F.extras], ayuda: 'El salario del mes se divide entre 30 días y el día entre las horas de la jornada: 8 de día, 7 la mixta y 6 la de noche. El Código no fija un divisor: es la forma más usada.',
    campos: [din('s', SAL, 5000), jornada()],
    calcular(v) { if (!(v.s > 0)) return sinSueldo(); const h = valorHora(v.s, v.j); return salida('Tu hora vale', h, [['Tu día', v.s / 30], ['Hora extra', h * 1.5], ['Minuto', h / 60]], `Cada hora común vale <strong>${$f(h)}</strong> y la extra ${$f(h * 1.5)}.`); },
    claves: [/valor.*hora|cuanto vale.*hora|por hora/], desdeTexto: conS
  });

  T({
    id: 'horas-extra', prioridad: 11, titulo: 'Calculadora de horas extras', tituloCorto: 'Horas extras', corto: '50% más por cada hora.',
    desc: 'Calcula cuánto te deben pagar por tus horas extras según tu salario y tu jornada.',
    fuentes: [F.extras, F.codigo], ayuda: 'La hora extra se paga con por lo menos 50% de recargo (artículo 121 del Código de Trabajo). La jornada común de día es de 8 horas y 44 por semana; la mixta, 7 y 42, y la nocturna, 6 y 36. Sumando las extras no se puede pasar de 12 horas por día, salvo excepciones.',
    campos: [din('s', SAL, 5000), jornada(), num('h', 'Horas extras del mes', 12, 'horas')],
    calcular(v) { if (!(v.s > 0)) return sinSueldo(); if (!(v.h > 0)) return error('Escribe las horas.'); const h = valorHora(v.s, v.j), t = h * 1.5 * v.h; return salida('Te deben pagar', t, [['Hora común', h], ['Hora extra', h * 1.5], ['Menos IGSS', t * (1 - D.igss / 100)], ['Suman a tu próximo aguinaldo', t / 12], ['Suman a tu próximo Bono 14', t / 12]], `Por ${n(v.h)} horas extras corresponden <strong>${$f(t)}</strong>.`); },
    claves: [/horas? extra/], desdeTexto: h => ({ s: primero(h), h: h.horas })
  });

  T({
    id: 'asueto-trabajado', prioridad: 15, titulo: 'Cuánto te pagan por trabajar un asueto', tituloCorto: 'Asueto trabajado', corto: 'Tu día y las horas con recargo.',
    desc: 'Calcula cuánto te corresponde si trabajas un feriado o asueto en Guatemala.',
    fuentes: [F.asueto, F.codigo], ayuda: 'Si ganas por mes, el asueto ya está pagado en tu salario. Si lo trabajas, esas horas se pagan además como extraordinarias, con 50% de recargo (artículos 121, 127 y 128).',
    campos: [din('s', SAL, 5000), jornada(), num('h', 'Horas trabajadas', 8, 'horas')],
    calcular(v) { if (!(v.s > 0 && v.h > 0)) return error('Completa el salario y las horas.'); const h = valorHora(v.s, v.j), x = h * 1.5 * v.h; return salida('Te pagan de más', x, [['Tu día, que ya está en el salario', v.s / 30], ['Total por ese día', v.s / 30 + x], ['Hora en asueto', h * 1.5]], `Además de tu salario te tocan <strong>${$f(x)}</strong> por ${n(v.h)} horas.`); },
    claves: [/(trabaj|pag).*(asueto|feriado)|(asueto|feriado) trabajado/], desdeTexto: h => ({ s: primero(h), h: h.horas })
  });

  T({
    id: 'septimo-dia', prioridad: 18, titulo: 'Séptimo día: cuánto te pagan si lo trabajas o si faltas', tituloCorto: 'Séptimo día', corto: 'El descanso pagado de la semana.',
    desc: 'Calcula el pago del séptimo día si cobras por día, y cuánto te toca si trabajas en tu descanso.',
    fuentes: [F.codigo, F.asueto], ayuda: 'Después de una semana completa de trabajo te toca un día de descanso pagado (artículo 126). Quien cobra por mes ya lo tiene incluido. Si trabajas ese día, las horas se pagan con 50% de recargo, aparte del descanso.',
    campos: [din('d', 'Lo que ganas por día', 150), num('k', 'Días trabajados en la semana', 6, 'días'), num('h', 'Horas que trabajaste en tu descanso', 0, 'horas')],
    calcular(v) { if (!(v.d > 0)) return error('Escribe lo que ganas por día.'); const k = Math.min(6, entero(v.k)), s = k >= 6 ? v.d : 0, x = v.d / 8 * 1.5 * pos(v.h), t = v.d * k + s + x; return salida('Te pagan esa semana', t, [['Días trabajados', v.d * k], ['Séptimo día', s], x && ['Horas en tu descanso', x]], [`La semana queda en <strong>${$f(t)}</strong>.`, k < 6 ? 'Si faltaste sin permiso puedes perder el pago del séptimo día. Si tu jornada normal es de cinco días, la semana completa son cinco: pon 6 para contarlo.' : '']); },
    claves: [/septimo|dia de descanso|domingo/], desdeTexto: h => ({ d: primero(h) })
  });

  T({
    id: 'jornada-nocturna', prioridad: 21, titulo: 'Jornada nocturna y mixta: cuántas horas y cuánto vale', tituloCorto: 'Jornada nocturna', corto: 'De noche se trabaja menos por lo mismo.',
    desc: 'Compara la hora de trabajo de día, mixta y de noche con el mismo salario.',
    fuentes: [F.extras, F.codigo], ayuda: 'La jornada de día va de 6 a. m. a 6 p. m. y es de 8 horas. La nocturna, de 6 horas. La mixta, de 7, y pasa a ser nocturna si tiene cuatro horas o más de noche. Las tres se pagan igual, así que la hora de noche vale más.',
    campos: [din('s', SAL, 5000), num('h', 'Horas que haces de noche por día', 8, 'horas')],
    calcular(v) { if (!(v.s > 0)) return sinSueldo(); const [a, b, c] = ['d', 'm', 'n'].map(j => valorHora(v.s, j)), e = pos(v.h - 6); return salida('Tu hora de noche', c, [['Hora de día', a], ['Hora mixta', b], ['Horas extras por noche', e, 'num'], ['Pago por esas extras, por noche', e * c * 1.5]], [`De noche cada hora vale <strong>${$f(c)}</strong> y de día ${$f(a)}.`, e ? `Si trabajas ${n(v.h)} horas de noche, ${n(e)} son extras.` : '']); },
    claves: [/noctur|de noche|jornada mixta/], desdeTexto: h => ({ s: primero(h), h: h.horas })
  });

  /* ---------- Prestaciones ---------- */
  T({
    id: 'aguinaldo', prioridad: 10, titulo: 'Calculadora de aguinaldo', tituloCorto: 'Aguinaldo', corto: 'Completo o proporcional, en dos pagos.',
    desc: 'Calcula tu aguinaldo completo o proporcional y cuánto te pagan en diciembre y en enero.',
    fuentes: [F.aguinaldo], ayuda: `Es un salario por año trabajado, del 1 de diciembre al 30 de noviembre (Decreto 76-78). La mitad se paga en la primera quincena de diciembre y el resto en la segunda de enero, aunque muchos patronos lo pagan junto. No paga IGSS ni, hasta el valor de un salario, ISR. ${BON}`,
    campos: [din('s', 'Salario promedio, sin bonificación', 5000), dt('a', 'Fecha de ingreso', '2027-03-01'), num('y', 'Aguinaldo de', 2027)],
    calcular(v) { const a = parse(v.a), y = entero(v.y); if (!(v.s > 0)) return sinSueldo(); if (!a || y < 2020 || y > 2040) return error('Revisa la fecha y el año.'); const i = new Date(y - 1, 11, 1), f = new Date(y, 10, 30); if (a > f) return error('Entraste después de ese período: te toca en el siguiente.'); const d = Math.min(365, dias(a > i ? a : i, f) + 1), t = v.s * d / 365; return salida('Tu aguinaldo', t, [['Días que cuentan', d, 'num'], ['En diciembre, por lo menos', t / 2], ['En enero, el resto', t / 2]], [`Te tocan <strong>${$f(t)}</strong>.`, d < 365 ? 'Es proporcional porque no completaste el período.' : '']); },
    claves: [/aguinaldo/], desdeTexto: conS
  });

  T({
    id: 'bono-14', prioridad: 10, titulo: 'Calculadora de Bono 14', tituloCorto: 'Bono 14', corto: 'Completo o proporcional, en julio.',
    desc: 'Calcula cuánto te toca de Bono 14 completo o proporcional según tu salario y tu fecha de ingreso.',
    fuentes: [F.bono14], ayuda: `Es un salario por cada año trabajado del 1 de julio al 30 de junio (Decreto 42-92). Se paga en la primera quincena de julio. Se usa el salario promedio y no paga IGSS ni, hasta el valor de un salario, ISR. ${BON}`,
    campos: [din('s', 'Salario promedio, sin bonificación', 5000), dt('a', 'Fecha de ingreso', '2025-02-01'), num('y', 'Bono 14 de', 2027)],
    calcular(v) { const a = parse(v.a), y = entero(v.y); if (!(v.s > 0)) return sinSueldo(); if (!a || y < 2020 || y > 2040) return error('Revisa la fecha y el año.'); const i = new Date(y - 1, 6, 1), f = new Date(y, 5, 30); if (a > f) return error('Entraste después de ese período: te toca en el siguiente.'); const d = Math.min(365, dias(a > i ? a : i, f) + 1), t = v.s * d / 365; return salida('Tu Bono 14', t, [['Días que cuentan', d, 'num'], ['Se paga hasta el', fecha(new Date(y, 6, 15)), 'texto'], ['Por cada mes trabajado', v.s / 12]], [`Te tocan <strong>${$f(t)}</strong>.`, d < 365 ? 'Es proporcional porque no completaste el período.' : '']); },
    claves: [/bono ?(14|catorce)/], desdeTexto: h => ({ s: h.montos.find(x => x > 100) })
  });

  T({
    id: 'proximas-prestaciones', prioridad: 14, titulo: 'Cuánto llevas ganado de aguinaldo y Bono 14', tituloCorto: 'Prestaciones a hoy', corto: 'Lo acumulado y cuándo te lo pagan.',
    desc: 'Mira cuánto llevas acumulado a hoy de aguinaldo y Bono 14 y cuánto falta para cobrarlos.',
    fuentes: [F.aguinaldo, F.bono14], ayuda: `Cada día de trabajo suma un poco a las dos prestaciones. Si te vas antes, el patrono te paga lo acumulado, aunque renuncies. ${BON}`,
    campos: [din('s', 'Salario promedio, sin bonificación', 5000), dt('a', 'Fecha de ingreso', '2026-01-15')],
    calcular(v) { const a = parse(v.a), h = new Date(); h.setHours(0, 0, 0, 0); if (!(v.s > 0 && a)) return error('Completa el salario y la fecha.'); if (a > h) return error('La fecha de ingreso tiene que ser anterior a hoy.'); const p = pendientes(v.s, a, h), f = m => { const x = new Date(h.getFullYear(), m, 15); return x < h ? new Date(h.getFullYear() + 1, m, 15) : x; }; return salida('Llevas acumulado', p.agui + p.bono, [['Aguinaldo', p.agui], ['Se paga hasta el', fecha(f(11)), 'texto'], ['Bono 14', p.bono], ['Se paga hasta el', fecha(f(6)), 'texto'], ['Sumas por mes entre los dos', v.s / 6]], `A hoy tienes ganados <strong>${$f(p.agui + p.bono)}</strong>.`); },
    claves: [/cuando pagan|acumulad|cuanto llevo/], desdeTexto: conS
  });

  T({
    id: 'vacaciones', prioridad: 12, titulo: 'Calculadora de vacaciones', tituloCorto: 'Vacaciones', corto: '15 días hábiles por año.',
    desc: 'Calcula cuántos días de vacaciones te tocan y cuánto valen si te vas sin haberlas tomado.',
    fuentes: [F.indemnizacion, F.codigo], ayuda: 'Te tocan 15 días hábiles pagados por cada año de trabajo continuo (artículo 130). No se pueden cambiar por dinero, salvo que termine el contrato: ahí se pagan en proporción. Para el pago usamos medio salario por año, que es lo más común.',
    campos: [din('s', 'Salario promedio, sin bonificación', 5000), dt('a', 'Fecha de ingreso o de tus últimas vacaciones ganadas', '2026-03-01'), dt('b', 'Calcular al', FIN), num('t', 'Días que ya tomaste', 0, 'días')],
    calcular(v) { const a = parse(v.a), b = parse(v.b); if (!(v.s > 0)) return sinSueldo(); if (!a || !b || b <= a) return error('Revisa las fechas.'); const g = 15 * antiguedad(a, b).t, k = pos(g - pos(v.t)); return salida('Días hábiles que te quedan', k, [['Ganaste', g, 'num', 'días'], ['Valen, si termina el contrato', v.s / 30 * k], ['Cumples el año el', fecha(new Date(a.getFullYear() + 1, a.getMonth(), a.getDate())), 'texto']], `Tienes <strong>${n(k, 1)} días hábiles</strong> ganados. Se toman al cumplir cada año.`, { f: 'num', u: 'días' }); },
    claves: [/vacacion/], desdeTexto: conS
  });

  T({
    id: 'salario-anual', prioridad: 16, titulo: 'Cuánto ganas en un año', tituloCorto: 'Salario anual', corto: 'Doce meses, aguinaldo y Bono 14.',
    desc: 'Suma los doce salarios, la bonificación, el aguinaldo y el Bono 14, con sus descuentos, y mira tu ingreso real del año.',
    fuentes: [F.igss, F.isr, F.aguinaldo, F.bono14], ayuda: 'En Guatemala el año tiene catorce salarios: doce meses, el aguinaldo y el Bono 14. Los dos últimos llegan completos, sin IGSS ni ISR.',
    campos: [din('s', SAL, 6000), din('b', 'Bonificación por mes', D.bono)],
    calcular(v) { if (!(v.s > 0)) return sinSueldo(); const m = neto(v.s, pos(v.b)).x * 12, t = m + v.s * 2; return salida('Recibes en el año', t, [['Doce meses', m], ['Aguinaldo', v.s], ['Bono 14', v.s], ['Promedio por mes', t / 12], ['IGSS del año', v.s * 12 * D.igss / 100], ['ISR del año', isrEmpleado(v.s, v.b).x]], `En el año recibes <strong>${$f(t)}</strong>, unos ${$f(t / 12)} por mes.`, { barra: [['Meses', m, COR.a], ['Aguinaldo', v.s, COR.c], ['Bono 14', v.s, COR.d]] }); },
    claves: [/(salario|sueldo|gano|ganas).*(anual|al ano|en un ano)/], desdeTexto: conS
  });

  T({
    id: 'dias-trabajados', prioridad: 20, titulo: 'Pago de una quincena o un mes incompleto', tituloCorto: 'Días trabajados', corto: 'Cuando entras, sales o faltas.',
    desc: 'Calcula cuánto te pagan si trabajaste solo una parte de la quincena o del mes.',
    fuentes: [F.codigo, F.igss], ayuda: 'El mes se cuenta de 30 días, con los descansos incluidos. La bonificación también va en proporción.',
    campos: [din('s', SAL, 5000), din('b', 'Bonificación por mes', D.bono), num('d', 'Días a pagar', 11, 'días')],
    calcular(v) { if (!(v.s > 0)) return sinSueldo(); const d = Math.min(30, pos(v.d)) / 30, a = v.s * d, b = pos(v.b) * d, t = a + b - a * D.igss / 100; return salida('Recibes', t, [['Salario', a], ['Bonificación', b], ['IGSS', 0 - a * D.igss / 100], ['Valor del día', v.s / 30]], `Por ${n(d * 30)} días recibes <strong>${$f(t)}</strong>, antes de ISR.`); },
    claves: [/dias trabajados|quincena|mes incompleto/], desdeTexto: h => ({ s: primero(h), d: h.dias })
  });

  /* ---------- Terminación ---------- */
  const fechas = v => { const a = parse(v.a), b = parse(v.b); return a && b && b > a ? { a, b } : null; };
  const sueldoMes = (v, b) => (v.s + D.bono) * Math.min(30, b.getDate()) / 30;
  const PEN = 'El aguinaldo, el Bono 14 y las vacaciones se pagan siempre en proporción, también si renuncias.';
  T({
    id: 'despido', prioridad: 10, titulo: 'Calculadora de despido injustificado', tituloCorto: 'Despido injustificado', corto: 'Indemnización y prestaciones.',
    desc: 'Calcula tu liquidación si te despiden sin causa: indemnización, aguinaldo, Bono 14, vacaciones y días trabajados.',
    fuentes: [F.indemnizacion, F.renuncia, F.codigo], ayuda: `La indemnización es de un mes de salario por año (artículo 82), con el promedio de los últimos seis meses más la doceava parte del aguinaldo y del Bono 14. La fracción de año se cuenta en proporción. En los primeros dos meses, el período de prueba, no hay indemnización. ${PEN} La bonificación incentivo no entra en la indemnización.`,
    campos: [din('s', 'Salario promedio de los últimos 6 meses, sin bonificación', 5500), dt('a', 'Fecha de ingreso', INI), dt('b', 'Fecha de salida', FIN), num('w', 'Días de vacaciones de otros años sin tomar', 0, 'días')],
    calcular(v) {
      const f = fechas(v); if (!(v.s > 0)) return sinSueldo(); if (!f) return error('Revisa las fechas.'); const p = pendientes(v.s, f.a, f.b), prueba = dias(f.a, f.b) <= 61, i = prueba ? 0 : v.s * 14 / 12 * p.an.t, w = p.vac + v.s / 30 * pos(v.w), m = sueldoMes(v, f.b), t = i + p.agui + p.bono + w + m;
      return salida('Liquidación aproximada', t, [['Indemnización', i], ['Aguinaldo proporcional', p.agui], ['Bono 14 proporcional', p.bono], ['Vacaciones', w], ['Días del último mes, con bonificación', m], ['Años trabajados', p.an.t, 'num']], [`Te corresponden cerca de <strong>${$f(t)}</strong>.`, prueba ? 'Estás en el período de prueba: no hay indemnización, pero sí prestaciones.' : 'Tienes 30 días hábiles para reclamar la indemnización: ve pronto a la Inspección General de Trabajo.'], { barra: [['Indemnización', i, COR.b], ['Aguinaldo y Bono 14', p.agui + p.bono, COR.c], ['Vacaciones y salario', w + m, COR.a]] });
    },
    claves: [/desp(ido|idieron|iden|edir)|me echaron|me corrieron|liquidacion|finiquito/], desdeTexto: conS
  });

  T({
    id: 'renuncia', prioridad: 12, titulo: 'Liquidación por renuncia', tituloCorto: 'Renuncia', corto: 'Prestaciones que te tocan igual.',
    desc: 'Calcula cuánto te tienen que pagar si renuncias: aguinaldo, Bono 14, vacaciones y días trabajados.',
    fuentes: [F.renuncia, F.codigo], ayuda: `Al renunciar no hay indemnización, salvo que tu contrato o un pacto colectivo la incluya. ${PEN}`,
    campos: [din('s', 'Salario promedio, sin bonificación', 5500), dt('a', 'Fecha de ingreso', INI), dt('b', 'Fecha de salida', FIN), num('w', 'Días de vacaciones de otros años sin tomar', 0, 'días')],
    calcular(v) { const f = fechas(v); if (!(v.s > 0)) return sinSueldo(); if (!f) return error('Revisa las fechas.'); const p = pendientes(v.s, f.a, f.b), w = p.vac + v.s / 30 * pos(v.w), m = sueldoMes(v, f.b), t = p.agui + p.bono + w + m; return salida('Liquidación aproximada', t, [['Aguinaldo proporcional', p.agui], ['Bono 14 proporcional', p.bono], ['Vacaciones', w], ['Días del último mes, con bonificación', m]], `Te corresponden cerca de <strong>${$f(t)}</strong>.`, { barra: [['Aguinaldo', p.agui, COR.c], ['Bono 14', p.bono, COR.d], ['Vacaciones', w, COR.a], ['Días del mes', m, COR.e]] }); },
    claves: [/renunci/], desdeTexto: conS
  });

  T({
    id: 'indemnizacion', prioridad: 13, titulo: 'Indemnización por tiempo de servicio', tituloCorto: 'Indemnización', corto: 'Un mes por año, con las doceavas.',
    desc: 'Calcula solo la indemnización por tiempo de servicio, con el promedio de tus últimos salarios y horas extras.',
    fuentes: [F.indemnizacion, F.codigo], ayuda: 'Se promedia lo ganado en los últimos seis meses, con horas extras y comisiones. A ese promedio se le suma una doceava parte por aguinaldo y otra por Bono 14: por eso se multiplica por 14 y se divide entre 12. No paga ISR.',
    campos: [din('t', 'Total ganado en los últimos 6 meses, sin bonificación', 33000), dt('a', 'Fecha de ingreso', INI), dt('b', 'Fecha de salida', FIN)],
    calcular(v) { const f = fechas(v); if (!(v.t > 0)) return error('Escribe lo que ganaste en seis meses.'); if (!f) return error('Revisa las fechas.'); const s = v.t / 6, q = s * 14 / 12, a = antiguedad(f.a, f.b).t; return salida('Indemnización', q * a, [['Promedio por mes', s], ['Con las doceavas', q], ['Años trabajados', a, 'num']], `Por ${n(a)} años corresponden <strong>${$f(q * a)}</strong>.`); },
    claves: [/indemniza/], desdeTexto: h => ({ t: primero(h) ? primero(h) * 6 : undefined })
  });

  T({
    id: 'preaviso', prioridad: 19, titulo: 'Con cuánto tiempo avisar que renuncias', tituloCorto: 'Aviso de renuncia', corto: 'De una semana a un mes.',
    desc: 'Mira con cuánta anticipación tienes que avisar tu renuncia según tu antigüedad y desde qué día puedes irte.',
    fuentes: [F.renuncia], ayuda: 'El artículo 83 pide avisar con una semana si llevas menos de seis meses, diez días hasta un año, dos semanas hasta cinco años y un mes si pasas de cinco. El patrono no te puede descontar el aviso de tus prestaciones, pero sí reclamarlo en un juicio.',
    campos: [dt('a', 'Fecha de ingreso', INI), dt('b', 'Día en que avisas', '2027-02-01')],
    calcular(v) { const f = fechas(v); if (!f) return error('Revisa las fechas.'); const t = antiguedad(f.a, f.b).t, [x, d] = t < .5 ? ['Una semana', mas(f.b, 7)] : t < 1 ? ['Diez días', mas(f.b, 10)] : t < 5 ? ['Dos semanas', mas(f.b, 14)] : ['Un mes', new Date(f.b.getFullYear(), f.b.getMonth() + 1, f.b.getDate())]; return salida('Avisa con', x, [['Puedes irte desde el', fecha(d), 'texto'], ['Tu antigüedad', t, 'num', 'años']], `Si avisas el ${fecha(f.b)}, puedes dejar de trabajar el <strong>${fecha(d)}</strong>. Hazlo por escrito y guarda una copia firmada de recibido.`, { f: 'texto' }); },
    claves: [/preaviso|avisar.*(renuncia|me voy)|carta de renuncia/]
  });

  T({
    id: 'plazo-para-reclamar', prioridad: 20, titulo: 'Hasta cuándo puedes reclamar un despido', tituloCorto: 'Plazo para reclamar', corto: '30 días hábiles y nada más.',
    desc: 'Calcula el último día para reclamar la indemnización por despido y las prestaciones que te deben.',
    fuentes: [F.renuncia, F.asuetos], ayuda: 'Para reclamar por el despido hay 30 días hábiles desde que terminó el contrato (artículo 260). Los derechos que da la ley, como aguinaldo, Bono 14 y vacaciones, se pueden reclamar durante dos años (artículo 264). Acudir a la Inspección o a un juzgado interrumpe el plazo. No contamos sábados, domingos ni asuetos.',
    campos: [dt('b', 'Día del despido', '2027-01-15')],
    calcular(v) { const b = parse(v.b); if (!b) return error('Escribe la fecha.'); let d = b; for (let k = 0; k < 30; k++) d = U.habil(mas(d, 1)); const y = new Date(b.getFullYear() + 2, b.getMonth(), b.getDate()); return salida('Reclama el despido antes del', fecha(d), [['Días corridos', dias(b, d), 'num'], ['Prestaciones, hasta el', fecha(y), 'texto']], `Tu último día para la indemnización sería el <strong>${fecha(d)}</strong>. No lo dejes para el final.`, { f: 'texto' }); },
    claves: [/(plazo|cuanto tiempo|hasta cuando).*(reclam|demand|denunci)|prescripcion/]
  });

  /* ---------- Familia y descuentos ---------- */
  T({
    id: 'licencia-maternidad', prioridad: 15, titulo: 'Licencia de maternidad: fechas y pago', tituloCorto: 'Licencia de maternidad', corto: '30 días antes y 54 después.',
    desc: 'Calcula cuándo empieza y termina tu descanso pre y posnatal, cuánto cobras y hasta cuándo tienes hora de lactancia.',
    fuentes: [F.lactancia, F.codigo], ayuda: 'Son 84 días pagados al 100%: 30 antes del parto y 54 después (artículo 152). Si el parto se adelanta, los días que no usaste antes se suman después. Paga el IGSS si cumples las contribuciones; si no estás afiliada, paga el patrono. Al volver tienes una hora diaria de lactancia por diez meses.',
    campos: [dt('p', 'Fecha probable de parto', '2027-05-20'), din('s', 'Salario por mes', 5000)],
    calcular(v) { const p = parse(v.p); if (!p || !(v.s > 0)) return error('Completa la fecha y el salario.'); const i = mas(p, -30), w = mas(p, 54), l = new Date(w.getFullYear(), w.getMonth() + 10, w.getDate() - 1); return salida('Tu descanso empieza el', fecha(i), [['Vuelves el', fecha(w), 'texto'], ['Cobras por los 84 días', v.s / 30 * 84], ['Hora de lactancia, hasta el', fecha(l), 'texto']], `Tienes 84 días y vuelves el <strong>${fecha(w)}</strong>.`, { f: 'texto' }); },
    claves: [/maternidad|embaraz|parto|prenatal|posnatal/], desdeTexto: conS
  });

  T({
    id: 'hora-de-lactancia', prioridad: 21, titulo: 'Hora de lactancia: cuánto dura y cuánto vale', tituloCorto: 'Hora de lactancia', corto: 'Una hora por día, diez meses.',
    desc: 'Calcula hasta qué día tienes hora de lactancia pagada y cuánto suma en todo el período.',
    fuentes: [F.lactancia], ayuda: 'Son dos descansos de media hora, que puedes juntar para entrar una hora más tarde o salir una hora antes. Cuenta diez meses desde que vuelves al trabajo, no desde el parto, y se puede alargar con receta médica.',
    campos: [dt('a', 'Día en que vuelves al trabajo', '2027-03-01'), din('s', 'Salario por mes', 5000), num('d', 'Días que trabajas por semana', 5, 'días')],
    calcular(v) { const a = parse(v.a); if (!a || !(v.s > 0)) return error('Completa la fecha y el salario.'); const f = new Date(a.getFullYear(), a.getMonth() + 10, a.getDate() - 1), k = Math.round((dias(a, f) + 1) / 7 * Math.min(7, pos(v.d))); return salida('Termina el', fecha(f), [['Horas en total, aproximadas', k, 'num'], ['Valen', k * valorHora(v.s)]], `Tienes una hora pagada por día hasta el <strong>${fecha(f)}</strong>.`, { f: 'texto' }); },
    claves: [/lactancia|amamant/], desdeTexto: conS
  });

  T({
    id: 'embargo-de-salario', prioridad: 17, titulo: 'Cuánto te pueden embargar del salario', tituloCorto: 'Embargo de salario', corto: 'Hasta 35% por deudas, 50% por alimentos.',
    desc: 'Mira cuánto te pueden embargar por una deuda o por pensión alimenticia y cuánto te queda por ley.',
    fuentes: [F.embargo], ayuda: 'Por deudas comunes se puede embargar hasta 35% de un salario de Q300 o más, y nada si ganas el mínimo (artículo 96). Por pensión alimenticia, hasta 50% de cualquier salario (artículo 97), y va primero. Si ya hay un embargo por alimentos, los demás suman como mucho 10%. El monto lo fija un juez.',
    campos: [din('s', 'Salario por mes', 6000), op('q', 'Motivo', 'd', [['d', 'Una deuda'], ['a', 'Pensión alimenticia'], ['x', 'Las dos cosas']]), op('r', 'Dónde trabajas', '0', REG)],
    calcular(v) { if (!(v.s > 0)) return sinSueldo(); const m = D.minimo.no[1 + +v.r][1], min = v.s <= m + .5, p = v.q === 'a' ? 50 : v.q === 'x' ? (min ? 50 : 60) : min ? 0 : 35, x = v.s * p / 100; return salida('Te pueden embargar hasta', x, [['Porcentaje', p, 'pct'], ['Te queda, por lo menos', v.s - x]], p ? `Te tienen que dejar al menos <strong>${$f(v.s - x)}</strong> por mes.` : 'Con el salario mínimo <strong>no te pueden embargar</strong> por una deuda común.'); },
    claves: [/embarg/], desdeTexto: h => ({ s: primero(h), q: /aliment/.test(h.texto) ? 'a' : undefined })
  });

  T({
    id: 'pension-alimenticia', prioridad: 16, titulo: 'Pensión alimenticia: una base para acordar', tituloCorto: 'Pensión alimenticia', corto: 'Repartir los gastos según los ingresos.',
    desc: 'Reparte los gastos de los hijos según lo que gana cada padre, como punto de partida para acordar la pensión.',
    fuentes: [F.embargo, F.ine], ayuda: `En Guatemala no hay un porcentaje fijo: el juez de familia mira lo que necesitan los hijos y lo que puede pagar cada uno. El salario se puede embargar hasta la mitad por este motivo. Como referencia, solo la comida de una persona costaba ${$f(D.canasta.u[1])} al mes en noviembre de 2026. Esta cuenta no es lo que va a decidir un juez.`,
    campos: [din('g', 'Gastos de los hijos por mes', 3000), din('a', 'Ingreso de quien paga la pensión', 6000), din('b', 'Ingreso de quien vive con los hijos', 4000)],
    calcular(v) { if (!(v.g > 0 && v.a > 0)) return error('Completa los gastos y el ingreso.'); const k = v.a / (v.a + pos(v.b)), x = v.g * k; return salida('Le tocaría por mes', x, [['Parte de los gastos', k * 100, 'pct'], ['La otra persona pone', v.g - x], ['Es de su ingreso', x / v.a * 100, 'pct'], ['Por quincena', x / 2]], [`En proporción a los ingresos, serían <strong>${$f(x)}</strong> por mes.`, x / v.a > .5 ? 'Es más de la mitad de su ingreso: pasa el tope que se puede embargar.' : '']); },
    claves: [/aliment(o|icia)|manutencion|gastos.*hijos/], desdeTexto: h => ({ g: h.montos[0], a: h.montos[1], b: h.montos[2] })
  });

  /* ---------- Comparar ---------- */
  T({
    id: 'medio-tiempo', prioridad: 18, titulo: 'Salario por medio tiempo', tituloCorto: 'Medio tiempo', corto: 'El mínimo según tus horas.',
    desc: 'Calcula el salario mínimo por trabajar menos horas, con la parte de aguinaldo y Bono 14 que te toca.',
    fuentes: [F.minimo, F.parcial], ayuda: 'En un contrato a tiempo parcial se paga por hora, y la hora no puede valer menos que la octava parte del mínimo del día. Las prestaciones van en proporción a lo que ganas. El contrato tiene que estar por escrito y aprobado por el Ministerio de Trabajo.',
    campos: [op('a', 'Actividad', 'no', ACT), op('r', 'Dónde trabajas', '0', REG), num('h', 'Horas por día', 4, 'horas'), num('d', 'Días por semana', 5, 'días')],
    calcular(v) { const h = Math.min(8, pos(v.h)), d = Math.min(6, pos(v.d)); if (!(h && d)) return error('Escribe las horas y los días.'); const x = D.minimo[v.a][1 + +v.r][0] / 8, m = x * h * d * 52 / 12; return salida('Mínimo por mes, sin bonificación', m, [['Por hora', x], ['Por día', x * h], ['Aguinaldo por año', m], ['Bono 14 por año', m]], `Por ${n(h * d)} horas a la semana no te pueden pagar menos de <strong>${$f(m)}</strong>. No cuenta el séptimo día ni la bonificación, que se suman en proporción.`); },
    claves: [/medio tiempo|tiempo parcial/], desdeTexto: h => ({ h: h.horas })
  });

  T({
    id: 'aumento-de-salario', prioridad: 19, titulo: 'Aumento de salario contra la inflación', tituloCorto: 'Aumento de salario', corto: 'Si ganas o pierdes poder de compra.',
    desc: 'Compara tu aumento con la subida de los precios en Guatemala y mira cuánto más recibes de verdad.',
    fuentes: [F.banguat, F.ine], ayuda: `La inflación de un año a noviembre de 2026 fue de ${n(D.inflacion)}%. Si tu último aumento fue hace más tiempo, suma la inflación de todo ese período.`,
    campos: [din('a', 'Salario anterior', 5000), din('b', 'Salario nuevo', 5400), pct('i', 'Inflación del período', D.inflacion)],
    calcular(v) { if (!(v.a > 0 && v.b > 0)) return error('Completa los dos salarios.'); const p = (v.b / v.a - 1) * 100, q = v.a * (1 + pos(v.i) / 100), r = (v.b / q - 1) * 100; return salida('Aumento real', r, [['Aumento en el papel', p, 'pct'], ['Salario para empatar', q], ['Recibes más por mes', neto(v.b).x - neto(v.a).x]], r >= 0 ? `Compras un <strong>${n(r, 1)}%</strong> más que antes.` : `Aunque ganas más, compras un <strong>${n(-r, 1)}%</strong> menos.`, { f: 'pct' }); },
    claves: [/aumento|subi.*(sueldo|salario)/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });

  T({
    id: 'planilla-o-factura', prioridad: 17, titulo: 'Planilla o facturar: qué te conviene', tituloCorto: 'Planilla o factura', corto: 'Qué pago equivale a tu salario.',
    desc: 'Compara un empleo en planilla con prestaciones contra cobrar por factura como pequeño contribuyente.',
    fuentes: [F.igss, F.isr, F.sat], ayuda: 'En planilla se suman aguinaldo, Bono 14, vacaciones e indemnización, y se restan IGSS e ISR. Con factura de pequeño contribuyente se resta 5% y no hay prestaciones ni IGSS. Si cumples horario y recibes órdenes, la ley lo considera un empleo aunque te hagan facturar.',
    campos: [din('s', 'Salario en planilla, sin bonificación', 6000), din('f', 'Pago por factura, por mes', 8000)],
    calcular(v) { if (!(v.s > 0 && v.f > 0)) return error('Completa las dos ofertas.'); const e = neto(v.s).x, a = e + v.s / 6 + v.s / 24 + v.s * 14 / 144, b = v.f * .95, d = a - b; return salida(d >= 0 ? 'En planilla ganas más' : 'Facturando ganas más', Math.abs(d), [['En planilla, con todo repartido por mes', a], ['De eso llega cada mes', e], ['Facturando te queda', b], ['Factura que empata', a / .95]], `Para igualar ese empleo tendrías que facturar <strong>${$f(a / .95)}</strong> por mes. Falta contar la atención del IGSS y la jubilación.`); },
    claves: [/servicios profesionales|(planilla|contrato).*factur|factur.*planilla/], desdeTexto: h => ({ s: h.montos[0], f: h.montos[1] })
  });

  T({
    id: 'comparar-ofertas', prioridad: 20, titulo: 'Comparar dos ofertas de trabajo', tituloCorto: 'Comparar ofertas', corto: 'Salario, bonificación y gastos.',
    desc: 'Compara dos empleos por lo que recibes en el año, con aguinaldo, Bono 14, bonificación y gastos de transporte.',
    fuentes: [F.igss, F.isr], ayuda: 'Una bonificación alta suena bien, pero no cuenta para aguinaldo, Bono 14, indemnización ni jubilación. Aquí se ve el efecto en el año.',
    campos: [din('a', 'Oferta 1: salario', 5500), din('b', 'Oferta 1: bonificación', 250), din('g', 'Oferta 1: transporte y comida por mes', 900), din('c', 'Oferta 2: salario', 4500), din('d', 'Oferta 2: bonificación', 1500), din('h', 'Oferta 2: transporte y comida por mes', 600)],
    calcular(v) { if (!(v.a > 0 && v.c > 0)) return error('Completa los dos salarios.'); const f = (s, b, g) => (neto(s, pos(b)).x - pos(g)) * 12 + s * 2, x = f(v.a, v.b, v.g), y = f(v.c, v.d, v.h), d = x - y; return salida(`Conviene la oferta ${d >= 0 ? 1 : 2} por`, Math.abs(d), [['Oferta 1, en el año', x], ['Oferta 2, en el año', y], ['Indemnización por año, oferta 1', v.a * 14 / 12], ['Indemnización por año, oferta 2', v.c * 14 / 12]], `La oferta ${d >= 0 ? 1 : 2} te deja <strong>${$f(Math.abs(d))}</strong> más en el año.`); },
    claves: [/comparar.*(oferta|trabajo|empleo)|cambiar de trabajo/]
  });

  T({
    id: 'trabajo-domestico', prioridad: 18, titulo: 'Costo de contratar trabajo en casa', tituloCorto: 'Trabajo en casa', corto: 'Salario, aguinaldo y Bono 14.',
    desc: 'Calcula cuánto cuesta por mes contratar a una persona para el trabajo de la casa, con sus prestaciones.',
    fuentes: [F.minimo, F.codigo], ayuda: 'Usa como referencia el mínimo no agrícola por día. Le tocan aguinaldo, Bono 14, vacaciones, séptimo día y, si la despides sin causa, indemnización. Por pocos días a la semana todo va en proporción. En el departamento de Guatemala el IGSS tiene un programa para trabajadoras de casa particular, el PRECAPI.',
    campos: [din('d', 'Pago por día', 145), num('k', 'Días por semana', 5, 'días'), siNo('i', '¿Reservar para la indemnización?', 'si')],
    calcular(v) { const k = Math.min(6, pos(v.k)); if (!(v.d > 0 && k)) return error('Completa el pago y los días.'); const m = v.d * k * 52 / 12, s = m / k * (k / 6), a = (m + s) / 6, w = (m + s) / 24, i = v.i === 'si' ? (m + s) * 14 / 144 : 0, t = m + s + a + w + i, x = D.minimo.no[1][0]; return salida('Costo por mes', t, [['Días trabajados', m], ['Séptimo día, en proporción', s], ['Aguinaldo y Bono 14', a], ['Vacaciones', w], i && ['Reserva para indemnización', i]], [`Cuesta <strong>${$f(t)}</strong> por mes con todo.`, v.d < x ? `Ese pago está por debajo del mínimo por día, que es ${$f(x)} en Guatemala.` : ''], { barra: [['Salario', m + s, COR.a], ['Aguinaldo y Bono 14', a, COR.c], ['Vacaciones', w, COR.d], ['Indemnización', i, COR.b]] }); },
    claves: [/domestic|empleada|casa particular|precapi/], desdeTexto: h => ({ d: primero(h) })
  });

  T({
    id: 'costo-empleado', cat: 'negocios', prioridad: 9, titulo: 'Cuánto cuesta un empleado', tituloCorto: 'Costo de un empleado', corto: 'Salario, cuota patronal y prestaciones.',
    desc: 'Calcula el costo real por mes de contratar a una persona, con IGSS, aguinaldo, Bono 14, vacaciones e indemnización.',
    fuentes: [F.igss, F.indemnizacion, F.aguinaldo], ayuda: 'El patrono paga 12.67%: 10.67% al IGSS, 1% al IRTRA y 1% al INTECAP. La bonificación de Q250 no paga cuota. Además hay que reservar un salario por aguinaldo, otro por Bono 14, medio por vacaciones y la indemnización.',
    campos: [din('s', SAL, 4322.46), din('b', 'Bonificación por mes', D.bono), siNo('i', '¿Reservar para la indemnización?', 'si')],
    calcular(v) { if (!(v.s > 0)) return sinSueldo(); const c = v.s * D.patronal / 100, a = v.s / 6, w = v.s / 24, i = v.i === 'si' ? v.s * 14 / 144 : 0, t = v.s + pos(v.b) + c + a + w + i; return salida('Costo por mes', t, [['Salario y bonificación', v.s + pos(v.b)], ['IGSS, IRTRA e INTECAP', c], ['Aguinaldo y Bono 14', a], ['Vacaciones', w], i && ['Reserva para indemnización', i], ['Costo por año', t * 12]], `Un salario de ${$f(v.s)} te cuesta <strong>${$f(t)}</strong> por mes, un ${n((t / v.s - 1) * 100, 0)}% más.`, { barra: [['Salario', v.s + pos(v.b), COR.a], ['Cuota patronal', c, COR.b], ['Prestaciones', a + w, COR.c], ['Indemnización', i, COR.d]] }); },
    claves: [/(costo|cuesta|contratar).*(emplead|trabajador)|cuota patronal|\bpasivo laboral/], desdeTexto: conS
  });
})();
