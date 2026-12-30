/* Honduras: sueldo, aguinaldos, prestaciones y costo de emplear */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.hn.util;
  const { $f, n, D, F, entero, pos, neto, bruto, empresa, diario, hora, parse, dias, mas, fecha, antiguedad, tiempo, diasPreaviso, mesesCesantia, vacacionesAnio, base, proporcion, pendientes, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'trabajo' }, d));
  const conS = h => ({ s: primero(h) });
  const sueldo = (v = 18000, nota) => din('s', 'Sueldo por mes, antes de descuentos', v, nota || 'Con comisiones u horas extra: el promedio de los últimos seis meses.');
  const fechas = () => [dt('a', 'Entrada', '2023-03-01'), dt('b', 'Salida', '2027-01-15')];
  const lapso = v => { const a = parse(v.a), b = parse(v.b); return !a || !b ? 'Completá las dos fechas.' : b <= a ? 'La salida tiene que ser después de la entrada.' : null; };
  const RAMAS = D.minimos.map(m => [m[0], m[1]]), TAM = [['0', 'De 1 a 10'], ['1', 'De 11 a 50'], ['2', 'De 51 a 150'], ['3', '151 o más']];
  const minimo = (r, t) => D.minimos.find(m => m[0] === r)[2 + +t];
  const ventana = h => h.anios || h.meses ? { a: (d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)(new Date(2027, 0 - Math.round((h.anios || 0) * 12 + (h.meses || 0)), 15)) } : {};
  const meses = x => n(x, 2) + (x === 1 ? ' mes' : ' meses');

  T({
    id: 'sueldo-neto', prioridad: 1, titulo: 'Calculadora de sueldo neto', tituloCorto: 'Sueldo neto', corto: 'Lo que te queda después de IHSS, RAP e impuesto.',
    desc: 'Calculá cuánto te llega al banco después del IHSS, el RAP y el impuesto sobre la renta en Honduras.',
    fuentes: [F.descuentos, F.rap, F.isr], ayuda: `El IHSS te descuenta 5% hasta el techo de ${$f(D.techo)}: nunca más de ${$f(D.techo * 0.05)} por mes. Sobre lo que pasa de ese techo, el RAP descuenta ${n(D.rap)}%. El impuesto usa la tabla de 2026, la última publicada: el SAR saca la de 2027 en los primeros meses del año.`,
    campos: [sueldo(25000), din('o', 'Otros descuentos', 0, 'Préstamos, cooperativa, colegio profesional.')],
    calcular(v) {
      if (!(v.s > 0)) return error('Escribí tu sueldo.'); const r = neto(v.s), x = r.x - pos(v.o); if (x < 0) return error('Los descuentos son más altos que el sueldo.');
      return salida('Te llegan al banco', x, [['IHSS', r.ihss], r.rap && ['RAP', r.rap], ['Impuesto sobre la renta', r.isr], v.o > 0 && ['Otros descuentos', pos(v.o)], ['Por quincena', x / 2]], [`De ${$f(v.s)} te quedan <strong>${$f(x)}</strong>.`, r.isr ? `Por cada 100 lempiras de aumento te quedarían cerca de ${n(100 - D.rap - r.p, 0)}.` : 'No pagás impuesto sobre la renta: tu sueldo está dentro del monto exento.'], { barra: [['Te queda', x, COR.a], ['IHSS y RAP', r.cargas, COR.d], r.isr && ['Impuesto', r.isr, COR.b], v.o > 0 && ['Otros', pos(v.o), COR.c]].filter(Boolean) });
    },
    claves: [/me queda|sueldo|salario neto|neto|descuent|deduccion/], desdeTexto: conS
  });

  T({
    id: 'sueldo-bruto', prioridad: 16, titulo: 'De sueldo neto a sueldo bruto', tituloCorto: 'De neto a bruto', corto: 'Qué sueldo pedir para recibir lo que querés.',
    desc: 'Poné lo que querés recibir por mes y mirá qué sueldo tenés que negociar antes de descuentos.',
    fuentes: [F.descuentos, F.rap, F.isr], ayuda: 'Hace la cuenta al revés: suma el IHSS, el RAP y el impuesto sobre la renta.',
    campos: [din('x', 'Querés recibir por mes', 25000)],
    calcular(v) { if (!(v.x > 0)) return error('Escribí el monto.'); const s = bruto(v.x), r = neto(s); return salida('Pedí un sueldo de', s, [['IHSS y RAP', r.cargas], ['Impuesto sobre la renta', r.isr], ['Costo por mes para la empresa', s * 14 / 12 + empresa(s).x]], `Para recibir ${$f(v.x)} limpios, el sueldo del contrato tiene que ser de <strong>${$f(s)}</strong>.`); },
    claves: [/sueldo bruto|(neto|limpio).*bruto|quiero (ganar|recibir)/], desdeTexto: h => ({ x: primero(h) })
  });

  T({
    id: 'salario-minimo', prioridad: 5, titulo: 'Salario mínimo en Honduras 2027', tituloCorto: 'Salario mínimo', corto: 'El tuyo según el trabajo y el tamaño de la empresa.',
    desc: 'Mirá el salario mínimo que rige desde enero de 2027 según la actividad y la cantidad de trabajadores.',
    fuentes: [F.minimo, F.acuerdo], ayuda: 'No hay un solo salario mínimo: cambia por actividad y por tamaño de la empresa. Estos montos rigen desde el 1 de enero de 2027. El acuerdo permite revisarlos si la inflación de 2026 termina siendo más alta que el aumento. La maquila se negocia aparte y no está en esta tabla.',
    campos: [op('r', 'Actividad', 'comercio', RAMAS), op('t', 'Trabajadores en la empresa', '0', TAM)],
    calcular(v) { const m = minimo(v.r, v.t), r = neto(m), a = D.minimos26[v.r][+v.t]; return salida('Salario mínimo por mes', m, [['Te llegan al banco', r.x], ['Por día', diario(m)], ['Por hora de día', hora(m)], ['En 2026 era', a], ['Aumento', (m / a - 1) * 100, 'pct']], ['Si te pagan menos, podés reclamar la diferencia en la Secretaría de Trabajo.'], { ranking: { titulo: 'El mínimo por actividad, del más alto al más bajo', filas: D.minimos.map(q => ({ id: q[0], l: q[1], v: q[2 + +v.t] })), actual: v.r, nota: `Por mes, en empresas con ${TAM[+v.t][1].replace(/^De/, 'de')} trabajadores.` } }); },
    claves: [/salario minimo|sueldo minimo/], desdeTexto: h => ({ r: /campo|agric|finca/.test(h.texto) ? 'agro' : /hotel|restauran/.test(h.texto) ? 'hoteles' : /construc/.test(h.texto) ? 'construccion' : undefined })
  });

  T({
    id: 'aumento-minimo', prioridad: 10, titulo: 'Aumento del salario mínimo 2027: ¿te toca?', tituloCorto: 'Aumento del mínimo', corto: 'Compará tu sueldo con el nuevo mínimo.',
    desc: 'Mirá si tu sueldo quedó debajo del salario mínimo de 2027 y cuánto tienen que aumentarte.',
    fuentes: [F.minimo, F.acuerdo], ayuda: 'El aumento es obligatorio para quien gana menos que el nuevo mínimo de su actividad. Si ya ganás más, la ley no obliga a subirte el sueldo, aunque podés negociarlo.',
    campos: [din('s', 'Tu sueldo por mes', 13500), op('r', 'Actividad', 'comercio', RAMAS), op('t', 'Trabajadores en la empresa', '0', TAM)],
    calcular(v) { if (!(v.s > 0)) return error('Escribí tu sueldo.'); const m = minimo(v.r, v.t), d = m - v.s; return salida(d > 0 ? 'Tienen que aumentarte por mes' : 'Ganás más que el mínimo por', Math.abs(d), [['Mínimo de 2027', m], ['Mínimo de 2026', D.minimos26[v.r][+v.t]], d > 0 && ['En el año, con los dos aguinaldos', d * 14]], d > 0 ? `Desde el 1 de enero de 2027 tu sueldo tiene que ser por lo menos <strong>${$f(m)}</strong>.` : `Tu sueldo ya está arriba del mínimo. Para no perder contra los precios tendría que subir ${n(D.inflacion)}%, hasta ${$f(v.s * (1 + D.inflacion / 100))}.`); },
    claves: [/aumento.*minimo|minimo.*(aumento|2027)/], desdeTexto: h => ({ s: h.montos.find(x => x > 2100) })
  });

  T({
    id: 'salario-diario', prioridad: 17, titulo: 'Salario por día y por hora', tituloCorto: 'Salario por día', corto: 'Tu sueldo entre 30 días y 8 horas.',
    desc: 'Convertí tu sueldo mensual, quincenal o semanal en salario por día y por hora.',
    fuentes: [F.extras], ayuda: 'El salario por día sale de dividir el sueldo del mes entre 30. La hora de la jornada de día es ese valor entre 8, la de la mixta entre 7 y la de la nocturna entre 6, que son los máximos de cada jornada.',
    campos: [din('m', 'Lo que ganás', 18000), op('p', 'Ese monto es por', '30', [['30', 'Mes'], ['15', 'Quincena'], ['7', 'Semana'], ['1', 'Día']]), op('j', 'Tu jornada', '8', [['8', 'De día'], ['7', 'Mixta'], ['6', 'De noche']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribí el monto.'); const d = v.m / v.p; return salida('Salario por día', d, [['Por hora', d / v.j], ['Por semana', d * 7], ['Por mes', d * 30]], `Un día de tu trabajo vale <strong>${$f(d)}</strong> y una hora, ${$f(d / v.j)}.`); },
    claves: [/salario (diario|por dia|por hora)|(dia|hora) de trabajo|valor.*hora/], desdeTexto: h => ({ m: primero(h) })
  });

  T({
    id: 'horas-extra', prioridad: 8, titulo: 'Calculadora de horas extra', tituloCorto: 'Horas extra', corto: 'Recargos de 25%, 50% y 75%.',
    desc: 'Calculá cuánto te deben por las horas extra de día, de noche o después de un turno nocturno.',
    fuentes: [F.extras, F.codigo], ayuda: 'La jornada normal es de 8 horas por día y 44 por semana si trabajás de día, 7 y 42 si es mixta, y 6 y 36 si es de noche. La hora extra lleva 25% de recargo de día, 50% de noche y 75% cuando alarga una jornada nocturna. El máximo es 12 horas en un día y hasta cuatro veces por semana.',
    campos: [sueldo(), num('a', 'Horas extra de día, en el mes', 12, 'horas'), num('b', 'Horas extra de noche, en el mes', 4, 'horas'), num('c', 'Horas extra después de un turno de noche', 0, 'horas')],
    calcular(v) { if (!(v.s > 0)) return error('Escribí tu sueldo.'); const q = hora(v.s), a = pos(v.a) * q * 1.25, b = pos(v.b) * q * 1.5, c = pos(v.c) * diario(v.s) / 6 * 1.75, t = a + b + c; if (!t) return error('Escribí las horas extra.'); return salida('Te deben en el mes', t, [['Tu hora normal', q], a && ['De día, con 25%', a], b && ['De noche, con 50%', b], c && ['Después del turno de noche, con 75%', c], ['Sueldo más horas extra', v.s + t]], `Te corresponden <strong>${$f(t)}</strong> además del sueldo. También suben el promedio con el que se calculan las prestaciones.`); },
    claves: [/horas? extra/], desdeTexto: h => ({ s: primero(h), a: h.horas })
  });

  T({
    id: 'trabajo-nocturno', prioridad: 19, titulo: 'Recargo por trabajo de noche', tituloCorto: 'Trabajo de noche', corto: '25% más por cada hora nocturna.',
    desc: 'Calculá cuánto más te tienen que pagar por trabajar entre las 7 de la noche y las 5 de la mañana.',
    fuentes: [F.extras, F.codigo], ayuda: 'La noche, para la ley, va de las 7:00 p. m. a las 5:00 a. m. El trabajo nocturno se paga con 25% de recargo sobre el salario de día. La jornada de noche es de 6 horas por día y 36 por semana: lo que pase de ahí son horas extra.',
    campos: [sueldo(18000, 'El que corresponde a ese puesto trabajando de día.'), num('h', 'Horas de noche por semana', 36, 'horas')],
    calcular(v) { if (!(v.s > 0 && v.h > 0)) return error('Completá el sueldo y las horas.'); const q = hora(v.s), h = Math.min(36, v.h), t = q * 0.25 * h; return salida('Recargo por semana', t, [['Tu hora de día', q], ['Tu hora de noche', q * 1.25], ['Recargo en un mes', t * 52 / 12], v.h > 36 && ['Horas que ya son extra', v.h - 36, 'num']], `Cada hora de noche vale <strong>${$f(q * 1.25)}</strong>.${v.h > 36 ? ' Lo que pasa de 36 horas se calcula como hora extra.' : ''}`); },
    claves: [/noche|nocturn/], desdeTexto: h => ({ s: primero(h), h: h.horas })
  });

  T({
    id: 'feriado-trabajado', prioridad: 14, titulo: 'Pago por trabajar un feriado o tu día libre', tituloCorto: 'Feriado trabajado', corto: 'Ese día se paga doble.',
    desc: 'Calculá cuánto te corresponde si trabajás un feriado nacional o el día de tu descanso semanal.',
    fuentes: [F.extras, F.codigo], ayuda: 'El feriado ya está pagado dentro del sueldo del mes. Si lo trabajás se paga con el doble del salario ordinario. La ley no aclara de una sola manera si ese doble incluye el día que ya cobrás, así que mostramos el agregado mínimo y el total con las dos lecturas.',
    campos: [sueldo(), num('k', 'Días trabajados', 1, 'días')],
    calcular(v) { const k = entero(v.k); if (!(v.s > 0 && k)) return error('Completá el sueldo y los días.'); const d = diario(v.s) * k; return salida('Por ese trabajo te corresponden', d * 2, [['Un día normal vale', diario(v.s)], ['Si el doble incluye lo ya pagado, se agregan', d], ['Si se paga aparte del sueldo, se agregan', d * 2]], `El trabajo de ${k > 1 ? 'esos días' : 'ese día'} vale <strong>${$f(d * 2)}</strong>. Si tu recibo solo muestra el sueldo de siempre, reclamalo.`); },
    claves: [/(trabaj|pag).*(feriado|domingo|dia libre|septimo)|feriado.*(trabaj|pag)/], desdeTexto: h => ({ s: primero(h), k: h.dias })
  });

  T({
    id: 'aguinaldo', prioridad: 2, titulo: 'Aguinaldo o décimo tercer mes', tituloCorto: 'Aguinaldo', corto: 'El sueldo extra de diciembre.',
    desc: 'Calculá tu aguinaldo completo o la parte que te toca según la fecha en que entraste.',
    fuentes: [F.prestaciones, F.isr], ayuda: `Es un sueldo completo si trabajaste de enero a diciembre. Si entraste después, corresponde la parte del tiempo trabajado. No lleva IHSS ni RAP, y no paga impuesto hasta diez salarios mínimos promedio.`,
    campos: [din('s', 'Sueldo promedio del año', 18000), dt('a', 'Fecha en que entraste', '2023-03-01'), num('y', 'Año del aguinaldo', 2027)],
    calcular(v) { const a = parse(v.a), y = entero(v.y); if (!(v.s > 0) || !a || y < 2000) return error('Completá el sueldo, la fecha y el año.'); const f = new Date(y, 11, 31); if (a > f) return error('La entrada es posterior a ese año.'); const p = proporcion(a, f, 0), x = v.s * p; return salida('Tu aguinaldo', x, [['Parte del año trabajada', p * 100, 'pct'], ['Por cada mes trabajado', v.s / 12]], p > 0.99 ? `Te corresponde un sueldo completo: <strong>${$f(x)}</strong>.` : `Te corresponde la parte trabajada: <strong>${$f(x)}</strong>.`); },
    claves: [/aguinaldo|decimo ?tercer|treceavo|navidad/], desdeTexto: h => ({ s: h.montos.find(x => x > 2100) || primero(h) })
  });

  T({
    id: 'catorceavo', prioridad: 4, titulo: 'Catorceavo o décimo cuarto mes', tituloCorto: 'Catorceavo', corto: 'El sueldo extra de junio.',
    desc: 'Calculá tu décimo cuarto mes completo o la parte que te toca. Se cuenta de julio a junio.',
    fuentes: [F.prestaciones, F.isr], ayuda: 'El catorceavo se paga en junio. Cuenta el trabajo desde el 1 de julio del año anterior hasta el 30 de junio. Con el año completo es un sueldo entero. No lleva IHSS ni RAP y tiene la misma exención de impuesto que el aguinaldo.',
    campos: [din('s', 'Sueldo promedio', 18000), dt('a', 'Fecha en que entraste', '2026-10-01'), num('y', 'Año del catorceavo', 2027)],
    calcular(v) { const a = parse(v.a), y = entero(v.y); if (!(v.s > 0) || !a || y < 2000) return error('Completá el sueldo, la fecha y el año.'); const f = new Date(y, 5, 30); if (a > f) return error('Entraste después del 30 de junio de ese año: te toca el del año siguiente.'); const p = proporcion(a, f, 6), x = v.s * p; return salida('Tu catorceavo', x, [['Parte del período trabajada', p * 100, 'pct'], ['Por cada mes trabajado', v.s / 12], ['Se paga en', `junio de ${y}`, 'texto']], p > 0.99 ? `Te corresponde un sueldo completo: <strong>${$f(x)}</strong>.` : `Te corresponde la parte trabajada desde julio: <strong>${$f(x)}</strong>.`); },
    claves: [/catorceavo|decimo ?cuarto|catorce/], desdeTexto: h => ({ s: h.montos.find(x => x > 2100) || primero(h) })
  });

  T({
    id: 'vacaciones', prioridad: 6, titulo: 'Calculadora de vacaciones', tituloCorto: 'Vacaciones', corto: 'De 10 a 20 días hábiles.',
    desc: 'Mirá cuántos días de vacaciones te tocan según tus años en la empresa y cuánto dinero representan.',
    fuentes: [F.codigo, F.prestaciones], ayuda: 'Son 10 días laborables al cumplir un año, 12 al cumplir dos, 15 al cumplir tres y 20 desde los cuatro. Si el contrato termina antes de cumplir el año siguiente, se paga la parte del tiempo trabajado.',
    campos: [sueldo(), dt('a', 'Entrada', '2023-03-01'), dt('b', 'Fecha a calcular', '2027-01-15'), num('u', 'Días que ya tomaste de este período', 0, 'días')],
    calcular(v) { const e = lapso(v); if (e) return error(e); if (!(v.s > 0)) return error('Escribí tu sueldo.'); const t = antiguedad(parse(v.a), parse(v.b)), k = vacacionesAnio(t.y), p = vacacionesAnio(t.y + 1) * t.m / 12, q = diario(v.s), x = pos(k - pos(v.u)); return salida(k ? 'Te quedan' : 'Llevás ganados', k ? x : p, [k && ['Días de tu último año cumplido', k, 'num'], ['Días que llevás ganados del año en curso', p, 'num'], ['Pago de esos días', q * (k ? x : p)], ['Un día vale', q], ['Tiempo en la empresa', tiempo(t), 'texto']], k ? `Te tocan <strong>${k} días laborables</strong> por el último año cumplido.` : 'Todavía no cumplís el año. Si el contrato terminara hoy te pagarían la parte ganada.', { f: 'num', u: 'días' }); },
    claves: [/vacacion/], desdeTexto: h => Object.assign({ s: primero(h) }, ventana(h))
  });

  T({
    id: 'prestaciones-laborales', prioridad: 3, titulo: 'Calculadora de prestaciones laborales', tituloCorto: 'Prestaciones laborales', corto: 'Preaviso, cesantía, vacaciones y aguinaldos.',
    desc: 'Calculá cuánto te corresponde si te despiden sin causa: preaviso, cesantía, vacaciones, aguinaldo y catorceavo.',
    fuentes: [F.prestaciones, F.prestaciones2, F.codigo], ayuda: 'El preaviso y la cesantía se calculan con el sueldo promedio de los últimos seis meses más la parte de los dos aguinaldos: por eso la base es más alta que tu sueldo. La cesantía es un mes por año, hasta 25 meses, o 15 en empresas de hasta 10 trabajadores. Los días trabajados y no cobrados van aparte.',
    campos: [sueldo(), ...fechas(), siNo('p', '¿Te dieron el preaviso trabajado?'), siNo('m', '¿La empresa tiene 10 trabajadores o menos?'), num('v', 'Vacaciones de años anteriores sin tomar', 0, 'días')],
    calcular(v) {
      const e = lapso(v); if (e) return error(e); if (!(v.s > 0)) return error('Escribí tu sueldo.');
      const z = pendientes(v.s, parse(v.a), parse(v.b), v.v), B = base(v.s), dp = v.p === 'si' ? 0 : diasPreaviso(z.t), P = B / 30 * dp, k = mesesCesantia(z.t, v.m === 'si'), K = B * k, t = P + K + z.vac + z.trece + z.catorce;
      return salida('Te corresponde', t, [[`Preaviso, ${dp} días`, P], [`Cesantía, ${meses(k)}`, K], [`Vacaciones, ${n(z.dv)} días`, z.vac], ['Aguinaldo de este año', z.trece], ['Catorceavo desde julio', z.catorce], ['Sueldo base para la cuenta', B], ['Tiempo en la empresa', tiempo(z.t), 'texto']], [z.t.total < 3 ? 'Antes de los tres meses no hay cesantía.' : `Por ${tiempo(z.t)} te corresponden <strong>${$f(t)}</strong>.`, 'La Secretaría de Trabajo hace esta cuenta gratis. Pedila antes de firmar un finiquito.'], { barra: [['Preaviso', P, COR.d], ['Cesantía', K, COR.a], ['Vacaciones', z.vac, COR.c], ['Aguinaldos', z.trece + z.catorce, COR.b]] });
    },
    claves: [/prestaciones|despid|despedido|liquidacion|finiquito|me echaron/], desdeTexto: h => Object.assign({ s: primero(h) }, ventana(h))
  });

  T({
    id: 'renuncia', prioridad: 7, titulo: 'Cuánto te pagan si renunciás', tituloCorto: 'Renuncia', corto: 'Vacaciones y aguinaldos, y 35% desde los 15 años.',
    desc: 'Calculá lo que te corresponde al renunciar y lo que podrían descontarte si no das el preaviso.',
    fuentes: [F.prestaciones, F.codigo], ayuda: 'Al renunciar siguen siendo tuyos las vacaciones, el aguinaldo y el catorceavo por el tiempo trabajado. Con 15 años o más en la empresa también corresponde 35% de la cesantía, salvo en negocios de hasta 10 trabajadores. Si te vas sin avisar, debés la mitad del preaviso.',
    campos: [sueldo(), ...fechas(), siNo('p', '¿Diste el preaviso?', 'si'), siNo('m', '¿La empresa tiene 10 trabajadores o menos?'), num('v', 'Vacaciones de años anteriores sin tomar', 0, 'días')],
    calcular(v) { const e = lapso(v); if (e) return error(e); if (!(v.s > 0)) return error('Escribí tu sueldo.'); const z = pendientes(v.s, parse(v.a), parse(v.b), v.v), B = base(v.s), d = diasPreaviso(z.t), K = B * mesesCesantia(z.t, v.m === 'si'), c = z.t.y >= 15 && v.m === 'no' ? K * 0.35 : 0, r = v.p === 'no' ? B / 60 * d : 0, t = z.vac + z.trece + z.catorce + c; return salida('Te corresponde', t, [[`Vacaciones, ${n(z.dv)} días`, z.vac], ['Aguinaldo de este año', z.trece], ['Catorceavo desde julio', z.catorce], c && ['35% de la cesantía', c], ['Aviso que debés dar', d, 'num', 'días'], r && ['Lo que podrían reclamarte por no avisar', r], ['Cesantía que dejás', K - c]], `Recibís <strong>${$f(t)}</strong>, más los días trabajados que falten por pagar.`); },
    claves: [/renunci|me voy de la empresa/], desdeTexto: h => Object.assign({ s: primero(h) }, ventana(h))
  });

  T({
    id: 'cesantia', prioridad: 11, titulo: 'Calculadora de cesantía', tituloCorto: 'Cesantía', corto: 'Un mes por cada año.',
    desc: 'Calculá solo el auxilio de cesantía según tu sueldo y los años y meses que llevás en la empresa.',
    fuentes: [F.prestaciones, F.codigo], ayuda: 'De tres a seis meses son 10 días de salario; de seis meses a un año, 20. Desde el año, un mes por cada año y la parte de los meses que sobran. El tope es de 25 meses, o 15 en empresas de hasta 10 trabajadores.',
    campos: [sueldo(), num('a', 'Años completos', 4, 'años'), num('m', 'Meses además de los años', 7, 'meses'), siNo('c', '¿La empresa tiene 10 trabajadores o menos?')],
    calcular(v) { const t = { y: entero(v.a), m: Math.min(11, entero(v.m)) }; t.total = t.y * 12 + t.m; if (!(v.s > 0 && t.total)) return error('Completá el sueldo y el tiempo.'); const k = mesesCesantia(t, v.c === 'si'), B = base(v.s); if (!k) return error('La cesantía empieza a los tres meses de trabajo.'); return salida('Tu cesantía', B * k, [['Meses de salario', k, 'num'], ['Sueldo base, con los aguinaldos', B], ['Usando solo tu sueldo daría', v.s * k]], `Son ${meses(k)} de salario: <strong>${$f(B * k)}</strong>.`); },
    claves: [/cesantia/], desdeTexto: h => ({ s: primero(h), a: h.anios, m: h.meses })
  });

  T({
    id: 'preaviso', prioridad: 12, titulo: 'Calculadora de preaviso', tituloCorto: 'Preaviso', corto: 'De un día a dos meses.',
    desc: 'Mirá con cuánto tiempo hay que avisar el fin del contrato, hasta qué fecha se trabaja y cuánto vale si no se da.',
    fuentes: [F.prestaciones, F.codigo], ayuda: 'Son 24 horas con menos de tres meses de trabajo, una semana hasta los seis meses, dos semanas hasta el año, un mes hasta los dos años y dos meses después. La empresa que no avisa paga ese tiempo completo. El trabajador que no avisa debe la mitad.',
    campos: [sueldo(), num('m', 'Meses en la empresa', 30, 'meses'), dt('d', 'Día del aviso', '2027-01-15'), op('q', '¿Quién termina el contrato?', 'e', [['e', 'La empresa'], ['t', 'Yo renuncio']])],
    calcular(v) { const d = parse(v.d), k = diasPreaviso({ total: entero(v.m) }); if (!d || !(v.s > 0)) return error('Completá el sueldo y la fecha.'); if (!k) return error('Antes de los tres meses alcanza con avisar 24 horas antes.'); const x = base(v.s) / 30 * k * (v.q === 't' ? 0.5 : 1); return salida('Días de preaviso', k, [['Se trabaja hasta', fecha(mas(d, k)), 'texto'], [v.q === 't' ? 'Si no avisás, debés' : 'Si no avisan, te pagan', x]], `El aviso es de <strong>${k === 60 ? 'dos meses' : k === 30 ? 'un mes' : k === 14 ? 'dos semanas' : 'una semana'}</strong>. Dalo por escrito y guardá una copia firmada.`, { f: 'num', u: 'días' }); },
    claves: [/preaviso|avisar/], desdeTexto: h => ({ s: primero(h), m: h.anios ? h.anios * 12 : h.meses })
  });

  T({
    id: 'despido-con-causa', prioridad: 18, titulo: 'Despido con causa o sin causa: qué cambia', tituloCorto: 'Despido con causa', corto: 'Lo que cobrás igual y lo que perdés.',
    desc: 'Compará lo que te pagan si la empresa prueba una falta con lo que corresponde cuando el despido no tuvo causa.',
    fuentes: [F.codigo, F.prestaciones], ayuda: 'Con causa justa no hay preaviso ni cesantía, pero sí las vacaciones, el aguinaldo y el catorceavo ganados. Si la empresa no puede probar la falta ante un juez, debe las prestaciones completas y pueden sumarse salarios caídos o el reintegro.',
    campos: [sueldo(), ...fechas(), siNo('m', '¿La empresa tiene 10 trabajadores o menos?')],
    calcular(v) { const e = lapso(v); if (e) return error(e); if (!(v.s > 0)) return error('Escribí tu sueldo.'); const z = pendientes(v.s, parse(v.a), parse(v.b)), B = base(v.s), a = z.vac + z.trece + z.catorce, x = B / 30 * diasPreaviso(z.t) + B * mesesCesantia(z.t, v.m === 'si'); return salida('Diferencia', x, [['Con causa, cobrás', a], ['Sin causa, cobrás', a + x]], `Si la falta no se prueba, te deben <strong>${$f(x)}</strong> más. Guardá mensajes, recibos y la carta de despido, y no firmes que estás conforme si no lo estás.`, { barra: [['Lo cobrás siempre', a, COR.a], ['Solo sin causa', x, COR.b]] }); },
    claves: [/con causa|injustificad|sin causa|demand/], desdeTexto: h => Object.assign({ s: primero(h) }, ventana(h))
  });

  T({
    id: 'sueldo-variable', prioridad: 22, titulo: 'Promedio de un sueldo que cambia cada mes', tituloCorto: 'Sueldo variable', corto: 'Para comisiones y horas extra.',
    desc: 'Sacá el promedio de tus últimos seis meses y la base que se usa para las prestaciones.',
    fuentes: [F.prestaciones, F.codigo], ayuda: 'Cuando ganás comisiones, propinas fijas u horas extra, las prestaciones no se calculan con el último sueldo sino con el promedio de los últimos seis meses. A ese promedio se le suma la parte del aguinaldo y del catorceavo.',
    campos: [1, 2, 3, 4, 5, 6].map(i => din('m' + i, i === 1 ? 'Último mes' : `Hace ${i} meses`, [21000, 18500, 24000, 19000, 17500, 20000][i - 1])),
    calcular(v) { const L = [1, 2, 3, 4, 5, 6].map(i => pos(v['m' + i])).filter(Boolean); if (!L.length) return error('Escribí por lo menos un mes.'); const p = L.reduce((a, b) => a + b, 0) / L.length; return salida('Tu sueldo promedio', p, [['Base para prestaciones', base(p)], ['Por día', p / 30], ['Mes más alto', Math.max(...L)], ['Mes más bajo', Math.min(...L)]], `Usá <strong>${$f(p)}</strong> en las calculadoras de prestaciones, cesantía y preaviso.`); },
    claves: [/comision|sueldo variable|promedio.*sueldo/], desdeTexto: () => ({})
  });

  T({
    id: 'dias-no-trabajados', prioridad: 23, titulo: 'Descuento por faltar al trabajo', tituloCorto: 'Descuento por faltas', corto: 'El día y, a veces, el séptimo día.',
    desc: 'Calculá cuánto te pueden descontar del sueldo por faltar uno o más días sin permiso.',
    fuentes: [F.codigo], ayuda: 'Cada falta sin permiso descuenta un día de salario. El descanso semanal pagado se gana al completar la semana, así que una falta injustificada también puede costarte ese séptimo día. Una incapacidad o un permiso con goce de sueldo no se descuentan.',
    campos: [sueldo(), num('d', 'Días que faltaste', 1, 'días'), num('w', 'Séptimos días que te descuentan', 1, 'días')],
    calcular(v) { const k = pos(v.d) + pos(v.w); if (!(v.s > 0 && k)) return error('Completá el sueldo y los días.'); const x = Math.min(v.s, diario(v.s) * k); return salida('Descuento', x, [['Un día vale', diario(v.s)], ['Te quedan, antes del IHSS', v.s - x]], `Por ${n(k)} días te descuentan <strong>${$f(x)}</strong>.`); },
    claves: [/falt(e|ar|a) .*trabajo|descuent.*(dia|falta)|septimo dia/], desdeTexto: h => ({ s: primero(h), d: h.dias })
  });

  T({
    id: 'despido-embarazo', prioridad: 21, titulo: 'Despido por embarazo', tituloCorto: 'Despido por embarazo', corto: 'Suma 60 días de salario.',
    desc: 'Mirá hasta cuándo estás protegida y cuánto debe la empresa si te despide por estar embarazada.',
    fuentes: [F.maternidad, F.codigo], ayuda: 'La empresa no puede despedirte durante el embarazo ni en los tres meses que siguen al parto sin autorización. Si lo hace por el embarazo debe 60 días de salario además de las prestaciones y de la licencia que no llegaste a tomar. Avisá por escrito con el certificado médico.',
    campos: [sueldo(), ...fechas(), dt('p', 'Fecha probable de parto', '2027-06-15')],
    calcular(v) { const e = lapso(v), p = parse(v.p); if (e || !p) return error(e || 'Escribí la fecha de parto.'); if (!(v.s > 0)) return error('Escribí tu sueldo.'); const z = pendientes(v.s, parse(v.a), parse(v.b)), B = base(v.s), q = B / 30 * diasPreaviso(z.t) + B * mesesCesantia(z.t), i = diario(v.s) * 60, l = diario(v.s) * 70, o = z.vac + z.trece + z.catorce; return salida('Podrías reclamar', q + i + l + o, [['60 días por el embarazo', i], ['Licencia de 10 semanas', l], ['Preaviso y cesantía', q], ['Vacaciones y aguinaldos', o], ['Protección hasta', fecha(new Date(p.getFullYear(), p.getMonth() + 3, p.getDate())), 'texto']], 'También podés pedir que te devuelvan el puesto. Consultá gratis en la Secretaría de Trabajo antes de firmar nada.'); },
    claves: [/embaraz/], desdeTexto: h => Object.assign({ s: primero(h) }, ventana(h))
  });

  T({
    id: 'licencia-maternidad', prioridad: 13, titulo: 'Licencia de maternidad: fechas y pago', tituloCorto: 'Licencia de maternidad', corto: 'Diez semanas y quién paga.',
    desc: 'Mirá cuándo empieza y termina tu licencia de maternidad y cuánto pagan el IHSS y la empresa.',
    fuentes: [F.maternidad, F.codigo], ayuda: `El Código del Trabajo da 4 semanas antes del parto y 6 después. El IHSS paga 66% sobre el salario con el que cotizás, que tiene un techo de ${$f(D.techo)}, y la empresa completa el resto. Algunas fuentes hablan de 84 días en el IHSS: confirmalo con tu médico. Al volver tenés dos descansos de 30 minutos por día para dar de mamar, durante seis meses.`,
    campos: [sueldo(), dt('p', 'Fecha probable de parto', '2027-06-15')],
    calcular(v) { const p = parse(v.p); if (!p || !(v.s > 0)) return error('Completá el sueldo y la fecha.'); const t = diario(v.s) * 70, i = Math.min(v.s, D.techo) / 30 * 70 * 0.66; return salida('Cobrás en las 10 semanas', t, [['Paga el IHSS', i], ['Completa la empresa', t - i], ['Empieza', fecha(mas(p, -28)), 'texto'], ['Termina', fecha(mas(p, 42)), 'texto'], ['Horario de lactancia hasta', fecha(new Date(p.getFullYear(), p.getMonth() + 6, p.getDate())), 'texto']], `Tu licencia iría hasta el <strong>${fecha(mas(p, 42))}</strong> y tenés que cobrar el sueldo completo.`, { barra: [['IHSS', i, COR.a], ['Empresa', t - i, COR.d]] }); },
    claves: [/maternidad|lactancia|parto/], desdeTexto: conS
  });

  T({
    id: 'incapacidad', prioridad: 9, titulo: 'Incapacidad: cuánto te pagan si te enfermás', tituloCorto: 'Incapacidad por enfermedad', corto: '66% del IHSS y el resto de la empresa.',
    desc: 'Calculá cuánto paga el IHSS y cuánto la empresa durante una incapacidad por enfermedad.',
    fuentes: [F.incapacidad], ayuda: `Los primeros tres días los paga la empresa. Desde el cuarto, el IHSS paga 66% del salario con el que cotizás, hasta el techo de ${$f(D.techo)}, y la empresa completa la diferencia. Hace falta haber cotizado dos de los últimos cuatro meses y un certificado del IHSS.`,
    campos: [sueldo(), num('d', 'Días de incapacidad', 15, 'días')],
    calcular(v) { const d = entero(v.d); if (!(v.s > 0 && d)) return error('Completá el sueldo y los días.'); const t = diario(v.s) * d, i = Math.min(v.s, D.techo) / 30 * 0.66 * pos(d - 3); return salida('Cobrás por esos días', t, [['Paga el IHSS', i], ['Paga la empresa', t - i], ['Días a cargo del IHSS', pos(d - 3), 'num']], i ? `De los ${d} días, el IHSS cubre <strong>${$f(i)}</strong> y la empresa el resto.` : 'Hasta tres días paga la empresa.', { barra: [['IHSS', i, COR.a], ['Empresa', t - i, COR.d]] }); },
    claves: [/incapacidad|enferm|subsidio/], desdeTexto: h => ({ s: primero(h), d: h.dias })
  });

  T({
    id: 'costo-empleado', prioridad: 15, titulo: 'Cuánto cuesta un empleado a la empresa', tituloCorto: 'Costo de un empleado', corto: 'Sueldo, IHSS, RAP y aguinaldos.',
    desc: 'Calculá el costo real por mes de contratar en Honduras: IHSS, RAP, INFOP, aguinaldo, catorceavo y vacaciones.',
    fuentes: [F.ihss, F.rap, F.patrono], ayuda: `La empresa paga 8.5% al IHSS y cerca de 0.2% de riesgos profesionales, siempre hasta el techo de ${$f(D.techo)}. Además, 1.5% al RAP sobre lo que pasa de ese techo, 4% de reserva laboral e INFOP de 1% desde cinco trabajadores. A eso se suman dos sueldos por año.`,
    campos: [din('s', 'Sueldo por mes', 16000), num('k', 'Empleados con ese sueldo', 1), siNo('i', '¿La empresa tiene cinco trabajadores o más?', 'si')],
    calcular(v) { if (!(v.s > 0)) return error('Escribí el sueldo.'); const e = empresa(v.s), k = Math.max(1, entero(v.k)), f = v.i === 'si' ? e.infop : 0, x = e.ihss + e.rap + e.reserva + f, g = v.s / 6, t = v.s + x + g; return salida('Costo por mes', t * k, [['IHSS y riesgos', e.ihss], e.rap && ['RAP', e.rap], ['Reserva laboral', e.reserva], f && ['INFOP', f], ['Aguinaldo y catorceavo, por mes', g], ['Los 10 días de vacaciones cuestan, por mes', diario(v.s) * 10 / 12], ['Sobre el sueldo', (t / v.s - 1) * 100, 'pct']], `Un sueldo de ${$f(v.s)} cuesta cerca de <strong>${$f(t)}</strong> por mes${k > 1 ? ' por persona' : ''}. Las vacaciones ya están dentro del sueldo del año.`, { barra: [['Sueldo', v.s, COR.a], ['Aportes', x, COR.b], ['Aguinaldos', g, COR.c]] }); },
    claves: [/cuesta un empleado|costo.*emplead|contratar|planilla/], desdeTexto: conS
  });

  T({
    id: 'comparar-ofertas', prioridad: 20, titulo: 'Comparar dos ofertas de trabajo', tituloCorto: 'Comparar trabajos', corto: 'Lo que queda después de ir y volver.',
    desc: 'Compará dos trabajos por lo que te queda en el año, contando aguinaldos, transporte y horas.',
    fuentes: [F.descuentos, F.isr], ayuda: 'A cada sueldo neto se le suman el aguinaldo y el catorceavo, y se le resta lo que gastás en ir a trabajar. Después se divide por las horas que te ocupa, contando el viaje.',
    campos: [din('a', 'Sueldo del primero', 18000), din('g', 'Transporte y comida por mes', 2500), num('h', 'Horas por semana, con el viaje', 54, 'horas'), din('b', 'Sueldo del segundo', 21000), din('i', 'Transporte y comida por mes', 4500), num('j', 'Horas por semana, con el viaje', 60, 'horas')],
    calcular(v) { if (!(v.a > 0 && v.b > 0 && v.h > 0 && v.j > 0)) return error('Completá los dos sueldos y las horas.'); const f = (s, g) => neto(s).x + s / 6 - pos(g), a = f(v.a, v.g), b = f(v.b, v.i), qa = a * 12 / 52 / v.h, qb = b * 12 / 52 / v.j; return salida(a >= b ? 'El primero te deja más' : 'El segundo te deja más', Math.abs(a - b), [['Primero, por mes', a], ['Segundo, por mes', b], ['Primero, por hora ocupada', qa], ['Segundo, por hora ocupada', qb]], (a >= b) === (qa >= qb) ? 'También gana mirando las horas.' : 'Por hora ocupada gana el otro: pensá cuánto vale tu tiempo.'); },
    claves: [/comparar.*(trabajo|oferta)|cambiar de trabajo|dos ofertas/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });

  T({
    id: 'aumento-real', prioridad: 24, titulo: '¿Tu aumento le ganó a la inflación?', tituloCorto: 'Aumento contra inflación', corto: 'Lo que de verdad subió tu sueldo.',
    desc: 'Compará tu aumento de sueldo con la inflación de Honduras y mirá si ganaste o perdiste poder de compra.',
    fuentes: [F.inflacion], ayuda: `La inflación de noviembre de 2026 fue ${n(D.inflacion)}% en un año. Si pasaron más o menos meses desde tu último aumento, cambiá el porcentaje.`,
    campos: [din('a', 'Sueldo anterior', 18000), din('b', 'Sueldo nuevo', 19000), pct('i', 'Inflación del período', D.inflacion)],
    calcular(v) { if (!(v.a > 0 && v.b > 0)) return error('Completá los dos sueldos.'); const m = v.a * (1 + pos(v.i) / 100), r = (v.b / m - 1) * 100; return salida(r >= 0 ? 'Ganaste poder de compra' : 'Perdiste poder de compra', Math.abs(r), [['Tu aumento', (v.b / v.a - 1) * 100, 'pct'], ['Para empatar hacía falta', m], [r >= 0 ? 'Le ganaste por mes' : 'Te faltan por mes', Math.abs(v.b - m)]], r >= 0 ? 'Tu sueldo compra más que antes.' : `Con el sueldo nuevo comprás menos. Para quedar igual tendrían que pagarte <strong>${$f(m)}</strong>.`, { f: 'pct' }); },
    claves: [/aumento.*inflacion|poder de compra|me aumentaron/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1] })
  });

  T({
    id: 'bono-educativo', prioridad: 25, titulo: 'Bono educativo: ¿te corresponde?', tituloCorto: 'Bono educativo', corto: 'Uno por familia, una vez al año.',
    desc: 'Mirá si te corresponde el bono educativo y entre qué montos está según la actividad de tu empresa.',
    fuentes: [F.bono], ayuda: 'Lo paga la empresa con 16 trabajadores o más a quien gana hasta dos salarios mínimos y tiene hijos en la escuela o el colegio. Es uno por familia, no por hijo. Los montos son los de 2026: los de 2027 se publican en el año.',
    campos: [din('s', 'Tu sueldo por mes', 16000), op('r', 'Actividad', 'c', [['c', 'Comercio, industria o construcción'], ['a', 'Agricultura'], ['z', 'Zonas libres y maquila']]), siNo('t', '¿La empresa tiene 16 trabajadores o más?', 'si'), siNo('h', '¿Tenés hijos estudiando?', 'si')],
    calcular(v) { if (!(v.s > 0)) return error('Escribí tu sueldo.'); const [a, b, m] = { c: [1956.1, 2138.7, 14537.06], a: [1764.1, 1905, 10745.26], z: [1748.6, 1748.6, 14537.06] }[v.r]; if (v.t !== 'si' || v.h !== 'si' || v.s > m * 2) return salida('Bono', 0, [['Tope de sueldo aproximado', m * 2]], v.t !== 'si' ? 'La obligación es para empresas con 16 trabajadores o más.' : v.h !== 'si' ? 'Hace falta tener hijos matriculados.' : 'Tu sueldo pasa de dos salarios mínimos.'); return salida('Te corresponden, por lo menos', a, [b > a && ['Según el tamaño de la empresa, hasta', b], ['Tope de sueldo aproximado', m * 2]], 'Llevá la constancia de matrícula y las notas a la empresa. Si los dos padres trabajan, lo cobra uno.'); },
    claves: [/bono educativo|bono escolar/], desdeTexto: conS
  });
})();
