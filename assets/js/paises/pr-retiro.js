/* Puerto Rico: Seguro Social, Medicare y ahorro para el retiro */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pr.util;
  const { $f, n, D, F, entero, pos, contribucion, parse, fecha, dias, pago, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'jubilacion' }, d));
  /* Edad de retiro completo, en meses */
  const plena = y => y >= 1960 ? 804 : y >= 1955 ? 792 + (y - 1954) * 2 : 792;
  /* Beneficio a la edad plena según el sueldo promedio ajustado de los mejores 35 años */
  const pia = a => Math.floor((Math.min(a, D.curva[0]) * 0.9 + pos(Math.min(a, D.curva[1]) - D.curva[0]) * 0.32 + pos(a - D.curva[1]) * 0.15) * 10) / 10;
  /* Multiplicador por pedirlo antes (5/9% y 5/12% por mes) o después (2/3% por mes hasta los 70) */
  const factor = (m, p) => m >= p ? 1 + (Math.min(m, 840) - p) * 2 / 300 : 1 - Math.min(36, p - m) * 5 / 900 - pos(p - m - 36) * 5 / 1200;
  const edades = m => `${Math.floor(m / 12)} años${m % 12 ? ` y ${m % 12} meses` : ''}`;
  const EDADES = [62, 63, 64, 65, 66, 67, 68, 69, 70].map(e => [String(e), `${e} años`]);
  const crecer = (ini, ap, r, k) => { const i = Math.pow(1 + r / 100, 1 / 12) - 1, f = Math.pow(1 + i, k); return ini * f + (i ? ap * (f - 1) / i : ap * k); };
  const NACI = num('b', 'Año en que naciste', 1966);

  T({
    id: 'seguro-social', prioridad: 11, titulo: 'Calculadora de Seguro Social en Puerto Rico', tituloCorto: 'Seguro Social', corto: 'Estima tu cheque según tu sueldo y tu edad.',
    desc: 'Estima cuánto recibirías del Seguro Social según tu sueldo promedio, tus años de trabajo y la edad en que lo pidas.',
    fuentes: [F.curva, F.ssa], ayuda: `El Seguro Social promedia tus 35 mejores años: si trabajaste menos, los que faltan cuentan como cero. Sobre ese promedio mensual paga 90% de los primeros ${$f(D.curva[0])}, 32% hasta ${$f(D.curva[1])} y 15% del resto (cifras de 2027). Aquí usas un sueldo promedio en dinero de hoy: el monto exacto está en tu cuenta de ssa.gov.`,
    campos: [din('s', 'Sueldo promedio por año, en dinero de hoy', 28000), num('y', 'Años que habrás trabajado', 35, 'años'), NACI, op('e', 'Edad en que lo pides', '67', EDADES)],
    calcular(v) { if (!(v.s > 0 && v.y > 0)) return error('Completa el sueldo y los años.'); if (v.y < 10) return error('Hacen falta 40 créditos, que son unos 10 años de trabajo.'); if (!(v.b > 1930 && v.b < 2015)) return error('Revisa el año en que naciste.'); const a = Math.min(v.s, D.topeSS) * Math.min(35, v.y) / 35 / 12, p = plena(v.b), B = pia(a), f = factor(v.e * 12, p), x = B * f; return salida('Recibirías por mes', x, [['A tu edad de retiro completo', B], ['Edad de retiro completo', edades(p), 'texto'], ['Cambia por la edad', (f - 1) * 100, 'pct'], ['Promedio mensual de tus 35 años', a], ['Por año', x * 12]], [`A los ${v.e} años recibirías cerca de <strong>${$f(x)}</strong> por mes, en dinero de hoy: ${n(x * 1200 / v.s, 0)}% de tu sueldo.`, v.y < 35 ? `Cada año más de trabajo reemplaza un cero en tu promedio. Te faltan ${n(35 - v.y)} para completar los 35.` : '']); },
    claves: [/seguro social|pension|cuanto.*(retiro|jubil)/], desdeTexto: h => ({ s: h.montos[0] && (h.montos[0] < 12000 ? h.montos[0] * 12 : h.montos[0]), y: h.anios })
  });

  T({
    id: 'a-que-edad-retirarme', prioridad: 13, titulo: '¿Conviene pedir el Seguro Social a los 62, 67 o 70?', tituloCorto: '¿A qué edad pedirlo?', corto: 'Compara lo que cobras en total.',
    desc: 'Compara cuánto cobrarías por mes y en total si pides el Seguro Social antes o después.',
    fuentes: [F.ssa, F.ssGuia], ayuda: 'Pedirlo a los 62 lo baja para siempre, hasta 30%. Cada año que esperas después de tu edad de retiro completo lo sube 8%, hasta los 70. No sumamos los aumentos anuales, que se aplican igual en todos los casos.',
    campos: [din('p', 'Beneficio a tu edad completa', 1400, 'Está en tu cuenta de ssa.gov.'), NACI, num('v', '¿Hasta qué edad quieres hacer la cuenta?', 85, 'años')],
    calcular(v) { if (!(v.p > 0 && v.v > 62)) return error('Completa el beneficio y la edad.'); const m = plena(v.b), t = EDADES.map(([e, l]) => ({ id: e, l, x: v.p * factor(e * 12, m), v: v.p * factor(e * 12, m) * pos(v.v - e) * 12 })), g = t.slice().sort((a, b) => b.v - a.v)[0], a = t[0], z = t[8], eq = 70 + a.x * 96 / (z.x - a.x) / 12; return salida('Cobras más en total pidiéndolo a los', +g.id, [['Por mes a los 62', a.x], ['Por mes a tu edad completa', v.p], ['Por mes a los 70', z.x], ['Esperar de 62 a 70 se paga a los', eq, 'num', 'años']], `Si vives hasta los ${n(v.v)}, pedirlo a los <strong>${g.id}</strong> deja el total más alto. Si necesitas el dinero o tienes mala salud, puede convenir antes.`, { f: 'entero', u: 'años', ranking: { titulo: `Total cobrado hasta los ${n(v.v)}`, filas: t.map(x => ({ id: x.id, l: x.l, v: x.v })).sort((a, b) => b.v - a.v), actual: g.id, nota: 'Sin contar los aumentos de cada año.' } }); },
    claves: [/(62|67|70).*(retir|jubil|seguro)|que edad.*(retir|jubil|seguro)|conviene.*retir/], desdeTexto: h => ({ p: h.montos.find(x => x > 100 && x < 6000) })
  });

  T({
    id: 'cuando-me-retiro', prioridad: 12, titulo: '¿Cuándo llego a mi edad de retiro completo?', tituloCorto: '¿Cuándo me retiro?', corto: 'Tus fechas de 62, completo y 70.',
    desc: 'Con tu fecha de nacimiento, mira cuándo puedes pedir el Seguro Social, Medicare y tu retiro completo.',
    fuentes: [F.ssGuia, F.ssa], ayuda: 'La edad de retiro completo es 67 años para quienes nacieron en 1960 o después, y entre 66 y 67 para quienes nacieron de 1955 a 1959. Medicare empieza a los 65, aunque no te hayas retirado.',
    campos: [dt('a', 'Fecha de nacimiento', '1966-08-20')],
    calcular(v) { const a = parse(v.a); if (!a || a.getFullYear() < 1935) return error('Revisa la fecha de nacimiento.'); const f = m => new Date(a.getFullYear(), a.getMonth() + m, a.getDate()), p = plena(a.getFullYear()), hoy = new Date(2027, 0, 1), x = f(p); return salida('Tu retiro completo', fecha(x), [['Edad de retiro completo', edades(p), 'texto'], ['Lo puedes pedir desde (62)', fecha(f(744)), 'texto'], ['Medicare (65)', fecha(f(780)), 'texto'], ['Beneficio máximo (70)', fecha(f(840)), 'texto'], x > hoy && ['Años que faltan desde 2027', dias(hoy, x) / 365.25, 'num']], `Cumples tu edad de retiro completo el <strong>${fecha(x)}</strong>. Puedes solicitarlo hasta cuatro meses antes.`, { f: 'texto' }); },
    claves: [/cuando.*(retir|jubil)|edad de retiro/], desdeTexto: () => ({})
  });

  T({
    id: 'trabajar-y-cobrar', prioridad: 14, titulo: 'Trabajar y cobrar Seguro Social a la vez', tituloCorto: 'Trabajar y cobrar', corto: 'Cuánto te retienen si pasas el límite.',
    desc: 'Calcula cuánto te retiene el Seguro Social en 2027 si sigues trabajando antes de tu edad de retiro completo.',
    fuentes: [F.ssa], ayuda: `En 2027, antes de tu edad de retiro completo te retienen $1 por cada $2 que ganes sobre ${$f(D.topeTrabajo)}. En el año en que la cumples, $1 por cada $3 sobre ${$f(D.topeTrabajoAnio)}, contando solo los meses anteriores. Después no hay límite. Lo retenido no se pierde: te suben el beneficio más adelante.`,
    campos: [din('b', 'Beneficio por mes', 1200), din('s', 'Vas a ganar trabajando en el año', 32000), op('q', 'En 2027', 'a', [['a', 'Todavía no llego a mi edad completa'], ['b', 'La cumplo este año'], ['c', 'Ya la cumplí']])],
    calcular(v) { if (!(v.b > 0)) return error('Escribe tu beneficio.'); const s = pos(v.s), r = v.q === 'a' ? pos(s - D.topeTrabajo) / 2 : v.q === 'b' ? pos(s - D.topeTrabajoAnio) / 3 : 0, x = Math.min(r, v.b * 12); return salida('Te retienen en el año', x, [['Beneficio del año', v.b * 12], ['Cobras de Seguro Social', v.b * 12 - x], ['Sueldo más beneficio', s + v.b * 12 - x], x && ['Cheques que no llegan, cerca de', x / v.b, 'num']], x ? `Te retienen <strong>${$f(x)}</strong>. Aun así entre las dos cosas tienes ${$f(s + v.b * 12 - x)}.` : 'Puedes trabajar sin que te quiten nada.'); },
    claves: [/trabaj.*(retirad|cobr.*seguro|pension)|seguir trabajando/], desdeTexto: h => ({ s: h.montos.find(x => x > 5000), b: h.montos.find(x => x <= 5000) })
  });

  T({
    id: 'aumento-seguro-social', prioridad: 13, titulo: 'Aumento del Seguro Social en 2027', tituloCorto: 'Aumento 2027', corto: `Sube ${n(D.cola)}%: cuánto te llega.`,
    desc: 'Calcula tu cheque del Seguro Social de 2027 con el aumento del año y el descuento de la Parte B de Medicare.',
    fuentes: [F.ssa], ayuda: `El ajuste por costo de vida de 2027 es de ${n(D.cola)}% y empieza con el pago de enero. Si tienes la Parte B de Medicare, su prima básica es de ${$f(D.parteB)} por mes y sale del mismo cheque.`,
    campos: [din('b', 'Beneficio bruto en 2026', 1100), siNo('m', '¿Te descuentan la Parte B?', 'si'), din('p', 'Prima de la Parte B en 2026', 202.9)],
    calcular(v) { if (!(v.b > 0)) return error('Escribe tu beneficio.'); const x = Math.floor(v.b * (1 + D.cola / 100) * 10) / 10, m = v.m === 'si', a = v.b - (m ? pos(v.p) : 0), c = x - (m ? D.parteB : 0); return salida('Te llega por mes en 2027', c, [['Beneficio nuevo, antes de Medicare', x], ['Aumento bruto', x - v.b], m && ['Prima de la Parte B', D.parteB], ['Aumento que ves en la cuenta', c - a]], `Tu cheque sube <strong>${$f(c - a)}</strong> por mes. La inflación en Puerto Rico fue de ${n(D.inflacion)}%, así que ${D.cola >= D.inflacion ? 'alcanza a cubrirla' : 'no la cubre del todo'}.`); },
    claves: [/aumento.*seguro social|cola|seguro social.*2027/], desdeTexto: h => ({ b: h.montos.find(x => x < 6000 && x !== 2027) })
  });

  T({
    id: 'creditos-seguro-social', prioridad: 17, titulo: 'Créditos del Seguro Social: cuántos te faltan', tituloCorto: 'Créditos', corto: 'Necesitas 40 para el retiro.',
    desc: 'Calcula cuántos créditos ganas por año y cuánto te falta para llegar a los 40 que pide el retiro.',
    fuentes: [F.ssa, F.ssGuia], ayuda: `En 2027 cada ${$f(D.credito)} de sueldo declarado te da un crédito, con un máximo de cuatro por año. El trabajo sin declarar no suma.`,
    campos: [num('c', 'Créditos que ya tienes', 22), din('s', 'Sueldo declarado por año', 15000)],
    calcular(v) { const k = Math.min(4, entero(pos(v.s) / D.credito)), f = pos(40 - entero(v.c)); if (!f) return salida('Créditos que te faltan', 0, [], 'Ya tienes los 40. No se pierden, aunque dejes de trabajar.', { f: 'entero' }); if (!k) return error(`Con ese sueldo no ganas ningún crédito: hacen falta ${$f(D.credito)}.`); return salida('Créditos que te faltan', f, [['Ganas por año', k, 'num'], ['Tardas', f / k, 'num', 'años'], ['Sueldo para sacar los cuatro', D.credito * 4]], `Te faltan <strong>${f}</strong>: unos ${n(Math.ceil(f / k))} años a este ritmo.`, { f: 'entero' }); },
    claves: [/creditos.*(seguro|retiro)|40 creditos|trimestres/], desdeTexto: h => ({ s: h.montos.find(x => x > 100) })
  });

  T({
    id: 'seguro-social-conyuge', prioridad: 17, titulo: 'Seguro Social del cónyuge', tituloCorto: 'Beneficio de cónyuge', corto: 'Hasta la mitad de lo que le toca a tu pareja.',
    desc: 'Calcula si te conviene cobrar por tu propio trabajo o por el de tu esposo o esposa.',
    fuentes: [F.ssGuia, F.ssa], ayuda: 'Por el trabajo de tu pareja puedes cobrar hasta la mitad de su beneficio a la edad completa. Si lo pides antes de tu propia edad completa, baja. El Seguro Social te paga el mayor de los dos, no la suma. Tu pareja tiene que haber pedido el suyo. Si enviudas, la regla es otra y puede llegar al 100%.',
    campos: [din('p', 'Beneficio completo de tu pareja', 1800), din('m', 'Tu propio beneficio completo', 500), num('b', 'Año en que naciste', 1964), op('e', 'Edad en que lo pides', '67', EDADES.slice(0, 6))],
    calcular(v) { if (!(v.p > 0)) return error('Escribe el beneficio de tu pareja.'); const p = plena(v.b), a = pos(p - v.e * 12), fc = 1 - Math.min(36, a) * 25 / 3600 - pos(a - 36) * 5 / 1200, propio = pos(v.m) * factor(v.e * 12, p), extra = pos(v.p / 2 - pos(v.m)) * fc, t = propio + extra; return salida('Recibirías por mes', t, [['Por tu trabajo', propio], ['Complemento de cónyuge', extra], ['Entre los dos', t + v.p]], extra ? `Cobras <strong>${$f(t)}</strong>: tu beneficio más un complemento de ${$f(extra)}.` : 'Tu propio beneficio ya es mayor que la mitad del de tu pareja: no hay complemento.'); },
    claves: [/(conyuge|espos[ao]|pareja).*(seguro social|retiro)|seguro social.*(conyuge|espos|pareja)/], desdeTexto: h => ({ p: h.montos[0], m: h.montos[1] })
  });

  T({
    id: 'medicare-parte-b', prioridad: 15, titulo: 'Medicare Parte B: prima y multa por tardanza', tituloCorto: 'Medicare Parte B', corto: 'En Puerto Rico no es automática.',
    desc: 'Calcula la prima de la Parte B de Medicare en 2027 y la multa si te inscribes tarde.',
    fuentes: [F.ssa, { t: 'Medicare: multa por inscribirse tarde en la Parte B', url: 'https://www.medicare.gov/basics/costs/medicare-costs/avoid-penalties' }], ayuda: `En Puerto Rico la Parte B no llega sola a los 65: tienes que pedirla. Si no lo haces a tiempo y no tenías plan de un patrono activo, la prima sube 10% por cada 12 meses completos de atraso, para siempre. La prima básica de 2027 es de ${$f(D.parteB)}.`,
    campos: [num('m', 'Meses de atraso', 26, 'meses', 'Desde que terminó tu período inicial, tres meses después de cumplir 65.')],
    calcular(v) { const k = entero(pos(v.m) / 12), x = D.parteB * k * 0.1, t = Math.round((D.parteB + x) * 10) / 10; return salida('Prima por mes', t, [['Prima básica', D.parteB], ['Multa', x], ['Por año', t * 12], ['Multa en 10 años', x * 120]], k ? `Por ${k} año${k > 1 ? 's' : ''} de atraso pagas <strong>${n(k * 10)}%</strong> más mientras tengas la Parte B.` : 'Sin 12 meses completos de atraso no hay multa.'); },
    claves: [/medicare|parte b/], desdeTexto: h => ({ m: h.meses })
  });

  T({
    id: 'cuenta-ira', prioridad: 14, titulo: 'Cuenta IRA: cuánto te ahorras en la planilla', tituloCorto: 'Cuenta IRA', corto: 'Baja la contribución y guarda para el retiro.',
    desc: 'Calcula cuánto baja tu contribución si aportas a una cuenta IRA de Puerto Rico y cuánto juntas para el retiro.',
    fuentes: [F.planilla, F.deducciones], ayuda: 'Las instrucciones de Hacienda para 2025 permiten deducir hasta 7,000 dólares por persona y 14,000 si rinden juntos, y nunca más que tu ingreso por trabajo. Hay tiempo hasta la fecha de la planilla. Sacar el dinero antes de los 60 tiene una penalidad, salvo casos como la compra de tu primera casa.',
    campos: [din('n', 'Ingreso neto tributable', 30000, 'Lo que queda después de exenciones y deducciones.'), din('a', 'Aportación del año', 3000), op('c', 'Planilla', 's', U.MODOS), num('y', 'Años hasta el retiro', 20, 'años'), pct('r', 'Rendimiento por año', 4)],
    calcular(v) { if (!(v.n > 0 && v.a > 0)) return error('Completa el ingreso y la aportación.'); const a = Math.min(v.a, v.c === 'c' ? 14000 : 7000, v.n), x = contribucion(v.n, v.n).x - contribucion(v.n - a, v.n).x, f = a * (v.r ? ((1 + v.r / 100) ** v.y - 1) / (v.r / 100) : v.y); return salida('Te ahorras en la planilla', x, [['Aportación deducible', a], ['Te cuesta de verdad', a - x], ['Juntas si lo haces cada año', f]], [`Aportar ${$f(a)} baja tu contribución en <strong>${$f(x)}</strong>.`, a < v.a ? 'Pasaste el límite: solo cuenta hasta ese tope.' : '']); },
    claves: [/\bira\b|cuenta de retiro/], desdeTexto: h => ({ a: primero(h) })
  });

  T({
    id: 'ahorro-para-retiro', prioridad: 15, titulo: 'Cuánto ahorrar para tu retiro', tituloCorto: 'Ahorro para el retiro', corto: 'Cubre lo que no paga el Seguro Social.',
    desc: 'Calcula cuánto guardar cada mes para completar tu Seguro Social cuando te retires.',
    fuentes: [F.ssa], ayuda: 'Calculamos el dinero que hace falta para cubrir la diferencia hasta la edad que digas, y cuánto guardar por mes para juntarlo. Usa un rendimiento por encima de la inflación, para ver todo en dinero de hoy.',
    campos: [din('g', 'Gastos por mes en el retiro', 1900), din('s', 'Seguro Social esperado', 1300), num('y', 'Años que faltan', 20, 'años'), num('d', 'Años que quieres cubrir', 22, 'años'), pct('r', 'Rendimiento sobre la inflación', 3), din('m', 'Ya tienes ahorrado', 5000)],
    calcular(v) { if (!(v.g > 0 && v.y > 0 && v.d > 0)) return error('Completa los gastos y los años.'); const f = pos(v.g - pos(v.s)), i = Math.pow(1 + pos(v.r) / 100, 1 / 12) - 1, N = v.d * 12, k = v.y * 12, meta = i ? f * (1 - Math.pow(1 + i, -N)) / i : f * N, falta = pos(meta - crecer(pos(v.m), 0, pos(v.r), k)), x = falta / (i ? (Math.pow(1 + i, k) - 1) / i : k); return salida('Guarda por mes', x, [['Te falta cubrir por mes', f], ['Necesitas juntar', meta], ['Aportas en total', x * k]], f ? `Para cubrir ${$f(f)} por mes durante ${n(v.d)} años necesitas <strong>${$f(meta)}</strong> al retirarte.` : 'El Seguro Social ya cubre los gastos que pusiste.'); },
    claves: [/(ahorr|guardar).*(retiro|jubil)/], desdeTexto: h => ({ g: primero(h), y: h.anios })
  });

  T({
    id: 'cuanto-dura-mi-ahorro', prioridad: 16, titulo: 'Cuánto te dura el ahorro del retiro', tituloCorto: 'Cuánto dura mi ahorro', corto: 'Según lo que sacas cada mes.',
    desc: 'Calcula hasta cuándo te alcanza tu ahorro si sacas una cantidad fija cada mes.',
    fuentes: [F.inflacion], ayuda: 'Sacamos el monto cada mes, sumamos el rendimiento y subimos el retiro una vez al año con la inflación.',
    campos: [din('m', 'Ahorro que tienes', 90000), din('x', 'Vas a sacar por mes', 700), pct('r', 'Rendimiento por año', 4), pct('i', 'Inflación por año', 2.5)],
    calcular(v) { if (!(v.m > 0 && v.x > 0)) return error('Completa el ahorro y el retiro.'); let s = v.m, x = v.x, k = 0, t = 0; const i = Math.pow(1 + pos(v.r) / 100, 1 / 12) - 1; while (s > 0 && k < 720) { if (k && k % 12 === 0) x *= 1 + pos(v.i) / 100; const q = Math.min(s, x); s = (s - q) * (1 + i); t += q; k++; } return salida('Te dura', k >= 720 ? 'Más de 60 años' : `${Math.floor(k / 12)} años${k % 12 ? ` y ${k % 12} meses` : ''}`, [['Sacas en total', t], ['Retiro del último año', x]], k >= 720 ? 'A este ritmo el ahorro no se acaba.' : `Sacando ${$f(v.x)} por mes te alcanza para <strong>${n(k / 12, 1)} años</strong>.`, { f: 'texto' }); },
    claves: [/(dura|alcanza).*(ahorro|dinero|retiro)/], desdeTexto: h => ({ m: h.montos[0], x: h.montos[1] })
  });
})();
