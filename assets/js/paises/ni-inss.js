/* Nicaragua: INSS, pensiones y subsidios */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.ni.util;
  const { $f, n, D, F, entero, pos, parse, mas, dias, fecha, error, salida, R, din, pct, dt, num, op, siNo, sal, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'jubilacion' }, d));
  const falta = v => !(v.sal > 0) && error('Escribí tu salario.');
  const SEM = 750, SxM = 52 / 12, MINIMO = D.minimos.find(m => m[0] === 'com')[2];
  /* 20% del promedio y 1 punto por cada 52 semanas después de las primeras 150, con tope de 70% */
  const tasa = s => Math.min(70, 20 + pos(s - 150) / 52);
  const REDUCIDA = [[250, 1910], [350, 2356], [450, 2884], [550, 3290], [650, 3656]];
  const NOTA = 'El INSS toma el promedio de tus últimas 375 semanas. La pensión parte de 20% de ese promedio y suma un punto por cada 52 semanas después de las primeras 150. El tope general es de 70%. Es una estimación: el cálculo oficial lo hace el INSS con tu historial.';

  T({
    id: 'cuando-me-jubilo', prioridad: 8, titulo: 'Cuándo me puedo jubilar en Nicaragua', tituloCorto: 'Cuándo me jubilo', corto: '60 años y 750 semanas cotizadas.',
    desc: 'Poné tu fecha de nacimiento y tus semanas cotizadas, y mirá cuándo cumplís los requisitos de la pensión de vejez.',
    fuentes: [F.issa], ayuda: 'Se piden 60 años y 750 semanas de cotización, unos 14 años y medio. Los maestros y los mineros pueden jubilarse a los 55. Quien se afilió después de los 45 años necesita la mitad de las semanas posibles desde su ingreso, con un mínimo de 250.',
    campos: [dt('f', 'Fecha de nacimiento', '1975-06-15'), num('s', 'Semanas cotizadas hoy', 600, 'semanas'), num('c', 'Semanas que cotizás por año', 52, 'semanas'), siNo('m', '¿Sos maestro o minero?')],
    calcular(v) {
      const f = parse(v.f); if (!f) return error('Elegí tu fecha de nacimiento.'); const h = new Date(); h.setHours(0, 0, 0, 0); const e = v.m === 'si' ? 55 : 60, ed = new Date(f.getFullYear() + e, f.getMonth(), f.getDate()), fa = pos(SEM - pos(v.s)), c = Math.min(52, pos(v.c));
      if (fa && !c) return error('Escribí cuántas semanas cotizás por año.'); const sm = fa ? mas(h, Math.ceil(fa / c * 365.25)) : h, x = ed > sm ? ed : sm;
      return salida('Podés jubilarte', x <= h ? 'Ya mismo' : fecha(x), [[`Cumplís ${e} años el`, fecha(ed), 'texto'], ['Semanas que te faltan', fa, 'num'], fa && ['Las completás el', fecha(sm), 'texto']], x <= h ? 'Ya tenés la edad y las semanas.' : x > ed ? 'Lo que te frena son las <strong>semanas</strong>, no la edad.' : 'Solo te falta llegar a la edad.', { f: 'texto' });
    },
    claves: [/cuando me (jubilo|pensiono)|edad de (jubilacion|retiro)|requisitos.*(pension|jubil)/]
  });
  T({
    id: 'pension-vejez', prioridad: 9, titulo: 'Calculadora de pensión del INSS', tituloCorto: 'Pensión de vejez', corto: 'Según tu salario y tus semanas.',
    desc: 'Estimá tu pensión de vejez del INSS con tu salario promedio y las semanas que cotizaste.',
    fuentes: [F.issa], ayuda: `${NOTA} La pensión no puede ser menor que el salario mínimo de tu sector. También se paga un treceavo mes. Las pensiones no tuvieron ajuste anual desde 2024.`,
    campos: [din('sal', 'Salario promedio de los últimos 7 años', 15000), num('s', 'Semanas cotizadas al jubilarte', 1000, 'semanas'), din('m', 'Salario mínimo de tu sector', MINIMO)],
    calcular(v) { if (falta(v)) return falta(v); if (v.s < SEM) return error(`Con menos de ${SEM} semanas no hay pensión completa. Mirá la calculadora de pensión reducida.`); const t = tasa(v.s), a = v.sal * t / 100, p = Math.max(a, Math.min(pos(v.m), v.sal)); return salida('Pensión por mes', p, [['Porcentaje de tu salario', t, 'pct'], ['Por la fórmula', a], p > a && ['Sube al mínimo', p - a], ['Por año, con treceavo mes', p * 13]], p > a ? `La fórmula da ${$f(a)}, pero se aplica la pensión mínima: <strong>${$f(p)}</strong>.` : `Cobrarías cerca de <strong>${$f(p)}</strong> por mes.`); },
    claves: [/pension.*(inss|vejez|cuanto|semanas)|jubilacion/], desdeTexto: h => ({ sal: /semanas/.test(h.texto) ? h.montos[1] : primero(h), s: /semanas/.test(h.texto) ? h.montos[0] : undefined })
  });
  T({
    id: 'pension-reducida', prioridad: 12, titulo: 'Pensión reducida del INSS', corto: 'Si tenés entre 250 y 749 semanas.',
    desc: 'Si llegaste a los 60 años sin completar 750 semanas, mirá qué pensión reducida te corresponde.',
    fuentes: [F.issa], ayuda: 'Es para personas de 60 años o más que no llegaron a 750 semanas. El monto es fijo y sube por escalones de cien semanas.', campos: [num('s', 'Semanas cotizadas', 500, 'semanas')],
    calcular(v) { const s = entero(v.s); if (s >= SEM) return error('Con 750 semanas o más te toca la pensión completa.'); const i = REDUCIDA.reduce((a, x, k) => s >= x[0] ? k : a, -1), p = i < 0 ? 0 : REDUCIDA[i][1], sig = REDUCIDA[i + 1]; return salida('Pensión por mes', p, [sig && [`Con ${sig[0]} semanas cobrarías`, sig[1]], sig && ['Te faltan', sig[0] - s, 'num', 'semanas'], ['Para la pensión completa faltan', SEM - s, 'num', 'semanas']], p ? `Te corresponden <strong>${$f(p)}</strong> por mes.` : 'Con menos de 250 semanas no hay pensión reducida.', { ranking: { titulo: 'Pensión reducida según las semanas', filas: REDUCIDA.map(x => ({ id: String(x[0]), l: `${x[0]} a ${x[0] + 99} semanas`, v: x[1] })), actual: i < 0 ? '' : String(REDUCIDA[i][0]) } }); },
    claves: [/pension reducida|no complet.*semanas/], desdeTexto: h => ({ s: primero(h) })
  });
  T({
    id: 'postergar-pension', prioridad: 17, titulo: 'Seguir trabajando después de los 60', tituloCorto: 'Postergar la pensión', corto: 'Cuánto sube la pensión si esperás.',
    desc: 'Compará jubilarte a los 60 con seguir cotizando unos años más.',
    fuentes: [F.issa], ayuda: `${NOTA} Por cada 52 semanas que cotizás después de los 60 se suma además 1%, hasta un máximo de 10%. No compara con la pensión mínima: si la fórmula da menos que el salario mínimo de tu sector, te pagan ese mínimo.`, campos: [din('sal', 'Salario promedio', 40000), num('s', 'Semanas a los 60 años', 900, 'semanas'), num('y', 'Años que seguirías', 3, 'años')],
    calcular(v) { if (falta(v)) return falta(v); if (v.s < SEM) return error('Primero necesitás 750 semanas.'); const y = Math.min(20, pos(v.y)), a = v.sal * tasa(v.s) / 100, b = v.sal * (tasa(pos(v.s) + y * 52) + Math.min(10, Math.floor(y))) / 100; if (!y) return error('Escribí cuántos años seguirías.'); return salida('Pensión si esperás', b, [['Pensión a los 60', a], ['Subís por mes', b - a], ['Dejás de cobrar mientras esperás', a * 13 * y], ['Lo recuperás en', a * y / (b - a), 'num', 'años']], [`Tu pensión subiría <strong>${$f(b - a)}</strong> por mes. Mientras tanto seguís cobrando tu salario.`, b <= MINIMO ? `Ojo: las dos quedan por debajo del salario mínimo de comercio (${$f(MINIMO)}). Si te toca la pensión mínima, esperar no la sube.` : '']); },
    claves: [/postergar|seguir trabajando/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'semanas-cotizadas', prioridad: 11, titulo: 'Cuántas semanas tenés cotizadas', tituloCorto: 'Semanas cotizadas', corto: 'De años y meses de trabajo a semanas.',
    desc: 'Pasá tus períodos de trabajo formal a semanas del INSS y mirá cuántas te faltan para jubilarte.',
    fuentes: [F.issa], ayuda: 'Cada año completo cuenta 52 semanas. Sirve para tener una idea: el dato oficial está en tu colilla o en el historial del INSS. Los meses en que la empresa no te reportó no aparecen.', campos: [num('y', 'Años trabajados con INSS', 8, 'años'), num('m', 'Meses adicionales', 6, 'meses')],
    calcular(v) { const s = Math.floor(entero(v.y) * 52 + pos(v.m) * SxM), f = Math.max(0, SEM - s); if (!s) return error('Escribí el tiempo trabajado.'); return salida('Semanas', s, [['Te faltan para 750', f, 'num', 'semanas'], f && ['Son unos', f / 52, 'num', 'años'], ['Avance', Math.min(100, s / SEM * 100), 'pct']], f ? `Te faltan <strong>${f} semanas</strong> para la pensión completa.` : 'Ya tenés las semanas que se piden.', { f: 'num', u: 'semanas' }); },
    claves: [/semanas cotizadas|cuantas semanas/], desdeTexto: h => ({ y: h.anios })
  });
  T({
    id: 'cuotas-del-inss', prioridad: 14, titulo: 'Cuánto se paga al INSS por tu salario', tituloCorto: 'Cuotas del INSS', corto: 'Lo tuyo y lo que pone la empresa.',
    desc: 'Mirá cuánto aportás vos al INSS, cuánto pone la empresa y a dónde va cada parte.',
    fuentes: [F.issa], ayuda: 'El trabajador aporta 7%: 4.75% para pensiones y 2.25% para salud. La empresa pone 21.5% si tiene menos de 50 trabajadores y 22.5% si tiene 50 o más. No hay salario máximo para cotizar. El INATEC es aparte: 2% a cargo de la empresa.', campos: [sal(), op('t', 'Tamaño de la empresa', 'chico', [['chico', 'Menos de 50 trabajadores'], ['grande', '50 o más']])],
    calcular(v) { if (falta(v)) return falta(v); const a = v.sal * D.inss / 100, b = v.sal * D.patrono[v.t] / 100; return salida('Entre los dos', a + b, [['Pensiones, de tu parte', v.sal * 0.0475], ['Salud, de tu parte', v.sal * 0.0225], ['Total de tu salario', a], ['Pone la empresa', b], ['Por año', (a + b) * 12]], `De tu salario salen <strong>${$f(a)}</strong> y la empresa agrega ${$f(b)}.`, { barra: [['Vos', a, COR.a], ['Empresa', b, COR.d]] }); },
    claves: [/cuotas?.*inss|\binss\b.*(pag|descuent|laboral)/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'inss-facultativo', prioridad: 10, titulo: 'INSS facultativo: cuánto pagarías', tituloCorto: 'INSS facultativo', corto: 'Para quien trabaja por su cuenta.',
    desc: 'Si trabajás por tu cuenta, mirá cuánto cuesta el seguro facultativo del INSS, con salud o solo para pensión.',
    fuentes: [F.issa], ayuda: 'El facultativo integral cuesta 22.25% del ingreso que declarás y cubre salud y pensiones. El que solo cubre pensión e invalidez cuesta 14%. En 2025 el ingreso mínimo para declarar era de C$6,809.74 por mes; el INSS lo actualiza, así que confirmalo.', campos: [din('i', 'Ingreso que declarás por mes', 9000), op('t', 'Cobertura', 'i', [['i', 'Integral: salud y pensión'], ['p', 'Solo pensión e invalidez']])],
    calcular(v) { if (!(v.i > 0)) return error('Escribí tu ingreso.'); const b = Math.max(v.i, 6809.74), t = v.t === 'i' ? D.facultativo : D.facultativoIvm, x = b * t / 100; return salida('Pagás por mes', x, [['Ingreso que se toma', b], ['Porcentaje', t, 'pct'], ['Por año', x * 12], ['Con la otra cobertura', b * (v.t === 'i' ? D.facultativoIvm : D.facultativo) / 100]], [`Pagarías <strong>${$f(x)}</strong> por mes.`, v.i < 6809.74 ? 'Usamos el ingreso mínimo de 2025.' : '']); },
    claves: [/facultativ|inss.*(cuenta|independiente)/], desdeTexto: h => ({ i: primero(h) })
  });
  T({
    id: 'subsidio-enfermedad', prioridad: 13, titulo: 'Subsidio del INSS por enfermedad', tituloCorto: 'Subsidio por enfermedad', corto: '60% del salario desde el cuarto día.',
    desc: 'Mirá cuánto te paga el INSS cuando estás de reposo por una enfermedad común.',
    fuentes: [F.issa], ayuda: 'El INSS paga 60% de tu salario promedio desde el cuarto día, o desde el primero si te internan. Hace falta haber cotizado 8 semanas en las últimas 22. Dura hasta 52 semanas. La orden de reposo la da la clínica previsional.', campos: [sal(12000), num('d', 'Días de reposo', 10, 'días'), siNo('h', '¿Te internaron?')],
    calcular(v) { if (falta(v)) return falta(v); const x = v.sal / 30, d = entero(v.d), k = v.h === 'si' ? d : Math.max(0, d - 3), s = k * x * 0.6; return salida('Paga el INSS', s, [['Días con subsidio', k, 'num'], ['Por día', x * 0.6], ['Con salario normal serían', d * x], ['Diferencia', d * x - s]], k ? `Por ${k} días te pagan cerca de <strong>${$f(s)}</strong>.` : 'Los tres primeros días no tienen subsidio.'); },
    claves: [/subsidio|enferm|reposo|incapacidad/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'accidente-laboral', prioridad: 18, titulo: 'Accidente de trabajo: cuánto cobrás', tituloCorto: 'Accidente de trabajo', corto: 'Desde el primer día.',
    desc: 'Calculá el subsidio del INSS si te accidentás en el trabajo o en el camino.',
    fuentes: [F.issa], ayuda: 'El día del accidente lo paga completo la empresa. Desde el siguiente, el INSS paga 60% de tu salario promedio. No se pide un mínimo de semanas cotizadas. Si la empresa no te tenía inscrito, responde ella.', campos: [sal(12000), num('d', 'Días de reposo', 15, 'días')],
    calcular(v) { if (falta(v)) return falta(v); const x = v.sal / 30, d = entero(v.d); if (!d) return error('Escribí los días.'); const s = (d - 1) * x * 0.6; return salida('Cobrás en total', x + s, [['Primer día, la empresa', x], ['Desde el segundo, el INSS', s], ['Con salario normal serían', d * x]], `Por ${d} días cobrás cerca de <strong>${$f(x + s)}</strong>.`); },
    claves: [/accidente (laboral|de trabajo)|riesgo laboral/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'licencia-maternidad', prioridad: 13, titulo: 'Licencia de maternidad: fechas y pago', tituloCorto: 'Licencia de maternidad', corto: 'Cuatro semanas antes y ocho después.',
    desc: 'Poné la fecha probable de parto y mirá cuándo empieza y termina tu descanso, y cuánto cobrás.',
    fuentes: [F.issa, F.codigo], ayuda: 'Son cuatro semanas antes del parto y ocho después, o diez si es múltiple. El INSS paga 60% y la empresa completa el resto. Se piden 16 semanas cotizadas en las últimas 39; si no las tenés, paga la empresa.', campos: [sal(12000), dt('f', 'Fecha probable de parto', '2027-04-15'), siNo('m', '¿Parto múltiple?')],
    calcular(v) { if (falta(v)) return falta(v); const f = parse(v.f); if (!f) return error('Elegí la fecha.'); const s = v.m === 'si' ? 14 : 12, a = mas(f, -28), b = mas(a, s * 7 - 1), t = v.sal / 30 * s * 7; return salida('Cobrás en total', t, [['Empieza el', fecha(a), 'texto'], ['Termina el', fecha(b), 'texto'], ['Semanas', s, 'num'], ['Paga el INSS', t * 0.6], ['Paga la empresa', t * 0.4]], `Tu descanso va del <strong>${fecha(a)}</strong> al <strong>${fecha(b)}</strong>.`); },
    claves: [/maternidad|embaraz|parto/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'licencia-paternidad', prioridad: 23, titulo: 'Licencia de paternidad', corto: 'Cinco días pagados.',
    desc: 'Mirá hasta cuándo dura tu licencia por el nacimiento de tu hijo y cuánto vale.',
    fuentes: [F.issa], ayuda: 'Son cinco días calendario con el salario completo. Avisá en tu trabajo y presentá la constancia de nacimiento.', campos: [sal(12000), dt('f', 'Primer día de licencia', '2027-01-15')],
    calcular(v) { if (falta(v)) return falta(v); const f = parse(v.f); if (!f) return error('Elegí la fecha.'); return salida('Días de licencia', 5, [['Último día', fecha(mas(f, 4)), 'texto'], ['Volvés el', fecha(mas(f, 5)), 'texto'], ['Valen', v.sal / 6]], `Te tocan <strong>5 días</strong> pagados, hasta el ${fecha(mas(f, 4))}.`, { f: 'num', u: 'días' }); },
    claves: [/paternidad/]
  });
  T({
    id: 'pension-invalidez', prioridad: 20, titulo: 'Pensión de invalidez del INSS', tituloCorto: 'Pensión de invalidez', corto: 'Requisitos y monto estimado.',
    desc: 'Mirá si cumplís las semanas para una pensión de invalidez y cuánto cobrarías.',
    fuentes: [F.issa], ayuda: `Es para quien pierde al menos 67% de la capacidad de trabajo por una enfermedad común. Se piden 150 semanas en los últimos seis años, o 250 en total. ${NOTA}`, campos: [din('sal', 'Salario promedio', 14000), num('s', 'Semanas cotizadas en total', 400, 'semanas'), num('r', 'De esas, en los últimos 6 años', 200, 'semanas')],
    calcular(v) { if (falta(v)) return falta(v); const ok = v.r >= 150 || v.s >= 250, t = tasa(pos(v.s)); if (!ok) return salida('Resultado', 'Faltan semanas', [['Para llegar a 250 en total', pos(250 - pos(v.s)), 'num'], ['Para 150 en seis años', pos(150 - pos(v.r)), 'num']], 'Alcanza con cumplir una de las dos condiciones.', { f: 'texto' }); return salida('Pensión estimada', v.sal * t / 100, [['Porcentaje', t, 'pct'], ['Por año, con treceavo mes', v.sal * t / 100 * 13]], `Cumplís las semanas. La pensión sería de unos <strong>${$f(v.sal * t / 100)}</strong>, o el mínimo si es mayor.`); },
    claves: [/invalidez|discapacidad/], desdeTexto: h => ({ sal: primero(h) })
  });
  T({
    id: 'pension-viudez', prioridad: 19, titulo: 'Pensión de viudez y orfandad', corto: 'Cuánto recibe la familia.',
    desc: 'Calculá cuánto le queda a la pareja y a los hijos cuando fallece una persona pensionada o asegurada.',
    fuentes: [F.issa], ayuda: 'La pareja recibe 50% de la pensión y cada hijo menor, 25%, o 50% si perdió a los dos padres. Entre todos no pueden pasar de 100%. Los hijos cobran hasta los 15 años, o hasta los 21 si estudian.', campos: [din('p', 'Pensión de la persona', 9000), siNo('v', '¿Hay viuda o viudo?', 'si'), num('h', 'Hijos con derecho', 2, 'hijos')],
    calcular(v) { if (!(v.p > 0)) return error('Escribí la pensión.'); const a = v.v === 'si' ? 50 : 0, b = entero(v.h) * (a ? 25 : 50), t = a + b, k = t > 100 ? 100 / t : 1; if (!t) return error('Indicá quién recibe la pensión.'); return salida('Recibe la familia', v.p * t * k / 100, [a && ['Pareja', v.p * a * k / 100], b && ['Hijos, entre todos', v.p * b * k / 100], ['Porcentaje total', t * k, 'pct']], [`La familia recibe <strong>${$f(v.p * t * k / 100)}</strong> por mes.`, k < 1 ? 'Se reduce en proporción porque pasa de 100%.' : '']); },
    claves: [/viud|orfandad|huerfan/], desdeTexto: h => ({ p: primero(h) })
  });
  T({
    id: 'ahorro-retiro', prioridad: 16, titulo: 'Ahorro para el retiro', corto: 'Lo que falta además del INSS.',
    desc: 'Mirá cuánto tenés que ahorrar por mes para completar la pensión del INSS cuando te retires.',
    fuentes: [F.issa, F.ipc], ayuda: 'Supone que vivís 20 años después de retirarte y que tus ahorros rinden por encima de la inflación el porcentaje que pongas. Todo está en córdobas de hoy.', campos: [din('g', 'Querés tener por mes', 20000), din('p', 'Pensión que esperás', 9000), num('y', 'Años que faltan', 20, 'años'), pct('r', 'Rendimiento sobre la inflación', 2)],
    calcular(v) { const f = pos(v.g) - pos(v.p), k = entero(v.y * 12), i = pos(v.r) / 1200; if (!(v.g > 0 && k)) return error('Completá los datos.'); if (f <= 0) return error('Con esa pensión ya cubrís lo que querés.'); const c = i ? f * (1 - Math.pow(1 + i, -240)) / i : f * 240, a = i ? c * i / (Math.pow(1 + i, k) - 1) : c / k; return salida('Ahorrá por mes', a, [['Te faltan por mes', f], ['Capital que necesitás', c], ['Ponés vos', a * k]], `Con <strong>${$f(a)}</strong> por mes juntás ${$f(c)}.`); },
    claves: [/ahorr.*(retiro|jubil|vejez)/], desdeTexto: h => ({ g: primero(h) })
  });
})();
