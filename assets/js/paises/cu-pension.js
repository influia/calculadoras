/* Cuba: jubilación, invalidez, pensión de los familiares y asistencia social */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.cu.util;
  const { $f, n, D, F, entero, pos, parse, masMeses, dias, fecha, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const J = d => R(Object.assign({ cat: 'jubilacion' }, d));
  const SEXO = op('g', 'Sexo', 'f', [['f', 'Mujer'], ['m', 'Hombre']]);
  /* Desde el 25/11/2026 un salario promedio alto no cuenta entero: cada tramo suma un porcentaje */
  const base = s => D.pension.reduce((t, [d, p], i) => t + pos(Math.min(s, (D.pension[i + 1] || [Infinity])[0]) - d) * p / 100, 0);
  /* Ordinaria: 60% con 30 años. Extraordinaria: 40% con 20. Dos puntos por cada año de más, hasta 90% */
  const porc = y => y >= 30 ? Math.min(D.pensionTope, 60 + 2 * (entero(y) - 30)) : y >= 20 ? Math.min(D.pensionTope, 40 + 2 * (entero(y) - 20)) : 0;
  const ESCALA = 'El salario promedio cuenta completo hasta 14,535 pesos. De ahí a 29,070 cuenta 60%, hasta 43,605 cuenta 40% y por encima, 20%.';

  J({
    id: 'pension', prioridad: 13, titulo: 'Calculadora de jubilación en Cuba', tituloCorto: 'Tu pensión', corto: 'Según tus años y tu salario.',
    desc: 'Calcula cuánto cobrarías de jubilación con tus años de trabajo y tu salario promedio, con las reglas de noviembre de 2026.',
    fuentes: [F.pension, F.ley105], ayuda: `Con 30 años de trabajo es 60% de tu salario promedio y 2 puntos más por cada año extra, hasta 90%. Con menos de 30 y al menos 20 empieza en 40%. El promedio sale de los cinco mejores años de los últimos quince. ${ESCALA}`,
    campos: [din('s', 'Salario promedio de tus cinco mejores años', 6500), num('y', 'Años de trabajo', 35, 'años')],
    calcular(v) { if (!(v.s > 0 && v.y > 0)) return error('Completa el salario y los años.'); const p = porc(v.y); if (!p) return salida('Años que te faltan', 20 - v.y, [['Mínimo para la pensión extraordinaria', 20, 'num', 'años']], 'Hacen falta al menos 20 años de trabajo. Con menos, consulta la asistencia social.', { f: 'num', u: 'años' }); const b = base(v.s), x = b * p / 100; return salida('Pensión por mes', x, [['Porcentaje', p, 'pct'], ['Salario que se toma en cuenta', b], ['Con un año más', b * porc(v.y + 1) / 100], ['Tu salario promedio', v.s]], [`Cobrarías cerca de <strong>${$f(x)}</strong>, ${n(x / v.s * 100, 0)}% de tu salario promedio.`, v.y < 30 ? 'Es la pensión extraordinaria, porque tienes menos de 30 años de trabajo.' : '', x < D.minimo ? 'Existe una pensión mínima que puede subir ese monto: pregunta en el INASS cuál está vigente.' : '']); },
    claves: [/jubila|pension|retir/], desdeTexto: h => ({ s: primero(h), y: h.anios })
  });

  J({
    id: 'cuando-me-jubilo', prioridad: 14, titulo: 'Cuándo me puedo jubilar', tituloCorto: 'Cuándo me jubilo', corto: 'Edad, años de trabajo y fecha.',
    desc: 'Calcula la fecha en que cumples la edad y los años de trabajo para jubilarte en Cuba.',
    fuentes: [F.pension, F.ley105], ayuda: 'La edad es 60 años para las mujeres y 65 para los hombres, con 30 años de trabajo. Si llegas a la edad con al menos 20 años, hay una pensión extraordinaria más baja. En trabajos muy pesados o peligrosos la edad es menor. Suponemos que sigues trabajando sin cortes.',
    campos: [dt('n', 'Fecha de nacimiento', '1970-06-15'), SEXO, num('y', 'Años trabajados hasta hoy', 28, 'años'), dt('h', 'Contar desde', '2027-01-01')],
    calcular(v) { const a = parse(v.n), h = parse(v.h); if (!a || !h || a >= h) return error('Revisa las fechas.'); const e = v.g === 'f' ? 60 : 65, cumple = masMeses(a, e * 12), con = k => masMeses(h, Math.ceil(pos(k - pos(v.y)) * 12)), mejor = x => x > cumple ? x : cumple, t = mejor(con(30)), x = mejor(con(20)), l = t <= h; return salida(l ? 'Ya cumples los requisitos' : 'Te puedes jubilar el', l ? 'Sí' : fecha(t), [[`Cumples ${e} años el`, fecha(cumple), 'texto'], ['Completas 30 años de trabajo', con(30) <= h ? 'Ya los tienes' : fecha(con(30)), 'texto'], x < t && ['Con la extraordinaria, desde el', x <= h ? 'ahora' : fecha(x), 'texto'], !l && ['Faltan', dias(h, t) / 365.25, 'num', 'años']], l ? 'Tienes la edad y los años. Cada año más que trabajes suma 2 puntos a la pensión.' : `Con 30 años de trabajo, la fecha es el <strong>${fecha(t)}</strong>.`, { f: 'texto' }); },
    claves: [/cuando.*jubil|edad.*jubil|jubil.*edad/], desdeTexto: h => ({ g: /mujer/.test(h.texto) ? 'f' : /hombre/.test(h.texto) ? 'm' : undefined, y: h.anios })
  });

  J({
    id: 'esperar-para-jubilarme', prioridad: 14, titulo: 'Jubilarme ahora o trabajar más años', tituloCorto: 'Jubilarme ahora o después', corto: 'Cuánto sube la pensión por cada año.',
    desc: 'Compara la pensión que tendrías hoy con la de dentro de unos años y mira en cuánto tiempo recuperas la espera.',
    fuentes: [F.pension], ayuda: `Cada año por encima de 30 suma 2 puntos, hasta 90%. ${ESCALA} No contamos la inflación, que en Cuba es alta: una pensión fija compra menos cada año.`,
    campos: [din('s', 'Salario promedio de tus mejores años', 6500), num('y', 'Años de trabajo hoy', 30, 'años'), num('k', 'Años que seguirías trabajando', 3, 'años')],
    calcular(v) { if (!(v.s > 0 && v.y >= 20 && v.k > 0)) return error('Completa los datos: hacen falta al menos 20 años de trabajo.'); const b = base(v.s), a = b * porc(v.y) / 100, x = b * porc(v.y + v.k) / 100, d = x - a; return salida('La pensión sube', d, [['Si te jubilas hoy', a], [`En ${n(v.k)} años`, x], ['Porcentaje de hoy', porc(v.y), 'pct'], ['Porcentaje después', porc(v.y + v.k), 'pct']], d > 0 ? `Esperando ${n(v.k)} años cobrarías <strong>${$f(d)}</strong> más por mes. Mientras tanto sigues cobrando tu salario.` : 'Ya llegaste al máximo de 90%: esperar no la sube.'); },
    claves: [/(esperar|seguir trabajando).*(jubil|pension)|jubil.*(esperar|despues)/], desdeTexto: h => ({ s: primero(h), y: h.anios })
  });

  J({
    id: 'promedio-para-pension', prioridad: 15, titulo: 'Salario promedio para la jubilación', tituloCorto: 'Promedio para la pensión', corto: 'Tus cinco mejores años de los últimos quince.',
    desc: 'Saca el promedio de tus cinco mejores años y mira qué parte se toma en cuenta para la pensión.',
    fuentes: [F.pension], ayuda: `Se eligen los cinco años de mayor salario dentro de los últimos quince. Pon el salario promedio por mes de cada uno. ${ESCALA}`,
    campos: [din('a', 'Mejor año: salario por mes', 7000), din('b', 'Segundo año', 6500), din('c', 'Tercer año', 5800), din('d', 'Cuarto año', 5300), din('e', 'Quinto año', 5000)],
    calcular(v) { const l = [v.a, v.b, v.c, v.d, v.e].map(pos); if (l.some(x => !x)) return error('Completa los cinco años.'); const p = l.reduce((a, b) => a + b) / 5, b = base(p); return salida('Tu salario promedio', p, [['Se toma en cuenta', b], ['Pensión con 30 años de trabajo', b * 0.6], ['Pensión con 40 años de trabajo', b * 0.8]], `Tu promedio es <strong>${$f(p)}</strong>.`); },
    claves: [/promedio.*(jubil|pension)|mejores a.os/]
  });

  J({
    id: 'pension-por-invalidez', prioridad: 14, titulo: 'Pensión por invalidez total', tituloCorto: 'Pensión por invalidez', corto: 'Por enfermedad común o de trabajo.',
    desc: 'Calcula la pensión por invalidez total según tus años de trabajo y la causa.',
    fuentes: [F.ley105, F.issa], ayuda: 'Por enfermedad o accidente común es 50% del salario promedio con hasta 20 años de trabajo, un punto más por año entre 21 y 30 y dos puntos por cada año después. Por accidente de trabajo o enfermedad profesional es 60%, más dos puntos por año después de 30, y se agrega 10%. La comisión médica decide el tipo de invalidez.',
    campos: [din('s', 'Salario promedio por mes', 6500), num('y', 'Años de trabajo', 24, 'años'), op('q', 'Causa', 'c', [['c', 'Enfermedad o accidente común'], ['t', 'Accidente de trabajo o enfermedad profesional']])],
    calcular(v) { if (!(v.s > 0)) return error('Escribe tu salario promedio.'); const y = entero(v.y), t = v.q === 't', p = Math.min(90, t ? 60 + 2 * pos(y - 30) : 50 + Math.min(10, pos(y - 20)) + 2 * pos(y - 30)), x = base(v.s) * p / 100 * (t ? 1.1 : 1); return salida('Pensión por mes', x, [['Porcentaje', p, 'pct'], t && ['Aumento por ser de trabajo', 10, 'pct'], ['Salario que se toma en cuenta', base(v.s)]], `Cobrarías cerca de <strong>${$f(x)}</strong>.`); },
    claves: [/invalid|incapacidad (total|permanente)/], desdeTexto: h => ({ s: primero(h), y: h.anios })
  });

  J({
    id: 'pension-de-familiares', prioridad: 14, titulo: 'Pensión por muerte de un familiar', tituloCorto: 'Pensión por fallecimiento', corto: '70%, 85% o 100% según cuántos sean.',
    desc: 'Calcula cuánto cobran la viuda, el viudo, los hijos u otros familiares cuando muere un trabajador o jubilado.',
    fuentes: [F.ley105, F.issa], ayuda: 'Se parte de la pensión que cobraba o le tocaba a la persona. Un familiar con derecho cobra 70%, dos cobran 85% y tres o más, 100%, repartido en partes iguales. La viuda que trabaja puede cobrar 25% de la pensión junto con su salario.',
    campos: [din('p', 'Pensión que tenía o le tocaba', 4500), num('k', 'Familiares con derecho', 2, 'personas'), siNo('v', '¿Es una viuda que trabaja, sin otros familiares?', 'no')],
    calcular(v) { const k = entero(v.k); if (!(v.p > 0 && k)) return error('Completa la pensión y cuántos familiares son.'); const s = v.v === 'si', p = s ? 25 : k === 1 ? 70 : k === 2 ? 85 : 100, x = v.p * p / 100; return salida('Total por mes', x, [['Porcentaje', p, 'pct'], !s && ['Para cada uno', x / k]], `Le corresponden <strong>${$f(x)}</strong> por mes${k > 1 && !s ? ` entre ${k} personas` : ''}.`); },
    claves: [/viud|huerfan|falleci|murio|sobreviv/], desdeTexto: h => ({ p: primero(h) })
  });

  J({
    id: 'asistencia-social', prioridad: 14, titulo: 'Asistencia social 2027: cuánto corresponde', tituloCorto: 'Asistencia social', corto: '4,000 pesos por persona, con un tope.',
    desc: 'Calcula la ayuda de asistencia social de 2027 según cuántas personas de la casa la necesitan.',
    fuentes: [F.asistencia], ayuda: 'Desde 2027 se anunciaron 4,000 pesos por persona y hasta 15,200 por familia. Antes eran 1,543 y 5,875. No es automática: un trabajador social revisa el caso y la aprueba el municipio.',
    campos: [num('k', 'Personas que necesitan la ayuda', 3, 'personas'), din('i', 'Otros ingresos de la casa por mes', 3000)],
    calcular(v) { const k = entero(v.k); if (!k) return error('Escribe cuántas personas son.'); const x = Math.min(D.asistencia.max, k * D.asistencia.persona); return salida('Hasta, por mes', x, [['Por persona', x / k], ['Con los otros ingresos', x + pos(v.i)], ['Antes de 2027', Math.min(5875, 1543 * k)]], [`Para ${k} ${k === 1 ? 'persona' : 'personas'} son hasta <strong>${$f(x)}</strong>.`, k > 3 ? 'Se aplica el tope por familia.' : '']); },
    claves: [/asistencia social|ayuda social/]
  });
})();
