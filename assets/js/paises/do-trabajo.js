/* República Dominicana: sueldo, prestaciones laborales y costo de emplear */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.do.util;
  const { $f, n, D, F, entero, pos, neto, bruto, empresa, diario, hora, parse, dias, mas, fecha, antiguedad, tiempo, diasPreaviso, diasCesantia, diasVacaciones, vacacionesAnio, pendientes, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'trabajo' }, d));
  const conS = h => ({ s: primero(h) });
  const sueldo = (v = 35000, nota) => din('s', 'Sueldo por mes, antes de descuentos', v, nota || 'Con comisiones: el promedio del último año.');
  const fechas = () => [dt('a', 'Entrada', '2023-03-01'), dt('b', 'Salida', '2027-01-15')];
  const lapso = v => { const a = parse(v.a), b = parse(v.b); return !a || !b ? 'Completa las dos fechas.' : b <= a ? 'La salida tiene que ser después de la entrada.' : null; };
  const MIN = D.minimos.map(m => [m[0], m[1]]), minimo = k => D.minimos.find(m => m[0] === k)[2];
  const ventana = h => h.anios || h.meses ? { a: (d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)(new Date(2027, 0 - Math.round((h.anios || 0) * 12 + (h.meses || 0)), 15)) } : {};

  T({
    id: 'sueldo-neto', prioridad: 1, titulo: 'Calculadora de sueldo neto', tituloCorto: 'Sueldo neto', corto: 'Lo que te queda después de AFP, SFS e impuesto.',
    desc: 'Calcula cuánto te llega al banco después de la AFP, el seguro de salud y el impuesto sobre la renta de 2027.',
    fuentes: [F.tss, F.isr], ayuda: `Te descuentan ${n(D.afp)}% para la AFP y ${n(D.sfs)}% para el Seguro Familiar de Salud. El impuesto se calcula sobre lo que queda y empieza cuando pasas de 40,000 pesos por mes. La tabla es la de 2027, que trae la Ley 30-26.`,
    campos: [sueldo(45000), num('d', 'Dependientes adicionales en tu seguro', 0, '', 'Padres u otros familiares que agregaste pagando aparte.'), din('o', 'Otros descuentos', 0, 'Préstamos, cooperativa, seguro complementario.')],
    calcular(v) {
      if (!(v.s > 0)) return error('Escribe tu sueldo.'); const r = neto(v.s), a = entero(v.d) * D.dependiente, x = r.x - a - pos(v.o); if (x < 0) return error('Los descuentos son más altos que el sueldo.');
      return salida('Te llegan al banco', x, [['AFP', r.afp], ['Seguro de salud (SFS)', r.sfs], ['Impuesto sobre la renta', r.isr], a && ['Dependientes adicionales', a], v.o > 0 && ['Otros descuentos', pos(v.o)], ['Por quincena', x / 2]], [`De ${$f(v.s)} te quedan <strong>${$f(x)}</strong>.`, r.isr ? `Por cada 100 pesos de aumento te quedarían cerca de ${n(100 * (1 - (D.afp + D.sfs) / 100) * (1 - r.p / 100), 0)}.` : 'No pagas impuesto sobre la renta: tu sueldo está dentro del monto exento.'], { barra: [['Te queda', x, COR.a], ['AFP y SFS', r.tss + a, COR.d], r.isr && ['Impuesto', r.isr, COR.b], v.o > 0 && ['Otros', pos(v.o), COR.c]].filter(Boolean) });
    },
    claves: [/me queda|sueldo|salario neto|neto|descuent/], desdeTexto: conS
  });

  T({
    id: 'sueldo-bruto', prioridad: 14, titulo: 'De sueldo neto a sueldo bruto', tituloCorto: 'De neto a bruto', corto: 'Qué sueldo pedir para recibir lo que quieres.',
    desc: 'Pon lo que quieres recibir por mes y mira qué sueldo tienes que negociar antes de descuentos.',
    fuentes: [F.tss, F.isr], ayuda: 'Hace la cuenta al revés: suma la AFP, el seguro de salud y el impuesto sobre la renta de 2027.',
    campos: [din('x', 'Quieres recibir por mes', 50000)],
    calcular(v) { if (!(v.x > 0)) return error('Escribe el monto.'); const s = bruto(v.x), r = neto(s); return salida('Pide un sueldo de', s, [['AFP y seguro de salud', r.tss], ['Impuesto sobre la renta', r.isr], ['Costo por mes para la empresa', s + empresa(s).x + s / 12]], `Para recibir ${$f(v.x)} limpios, el sueldo del contrato tiene que ser de <strong>${$f(s)}</strong>.`); },
    claves: [/sueldo bruto|(neto|limpio).*bruto|quiero (ganar|recibir)/], desdeTexto: h => ({ x: primero(h) })
  });

  T({
    id: 'salario-minimo', prioridad: 6, titulo: 'Salario mínimo en República Dominicana', tituloCorto: 'Salario mínimo', corto: 'El tuyo según la empresa y tus horas.',
    desc: 'Mira el salario mínimo vigente según el tamaño o el tipo de empresa, por mes, día y hora.',
    fuentes: [F.minimo, { t: 'Revista Mercado: salario mínimo', url: 'https://revistamercado.do/money-invest/daily-news/salario-minimo-en-rd/' }], ayuda: 'No hay un solo salario mínimo: cambia según el tamaño de la empresa y la actividad. Estos rigen desde febrero de 2026, y desde junio de 2026 en zonas francas, hoteles y restaurantes. En el campo son 714.60 pesos por jornada de 8 horas. El del trabajo doméstico puede haber subido: consulta con el Ministerio de Trabajo.',
    campos: [op('e', 'Tipo de empresa', 'grande', MIN), num('h', 'Horas por semana', 44, 'horas')],
    calcular(v) { const m = minimo(v.e), h = Math.min(44, pos(v.h)); if (!h) return error('Escribe las horas.'); const x = m * h / 44, r = neto(x); return salida('Salario mínimo por mes', x, [['Te llegan al banco', r.x], ['Por quincena', x / 2], ['Por día', diario(m)], ['Por hora', hora(m)]], [h < 44 ? `Con ${n(h)} horas por semana corresponde la parte proporcional de ${$f(m)}.` : '', 'Si te pagan menos puedes reclamar la diferencia en el Ministerio de Trabajo.'], { ranking: { titulo: 'Los salarios mínimos, del más alto al más bajo', filas: D.minimos.map(q => ({ id: q[0], l: q[1], v: q[2] })), actual: v.e, nota: 'Por mes, jornada completa.' } }); },
    claves: [/salario minimo|sueldo minimo/], desdeTexto: h => ({ h: h.horas })
  });

  T({
    id: 'salario-diario', prioridad: 15, titulo: 'Salario por día y por hora', tituloCorto: 'Salario por día', corto: 'Tu sueldo dividido entre 23.83.',
    desc: 'Convierte tu sueldo mensual o quincenal en salario por día y por hora, como lo hace el Ministerio de Trabajo.',
    fuentes: [F.codigo], ayuda: 'En República Dominicana el salario diario sale de dividir el sueldo del mes entre 23.83, la quincena entre 11.91 o la semana entre 5.5. Con ese valor se pagan vacaciones, preaviso, cesantía y horas extras.',
    campos: [din('m', 'Lo que ganas', 35000), op('p', 'Ese monto es por', 'mes', [['mes', 'Mes'], ['quincena', 'Quincena'], ['semana', 'Semana'], ['dia', 'Día']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const d = v.m / { mes: 23.83, quincena: 11.91, semana: 5.5, dia: 1 }[v.p]; return salida('Salario por día', d, [['Por hora', d / 8], ['Por semana', d * 5.5], ['Por mes', v.p === 'mes' ? v.m : d * 23.83]], `Un día de tu trabajo vale <strong>${$f(d)}</strong> y una hora, ${$f(d / 8)}.`); },
    claves: [/salario (diario|por dia|por hora)|(dia|hora) de trabajo|valor.*hora/], desdeTexto: h => ({ m: primero(h) })
  });

  T({
    id: 'horas-extra', prioridad: 7, titulo: 'Calculadora de horas extras', tituloCorto: 'Horas extras', corto: '35% hasta 68 horas y el doble después.',
    desc: 'Calcula cuánto te deben por las horas extras de la semana con los recargos del Código de Trabajo.',
    fuentes: [F.codigo], ayuda: 'La jornada normal es de 44 horas por semana. Desde la 45 hasta la 68 se pagan con 35% de recargo, y las que pasan de 68, con 100%. Las del día de descanso y los feriados tienen su propia cuenta.',
    campos: [sueldo(), num('h', 'Horas que trabajaste en la semana', 52, 'horas'), num('k', 'Semanas así en el mes', 4, 'semanas')],
    calcular(v) { if (!(v.s > 0)) return error('Escribe tu sueldo.'); const q = hora(v.s), a = Math.min(24, pos(v.h - 44)), b = pos(v.h - 68), t = q * (a * 1.35 + b * 2); if (!t) return error('Hasta 44 horas por semana no hay horas extras.'); return salida('Te deben por semana', t, [['Tu hora normal', q], [`${n(a)} horas con 35%`, q * a * 1.35], b && [`${n(b)} horas con 100%`, q * b * 2], ['En el mes', t * pos(v.k)]], `Por ${n(a + b)} horas extras cada semana te corresponden <strong>${$f(t * pos(v.k))}</strong> al mes, además del sueldo.`); },
    claves: [/horas? extra/], desdeTexto: h => ({ s: primero(h), h: h.horas ? 44 + (h.horas < 44 ? h.horas : h.horas - 44) : undefined })
  });

  T({
    id: 'trabajo-nocturno', prioridad: 18, titulo: 'Recargo por trabajo de noche', tituloCorto: 'Horas de noche', corto: '15% más por cada hora.',
    desc: 'Calcula cuánto más te tienen que pagar por trabajar entre las 9 de la noche y las 7 de la mañana.',
    fuentes: [F.codigo], ayuda: 'La jornada de noche va de las 9:00 p. m. a las 7:00 a. m. y se paga con 15% de recargo. Si tu turno mezcla día y noche y tiene 3 horas o más de noche, se considera nocturno.',
    campos: [sueldo(), num('h', 'Horas de noche por semana', 44, 'horas')],
    calcular(v) { if (!(v.s > 0 && v.h > 0)) return error('Completa el sueldo y las horas.'); const q = hora(v.s), t = q * 0.15 * Math.min(68, v.h); return salida('Recargo por semana', t, [['Tu hora de día', q], ['Tu hora de noche', q * 1.15], ['Recargo en un mes', t * 52 / 12]], `Cada hora de noche vale <strong>${$f(q * 1.15)}</strong>.`); },
    claves: [/noche|nocturn/], desdeTexto: h => ({ s: primero(h), h: h.horas })
  });

  T({
    id: 'feriado-trabajado', prioridad: 16, titulo: 'Pago por trabajar un feriado o tu día libre', tituloCorto: 'Feriado trabajado', corto: 'Ese día se paga doble.',
    desc: 'Calcula cuánto te corresponde si trabajas un feriado o el día de tu descanso semanal.',
    fuentes: [F.codigo], ayuda: 'Las horas de un feriado o del descanso semanal se pagan con 100% de recargo. Si trabajas tu día de descanso puedes elegir ese pago o un descanso igual la semana siguiente.',
    campos: [sueldo(), num('h', 'Horas trabajadas ese día', 8, 'horas'), num('k', 'Días así', 1, 'días')],
    calcular(v) { if (!(v.s > 0 && v.h > 0)) return error('Completa el sueldo y las horas.'); const q = hora(v.s), t = q * 2 * v.h * Math.max(1, entero(v.k)); return salida('Te corresponde', t, [['Tu hora normal', q], ['La hora de ese día', q * 2]], `Por el trabajo de ${entero(v.k) > 1 ? 'esos días' : 'ese día'} te corresponden <strong>${$f(t)}</strong>.`); },
    claves: [/(trabaj|pag).*(feriado|domingo|dia libre)|feriado.*(trabaj|pag)/], desdeTexto: h => ({ s: primero(h), h: h.horas })
  });

  T({
    id: 'salario-navidad', prioridad: 2, titulo: 'Salario de Navidad o regalía pascual', tituloCorto: 'Regalía pascual', corto: 'El doble sueldo de diciembre.',
    desc: 'Calcula tu salario de Navidad completo o la parte que te toca por los meses que trabajaste.',
    fuentes: [F.codigo, F.ley30s], ayuda: 'Es la doceava parte de los sueldos ordinarios que ganaste en el año. No entran las horas extras ni la bonificación. Se paga hasta el 20 de diciembre y no lleva AFP, seguro ni impuesto sobre la renta hasta la doceava parte. La ley permite a la empresa limitarlo a cinco salarios mínimos.',
    campos: [din('s', 'Sueldo por mes', 35000), num('m', 'Meses trabajados en el año', 12, 'meses'), din('c', 'Comisiones ganadas en el año', 0)],
    calcular(v) { const m = Math.min(12, pos(v.m)); if (!(v.s > 0 && m)) return error('Completa el sueldo y los meses.'); const x = (v.s * m + pos(v.c)) / 12; return salida('Tu salario de Navidad', x, [['Ganado en el año', v.s * m + pos(v.c)], ['Por cada mes trabajado', x / m]], [`Te corresponden <strong>${$f(x)}</strong>, sin descuentos.`, m < 12 ? 'Aunque hayas renunciado o te hayan cancelado, esa parte es tuya.' : '']); },
    claves: [/regalia|navidad|doble sueldo|aguinaldo/], desdeTexto: h => ({ s: primero(h), m: h.meses })
  });

  T({
    id: 'bonificacion', prioridad: 8, titulo: 'Bonificación: tu parte de los beneficios', tituloCorto: 'Bonificación', corto: '10% de las ganancias, con tope de 45 o 60 días.',
    desc: 'Calcula cuánto te toca de la bonificación anual que la empresa reparte cuando tiene ganancias.',
    fuentes: [F.codigo, F.isr], ayuda: 'La empresa reparte 10% de sus ganancias netas del año. El tope es 45 días de salario si tienes menos de tres años y 60 días desde los tres. Se paga entre 90 y 120 días después del cierre del año fiscal. Sobre este pago hay impuesto si supera lo exento. No reparten las empresas agrícolas con capital de hasta un millón de pesos, las nuevas en sus tres primeros años ni las zonas francas.',
    campos: [din('s', 'Sueldo por mes', 35000), num('a', 'Años en la empresa', 4, 'años'), num('m', 'Meses trabajados ese año', 12, 'meses'), din('g', 'Ganancia de la empresa en el año', 0, 'Si no la sabes, déjala en cero.'), din('t', 'Total de sueldos de un mes en la empresa', 0)],
    calcular(v) { if (!(v.s > 0)) return error('Escribe tu sueldo.'); const d = v.a >= 3 ? 60 : 45, tope = diario(v.s) * d * Math.min(12, pos(v.m)) / 12, r = v.g > 0 && v.t > 0 ? v.g * 0.1 * v.s * Math.min(12, pos(v.m)) / (v.t * 12) : null, x = r == null ? tope : Math.min(tope, r); return salida(r == null ? 'Lo máximo que te toca' : 'Tu bonificación', x, [['Tope en días de salario', d, 'num', 'días'], ['Tu tope', tope], r != null && ['Tu parte del 10%', r]], r == null ? `Si la empresa ganó suficiente, recibirías hasta <strong>${$f(tope)}</strong>. Con la ganancia y la nómina te decimos el monto.` : `Te tocarían cerca de <strong>${$f(x)}</strong>, antes del impuesto.`); },
    claves: [/bonificacion|bono|beneficios|utilidades/], desdeTexto: h => ({ s: primero(h), a: h.anios })
  });

  T({
    id: 'vacaciones', prioridad: 5, titulo: 'Calculadora de vacaciones', tituloCorto: 'Vacaciones', corto: '14 o 18 días y cuánto te pagan.',
    desc: 'Mira cuántos días de vacaciones te tocan según tu tiempo en la empresa y cuánto dinero representan.',
    fuentes: [F.codigo], ayuda: 'Al cumplir un año te tocan 14 días laborables pagados, y desde los cinco años, 18. Si el contrato termina antes, desde los cinco meses hay una parte: 6 días con más de cinco meses y un día más por cada mes siguiente, hasta 12.',
    campos: [sueldo(), dt('a', 'Entrada', '2023-03-01'), dt('b', 'Fecha a calcular', '2027-01-15')],
    calcular(v) { const e = lapso(v); if (e) return error(e); if (!(v.s > 0)) return error('Escribe tu sueldo.'); const t = antiguedad(parse(v.a), parse(v.b)), k = vacacionesAnio(t.y), p = diasVacaciones(t), q = diario(v.s); return salida(k ? 'Días de vacaciones por año' : 'Días que ya ganaste', k || p, [k && ['Pago de esas vacaciones', q * k], [k ? 'Días ganados del año en curso' : 'Pago de esos días', k ? p : q * p, k ? 'num' : 'dinero'], ['Un día vale', q], ['Tiempo en la empresa', tiempo(t), 'texto']], k ? `Te tocan <strong>${k} días laborables</strong>, que equivalen a ${$f(q * k)}.` : `Todavía no cumples el año. ${p ? `Si el contrato terminara hoy te pagarían ${p} días.` : 'La parte proporcional empieza a los cinco meses.'}`, { f: 'num', u: 'días' }); },
    claves: [/vacacion/], desdeTexto: h => Object.assign({ s: primero(h) }, ventana(h))
  });

  T({
    id: 'prestaciones-laborales', prioridad: 3, titulo: 'Calculadora de prestaciones laborales', tituloCorto: 'Prestaciones laborales', corto: 'Preaviso, cesantía, vacaciones y regalía.',
    desc: 'Calcula cuánto te corresponde si la empresa te cancela sin causa: preaviso, cesantía, vacaciones y salario de Navidad.',
    fuentes: [F.codigo, F.codigoMt], ayuda: 'Es la cuenta del desahucio, cuando la empresa termina el contrato sin decir una falta tuya. Preaviso: 7, 14 o 28 días de salario. Cesantía: 21 días por año, o 23 si tienes cinco años o más. El preaviso y la cesantía no pagan impuesto sobre la renta. Los días trabajados y no cobrados van aparte.',
    campos: [sueldo(), ...fechas(), siNo('p', '¿Te dieron el preaviso trabajado?'), num('v', 'Vacaciones de años anteriores sin tomar', 0, 'días')],
    calcular(v) {
      const e = lapso(v); if (e) return error(e); if (!(v.s > 0)) return error('Escribe tu sueldo.');
      const a = parse(v.a), b = parse(v.b), q = diario(v.s), z = pendientes(v.s, a, b, v.v), dp = v.p === 'si' ? 0 : diasPreaviso(z.t), dc = diasCesantia(z.t), P = q * dp, K = q * dc, t = P + K + z.vac + z.nav;
      return salida('Te corresponde', t, [[`Preaviso, ${dp} días`, P], [`Cesantía, ${dc} días`, K], [`Vacaciones, ${n(z.dv)} días`, z.vac], ['Salario de Navidad de este año', z.nav], ['Tiempo en la empresa', tiempo(z.t), 'texto']], [z.t.total < 3 ? 'Antes de los tres meses no hay preaviso ni cesantía.' : `Por ${tiempo(z.t)} te corresponden <strong>${$f(t)}</strong>.`, `La empresa tiene 10 días para pagarte el preaviso y la cesantía. Después suma un día de salario (${$f(q)}) por cada día de atraso.`], { barra: [['Preaviso', P, COR.d], ['Cesantía', K, COR.a], ['Vacaciones', z.vac, COR.c], ['Navidad', z.nav, COR.b]] });
    },
    claves: [/prestaciones|cancel(o|a)|despid|desahuci|liquidacion|botaron/], desdeTexto: h => Object.assign({ s: primero(h) }, ventana(h))
  });

  T({
    id: 'renuncia', prioridad: 9, titulo: 'Cuánto te pagan si renuncias', tituloCorto: 'Renuncia', corto: 'Sin cesantía, pero no te vas en cero.',
    desc: 'Calcula lo que te corresponde al renunciar: vacaciones, salario de Navidad y los días de aviso que debes dar.',
    fuentes: [F.codigo], ayuda: 'Al renunciar no hay cesantía, pero siguen siendo tuyos los días trabajados, las vacaciones y la parte del salario de Navidad. También la bonificación si la empresa tuvo ganancias. Tienes que avisar con los mismos días que la empresa: si no lo haces, puede reclamarte ese tiempo.',
    campos: [sueldo(), ...fechas(), siNo('p', '¿Diste el preaviso?', 'si'), num('v', 'Vacaciones de años anteriores sin tomar', 0, 'días')],
    calcular(v) { const e = lapso(v); if (e) return error(e); if (!(v.s > 0)) return error('Escribe tu sueldo.'); const z = pendientes(v.s, parse(v.a), parse(v.b), v.v), d = diasPreaviso(z.t), t = z.vac + z.nav, q = diario(v.s); return salida('Te corresponde', t, [[`Vacaciones, ${n(z.dv)} días`, z.vac], ['Salario de Navidad de este año', z.nav], ['Aviso que debes dar', d, 'num', 'días'], v.p === 'no' && d && ['Lo que podrían reclamarte por no avisar', q * d], ['Cesantía que dejas', q * diasCesantia(z.t)]], `Recibes <strong>${$f(t)}</strong>, más los días trabajados que falten por pagar.`); },
    claves: [/renunci|me voy de la empresa/], desdeTexto: h => Object.assign({ s: primero(h) }, ventana(h))
  });

  T({
    id: 'despido-injustificado', prioridad: 13, titulo: 'Despido injustificado y dimisión: cuánto pedir', tituloCorto: 'Despido injustificado', corto: 'Prestaciones más hasta seis meses de sueldo.',
    desc: 'Calcula lo que podrías cobrar si un juez declara que el despido no tuvo causa o que tu dimisión fue justificada.',
    fuentes: [F.codigo], ayuda: 'Si la empresa te acusa de una falta y no la prueba, debe las prestaciones completas y, además, los sueldos desde la demanda hasta la sentencia, con un máximo de seis meses. Es igual si dimites porque la empresa no cumplió, por ejemplo si no te paga. Tienes dos meses para demandar el despido.',
    campos: [sueldo(), ...fechas(), num('m', 'Meses de juicio', 6, 'meses')],
    calcular(v) { const e = lapso(v); if (e) return error(e); if (!(v.s > 0)) return error('Escribe tu sueldo.'); const z = pendientes(v.s, parse(v.a), parse(v.b)), q = diario(v.s), p = q * (diasPreaviso(z.t) + diasCesantia(z.t)), x = v.s * Math.min(6, pos(v.m)); return salida('Podrías cobrar', p + x + z.vac + z.nav, [['Preaviso y cesantía', p], ['Sueldos del juicio', x], ['Vacaciones y Navidad', z.vac + z.nav]], 'Es lo máximo si el juez te da la razón. Si la empresa prueba la falta, solo cobras vacaciones y salario de Navidad. Guarda recibos, mensajes y la carta de despido.', { barra: [['Preaviso y cesantía', p, COR.a], ['Sueldos del juicio', x, COR.b], ['Vacaciones y Navidad', z.vac + z.nav, COR.c]] }); },
    claves: [/injustificad|dimision|dimitir|demand/], desdeTexto: h => Object.assign({ s: primero(h) }, ventana(h))
  });

  T({
    id: 'cesantia', prioridad: 11, titulo: 'Calculadora de cesantía', tituloCorto: 'Cesantía', corto: '21 o 23 días por cada año.',
    desc: 'Calcula solo el auxilio de cesantía según tu sueldo y los años y meses que llevas en la empresa.',
    fuentes: [F.codigo], ayuda: 'De tres a seis meses son 6 días de salario; de seis meses a un año, 13. De uno a cinco años, 21 días por año. Desde los cinco años, 23 días por cada año, contando todos. Los meses que sobran suman 6 o 13 días. Para el tiempo trabajado antes de 1992 rige otra regla.',
    campos: [sueldo(), num('a', 'Años completos', 4, 'años'), num('m', 'Meses además de los años', 7, 'meses')],
    calcular(v) { const t = { y: entero(v.a), m: Math.min(11, entero(v.m)) }; t.total = t.y * 12 + t.m; if (!(v.s > 0 && t.total)) return error('Completa el sueldo y el tiempo.'); const d = diasCesantia(t), q = diario(v.s); return salida('Tu cesantía', q * d, [['Días de salario', d, 'num'], ['Un día vale', q], ['Un año más sumaría', q * (diasCesantia({ y: t.y + 1, m: t.m }) - d)]], [`Son ${d} días de salario: <strong>${$f(q * d)}</strong>, sin impuesto.`, t.y === 4 ? 'Al cumplir cinco años, todos tus años pasan de 21 a 23 días.' : '']); },
    claves: [/cesantia/], desdeTexto: h => ({ s: primero(h), a: h.anios, m: h.meses })
  });

  T({
    id: 'preaviso', prioridad: 12, titulo: 'Calculadora de preaviso', tituloCorto: 'Preaviso', corto: '7, 14 o 28 días antes de terminar.',
    desc: 'Mira con cuántos días hay que avisar el fin del contrato, hasta qué fecha trabajas y cuánto vale si no se da.',
    fuentes: [F.codigo], ayuda: 'Lo debe la empresa si te cancela y lo debes tú si renuncias. Son 7 días con tres a seis meses de trabajo, 14 con seis meses a un año y 28 con más de un año. Durante el preaviso puedes pedir dos medias jornadas libres por semana para buscar trabajo.',
    campos: [sueldo(), num('m', 'Meses en la empresa', 30, 'meses'), dt('d', 'Día del aviso', '2027-01-15')],
    calcular(v) { const d = parse(v.d), k = diasPreaviso({ total: entero(v.m) }); if (!d || !(v.s > 0)) return error('Completa el sueldo y la fecha.'); if (!k) return error('Antes de los tres meses no hace falta preaviso.'); return salida('Días de preaviso', k, [['Se trabaja hasta', fecha(mas(d, k)), 'texto'], ['Si no se da, vale', diario(v.s) * k]], `El aviso es de <strong>${k} días</strong>. Si la empresa no lo da, te paga ${$f(diario(v.s) * k)}.`, { f: 'num', u: 'días' }); },
    claves: [/preaviso|avisar/], desdeTexto: h => ({ s: primero(h), m: h.anios ? h.anios * 12 : h.meses })
  });

  T({
    id: 'asistencia-economica', prioridad: 23, titulo: 'Asistencia económica cuando cierra la empresa', tituloCorto: 'Asistencia económica', corto: '15 días por año si el contrato termina sin culpa.',
    desc: 'Calcula lo que se paga cuando el contrato termina por cierre, incapacidad o muerte, sin que nadie lo cancele.',
    fuentes: [F.codigo], ayuda: 'Aplica si muere el trabajador, si queda incapacitado, si la empresa cierra por quiebra con autorización o si se agota la materia de la que vive. Son 5 días de salario con tres a seis meses, 10 con seis meses a un año y 15 por año después del primero.',
    campos: [sueldo(), num('a', 'Años completos', 6, 'años'), num('m', 'Meses además de los años', 0, 'meses')],
    calcular(v) { const y = entero(v.a), m = entero(v.m), d = y ? y * 15 : m >= 6 ? 10 : m >= 3 ? 5 : 0; if (!(v.s > 0)) return error('Escribe el sueldo.'); if (!d) return error('Se paga desde los tres meses de trabajo.'); return salida('Asistencia económica', diario(v.s) * d, [['Días de salario', d, 'num'], ['Si fuera desahucio, la cesantía sería', diario(v.s) * diasCesantia({ y, m })]], `Corresponden <strong>${$f(diario(v.s) * d)}</strong>. Si el trabajador murió, lo cobran su cónyuge e hijos menores o la persona que designó.`); },
    claves: [/asistencia economica|cierr.*empresa|quebr/], desdeTexto: h => ({ s: primero(h), a: h.anios })
  });

  T({
    id: 'atraso-prestaciones', prioridad: 19, titulo: 'No me pagan las prestaciones: cuánto suman los días', tituloCorto: 'Atraso en prestaciones', corto: 'Un día de salario por cada día tarde.',
    desc: 'Calcula cuánto sube lo que te deben cuando la empresa no paga el preaviso y la cesantía en 10 días.',
    fuentes: [F.codigo], ayuda: 'El artículo 86 da 10 días a la empresa para pagar el preaviso y la cesantía después de cancelarte. Pasado ese plazo debe un día de salario por cada día de atraso. Corre también los fines de semana y feriados.',
    campos: [sueldo(), din('p', 'Preaviso y cesantía que te deben', 150000), dt('a', 'Día en que te cancelaron', '2026-12-01'), dt('b', 'Hoy', '2027-01-15')],
    calcular(v) { const a = parse(v.a), b = parse(v.b); if (!a || !b || !(v.s > 0)) return error('Completa el sueldo y las fechas.'); const l = mas(a, 10), k = Math.max(0, dias(l, b)), q = diario(v.s); return salida('Te deben ya', pos(v.p) + q * k, [['Vencía el', fecha(l), 'texto'], ['Días de atraso', k, 'num'], ['Por el atraso', q * k], ['Cada semana suma', q * 7]], k ? `Con ${k} días de atraso la deuda subió <strong>${$f(q * k)}</strong>.` : 'La empresa todavía está en plazo.'); },
    claves: [/no me pagan|atras.*prestacion/], desdeTexto: h => ({ s: h.montos[0], p: h.montos[1] })
  });

  T({
    id: 'costo-empleado', prioridad: 10, titulo: 'Cuánto cuesta un empleado a la empresa', tituloCorto: 'Costo de un empleado', corto: 'Sueldo, TSS, Infotep y reservas.',
    desc: 'Calcula el costo real por mes de contratar: seguridad social, Infotep, regalía, vacaciones y prestaciones.',
    fuentes: [F.tss, F.codigo], ayuda: `La empresa paga ${n(D.afpE)}% a la AFP, ${n(D.sfsE)}% al seguro de salud, entre 1.10% y 1.30% al seguro de riesgos (usamos 1.20%) y 1% al Infotep. A eso se suma la regalía y conviene guardar para las vacaciones y las prestaciones. La bonificación depende de las ganancias.`,
    campos: [din('s', 'Sueldo por mes', 30000), num('k', 'Empleados con ese sueldo', 1), siNo('r', '¿Guardar para preaviso y cesantía?', 'si')],
    calcular(v) { if (!(v.s > 0)) return error('Escribe el sueldo.'); const e = empresa(v.s), k = Math.max(1, entero(v.k)), g = v.s / 12, w = diario(v.s) * 14 / 12, r = v.r === 'si' ? diario(v.s) * 21 / 12 : 0, t = v.s + e.x + g + r; return salida('Costo por mes', t * k, [['AFP', e.afp], ['Seguro de salud', e.sfs], ['Seguro de riesgos', e.srl], ['Infotep', e.infotep], ['Regalía, por mes', g], r && ['Reserva para cesantía', r], ['Los días de vacaciones cuestan, por mes', w], ['Sobre el sueldo', (t / v.s - 1) * 100, 'pct']], `Un sueldo de ${$f(v.s)} cuesta cerca de <strong>${$f(t)}</strong> por mes${k > 1 ? ` por persona` : ''}. Las vacaciones ya están dentro del sueldo del año.`, { barra: [['Sueldo', v.s, COR.a], ['Seguridad social', e.x, COR.b], ['Regalía', g, COR.c], r && ['Reserva', r, COR.d]].filter(Boolean) }); },
    claves: [/cuesta un empleado|costo.*emplead|contratar/], desdeTexto: conS
  });

  T({
    id: 'trabajo-domestico', prioridad: 17, titulo: 'Pago de una trabajadora doméstica', tituloCorto: 'Trabajo doméstico', corto: 'Sueldo, regalía y vacaciones.',
    desc: 'Calcula cuánto pagar por mes, la regalía y las vacaciones de una persona que trabaja en tu casa.',
    fuentes: [F.codigo], ayuda: 'El mínimo confirmado es de 10,000 pesos por mes por una jornada de 8 horas. En 2025 se anunció un aumento a 13,000 cuya vigencia se discute: usa el que te confirme el Ministerio de Trabajo. Corresponden 14 días de vacaciones al cumplir un año y el salario de Navidad en diciembre.',
    campos: [din('s', 'Pago por mes', 13000), num('d', 'Días por semana', 6, 'días'), num('m', 'Meses trabajados en el año', 12, 'meses')],
    calcular(v) { if (!(v.s > 0 && v.d > 0)) return error('Completa el pago y los días.'); const m = Math.min(12, pos(v.m)), g = v.s * m / 12, x = v.s / (Math.min(7, v.d) * 52 / 12); return salida('Regalía de diciembre', g, [['Pago por día de trabajo', x], ['Vacaciones, 14 días', diario(v.s) * 14], ['Total al año', v.s * m + g]], [`Además de los ${$f(v.s)} por mes, en diciembre corresponden <strong>${$f(g)}</strong>.`, v.d >= 6 && v.s < 10000 ? 'Ese pago es menor que el mínimo de 10,000 pesos.' : '']); },
    claves: [/domestic|en mi casa/], desdeTexto: h => ({ s: primero(h), m: h.meses, d: h.dias })
  });

  T({
    id: 'despido-embarazo', prioridad: 21, titulo: 'Despido por embarazo', tituloCorto: 'Despido por embarazo', corto: 'Es nulo y suma cinco meses de sueldo.',
    desc: 'Mira hasta cuándo estás protegida y cuánto debe la empresa si te cancela por estar embarazada.',
    fuentes: [F.codigo], ayuda: 'La empresa no puede cancelarte durante el embarazo ni hasta tres meses después del parto. Si te despide por el embarazo, además de las prestaciones debe cinco meses de sueldo. Avisa del embarazo y de la fecha probable por escrito.',
    campos: [sueldo(), ...fechas(), dt('p', 'Fecha probable de parto', '2027-06-15')],
    calcular(v) { const e = lapso(v), p = parse(v.p); if (e || !p) return error(e || 'Escribe la fecha de parto.'); if (!(v.s > 0)) return error('Escribe tu sueldo.'); const t = antiguedad(parse(v.a), parse(v.b)), q = diario(v.s), k = q * (diasPreaviso(t) + diasCesantia(t)); return salida('La empresa te debería', v.s * 5 + k, [['Cinco meses de sueldo', v.s * 5], ['Preaviso y cesantía', k], ['Protegida hasta', fecha(new Date(p.getFullYear(), p.getMonth() + 3, p.getDate())), 'texto']], 'También puedes pedir volver a tu puesto, porque la cancelación es nula. A esto se suman vacaciones y salario de Navidad.'); },
    claves: [/embaraz/], desdeTexto: h => Object.assign({ s: primero(h) }, ventana(h))
  });

  T({
    id: 'licencias', prioridad: 22, titulo: 'Licencias con sueldo: matrimonio, duelo y nacimiento', tituloCorto: 'Licencias con sueldo', corto: 'Los días que te tocan y hasta cuándo.',
    desc: 'Mira cuántos días pagados te tocan por casarte, por la muerte de un familiar o por el nacimiento de un hijo.',
    fuentes: [F.codigo], ayuda: 'El Código de Trabajo da 5 días por matrimonio, 3 por la muerte de padres, abuelos, hijos o cónyuge, y 2 al padre cuando nace su hijo. Tu empresa puede dar más. La madre tiene la licencia de maternidad, de 14 semanas.',
    campos: [op('q', 'Motivo', '5', [['5', 'Me caso'], ['3', 'Murió un familiar directo'], ['2', 'Nació mi hijo (padre)']]), dt('d', 'Primer día de licencia', '2027-02-15'), sueldo()],
    calcular(v) { const k = +v.q, d = parse(v.d); if (!d) return error('Elige la fecha.'); return salida('Días pagados', k, [['Último día', fecha(mas(d, k - 1)), 'texto'], ['Vuelves el', fecha(mas(d, k)), 'texto'], v.s > 0 && ['Valor de esos días', diario(v.s) * k]], `Te tocan <strong>${k} días</strong> con sueldo. La cuenta es de días corridos: pregunta en tu empresa si los cuenta laborables.`, { f: 'num', u: 'días' }); },
    claves: [/licencia (por|de) (matri|pater|duelo)|me caso|paternidad|murio/], desdeTexto: () => ({})
  });

  T({
    id: 'descuento-prestamo-empresa', prioridad: 24, titulo: 'Cuánto te puede descontar la empresa por un préstamo', tituloCorto: 'Descuento por préstamo', corto: 'Máximo, la sexta parte del sueldo.',
    desc: 'Calcula el descuento máximo por mes cuando le debes un avance o préstamo a tu empresa.',
    fuentes: [F.codigo], ayuda: 'Los avances de sueldo se descuentan en partes que no pasen de la sexta parte de lo que ganas.',
    campos: [sueldo(), din('m', 'Lo que debes', 30000)],
    calcular(v) { if (!(v.s > 0 && v.m > 0)) return error('Completa los dos montos.'); const x = v.s / 6; return salida('Descuento máximo por mes', x, [['Por quincena', x / 2], ['Terminas de pagar en', Math.ceil(v.m / x), 'num', 'meses'], ['Te quedarían por mes', neto(v.s).x - x]], `No te pueden quitar más de <strong>${$f(x)}</strong> por mes.`); },
    claves: [/avance|adelanto|descont.*prestamo/], desdeTexto: h => ({ s: h.montos[0], m: h.montos[1] })
  });

  T({
    id: 'aumento-de-sueldo', prioridad: 20, titulo: 'Aumento de sueldo contra la inflación', tituloCorto: 'Aumento de sueldo', corto: 'Si ganas más o solo empatas.',
    desc: 'Compara tu aumento con la inflación y mira cuánto te llega de verdad después de los descuentos.',
    fuentes: [F.inflacion, F.isr], ayuda: `Los precios subieron ${n(D.inflacion)}% entre noviembre de 2025 y noviembre de 2026. Un aumento menor que eso es perder poder de compra. Cambia el porcentaje si tu último aumento fue hace más tiempo.`,
    campos: [din('a', 'Sueldo anterior', 35000), din('b', 'Sueldo nuevo', 38000), pct('i', 'Inflación desde el último aumento', D.inflacion)],
    calcular(v) { if (!(v.a > 0 && v.b > 0)) return error('Completa los dos sueldos.'); const p = (v.b / v.a - 1) * 100, r = ((1 + p / 100) / (1 + pos(v.i) / 100) - 1) * 100, e = v.a * (1 + pos(v.i) / 100); return salida('Tu aumento', p, [['Descontando la inflación', r, 'pct'], ['De más en tu bolsillo, por mes', neto(v.b).x - neto(v.a).x], ['Sueldo para empatar con los precios', e]], r >= 0 ? `Le ganas a la inflación por <strong>${n(r, 1)}%</strong>.` : `Aunque ganes más pesos, compras <strong>${n(-r, 1)}%</strong> menos. Para empatar tendrías que ganar ${$f(e)}.`, { f: 'pct' }); },
    claves: [/aumento/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] || (h.pct && h.montos[0] ? h.montos[0] * (1 + h.pct / 100) : undefined) })
  });

  T({
    id: 'comparar-empleos', prioridad: 25, titulo: 'Comparar dos ofertas de trabajo', tituloCorto: 'Comparar empleos', corto: 'Con regalía, bonos y transporte.',
    desc: 'Compara dos empleos por lo que te queda al año: sueldo neto, regalía, bonificación y gastos de llegar.',
    fuentes: [F.isr, F.tss], ayuda: 'Suma los 12 sueldos después de descuentos, el salario de Navidad y la bonificación que calcules, y resta el transporte. No mide el horario, el trato ni el seguro.',
    campos: [din('a', 'Sueldo del primero', 40000), din('ga', 'Gasto de transporte por mes', 4000), din('ba', 'Bonificación por año', 30000), din('b', 'Sueldo del segundo', 45000), din('gb', 'Gasto de transporte por mes', 7500), din('bb', 'Bonificación por año', 0)],
    calcular(v) { if (!(v.a > 0 && v.b > 0)) return error('Completa los dos sueldos.'); const t = (s, g, b) => neto(s).x * 12 + s + pos(b) - pos(g) * 12, A = t(v.a, v.ga, v.ba), B = t(v.b, v.gb, v.bb); return salida(A >= B ? 'El primero te deja más' : 'El segundo te deja más', Math.abs(A - B), [['El primero, al año', A], ['El segundo, al año', B], ['Diferencia por mes', Math.abs(A - B) / 12]], `Con el ${A >= B ? 'primero' : 'segundo'} te quedan <strong>${$f(Math.abs(A - B))}</strong> más al año. La bonificación va sin descontar impuesto.`); },
    claves: [/comparar.*(empleo|trabajo|oferta)|otro trabajo/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });
})();
