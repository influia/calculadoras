/* Puerto Rico: planilla, créditos, trabajo por cuenta propia, IVU y contribución al vender o invertir */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pr.util;
  const { $f, n, D, F, entero, pos, porTabla, contribucion, exencion, cheque, cuentaPropia, creditoTrabajo, MODOS, parse, fecha, error, salida, R, din, pct, dt, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'impuestos' }, d));
  const cba = x => { const f = D.cba.slice().reverse().find(([d]) => x > d); return f ? x * f[1] / 100 : 0; };
  const opcional = x => x * D.opcional.find(([h]) => x <= h)[1] / 100;
  const anual = h => h.montos.map(x => x < 9000 && h.mensual ? x * 12 : x)[0];

  T({
    id: 'planilla', prioridad: 12, titulo: 'Calculadora de planilla: contribución o reintegro', tituloCorto: 'Planilla', corto: 'Mira si te devuelven o si debes.',
    desc: 'Estima la contribución sobre ingresos del año, tus créditos y si Hacienda te devuelve dinero.',
    fuentes: [F.tasas, F.deducciones, F.trabajo, F.planilla], ayuda: `Restamos la exención personal (${$f(D.exPersonal)} por persona), ${$f(D.exDependiente)} por dependiente y tus deducciones; aplicamos la tabla y el 92% que se paga con ingreso de hasta ${$f(D.ajuste[0])} (95% si es mayor). El crédito por trabajo usa la tabla de 2025, la última publicada. Es una estimación: tu planilla puede tener otros créditos.`,
    campos: [din('s', 'Sueldo bruto del año', 32000), op('c', 'Estado civil', 's', MODOS), num('h', 'Dependientes', 1), din('d', 'Deducciones: hipoteca, IRA, donativos…', 0), din('r', 'Te retuvieron en el año', 1000, 'Está en tu W-2PR.'), siNo('t', '¿Cumples para el crédito por trabajo?', 'si')],
    calcular(v) { if (!(v.s > 0)) return error('Escribe tu sueldo del año.'); const cas = v.c === 'c', e = exencion(cas, v.h), b = pos(v.s - e - pos(v.d)), k = contribucion(b, v.s), cr = v.t === 'si' ? creditoTrabajo(v.s, v.h, cas) : 0, x = pos(v.r) + cr - k.x; return salida(x >= 0 ? 'Te devuelven cerca de' : 'Debes cerca de', Math.abs(x), [['Ingreso que paga', b], ['Tramo más alto', k.p, 'pct'], ['Contribución del año', k.x], ['Te retuvieron', pos(v.r)], cr && ['Crédito por trabajo', cr]], [`Tu contribución es de <strong>${$f(k.x)}</strong>, ${n(k.x / v.s * 100, 1)}% de tu sueldo.`, x >= 0 ? 'Rinde por SURI para recibir el reintegro más rápido.' : 'Se paga hasta el 15 de abril. Pedir prórroga no extiende el pago.']); },
    claves: [/planilla|reintegro|taxes|contribucion sobre ingresos|hacienda.*(devuelv|debo)/], desdeTexto: h => ({ s: anual(h), h: h.hijos || null, c: h.conyuge ? 'c' : null })
  });

  T({
    id: 'tabla-contributiva', prioridad: 14, titulo: 'Tabla contributiva: cuánto pagas en cada tramo', tituloCorto: 'Tabla contributiva', corto: 'De 0% a 33%, tramo por tramo.',
    desc: 'Mira en qué tramos cae tu ingreso neto y cuánto pagas de contribución en cada uno.',
    fuentes: [F.tasas, { t: 'PuertoRicoGuías: tabla contributiva 2026', url: 'https://puertoricoguias.com/tabla-contributiva-puerto-rico/' }], ayuda: 'Subir de tramo no encarece todo tu ingreso: la tasa nueva se aplica solo a la parte que pasa. El ingreso neto es el que queda después de exenciones y deducciones.',
    campos: [din('b', 'Ingreso neto tributable', 45000), din('g', 'Ingreso bruto del año', 52000)],
    calcular(v) { if (!(v.b > 0)) return error('Escribe el ingreso neto.'); const k = contribucion(v.b, Math.max(v.b, pos(v.g))), t = D.contribucion, bruta = porTabla(v.b, t).x; return salida('Contribución del año', k.x, [...t.map(([d, , p], i) => { const h = t[i + 1] ? t[i + 1][0] : Infinity, m = pos(Math.min(v.b, h) - d); return m && p ? [`${p}% sobre ${$f(m)}`, m * p / 100] : null; }), ['Suma de la tabla', bruta], ['Rebaja del 5% u 8%', bruta - k.x], ['Tasa promedio', k.x / v.b * 100, 'pct']], `Estás en el tramo de <strong>${k.p}%</strong>, pero en promedio pagas ${n(k.x / v.b * 100, 1)}%.`); },
    claves: [/tabla contributiva|tramo|tasa.*contribu/], desdeTexto: h => ({ b: anual(h), g: anual(h) })
  });

  T({
    id: 'credito-por-trabajo', prioridad: 13, titulo: 'Crédito por trabajo (EITC) en Puerto Rico', tituloCorto: 'Crédito por trabajo', corto: 'Hasta $7,774, aunque no debas nada.',
    desc: 'Calcula tu crédito por trabajo de la planilla de Puerto Rico según tu sueldo y tus dependientes.',
    fuentes: [F.trabajo, F.creditos], ayuda: 'Es reembolsable: Hacienda te lo paga aunque no debas contribución. Usamos la tabla del año contributivo 2025; la de 2026 se publica a principios de 2027. Hay requisitos de edad, residencia todo el año y un límite de ingresos por inversiones. Los casados tienen que rendir juntos.',
    campos: [din('s', 'Ingreso por trabajo en el año', 20000), op('h', 'Dependientes que cualifican', '2', [['0', 'Ninguno'], ['1', '1'], ['2', '2'], ['3', '3 o más']]), op('c', 'Planilla', 's', MODOS)],
    calcular(v) { if (!(v.s > 0)) return error('Escribe tu ingreso por trabajo.'); const c = v.c === 'c', t = D.trabajo[+v.h], x = creditoTrabajo(v.s, +v.h, c), fin = t[c ? 5 : 3]; return salida('Tu crédito', x, [['Máximo con tus dependientes', t[1]], ['Baja desde un ingreso de', t[c ? 4 : 2]], ['Se acaba en', fin], ['Equivale por mes', x / 12]], x ? `Te tocan cerca de <strong>${$f(x)}</strong>.` : `Con ingresos de ${$f(fin)} o más ya no hay crédito.`); },
    claves: [/credito por trabajo|eitc|earned income/], desdeTexto: h => ({ s: anual(h), h: h.hijos ? String(Math.min(3, h.hijos)) : null })
  });

  T({
    id: 'credito-por-hijos', prioridad: 14, titulo: 'Crédito federal por hijos en Puerto Rico', tituloCorto: 'Crédito por hijos', corto: `Hasta $1,700 por hijo, desde el primero.`,
    desc: 'Calcula cuánto puedes recibir del IRS por tus hijos menores de 17 años si vives en Puerto Rico.',
    fuentes: [F.hijos, F.irs1040], ayuda: 'Se pide con el Formulario 1040-SS del IRS, no con la planilla de Hacienda, y desde el primer hijo. Hace falta haber pagado Seguro Social y Medicare, por nómina o por cuenta propia. Con uno o dos hijos recibes lo menor entre tus aportaciones y $1,700 por hijo. La cuenta usa el año contributivo 2026.',
    campos: [num('h', 'Hijos menores de 17 años con Seguro Social', 2), din('s', 'Ingreso por trabajo en el año', 24000), op('q', 'Trabajas', 'e', [['e', 'En nómina'], ['c', 'Por mi cuenta']])],
    calcular(v) { const h = entero(v.h); if (!h || !(v.s > 0)) return error('Completa los hijos y el ingreso.'); const m = h * D.hijoFederal, a = v.q === 'c' ? cuentaPropia(v.s) / 2 : v.s * 0.0765, b = pos(v.s - 2500) * 0.15, x = Math.min(m, h >= 3 ? Math.max(a, b) : a); return salida('Podrías recibir', x, [['Máximo por tus hijos', m], ['Seguro Social y Medicare que pagaste', a], h >= 3 && ['15% de lo que pasa de $2,500', b]], [`El IRS te devolvería hasta <strong>${$f(x)}</strong>.`, x < m && h < 3 ? 'No llegas al máximo porque el límite es lo que pagaste de Seguro Social y Medicare.' : '', 'Los años anteriores se pueden reclamar hasta tres años después de la fecha límite.']); },
    claves: [/(credito|dinero|ayuda|irs).*hij|child tax|por hijos?/], desdeTexto: h => ({ h: h.hijos || null, s: anual(h) })
  });

  T({
    id: 'credito-65', prioridad: 17, titulo: 'Crédito para mayores de 65 y pensionados', tituloCorto: 'Crédito para mayores', corto: '$400 o $300, aunque no debas.',
    desc: 'Comprueba si te toca el crédito de $400 para mayores de 65 o el de $300 para pensionados de bajos recursos.',
    fuentes: [F.creditos, F.planilla], ayuda: 'El crédito de $400 es para personas de 65 años o más con ingreso bruto de hasta $15,000 en el año ($30,000 entre los dos cónyuges). El de $300 es para quien vive solo de una pensión de hasta $4,800 al año, de un sistema de retiro reconocido por Hacienda. No se combinan con el crédito por trabajo. Si recibes Seguro Social hay que presentar el SSA-1099: confirma en Hacienda cómo cuenta en tu caso.',
    campos: [num('e', 'Edad', 68, 'años'), din('g', 'Ingreso bruto del año', 4200), din('p', 'De eso, pensión', 4200), siNo('t', '¿Recibes crédito por trabajo?', 'no')],
    calcular(v) { if (v.t === 'si') return error('No se puede recibir junto con el crédito por trabajo.'); const a = v.e >= 65 && pos(v.g) <= 15000 ? 400 : 0, b = pos(v.p) > 0 && v.p <= 4800 && pos(v.g) <= v.p ? 300 : 0; return salida('Tu crédito', a + b, [['Por tener 65 años o más', a], ['Por pensión de bajos recursos', b]], a + b ? `Te tocan <strong>${$f(a + b)}</strong>. Se piden por SURI con el Formulario 481.1: el de 2025 se pudo pedir del 2 de julio al 14 de octubre de 2026.` : 'Con esos datos no se cumple ninguno de los dos.'); },
    claves: [/(65|mayores|pensionad|anciano).*credito|credito.*(65|mayores|pensionad)/], desdeTexto: () => ({})
  });

  T({
    id: 'casados-juntos-o-separados', prioridad: 16, titulo: 'Casados: rendir juntos con el cómputo opcional', tituloCorto: 'Casados: cómputo opcional', corto: 'Cada sueldo por su lado, en la misma planilla.',
    desc: 'Compara lo que paga un matrimonio sumando los dos sueldos y con el cómputo opcional para casados.',
    fuentes: [F.tasas, F.planilla], ayuda: 'Cuando trabajan los dos, sumar los sueldos los empuja a tramos más altos. El cómputo opcional deja calcular cada ingreso por separado dentro de una sola planilla, con su propia exención. Repartimos los dependientes por mitad.',
    campos: [din('a', 'Tu sueldo por año', 34000), din('b', 'Sueldo de tu pareja', 29000), num('h', 'Dependientes', 2)],
    calcular(v) { if (!(v.a > 0 && v.b > 0)) return error('Escribe los dos sueldos.'); const T1 = v.a + v.b, e = exencion(true, v.h), j = contribucion(pos(T1 - e), T1).x, m = e / 2, s = contribucion(pos(v.a - m), T1).x + contribucion(pos(v.b - m), T1).x, d = j - s; return salida(d >= 0 ? 'Se ahorran con el cómputo opcional' : 'Conviene sumar los sueldos: ahorran', Math.abs(d), [['Sumando los dos sueldos', j], ['Con el cómputo opcional', s]], d > 0 ? `Pagan <strong>${$f(d)}</strong> menos calculando cada sueldo por separado. SURI compara las dos opciones.` : 'Con estos números la diferencia es poca o ninguna.'); },
    claves: [/casad.*(planilla|rendir|juntos|separad)|computo opcional/], desdeTexto: h => ({ a: h.montos[0], b: h.montos[1], h: h.hijos || null })
  });

  T({
    id: 'interes-hipotecario', prioridad: 17, titulo: 'Deducción por intereses de tu hipoteca', tituloCorto: 'Intereses de hipoteca', corto: 'Cuánto baja tu contribución.',
    desc: 'Calcula cuánto te ahorras en la planilla por los intereses que pagaste de tu casa.',
    fuentes: [F.deducciones, F.planilla], ayuda: 'Se deducen los intereses de tu residencia principal y de una segunda, hasta 30% de tu ingreso bruto ajustado y nunca más de $35,000. El límite del 30% no aplica a mayores de 65. El banco te manda la declaración 480.7A.',
    campos: [din('s', 'Ingreso bruto del año', 48000), din('i', 'Intereses pagados en el año', 9000), op('c', 'Planilla', 's', MODOS), num('h', 'Dependientes', 0)],
    calcular(v) { if (!(v.s > 0 && v.i > 0)) return error('Completa el ingreso y los intereses.'); const d = Math.min(v.i, 35000, v.s * 0.3), b = pos(v.s - exencion(v.c === 'c', v.h)), x = contribucion(b, v.s).x - contribucion(pos(b - d), v.s).x; return salida('Te ahorras en la planilla', x, [['Intereses que puedes deducir', d], v.i > d && ['No se deducen', v.i - d], ['Interés real después del ahorro', v.i - x]], `De cada $100 de intereses recuperas cerca de <strong>${$f(x / v.i * 100)}</strong>.`); },
    claves: [/(intereses?|deduc).*hipoteca|deduccion.*casa/], desdeTexto: h => ({ s: h.montos[0], i: h.montos[1] })
  });

  T({
    id: 'donativos-y-gastos-medicos', prioridad: 18, titulo: 'Deducir donativos y gastos médicos', tituloCorto: 'Donativos y médicos', corto: 'Qué parte cuenta en la planilla.',
    desc: 'Calcula qué parte de tus donativos y gastos médicos puedes deducir y cuánto te ahorras.',
    fuentes: [F.deducciones, F.planilla], ayuda: 'Los donativos a entidades sin fines de lucro reconocidas se deducen completos, hasta 50% de tu ingreso bruto ajustado. De los gastos médicos sin reembolso solo cuenta lo que pasa del 6% del ingreso. Guarda los recibos.',
    campos: [din('s', 'Ingreso bruto del año', 42000), din('d', 'Donativos y diezmos', 1200), din('m', 'Gastos médicos sin reembolso', 3500)],
    calcular(v) { if (!(v.s > 0)) return error('Escribe tu ingreso.'); const a = Math.min(pos(v.d), v.s / 2), m = pos(pos(v.m) - v.s * 0.06), b = pos(v.s - D.exPersonal), x = contribucion(b, v.s).x - contribucion(pos(b - a - m), v.s).x; return salida('Te ahorras', x, [['Donativos que cuentan', a], ['Gastos médicos que cuentan', m], ['Los médicos cuentan desde', v.s * 0.06]], `Entre los dos deduces <strong>${$f(a + m)}</strong>.${m ? '' : ' Tus gastos médicos no pasan del 6% del ingreso, así que no suman.'}`); },
    claves: [/donativ|diezmo|gastos medicos/], desdeTexto: h => ({ s: h.montos[0], d: h.montos[1] })
  });

  T({
    id: 'contribucion-basica-alterna', prioridad: 18, titulo: 'Contribución básica alterna', tituloCorto: 'Básica alterna (ABT)', corto: 'El mínimo que se paga con muchas deducciones.',
    desc: 'Comprueba si te toca pagar la contribución básica alterna en lugar de la normal.',
    fuentes: [F.tasas, F.planilla], ayuda: 'Se calcula una tasa de 1% a 24% sobre tu ingreso neto sujeto a contribución básica alterna, si pasa de $25,000. Si da más que la contribución normal, pagas esa. No aplica a quien solo tiene sueldo de W-2PR.',
    campos: [din('b', 'Ingreso sujeto a contribución básica', 90000), din('r', 'Tu contribución normal', 3500)],
    calcular(v) { if (!(v.b > 0)) return error('Escribe el ingreso.'); const x = cba(v.b), t = Math.max(x, pos(v.r)); return salida('Pagas en total', t, [['Contribución básica alterna', x], ['Contribución normal', pos(v.r)], ['Diferencia que se suma', pos(x - pos(v.r))]], x > pos(v.r) ? `La básica alterna es mayor: pagas <strong>${$f(x - pos(v.r))}</strong> más.` : 'La contribución normal es mayor: la básica alterna no te cambia nada.'); },
    claves: [/basica alterna|\babt\b/], desdeTexto: h => ({ b: h.montos[0], r: h.montos[1] })
  });

  T({
    id: 'cuenta-propia', prioridad: 12, titulo: 'Impuestos si trabajas por tu cuenta', tituloCorto: 'Cuenta propia', corto: 'Seguro Social federal y Hacienda, juntos.',
    desc: 'Calcula lo que pagas en un año como contratista: Seguro Social por cuenta propia al IRS y contribución a Hacienda.',
    fuentes: [F.irs1040, F.tasas], ayuda: 'Trabajar por servicios profesionales tiene dos pagos. Al IRS, 15.3% de Seguro Social y Medicare sobre el 92.35% de tu ganancia, si pasa de $400. A Hacienda, la contribución sobre lo que queda después de gastos, exenciones y la mitad de lo anterior.',
    campos: [din('g', 'Facturas en el año', 48000), din('c', 'Gastos del negocio', 9000), num('h', 'Dependientes', 0), op('e', 'Estado civil', 's', MODOS)],
    calcular(v) { const x = pos(v.g) - pos(v.c); if (!(x > 0)) return error('Tus gastos superan lo que facturas.'); const ss = cuentaPropia(x), k = contribucion(pos(x - ss / 2 - exencion(v.e === 'c', v.h)), x).x, t = ss + k; return salida('Te queda en el año', x - t, [['Ganancia antes de impuestos', x], ['Seguro Social y Medicare (IRS)', ss], ['Contribución (Hacienda)', k], ['Aparta de cada pago', t / v.g * 100, 'pct'], ['Te queda por mes', (x - t) / 12]], `Aparta <strong>${n(t / v.g * 100, 0)}%</strong> de cada factura para no quedarte corto.`, { barra: [['Te queda', x - t, COR.a], ['IRS', ss, COR.b], ['Hacienda', k, COR.c], ['Gastos', pos(v.c), COR.d]] }); },
    claves: [/cuenta propia|contratista|1099|480|por mi cuenta|freelance|servicios profesionales/], desdeTexto: h => ({ g: anual(h) })
  });

  T({
    id: 'contribucion-opcional', prioridad: 15, titulo: 'Contribución opcional: ¿te conviene?', tituloCorto: 'Contribución opcional', corto: 'Una tasa fija sobre lo que facturas.',
    desc: 'Compara la contribución normal con la opcional para quienes trabajan por servicios.',
    fuentes: [F.retencion, F.tasas], ayuda: 'Si al menos 80% de tu ingreso viene de servicios, puedes elegir una tasa fija sobre lo facturado: 6% hasta $100,000, 10% hasta $200,000 y así hasta 20%. A cambio no deduces gastos ni exenciones. Conviene cuando tienes pocos gastos. El Seguro Social federal se paga igual en los dos casos.',
    campos: [din('g', 'Facturas en el año', 60000), din('c', 'Gastos del negocio', 8000), num('h', 'Dependientes', 0), op('e', 'Estado civil', 's', MODOS)],
    calcular(v) { if (!(v.g > 0)) return error('Escribe cuánto facturas.'); const x = pos(v.g - pos(v.c)), ss = cuentaPropia(x), a = contribucion(pos(x - ss / 2 - exencion(v.e === 'c', v.h)), v.g).x, o = opcional(v.g), d = a - o; return salida(d > 0 ? 'La opcional te ahorra' : 'La normal te ahorra', Math.abs(d), [['Contribución normal', a], ['Contribución opcional', o], ['Seguro Social federal, en ambos casos', ss]], `Te conviene la <strong>${d > 0 ? 'opcional' : 'normal'}</strong>. Se elige al rendir la planilla.`); },
    claves: [/contribucion opcional|tasa opcional/], desdeTexto: h => ({ g: h.montos[0], c: h.montos[1] })
  });

  T({
    id: 'retencion-servicios', prioridad: 16, titulo: 'Retención del 10% por servicios', tituloCorto: 'Retención por servicios', corto: 'Lo que te llega de cada factura.',
    desc: 'Calcula cuánto te retiene un cliente cuando facturas servicios en Puerto Rico.',
    fuentes: [F.retencion], ayuda: 'Los negocios que te pagan servicios retienen 10% para Hacienda después de los primeros $500 del año. Es un adelanto: lo restas en tu planilla. Baja a 6% si te acoges a la contribución opcional, y hay relevos para negocios nuevos.',
    campos: [din('f', 'Monto de la factura', 1500), din('a', 'Ya te pagó este cliente en el año', 0), op('p', 'Retención', '10', [['10', '10%, la normal'], ['6', '6%, con contribución opcional'], ['0', 'Tengo relevo total']])],
    calcular(v) { if (!(v.f > 0)) return error('Escribe el monto.'); const ex = Math.min(v.f, pos(500 - pos(v.a))), r = (v.f - ex) * v.p / 100; return salida('Te depositan', v.f - r, [['Parte sin retención', ex], ['Retención', r]], r ? `Te retienen <strong>${$f(r)}</strong>. Pide la declaración 480.6SP en enero para reclamarlo.` : 'En este pago no te retienen nada.'); },
    claves: [/retencion|me retienen|retienen/], desdeTexto: h => ({ f: h.montos[0], a: h.montos[1] })
  });

  T({
    id: 'contribucion-estimada', prioridad: 17, titulo: 'Contribución estimada: los cuatro pagos', tituloCorto: 'Pagos estimados', corto: 'Abril, junio, septiembre y enero.',
    desc: 'Calcula cuánto pagar en cada fecha de la contribución estimada y evita la penalidad.',
    fuentes: [F.planilla], ayuda: 'Se paga si esperas deber más de $1,000 después de retenciones y créditos. Son cuatro partes iguales: 15 de abril, 15 de junio, 15 de septiembre y 15 de enero. El IRS tiene sus propios pagos estimados, por separado, para el Seguro Social.',
    campos: [din('t', 'Contribución que esperas deber', 5200), din('r', 'Te van a retener en el año', 1400)],
    calcular(v) { const x = pos(pos(v.t) - pos(v.r)); return x > 1000 ? salida('Pagas en cada fecha', x / 4, [['15 de abril de 2027', x / 4], ['15 de junio de 2027', x / 4], ['15 de septiembre de 2027', x / 4], ['15 de enero de 2028', x / 4], ['Total del año', x]], `Aparta <strong>${$f(x / 12)}</strong> por mes para llegar cómodo.`) : salida('Pagas en cada fecha', 0, [['Vas a deber', x]], 'Si vas a deber $1,000 o menos, no hacen falta pagos estimados.'); },
    claves: [/estimada|pagos? estimad/], desdeTexto: h => ({ t: h.montos[0], r: h.montos[1] })
  });

  T({
    id: 'ivu', prioridad: 12, titulo: 'Calculadora de IVU en Puerto Rico', tituloCorto: 'IVU', corto: 'Suma o quita el 11.5%.',
    desc: 'Agrega el IVU a un precio o averigua cuánto IVU hay dentro de un total.',
    fuentes: [F.ivu, F.otros], ayuda: 'El IVU es 11.5%: 10.5% va al gobierno central y 1% al municipio. La comida sin preparar no paga. La comida preparada paga 7% en negocios autorizados. Los servicios entre empresas pagan 4%.',
    campos: [din('m', 'Monto', 100), op('q', 'Quiero', 's', [['s', 'Sumar el IVU'], ['r', 'Quitar el IVU de un total']]), op('t', 'Tasa', '11.5', [['11.5', '11.5%, la general'], ['7', '7%, comida preparada'], ['4', '4%, servicios entre empresas']])],
    calcular(v) { if (!(v.m > 0)) return error('Escribe el monto.'); const t = +v.t, b = v.q === 's' ? v.m : v.m / (1 + t / 100), i = b * t / 100; return salida(v.q === 's' ? 'Total con IVU' : 'Precio sin IVU', v.q === 's' ? b + i : b, [['Precio sin IVU', b], ['IVU', i], ['Total', b + i], t === 11.5 && ['De eso, para el municipio', b * 0.01]], `El IVU es <strong>${$f(i)}</strong>.`); },
    claves: [/\bivu\b/], desdeTexto: h => ({ m: primero(h), q: /quitar|sacar|sin|incluid/.test(h.texto) ? 'r' : null })
  });

  T({
    id: 'cuenta-del-restaurante', prioridad: 16, titulo: 'Cuenta del restaurante con IVU y propina', tituloCorto: 'Cuenta y propina', corto: 'Reparte el total entre todos.',
    desc: 'Suma el IVU y la propina a la cuenta y divide el total entre las personas.',
    fuentes: [F.ivu], ayuda: 'El IVU de la comida preparada es 7% en negocios autorizados y 11.5% en el resto; las bebidas alcohólicas pagan 11.5%. La propina se calcula sobre el precio sin IVU. Revisa que no venga incluida como cargo por servicio.',
    campos: [din('c', 'Comida y bebidas sin alcohol', 60), din('a', 'Bebidas alcohólicas', 18), op('t', 'IVU de la comida', '7', [['7', '7%'], ['11.5', '11.5%']]), pct('p', 'Propina', 18), num('n', 'Personas', 3)],
    calcular(v) { const b = pos(v.c) + pos(v.a); if (!b) return error('Escribe la cuenta.'); const i = pos(v.c) * v.t / 100 + pos(v.a) * 0.115, p = b * pos(v.p) / 100, t = b + i + p, k = Math.max(1, entero(v.n)); return salida('Total a pagar', t, [['Consumo', b], ['IVU', i], ['Propina', p], ['Por persona', t / k]], `Cada uno pone <strong>${$f(t / k)}</strong>.`); },
    claves: [/restaurante|propina|cuenta.*(comida|dividir)/], desdeTexto: h => ({ c: primero(h), p: h.pct })
  });

  T({
    id: 'ganancia-de-capital', prioridad: 16, titulo: 'Ganancia de capital: cuánto pagas al vender', tituloCorto: 'Ganancia de capital', corto: '15% si lo tuviste más de un año.',
    desc: 'Calcula la contribución al vender acciones, un terreno o una segunda propiedad en Puerto Rico.',
    fuentes: [F.tasas, F.planilla], ayuda: 'La ganancia a largo plazo, de bienes que tuviste más de un año, paga 15%. Si fue menos tiempo, se suma a tu ingreso normal. Una pérdida solo reduce hasta $1,000 de otros ingresos por año y el resto se arrastra.',
    campos: [din('v', 'Precio de venta', 95000), din('c', 'Lo que te costó, con mejoras', 60000), din('g', 'Gastos de la venta', 4000), op('t', 'La tuviste', 'l', [['l', 'Más de un año'], ['c', 'Un año o menos']]), din('i', 'Tu otro ingreso neto del año', 30000)],
    calcular(v) { if (!(v.v > 0)) return error('Escribe el precio de venta.'); const x = v.v - pos(v.c) - pos(v.g); if (x <= 0) return salida('Contribución', 0, [['Pérdida', -x], ['Puedes restar este año', Math.min(1000, -x)]], 'No hubo ganancia, así que no se paga.'); const l = x * 0.15, c = contribucion(pos(v.i) + x, pos(v.i) + x).x - contribucion(pos(v.i), pos(v.i) + x).x, t = v.t === 'l' ? l : c; return salida('Contribución', t, [['Ganancia', x], ['Te queda después de vender', v.v - pos(v.g) - t], v.t === 'c' && ['Pagarías si esperas a pasar el año', l]], `Pagas <strong>${$f(t)}</strong> sobre una ganancia de ${$f(x)}.`); },
    claves: [/ganancia de capital|vend.*(acciones|terreno|propiedad)/], desdeTexto: h => ({ v: h.montos[0], c: h.montos[1] })
  });

  T({
    id: 'vender-mi-casa', prioridad: 15, titulo: 'Vender tu casa: ¿pagas contribución?', tituloCorto: 'Vender mi casa', corto: 'La residencia principal puede ir exenta.',
    desc: 'Mira si la venta de tu residencia principal paga contribución y cuánto te queda.',
    fuentes: [F.casa216, F.propiedades], ayuda: 'La Ley 216-2011 exime la ganancia en la venta de la residencia principal si viviste ahí los dos años seguidos anteriores a la venta. También existe el diferimiento si compras otra en dos años, y una exclusión de $150,000, una vez en la vida, para mayores de 60. Confírmalo con un CPA antes de firmar.',
    campos: [din('v', 'Precio de venta', 210000), din('c', 'Lo que te costó, con mejoras', 130000), din('d', 'Le debes al banco', 60000), pct('k', 'Comisión del corredor', 5), siNo('r', '¿Viviste ahí los últimos dos años seguidos?', 'si'), siNo('s', '¿Tienes 60 años o más?', 'no')],
    calcular(v) { if (!(v.v > 0)) return error('Escribe el precio.'); const g = v.v * pos(v.k) / 100, x = pos(v.v - g - pos(v.c)), e = v.r === 'si' ? x : v.s === 'si' ? Math.min(x, 150000) : 0, t = (x - e) * 0.15; return salida('Te queda', v.v - g - pos(v.d) - t, [['Ganancia', x], ['Parte exenta', e], ['Contribución', t], ['Comisión', g], ['Pago al banco', pos(v.d)]], t ? `Pagarías cerca de <strong>${$f(t)}</strong>. Si compras otra casa en dos años puedes posponerlo.` : 'Con esos datos la ganancia queda <strong>exenta</strong>. Igual hay que informar la venta en la planilla.'); },
    claves: [/vender.*casa|venta.*(casa|residencia)/], desdeTexto: h => ({ v: h.montos[0], c: h.montos[1] })
  });

  T({
    id: 'intereses-y-dividendos', prioridad: 18, titulo: 'Contribución sobre intereses y dividendos', tituloCorto: 'Intereses y dividendos', corto: '10% y 15%, o a tu tasa normal.',
    desc: 'Compara la tasa fija de intereses y dividendos con la de tu tramo.',
    fuentes: [F.ingresos, F.tasas], ayuda: 'Los intereses de cuentas en bancos y cooperativas de Puerto Rico pueden pagar una tasa fija de 10%, y los dividendos de corporaciones locales, 15%. Si tu tramo es más bajo, conviene que entren a la tabla normal.',
    campos: [din('i', 'Intereses del año', 900), din('d', 'Dividendos del año', 400), din('n', 'Tu ingreso neto tributable', 22000)],
    calcular(v) { const i = pos(v.i), d = pos(v.d), b = pos(v.n), f = i * 0.1 + d * 0.15, k = contribucion(b + i + d, b + i + d).x - contribucion(b, b).x; if (!(i + d)) return error('Escribe tus intereses o dividendos.'); return salida('Pagas lo menor', Math.min(f, k), [['Con tasa fija', f], ['Con tu tramo normal', k], ['Te quedan', i + d - Math.min(f, k)]], `Te conviene la <strong>${f <= k ? 'tasa fija' : 'tabla normal'}</strong>.`); },
    claves: [/dividend|intereses.*(contribu|cooperativa|banco)/], desdeTexto: h => ({ i: primero(h) })
  });

  T({
    id: 'arbitrios-de-carro', prioridad: 16, titulo: 'Arbitrios para traer un carro a Puerto Rico', tituloCorto: 'Arbitrios de carro', corto: 'Lo que cobra Hacienda en el muelle.',
    desc: 'Calcula los arbitrios de un vehículo que traes a Puerto Rico según su precio contributivo.',
    fuentes: [F.arbitrio], ayuda: 'Hacienda usa el precio sugerido de venta o el valor en la guía Black Book, no lo que pagaste. Los autos comprados en un concesionario de aquí ya lo incluyen en el precio. Los militares activos y los híbridos y eléctricos pueden tener reglas propias.',
    campos: [din('p', 'Precio contributivo', 18000), din('f', 'Flete y seguro del embarque', 1500)],
    calcular(v) { if (!(v.p > 0)) return error('Escribe el precio.'); const x = porTabla(v.p, D.arbitrio).x; return salida('Arbitrios', x, [['Sobre el precio del carro', x / v.p * 100, 'pct'], ['Embarque', pos(v.f)], ['Costo total en la isla', v.p + x + pos(v.f)]], `Hacienda cobra cerca de <strong>${$f(x)}</strong>. Se paga por SURI antes de sacar el carro del muelle.`); },
    claves: [/arbitrio|traer.*(carro|guagua|auto)/], desdeTexto: h => ({ p: primero(h) })
  });

  T({
    id: 'ingreso-extra', prioridad: 20, titulo: 'Ganar más y subir de tramo: ¿conviene?', tituloCorto: '¿Conviene ganar más?', corto: 'Un ingreso extra nunca te deja con menos.',
    desc: 'Calcula cuánto te queda de un ingreso extra después de contribución y de lo que pierdes del crédito por trabajo.',
    fuentes: [F.tasas, F.trabajo], ayuda: 'Subir de tramo solo encarece los dólares de más. Lo que sí puede bajar mucho es el crédito por trabajo: por eso aquí se cuentan las dos cosas.',
    campos: [din('s', 'Sueldo por año', 27000), din('x', 'Ingreso extra', 4000), num('h', 'Dependientes', 2)],
    calcular(v) { if (!(v.s > 0 && v.x > 0)) return error('Completa los dos montos.'); const o = { dep: v.h }, a = cheque(v.s, o), b = cheque(v.s + v.x, o), c = creditoTrabajo(v.s, v.h) - creditoTrabajo(v.s + v.x, v.h), q = b.neto - a.neto - c; return salida('Te queda del extra', q, [['Descuentos y contribución', v.x - (b.neto - a.neto)], ['Pierdes de crédito por trabajo', c], ['Te queda', q / v.x * 100, 'pct']], `De ${$f(v.x)} de más te quedan <strong>${$f(q)}</strong>.`); },
    claves: [/subir de tramo|ingreso extra|ganar mas/], desdeTexto: h => ({ s: h.montos[0], x: h.montos[1] })
  });
})();
