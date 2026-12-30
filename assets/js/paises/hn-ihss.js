/* Honduras: IHSS, RAP, jubilación y beneficios de la tercera edad */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.hn.util;
  const { $f, n, D, F, entero, pos, cargas, empresa, pago, mensual, parse, fecha, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const J = d => R(Object.assign({ cat: 'jubilacion' }, d));
  const F_EDAD = { t: 'TuNota: descuentos de la tercera edad en 2026', url: 'https://www.tunota.com/economia/tabla-de-descuentos-tercera-edad-en-honduras-beneficios-vigentes-en-2026-2026-11-08' };
  const tasaPension = a => Math.min(80, 40 + Math.max(0, a - 5));
  const conS = h => ({ s: primero(h) });

  J({
    id: 'aportes-ihss', prioridad: 3, titulo: 'Cuánto te descuenta el IHSS', tituloCorto: 'Aportes al IHSS', corto: 'Lo tuyo y lo que pone la empresa.',
    desc: 'Calculá el aporte por mes al IHSS para salud y pensión, el tuyo y el de tu empresa, con el techo vigente.',
    fuentes: [F.ihss, F.descuentos], ayuda: `Vos aportás 2.5% para enfermedad y maternidad y 2.5% para invalidez, vejez y muerte. La empresa pone 5% y 3.5%. Todo se calcula hasta un techo de ${$f(D.techo)}: quien gana más paga lo mismo. Ese techo puede cambiar por acuerdo del IHSS.`,
    campos: [din('s', 'Sueldo por mes', 18000)],
    calcular(v) { if (!(v.s > 0)) return error('Escribí tu sueldo.'); const c = cargas(v.s), b = Math.min(v.s, D.techo), e = b * (D.emP + D.ivmP) / 100; return salida('Te descuentan por mes', c.ihss, [['Para salud y maternidad', c.em], ['Para tu pensión', c.ivm], ['Pone la empresa', e], ['Entra en total al IHSS', c.ihss + e], ['Salario con el que cotizás', b]], v.s > D.techo ? `Ganás más que el techo, así que tu aporte se queda en <strong>${$f(c.ihss)}</strong>.` : `Es 5% de tu sueldo: <strong>${$f(c.ihss)}</strong>.`, { barra: [['Aportás vos', c.ihss, COR.a], ['Aporta la empresa', e, COR.d]] }); },
    claves: [/ihss|seguro social/], desdeTexto: conS
  });

  J({
    id: 'aportes-rap', prioridad: 4, titulo: 'Cuánto te descuenta el RAP', tituloCorto: 'Aportes al RAP', corto: '1.5% de lo que pasa del techo.',
    desc: 'Calculá tu aporte por mes al RAP, el que suma tu empresa y cuánto se junta en un año.',
    fuentes: [F.rap], ayuda: `El RAP se paga solo si tu sueldo pasa de ${$f(D.techo)}. Vos ponés 1.5% de la diferencia y la empresa otro 1.5%. Es un ahorro a tu nombre que también sirve para pedir un préstamo de vivienda.`,
    campos: [din('s', 'Sueldo por mes', 25000)],
    calcular(v) { if (!(v.s > 0)) return error('Escribí tu sueldo.'); const x = pos(v.s - D.techo) * D.rap / 100; return salida('Te descuentan por mes', x, [['Parte del sueldo que cotiza', pos(v.s - D.techo)], ['Pone la empresa', x], ['Se ahorra en el año', x * 24]], x ? `Entre los dos ahorran <strong>${$f(x * 2)}</strong> por mes a tu nombre. Pedí tu estado de cuenta una vez al año.` : 'Tu sueldo no pasa del techo, así que no hay aporte obligatorio al RAP.'); },
    claves: [/\brap\b/], desdeTexto: conS
  });

  J({
    id: 'reserva-laboral', prioridad: 6, titulo: 'Reserva laboral: cuánto se junta a tu nombre', tituloCorto: 'Reserva laboral', corto: '4% de tu sueldo, lo pone la empresa.',
    desc: 'Estimá cuánto acumula la reserva laboral que tu empresa deposita en el RAP y qué parte de la cesantía cubre.',
    fuentes: [F.rap, F.prestaciones], ayuda: 'La empresa deposita cada mes 4% de tu sueldo en una cuenta individual. Ese dinero es un adelanto de tu cesantía: si te despiden, la empresa completa lo que falte. El rendimiento es una suposición tuya, porque cambia cada año.',
    campos: [din('s', 'Sueldo por mes', 18000), num('a', 'Años depositando', 5, 'años'), pct('r', 'Rendimiento por año', 6)],
    calcular(v) { const k = entero(v.a * 12), i = mensual(v.r); if (!(v.s > 0 && k)) return error('Completá el sueldo y los años.'); const c = empresa(v.s).reserva, x = i ? c * (Math.pow(1 + i, k) - 1) / i : c * k, z = v.s * 14 / 12 * Math.min(25, k / 12); return salida('Tendrías cerca de', x, [['Depósito por mes', c], ['Cesantía por ese tiempo', z], ['Le faltaría poner a la empresa', pos(z - x)]], `La cuenta cubre cerca de ${n(Math.min(100, x / z * 100), 0)}% de la cesantía. Comprobá en el RAP que los depósitos estén hechos.`); },
    claves: [/reserva laboral/], desdeTexto: h => ({ s: primero(h), a: h.anios })
  });

  J({
    id: 'pension-ihss', prioridad: 1, titulo: 'Pensión de vejez del IHSS: cuánto vas a cobrar', tituloCorto: 'Pensión del IHSS', corto: 'Según tu sueldo y tus años de aporte.',
    desc: 'Estimá tu pensión de vejez del IHSS con tu salario promedio y los años que habrás cotizado.',
    fuentes: [F.vejez], ayuda: `Con cinco años de aportes corresponde 40% del salario promedio y se suma 1% por cada año más, hasta 80%. Hacen falta 15 años (180 cotizaciones) y tener 65 años si sos hombre o 60 si sos mujer. El promedio se calcula sobre lo que cotizaste, que hoy tiene un techo de ${$f(D.techo)}.`,
    campos: [din('s', 'Sueldo promedio de tus últimos años', 18000), num('a', 'Años cotizados al jubilarte', 25, 'años'), num('p', 'Años que seguirías después de la edad', 0, 'años')],
    calcular(v) { const a = pos(v.a); if (!(v.s > 0 && a)) return error('Completá el sueldo y los años.'); if (a < 15) return error('Hacen falta por lo menos 15 años de aportes, que son 180 cotizaciones.'); const b = Math.min(v.s, D.techo), t = Math.min(80, tasaPension(a) + 3 * entero(v.p)), x = b * t / 100; return salida('Pensión estimada por mes', x, [['Porcentaje que te toca', t, 'pct'], ['Salario que se usa', b], ['De tu sueldo real', x / v.s * 100, 'pct'], ['Bajarías por mes', v.s - x]], [`Con ${n(a)} años de aportes te corresponden cerca de <strong>${$f(x)}</strong>.`, v.s > D.techo ? 'Como ganás más que el techo, la pensión es una parte chica de tu sueldo: conviene ahorrar aparte.' : '']); },
    claves: [/pension|jubilacion|jubilar/], desdeTexto: h => ({ s: primero(h), a: h.anios })
  });

  J({
    id: 'edad-jubilacion', prioridad: 2, titulo: 'Cuándo te podés jubilar por el IHSS', tituloCorto: 'Cuándo me jubilo', corto: 'Por edad y por aportes.',
    desc: 'Mirá en qué fecha cumplís la edad y las 180 cotizaciones que pide el IHSS para jubilarte.',
    fuentes: [F.vejez], ayuda: 'Se necesitan las dos cosas: 65 años los hombres o 60 las mujeres, y 180 cotizaciones por mes, que son 15 años. Si llegás a la edad sin los aportes, podés seguir trabajando hasta completarlos.',
    campos: [dt('n', 'Fecha de nacimiento', '1975-05-20'), op('g', 'Edad que te piden', '65', [['65', '65 años (hombres)'], ['60', '60 años (mujeres)']]), num('c', 'Cotizaciones que ya tenés', 120, 'meses'), pct('p', 'Parte del año en que cotizás', 100, 'Si trabajás la mitad del año con IHSS, poné 50.'), dt('h', 'Hoy', '2027-01-15')],
    calcular(v) { const a = parse(v.n), h = parse(v.h); if (!a || !h || !(v.p > 0)) return error('Completá las fechas y el porcentaje.'); const e = new Date(a.getFullYear() + +v.g, a.getMonth(), a.getDate()), f = Math.ceil(pos(180 - pos(v.c)) / (Math.min(100, v.p) / 100)), c = new Date(h.getFullYear(), h.getMonth() + f, h.getDate()), x = e > c ? e : c; if (x <= h) return salida('Ya cumplís los requisitos', fecha(h), [], 'Pedí tu historial de cotizaciones y empezá el trámite en el IHSS.', { f: 'texto' }); return salida('Te podrías jubilar el', fecha(x), [['Cumplís la edad', fecha(e), 'texto'], ['Te faltan', pos(180 - pos(v.c)), 'num', 'cotizaciones'], f > 0 && ['Completás los aportes', fecha(c), 'texto'], ['Falta', (x - h) / 31557600000, 'num', 'años']], e >= c ? 'Lo que te falta es la edad: los aportes ya estarían.' : 'Vas a tener la edad antes que los aportes. Revisá que todas tus empresas hayan pagado.', { f: 'texto' }); },
    claves: [/cuando me (jubil|pension)|edad.*(jubil|pension)|cotizaciones/], desdeTexto: () => ({})
  });

  J({
    id: 'postergar-jubilacion', prioridad: 7, titulo: 'Jubilarte ahora o seguir trabajando', tituloCorto: 'Postergar la jubilación', corto: '3% más por cada año que esperás.',
    desc: 'Compará cobrar la pensión del IHSS desde ya con esperar unos años para que suba.',
    fuentes: [F.vejez], ayuda: 'Por cada año que seguís cotizando después de la edad, la pensión sube 3 puntos, hasta un máximo de 80%. A cambio dejás de cobrarla esos años. La cuenta muestra a qué edad recuperás la espera.',
    campos: [din('s', 'Salario promedio cotizado', 11900), num('a', 'Años cotizados hoy', 25, 'años'), num('p', 'Años que esperarías', 3, 'años'), num('e', 'Tu edad hoy', 65, 'años')],
    calcular(v) { const p = entero(v.p); if (!(v.s > 0 && v.a >= 15 && p)) return error('Completá los datos. Hacen falta 15 años de aportes.'); const b = Math.min(v.s, D.techo), t = tasaPension(v.a), u = Math.min(80, t + 3 * p), x = b * t / 100, y = b * u / 100; if (y <= x) return error('Ya estás en el máximo de 80%: esperar no sube la pensión.'); const k = x * p * 12 / (y - x); return salida('Tu pensión subiría por mes', y - x, [['Si te jubilás hoy', x], ['Si esperás', y], ['Dejás de cobrar mientras tanto', x * p * 12], ['Recuperás la espera a los', v.e + p + k / 12, 'num', 'años']], 'Esperar conviene si tenés buena salud y un sueldo mientras tanto. Si ya no trabajás, casi nunca.'); },
    claves: [/postergar|seguir trabajando|esperar.*jubil/], desdeTexto: () => ({})
  });

  J({
    id: 'ahorro-retiro', prioridad: 5, titulo: 'Cuánto ahorrar para tu retiro', tituloCorto: 'Ahorro para el retiro', corto: 'Lo que hay que guardar por mes.',
    desc: 'Calculá cuánto tenés que guardar por mes para completar la pensión del IHSS y vivir como querés.',
    fuentes: [F.vejez, F.inflacion], ayuda: 'Todo está en lempiras de hoy: por eso se usa el rendimiento que le gana a la inflación, que suele ser bajo. Poné la pensión que esperás del IHSS y lo que querés gastar por mes.',
    campos: [din('g', 'Querés gastar por mes', 20000), din('p', 'Pensión que esperás', 7000), num('a', 'Años que faltan', 25, 'años'), num('d', 'Años que tiene que durar', 20, 'años'), pct('r', 'Ganancia por año sobre la inflación', 2), din('h', 'Ya tenés ahorrado', 0)],
    calcular(v) { const k = entero(v.a * 12), j = entero(v.d * 12), i = mensual(v.r); if (!(v.g > 0 && k && j)) return error('Completá el gasto y los años.'); const f = pos(v.g - pos(v.p)), c = f ? f / pago(1, i, j) : 0, q = pos(c - pos(v.h) * Math.pow(1 + i, k)), m = q ? (i ? q * i / (Math.pow(1 + i, k) - 1) : q / k) : 0; return salida('Guardá por mes', m, [['Te falta por mes al jubilarte', f], ['Fondo que necesitás', c], ['Empezando 5 años después', k > 60 && q ? (i ? q * i / (Math.pow(1 + i, k - 60) - 1) : q / (k - 60)) : m]], m ? `Con <strong>${$f(m)}</strong> por mes llegás a un fondo de ${$f(c)}. Subilo cada año igual que los precios.` : 'Con lo que tenés y la pensión ya alcanza.'); },
    claves: [/ahorr.*(retiro|vejez|jubil)|retiro/], desdeTexto: h => ({ g: primero(h), a: h.anios })
  });

  J({
    id: 'cuanto-dura-mi-ahorro', prioridad: 8, titulo: 'Cuánto te duran tus ahorros', tituloCorto: 'Cuánto dura el ahorro', corto: 'Si sacás la misma plata cada mes.',
    desc: 'Calculá cuántos años te alcanzan tus ahorros si retirás un monto por mes que sube con los precios.',
    fuentes: [F.tasas, F.inflacion], ayuda: `El retiro sube cada mes con la inflación para comprar siempre lo mismo. En noviembre de 2026 los depósitos pagaban en promedio ${n(D.tasa.plazo)}% y la inflación era de ${n(D.inflacion)}%.`,
    campos: [din('m', 'Ahorros', 600000), din('r', 'Sacás por mes', 6000), pct('t', 'Interés por año', D.tasa.plazo), pct('i', 'Inflación por año', D.inflacion)],
    calcular(v) { if (!(v.m > 0 && v.r > 0)) return error('Completá los ahorros y el retiro.'); let s = v.m, r = v.r, k = 0; const i = mensual(v.t), j = Math.pow(1 + pos(v.i) / 100, 1 / 12) - 1; while (s >= r && k < 600) { s = (s - r) * (1 + i); r *= 1 + j; k++; } return salida(k >= 600 ? 'Te duran más de' : 'Te duran', k >= 600 ? 50 : k / 12, [['Interés del primer mes', v.m * i], ['Sin intereses ni inflación duraría', v.m / v.r / 12, 'num', 'años'], ['Último retiro, por los precios', r]], v.m * i >= v.r ? 'Al principio los intereses cubren todo el retiro.' : `Cada mes el interés cubre cerca de ${n(v.m * i / v.r * 100, 0)}% de lo que sacás.`, { f: 'num', u: 'años' }); },
    claves: [/cuanto.*dura.*ahorro|vivir de.*(ahorro|interes)/], desdeTexto: h => ({ m: h.montos[0], r: h.montos[1] })
  });

  J({
    id: 'descuentos-tercera-edad', prioridad: 9, titulo: 'Descuentos de la tercera y la cuarta edad', tituloCorto: 'Descuentos por edad', corto: '25% o 35% en luz, agua, teléfono y más.',
    desc: 'Calculá cuánto ahorra por mes una persona de la tercera o la cuarta edad en luz, agua, teléfono, cable e impuesto de la casa.',
    fuentes: [F_EDAD, { t: 'Decreto 45-2025', url: 'https://tsc.gob.hn/web/leyes/Decreto-45-2025.pdf' }], ayuda: 'La ley da 25% a la tercera edad y 35% a la cuarta en luz, agua, teléfono, internet, impuesto de bienes inmuebles y salida del aeropuerto. En televisión por cable es 30% y 40%. El recibo tiene que estar a nombre de la persona y ser de la casa donde vive. En la casa, el descuento llega hasta un valor de tres millones de lempiras.',
    campos: [op('e', 'Grupo', '25', [['25', 'Tercera edad'], ['35', 'Cuarta edad']]), din('l', 'Luz por mes', 1200), din('a', 'Agua por mes', 250), din('t', 'Teléfono e internet por mes', 900), din('c', 'Cable por mes', 450), din('b', 'Bienes inmuebles por año', 2400)],
    calcular(v) { const p = +v.e, q = p + 5, L = [['Luz', v.l, p], ['Agua', v.a, p], ['Teléfono e internet', v.t, p], ['Cable', v.c, q], ['Bienes inmuebles, por mes', pos(v.b) / 12, p]].map(([l, m, k]) => [l, pos(m) * k / 100]).filter(x => x[1]), t = L.reduce((a, b) => a + b[1], 0); if (!t) return error('Escribí por lo menos un gasto.'); return salida('Ahorra por mes', t, [...L, ['Por año', t * 12]], `Son <strong>${$f(t * 12)}</strong> por año. Si el recibo no trae el descuento, hay que pedirlo con el documento de identidad en cada empresa.`); },
    claves: [/tercera edad|cuarta edad|adulto mayor|descuento.*(edad|jubilad)/], desdeTexto: () => ({})
  });
})();
