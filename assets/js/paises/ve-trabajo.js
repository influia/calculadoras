/* Venezuela: trabajo y salario */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.ve.util;
  const { $f, us, n, D, F, entero, pos, islr, diasVac, integralDia, cotiza, prestaciones, parse, mas, masMeses, dias, fecha, mesesEntre, tiempo, error, salida, R, din, pct, dt, num, op, siNo, dol, sal, tasa, para, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'trabajo' }, d));
  const falta = v => !(v.sal > 0) && error('Escribe tu salario.');
  const util = (v = 30) => num('u', 'Utilidades que paga tu empresa', v, 'días al año', 'El mínimo legal es 30.');
  const NORMAL = 'El salario que cuenta es el que aparece como salario. Los bonos en dólares marcados como "no salariales" y el cestaticket quedan fuera, aunque un tribunal puede decidir otra cosa si se pagan fijos cada mes.';
  /* Entrada y salida con los meses trabajados */
  const lapso = v => { const a = parse(v.a), b = parse(v.b); return a && b && b >= a ? { a, b, m: mesesEntre(a, mas(b, 1)) } : null; };
  const FECHAS = [dt('a', 'Fecha de ingreso', '2023-03-01'), dt('b', 'Fecha de salida', '2026-12-31')];

  T({
    id: 'salario-neto', prioridad: 1, titulo: 'Calculadora de salario neto', corto: 'Con IVSS, paro forzoso, FAOV e ISLR.',
    desc: 'Calcula cuánto te queda de tu salario después de los descuentos de ley, y cuánto recibes con tus bonos.',
    fuentes: [F.nomina, F.deloitte], ayuda: `Se descuenta 4% del seguro social (sobre un tope de 5 salarios mínimos, ${$f(D.minimo * 5)}), 0,5% de paro forzoso (tope de 10, ${$f(D.minimo * 10)}) y 1% de vivienda (FAOV) sobre el salario integral, sin tope. Como el salario mínimo sigue en ${$f(D.minimo)}, los dos primeros son muy pequeños. Las cotizaciones se cobran por semana: por eso cuentan los lunes del mes.`,
    campos: [sal(), num('l', 'Lunes que tiene el mes', 4), pct('i', 'Retención de ISLR de tu planilla AR-I', 0), dol('o', 'Bonos por mes, en dólares', 100, 'Cestaticket y otros pagos que no son salario.'), tasa()],
    calcular(v) { if (falta(v)) return falta(v); const c = cotiza(v.sal, entero(v.l), integralDia(v.sal) * 30), i = v.sal * pos(v.i) / 100, q = v.sal - c.total - i, o = pos(v.o) * pos(v.b); return salida('Salario neto', q, [['Seguro social (4%)', -c.sso], ['Paro forzoso (0,5%)', -c.rpe], ['FAOV (1%)', -c.faov], i && ['ISLR', -i], o && ['Bonos, en bolívares', o], o && ['Total que recibes', q + o], v.b > 0 && ['En dólares del BCV', us((q + o) / v.b), 'texto']], [`De ${$f(v.sal)} te quedan <strong>${$f(q)}</strong>${o ? `, y con los bonos recibes ${$f(q + o)}` : ''}.`, !i && islr(v.sal * 14.5).imp ? 'Pusiste 0 en ISLR. Con la tabla vigente este salario sí tendría retención: mira la calculadora de la planilla AR-I.' : '']); },
    claves: [/(salario|sueldo) neto|cuanto me (queda|descuentan)|descuentos? de (ley|nomina)|\bfaov\b|\bsso\b/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'salario-en-dolares', prioridad: 2, titulo: 'Tu salario en dólares', corto: 'Al BCV y al paralelo.',
    desc: 'Pasa tu salario de bolívares a dólares, o de dólares a bolívares, con la tasa del BCV y con el paralelo.',
    fuentes: [F.dolar, F.bcv], ayuda: 'Si te pagan en bolívares a la tasa del BCV y necesitas comprar dólares en la calle, recibes menos dólares de los que dice tu contrato. Esa pérdida es la brecha.',
    campos: [op('q', 'Tu salario está en', 'u', [['u', 'Dólares'], ['b', 'Bolívares']]), num('m', 'Monto por mes', 300), tasa(), para()],
    calcular(v) { if (!(v.m > 0 && v.b > 0 && v.p > 0)) return error('Completa el monto y las dos tasas.'); const bs = v.q === 'u' ? v.m * v.b : v.m, a = bs / v.b, p = bs / v.p; return salida(v.q === 'u' ? 'En bolívares, al BCV' : 'En dólares, al BCV', v.q === 'u' ? $f(bs) : us(a), [['Si compras dólares al paralelo te quedan', us(p), 'texto'], ['Pierdes por la brecha', us(a - p), 'texto'], ['Brecha', (v.p / v.b - 1) * 100, 'pct']], `Con ${$f(bs)} compras <strong>${us(p)}</strong> al paralelo, no ${us(a)}.`, { f: 'texto' }); },
    claves: [/(salario|sueldo|gano).*dolar|dolar.*(salario|sueldo)/], desdeTexto: h => ({ m: primero(h) })
  });

  T({
    id: 'ingreso-minimo', prioridad: 3, titulo: 'Salario mínimo e ingreso mínimo integral', tituloCorto: 'Ingreso mínimo', corto: 'Qué se paga y en qué parte.',
    desc: 'Mira cuánto suman el salario mínimo, el cestaticket y el bono, en bolívares y a la tasa de hoy.',
    fuentes: [F.minimo], ayuda: `El salario mínimo es de ${$f(D.minimo)} desde el 15 de marzo de 2022. Desde el 30 de abril de 2026 el ingreso mínimo integral es de US$${D.integral}: ${D.cestaticket} de cestaticket y ${D.bonoGuerra} de Bono contra la Guerra Económica, pagados en bolívares. Solo el salario mínimo cuenta para prestaciones, utilidades y vacaciones. El Gobierno anunció aumentos para 2027, pero al 30 de diciembre de 2026 no estaban en Gaceta.`,
    campos: [tasa(), num('k', 'Personas con ingreso mínimo en tu casa', 1, 'personas')],
    calcular(v) { const k = entero(v.k); if (!(v.b > 0 && k)) return error('Completa la tasa.'); const c = D.cestaticket * v.b, g = D.bonoGuerra * v.b, t = (c + g + D.minimo) * k; return salida('Ingreso por mes', t, [['Salario mínimo', D.minimo * k], [`Cestaticket (US$${D.cestaticket})`, c * k], [`Bono (US$${D.bonoGuerra})`, g * k], ['Parte de la canasta alimentaria que cubre', t / v.b / D.canasta * 100, 'pct']], `El salario mínimo solo vale <strong>${us(D.minimo / v.b)}</strong>. El resto son bonos, que no suman para tus prestaciones.`); },
    claves: [/(salario|sueldo|ingreso) minimo|bono de guerra/], desdeTexto: () => ({})
  });

  T({
    id: 'salario-integral', prioridad: 9, titulo: 'Calculadora de salario integral', corto: 'La base de tus prestaciones.',
    desc: 'Calcula tu salario integral diario: el salario normal más la parte de utilidades y de bono vacacional.',
    fuentes: [F.lottt], ayuda: `Se divide el salario entre 30 y se le suma la alícuota de utilidades (días que paga tu empresa entre 360) y la de bono vacacional (15 días el primer año y uno más por cada año). ${NORMAL}`,
    campos: [sal(), util(), num('y', 'Años en la empresa', 3, 'años')],
    calcular(v) { if (falta(v)) return falta(v); const d = v.sal / 30, b = diasVac(Math.max(1, entero(v.y))), x = integralDia(v.sal, pos(v.u), b); return salida('Salario integral por día', x, [['Salario normal por día', d], ['Alícuota de utilidades', d * pos(v.u) / 360], ['Alícuota de bono vacacional', d * b / 360], ['Salario integral por mes', x * 30]], `Tu salario integral es <strong>${n((x / d - 1) * 100, 1)}%</strong> mayor que el normal.`); },
    claves: [/salario integral/], desdeTexto: h => ({ sal: primero(h), y: h.anios })
  });

  T({
    id: 'salario-por-hora', prioridad: 16, titulo: 'Salario por día y por hora', corto: 'Según tu jornada.',
    desc: 'Calcula cuánto vale tu día y tu hora de trabajo según tu jornada diurna, mixta o nocturna.',
    fuentes: [F.lottt], ayuda: 'El día es el salario mensual entre 30. La hora se saca dividiendo el día entre 8 en jornada diurna, 7,5 en la mixta y 7 en la nocturna. Los límites por semana son 40, 37,5 y 35 horas.',
    campos: [sal(), op('j', 'Jornada', '8', [['8', 'Diurna'], ['7.5', 'Mixta'], ['7', 'Nocturna']]), tasa()],
    calcular(v) { if (falta(v)) return falta(v); const d = v.sal / 30, h = d / v.j; return salida('Tu hora vale', h, [['Tu día', d], ['Tu semana', d * 7], v.b > 0 && ['La hora, en dólares', us(h / v.b), 'texto']], `Cada hora vale <strong>${$f(h)}</strong>.`); },
    claves: [/(salario|sueldo).*(hora|dia)\b|cuanto vale mi hora/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'horas-extra', prioridad: 8, titulo: 'Calculadora de horas extra', corto: 'Con 50% de recargo, o 100%.',
    desc: 'Calcula cuánto te deben pagar por tus horas extra diurnas y nocturnas.',
    fuentes: [F.lottt], ayuda: 'La hora extra se paga con 50% de recargo sobre la hora normal. Si la empresa no tiene permiso de la Inspectoría del Trabajo, el recargo es de 100%. De noche se suma el 30% del bono nocturno. El límite es de 10 horas extra por semana y 100 por año, y la jornada total no puede pasar de 10 horas por día.',
    campos: [sal(), num('h', 'Horas extra de día', 6, 'horas'), num('k', 'Horas extra de noche', 0, 'horas'), siNo('p', '¿La empresa tiene permiso de la Inspectoría?', 'si')],
    calcular(v) { if (falta(v)) return falta(v); const h = v.sal / 30 / 8, r = v.p === 'si' ? 1.5 : 2, a = h * r * pos(v.h), hn = v.sal / 30 / 7 * 1.3 * r, b = hn * pos(v.k); if (!(a + b)) return error('Escribe tus horas extra.'); return salida('Te deben pagar', a + b, [['Hora normal', h], ['Cada hora extra de día', h * r], v.k > 0 && ['Cada hora extra de noche', hn], ['Total con tu salario', v.sal + a + b]], [`Por tus horas extra te tocan <strong>${$f(a + b)}</strong>.`, pos(v.h) + pos(v.k) > 43 ? 'Son más horas de las que permite la ley en un mes.' : '']); },
    claves: [/horas? extra|sobretiempo/], desdeTexto: h => ({ sal: primero(h), h: h.horas })
  });

  T({
    id: 'bono-nocturno', prioridad: 18, titulo: 'Calculadora de bono nocturno', corto: '30% más por trabajar de noche.',
    desc: 'Calcula el recargo por trabajar entre las 7 de la noche y las 5 de la mañana.',
    fuentes: [F.lottt], ayuda: 'La jornada nocturna va de 7 de la noche a 5 de la mañana y se paga con al menos 30% de recargo. Si trabajas una jornada mixta con cuatro horas o más de noche, toda se considera nocturna.',
    campos: [sal(), num('k', 'Noches trabajadas en el mes', 22, 'noches')],
    calcular(v) { if (falta(v)) return falta(v); const x = v.sal / 30 * 0.3, k = Math.min(31, pos(v.k)); return salida('Bono nocturno del mes', x * k, [['Recargo por noche', x], ['Salario más bono', v.sal + x * k]], `Suma <strong>${$f(x * k)}</strong> a tu salario. También cuenta para tus prestaciones si es regular.`); },
    claves: [/nocturn|trabaj.*noche/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'feriado-trabajado', prioridad: 15, titulo: 'Pago por trabajar un feriado o domingo', tituloCorto: 'Feriado trabajado', corto: 'El día normal más uno y medio.',
    desc: 'Calcula cuánto te pagan por trabajar un feriado o tu día de descanso.',
    fuentes: [F.lottt], ayuda: 'Si ganas por mes, el feriado ya está incluido en tu salario. Al trabajarlo te deben además un día completo con 50% de recargo. Si trabajaste en tu día de descanso, te toca también un día libre en la semana siguiente.',
    campos: [sal(), num('k', 'Días trabajados', 1, 'días')],
    calcular(v) { if (falta(v)) return falta(v); const d = v.sal / 30, x = d * 1.5 * pos(v.k); return salida('Te pagan de más', x, [['Tu día normal', d], ['Cada feriado trabajado', d * 1.5], ['Total del mes', v.sal + x]], `Por cada feriado trabajado se suman <strong>${$f(d * 1.5)}</strong>.`); },
    claves: [/feriado.*trabaj|trabaj.*(feriado|domingo)/], desdeTexto: h => ({ sal: primero(h), k: h.dias })
  });

  T({
    id: 'utilidades', prioridad: 4, titulo: 'Calculadora de utilidades', corto: 'De 30 días a 4 meses de salario.',
    desc: 'Calcula tus utilidades o aguinaldos según los días que paga tu empresa y los meses que trabajaste en el año.',
    fuentes: [F.lottt], ayuda: `La empresa reparte 15% de sus ganancias. Cada trabajador recibe por lo menos 30 días de salario y como máximo 4 meses. Muchas empresas pagan más de 30: pregunta cuántos. Se pagan en los primeros 15 días de diciembre y se descuenta 0,5% para el INCES. ${NORMAL}`,
    campos: [sal(), util(60), num('k', 'Meses trabajados en el año', 12, 'meses'), tasa()],
    calcular(v) { if (falta(v)) return falta(v); const d = pos(v.u) * Math.min(12, pos(v.k)) / 12, b = v.sal / 30 * d, i = b * 0.005; return salida('Utilidades', b - i, [['Días que te tocan', d, 'num', 'días'], ['Antes del descuento', b], ['INCES (0,5%)', -i], v.b > 0 && ['En dólares del BCV', us((b - i) / v.b), 'texto']], [`Te tocan <strong>${$f(b - i)}</strong>.`, v.u < 30 ? 'El mínimo legal es de 30 días por año.' : v.u > 120 ? 'El máximo legal es de 120 días.' : '']); },
    claves: [/utilidades|aguinaldo/], desdeTexto: h => ({ sal: primero(h), k: h.meses, u: h.dias })
  });

  T({
    id: 'vacaciones', prioridad: 5, titulo: 'Calculadora de vacaciones y bono vacacional', tituloCorto: 'Vacaciones', corto: 'Días que te tocan y cuánto cobras.',
    desc: 'Calcula cuántos días de vacaciones tienes según tus años en la empresa y cuánto te pagan antes de salir.',
    fuentes: [F.lottt], ayuda: 'El primer año son 15 días hábiles y se suma uno por cada año más, hasta 30. El bono vacacional sigue la misma cuenta. La empresa paga los dos antes de que salgas, junto con los sábados, domingos y feriados que caen en el medio.',
    campos: [sal(), num('y', 'Años cumplidos en la empresa', 3, 'años'), num('s', 'Días de descanso y feriados en el medio', 6, 'días')],
    calcular(v) { if (falta(v)) return falta(v); const y = entero(v.y); if (!y) return error('Las vacaciones se ganan al cumplir un año. Si te vas antes, mira la calculadora de liquidación.'); const k = diasVac(y), d = v.sal / 30, t = d * (k + pos(v.s) + k); return salida('Cobras antes de salir', t, [['Días hábiles de vacaciones', k, 'num', 'días'], ['Pago de las vacaciones', d * (k + pos(v.s))], ['Bono vacacional', d * k]], `Te tocan <strong>${k} días hábiles</strong> y un bono de ${$f(d * k)}.`); },
    claves: [/vacacion/], desdeTexto: h => ({ sal: primero(h), y: h.anios })
  });

  T({
    id: 'prestaciones-sociales', prioridad: 6, titulo: 'Calculadora de prestaciones sociales', corto: 'Las dos cuentas de la ley y cuál gana.',
    desc: 'Compara las dos formas de calcular tus prestaciones sociales y mira cuál te da más.',
    fuentes: [F.lottt, F.prestaciones], ayuda: `La empresa aparta 15 días de salario integral cada trimestre, más 2 días por año desde el segundo. Al terminar se compara con 30 días por cada año, o fracción mayor de 6 meses, al último salario integral. Se paga lo mayor. La primera cuenta se hizo con el salario de cada trimestre: si subió mucho, vale menos de lo que aquí se muestra, y por eso puedes escribir lo que de verdad tienes acumulado. ${NORMAL}`,
    campos: [sal(), ...FECHAS, util(), din('g', 'Acumulado en tu garantía, con intereses', 0, 'Pídelo a la empresa. Con 0 lo estimamos con el salario de hoy.')],
    calcular(v) { if (falta(v)) return falta(v); const t = lapso(v); if (!t) return error('Revisa las fechas.'); const d = integralDia(v.sal, pos(v.u), diasVac(Math.floor(t.m / 12) || 1)), p = prestaciones(t.m, d), g = v.g > 0 ? v.g : p.garantia * d, r = p.retro * d, x = Math.max(g, r); return salida('Prestaciones sociales', x, [['Tiempo trabajado', tiempo(Math.floor(t.m)), 'texto'], ['Salario integral por día', d], [v.g > 0 ? 'Garantía acumulada' : `Garantía: ${p.garantia} días`, g], [`Al último salario: ${p.retro} días`, r]], [`Te tocan <strong>${$f(x)}</strong>: gana ${g >= r ? 'la garantía acumulada' : 'el cálculo con el último salario'}.`, !v.g ? 'Es un estimado con el salario de hoy para todos los trimestres.' : '']); },
    claves: [/prestacion/], desdeTexto: h => ({ sal: primero(h) })
  });

  const MOTIVOS = [['r', 'Renuncia o acuerdo'], ['d', 'Despido sin causa'], ['c', 'Despido con causa']];
  T({
    id: 'liquidacion', prioridad: 7, titulo: 'Calculadora de liquidación', corto: 'Prestaciones, vacaciones y utilidades.',
    desc: 'Suma todo lo que te deben al salir de un trabajo: prestaciones, vacaciones, bono, utilidades y días pendientes.',
    fuentes: [F.lottt, F.prestaciones], ayuda: `Junta las prestaciones sociales (lo mayor entre la garantía y 30 días por año), vacaciones y bono vacacional fraccionados, utilidades fraccionadas y los días sin cobrar. Si te despiden sin causa, se suma otro monto igual a las prestaciones (artículo 92). La empresa tiene 5 días para pagarte. ${NORMAL}`,
    campos: [sal(), ...FECHAS, op('q', 'Cómo terminó', 'r', MOTIVOS), util(), num('w', 'Días trabajados sin cobrar', 0, 'días'), num('k', 'Días de vacaciones vencidas', 0, 'días'), din('g', 'Acumulado en tu garantía', 0, 'Si no lo sabes, deja 0.'), din('x', 'Anticipos que ya recibiste', 0)],
    calcular(v) {
      if (falta(v)) return falta(v); const t = lapso(v); if (!t) return error('Revisa las fechas.');
      const y = Math.floor(t.m / 12), d = v.sal / 30, di = integralDia(v.sal, pos(v.u), diasVac(y || 1)), p = prestaciones(t.m, di), pr = Math.max(p.x, pos(v.g));
      const frac = Math.floor(t.m - y * 12) / 12, dv = diasVac(y + 1) * frac, va = d * (dv * 2 + pos(v.k) * 2), ini = new Date(t.b.getFullYear(), 0, 1), mu = Math.floor(mesesEntre(t.a > ini ? t.a : ini, mas(t.b, 1))), ut = d * pos(v.u) * mu / 12, ind = v.q === 'd' ? pr : 0, w = d * pos(v.w), T0 = pr + ind + va + ut + w - pos(v.x);
      return salida('Total a recibir', T0, [['Prestaciones sociales', pr], ind && ['Indemnización por despido', ind], ['Vacaciones y bono vacacional', va], [`Utilidades (${mu} meses del año)`, ut], w && ['Días sin cobrar', w], v.x > 0 && ['Anticipos', -v.x]], [`Por ${tiempo(Math.floor(t.m))} de trabajo te tocan cerca de <strong>${$f(T0)}</strong>.`, 'Si ya cobraste las utilidades de este año, réstalas.'], { barra: [['Prestaciones', pr, COR.a], ['Indemnización', ind, COR.b], ['Vacaciones', va, COR.c], ['Utilidades', ut, COR.d]] });
    },
    claves: [/liquidacion|finiquito|me (voy|fui) del trabajo/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'despido-injustificado', prioridad: 10, titulo: 'Despido injustificado: cuánto te toca', tituloCorto: 'Despido injustificado', corto: 'El doble de las prestaciones, o reenganche.',
    desc: 'Calcula la indemnización por un despido sin causa y hasta qué día puedes pedir el reenganche.',
    fuentes: [F.lottt], ayuda: 'Hay inamovilidad laboral: no te pueden despedir sin permiso de la Inspectoría. Si lo hacen, tienes 30 días continuos para pedir el reenganche con los salarios caídos. Si prefieres irte, te toca una indemnización igual a tus prestaciones. Aceptarla suele cerrar la puerta al reenganche: busca asesoría antes de firmar.',
    campos: [din('p', 'Tus prestaciones sociales', 1200000, 'Sácalas con la calculadora de prestaciones.'), dt('f', 'Día del despido', '2026-12-15'), sal(), num('m', 'Meses que podría durar el reclamo', 4, 'meses')],
    calcular(v) { const f = parse(v.f); if (!(v.p > 0 && f)) return error('Completa tus prestaciones y la fecha.'); return salida('Prestaciones más indemnización', v.p * 2, [['Indemnización', v.p], ['Último día para pedir reenganche', fecha(mas(f, 30)), 'texto'], ['Salarios caídos si ganas el reenganche', pos(v.sal) * pos(v.m)]], `Si no pides volver, te tocan <strong>${$f(v.p * 2)}</strong>, más vacaciones y utilidades.`); },
    claves: [/despid|despedid|reenganche/], desdeTexto: h => ({ p: primero(h) })
  });

  T({
    id: 'preaviso', prioridad: 14, titulo: 'Preaviso: cuánto avisar si renuncias', tituloCorto: 'Preaviso', corto: 'Una semana, 15 días o un mes.',
    desc: 'Mira cuántos días antes tienes que avisar tu renuncia y cuál sería tu último día.',
    fuentes: [F.lottt], ayuda: 'Después de un mes de trabajo hay que avisar con una semana; después de seis meses, con 15 días; y después de un año, con un mes. La empresa puede pedirte que no trabajes ese tiempo, pero te lo paga.',
    campos: [dt('a', 'Fecha de ingreso', '2024-02-01'), dt('f', 'Día en que avisas', '2027-01-11'), sal()],
    calcular(v) { const a = parse(v.a), f = parse(v.f); if (!(a && f && f > a)) return error('Revisa las fechas.'); const m = mesesEntre(a, f), k = m > 12 ? 30 : m > 6 ? 15 : m > 1 ? 7 : 0, u = k === 30 ? masMeses(f, 1) : mas(f, k); return salida('Tu último día', fecha(u), [['Tiempo de aviso', k === 30 ? '1 mes' : k ? `${k} días` : 'No hace falta', 'texto'], ['Tiempo trabajado', tiempo(Math.floor(m)), 'texto'], ['Lo que vale ese tiempo', pos(v.sal) / 30 * k]], k ? `Avisa por escrito y guarda una copia firmada. Tu último día sería el <strong>${fecha(u)}</strong>.` : 'Con menos de un mes de trabajo no hay preaviso.', { f: 'texto' }); },
    claves: [/preaviso|renunci/], desdeTexto: () => ({})
  });

  T({
    id: 'anticipo-prestaciones', prioridad: 17, titulo: 'Anticipo de prestaciones: hasta 75%', tituloCorto: 'Anticipo de prestaciones', corto: 'Para vivienda, salud o estudios.',
    desc: 'Calcula cuánto puedes pedir adelantado de tus prestaciones sociales y cuánto te queda.',
    fuentes: [F.lottt], ayuda: 'Puedes pedir hasta 75% de lo acumulado en tu garantía para construir, comprar o arreglar tu vivienda, liberar una hipoteca, pagar estudios o gastos médicos de tu familia. Los anticipos anteriores se restan.',
    campos: [din('g', 'Acumulado en tu garantía', 800000), din('x', 'Anticipos anteriores', 0), tasa()],
    calcular(v) { if (!(v.g > 0)) return error('Escribe lo que tienes acumulado.'); const m = Math.max(0, v.g * 0.75 - pos(v.x)); return salida('Puedes pedir hasta', m, [['Acumulado', v.g], ['Te queda en la garantía', v.g - pos(v.x) - m], v.b > 0 && ['En dólares del BCV', us(m / v.b), 'texto']], `Puedes pedir <strong>${$f(m)}</strong>, con el presupuesto o la factura del gasto.`); },
    claves: [/(anticipo|adelanto).*prestacion/], desdeTexto: h => ({ g: primero(h) })
  });

  T({
    id: 'intereses-prestaciones', prioridad: 21, titulo: 'Intereses de tus prestaciones', corto: 'Lo que gana la garantía en un año.',
    desc: 'Calcula cuánto deben sumar de intereses tus prestaciones según dónde estén depositadas.',
    fuentes: [F.lottt, F.nomina], ayuda: `Si la garantía está en la contabilidad de la empresa con tu autorización, gana la tasa promedio del BCV (${n(D.tasaPromedio)}% en octubre de 2026). Si la empresa no la deposita o no cumple, gana la tasa activa (${n(D.tasaActiva)}%). Los intereses se pagan cada año, salvo que pidas dejarlos.`,
    campos: [din('g', 'Garantía acumulada', 800000), op('q', 'Dónde está', 'p', [['p', 'En la empresa, con tu permiso'], ['a', 'La empresa no la depositó']]), num('m', 'Meses', 12, 'meses')],
    calcular(v) { if (!(v.g > 0 && v.m > 0)) return error('Completa el monto y los meses.'); const t = v.q === 'a' ? D.tasaActiva : D.tasaPromedio, x = v.g * t / 1200 * v.m; return salida('Intereses', x, [['Tasa anual', t, 'pct'], ['Garantía más intereses', v.g + x]], `Te tocan <strong>${$f(x)}</strong> de intereses. La inflación fue mucho más alta: ${n(D.inflacionAnual, 0)}% en un año.`); },
    claves: [/interes.*prestacion/], desdeTexto: h => ({ g: primero(h), m: h.meses })
  });

  T({
    id: 'mora-prestaciones', prioridad: 20, titulo: 'Si tardan en pagarte la liquidación', tituloCorto: 'Mora en la liquidación', corto: 'Intereses desde el sexto día.',
    desc: 'Calcula los intereses de mora si la empresa no te paga tus prestaciones en los cinco días que da la ley.',
    fuentes: [F.lottt, F.nomina], ayuda: `La empresa tiene 5 días desde que termina el trabajo. Después corre la tasa activa del BCV: ${n(D.tasaActiva)}% por año en octubre de 2026. En un juicio, además, se suele ajustar la deuda por inflación. Tienes 10 años para reclamar las prestaciones y 5 para lo demás.`,
    campos: [din('m', 'Lo que te deben', 1200000), dt('a', 'Último día de trabajo', '2026-10-15'), dt('b', 'Día en que te pagan', '2026-12-30')],
    calcular(v) { const a = parse(v.a), b = parse(v.b); if (!(v.m > 0 && a && b)) return error('Completa el monto y las fechas.'); const k = Math.max(0, dias(a, b) - 5), x = v.m * D.tasaActiva / 36500 * k; return salida('Intereses de mora', x, [['Días de atraso', k, 'num', 'días'], ['Por cada día', v.m * D.tasaActiva / 36500], ['Total', v.m + x]], k ? `Con ${k} días de atraso te deben <strong>${$f(v.m + x)}</strong>.` : 'La empresa todavía está dentro de los 5 días.'); },
    claves: [/(no me pagan|tardan|mora|atraso).*(liquidacion|prestacion)/], desdeTexto: h => ({ m: primero(h) })
  });

  T({
    id: 'cestaticket', prioridad: 13, titulo: 'Calculadora de cestaticket', corto: 'US$40 por mes, a la tasa del BCV.',
    desc: 'Calcula tu cestaticket en bolívares y cuánto te toca si faltaste o empezaste a mitad de mes.',
    fuentes: [F.minimo], ayuda: `El cestaticket equivale a US$${D.cestaticket} por mes y se paga en bolívares a la tasa del BCV. No es salario: no suma para prestaciones, utilidades ni vacaciones. Se sigue pagando en vacaciones y en reposo médico. Solo se descuenta si faltas sin justificación.`,
    campos: [dol('m', 'Cestaticket por mes', D.cestaticket), num('f', 'Días que no te tocan', 0, 'días'), tasa('La del día en que te pagan.')],
    calcular(v) { if (!(v.m > 0 && v.b > 0)) return error('Completa el monto y la tasa.'); const k = Math.max(0, 30 - pos(v.f)), x = v.m * v.b * k / 30; return salida('Cestaticket', x, [['Por día', v.m * v.b / 30], ['En dólares', us(v.m * k / 30), 'texto']], `Te tocan <strong>${$f(x)}</strong>.`); },
    claves: [/cesta ?ticket|cesta ?tique|bono de alimentacion/], desdeTexto: h => ({ f: h.dias })
  });

  T({
    id: 'costo-empleado', prioridad: 12, titulo: 'Cuánto cuesta un empleado a la empresa', tituloCorto: 'Costo de un empleado', corto: 'Salario, bonos, aportes y prestaciones.',
    desc: 'Suma salario, bonos, aportes, utilidades, vacaciones y prestaciones para saber cuánto cuesta de verdad un trabajador.',
    fuentes: [F.lottt, F.deloitte, F.nomina], ayuda: 'Incluye el seguro social (9% a 11% según el riesgo) y el paro forzoso, con sus topes; FAOV de 2% e INCES de 2%; y la contribución para proteger las pensiones, de 9% sobre salario y bonos, con una base mínima de US$240 por trabajador. Se suman utilidades, bono vacacional y 60 días de prestaciones por año.',
    campos: [sal(), dol('o', 'Bonos por mes, en dólares', 100, 'Con el cestaticket.'), util(), op('r', 'Riesgo de la empresa', '9', [['9', 'Mínimo'], ['10', 'Medio'], ['11', 'Máximo']]), siNo('i', '¿Tiene 5 trabajadores o más?', 'si'), tasa()],
    calcular(v) { if (falta(v)) return falta(v); if (!(v.b > 0)) return error('Escribe la tasa.'); const o = pos(v.o) * v.b, di = integralDia(v.sal, pos(v.u)), c = cotiza(v.sal, 52 / 12, di * 30).patrono, ap = c.sso * v.r / 100 + c.rpe + c.faov + (v.i === 'si' ? c.inces : 0), pe = Math.max(v.sal + o, D.integral * v.b) * 0.09, d = v.sal / 30, ex = d * pos(v.u) / 12 + d * 15 / 12, pr = di * 60 / 12, t = v.sal + o + ap + pe + ex + pr; return salida('Costo por mes', t, [['Salario', v.sal], ['Bonos', o], ['Aportes de nómina', ap], ['Contribución para pensiones (9%)', pe], ['Utilidades y bono vacacional', ex], ['Prestaciones', pr], ['En dólares del BCV', us(t / v.b), 'texto']], `El empleado cuesta <strong>${n((t / (v.sal + o) - 1) * 100, 0)}%</strong> más de lo que recibe cada mes.`, { barra: [['Salario', v.sal, COR.a], ['Bonos', o, COR.c], ['Aportes', ap + pe, COR.b], ['Beneficios', ex + pr, COR.d]] }); },
    claves: [/cost.*(emplead|trabajador)|contratar/], desdeTexto: h => ({ sal: primero(h) })
  });

  T({
    id: 'salario-contra-dolar', prioridad: 11, titulo: 'Cuánto pierde tu salario cuando sube el dólar', tituloCorto: 'Salario contra el dólar', corto: 'En dólares, entre dos fechas.',
    desc: 'Compara cuántos dólares valía tu salario en bolívares y cuántos vale hoy, y cuánto tendrías que ganar.',
    fuentes: [F.dolar, F.bcv], ayuda: `Divide tu salario entre el dólar de cada momento. El del BCV cerró 2025 en ${$f(298.14)} y el 30 de diciembre de 2026 estaba en ${$f(D.bcv)}. Para el dólar de otra fecha mira nuestra página del dólar.`,
    campos: [din('a', 'Salario de antes', 100000), num('d', 'Dólar BCV de ese momento', 298.14, 'Bs'), din('h', 'Salario de hoy', 285000), tasa()],
    calcular(v) { if (!(v.a > 0 && v.d > 0 && v.h > 0 && v.b > 0)) return error('Completa los cuatro datos.'); const x = v.a / v.d, y = v.h / v.b, m = x * v.b; return salida('Tu salario de hoy vale', us(y), [['Antes valía', us(x), 'texto'], ['Cambio', (y / x - 1) * 100, 'pct'], ['Para igualar tendrías que ganar', $f(m), 'texto']], y < x ? `Aunque en bolívares subió, en dólares perdiste <strong>${us(x - y)}</strong> por mes.` : `En dólares ganas <strong>${us(y - x)}</strong> más por mes.`, { f: 'texto' }); },
    claves: [/(salario|sueldo).*(devalua|pierde|sube el dolar)/], desdeTexto: h => ({ h: primero(h) })
  });

  T({
    id: 'aumento-de-sueldo', prioridad: 19, titulo: 'Aumento de sueldo contra la inflación', tituloCorto: 'Aumento contra inflación', corto: 'Si ganaste o perdiste.',
    desc: 'Compara el aumento que te dieron con la inflación y mira cuánto tendrías que ganar para comprar lo mismo.',
    fuentes: [F.inpc], ayuda: `La inflación en los doce meses hasta noviembre de 2026 fue de ${n(D.inflacionAnual, 1)}%, según el BCV. Para otro período mira la página de inflación, que tiene el dato mes a mes desde 2021.`,
    campos: [din('a', 'Salario de antes', 80000), din('h', 'Salario de hoy', 285000), pct('i', 'Inflación del período', Math.round(D.inflacionAnual * 10) / 10)],
    calcular(v) { if (!(v.a > 0 && v.h > 0)) return error('Completa los dos salarios.'); const m = v.a * (1 + pos(v.i) / 100), d = v.h - m; return salida('Para comprar lo mismo', m, [['Tu aumento', (v.h / v.a - 1) * 100, 'pct'], [d >= 0 ? 'Ganas de más' : 'Te falta', Math.abs(d)], ['Poder de compra', (v.h / m - 1) * 100, 'pct']], d >= 0 ? `Le ganaste a la inflación por <strong>${$f(d)}</strong>.` : `Te faltan <strong>${$f(-d)}</strong> por mes para comprar lo mismo que antes.`); },
    claves: [/aumento.*(sueldo|salario)/], desdeTexto: h => ({ a: h.montos[0], h: h.montos[1] })
  });

  T({
    id: 'comparar-empleos', prioridad: 22, titulo: 'Comparar dos ofertas de trabajo', tituloCorto: 'Comparar empleos', corto: 'Salario, bonos y beneficios del año.',
    desc: 'Compara dos trabajos contando salario, bonos en dólares, utilidades, vacaciones y prestaciones de un año.',
    fuentes: [F.lottt], ayuda: 'Un salario más alto suma en utilidades, vacaciones y prestaciones. Un bono no suma nada de eso. Por eso dos ofertas con el mismo total por mes pueden ser muy distintas.',
    campos: [dol('a', 'Oferta A: salario por mes', 250), dol('c', 'Oferta A: bonos por mes', 100), num('u', 'Oferta A: utilidades', 60, 'días'), dol('d', 'Oferta B: salario por mes', 60), dol('e', 'Oferta B: bonos por mes', 340), num('w', 'Oferta B: utilidades', 30, 'días')],
    calcular(v) { const y = (s, o, u) => { const d = pos(s) / 30; return (pos(s) + pos(o)) * 12 + d * pos(u) + d * 15 + integralDia(pos(s), pos(u)) * 60; }, a = y(v.a, v.c, v.u), b = y(v.d, v.e, v.w); if (!(a && b)) return error('Completa las dos ofertas.'); return salida(a >= b ? 'Conviene la oferta A por' : 'Conviene la oferta B por', Math.abs(a - b), [['Oferta A, en el año', a, 'usd'], ['Oferta B, en el año', b, 'usd'], ['Por mes: A', a / 12, 'usd'], ['Por mes: B', b / 12, 'usd']], `En un año, la oferta ${a >= b ? 'A' : 'B'} deja <strong>${us(Math.abs(a - b))}</strong> más.`, { f: 'usd' }); },
    claves: [/(comparar|dos).*(ofertas|empleos|trabajos)/], desdeTexto: h => ({ a: h.montos[0], d: h.montos[1] })
  });
})();
