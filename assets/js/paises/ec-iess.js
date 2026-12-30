/* Ecuador: jubilación, montepío, subsidios y aportes al IESS */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.ec.util;
  const { $f, n, D, F, entero, pos, parse, mas, dias, fecha, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const J = d => R(Object.assign({ cat: 'jubilacion' }, d));
  /* Coeficiente por años de aporte: sube 0,0125 por año desde 43,75% con 5 hasta 81,25% con 35, y después más rápido hasta 100% con 40 */
  const coef = a => { const y = entero(a); return y >= 40 ? 1 : y > 35 ? [0.8325, 0.8605, 0.8970, 0.9430][y - 36] : y < 5 ? 0 : 0.4375 + 0.0125 * (y - 5); };
  const MIN = [[10, 50], [20, 60], [30, 70], [35, 80], [39, 90], [Infinity, 100]], MAX = [[14, 250], [19, 300], [24, 350], [29, 400], [34, 450], [39, 500], [Infinity, 550]];
  const limite = (t, a) => t.find(([h]) => entero(a) <= h)[1] / 100 * D.sbu;
  const pension = (p, a) => { const b = p * coef(a), mi = limite(MIN, a), ma = limite(MAX, a); return { b, mi, ma, x: Math.min(ma, Math.max(mi, b)) }; };
  const puede = (e, a) => a >= 40 || (e >= 60 && a >= 30) || (e >= 65 && a >= 15) || (e >= 70 && a >= 10);
  const REGLA = 'Puedes jubilarte con 40 años de aporte a cualquier edad, con 60 de edad y 30 de aporte, con 65 y 15, o con 70 y 10.';

  J({
    id: 'jubilacion-iess', prioridad: 12, titulo: 'Calculadora de jubilación del IESS', tituloCorto: 'Jubilación del IESS', corto: 'Pensión según tu promedio y tus años.',
    desc: 'Calcula si ya puedes jubilarte por vejez en el IESS y cuánto recibirías por mes, con el mínimo y el máximo de 2027.',
    fuentes: [F.jubila, F.jubilaCoef, F.sbu], ayuda: `${REGLA} La pensión es el promedio de tus cinco mejores años de sueldo por un porcentaje que depende de los años aportados: 50% con 10, 62,5% con 20, 75% con 30 y 100% con 40. Tiene un mínimo y un máximo medidos en salarios básicos.`,
    campos: [num('e', 'Tu edad', 62, 'años'), num('a', 'Años de aporte', 30, 'años'), din('p', 'Sueldo promedio de tus 5 mejores años', 900)],
    calcular(v) {
      const a = entero(v.a); if (!(v.p > 0 && v.e > 0)) return error('Completa tu edad y tu promedio.'); if (a < 10) return error('Hacen falta por lo menos 10 años de aporte.'); const r = pension(v.p, a), ok = puede(v.e, a);
      return salida(ok ? 'Tu pensión por mes' : 'Tu pensión, cuando cumplas la edad', r.x, [['Porcentaje por tus años', coef(a) * 100, 'pct'], ['Pensión antes de límites', r.b], ['Mínimo con esos años', r.mi], ['Máximo con esos años', r.ma], ['Recibes en el año, con dos pensiones extra', r.x * 12 + r.x + D.sbu]], [ok ? `Ya cumples los requisitos. Recibirías <strong>${$f(r.x)}</strong> por mes.` : `Todavía no cumples los requisitos con ${n(v.e)} años de edad y ${a} de aporte.`, r.b < r.mi ? 'Tu cuenta queda debajo del mínimo, así que se paga el mínimo.' : r.b > r.ma ? 'Tu cuenta pasa el máximo, así que se paga el máximo.' : '']);
    },
    claves: [/jubila(cion|rme|r)\b|pension.*iess/], desdeTexto: h => ({ p: primero(h), a: h.anios })
  });

  J({
    id: 'edad-jubilacion', prioridad: 11, titulo: '¿Cuándo me puedo jubilar en el IESS?', tituloCorto: 'Cuándo te jubilas', corto: 'Edad y años de aporte que te faltan.',
    desc: 'Pon tu edad y tus años de aporte y mira a qué edad llegas a la jubilación por vejez del IESS.',
    fuentes: [F.jubilaCoef, F.jubila], ayuda: `${REGLA} La cuenta supone que sigues aportando todos los meses.`,
    campos: [num('e', 'Tu edad', 48, 'años'), num('a', 'Años de aporte', 18, 'años')],
    calcular(v) { const e = pos(v.e), a = pos(v.a); if (!e) return error('Escribe tu edad.'); let k = 0; while (!puede(e + k, a + k) && k < 80) k += 0.5; const f = (x, y) => Math.max(0, x - e, y - a); return salida(k ? 'Te jubilas a los' : 'Ya puedes jubilarte', k ? e + k : e, [['Te faltan', k, 'num', 'años'], ['Con 40 de aporte', e + f(0, 40), 'num', 'años de edad'], ['Con 60 de edad y 30 de aporte', e + f(60, 30), 'num', 'años de edad'], ['Con 65 y 15', e + f(65, 15), 'num', 'años de edad'], ['Porcentaje que tendrías', coef(a + k) * 100, 'pct']], k ? `Si aportas sin cortes, llegas en <strong>${n(k)} años</strong>.` : 'Cumples edad y aportes. Compara cuánto sube la pensión si esperas.', { f: 'num', u: 'años' }); },
    claves: [/cuando.*jubil|edad.*jubil/], desdeTexto: h => ({ e: h.anios })
  });

  J({
    id: 'jubilarse-o-esperar', prioridad: 16, titulo: 'Jubilarte ahora o esperar', corto: 'Cuánto sube tu pensión por cada año.',
    desc: 'Compara la pensión de hoy con la que tendrías si sigues aportando unos años más y cuánto tardas en recuperar lo que no cobraste.',
    fuentes: [F.jubilaCoef, F.jubila], ayuda: 'Cada año más de aporte sube el porcentaje de la pensión: 1,25 puntos hasta los 35 años y más rápido entre 36 y 40. Si esperas dejas de cobrar la pensión, pero sigues con tu sueldo.',
    campos: [din('p', 'Promedio de tus 5 mejores años', 1000), num('a', 'Años de aporte', 35, 'años'), num('k', 'Años que esperarías', 5, 'años')],
    calcular(v) { const a = entero(v.a), k = entero(v.k); if (!(v.p > 0 && a >= 10 && k)) return error('Completa los datos: hacen falta 10 años de aporte o más.'); const x = pension(v.p, a).x, y = pension(v.p, a + k).x, d = y - x; return salida('Tu pensión sube', d, [['Pensión hoy', x], [`Pensión en ${k} años`, y], ['Pensiones que no cobras mientras esperas', x * 12 * k], d > 0 && ['Las recuperas en', x * k / d, 'num', 'años']], d > 0 ? `Esperar ${k} años te da <strong>${$f(d)}</strong> más por mes, para toda la vida.` : 'Con esos datos esperar no cambia la pensión.'); },
    claves: [/esperar.*jubil|jubil.*esperar/], desdeTexto: h => ({ p: primero(h), a: h.anios })
  });

  J({
    id: 'promedio-jubilacion', prioridad: 17, titulo: 'Promedio de tus cinco mejores años', tituloCorto: 'Tus 5 mejores años', corto: 'La base de tu pensión.',
    desc: 'Calcula el promedio de tus cinco mejores años de sueldo, que es la base para la jubilación del IESS.',
    fuentes: [F.jubila], ayuda: 'El IESS toma los cinco años con sueldos más altos, no los últimos cinco. Se suman los sesenta meses y se divide para 60. Mira tu historia laboral en la página del IESS para sacar los datos.',
    campos: [1, 2, 3, 4, 5].map((k, i) => din('m' + k, `Sueldo promedio del año ${k}`, [800, 850, 900, 950, 1000][i])).concat(num('a', 'Años de aporte', 30, 'años')),
    calcular(v) { const L = [1, 2, 3, 4, 5].map(k => pos(v['m' + k])); if (L.some(x => !x)) return error('Completa los cinco años.'); const p = L.reduce((a, b) => a + b, 0) / 5, a = entero(v.a); return salida('Tu promedio', p, [a >= 10 && ['Pensión estimada', pension(p, a).x], ['Año más alto', Math.max(...L)], ['Año más bajo de los cinco', Math.min(...L)]], `Tu base es <strong>${$f(p)}</strong>.`); },
    claves: [/mejores anos|promedio.*jubil/]
  });

  J({
    id: 'pension-minima-maxima', prioridad: 18, titulo: 'Pensión mínima y máxima del IESS en 2027', tituloCorto: 'Pensión mínima y máxima', corto: 'Según tus años de aporte.',
    desc: 'Mira entre qué montos puede quedar tu pensión del IESS según los años que aportaste.',
    fuentes: [F.jubila, F.jubilaCoef, F.sbu], ayuda: `Los límites se miden en salarios básicos. Con ${$f(D.sbu)} en 2027, el mínimo va de ${$f(D.sbu / 2)} a ${$f(D.sbu)} y el máximo de ${$f(D.sbu * 2.5)} a ${$f(D.sbu * 5.5)}.`,
    campos: [num('a', 'Años de aporte', 25, 'años')],
    calcular(v) { const a = entero(v.a); if (a < 10) return error('Pon 10 años de aporte o más.'); const i = limite(MIN, a), m = limite(MAX, a); return salida('Pensión mínima', i, [['Pensión máxima', m], ['Mínimo, en % del salario básico', i / D.sbu * 100, 'pct'], ['Máximo, en % del salario básico', m / D.sbu * 100, 'pct'], ['Promedio con el que llegas al máximo', m / coef(a)]], `Con ${a} años de aporte la pensión queda entre <strong>${$f(i)}</strong> y ${$f(m)}.`); },
    claves: [/pension (minima|maxima)/], desdeTexto: h => ({ a: h.anios })
  });

  J({
    id: 'aporte-iess', prioridad: 10, titulo: 'Cuánto se aporta al IESS por tu sueldo', tituloCorto: 'Aporte al IESS', corto: 'Tu parte y la de la empresa.',
    desc: 'Calcula cuánto te descuentan y cuánto pone la empresa cada mes en el IESS por tu sueldo.',
    fuentes: [F.iess], ayuda: 'En el sector privado el trabajador aporta 9,45% y la empresa 11,15%: juntos son 20,60%. El aporte se calcula sobre todo lo que ganas, con horas extra y comisiones.',
    campos: [din('s', 'Sueldo por mes', 700), din('x', 'Horas extra y comisiones', 0)],
    calcular(v) { if (!(v.s > 0)) return error('Escribe tu sueldo.'); const b = v.s + pos(v.x), a = b * 0.0945, e = b * 0.1115; return salida('Te descuentan', a, [['Pone la empresa', e], ['Total al IESS por mes', a + e], ['Total por año', (a + e) * 12]], `Cada mes van <strong>${$f(a + e)}</strong> al IESS por ti. ${v.s < D.sbu ? 'Con jornada completa el aporte mínimo se calcula sobre el salario básico.' : ''}`, { barra: [['Tu aporte', a, COR.b], ['La empresa', e, COR.a]] }); },
    claves: [/aport.*(iess|seguro)|descuent.*iess/], desdeTexto: h => ({ s: primero(h) })
  });

  J({
    id: 'afiliacion-voluntaria', prioridad: 12, titulo: 'Afiliación voluntaria al IESS', tituloCorto: 'Afiliación voluntaria', corto: '17,6% de lo que declares.',
    desc: 'Calcula cuánto pagas por mes si te afilias al IESS por tu cuenta y qué pensión podrías tener.',
    fuentes: [F.iess, F.jubilaCoef], ayuda: `Quien trabaja por su cuenta o se afilia de forma voluntaria paga 17,60% del ingreso que declara. Lo mínimo es sobre un salario básico: ${$f(D.sbu * 0.176)} por mes en 2027. Incluye atención médica y años para jubilarte.`,
    campos: [din('b', 'Ingreso que declaras', D.sbu), num('a', 'Años que aportarías', 20, 'años')],
    calcular(v) { const b = Math.max(D.sbu, pos(v.b)), t = b * 0.176, a = entero(v.a); return salida('Pagas por mes', t, [['Por año', t * 12], a >= 10 && [`Pensión con ${a} años de aporte`, pension(b, a).x], a > 0 && ['Total aportado', t * 12 * a]], [`Tu aporte sería de <strong>${$f(t)}</strong> por mes.`, v.b < D.sbu ? 'Lo que pusiste es menos que el salario básico, así que usamos el mínimo.' : '']); },
    claves: [/voluntari|independiente.*iess|afiliar/], desdeTexto: h => ({ b: primero(h), a: h.anios })
  });

  J({
    id: 'montepio', prioridad: 13, titulo: 'Calculadora de montepío', tituloCorto: 'Montepío', corto: '60% para la viuda o viudo y 40% para los hijos.',
    desc: 'Calcula cuánto recibe la familia de un jubilado o afiliado que murió, por viudez y orfandad.',
    fuentes: [F.montepio, F.issa], ayuda: 'El cónyuge o conviviente recibe 60% de la pensión y los hijos con derecho comparten 40%. Sin cónyuge ni hijos, la madre o el padre que dependía de la persona puede recibir 40%. Si todavía no estaba jubilada, la base es la pensión que le hubiera tocado.',
    campos: [din('p', 'Pensión de la persona que murió', 700), siNo('c', '¿Hay cónyuge o conviviente?', 'si'), num('h', 'Hijos con derecho', 2)],
    calcular(v) { if (!(v.p > 0)) return error('Escribe la pensión.'); const h = entero(v.h), c = v.c === 'si' ? v.p * 0.6 : 0, o = h ? v.p * 0.4 : 0, m = !c && !o ? v.p * 0.4 : 0, t = c + o + m; return salida('La familia recibe', t, [c && ['Viuda o viudo', c], o && ['Todos los hijos', o], o && ['Cada hijo', o / h], m && ['Madre o padre dependiente', m]], `Son <strong>${$f(t)}</strong> por mes. El derecho se puede perder, por ejemplo si el viudo o la viuda se vuelve a casar: consulta tu caso.`); },
    claves: [/montepio|viud|orfandad/], desdeTexto: h => ({ p: primero(h), h: h.hijos || undefined })
  });

  J({
    id: 'jubilacion-discapacidad', prioridad: 19, titulo: 'Jubilación por discapacidad del IESS', tituloCorto: 'Jubilación por discapacidad', corto: 'Desde 20 años de aporte, a cualquier edad.',
    desc: 'Mira cuántos años te faltan para la jubilación especial por discapacidad y cuánto recibirías.',
    fuentes: [F.jubilaCoef, F.jubila], ayuda: 'Una persona con discapacidad calificada puede jubilarse a cualquier edad con 240 aportes, o sea 20 años. La cuenta usa los mismos porcentajes que la jubilación por vejez. La jubilación por invalidez es otra: la decide una junta médica del IESS.',
    campos: [num('a', 'Años de aporte', 20, 'años'), din('p', 'Promedio de tus 5 mejores años', 700)],
    calcular(v) { const a = pos(v.a); if (!(v.p > 0)) return error('Escribe tu promedio.'); const y = Math.max(20, a), x = pension(v.p, y).x; return salida(a >= 20 ? 'Pensión estimada' : 'Pensión con 20 años', x, [['Años que te faltan', pos(20 - a), 'num'], ['Porcentaje', coef(y) * 100, 'pct']], a >= 20 ? `Recibirías cerca de <strong>${$f(x)}</strong> por mes.` : `Te faltan <strong>${n(20 - a)} años</strong> de aporte.`); },
    claves: [/discapacidad.*jubil|jubil.*discapac/], desdeTexto: h => ({ p: primero(h), a: h.anios })
  });

  J({
    id: 'seguro-desempleo', prioridad: 12, titulo: 'Seguro de desempleo del IESS', tituloCorto: 'Seguro de desempleo', corto: 'Cinco pagos y cuándo pedirlos.',
    desc: 'Mira si cumples los requisitos del seguro de desempleo, desde qué día puedes pedirlo y cuánto cobrarías.',
    fuentes: [F.desempleo, F.desempleo2], ayuda: `Hace falta tener 24 aportes, los últimos 6 seguidos, y haber perdido el trabajo por una causa ajena a ti: no se paga por renuncia. Se pide desde el día 61 sin trabajo y hay 45 días para hacerlo. Son cinco pagos. Se puede elegir entre un monto fijo de 70% del salario básico (${$f(D.sbu * 0.7)}) o uno que baja cada mes, de 70% a 50% de tu sueldo promedio del último año, que usa también tus fondos de cesantía.`,
    campos: [dt('a', 'Último día de trabajo', '2027-01-15'), num('k', 'Meses de aporte', 36, 'meses'), din('s', 'Sueldo promedio del último año', 700), siNo('r', '¿Renunciaste?')],
    calcular(v) {
      const a = parse(v.a); if (!a || !(v.s > 0)) return error('Completa la fecha y el sueldo.'); if (v.r === 'si') return error('El seguro de desempleo no se paga si renunciaste.'); if (v.k < 24) return error(`Hacen falta 24 aportes y tienes ${n(v.k)}.`);
      const L = [70, 65, 60, 55, 50], t = L.reduce((x, p) => x + v.s * p / 100, 0), fx = D.sbu * 0.7 * 5; return salida('Monto fijo, por mes', D.sbu * 0.7, [['Total con monto fijo', fx], ['Con tus fondos: primer pago', v.s * 0.7], ['Con tus fondos: último pago', v.s * 0.5], ['Total con tus fondos', t], ['Puedes pedirlo desde', fecha(mas(a, 61)), 'texto'], ['Tienes plazo hasta', fecha(mas(a, 105)), 'texto']], `Anota la fecha: puedes pedirlo entre el <strong>${fecha(mas(a, 61))}</strong> y el ${fecha(mas(a, 105))}. Si pasas ese plazo lo pierdes.`);
    },
    claves: [/desempleo|cesantia|sin trabajo/], desdeTexto: h => ({ s: primero(h), k: h.meses })
  });

  J({
    id: 'subsidio-enfermedad', prioridad: 14, titulo: 'Subsidio por enfermedad del IESS', tituloCorto: 'Subsidio por enfermedad', corto: 'Cuánto recibes con reposo médico.',
    desc: 'Calcula cuánto recibes durante un reposo médico: los primeros tres días los paga la empresa y después el IESS.',
    fuentes: [F.issa, F.licencias], ayuda: 'Desde el cuarto día el IESS paga 75% de tu sueldo, hasta unas 26 semanas. Los tres primeros los paga la empresa: la ficha de la ISSA indica la mitad del sueldo, aunque otras fuentes hablan del sueldo completo. Por eso puedes cambiarlo. En reposos largos el porcentaje baja a cerca de 66%.',
    campos: [din('s', 'Sueldo por mes', 700), num('d', 'Días de reposo', 15, 'días'), pct('e', 'Lo que paga la empresa los 3 primeros días', 50)],
    calcular(v) { const d = Math.min(182, entero(v.d)); if (!(v.s > 0 && d)) return error('Completa el sueldo y los días.'); const h = v.s / 30, a = Math.min(3, d) * h * Math.min(100, pos(v.e)) / 100, b = pos(d - 3) * h * 0.75, t = a + b; return salida('Recibes por el reposo', t, [['Paga la empresa', a], ['Paga el IESS', b], ['Lo que dejas de ganar', h * d - t]], `Por ${d} días recibes <strong>${$f(t)}</strong> en lugar de ${$f(h * d)}.`); },
    claves: [/enfermedad|reposo|certificado medico/], desdeTexto: h => ({ s: primero(h), d: h.dias })
  });

  J({
    id: 'devolucion-iva-adultos-mayores', prioridad: 13, titulo: 'Devolución del IVA a adultos mayores', tituloCorto: 'Devolución del IVA', corto: 'Hasta 150 dólares por mes en 2027.',
    desc: 'Calcula cuánto IVA te devuelve el SRI cada mes si tienes 65 años o más.',
    fuentes: [{ t: 'El Comercio: devolución del IVA a jubilados', url: 'https://www.elcomercio.com/actualidad/negocios/cuanto-pueden-recuperar-jubilados-devolucion-iva-sri-ecuador/' }, F.sbu], ayuda: `Se devuelve el IVA de tus compras de bienes y servicios de primera necesidad, con factura electrónica a tu cédula. El tope es el IVA de dos salarios básicos: ${$f(D.sbu26 * 0.3)} por mes en 2026 y ${$f(D.sbu * 0.3)} con el salario básico de 2027.`,
    campos: [num('e', 'Tu edad', 68, 'años'), din('m', 'Compras con IVA en el mes, total pagado', 400)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe tus compras.'); if (v.e < 65) return error('La devolución es desde los 65 años. Las personas con discapacidad tienen un trámite parecido, con otras reglas.'); const i = v.m - v.m / 1.15, t = D.sbu * 0.3, x = Math.min(i, t); return salida('Te devuelven', x, [['IVA que pagaste', i], ['Tope por mes', t], ['Al año, si compras igual', x * 12]], `El SRI te devolvería <strong>${$f(x)}</strong>. El trámite es gratis en su página.`); },
    claves: [/devol.*iva|iva.*(adulto|tercera|jubilad)/], desdeTexto: h => ({ m: primero(h), e: h.anios })
  });

  J({
    id: 'ahorro-retiro', prioridad: 20, titulo: 'Cuánto ahorrar para completar tu pensión', tituloCorto: 'Ahorro para el retiro', corto: 'Lo que falta para vivir como ahora.',
    desc: 'Calcula cuánto tienes que ahorrar por mes para sumar un ingreso a tu pensión del IESS.',
    fuentes: [F.jubilaCoef, F.bce], ayuda: 'Calcula el capital que hace falta para sacar ese monto cada mes durante los años que elijas, y el ahorro mensual para llegar. El rendimiento es por encima de la inflación, para que el resultado esté en dólares de hoy.',
    campos: [din('m', 'Ingreso extra que quieres por mes', 300), num('y', 'Años hasta jubilarte', 20, 'años'), num('k', 'Años que lo vas a usar', 20, 'años'), pct('t', 'Rendimiento sobre la inflación, por año', 3)],
    calcular(v) { const a = entero(v.y) * 12, b = entero(v.k) * 12, i = pos(v.t) / 1200; if (!(v.m > 0 && a && b)) return error('Completa los datos.'); const c = i ? v.m * (1 - Math.pow(1 + i, -b)) / i : v.m * b, x = i ? c * i / (Math.pow(1 + i, a) - 1) : c / a; return salida('Ahorra por mes', x, [['Capital que necesitas', c], ['Total que pones tú', x * a], ['Lo pone el rendimiento', c - x * a]], `Con <strong>${$f(x)}</strong> por mes durante ${v.y} años juntas ${$f(c)}.`); },
    claves: [/ahorr.*(retiro|jubil|vejez)/], desdeTexto: h => ({ m: primero(h), y: h.anios })
  });
})();
