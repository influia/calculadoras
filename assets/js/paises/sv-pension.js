/* El Salvador: AFP y pensiones. La reforma prevista para 2027 puede cambiar todo este archivo */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.sv.util;
  const { $f, n, D, F, entero, pos, planilla, pago, parse, fecha, dias, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'jubilacion' }, d));
  const REFORMA = 'El Gobierno anunció una reforma de pensiones para 2027: estas reglas son las vigentes en diciembre de 2026.';
  const limites = x => Math.min(D.pensionMax, Math.max(D.pensionMin, x));
  /* Saldo de la cuenta: 9% del salario cada mes, con rentabilidad anual r */
  const crecer = (ini, ap, r, k) => { const i = Math.pow(1 + r / 100, 1 / 12) - 1, f = Math.pow(1 + i, k); return ini * f + (i ? ap * (f - 1) / i : ap * k); };
  /* 240 mensualidades y 20 pagos navideños: 13 pagos por año durante 20 años */
  const deSaldo = (s, r) => pago(s, Math.pow(1 + r / 100, 1 / 12) - 1, 240) * 12 / 13;

  T({
    id: 'cuando-me-jubilo', prioridad: 9, titulo: '¿Cuándo me puedo jubilar en El Salvador?', tituloCorto: '¿Cuándo me jubilo?', corto: 'Edad y 25 años cotizados.',
    desc: 'Calcula la fecha en que cumples la edad y los 25 años de cotización para la pensión por vejez.',
    fuentes: [F.pension, F.crecer], ayuda: `Se piden 60 años a los hombres y 55 a las mujeres, y 25 años cotizados, seguidos o no. La fecha es la más lejana de las dos. ${REFORMA}`,
    campos: [dt('a', 'Fecha de nacimiento', '1980-05-10'), op('q', 'Sexo en el DUI', 'm', [['m', 'Mujer'], ['h', 'Hombre']]), num('y', 'Años cotizados hasta hoy', 14, 'años'), dt('h', 'Contando desde', '2027-01-01')],
    calcular(v) { const a = parse(v.a), h = parse(v.h); if (!a || !h || a >= h) return error('Revisa las fechas.'); const e = v.q === 'h' ? 60 : 55, d = new Date(a.getFullYear() + e, a.getMonth(), a.getDate()), f = pos(25 - pos(v.y)), c = new Date(h.getFullYear(), h.getMonth() + Math.ceil(f * 12), h.getDate()), x = d > c ? d : c, z = x > h ? x : h; return salida('Podrías pedirla desde', z <= h ? 'Ya puedes' : fecha(z), [[`Cumples ${e} años el`, fecha(d), 'texto'], ['Años de cotización que faltan', f, 'num'], ['Completas los 25 años', f ? fecha(c) : 'Ya los tienes', 'texto'], z > h && ['Años que faltan', dias(h, z) / 365.25, 'num']], [z <= h ? 'Ya cumples la edad y el tiempo: pide tu historial laboral para iniciar el trámite.' : `Te falta hasta el <strong>${fecha(z)}</strong>, si cotizas sin cortes.`, c > d && f ? 'Lo que te demora es el tiempo cotizado, no la edad.' : ''], { f: 'texto' }); },
    claves: [/cuando.*(jubil|pension|retir)|edad.*(jubil|pension)|jubilar/], desdeTexto: h => ({ y: h.anios, q: /hombre/.test(h.texto) ? 'h' : undefined })
  });

  T({
    id: 'pension-afp', prioridad: 11, titulo: 'Calculadora de pensión de la AFP', tituloCorto: 'Pensión de la AFP', corto: 'Según tu salario y tus años.',
    desc: 'Estima tu pensión por vejez en el Sistema de Ahorro para Pensiones a partir del saldo de tu cuenta.',
    fuentes: [F.pensionF, F.pension, F.simulador], ayuda: `Es para quienes solo cotizaron en una AFP. Proyecta tu saldo con el aporte de 9% del salario, lo reparte en 20 años con un pago extra cada diciembre y suma 30%. Si cumples edad y 25 años, no baja de ${$f(D.pensionMin)} ni pasa de ${$f(D.pensionMax)}. Es una estimación: el ISP y tu AFP tienen un simulador con tu historial. ${REFORMA}`,
    campos: [din('m', 'Saldo de tu cuenta hoy', 8000), din('s', 'Salario por mes', 700), num('y', 'Años que te faltan para retirarte', 20, 'años'), num('c', 'Años cotizados hasta hoy', 10, 'años'), pct('r', 'Rentabilidad por año', 3)],
    calcular(v) { if (!(v.s > 0 && v.y >= 0)) return error('Completa el salario y los años.'); const r = pos(v.r), x = crecer(pos(v.m), v.s * 0.09, r, v.y * 12), b = deSaldo(x, r) * 1.3, ok = pos(v.c) + v.y >= 25, p = ok ? limites(b) : b; return salida('Pensión estimada por mes', ok ? p : 0, [['Saldo al retirarte', x], ['La cuenta daría', b], ['Años cotizados al final', pos(v.c) + v.y, 'num'], ok && ['Parte de tu salario', p / v.s * 100, 'pct']], ok ? [`Recibirías cerca de <strong>${$f(p)}</strong> por mes, en dinero de hoy si la rentabilidad que pones es sobre la inflación.`, b < D.pensionMin ? 'Tu cuenta no llega, pero al cumplir los requisitos se completa hasta la pensión mínima.' : ''] : 'Con menos de 25 años cotizados no se cumple el requisito de la pensión por vejez. Consulta en tu AFP qué beneficio te corresponde.'); },
    claves: [/pension.*afp|cuanto.*(pension|jubil)|calcular.*pension|\bpension\b/], desdeTexto: h => ({ s: primero(h), c: h.anios })
  });

  T({
    id: 'pension-sistema-publico', prioridad: 16, titulo: 'Pensión de optados e INPEP o ISSS', tituloCorto: 'Pensión de optados', corto: 'Un porcentaje de tu salario promedio.',
    desc: 'Estima la pensión por vejez de quienes venían del sistema público, con la fórmula por años cotizados.',
    fuentes: [F.pensionF, F.pension], ayuda: `Se usa el promedio de los últimos 120 meses cotizados. Optados: 35% por los primeros 10 años y 1% por cada año más, con techo de 55% y una base de hasta 2,000 dólares. Sistema público: 30% por los primeros 3 años y 1.75% por cada año más. A eso se suma 30%. El mínimo es ${$f(D.pensionMin)} y el máximo ${$f(D.pensionMax)}. ${REFORMA}`,
    campos: [din('s', 'Salario promedio de los últimos 10 años', 700), num('y', 'Años cotizados', 30, 'años'), op('q', 'Grupo', 'o', [['o', 'Optado: pasó a una AFP'], ['p', 'Sistema público: INPEP o ISSS']])],
    calcular(v) { if (!(v.s > 0 && v.y > 0)) return error('Completa el salario y los años.'); if (v.y < 25) return error('Para la pensión por vejez se piden 25 años cotizados.'); const o = v.q === 'o', t = o ? Math.min(55, 35 + v.y - 10) : 30 + (v.y - 3) * 1.75, b = (o ? Math.min(2000, v.s) : v.s) * t / 100, p = limites(b * 1.3); return salida('Pensión estimada por mes', p, [['Porcentaje por tus años', t, 'pct'], ['Pensión base', b], ['Aumento de 30%', b * 0.3], ['Con el pago de diciembre, al año', p * 13]], `Recibirías cerca de <strong>${$f(p)}</strong> por mes.`); },
    claves: [/optad|inpep|sistema (publico|de pensiones publico)/], desdeTexto: h => ({ s: primero(h), y: h.anios })
  });

  T({
    id: 'ahorro-en-afp', prioridad: 12, titulo: 'Cuánto juntas en tu AFP', tituloCorto: 'Ahorro en la AFP', corto: 'Proyecta el saldo de tu cuenta.',
    desc: 'Proyecta el saldo de tu cuenta individual según tu salario, los años que faltan y la rentabilidad.',
    fuentes: [F.pension], ayuda: 'De cada 100 dólares de salario, 9 van a tu cuenta. La rentabilidad cambia cada mes: prueba con más y con menos. Si quieres ver el resultado en dinero de hoy, pon la rentabilidad que queda después de la inflación.',
    campos: [din('m', 'Saldo de tu cuenta hoy', 5000), din('s', 'Salario por mes', 700), num('y', 'Años', 20, 'años'), pct('r', 'Rentabilidad por año', 3)],
    calcular(v) { if (!(v.s > 0 && v.y > 0)) return error('Completa el salario y los años.'); const k = v.y * 12, x = crecer(pos(v.m), v.s * 0.09, pos(v.r), k), a = v.s * 0.09 * k, g = x - a - pos(v.m); return salida('Tendrías en tu cuenta', x, [['Entra cada mes', v.s * 0.09], ['Aportes del período', a], ['Ganancia', g], ['Con un punto más de rentabilidad', crecer(pos(v.m), v.s * 0.09, pos(v.r) + 1, k)]], `En ${n(v.y)} años juntarías <strong>${$f(x)}</strong>.`, { barra: [['Saldo actual', pos(v.m), COR.a], ['Aportes', a, COR.d], ['Ganancia', g, COR.c]] }); },
    claves: [/(ahorro|saldo|junto|cuenta).*afp|afp.*(ahorro|saldo|cuenta)/], desdeTexto: h => ({ s: primero(h), y: h.anios })
  });

  T({
    id: 'aporte-afp', prioridad: 15, titulo: 'A dónde va tu aporte de AFP', tituloCorto: 'Aporte a la AFP', corto: 'Del 16%, 9% es para tu cuenta.',
    desc: 'Mira cuánto se aporta cada mes por ti y cómo se reparte entre tu cuenta, la garantía común y la comisión.',
    fuentes: [F.pension, F.descuentos], ayuda: 'En total se aporta 16% de tu salario: 7.25% lo pones tú y 8.75% la empresa. De ahí, 9% va a tu cuenta individual, 6% a la Cuenta de Garantía Solidaria, que paga las pensiones mínimas y las largas, y 1% a la comisión y el seguro. No hay salario máximo para cotizar.',
    campos: [din('s', 'Salario por mes', 700)],
    calcular(v) { if (!(v.s > 0)) return error('Escribe tu salario.'); const s = v.s / 100; return salida('Se aporta por mes', s * 16, [['Lo pones tú (7.25%)', s * 7.25], ['Lo pone la empresa (8.75%)', s * 8.75], ['Va a tu cuenta (9%)', s * 9], ['Garantía Solidaria (6%)', s * 6], ['Comisión y seguro (1%)', s], ['A tu cuenta en un año', s * 108]], `De ${$f(s * 16)}, <strong>${$f(s * 9)}</strong> entran en tu cuenta.`, { barra: [['Tu cuenta', s * 9, COR.a], ['Garantía Solidaria', s * 6, COR.d], ['Comisión y seguro', s, COR.b]] }); },
    claves: [/aporte|cotiza.*afp/], desdeTexto: h => ({ s: primero(h) })
  });

  T({
    id: 'pensionado-que-trabaja', prioridad: 17, titulo: 'Pensionado que sigue trabajando', tituloCorto: 'Pensionado que trabaja', corto: 'Sigues cotizando y te devuelven una parte.',
    desc: 'Calcula cuánto recibes sumando pensión y salario, y cuánto te devuelven al año de lo cotizado.',
    fuentes: [F.pension, F.crecer, F.descuentos], ayuda: 'Un pensionado puede trabajar y cobrar su pensión. Del salario se siguen descontando AFP, ISSS y renta. Lo que entra en tu cuenta individual, 9% del salario, se te devuelve una vez por año.',
    campos: [din('p', 'Pensión por mes', 450), din('s', 'Salario por mes', 500)],
    calcular(v) { if (!(v.p > 0 && v.s > 0)) return error('Completa la pensión y el salario.'); const l = planilla(v.s).neto; return salida('Recibes por mes', v.p + l, [['Pensión', v.p], ['Salario después de descuentos', l], ['Devolución aproximada al año', v.s * 0.09 * 12]], `Entre pensión y salario recibes <strong>${$f(v.p + l)}</strong> por mes.`); },
    claves: [/pensionad.*trabaj|trabaj.*pensionad/], desdeTexto: h => ({ p: h.montos[0], s: h.montos[1] })
  });

  T({
    id: 'jubilarse-mas-tarde', prioridad: 18, titulo: '¿Conviene esperar para jubilarse?', tituloCorto: 'Esperar para jubilarse', corto: 'Cuánto sube tu pensión con más años.',
    desc: 'Compara retirarte ahora o seguir unos años más, y mira cuánto tardas en recuperar lo que dejas de cobrar.',
    fuentes: [F.pensionF, F.pension], ayuda: 'Usa la cuenta de la AFP: más años suman aportes y ganancia. Mientras esperas no cobras pensión. El punto de equilibrio es el tiempo que tarda la pensión más alta en compensar eso. No descuenta que, si sigues trabajando, también ganas tu salario.',
    campos: [din('m', 'Saldo de tu cuenta hoy', 60000), din('s', 'Salario por mes', 900), num('y', 'Años que esperarías', 3, 'años'), pct('r', 'Rentabilidad por año', 3)],
    calcular(v) { if (!(v.m > 0 && v.y > 0)) return error('Completa el saldo y los años.'); const r = pos(v.r), a = limites(deSaldo(v.m, r) * 1.3), b = limites(deSaldo(crecer(v.m, pos(v.s) * 0.09, r, v.y * 12), r) * 1.3), d = b - a, e = a * v.y; return salida('Tu pensión sube', d, [['Pensión si te retiras ahora', a], ['Pensión si esperas', b], ['Pensiones que dejas de cobrar', e * 13], d > 0.005 && ['Las recuperas en', e / d, 'num', 'años']], d > 0.005 ? `Esperar ${n(v.y)} años te da <strong>${$f(d)}</strong> más por mes. Tardas ${n(e / d, 0)} años en recuperar lo que no cobraste.` : 'Con esos datos la pensión no cambia: quedas en el mínimo o en el máximo.'); },
    claves: [/(esperar|mas tarde|seguir trabajando).*(jubil|pension)|(jubil|pension).*(esperar|mas tarde)/], desdeTexto: h => ({ m: primero(h), y: h.anios })
  });

  T({
    id: 'ahorro-retiro', prioridad: 17, titulo: 'Cuánto ahorrar aparte para tu retiro', tituloCorto: 'Ahorro para el retiro', corto: 'Para completar lo que no cubre la pensión.',
    desc: 'Calcula cuánto guardar por mes para tener un ingreso extra cuando dejes de trabajar.',
    fuentes: [F.ssf, F.inflacion], ayuda: 'Calcula el dinero que necesitas para sacar esa suma todos los meses durante los años de retiro, y cuánto ahorrar hasta entonces. Pon la rentabilidad por encima de la inflación para que el resultado quede en dinero de hoy.',
    campos: [din('x', 'Ingreso extra que quieres por mes', 200), num('y', 'Años que te faltan', 20, 'años'), num('z', 'Años de retiro', 20, 'años'), pct('r', 'Rentabilidad sobre la inflación', 1)],
    calcular(v) { const k = entero(v.y * 12), z = entero(v.z * 12); if (!(v.x > 0 && k && z)) return error('Completa los datos.'); const i = Math.pow(1 + pos(v.r) / 100, 1 / 12) - 1, m = i ? v.x * (1 - Math.pow(1 + i, -z)) / i : v.x * z, a = i ? m * i / (Math.pow(1 + i, k) - 1) : m / k; return salida('Ahorra por mes', a, [['Fondo que necesitas', m], ['Total que ahorras', a * k], ['Si empiezas 5 años después', k > 60 ? (i ? m * i / (Math.pow(1 + i, k - 60) - 1) : m / (k - 60)) : m]], `Con <strong>${$f(a)}</strong> por mes tendrías ${$f(v.x)} mensuales durante ${n(v.z)} años.`); },
    claves: [/ahorr.*(retiro|vejez|jubil)/], desdeTexto: h => ({ x: primero(h), y: h.anios })
  });
})();
