/* República Dominicana: AFP, pensiones, Seguro Familiar de Salud y subsidios */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.do.util;
  const { $f, n, D, F, entero, pos, tss, neto, empresa, diario, parse, mas, dias, fecha, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const J = d => R(Object.assign({ cat: 'jubilacion' }, d));
  const comision = y => D.comisionAfp[Math.min(2029, Math.max(2026, y))];
  const REAL = 4; // rentabilidad de 36 meses (cerca de 9%) menos la inflación (cerca de 5%)
  /* Saldo al cabo de k meses, en pesos de hoy, con la comisión de la AFP descontada del rendimiento */
  const saldo = (m, s, k, r, extra) => { const ap = Math.min(s, D.topeAfp) * D.cuenta / 100 + pos(extra); let x = pos(m); for (let j = 0; j < k; j++) x = x * (1 + (r - comision(2027 + Math.floor(j / 12))) / 1200) + ap; return x; };
  /* Retiro programado: el saldo se reparte en los años que quedan */
  const renta = (x, anios, r) => U.pago(x, Math.max(0, r - 0.75) / 1200, anios * 12);

  J({
    id: 'pension-afp', prioridad: 1, titulo: 'Calculadora de pensión de la AFP', tituloCorto: 'Pensión de la AFP', corto: 'Cuánto tendrás ahorrado y cuánto cobrarías.',
    desc: 'Calcula cuánto podrías juntar en tu cuenta de la AFP y qué pensión mensual te daría, en pesos de hoy.',
    fuentes: [F.pension, F.vejez, F.afps], ayuda: `A tu cuenta entra ${n(D.cuenta)}% de tu sueldo cada mes. Todo va en pesos de hoy: usamos una ganancia de ${REAL}% por encima de la inflación, parecida a la de los últimos tres años, menos la comisión de la AFP, que baja hasta 0.75% desde 2029. Es una estimación: la pensión real depende de tu fondo, tu edad y tu familia.`,
    campos: [num('e', 'Tu edad', 38, 'años'), num('r', 'Edad de retiro', 60, 'años'), din('s', 'Sueldo por mes', 40000), din('m', 'Ahorrado hoy en la AFP', 350000), pct('g', 'Ganancia por año sobre la inflación', REAL), pct('d', 'Meses del año que cotizas', 90, 'Si a veces quedas sin empleo formal, baja este porcentaje.'), num('v', 'Años que esperas cobrar', 22, 'años')],
    calcular(v) {
      const k = entero((v.r - v.e) * 12); if (!(v.s > 0 && v.e > 0) || k < 0 || k > 900) return error('Revisa la edad y el sueldo.'); if (!(v.v > 0)) return error('Escribe los años que esperas cobrar.');
      const x = saldo(v.m, v.s * Math.min(100, pos(v.d)) / 100, k, pos(v.g)), p = renta(x, v.v, pos(v.g)), q = p / v.s * 100;
      return salida('Pensión estimada por mes', p, [['Ahorro al retirarte', x], ['De tu sueldo, cubre', q, 'pct'], ['Pensión mínima', D.minimo], ['Si trabajas tres años más', renta(saldo(v.m, v.s * Math.min(100, pos(v.d)) / 100, k + 36, pos(v.g)), Math.max(1, v.v - 3), pos(v.g))]], [`Cobrarías cerca de <strong>${$f(p)}</strong> por mes, un ${n(q, 0)}% de tu sueldo de hoy.`, p < D.minimo ? 'Es menos que la pensión mínima. Con 65 años y 300 cotizaciones la ley prevé completar hasta ese mínimo.' : '']);
    },
    claves: [/pension|jubila|retir/], desdeTexto: h => ({ s: primero(h), e: h.anios })
  });

  J({
    id: 'edad-pension', prioridad: 3, titulo: 'Cuándo me puedo pensionar', tituloCorto: 'Edad de pensión', corto: '60 años y 360 cotizaciones.',
    desc: 'Pon tu fecha de nacimiento y tus cotizaciones y mira cuándo cumples los requisitos de cada pensión.',
    fuentes: [F.vejez, F.pension], ayuda: 'La pensión por vejez pide 60 años y 360 cotizaciones, o sea 30 años. Desde los 55 puedes pedirla si tu fondo alcanza para una pensión mayor que la mitad de la mínima. Con 57 años, sin empleo y con 300 cotizaciones existe la pensión por cesantía por edad avanzada.',
    campos: [dt('n', 'Nacimiento', '1978-05-10'), num('c', 'Cotizaciones que tienes', 180, 'meses'), dt('h', 'Hoy', '2027-01-15')],
    calcular(v) { const b = parse(v.n), h = parse(v.h), c = entero(v.c); if (!b || !h || b > h) return error('Revisa las fechas.'); const f = y => new Date(b.getFullYear() + y, b.getMonth(), b.getDate()), q = k => new Date(h.getFullYear(), h.getMonth() + pos(k - c), h.getDate()), m = (y, k) => f(y) > q(k) ? f(y) : q(k), d = m(60, 360); return salida('Te pensionas por vejez desde', fecha(d > h ? d : h), [['Cumples 60 años', fecha(f(60)), 'texto'], ['Cotizaciones que te faltan', pos(360 - c), 'num', 'meses'], ['Por cesantía, si quedas sin empleo', fecha(m(57, 300)), 'texto'], ['Para la pensión mínima (65 años y 300)', fecha(m(65, 300)), 'texto']], q(360) > f(60) ? 'Lo que te frena son las <strong>cotizaciones</strong>, no la edad. Si no llegas a 360, revisa con la DIDA las otras salidas, como la devolución de aportes por ingreso tardío.' : 'Cuando cumplas 60 ya tendrás las cotizaciones, si sigues cotizando todos los meses.', { f: 'texto' }); },
    claves: [/cuando.*(pension|jubil|retir)|edad.*(pension|jubil|retir)|cotizaciones/], desdeTexto: h => ({ c: h.meses })
  });

  J({
    id: 'aportes-tss', prioridad: 4, titulo: 'Aportes a la TSS: AFP, SFS y riesgos', tituloCorto: 'Aportes a la TSS', corto: 'Tu parte y la de la empresa.',
    desc: 'Calcula cuánto te descuentan y cuánto pone la empresa cada mes en la seguridad social por tu sueldo.',
    fuentes: [F.tss], ayuda: `Para la AFP tú pones ${n(D.afp)}% y la empresa ${n(D.afpE)}%. Para el seguro de salud, ${n(D.sfs)}% y ${n(D.sfsE)}%. El seguro de riesgos laborales lo paga solo la empresa. Hay topes: en salud se cotiza hasta ${$f(D.topeSfs)} y en la AFP hasta ${$f(D.topeAfp)}.`,
    campos: [din('s', 'Sueldo por mes', 40000)],
    calcular(v) { if (!(v.s > 0)) return error('Escribe tu sueldo.'); const t = tss(v.s), e = empresa(v.s), a = e.x - e.infotep; return salida('Te descuentan', t.x, [['Tu AFP', t.afp], ['Tu seguro de salud', t.sfs], ['AFP que pone la empresa', e.afp], ['Salud que pone la empresa', e.sfs], ['Riesgos laborales', e.srl], ['Total por mes', t.x + a]], `Por ti entran <strong>${$f(t.x + a)}</strong> cada mes a la seguridad social. De eso, ${$f(Math.min(v.s, D.topeAfp) * D.cuenta / 100)} van a tu cuenta de la AFP.`, { barra: [['Tu parte', t.x, COR.b], ['La empresa', a, COR.a]] }); },
    claves: [/\btss\b|aporte|cotiza/], desdeTexto: h => ({ s: primero(h) })
  });

  J({
    id: 'comparar-afp', prioridad: 5, titulo: 'Comparar AFP: cuál ha rendido más', tituloCorto: 'Comparar AFP', corto: 'Las seis AFP con el mismo dinero.',
    desc: 'Compara la rentabilidad de las AFP y mira cuánto cambia tu ahorro si la diferencia se mantuviera.',
    fuentes: [F.afps], ayuda: 'Usa el promedio de los últimos 36 meses al 31 de octubre de 2026, según la SIPEN. Son porcentajes antes de la comisión y con la inflación adentro. Que una AFP haya rendido más no garantiza que siga así.',
    campos: [op('a', 'Tu AFP', 'Popular', D.afps.map(x => [x[0], 'AFP ' + x[0]])), din('m', 'Ahorrado hoy', 350000), num('y', 'Años a comparar', 10, 'años')],
    calcular(v) { if (!(v.m > 0 && v.y > 0)) return error('Completa el ahorro y los años.'); const f = r => v.m * Math.pow(1 + r / 100, v.y), t = D.afps.find(x => x[0] === v.a), b = D.afps.slice().sort((p, q) => q[2] - p[2])[0]; return salida('Rentabilidad de tu AFP', t[2], [['Último dato, 31 de octubre', t[1], 'pct'], [`Tu ahorro en ${n(v.y)} años`, f(t[2])], [`Con la que más rindió (${b[0]})`, f(b[2])], ['Diferencia', f(b[2]) - f(t[2])]], b === t ? 'Tu AFP tiene el mejor promedio de los últimos tres años.' : `Si la diferencia se mantuviera, en ${n(v.y)} años serían <strong>${$f(f(b[2]) - f(t[2]))}</strong>. Es solo una forma de verla: nadie sabe cuánto rendirán.`, { f: 'pct', ranking: { titulo: 'Las AFP, de mayor a menor promedio de 36 meses', filas: D.afps.map(x => ({ id: x[0], l: 'AFP ' + x[0], v: x[2], f: 'pct' })), actual: v.a, nota: 'SIPEN, 31 de octubre de 2026.' } }); },
    claves: [/(mejor|cual|comparar|cambi).*afp|afp.*(rent|rind)/], desdeTexto: h => ({ m: primero(h), y: h.anios })
  });

  J({
    id: 'comision-afp', prioridad: 12, titulo: 'Cuánto te cobra la AFP', tituloCorto: 'Comisión de la AFP', corto: 'Un porcentaje de tu ahorro cada año.',
    desc: 'Calcula la comisión que se lleva tu AFP cada año según lo que tienes ahorrado.',
    fuentes: [F.pension], ayuda: 'La Ley 13-20 fijó una sola comisión, sobre el saldo de tu cuenta, que baja cada año: 0.85% en 2027, 0.80% en 2028 y 0.75% desde 2029.',
    campos: [din('m', 'Ahorrado en la AFP', 350000)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe tu ahorro.'); const x = y => v.m * comision(y) / 100; return salida('Comisión en 2027', x(2027), [['Por mes', x(2027) / 12], ['La misma cuenta en 2026', x(2026)], ['En 2028', x(2028)], ['Desde 2029', x(2029)]], `Por administrar ${$f(v.m)}, la AFP cobra cerca de <strong>${$f(x(2027))}</strong> en el año.`); },
    claves: [/comision.*afp|afp.*cobra/], desdeTexto: h => ({ m: primero(h) })
  });

  J({
    id: 'pension-minima', prioridad: 13, titulo: 'Pensión mínima: cuánto ahorro hace falta', tituloCorto: 'Pensión mínima', corto: `Hoy son ${n(D.minimo)} pesos por mes.`,
    desc: 'Mira cuánto tienes que tener en la AFP para cobrar la pensión mínima o la que tú quieras.',
    fuentes: [F.pension, F.minimo], ayuda: 'La pensión mínima del régimen contributivo es igual al salario mínimo legal más bajo. Quien llega a los 65 años con 300 cotizaciones y no tiene suficiente ahorro puede pedir que el Fondo de Solidaridad complete la diferencia.',
    campos: [din('p', 'Pensión que quieres por mes', 30000), num('v', 'Años que esperas cobrar', 22, 'años'), pct('g', 'Ganancia por año sobre la inflación', REAL)],
    calcular(v) { if (!(v.p > 0 && v.v > 0)) return error('Completa la pensión y los años.'); const u = renta(1, v.v, pos(v.g)); return salida('Necesitas ahorrar', v.p / u, [['Para la pensión mínima', D.minimo / u], ['Por cada 1,000 pesos de pensión', 1000 / u]], `Para cobrar ${$f(v.p)} por mes hace falta un ahorro de <strong>${$f(v.p / u)}</strong> al retirarte, en pesos de hoy.`); },
    claves: [/pension minima/], desdeTexto: h => ({ p: primero(h) })
  });

  J({
    id: 'pension-sobrevivencia', prioridad: 14, titulo: 'Pensión de sobrevivencia para viudas, viudos e hijos', tituloCorto: 'Pensión de sobrevivencia', corto: '60% del sueldo cotizado.',
    desc: 'Calcula la pensión que recibe la familia de un trabajador que cotizaba y murió, y por cuánto tiempo.',
    fuentes: [F.pension, F.issa], ayuda: 'Es 60% del sueldo cotizado promedio de los últimos tres años, ajustado por inflación. La mitad es del cónyuge o compañero y la otra mitad de los hijos solteros menores de 18, o hasta 21 si estudian. Los hijos con discapacidad no tienen límite de edad.',
    campos: [din('s', 'Sueldo cotizado promedio', 35000), siNo('c', '¿Hay cónyuge o compañero?', 'si'), num('e', 'Edad del cónyuge', 42, 'años'), num('h', 'Hijos con derecho', 2)],
    calcular(v) { if (!(v.s > 0)) return error('Escribe el sueldo cotizado.'); const t = Math.min(v.s, D.topeAfp) * 0.6, h = entero(v.h), c = v.c === 'si'; if (!c && !h) return error('Tiene que haber cónyuge o hijos con derecho.'); const pc = c ? (h ? t / 2 : t) : 0, ph = t - pc; return salida('La familia recibe por mes', t, [c && ['Cónyuge', pc], h && ['Cada hijo', ph / h], c && ['El cónyuge cobra durante', v.e >= 55 ? 'toda la vida' : v.e >= 50 ? '72 meses' : '60 meses', 'texto']], `Son <strong>${$f(t)}</strong> por mes. El cónyuge menor de 50 años cobra 60 meses; de 50 a 54, 72 meses; desde los 55, de por vida.`); },
    claves: [/sobreviv|viud|orfandad/], desdeTexto: h => ({ s: primero(h), h: h.hijos || undefined })
  });

  J({
    id: 'ahorro-retiro', prioridad: 15, titulo: 'Cuánto ahorrar para vivir mejor al retirarte', tituloCorto: 'Ahorro para el retiro', corto: 'Lo que falta además de la AFP.',
    desc: 'Calcula cuánto guardar cada mes, además de la AFP, para llegar al ingreso que quieres cuando te retires.',
    fuentes: [F.vejez, F.afps], ayuda: `Compara lo que quieres recibir con lo que te daría la AFP y calcula el ahorro que cubre la diferencia. Puede ser un aporte voluntario en tu AFP o un certificado en el banco. Va en pesos de hoy, con ${REAL}% de ganancia sobre la inflación.`,
    campos: [num('e', 'Tu edad', 35, 'años'), num('r', 'Edad de retiro', 62, 'años'), din('q', 'Quieres recibir por mes', 40000), din('p', 'Pensión que esperas de la AFP', 20000), num('v', 'Años que esperas cobrar', 20, 'años')],
    calcular(v) { const k = entero((v.r - v.e) * 12), f = pos(v.q - pos(v.p)); if (!(k > 0 && k <= 900 && v.v > 0)) return error('Revisa las edades.'); if (!f) return error('Con esa pensión ya llegas a lo que quieres.'); const g = REAL / 1200, x = f / U.pago(1, g, v.v * 12), a = x * g / (Math.pow(1 + g, k) - 1); return salida('Guarda por mes', a, [['Te falta por mes al retirarte', f], ['Ahorro que necesitas juntar', x], ['Lo que pones tú', a * k], ['Lo que ponen los intereses', x - a * k]], `Guardando <strong>${$f(a)}</strong> cada mes durante ${n(k / 12, 0)} años cubres lo que falta. Sube el ahorro cada año con la inflación.`, { barra: [['Lo que pones', a * k, COR.a], ['Intereses', pos(x - a * k), COR.c]] }); },
    claves: [/ahorr.*(retiro|vejez|pension)|voluntari/], desdeTexto: h => ({ q: primero(h), e: h.anios })
  });

  J({
    id: 'subsidio-maternidad', prioridad: 6, titulo: 'Subsidio de maternidad', tituloCorto: 'Licencia de maternidad', corto: '14 semanas con el sueldo completo.',
    desc: 'Calcula cuánto recibes por la licencia de maternidad y las fechas en que puedes empezarla y terminarla.',
    fuentes: [F.maternidad], ayuda: `La licencia es de 14 semanas y se paga el sueldo cotizado completo, hasta ${$f(D.topeSfs)} por mes. Hace falta tener 8 cotizaciones en los 12 meses antes del parto. Puedes empezar hasta siete semanas antes. El dinero llega en cuotas.`,
    campos: [din('s', 'Sueldo cotizado por mes', 30000), dt('p', 'Fecha probable de parto', '2027-05-20'), num('w', 'Semanas que te tomas antes del parto', 4, 'semanas'), num('c', 'Cotizaciones en los últimos 12 meses', 12, 'meses')],
    calcular(v) { const p = parse(v.p), w = Math.min(7, entero(v.w)); if (!p || !(v.s > 0)) return error('Completa el sueldo y la fecha.'); if (v.c < 8) return error('Hacen falta 8 cotizaciones en los 12 meses antes del parto.'); const i = mas(p, -7 * w), s = Math.min(v.s, D.topeSfs), x = s * 12 / 52 * 14; return salida('Recibes en total', x, [['Empieza', fecha(i), 'texto'], ['Termina', fecha(mas(i, 97)), 'texto'], ['Por semana', x / 14], ['Semanas después del parto', 14 - w, 'num']], `Por las 14 semanas te corresponden cerca de <strong>${$f(x)}</strong>. Al volver tienes tres descansos de 20 minutos por día para la lactancia.`); },
    claves: [/maternidad|parto|embaraz.*licencia/], desdeTexto: h => ({ s: primero(h) })
  });

  J({
    id: 'subsidio-lactancia', prioridad: 9, titulo: 'Subsidio de lactancia', tituloCorto: 'Subsidio de lactancia', corto: 'Un pago por mes durante el primer año.',
    desc: 'Calcula el pago mensual por lactancia según tu sueldo y la cantidad de bebés.',
    fuentes: [F.lactancia, F.maternidad], ayuda: `Lo cobran las madres con sueldo de hasta tres salarios mínimos cotizables (${$f(D.smc * 3)}), durante 12 meses y por cada bebé. Es 33% del sueldo si ganas hasta un mínimo, 12% hasta dos y 6% hasta tres. Se pide en el primer año.`,
    campos: [din('s', 'Sueldo promedio de los últimos 6 meses', 22000), num('b', 'Bebés del mismo parto', 1)],
    calcular(v) { if (!(v.s > 0)) return error('Escribe tu sueldo.'); const k = v.s / D.smc, p = k <= 1 ? 33 : k <= 2 ? 12 : k <= 3 ? 6 : 0; if (!p) return error(`El subsidio es para sueldos de hasta ${$f(D.smc * 3)}.`); const x = v.s * p / 100 * Math.max(1, entero(v.b)); return salida('Recibes por mes', x, [['Porcentaje de tu sueldo', p, 'pct'], ['En los 12 meses', x * 12]], `Durante un año te corresponden <strong>${$f(x)}</strong> por mes.`); },
    claves: [/lactancia/], desdeTexto: h => ({ s: primero(h) })
  });

  J({
    id: 'subsidio-enfermedad', prioridad: 7, titulo: 'Subsidio por enfermedad o licencia médica', tituloCorto: 'Licencia médica', corto: '60% del sueldo desde el cuarto día.',
    desc: 'Calcula cuánto te paga el seguro de salud cuando un médico te da licencia por enfermedad común.',
    fuentes: [F.enfermedad, F.issa], ayuda: 'El Seguro Familiar de Salud paga desde el cuarto día 60% del sueldo cotizado si te tratas en casa, o 40% si estás en una clínica, hasta 26 semanas. Hay que tener 12 cotizaciones. Los tres primeros días no los cubre: pregunta a tu empresa qué hace con ellos.',
    campos: [din('s', 'Sueldo cotizado, promedio de 6 meses', 30000), num('d', 'Días de licencia', 15, 'días'), op('h', 'Tratamiento', '60', [['60', 'En casa'], ['40', 'En una clínica u hospital']]), num('c', 'Cotizaciones en el último año', 12, 'meses')],
    calcular(v) { const d = Math.min(185, entero(v.d)); if (!(v.s > 0 && d)) return error('Completa el sueldo y los días.'); if (v.c < 12) return error('Hacen falta 12 cotizaciones.'); if (d < 4) return error('El subsidio empieza el cuarto día de licencia.'); const q = Math.min(v.s, D.topeSfs) / 30, x = q * (d - 3) * v.h / 100; return salida('Subsidio', x, [['Días que cubre', d - 3, 'num'], ['Por día', q * v.h / 100], ['Tu sueldo de esos días', q * d]], `Por ${d} días de licencia el seguro paga cerca de <strong>${$f(x)}</strong>. El pago exacto se hace por días laborables, así que puede variar un poco.`); },
    claves: [/licencia medica|enfermedad|enfermo|incapacidad/], desdeTexto: h => ({ s: primero(h), d: h.dias })
  });

  J({
    id: 'accidente-laboral', prioridad: 16, titulo: 'Subsidio por accidente de trabajo', tituloCorto: 'Accidente de trabajo', corto: '75% del sueldo mientras te recuperas.',
    desc: 'Calcula cuánto recibes si te accidentas en el trabajo o en el camino, con el seguro de riesgos laborales.',
    fuentes: [F.issa], ayuda: `El seguro de riesgos laborales lo paga la empresa y te cubre desde el primer día de trabajo, sin mínimo de cotizaciones. Paga 75% del sueldo cotizado, hasta un sueldo de ${$f(D.topeSrl)}. También cubre el accidente en el camino de ida o de vuelta.`,
    campos: [din('s', 'Sueldo cotizado por mes', 30000), num('d', 'Días sin poder trabajar', 30, 'días')],
    calcular(v) { if (!(v.s > 0 && v.d > 0)) return error('Completa el sueldo y los días.'); const q = Math.min(v.s, D.topeSrl) / 30 * 0.75, d = Math.min(364, entero(v.d)); return salida('Subsidio', q * d, [['Por día', q], ['Tu sueldo de esos días', v.s / 30 * d]], `Por ${d} días recibes cerca de <strong>${$f(q * d)}</strong>. Pide a la empresa que reporte el accidente enseguida.`); },
    claves: [/accident/], desdeTexto: h => ({ s: primero(h), d: h.dias })
  });

  J({
    id: 'dependiente-adicional', prioridad: 10, titulo: 'Agregar a tus padres al seguro de salud', tituloCorto: 'Dependiente adicional', corto: `${$f(D.dependiente)} por persona cada mes.`,
    desc: 'Calcula cuánto te descuentan por agregar a tus padres u otro familiar al Seguro Familiar de Salud.',
    fuentes: [F.dependiente], ayuda: 'Tu cónyuge y tus hijos entran sin pagar más. Por los padres y otros familiares que dependen de ti se paga un monto fijo por persona, que se descuenta del sueldo. El valor rige desde octubre de 2026.',
    campos: [num('k', 'Personas que agregas', 2), din('s', 'Tu sueldo por mes', 40000)],
    calcular(v) { const k = entero(v.k); if (!k) return error('Escribe cuántas personas agregas.'); const x = k * D.dependiente, r = v.s > 0 ? neto(v.s).x : 0; return salida('Te descuentan por mes', x, [['Por año', x * 12], r && ['Sueldo que te queda', r - x], r && ['Parte de tu sueldo neto', x / r * 100, 'pct']], `Agregar ${k === 1 ? 'una persona' : k + ' personas'} cuesta <strong>${$f(x)}</strong> por mes.`); },
    claves: [/dependiente|(padres|mama|papa).*seguro|seguro.*(padres|mama|papa)/], desdeTexto: h => ({ s: primero(h) })
  });
})();
