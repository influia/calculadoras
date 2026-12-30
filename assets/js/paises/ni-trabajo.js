/* Nicaragua: salario y trabajo */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.ni.util;
  const { $f, n, D, F, entero, pos, franjas, neto, brutoDe, indemMeses, parse, mas, dias, fecha, mesesEntre, antig, error, salida, R, din, pct, dt, num, op, siNo, sal, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'trabajo' }, d));
  const falta = v => !(v.sal > 0) && error('Escribí tu salario.');
  const ayudaIr = 'El INSS se lleva 7% del salario bruto, sin tope. El IR se calcula por año sobre lo que queda: hasta C$100,000 no se paga; de ahí a C$200,000 es 15%; hasta C$350,000, 20%; hasta C$500,000, 25%, y desde ahí 30%. Cada porcentaje va solo sobre su tramo.';

  T({
    id: 'salario-neto', prioridad: 9, titulo: 'Calculadora de salario neto', corto: 'De bruto a neto, con INSS e IR.',
    desc: 'Poné tu salario bruto y mirá cuánto te descuentan de INSS y de IR, y cuánto te llega a la mano.',
    fuentes: [F.ir, F.issa], ayuda: ayudaIr, campos: [sal(), din('o', 'Otras deducciones del mes', 0, 'Préstamos, pensión de alimentos, embargo…')],
    calcular(v) {
      if (falta(v)) return falta(v); const r = neto(v.sal), o = pos(v.o), q = r.neto - o;
      return salida('Salario neto', q, [['Salario bruto', v.sal], ['INSS (7%)', -r.inss], ['IR', 0 - r.ir], o && ['Otras deducciones', -o]],
        [`De ${$f(v.sal)} brutos te quedan <strong>${$f(q)}</strong>, el ${n(q / v.sal * 100, 1)}%.`, r.ir ? '' : 'Con este salario no pagás IR.'], { barra: [['Neto', q, COR.a], ['INSS', r.inss, COR.c], ['IR', r.ir, COR.b]] });
    },
    claves: [/(salario|sueldo) (neto|liquido)|cuanto me (queda|rebajan|descuentan|depositan)|si gano|gano \d/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'salario-bruto', prioridad: 14, titulo: 'De salario neto a bruto', corto: 'Qué bruto pedir para recibir lo que querés.',
    desc: 'Decinos cuánto querés recibir en la mano y calculamos el salario bruto que tenés que negociar.',
    fuentes: [F.ir, F.issa], ayuda: ayudaIr, campos: [din('q', 'Salario neto que querés', 15000)],
    calcular(v) { if (!(v.q > 0)) return error('Escribí cuánto querés recibir.'); const s = brutoDe(v.q), r = neto(s); return salida('Bruto a pedir', s, [['INSS', -r.inss], ['IR', 0 - r.ir], ['Salario neto', r.neto]], `Para recibir ${$f(v.q)} pedí <strong>${$f(s)}</strong> brutos.`); },
    claves: [/neto a bruto|que bruto|quiero (recibir|ganar)/], desdeTexto: h => ({ q: primero(h) })
  });
  T({
    id: 'ir-del-salario', prioridad: 10, titulo: 'IR del salario, tramo por tramo', tituloCorto: 'IR del salario', corto: 'Cuánto te retienen por mes y por año.',
    desc: 'Mirá cuánto IR te retienen del salario cada mes y cuánto sale de cada tramo de la tabla.',
    fuentes: [F.ir, F.retenciones], ayuda: ayudaIr, campos: [sal(25000), din('b', 'Bonos o comisiones del año', 0)],
    calcular(v) {
      if (falta(v)) return falta(v); const E = D.renta, base = (v.sal * 12 + pos(v.b)) * (1 - D.inss / 100), ir = franjas(base, E);
      return salida('IR por mes', ir / 12, [['Renta del año, sin el INSS', base], ...E.map(([d, t], i) => { const x = Math.max(0, Math.min(base, i + 1 < E.length ? E[i + 1][0] : Infinity) - d); return t && x ? [`${t}% sobre ${$f(x)}`, x * t / 100] : null; }), ['IR del año', ir], ['Parte de tu ingreso bruto', ir / (v.sal * 12 + pos(v.b)) * 100, 'pct']],
        ir ? `Te retienen <strong>${$f(ir / 12)}</strong> por mes en promedio.` : 'No pagás: tu renta del año no pasa de C$100,000.');
    },
    claves: [/\bir\b.*(salario|sueldo|mes)|impuesto (al salario|sobre la renta)|cuanto.*\bir\b/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'aguinaldo', prioridad: 8, titulo: 'Calculadora de aguinaldo', corto: 'El décimo tercer mes, completo o proporcional.',
    desc: 'Calculá tu aguinaldo o décimo tercer mes según lo que ganás y los meses trabajados.',
    fuentes: [F.aguinaldo, F.codigo], ayuda: 'Es un mes de salario por año trabajado, del 1 de diciembre al 30 de noviembre, o la parte que corresponda. Con salario fijo se usa el último; con salario variable, el más alto de los últimos seis meses. Se paga en los primeros diez días de diciembre y no lleva INSS ni IR.',
    campos: [din('sal', 'Último salario, o el más alto de 6 meses', 12000), num('m', 'Meses trabajados en el período', 12, 'meses'), num('d', 'Días sueltos', 0, 'días')],
    calcular(v) { if (falta(v)) return falta(v); const m = Math.min(12, pos(v.m) + pos(v.d) / 30), a = v.sal * m / 12; return salida('Aguinaldo', a, [['Salario que se toma', v.sal], ['Meses que cuentan', m, 'num'], ['Se descuenta', 0]], [`Te corresponden <strong>${$f(a)}</strong>, sin INSS ni IR.`, m < 12 ? 'Es proporcional, porque no completaste el año.' : '']); },
    claves: [/aguinaldo|decimo tercer|treceavo/], desdeTexto: h => ({ sal: primero(h), m: h.meses })
  });
  T({
    id: 'aguinaldo-atrasado', prioridad: 19, titulo: 'Aguinaldo atrasado: la multa a tu favor', tituloCorto: 'Aguinaldo atrasado', corto: 'Un día de salario por cada día de atraso.',
    desc: 'Si no te pagaron el aguinaldo a tiempo, mirá cuánto se suma por cada día de atraso.',
    fuentes: [F.codigo], ayuda: 'El Código del Trabajo da a la empresa los primeros diez días de diciembre. Si se pasa, debe pagarte un día más de salario por cada día de atraso.',
    campos: [din('sal', 'Salario por mes', 12000), din('a', 'Aguinaldo que te deben', 12000), dt('f', 'Día en que te pagan', '2026-12-28'), num('y', 'Aguinaldo del año', 2026)],
    calcular(v) { if (falta(v)) return falta(v); const f = parse(v.f), y = entero(v.y); if (!f || y < 2000) return error('Revisá el año y la fecha.'); const k = Math.max(0, dias(new Date(y, 11, 10), f)), x = k * v.sal / 30; return salida('Tenés que recibir', pos(v.a) + x, [['Días de atraso', k, 'num'], ['Se suma por el atraso', x], ['Aguinaldo', pos(v.a)]], k ? `Por ${k} días de atraso se suman <strong>${$f(x)}</strong>.` : 'Todavía está dentro del plazo.'); },
    claves: [/aguinaldo.*(atras|tarde|no me pag|multa)/], desdeTexto: h => ({ sal: primero(h), a: primero(h) })
  });
  T({
    id: 'salario-anual', prioridad: 28, titulo: 'Cuánto ganás en todo el año', corto: 'Doce salarios netos y el aguinaldo.',
    desc: 'Sumá tus 12 salarios netos y el aguinaldo para saber lo que entra de verdad en el año.',
    fuentes: [F.ir, F.codigo], ayuda: `El aguinaldo llega completo. ${ayudaIr}`, campos: [sal()],
    calcular(v) { if (falta(v)) return falta(v); const r = neto(v.sal), t = r.neto * 12 + v.sal; return salida('Neto del año', t, [['12 salarios netos', r.neto * 12], ['Aguinaldo', v.sal], ['Promedio por mes', t / 12], ['INSS del año', -r.inss * 12], ['IR del año', 0 - r.ir * 12]], `En el año te entran <strong>${$f(t)}</strong>, como si fueran ${$f(t / 12)} por mes.`); },
    claves: [/(salario|sueldo|gano).*(anual|al ano|en el ano)/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'dos-trabajos', prioridad: 33, titulo: 'IR con dos trabajos', corto: 'Lo que falta si cada empresa te calcula por separado.',
    desc: 'Compará el IR que te retiene cada empresa con el que corresponde por la suma de tus dos salarios.',
    fuentes: [F.ir], ayuda: 'El tramo sin impuesto se usa una sola vez por año. Con dos empleadores tenés que presentar declaración anual y pagar la diferencia.',
    campos: [din('a', 'Salario bruto del primer trabajo', 15000), din('b', 'Salario bruto del segundo', 10000)],
    calcular(v) { if (!(v.a > 0 && v.b > 0)) return error('Completá los dos salarios.'); const r = x => neto(x).ir * 12, d = r(v.a + v.b) - r(v.a) - r(v.b); return salida('Te falta pagar en el año', d, [['IR sobre la suma', r(v.a + v.b)], ['Retiene el primero', 0 - r(v.a)], ['Retiene el segundo', 0 - r(v.b)], ['Para apartar por mes', d / 12]], d > 0 ? `Apartá <strong>${$f(d / 12)}</strong> por mes para la declaración.` : 'Entre los dos no queda diferencia.'); },
    claves: [/dos (trabajos|salarios|empleos)|segundo trabajo/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });
  T({
    id: 'vacaciones', prioridad: 12, titulo: 'Calculadora de vacaciones', corto: 'Días ganados y cuánto valen.',
    desc: 'Mirá cuántos días de vacaciones acumulaste, cuántos te quedan y cuánto te pagan si te vas.',
    fuentes: [F.codigo], ayuda: 'Ganás 15 días de descanso pagado por cada seis meses de trabajo continuo: dos días y medio por mes. Se cuentan días corridos. Si la relación termina, se pagan los que no tomaste.',
    campos: [sal(12000), dt('i', 'Fecha de ingreso', '2025-02-03'), dt('f', 'Calcular hasta', '2026-12-30'), num('t', 'Días que ya tomaste', 40, 'días')],
    calcular(v) { const a = parse(v.i), b = parse(v.f); if (falta(v)) return falta(v); if (!a || !b || b <= a) return error('Revisá las fechas.'); const g = mesesEntre(a, b) * 2.5, q = g - pos(v.t), x = v.sal / 30; return salida('Días disponibles', q, [['Días ganados', g, 'num'], ['Días tomados', pos(v.t), 'num'], ['Valor de un día', x], ['Si te vas, te pagan', pos(q) * x]], q >= 0 ? `Tenés <strong>${n(q, 1)} días</strong> disponibles.` : 'Ya tomaste más días de los que ganaste.', { f: 'num', u: 'días' }); },
    claves: [/vacaciones/], desdeTexto: h => ({ sal: primero(h) })
  });
  const fechas = () => [dt('i', 'Fecha de ingreso', '2022-03-01'), dt('f', 'Fecha de salida', '2026-12-30')];
  const pend = () => [num('v', 'Días de vacaciones pendientes', 10, 'días'), num('a', 'Meses de aguinaldo acumulado', 1, 'meses', 'Desde el 1 de diciembre.')];
  const cuenta = (v, m, conIndem) => { const o = { k: conIndem ? indemMeses(m) : 0, vac: pos(v.v) * v.sal / 30, agu: v.sal * Math.min(12, pos(v.a)) / 12 }; o.ind = o.k * v.sal; o.vacNeta = o.vac * (1 - D.inss / 100); o.total = o.ind + o.vac + o.agu; return o; };
  T({
    id: 'liquidacion', prioridad: 7, titulo: 'Calculadora de liquidación laboral', corto: 'Indemnización, vacaciones y aguinaldo.',
    desc: 'Calculá tu liquidación por despido: indemnización por años de servicio, vacaciones y aguinaldo proporcional.',
    fuentes: [F.codigo], ayuda: 'Por antigüedad se paga un mes de salario por cada uno de los tres primeros años y 20 días por cada año desde el cuarto, con un mínimo de un mes y un máximo de cinco. Las fracciones de año se pagan en proporción. No incluye los días trabajados sin cobrar. A las vacaciones se les puede descontar INSS e IR.',
    campos: [din('sal', 'Último salario bruto por mes', 14000), ...fechas(), ...pend()],
    calcular(v) {
      const a = parse(v.i), b = parse(v.f); if (falta(v)) return falta(v); if (!a || !b || b <= a) return error('Revisá las fechas.');
      const m = mesesEntre(a, b), r = cuenta(v, m, true);
      return salida('Liquidación estimada', r.total, [['Antigüedad', antig(m), 'texto'], [`Indemnización (${n(r.k)} meses)`, r.ind], ['Vacaciones', r.vac], ['Aguinaldo proporcional', r.agu]], [`Te corresponden cerca de <strong>${$f(r.total)}</strong>.`, r.k === 5 ? 'La indemnización llega al tope de cinco meses.' : ''], { barra: [['Indemnización', r.ind, COR.a], ['Vacaciones', r.vac, COR.d], ['Aguinaldo', r.agu, COR.e]] });
    },
    claves: [/liquidacion|me (despidieron|echaron|corrieron)|despido|prestaciones/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'renuncia', prioridad: 11, titulo: 'Liquidación por renuncia', corto: 'Qué te pagan si renunciás.',
    desc: 'Mirá qué cobrás si renunciás en Nicaragua y con cuánta anticipación tenés que avisar.',
    fuentes: [F.codigo], ayuda: 'En Nicaragua la renuncia no hace perder la antigüedad: se paga igual que en un despido (artículos 43 y 45). Hay que avisar por escrito con 15 días de anticipación. Con menos de un año de trabajo la indemnización suele discutirse: por eso acá no la sumamos.',
    campos: [din('sal', 'Último salario bruto por mes', 14000), ...fechas(), ...pend()],
    calcular(v) { const a = parse(v.i), b = parse(v.f); if (falta(v)) return falta(v); if (!a || !b || b <= a) return error('Revisá las fechas.'); const m = mesesEntre(a, b), r = cuenta(v, m, m >= 12); return salida('Te pagan', r.total, [['Antigüedad', antig(m), 'texto'], ['Indemnización por antigüedad', r.ind], ['Vacaciones', r.vac], ['Aguinaldo proporcional', r.agu], ['Avisá a más tardar el', fecha(mas(b, -15)), 'texto']], [`Al renunciar cobrás cerca de <strong>${$f(r.total)}</strong>, más los días trabajados.`, m < 12 ? 'Como llevás menos de un año, consultá en el Ministerio del Trabajo si te toca una parte de la indemnización.' : '']); },
    claves: [/renunci/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'indemnizacion', prioridad: 13, titulo: 'Indemnización por años de servicio', tituloCorto: 'Indemnización por antigüedad', corto: 'De uno a cinco meses de salario.',
    desc: 'Mirá cuántos meses de salario te tocan por antigüedad según el artículo 45 del Código del Trabajo.',
    fuentes: [F.codigo, F.ir], ayuda: 'Un mes por cada uno de los tres primeros años y 20 días por cada año desde el cuarto. Nunca menos de un mes ni más de cinco: el tope se alcanza a los seis años. La indemnización de ley no paga IR.',
    campos: [din('sal', 'Último salario bruto por mes', 14000), num('y', 'Años completos', 5, 'años'), num('m', 'Meses adicionales', 3, 'meses')],
    calcular(v) { if (falta(v)) return falta(v); const m = entero(v.y) * 12 + Math.min(11, entero(v.m)); if (!m) return error('Escribí cuánto tiempo trabajaste.'); const k = indemMeses(m), g = indemMeses(m + 12) - k; return salida('Indemnización', k * v.sal, [['Meses de salario', k, 'num'], ['Días de salario', k * 30, 'num'], ['Si trabajás un año más, sumás', g * v.sal]], `Te corresponden <strong>${n(k)} meses</strong> de salario.`); },
    claves: [/indemnizacion|antiguedad|articulo 45/], desdeTexto: h => ({ sal: primero(h), y: h.anios })
  });
  T({
    id: 'reintegro', prioridad: 27, titulo: 'Despido ilegal: ¿volver o cobrar el doble?', tituloCorto: 'Reintegro o indemnización doble', corto: 'Cuánto suma si no te reincorporan.',
    desc: 'Si un juez ordena reintegrarte y la empresa se niega, mirá cuánto se suma a tu indemnización.',
    fuentes: [F.codigo], ayuda: 'Cuando el despido viola tus derechos podés pedir el reintegro. Si la empresa no cumple, debe pagar la indemnización por antigüedad más una suma igual al 100%. Se agregan los salarios que dejaste de recibir, si el juez los ordena.',
    campos: [din('sal', 'Salario bruto por mes', 14000), num('m', 'Meses trabajados', 48, 'meses'), num('c', 'Meses sin cobrar durante el juicio', 3, 'meses')],
    calcular(v) { if (falta(v)) return falta(v); const i = indemMeses(pos(v.m)) * v.sal, c = pos(v.c) * v.sal; return salida('Podrías cobrar', i * 2 + c, [['Indemnización por antigüedad', i], ['Suma igual, por no reintegrarte', i], ['Salarios caídos', c]], `Si no te reincorporan, la cuenta llega a <strong>${$f(i * 2 + c)}</strong>.`); },
    claves: [/reintegro|despido ilegal|injustificad/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'cargo-de-confianza', prioridad: 34, titulo: 'Indemnización de un cargo de confianza', tituloCorto: 'Cargo de confianza', corto: 'Entre dos y seis meses de salario.',
    desc: 'Mirá el rango de indemnización si tu puesto es de confianza y te despiden.',
    fuentes: [F.codigo], ayuda: 'En los cargos de confianza no hay reintegro. La ley fija una indemnización de entre dos y seis meses de salario. El número final depende del tiempo de trabajo y de lo que diga el contrato o el juez.',
    campos: [sal(35000)],
    calcular(v) { if (falta(v)) return falta(v); return salida('Mínimo', v.sal * 2, [['Máximo', v.sal * 6], ['Punto medio', v.sal * 4]], `La indemnización va de <strong>${$f(v.sal * 2)}</strong> a <strong>${$f(v.sal * 6)}</strong>.`); },
    claves: [/confianza/], desdeTexto: h => ({ sal: primero(h) })
  });
  const JOR = { d: ['Diurna', 8, 48], m: ['Mixta', 7.5, 45], n: ['Nocturna', 7, 42] }, JOP = Object.entries(JOR).map(([k, x]) => [k, `${x[0]} (${x[1]} horas)`]);
  T({
    id: 'horas-extra', prioridad: 10, titulo: 'Calculadora de horas extra', corto: 'Se pagan al doble.',
    desc: 'Calculá cuánto te tienen que pagar por tus horas extra según tu jornada: diurna, mixta o nocturna.',
    fuentes: [F.codigo], ayuda: 'La hora extra, y la que trabajás en tu día de descanso, se paga con 100% más: el doble. No se pueden hacer más de tres por día ni nueve por semana. La hora sale de dividir el salario entre 30 días y las horas de tu jornada.',
    campos: [sal(12000), op('j', 'Jornada', 'd', JOP), num('h', 'Horas extra del mes', 10, 'horas')],
    calcular(v) { if (falta(v)) return falta(v); const x = v.sal / 30 / JOR[v.j][1], t = pos(v.h) * x * 2; return salida('Por tus horas extra', t, [['Valor de tu hora', x], ['Hora extra', x * 2], ['Salario del mes con extras', v.sal + t], ['Neto del mes', neto(v.sal + t).neto]], [`Suman <strong>${$f(t)}</strong> brutos.`, v.h > 39 ? 'Pasás el máximo legal de nueve horas por semana.' : '']); },
    claves: [/horas? extra|extras/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'feriado-trabajado', prioridad: 16, titulo: 'Feriado trabajado: cuánto te pagan', tituloCorto: 'Feriado trabajado', corto: 'El día se paga al doble.',
    desc: 'Mirá cuánto te tienen que pagar por trabajar en un feriado o en tu séptimo día.',
    fuentes: [F.codigo, F.feriados], ayuda: 'Los feriados nacionales se descansan con pago. Si los trabajás, las horas valen el doble. Si ganás por mes, el día ya está en tu salario: se agrega el resto. Cuando el feriado cae en tu séptimo día, se compensa con otro descanso.',
    campos: [sal(12000), num('d', 'Días trabajados', 1, 'días'), op('t', 'Cómo te pagan', 'm', [['m', 'Por mes o quincena'], ['d', 'Por día']])],
    calcular(v) { if (falta(v)) return falta(v); const x = v.sal / 30, t = x * 2 * pos(v.d); return salida('Pago por esos días', t, [['Valor de un día', x], v.t === 'm' && ['Ya está en tu salario', x * pos(v.d)], v.t === 'm' && ['Se agrega a tu salario', x * pos(v.d)]], v.t === 'm' ? `A tu salario del mes se le agregan <strong>${$f(x * pos(v.d))}</strong>.` : `Por esos días te pagan <strong>${$f(t)}</strong>.`); },
    claves: [/feriado.*(trabaj|pag)|trabaj.*feriado|septimo dia/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'salario-minimo', prioridad: 8, titulo: 'Salario mínimo en Nicaragua', tituloCorto: 'Salario mínimo', corto: 'Por sector: mes, quincena, día y hora.',
    desc: 'Elegí tu sector y mirá el salario mínimo vigente por mes, quincena, día y hora, y si el tuyo está por debajo.',
    fuentes: [F.minimos], ayuda: 'Son los montos que rigen del 1 de marzo de 2026 al 28 de febrero de 2027. En marzo de 2027 sale una tabla nueva. El de zona franca cambia en enero: para 2027 está acordado un aumento de 6.7%, sin tabla oficial publicada al cierre de esta revisión.',
    campos: [op('o', 'Sector', 'com', D.minimos.map(m => [m[0], m[1]])), din('s', 'Tu salario bruto por mes (opcional)', 0)],
    calcular(v) { const m = D.minimos.find(x => x[0] === v.o), M = m[2], d = v.s > 0 ? v.s - M : 0; return salida('Mínimo por mes', M, [['Por quincena', M / 2], ['Por día', M / 30], ['Por hora, jornada diurna', M / 240], ['Neto por mes', neto(M).neto], v.s > 0 && [d >= 0 ? 'Estás por encima en' : 'Te faltan', Math.abs(d)]], [`${m[1]}: <strong>${$f(M)}</strong> brutos por mes.`, d < 0 ? 'Tu salario está por debajo del mínimo. Podés reclamar en el Ministerio del Trabajo.' : ''], { ranking: { titulo: 'Los mínimos por sector', filas: D.minimos.map(x => ({ id: x[0], l: x[1], v: x[2] })), actual: v.o } }); },
    claves: [/salario minimo|sueldo minimo/]
  });
  T({
    id: 'valor-hora', prioridad: 26, titulo: 'Cuánto vale tu hora de trabajo', corto: 'Por hora, día, semana y quincena.',
    desc: 'Pasá tu salario mensual a valor por hora, por día, por semana y por quincena.',
    fuentes: [F.codigo], ayuda: 'El día sale de dividir el mes entre 30 y la hora, de dividir el día entre las horas de tu jornada: 8 diurna, 7.5 mixta o 7 nocturna.', campos: [sal(12000), op('j', 'Jornada', 'd', JOP)],
    calcular(v) { if (falta(v)) return falta(v); const d = v.sal / 30, h = d / JOR[v.j][1]; return salida('Valor de tu hora', h, [['Por día', d], ['Por semana', d * 7], ['Por quincena', d * 15], ['Hora extra', h * 2]], `Tu hora vale <strong>${$f(h)}</strong> brutos.`); },
    claves: [/(vale|valor).*hora|salario por hora/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'medio-tiempo', prioridad: 29, titulo: 'Salario de medio tiempo', corto: 'El mínimo por menos horas.',
    desc: 'Mirá el salario mínimo que corresponde si trabajás menos horas que la jornada completa.',
    fuentes: [F.minimos, F.codigo], ayuda: 'El mínimo baja en proporción a las horas. La jornada diurna completa es de 48 horas por semana.', campos: [op('o', 'Sector', 'com', D.minimos.map(m => [m[0], m[1]])), num('h', 'Horas por semana', 24, 'horas')],
    calcular(v) { const m = D.minimos.find(x => x[0] === v.o)[2], h = Math.min(48, pos(v.h)); if (!h) return error('Escribí las horas.'); const s = m * h / 48; return salida('Mínimo por esas horas', s, [['Jornada completa', m], ['Parte de la jornada', h / 48 * 100, 'pct'], ['Neto', neto(s).neto]], `Por ${n(h)} horas semanales corresponden al menos <strong>${$f(s)}</strong> brutos.`); },
    claves: [/medio tiempo|jornada parcial|media jornada/]
  });
  T({
    id: 'costo-empleado', prioridad: 13, titulo: 'Cuánto cuesta un empleado', corto: 'Salario, INSS patronal, INATEC y provisiones.',
    desc: 'Sumá al salario el INSS patronal, el INATEC, el aguinaldo, las vacaciones y la indemnización para saber el costo real.',
    fuentes: [F.issa, F.codigo], ayuda: 'El INSS patronal es de 21.5% con menos de 50 trabajadores y de 22.5% con 50 o más. El INATEC suma 2%. Aguinaldo, vacaciones e indemnización equivalen a 8.33% del salario cada uno.',
    campos: [sal(12000, 'Lo que acordás con la persona.'), op('t', 'Tamaño de la empresa', 'chico', [['chico', 'Menos de 50 trabajadores'], ['grande', '50 o más']]), siNo('c', '¿Sumar reserva para indemnización?', 'si')],
    calcular(v) { if (falta(v)) return falta(v); const s = v.sal, a = s * D.patrono[v.t] / 100, i = s * D.inatec / 100, g = s / 12, c = v.c === 'si' ? s / 12 : 0, t = s + a + i + g * 2 + c; return salida('Costo por mes', t, [['Salario', s], [`INSS patronal (${D.patrono[v.t]}%)`, a], ['INATEC (2%)', i], ['Aguinaldo', g], ['Vacaciones', g], c && ['Indemnización', c], ['Costo del año', t * 12]], `Cada mes te cuesta <strong>${$f(t)}</strong>, ${n(t / s * 100 - 100, 0)}% más que el salario. La persona recibe ${$f(neto(s).neto)}.`, { barra: [['Salario', s, COR.a], ['INSS e INATEC', a + i, COR.b], ['Provisiones', g * 2 + c, COR.c]] }); },
    claves: [/(cuesta|costo).*(empleado|trabajador)|inss patronal|inatec|contratar/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'trabajo-domestico', prioridad: 15, titulo: 'Asistente del hogar: salario y prestaciones', tituloCorto: 'Asistente del hogar', corto: 'Con comida y dormida incluidas.',
    desc: 'Calculá el aguinaldo, las vacaciones y la liquidación de una asistente del hogar, contando comida y dormida.',
    fuentes: [F.codigo, F.minimos], ayuda: 'Si la persona come y duerme en la casa, la ley valora eso en 50% del salario en dinero y se suma para calcular las prestaciones. El período de prueba es de 15 días. Tiene derecho a INSS, aguinaldo, vacaciones y a un día de descanso por semana.',
    campos: [din('sal', 'Salario en dinero por mes', 7000), siNo('c', '¿Recibe comida y dormida?', 'si'), num('m', 'Meses trabajados', 24, 'meses')],
    calcular(v) { if (falta(v)) return falta(v); const s = v.sal * (v.c === 'si' ? 1.5 : 1), k = indemMeses(pos(v.m)), min = D.minimos.find(x => x[0] === 'serv')[2]; return salida('Salario para prestaciones', s, [['Aguinaldo de un año', s], ['Vacaciones por cada seis meses', s / 2], ['Indemnización si termina hoy', k * s], ['INSS patronal por mes', v.sal * D.patrono.chico / 100]], [`Las prestaciones se calculan sobre <strong>${$f(s)}</strong>.`, v.sal < min ? `El mínimo del sector de servicios es de ${$f(min)}: revisá el acuerdo.` : '']); },
    claves: [/domestic|asistente del hogar|empleada/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'aumento-salario', prioridad: 25, titulo: 'Aumento de salario: cuánto te queda', tituloCorto: 'Aumento de salario', corto: 'Lo que llega a tu bolsillo.',
    desc: 'Mirá cuánto de un aumento llega de verdad a tu mano y si le gana a la inflación.',
    fuentes: [F.ir, F.ipc], ayuda: `Compara el neto antes y después. La inflación de los doce meses a noviembre de 2026 fue de ${n(D.inflacion)}%.`, campos: [sal(), pct('p', 'Aumento', 5)],
    calcular(v) { if (falta(v)) return falta(v); const s = v.sal * (1 + (v.p || 0) / 100), a = neto(v.sal).neto, b = neto(s).neto; return salida('Neto de más por mes', b - a, [['Bruto nuevo', s], ['Neto anterior', a], ['Neto nuevo', b], ['Contra la inflación', (v.p || 0) - D.inflacion, 'pct']], `De un aumento de ${$f(s - v.sal)} te quedan <strong>${$f(b - a)}</strong>.`); },
    claves: [/aumento.*(salario|sueldo)/], desdeTexto: h => ({ sal: primero(h), p: h.pct })
  });
  T({
    id: 'pension-de-alimentos', prioridad: 14, titulo: 'Calculadora de pensión de alimentos', tituloCorto: 'Pensión de alimentos', corto: '25%, 35% o 50% según los hijos.',
    desc: 'Calculá la pensión de alimentos según el ingreso neto y la cantidad de hijos, también sobre el aguinaldo.',
    fuentes: [F.alimentos], ayuda: 'Con salario fijo, la referencia es 25% del ingreso neto por un hijo, 35% por dos y 50% por tres o más. También se aplica al aguinaldo y a la liquidación. Corresponde hasta los 18 años, o hasta los 21 si estudia. El juez o el acuerdo de los padres puede fijar otra cifra.',
    campos: [sal(15000), op('h', 'Hijos', '1', [['1', 'Uno'], ['2', 'Dos'], ['3', 'Tres o más']])],
    calcular(v) { if (falta(v)) return falta(v); const q = neto(v.sal).neto, p = { 1: 25, 2: 35, 3: 50 }[v.h], x = q * p / 100; return salida('Pensión por mes', x, [['Ingreso neto', q], ['Porcentaje', p, 'pct'], ['Sobre el aguinaldo', v.sal * p / 100], ['En el año', x * 12 + v.sal * p / 100], ['Le queda a quien paga', q - x]], `La pensión de referencia es de <strong>${$f(x)}</strong> por mes.`); },
    claves: [/pension (de )?aliment|alimentos.*hijo/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'jornada-legal', prioridad: 31, titulo: '¿Trabajás más horas de las legales?', tituloCorto: 'Jornada legal', corto: 'Tu horario contra el máximo de la ley.',
    desc: 'Poné tu horario y mirá cuántas horas pasan de la jornada legal y cuánto te deberían pagar.',
    fuentes: [F.codigo], ayuda: 'El máximo ordinario es de 48 horas semanales de día, 45 en jornada mixta y 42 de noche. Lo que pase de ahí son horas extra, que se pagan al doble y no pueden superar nueve por semana. El descanso de media hora dentro de la jornada continua cuenta como trabajo.',
    campos: [sal(12000), op('j', 'Jornada', 'd', JOP), num('h', 'Horas por día', 10, 'horas'), num('d', 'Días por semana', 6, 'días')],
    calcular(v) { if (falta(v)) return falta(v); const t = pos(v.h) * Math.min(7, pos(v.d)), M = JOR[v.j][2], e = pos(t - M), x = v.sal / 30 / JOR[v.j][1] * 2; if (!t) return error('Escribí tu horario.'); return salida('Horas extra por semana', e, [['Trabajás por semana', t, 'num', 'horas'], ['Máximo ordinario', M, 'num', 'horas'], ['Te deberían pagar por mes', e * x * 52 / 12]], e ? [`Son <strong>${n(e)} horas</strong> de más por semana.`, e > 9 ? 'Pasa el máximo legal de nueve horas extra.' : ''] : 'Tu horario está dentro de la ley.', { f: 'num', u: 'horas' }); },
    claves: [/jornada|cuantas horas.*trabaj/]
  });
})();
